from state import AgentState


class ToolRegistry:
    """工具注册中心"""

    def __init__(self):
        self.tools = {}

    def register(self, name, func, description=""):
        """注册工具"""

        self.tools[name] = {
            "function": func,
            "description": description
        }

        print(f"[Registry] 注册工具: {name}")

    def get_tool(self, name):
        """获取工具"""

        return self.tools.get(name)

    def list_tools(self):
        """列出所有工具"""

        return {
            name: info["description"]
            for name, info in self.tools.items()
        }


class ToolExecutor:
    """工具执行器"""

    def __init__(self, registry):
        self.registry = registry

    def execute(self, tool_name, arguments):
        """执行指定工具"""

        tool = self.registry.get_tool(tool_name)

        if tool is None:
            raise ValueError(f"工具不存在: {tool_name}")

        func = tool["function"]

        try:
            result = func(**arguments)

            print(f"[Executor] 执行工具: {tool_name}")
            print(f"[Executor] 执行结果: {result}")

            return {
                "success": True,
                "tool": tool_name,
                "result": result
            }

        except Exception as e:
            return {
                "success": False,
                "tool": tool_name,
                "error": str(e)
            }


class AgentHarness:
    """Agent Harness 核心执行框架"""

    def __init__(self, agent, max_steps=10):
        self.registry = ToolRegistry()

        self.executor = ToolExecutor(self.registry)

        self.agent = agent

        self.max_steps = max_steps

    def register_tool(self, name, func, description=""):
        self.registry.register(
            name,
            func,
            description
        )

    def run(self, task):
        """执行 Agent 任务"""

        state = AgentState(task)

        print("\n========== Agent 开始运行 ==========")

        while state.status == "running":

            # 1. 检查最大执行次数
            if state.step >= self.max_steps:
                state.fail("超过最大执行步数")
                break

            state.step += 1

            print(f"\n[Harness] Step {state.step}")

            # 2. Agent 分析任务
            action = self.agent(
                state,
                self.registry.list_tools()
            )

            # 3. 判断 Agent 的决策
            if action["type"] == "tool_call":

                tool_name = action["tool"]

                arguments = action.get("arguments", {})

                # 4. 执行工具
                result = self.executor.execute(
                    tool_name,
                    arguments
                )

                # 5. 保存工具结果
                state.add_tool_result(result)

                state.add_message(
                    "tool",
                    result
                )

            elif action["type"] == "final":

                # 6. 生成最终结果
                state.finish(action["content"])

            else:
                state.fail("未知的 Agent 动作类型")

        print("\n========== Agent 执行结束 ==========")

        return state.to_dict()
