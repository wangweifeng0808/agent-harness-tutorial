from harness import AgentHarness
from tools.calculator import calculator
from tools.search import search


def mock_agent(state, available_tools):
    """模拟 Agent 的决策过程"""

    task = state.task

    # 已经有计算结果，就生成最终回答
    if state.tool_results:

        result = state.tool_results[-1]

        if result["success"]:
            return {
                "type": "final",
                "content": f"任务完成，工具返回结果：{result['result']}"
            }

        return {
            "type": "final",
            "content": f"工具执行失败：{result['error']}"
        }

    # 根据任务决定调用什么工具
    if "计算" in task:

        return {
            "type": "tool_call",
            "tool": "calculator",
            "arguments": {
                "a": 100,
                "b": 200,
                "operation": "add"
            }
        }

    elif "搜索" in task:

        return {
            "type": "tool_call",
            "tool": "search",
            "arguments": {
                "query": task
            }
        }

    # 不需要工具
    return {
        "type": "final",
        "content": "这是一个不需要工具的普通任务。"
    }


if __name__ == "__main__":

    # 1. 创建 Harness
    harness = AgentHarness(
        agent=mock_agent,
        max_steps=10
    )

    # 2. 注册工具
    harness.register_tool(
        "calculator",
        calculator,
        "数学计算工具"
    )

    harness.register_tool(
        "search",
        search,
        "信息搜索工具"
    )

    # 3. 执行任务
    result = harness.run("计算 100 + 200")

    # 4. 输出结果
    print("\n最终运行状态：")
    print(result)
