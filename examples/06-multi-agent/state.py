from dataclasses import dataclass, field
from typing import Optional


@dataclass
class PlanStep:
    """计划中的一个子任务"""

    id: int

    description: str

    tool_name: str

    arguments: dict

    dependencies: list = field(default_factory=list)

    status: str = "pending"

    result: Optional[dict] = None

    attempts: int = 0

    error: Optional[str] = None


@dataclass
class AgentState:

    task: str

    messages: list = field(default_factory=list)

    tool_results: list = field(default_factory=list)

    plan: list = field(default_factory=list)

    step: int = 0

    status: str = "initialized"

    final_answer: str = ""

    reflection_history: list = field(default_factory=list)

    def __post_init__(self):
        if not self.messages:
            self.messages.append({
                "role": "user",
                "content": self.task
            })
