from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field, model_validator


class UserDto(BaseModel):
    id: int
    name: str | None
    email: str | None
    team: str | None
    role: str | None
    created_at: datetime
    last_login_at: datetime | None
    # 수강생만 값이 있다. not_invited: 미초대, invited: 초대됨·비밀번호 미설정, password_set: 설정 완료
    invitation_status: Literal["not_invited", "invited", "password_set"] | None


class InvitationRequest(BaseModel):
    # user_ids로 개별 초대·재발송하거나, all_uninvited로 미초대 학생 전체를 초대한다.
    user_ids: list[int] = Field(default=[], max_length=50)
    all_uninvited: bool = False

    @model_validator(mode="after")
    def one_target(self):
        if bool(self.user_ids) == self.all_uninvited:
            raise ValueError("user_ids 또는 all_uninvited 중 하나만 지정하세요.")
        return self


class InvitationResult(BaseModel):
    sent: int
    skipped: int
    failed: int
    # 발송 실패가 있으면 첫 실패 사유(메일 서비스 오류 문구)
    error: str | None
