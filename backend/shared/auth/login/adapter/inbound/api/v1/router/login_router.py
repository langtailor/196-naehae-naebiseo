from backend.spokes.workspace.classroom.adapter.outbound.store import ClassroomStore
from backend.spokes.workspace.classroom.use_cases import access
from fastapi import Depends, APIRouter, HTTPException, Request, Response
from fastapi.responses import RedirectResponse

from backend.shared.auth.login.use_cases.dtos.login_dto import StudentLogin, LoginUser, LogoutResult
from backend.shared.auth.login.use_cases.interactors.login_interactor import LoginConfigError, LoginDeniedError, LoginFailedError, LoginService

router = APIRouter(prefix="/auth", tags=["auth"])
login_service = LoginService()

ACCESS_TOKEN_COOKIE = "naebiseo_access_token"
CODE_VERIFIER_COOKIE = "naebiseo_code_verifier"
LOGIN_FAILED_PATH = "/login?error=google_login_failed"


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
    token = access.login(store, data.email.strip().lower(), data.password.get_secret_value(),
                         data.verification.get_secret_value().strip(), data.new_password.get_secret_value())
    student_cookie(response, request, token)
    return {"role": "student"}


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
