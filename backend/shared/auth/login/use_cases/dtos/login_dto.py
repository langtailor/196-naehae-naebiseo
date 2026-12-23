from typing import Literal

from pydantic import BaseModel, Field, SecretStr


class StudentLogin(BaseModel):
    email: str = Field(max_length=254, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
    password: SecretStr = Field(min_length=1, max_length=128)
    verification: SecretStr = Field(default=SecretStr(""), max_length=32)
    new_password: SecretStr = Field(default=SecretStr(""), max_length=128)


class LoginUser(BaseModel):
    email: str
    role: Literal["admin", "student"]


class LogoutResult(BaseModel):
    ok: bool
