from dataclasses import dataclass, field


@dataclass
class AgentState:

    task: str

    messages: list = field(default_factory=list)

    tool_results: list = field(default_factory=list)

    step: int = 0

    status: str = "initialized"

    final_answer: str = ""

    def __post_init__(self):
        if not self.messages:
            self.messages.append({
                "role": "user",
                "content": self.task
            })
