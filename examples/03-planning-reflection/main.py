from tools import registry
from llm.openai_agent import OpenAIAgent
from harness import AgentHarness


def main():

    # 1. 初始化真实 LLM
    agent = OpenAIAgent()

    # 2. 创建 Agent Harness
    harness = AgentHarness(
        agent=agent,
        registry=registry,
        max_steps=10,
        max_retries=2,
        max_replans=1
    )

    # 3. 接收用户任务
    task = input("\n请输入任务：")

    # 4. 执行完整 Agent 工作流
    state = harness.run(task)

    # 5. 输出执行报告
    print("\n========== Agent 执行报告 ==========")
    print("任务状态：", state.status)
    print("执行次数：", state.step)
    print("工具调用次数：", len(state.tool_results))
    print("反思次数：", len(state.reflection_history))

    print("\n========== 任务计划 ==========")

    for step in state.plan:
        print({
            "id": step.id,
            "description": step.description,
            "tool": step.tool_name,
            "status": step.status,
            "attempts": step.attempts
        })

    print("\n========== 最终答案 ==========")
    print(state.final_answer)


if __name__ == "__main__":
    main()
