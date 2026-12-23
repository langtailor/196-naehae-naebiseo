from datetime import datetime

from pydantic import BaseModel


class UserDto(BaseModel):
    id: int
    name: str | None
    email: str | None
    team: str | None
    role: str | None
    created_at: datetime
    last_login_at: datetime | None
