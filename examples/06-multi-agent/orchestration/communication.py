from datetime import datetime, timezone
import uuid

from pydantic import BaseModel, Field


class AgentMessage(BaseModel):

    message_id: str = Field(
        default_factory=lambda: str(uuid.uuid4())
    )

    sender: str
    receiver: str

    message_type: str = "task_result"

    content: dict = {}

    created_at: str = Field(
        default_factory=lambda:
        datetime.now(timezone.utc).isoformat()
    )


class MessageBus:
    """内存消息队列，适合单进程教学版本。

    原文也说明了：要多进程或分布式 Agent 时应换成 Redis Streams /
    RabbitMQ 之类的消息系统。这个类没有持久化，进程退出消息就没了。
    """

    def __init__(self):
        self.messages = []

    async def send(self, message: AgentMessage):

        self.messages.append(message)

    def get_messages(self, receiver):

        return [
            message
            for message in self.messages
            if message.receiver == receiver
        ]
