import importlib.util
from pathlib import Path
import re
import sys
import types
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.exception_handlers import request_validation_exception_handler
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

load_dotenv(dotenv_path=Path(__file__).resolve().parent / ".env")

if not __package__ and importlib.util.find_spec("backend") is None:
    # Vercel·1080 서버는 backend/ 폴더 안에서 main.py를 실행하므로 "backend" 패키지가 경로에 없다.
    # 이 폴더를 "backend" 패키지로 등록해 아래 backend.* import가 로컬과 같이 동작하게 한다.
    backend_package = types.ModuleType("backend")
    backend_package.__path__ = [str(Path(__file__).resolve().parent)]
    sys.modules["backend"] = backend_package

from backend.spokes.workspace.titanic.adapter.inbound.api.v1.router.titanic_router import router as titanic_router
from backend.spokes.workspace.seoul.adapter.inbound.api.v1.router.map_router import router as seoul_map_router
from backend.spokes.workspace.seoul.adapter.inbound.api.v1.router.seoul_router import router as seoul_allocation_router
from backend.spokes.launcher.feature.adapter.inbound.api.v1.router.feature_router import router as feature_router
from backend.shared.auth.login.adapter.inbound.api.v1.router.login_router import router as login_router
from backend.shared.auth.login.adapter.inbound.api.v1.router.login_router import me as require_login

from backend.shared.mail.gmail_sender import MailConfigError, MailSendError, send_mail
from backend.spokes.workspace.classroom.adapter.inbound.router import router as classroom_router
from backend.spokes.admin.mail.adapter.inbound.api.v1.router.admin_router import router as admin_router
from backend.spokes.admin.game_dev.adapter.inbound.api.v1.router.game_dev_router import router as game_dev_router

app = FastAPI()
app.include_router(titanic_router)
app.include_router(seoul_map_router)
app.include_router(seoul_allocation_router)
app.include_router(feature_router)
app.include_router(login_router)
app.include_router(classroom_router)
app.include_router(admin_router)
app.include_router(game_dev_router)
FRONTEND_ORIGINS = ["http://127.0.0.1:5173", "http://localhost:5173", "https://naebiseo.com", "https://www.naebiseo.com"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=FRONTEND_ORIGINS,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


@app.exception_handler(RequestValidationError)
async def validation_error(request: Request, error: RequestValidationError):
    # 입력 검증 오류에도 비밀번호와 인증 코드가 반환되지 않도록 한다.
    if request.url.path.rstrip("/") in {"/auth/student", "/auth/setup", "/auth/setup/account"}:
        return JSONResponse(status_code=422, content={"detail": "로그인 정보와 비밀번호 길이를 확인하세요."})
    return await request_validation_exception_handler(request, error)


class SendEmailRequest(BaseModel):
    recipient: str = Field(min_length=3, max_length=320, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    subject: str = Field(min_length=1, max_length=200)
    body: str = Field(min_length=1, max_length=20000)


class SendEmailResult(BaseModel):
    id: str


@app.post("/send-email")
def send_email(data: SendEmailRequest, request: Request) -> SendEmailResult:
    # 로그인한 관리자만 보낼 수 있다. 로그인이 없으면 401을 그대로 돌려준다.
    require_login(request)
    try:
        message_id = send_mail(data.recipient, data.subject, data.body)
    except MailConfigError as error:
        raise HTTPException(status_code=500, detail=str(error)) from error
    except MailSendError as error:
        raise HTTPException(status_code=502, detail=str(error)) from error
    return SendEmailResult(id=message_id)

