class PlanExecutor:
    """计划执行器：按依赖关系找出可执行任务并调用工具"""

    def __init__(self, tool_executor, registry):
        self.tool_executor = tool_executor
        self.registry = registry

    def get_ready_steps(self, plan):
        """
        找出所有依赖已经完成的待执行任务。
        """
        completed_ids = {
            step.id
            for step in plan
            if step.status == "completed"
        }

        ready_steps = []

        for step in plan:
            if step.status != "pending":
                continue

            # 检查依赖任务是否全部完成
            if all(
                dependency in completed_ids
                for dependency in step.dependencies
            ):
                ready_steps.append(step)

        return ready_steps

    def execute_step(self, step):
        """
        执行一个计划任务。
        """
        step.status = "running"
        step.attempts += 1

        try:
            result = self.tool_executor.execute(
                step.tool_name,
                step.arguments
            )

            step.result = result

            if result["success"]:
                step.status = "completed"
                step.error = None
            else:
                step.status = "failed"
                step.error = result["error"]

            return result

        except Exception as e:
            step.status = "failed"
            step.error = str(e)
            return {
                "success": False,
                "error": str(e)
            }
