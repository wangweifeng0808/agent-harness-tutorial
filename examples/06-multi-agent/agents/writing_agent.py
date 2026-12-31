from agents.base import (
    BaseAgent,
    AgentTask,
    AgentResult
)


class WritingAgent(BaseAgent):

    def __init__(self, llm=None):
        super().__init__(
            name="WritingAgent",
            description="负责生成综合研究报告"
        )
        self.llm = llm

    async def execute(
        self,
        task: AgentTask
    ) -> AgentResult:

        results = task.input_data.get(
            "agent_results",
            {}
        )

        try:
            if self.llm:
                report = await self.llm.generate(
                    f"""
                    请根据以下研究结果生成报告：

                    {results}

                    报告需要包含：
                    1. 研究背景
                    2. 相关研究
                    3. 技术分析
                    4. 数据分析
                    5. 总结与展望
                    """
                )
            else:
                report = (
                    "# 智慧旅游人工智能研究报告\n\n"
                    f"研究结果：\n{results}"
                )
        except Exception as e:
            return AgentResult(
                task_id=task.task_id,
                agent_name=self.name,
                status="failed",
                error=f"报告生成失败：{e}"
            )

        return AgentResult(
            task_id=task.task_id,
            agent_name=self.name,
            status="success",
            content=report
        )
