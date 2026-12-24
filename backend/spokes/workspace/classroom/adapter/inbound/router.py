from typing import Literal

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from backend.shared.auth.login.adapter.inbound.api.v1.router.login_router import current_user
from ...use_cases import agent_chat, room
from ..outbound.gemini import generate_replies
from ..outbound.store import ClassroomStore

router = APIRouter(prefix="/classroom", tags=["classroom"])


class Action(BaseModel):
    kind: Literal["view", "heartbeat", "move", "leave", "invite", "join", "end", "notice", "profile", "chat"]
    tab: str = Field(pattern=r"^[a-zA-Z0-9-]{1,64}$")
    away: bool = False
    target: str = Field(default="", max_length=80)
    text: str = Field(default="", max_length=300)
    link: str = Field(default="", pattern=r"^(|https://meet\.google\.com/[a-zA-Z0-9-]+)$")
    github: str = Field(default="", pattern=r"^(|https://github\.com/[a-zA-Z0-9_.-]+(/[a-zA-Z0-9_.-]+)?/?)$")
    agent: str = Field(default="", max_length=160)
    project: str = Field(default="", max_length=100)
    avatar: int | None = Field(default=None, ge=1, le=48)


class PublicMember(BaseModel):
    id: str
    name: str
    role: str | None
    team: int | None
    avatar: str
    status: Literal["online", "away", "meeting", "offline"]
    place: str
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


class AgentChatRequest(BaseModel):
    text: str = Field(min_length=1, max_length=500)


class LoungeAgent(BaseModel):
    name: str
    role: str


class AgentMessage(BaseModel):
    sender: Literal["user", "agent"]
    name: str
    text: str
    time: int


class AgentChat(BaseModel):
    agents: list[LoungeAgent]
    messages: list[AgentMessage]


@router.post("/room", response_model=Room | None, response_model_exclude_unset=True)
def classroom(action: Action, actor=Depends(current_user), store=Depends(ClassroomStore)):
    return room.interact(store, actor, action)


@router.get("/agents", response_model=AgentChat)
def agent_history(actor=Depends(current_user), store=Depends(ClassroomStore)):
    return agent_chat.history(store, actor)


@router.post("/agents/chat", response_model=AgentChat)
def agent_message(data: AgentChatRequest, actor=Depends(current_user), store=Depends(ClassroomStore)):
    return agent_chat.send(store, actor, data.text, generate_replies)
