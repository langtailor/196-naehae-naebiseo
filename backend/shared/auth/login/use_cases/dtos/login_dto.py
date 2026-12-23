from typing import Literal

from pydantic import BaseModel, Field, SecretStr

EMAIL_PATTERN = r"^[^@\s]+@[^@\s]+\.[^@\s]+$"
TOKEN_PATTERN = r"^[A-Za-z0-9_-]{20,100}$"


class StudentLogin(BaseModel):
    email: str = Field(max_length=254, pattern=EMAIL_PATTERN)
    password: SecretStr = Field(min_length=1, max_length=128)


class StudentRecovery(BaseModel):
    email: str = Field(max_length=254, pattern=EMAIL_PATTERN)


class SetupToken(BaseModel):
    token: SecretStr = Field(min_length=20, max_length=100)


class PasswordSetup(BaseModel):
    token: SecretStr = Field(min_length=20, max_length=100)
    password: SecretStr = Field(min_length=8, max_length=128)
    password_confirm: SecretStr = Field(min_length=1, max_length=128)


class SetupAccount(BaseModel):
    email: str


class LoginUser(BaseModel):
    email: str
    role: Literal["admin", "student"]


class LogoutResult(BaseModel):
    ok: bool
