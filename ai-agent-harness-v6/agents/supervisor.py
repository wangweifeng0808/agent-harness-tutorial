import asyncio

from agents.base import AgentTask
from orchestration.aggregator import ResultAggregator
from orchestration.communication import AgentMessage, MessageBus


class SupervisorAgent:
    """主控智能体：固定工作流版本。

    原文建议第一版先用固定流程把协作机制跑通，再让 LLM 动态决定
    Agent 选择与任务分配。这份代码就是那个「第一版」。
    """

    def __init__(self, registry, message_bus=None, shared_state=None):
        self.registry = registry
        self.message_bus = message_bus or MessageBus()
        self.shared_state = shared_state

    async def execute(self, user_task):

        # 1. 获取 Agent
        research = self.registry.get(
            "ResearchAgent"
        )

        analysis = self.registry.get(
            "AnalysisAgent"
        )

        data_agent = self.registry.get(
            "DataAgent"
        )

        writing = self.registry.get(
            "WritingAgent"
        )

        missing = [
            name
            for name, agent in [
                ("ResearchAgent", research),
                ("AnalysisAgent", analysis),
                ("DataAgent", data_agent),
                ("WritingAgent", writing)
            ]
            if agent is None
        ]

        if missing:
            raise ValueError(
                "以下 Agent 未注册：" + "、".join(missing)
            )

        # 2. Research 和 Data 并行执行
        research_task = AgentTask(
            description="检索智慧旅游相关研究资料",
            input_data={
                "keyword": user_task
            }
        )

        data_task = AgentTask(
            description="分析研究指标数据",
            input_data={
                "data": [0.85, 0.89, 0.91, 0.94]
            }
        )

        research_result, data_result = (
            await asyncio.gather(
                research.execute(research_task),
                data_agent.execute(data_task)
            )
        )

        # 3. 检查上游执行结果
        if research_result.status != "success":
            raise RuntimeError(
                "Research Agent 执行失败："
                + (research_result.error or "未知原因")
            )

        if data_result.status != "success":
            raise RuntimeError(
                "Data Agent 执行失败："
                + (data_result.error or "未知原因")
            )

        # Research 把结果发给 Analysis，走一遍消息总线
        await self.message_bus.send(
            AgentMessage(
                sender="ResearchAgent",
                receiver="AnalysisAgent",
                message_type="task_result",
                content={"papers": research_result.content}
            )
        )

        # 4. Analysis 依赖 Research 结果
        analysis_task = AgentTask(
            description="分析智慧旅游技术路线",
            input_data={
                "research_data": research_result.content
            }
        )

        analysis_result = await analysis.execute(
            analysis_task
        )

        if analysis_result.status != "success":
            raise RuntimeError(
                "Analysis Agent 执行失败："
                + (analysis_result.error or "未知原因")
            )

        # 5. 汇总结果
        all_results = ResultAggregator.collect(
            [research_result, analysis_result, data_result]
        )

        if self.shared_state is not None:
            await self.shared_state.set("agent_results", all_results)
            await self.shared_state.set("user_task", user_task)

        # 6. Writing Agent 生成报告
        writing_task = AgentTask(
            description="生成综合研究报告",
            input_data={
                "agent_results": all_results
            }
        )

        final_result = await writing.execute(
            writing_task
        )

        return final_result
