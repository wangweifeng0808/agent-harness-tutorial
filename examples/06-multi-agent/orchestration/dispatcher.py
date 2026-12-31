import asyncio

from agents.base import AgentTask, AgentResult


class AgentDispatcher:

    def __init__(self, registry):
        self.registry = registry

    async def dispatch(
        self,
        agent_name,
        task
    ):

        agent = self.registry.get(agent_name)

        if agent is None:
            raise ValueError(
                f"找不到 Agent：{agent_name}"
            )

        return await agent.execute(task)

    async def dispatch_parallel(self, tasks):
        """tasks 是 [(agent_name, AgentTask), ...]，互相独立时并行跑。

        原文这里失败时返回的是裸 dict，而成功时返回 AgentResult，
        两种类型混在一个列表里，下游处理要额外判断类型。
        仓库版统一返回 AgentResult，失败也走同一个形状。
        """

        async def run_one(item):

            agent_name, task = item

            try:
                return await self.dispatch(
                    agent_name,
                    task
                )

            except Exception as exc:
                return AgentResult(
                    task_id=task.task_id,
                    agent_name=agent_name,
                    status="failed",
                    error=str(exc)
                )

        results = await asyncio.gather(
            *[
                run_one(item)
                for item in tasks
            ]
        )

        return results
