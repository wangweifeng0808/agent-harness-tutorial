from tools import registry
from llm.openai_agent import OpenAIAgent
from harness import AgentHarness


def main():

    # 1. 创建真实 LLM Agent
    agent = OpenAIAgent()

    # 2. 创建 Harness
    harness = AgentHarness(
        agent=agent,
        registry=registry,
        max_steps=10
    )

    # 3. 用户输入任务
    task = input("\n请输入任务：")

    # 4. 执行任务
    state = harness.run(task)

    # 5. 输出执行状态
    print("\n========== 执行报告 ==========")
    print("状态：", state.status)
    print("执行轮数：", state.step)
    print("工具调用次数：", len(state.tool_results))
    print("最终答案：", state.final_answer)


if __name__ == "__main__":
    main()
