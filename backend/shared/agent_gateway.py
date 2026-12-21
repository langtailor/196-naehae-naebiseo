from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from typing import Any


@dataclass(frozen=True)
class AgentTask:
    user_id: str
    role: str
    request: str


@dataclass(frozen=True)
class AgentResult:
    agent: str
    intent: str
    status: str
    text: str
    data: dict[str, Any] = field(default_factory=dict)


class AgentGateway(ABC):
    name: str

    @abstractmethod
    def can_handle(self, task: AgentTask) -> bool: ...

    @abstractmethod
    async def run(self, task: AgentTask) -> AgentResult: ...
