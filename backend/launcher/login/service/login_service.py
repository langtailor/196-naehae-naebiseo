import os
import secrets
import time
from threading import Lock

from httpx import HTTPError
from postgrest.exceptions import APIError
from supabase import ClientOptions, create_client
from supabase_auth import SyncMemoryStorage, User
from supabase_auth.errors import AuthError

from launcher.login.service.password_hash import verify_password
from launcher.login.model.login_model import DemoLogin, LoginUser


class LoginConfigError(Exception):
    pass


class LoginFailedError(Exception):
    pass


class LoginDeniedError(LoginFailedError):
    pass


GOOGLE_ADMIN_EMAIL = "taylor@langtailor.com"


def _google_admin(user: User) -> LoginUser:
    if (user.email or "").casefold() != GOOGLE_ADMIN_EMAIL or not user.email_confirmed_at:
        raise LoginDeniedError()
    for identity in user.identities or []:
        data = identity.identity_data or {}
        if (identity.provider == "google" and data.get("email_verified") is True
                and str(data.get("email")).casefold() == GOOGLE_ADMIN_EMAIL):
            return LoginUser(email=GOOGLE_ADMIN_EMAIL)
    raise LoginDeniedError()


def _create_supabase_client(storage: SyncMemoryStorage | None = None):
    supabase_url = (os.getenv("SUPABASE_URL") or "").strip()
    supabase_key = (
        os.getenv("SUPABASE_KEY")
        or os.getenv("SUPABASE_PUBLISHABLE_KEY")
        or os.getenv("SUPABASE_ANON_KEY")
        or ""
    ).strip()
    if not supabase_url or not supabase_key:
        raise LoginConfigError("Supabase 환경변수(SUPABASE_URL, SUPABASE_KEY)가 설정되지 않았습니다.")
    options = ClientOptions(flow_type="pkce", storage=storage or SyncMemoryStorage())
    return create_client(supabase_url, supabase_key, options=options)


class LoginService:
    demo_lifetime = 3600

    def __init__(self):
        self._sessions: dict[str, float] = {}
        self._lock = Lock()

    def _account_hash(self, username: str) -> str | None:
        url = (os.getenv("SUPABASE_URL") or "").strip()
        secret = (os.getenv("SUPABASE_SECRET_KEY") or "").strip()
        if not url or not secret:
            raise LoginConfigError("서버의 데모 로그인 설정이 필요합니다.")
        try:
            db = create_client(url, secret)
            rows = (db.table("users").select("username,password_hash")
                    .eq("username", username).limit(2).execute().data)
        except (APIError, HTTPError) as error:
            raise LoginConfigError("데모 계정을 조회하지 못했습니다. 서버의 DB 연결과 권한을 확인하세요.") from error
        return rows[0]["password_hash"] if len(rows) == 1 and rows[0]["username"] == username else None

    def start_demo(self, data: DemoLogin) -> str:
        if data.username is None:
            encoded = os.getenv("DEMO_PASSWORD_HASH")
            if not encoded:
                raise LoginConfigError("서버에 데모 비밀번호가 설정되지 않았습니다.")
        else:
            encoded = self._account_hash(data.username)
        if not verify_password(data.password.get_secret_value(), encoded):
            raise LoginFailedError()
        token = secrets.token_urlsafe(32)
        with self._lock:
            now = time.monotonic()
            self._sessions = {key: end for key, end in self._sessions.items() if end > now}
            self._sessions[token] = now + self.demo_lifetime
        return token

    def is_demo(self, token: str) -> bool:
        with self._lock:
            return self._sessions.get(token, 0) > time.monotonic()

    def end_demo(self, token: str):
        with self._lock:
            self._sessions.pop(token, None)

    def start_google_login(self, redirect_to: str) -> tuple[str, str]:
        # Google 로그인 주소와 PKCE code_verifier 를 돌려준다.
        # 요청마다 클라이언트를 새로 만들므로 verifier 는 호출한 쪽이 쿠키로 보관한다.
        storage = SyncMemoryStorage()
        supabase = _create_supabase_client(storage)
        response = supabase.auth.sign_in_with_oauth(
            {"provider": "google", "options": {"redirect_to": redirect_to}}
        )
        code_verifier = next(
            (value for key, value in storage.storage.items() if key.endswith("-code-verifier")),
            None,
        )
        if not code_verifier:
            raise LoginFailedError("PKCE code_verifier 를 만들지 못했습니다.")
        return response.url, code_verifier

    def finish_google_login(self, auth_code: str, code_verifier: str) -> tuple[LoginUser, str, int]:
        # Supabase 에서 받은 인증 코드를 세션으로 바꾸고 이메일, access_token, 만료(초)를 돌려준다.
        supabase = _create_supabase_client()
        try:
            response = supabase.auth.exchange_code_for_session(
                {"auth_code": auth_code, "code_verifier": code_verifier}
            )
        except AuthError as error:
            raise LoginFailedError(str(error)) from error
        if not response.session or not response.user or not response.user.email:
            raise LoginFailedError("Supabase 가 세션을 돌려주지 않았습니다.")
        user = _google_admin(response.user)
        return user, response.session.access_token, response.session.expires_in

    def get_user(self, access_token: str) -> LoginUser:
        supabase = _create_supabase_client()
        try:
            response = supabase.auth.get_user(access_token)
        except AuthError as error:
            raise LoginFailedError(str(error)) from error
        if not response or not response.user or not response.user.email:
            raise LoginFailedError("로그인 정보를 확인할 수 없습니다.")
        return _google_admin(response.user)
