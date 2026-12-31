from agents.base import (
    BaseAgent,
    AgentTask,
    AgentResult
)


class DataAgent(BaseAgent):

    def __init__(self):
        super().__init__(
            name="DataAgent",
            description="负责数据处理和统计分析"
        )

    async def execute(
        self,
        task: AgentTask
    ) -> AgentResult:

        data = task.input_data.get(
            "data",
            [0.85, 0.89, 0.91, 0.94]
        )

        # 原文直接 sum(data) / len(data)，空列表会抛 ZeroDivisionError，
        # 而且抛的是异常不是 AgentResult(status="failed")。
        if not data:
            return AgentResult(
                task_id=task.task_id,
                agent_name=self.name,
                status="failed",
                error="data 为空，无法统计"
            )

        try:
            average = sum(data) / len(data)

            result = {
                "count": len(data),
                "average": average,
                "maximum": max(data),
                "minimum": min(data)
            }
        except Exception as e:
            return AgentResult(
                task_id=task.task_id,
                agent_name=self.name,
                status="failed",
                error=f"统计失败：{e}"
            )

        return AgentResult(
            task_id=task.task_id,
            agent_name=self.name,
            status="success",
            content=result
        )
