import json


class MemoryWriter:
    """让 LLM 从任务与执行结果中自动提取值得长期保存的信息"""

    def __init__(self, client, model, memory_manager):
        self.client = client
        self.model = model
        self.memory_manager = memory_manager

    def extract(self, task, result):
        prompt = f"""
        请从下面的用户任务和执行结果中，
        提取值得长期保存的信息。

        用户任务：
        {task}

        执行结果：
        {result}

        提取规则：

        1. 只保存具有长期价值的信息。
        2. 优先提取项目配置、技术选择、
           用户明确表达的长期偏好和有效经验。
        3. 不保存临时问题和无长期价值的内容。
        4. 不保存 API Key、密码、Token 等秘密。
        5. 不推测用户没有明确表达的事实。
        6. 不保存敏感个人信息。
        7. 已经存在的信息尽量避免重复。

        memory_type 只能使用：

        user_preference
        project
        knowledge
        experience

        importance 范围为 1 到 5。

        如果没有值得保存的信息，返回空 memories。

        返回 JSON：

        {{
            "memories": [
                {{
                    "content": "记忆内容",
                    "memory_type": "project",
                    "importance": 5
                }}
            ]
        }}
        """

        response = self.client.responses.create(
            model=self.model,
            instructions=(
                "你是一个严谨的长期记忆提取器。"
                "只提取原文明确支持的信息。"
            ),
            input=prompt,
            text={
                "format": {
                    "type": "json_object"
                }
            }
        )

        data = json.loads(
            response.output_text
        )

        saved = []

        allowed_types = {
            "user_preference",
            "project",
            "knowledge",
            "experience"
        }

        for item in data.get("memories", []):
            content = item.get("content", "").strip()
            memory_type = item.get("memory_type")
            importance = item.get("importance", 3)

            # 四道过滤：空内容、非法类型、importance 类型、importance 范围
            if not content:
                continue

            if memory_type not in allowed_types:
                continue

            if not isinstance(importance, int):
                continue

            if not 1 <= importance <= 5:
                continue

            memory_id = self.memory_manager.remember(
                content=content,
                memory_type=memory_type,
                source="memory_writer",
                importance=importance
            )

            saved.append({
                "id": memory_id,
                "content": content,
                "memory_type": memory_type
            })

        return saved
