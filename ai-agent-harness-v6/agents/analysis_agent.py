from agents.base import (
    BaseAgent,
    AgentTask,
    AgentResult
)


class AnalysisAgent(BaseAgent):

    def __init__(self, llm=None):
        super().__init__(
            name="AnalysisAgent",
            description="负责技术分析和方案研究"
        )
        self.llm = llm

    async def execute(
        self,
        task: AgentTask
    ) -> AgentResult:

        research_data = task.input_data.get(
            "research_data",
            []
        )

        try:
            if self.llm:
                analysis = await self.llm.generate(
                    f"""
                    请分析以下研究资料：

                    {research_data}

                    重点分析：
                    1. 核心技术
                    2. 算法模型
                    3. 技术路线
                    4. 存在的问题
                    """
                )
            else:
                analysis = (
                    "示例分析：可以从知识图谱、"
                    "推荐算法和多模态模型三个方向展开。"
                )
        except Exception as e:
            return AgentResult(
                task_id=task.task_id,
                agent_name=self.name,
                status="failed",
                error=f"分析失败：{e}"
            )

        return AgentResult(
            task_id=task.task_id,
            agent_name=self.name,
            status="success",
            content=analysis
        )
