from openai import OpenAI

from config import OPENAI_API_KEY, OPENAI_MODEL


class OpenAIAgent:
    """
    统一管理 OpenAI 客户端。

    Planner、Reflector 与最终报告生成共用同一个 client 和 model，
    避免各自创建连接。think() 仍然保留，供自由工具调用与后续扩展使用。
    """

    def __init__(self):
        self.client = OpenAI(api_key=OPENAI_API_KEY)
        self.model = OPENAI_MODEL

    async def generate(self, prompt, instructions=None):
        """给第六节的专业 Agent 用的异步文本生成接口。

        原文里 AnalysisAgent / WritingAgent 调的是 `await self.llm.generate(...)`，
        并注明这是「适配接口示意，需要根据 Phase 2 的实际 LLM 封装实现」。
        OpenAI 的同步 client 没有 async 版本，所以这里用 asyncio.to_thread
        把阻塞调用丢到线程池——否则并行 Agent 会卡在同一个事件循环里，
        asyncio.gather 的并行就退化成串行。
        """
        import asyncio

        def _call():
            return self.client.responses.create(
                model=self.model,
                instructions=instructions or (
                    "你是一个专业 AI Agent。"
                    "必须根据提供的资料回答，不得编造事实。"
                ),
                input=prompt
            )

        response = await asyncio.to_thread(_call)

        return response.output_text

    def think(self, state, tool_schemas):
        response = self.client.responses.create(
            model=self.model,
            instructions="""
            你是一个专业 AI Agent。

            你负责理解任务、分析信息、
            调用工具以及生成最终答案。

            必须根据真实工具结果回答，
            不得编造执行结果。
            """,
            input=state.messages,
            tools=tool_schemas,
            tool_choice="auto"
        )

        state.messages.extend(response.output)

        tool_calls = [
            item
            for item in response.output
            if item.type == "function_call"
        ]

        if tool_calls:
            return {
                "type": "tool_calls",
                "calls": tool_calls
            }

        return {
            "type": "final",
            "content": response.output_text
        }
