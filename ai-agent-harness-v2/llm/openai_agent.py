from openai import OpenAI

from config import OPENAI_API_KEY, OPENAI_MODEL


class OpenAIAgent:

    def __init__(self):
        self.client = OpenAI(api_key=OPENAI_API_KEY)
        self.model = OPENAI_MODEL

    def think(self, state, tool_schemas):
        """
        调用真实 LLM 进行推理。

        模型可以：
        1. 直接回答用户
        2. 请求调用一个工具
        3. 请求调用多个工具
        """
        response = self.client.responses.create(
            model=self.model,
            instructions="""
            你是一个智能 AI Agent。
            你的任务是理解用户需求，并合理使用提供的工具。

            执行规则：
            1. 首先理解用户的任务。
            2. 如果需要数学计算，使用 calculator 工具。
            3. 如果需要搜索信息，使用 search 工具。
            4. 如果不需要工具，可以直接回答。
            5. 工具执行后，根据工具结果继续分析。
            6. 不要编造工具执行结果。
            7. 最终给出清晰、完整的答案。
            """,
            input=state.messages,
            tools=tool_schemas,
            tool_choice="auto"
        )

        # 保存模型本次输出，供下一轮推理使用
        state.messages.extend(response.output)

        # 提取模型产生的工具调用
        tool_calls = [
            item for item in response.output
            if item.type == "function_call"
        ]

        if tool_calls:
            return {"type": "tool_calls", "calls": tool_calls}

        # 没有工具调用，说明模型已经可以直接回答
        return {"type": "final", "content": response.output_text}
