import json


class Planner:
    """任务规划器：只生成计划，不执行工具"""

    def __init__(self, client, model):
        self.client = client
        self.model = model

    def create_plan(self, task, tool_schemas, feedback=""):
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
