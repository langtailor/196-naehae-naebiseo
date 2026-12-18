from pydantic import BaseModel, SecretStr


class DemoLogin(BaseModel):
    username: str
    password: SecretStr


class LoginUser(BaseModel):
    email: str


class LogoutResult(BaseModel):
    ok: bool
