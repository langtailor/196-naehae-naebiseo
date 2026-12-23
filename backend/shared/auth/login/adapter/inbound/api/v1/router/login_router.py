from backend.spokes.workspace.classroom.adapter.outbound.store import ClassroomStore
from backend.spokes.workspace.classroom.use_cases import access
from fastapi import Depends, APIRouter, HTTPException, Request, Response
from fastapi.responses import RedirectResponse

from backend.shared.auth.login.use_cases.dtos.login_dto import (
    LoginUser, LogoutResult, PasswordSetup, SetupAccount, SetupToken, StudentLogin, StudentRecovery)
from backend.shared.auth.login.use_cases.interactors.login_interactor import LoginConfigError, LoginDeniedError, LoginFailedError, LoginService
from backend.spokes.workspace.classroom.adapter.outbound.mail import send_invitation

router = APIRouter(prefix="/auth", tags=["auth"])
login_service = LoginService()

ACCESS_TOKEN_COOKIE = "naebiseo_access_token"
CODE_VERIFIER_COOKIE = "naebiseo_code_verifier"
LOGIN_FAILED_PATH = "/login?error=google_login_failed"
RECOVERY_NOTICE = "등록된 수강생 이메일이라면 안내 메일을 보냈습니다. 메일함을 확인해 주세요."


def _frontend_origin(request: Request) -> str:
    # 프론트(Next.js /api 프록시)가 붙여 주는 원래 주소. Supabase 의 Redirect URL 허용 목록에서 다시 검증된다.
    proto = request.headers.get("x-forwarded-proto", request.url.scheme).split(",")[0].strip()
    host = request.headers.get("x-forwarded-host", request.url.netloc).split(",")[0].strip()
    return f"{proto}://{host}"


def _is_https(request: Request) -> bool:
    return _frontend_origin(request).startswith("https://")


def student_cookie(response: Response, request: Request, token: str):
    response.delete_cookie(ACCESS_TOKEN_COOKIE)
    response.set_cookie(access.COOKIE, token, max_age=access.LIFETIME, httponly=True,
                        samesite="lax", secure=_is_https(request))


@router.post("/student")
def student_login(data: StudentLogin, request: Request, response: Response, store=Depends(ClassroomStore)):
    token = access.login(store, data.email.strip().lower(), data.password.get_secret_value())
    student_cookie(response, request, token)
    return {"role": "student"}


@router.post("/student/recover")
def student_recover(data: StudentRecovery, store=Depends(ClassroomStore)):
    # 첫 로그인 설정과 비밀번호 찾기. 등록 여부와 관계없이 같은 안내를 돌려준다.
    access.recover(store, data.email.strip().lower(), send_invitation)
    return {"message": RECOVERY_NOTICE}


@router.post("/setup/account")
def setup_account(data: SetupToken, response: Response, store=Depends(ClassroomStore)) -> SetupAccount:
    response.headers["Cache-Control"] = "private, no-store"
    return SetupAccount(email=access.setup_email(store, data.token.get_secret_value()))


@router.post("/setup")
def setup_password(data: PasswordSetup, store=Depends(ClassroomStore)):
    password = data.password.get_secret_value()
    if password != data.password_confirm.get_secret_value():
        raise HTTPException(422, "비밀번호가 일치하지 않습니다.")
    access.set_password(store, data.token.get_secret_value(), password)
    return {"ok": True}


def current_user(request: Request) -> LoginUser:
    if request.cookies.get(ACCESS_TOKEN_COOKIE):
        return _current_user(request)
    token = request.cookies.get(access.COOKIE)
    if not token:
        raise HTTPException(401, "로그인이 필요합니다.")
    return LoginUser(role="student", email=access.session_user(ClassroomStore(), token))


@router.get("/session")
def session(request: Request, response: Response):
    response.headers["Cache-Control"] = "private, no-store"
    return {"role": current_user(request).role}


@router.get("/google")
def google_login(request: Request):
    redirect_to = f"{_frontend_origin(request)}/api/auth/google/callback"
    try:
        auth_url, code_verifier = login_service.start_google_login(redirect_to)
    except LoginConfigError:
        return RedirectResponse("/login?error=google_unavailable", status_code=302)
    except LoginFailedError:
        return RedirectResponse(LOGIN_FAILED_PATH, status_code=302)
    response = RedirectResponse(auth_url, status_code=302)
    response.set_cookie(CODE_VERIFIER_COOKIE, code_verifier, max_age=600, httponly=True,
                        samesite="lax", secure=_is_https(request))
    return response


@router.get("/google/callback")
def google_callback(request: Request, code: str | None = None):
    code_verifier = request.cookies.get(CODE_VERIFIER_COOKIE)
    # 상대 경로로 돌려보내서 요청이 들어온 프론트 주소에 머문다.
    failed = RedirectResponse(LOGIN_FAILED_PATH, status_code=302)
    failed.delete_cookie(CODE_VERIFIER_COOKIE)
    if not code or not code_verifier:
        return failed
    try:
        _, access_token, expires_in = login_service.finish_google_login(code, code_verifier)
    except LoginDeniedError:
        failed.headers["location"] = "/login?error=google_denied"
        return failed
    except (LoginConfigError, LoginFailedError):
        return failed
    response = RedirectResponse("/admin", status_code=302)
    response.delete_cookie(CODE_VERIFIER_COOKIE)
    response.delete_cookie(access.COOKIE)
    response.set_cookie(ACCESS_TOKEN_COOKIE, access_token, max_age=expires_in, httponly=True,
                        samesite="lax", secure=_is_https(request))
    return response


@router.get("/me")
def me(request: Request) -> LoginUser:
    user = current_user(request)
    if user.role != "admin":
        raise HTTPException(status_code=403, detail="관리자 전용 기능입니다.")
    return user


def _current_user(request: Request) -> LoginUser:
    access_token = request.cookies.get(ACCESS_TOKEN_COOKIE)
    if not access_token:
        raise HTTPException(status_code=401, detail="로그인이 필요합니다.")
    try:
        return login_service.get_user(access_token)
    except LoginConfigError as error:
        raise HTTPException(status_code=500, detail=str(error)) from error
    except LoginDeniedError as error:
        raise HTTPException(status_code=403, detail="허용된 계정이 아닙니다.") from error
    except LoginFailedError as error:
        raise HTTPException(status_code=401, detail="로그인이 만료되었습니다.") from error


@router.post("/logout")
def logout(request: Request, response: Response) -> LogoutResult:
    token = request.cookies.get(access.COOKIE)
    if token:
        try:
            access.session_user(ClassroomStore(), token, logout=True)
        except HTTPException as error:
            if error.status_code != 401:
                raise
    response.delete_cookie(access.COOKIE)
    response.delete_cookie(ACCESS_TOKEN_COOKIE)
    return LogoutResult(ok=True)
