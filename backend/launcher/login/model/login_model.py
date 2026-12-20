from typing import Literal

from pydantic import BaseModel, SecretStr


class StudentLogin(BaseModel):
    username: str
    password: SecretStr


class LoginUser(BaseModel):
    email: str
    role: Literal["admin", "student"]


class LogoutResult(BaseModel):
    ok: bool
