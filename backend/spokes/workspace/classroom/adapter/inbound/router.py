from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from pydantic import BaseModel, Field, SecretStr

from backend.shared.auth.login.adapter.inbound.api.v1.router.login_router import current_user, me, student_cookie
from ...use_cases import access, room
from ..outbound.mail import send_invitation
from ..outbound.store import ClassroomStore

router = APIRouter(prefix="/classroom", tags=["classroom"])


class Action(BaseModel):
    kind: Literal["heartbeat", "move", "leave", "invite", "join", "end", "notice", "profile", "chat"]
    tab: str = Field(pattern=r"^[a-zA-Z0-9-]{1,64}$")
    away: bool = False
    target: str = Field(default="", max_length=80)
    text: str = Field(default="", max_length=300)
    link: str = Field(default="", pattern=r"^(|https://meet\.google\.com/[a-zA-Z0-9-]+)$")
    github: str = Field(default="", pattern=r"^(|https://github\.com/[a-zA-Z0-9_.-]+(/[a-zA-Z0-9_.-]+)?/?)$")
    agent: str = Field(default="", max_length=160)
    project: str = Field(default="", max_length=100)
    avatar: int | None = Field(default=None, ge=1, le=48)


class Invitations(BaseModel):
    target: str = Field(max_length=80)
    shared: bool = False


class PasswordChange(BaseModel):
    password: SecretStr = Field(min_length=1, max_length=128)
    new_password: SecretStr = Field(min_length=10, max_length=128)


class PublicMember(BaseModel):
    id: str
    name: str
    role: str | None
    team: int | None
    avatar: str
    status: Literal["online", "away", "meeting", "offline"]
    place: str
    configured: bool | None = None
    github: str | None = None
    project: str | None = None


class Profile(BaseModel):
    id: str
    email: str
    last_login_at: str | None
    avatar: int | None = None
    github: str | None = None
    agent: str | None = None
    project: str | None = None


class Message(BaseModel):
    name: str
    text: str
    time: int


class Room(BaseModel):
    admin: bool
    roster: list[PublicMember]
    notice: str
    me: Profile
    meeting: dict[str, str] | None
    chats: dict[str, list[Message]]


class Delivery(BaseModel):
    sent: int
    skipped: int
    failed: int


@router.post("/room", response_model=Room | None, response_model_exclude_unset=True)
def classroom(action: Action, actor=Depends(current_user), store=Depends(ClassroomStore)):
    return room.interact(store, actor, action)


@router.post("/password")
def change(data: PasswordChange, request: Request, response: Response,
           actor=Depends(current_user), store=Depends(ClassroomStore)):
    room.require(actor.role == "student")
    token = access.login(store, actor.email, data.password.get_secret_value(),
                         new_password=data.new_password.get_secret_value(), change=True)
    student_cookie(response, request, token)
    return {"ok": True}


@router.post("/invitations", dependencies=[Depends(me)])
def invitations(data: Invitations, store=Depends(ClassroomStore)) -> Delivery:
    return room.invite_students(store, data.target, data.shared, send_invitation)
