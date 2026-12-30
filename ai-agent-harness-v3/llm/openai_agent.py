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
