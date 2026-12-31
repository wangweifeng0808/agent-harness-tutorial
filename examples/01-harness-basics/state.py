class AgentState:
    """Agent 运行状态"""

    def __init__(self, task):
        self.task = task

        self.messages = [
            {
                "role": "user",
                "content": task
            }
        ]

        self.tool_results = []

        self.step = 0

        self.status = "running"

        self.final_answer = None

    def add_message(self, role, content):
        self.messages.append({
            "role": role,
            "content": content
        })

    def add_tool_result(self, result):
        self.tool_results.append(result)

    def finish(self, answer):
        self.final_answer = answer
        self.status = "completed"

    def fail(self, reason):
        self.final_answer = reason
        self.status = "failed"

    def to_dict(self):
        return {
            "task": self.task,
            "messages": self.messages,
            "tool_results": self.tool_results,
            "step": self.step,
            "status": self.status,
            "final_answer": self.final_answer
        }
