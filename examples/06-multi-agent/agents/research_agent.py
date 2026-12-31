from agents.base import (
    BaseAgent,
    AgentTask,
    AgentResult
)


class ResearchAgent(BaseAgent):

    def __init__(self, rag_retriever=None):
        super().__init__(
            name="ResearchAgent",
            description="负责论文检索和资料收集"
        )
        self.rag_retriever = rag_retriever

    async def execute(
        self,
        task: AgentTask
    ) -> AgentResult:

        keyword = task.input_data.get(
            "keyword",
            task.description
        )

        try:
            if self.rag_retriever:
                results = self.rag_retriever.retrieve(
                    keyword,
                    top_k=5
                )
            else:
                results = [
                    "智慧旅游中的人工智能应用",
                    "旅游推荐系统与深度学习",
                    "基于知识图谱的景点推荐"
                ]
        except Exception as e:
            # 原文这里没有兜底：RAG 抛异常会直接冒到 Supervisor，
            # 而 Supervisor 只检查 status，异常会让整个工作流崩掉。
            return AgentResult(
                task_id=task.task_id,
                agent_name=self.name,
                status="failed",
                error=f"检索失败：{e}"
            )

        return AgentResult(
            task_id=task.task_id,
            agent_name=self.name,
            status="success",
            content=results
        )
