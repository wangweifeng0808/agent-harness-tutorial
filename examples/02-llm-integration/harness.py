import json

from state import AgentState
from tools import ToolExecutor


class AgentHarness:

    def __init__(self, agent, registry, max_steps=10):
        self.agent = agent
        self.registry = registry
        self.executor = ToolExecutor(registry)
        self.max_steps = max_steps

    def run(self, task):
        state = AgentState(task=task)
        state.status = "running"

        print("\n========== Agent 开始执行 ==========")
        print("用户任务：", task)

        for step in range(self.max_steps):
            state.step = step + 1
            print(f"\n========== 第 {state.step} 轮推理 ==========")

            # 1. 调用真实 LLM
            decision = self.agent.think(state, self.registry.list_tools())

            # 2. 判断是否已经得到最终答案
            if decision["type"] == "final":
                state.final_answer = decision["content"]
                state.status = "completed"
                print("\n========== Agent 执行完成 ==========")
                print(state.final_answer)
                return state

            # 3. 处理模型产生的工具调用
            if decision["type"] == "tool_calls":
                for call in decision["calls"]:
                    tool_name = call.name
                    arguments = json.loads(call.arguments)

                    print("\n调用工具：", tool_name)
                    print("工具参数：", arguments)

                    # 4. Harness 执行 Python 工具
                    result = self.executor.execute(tool_name, arguments)
                    print("执行结果：", result)

                    state.tool_results.append({
                        "tool": tool_name,
                        "arguments": arguments,
                        "result": result
                    })

                    # 5. 将工具执行结果反馈给 LLM
                    state.messages.append({
                        "type": "function_call_output",
                        "call_id": call.call_id,
                        "output": json.dumps(result, ensure_ascii=False)
                    })

        # 超过最大执行轮数
        state.status = "stopped"
        state.final_answer = "Agent 达到最大执行轮数，任务未能完成。"
        print(state.final_answer)
        return state
