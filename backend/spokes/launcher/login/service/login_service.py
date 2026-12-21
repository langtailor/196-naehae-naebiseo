import os

from httpx import HTTPError
from supabase import ClientOptions, create_client
from supabase_auth import SyncMemoryStorage, User
from supabase_auth.errors import AuthError

from backend.spokes.launcher.login.service.students import STUDENTS
from backend.spokes.launcher.login.model.login_model import StudentLogin, LoginUser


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
            return LoginUser(email=GOOGLE_ADMIN_EMAIL, role="admin")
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


def _student(user: User) -> LoginUser:
    metadata = user.app_metadata or {}
    if (user.email not in STUDENTS.values() or metadata.get("role") != "student"
            or metadata.get("enabled") is not True):
        raise LoginDeniedError()
    return LoginUser(email=user.email, role="student")


class LoginService:
    def start_student(self, data: StudentLogin) -> tuple[str, int]:
        email = STUDENTS.get(data.username)
        if not email or not data.password.get_secret_value():
            raise LoginFailedError()
        try:
            result = _create_supabase_client().auth.sign_in_with_password(
                {"email": email, "password": data.password.get_secret_value()}
            )
        except (AuthError, HTTPError) as error:
            raise LoginFailedError() from error
        if not result.session or not result.user or result.user.email != email:
            raise LoginFailedError()
        _student(result.user)
        return result.session.access_token, result.session.expires_in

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
        except (AuthError, HTTPError) as error:
            raise LoginFailedError(str(error)) from error
        if not response.session or not response.user or not response.user.email:
            raise LoginFailedError("Supabase 가 세션을 돌려주지 않았습니다.")
        user = _google_admin(response.user)
        return user, response.session.access_token, response.session.expires_in

    def get_user(self, access_token: str) -> LoginUser:
        supabase = _create_supabase_client()
        try:
            response = supabase.auth.get_user(access_token)
        except (AuthError, HTTPError) as error:
            raise LoginFailedError(str(error)) from error
        if not response or not response.user or not response.user.email:
            raise LoginFailedError("로그인 정보를 확인할 수 없습니다.")
        if response.user.email in STUDENTS.values():
            return _student(response.user)
        return _google_admin(response.user)
