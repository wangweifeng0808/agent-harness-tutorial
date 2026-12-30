from abc import ABC, abstractmethod
from datetime import datetime, timezone
from typing import Any
import uuid

from pydantic import BaseModel, Field


class AgentTask(BaseModel):
    task_id: str = Field(
        default_factory=lambda: str(uuid.uuid4())
    )
    description: str
    input_data: dict = {}
    context: dict = {}


class AgentResult(BaseModel):
    task_id: str
    agent_name: str
    status: str
    content: Any = None
    error: str | None = None
    created_at: str = Field(
        default_factory=lambda:
        datetime.now(timezone.utc).isoformat()
    )


class BaseAgent(ABC):

    def __init__(
        self,
        name: str,
        description: str
    ):
        self.name = name
        self.description = description

    @abstractmethod
    async def execute(
        self,
        task: AgentTask
    ) -> AgentResult:
        pass
