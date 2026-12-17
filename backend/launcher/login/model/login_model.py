from pydantic import BaseModel


class LoginUser(BaseModel):
    email: str


class LogoutResult(BaseModel):
    ok: bool
