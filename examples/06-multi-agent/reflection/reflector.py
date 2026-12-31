import json


class Reflector:
    """反思模块：分析执行结果，决定下一步行动"""

    def __init__(self, client, model):
        self.client = client
        self.model = model

    def reflect(
        self,
        task,
        step,
        result,
        history,
        memory_context=""
    ):
        prompt = f"""
        用户总任务：

        {task}

        当前子任务：

        {step.description}

        使用工具：

        {step.tool_name}

        使用参数：

        {json.dumps(step.arguments, ensure_ascii=False)}

        执行结果：

        {json.dumps(result, ensure_ascii=False)}

        历史反思：

        {json.dumps(history, ensure_ascii=False)}

        历史相关记忆：

        {memory_context}

        请结合历史经验分析当前执行结果。

        如果历史经验可以帮助修复问题，
        可以考虑采用，但不能忽略当前实际执行结果。

        请分析当前任务是否成功。

        只能返回以下四种决策：

        continue：当前任务成功，可以继续。

        retry：当前任务失败，但可以修改参数重试。

        replan：当前计划不合理，需要重新制定计划。

        finish：整个用户任务已经完成。

        返回 JSON：

        {{
            "decision": "continue",
            "reason": "任务执行成功",
            "new_arguments": {{}},
            "feedback": "继续执行下一任务"
        }}
        """

        response = self.client.responses.create(
            model=self.model,
            instructions="""
            你是一个严谨的 AI Agent Reflection 模块。

            必须根据实际执行结果判断任务状态。

            不允许把失败的任务判断为成功。

            不允许编造工具执行结果。

            只有全部任务已经满足用户目标时才能 finish。

            retry 必须给出合理的新参数。

            如果现有工具无法解决问题，应选择 replan。
            """,
            input=prompt,
            text={
                "format": {
                    "type": "json_object"
                }
            }
        )

        return json.loads(response.output_text)
