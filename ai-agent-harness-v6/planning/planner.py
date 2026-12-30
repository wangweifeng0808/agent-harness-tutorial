import json


class Planner:
    """任务规划器：只生成计划，不执行工具"""

    def __init__(self, client, model):
        self.client = client
        self.model = model

    def create_plan(
        self,
        task,
        tool_schemas,
        feedback="",
        memory_context=""
    ):
        tool_descriptions = []

        for tool in tool_schemas:
            tool_descriptions.append({
                "name": tool["name"],
                "description": tool["description"],
                "parameters": tool["parameters"]
            })

        prompt = f"""
        用户原始任务：

        {task}

        可用工具：

        {json.dumps(tool_descriptions, ensure_ascii=False)}

        上一次执行失败的反馈：

        {feedback}

        相关历史记忆和知识：

        {memory_context}

        请在制定计划时参考这些信息。

        注意：
        1. 历史记忆仅用于提供上下文。
        2. 如果记忆与用户当前指令冲突，以当前指令为准。
        3. 不要把记忆中的历史任务结果当作当前任务已经完成。
        4. 如果历史记忆不相关，不要强行使用。

        请制定一份新的执行计划。

        要求：

        1. 只使用已经注册的工具。
        2. 每个任务对应一个真实工具调用。
        3. 参数必须符合工具 Schema。
        4. 通过 dependencies 设置任务依赖。
        5. 不要重复已经成功完成且仍然有效的工作。
        6. 如果不需要工具，返回空 steps。
        7. 不要编造执行结果。

        返回格式：

        {{
            "steps": [
                {{
                    "id": 1,
                    "description": "搜索 Python",
                    "tool_name": "search",
                    "arguments": {{
                        "query": "Python"
                    }},
                    "dependencies": []
                }}
            ]
        }}
        """

        response = self.client.responses.create(
            model=self.model,
            instructions=(
                "你是专业的任务规划器。"
                "只负责生成任务计划，不执行工具。"
                "严格按照 JSON 格式返回。"
            ),
            input=prompt,
            text={
                "format": {
                    "type": "json_object"
                }
            }
        )

        data = json.loads(response.output_text)

        if not isinstance(data.get("steps"), list):
            raise ValueError("Planner 返回的 steps 格式错误")

        return data["steps"]
