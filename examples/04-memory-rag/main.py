from tools import registry

from llm.openai_agent import OpenAIAgent

from harness import AgentHarness

from memory.manager import MemoryManager

from rag.retriever import RAGRetriever


def main():

    # 1. 初始化真实 LLM
    agent = OpenAIAgent()

    # 2. 初始化长期记忆
    memory_manager = MemoryManager()

    # 3. 初始化 RAG
    rag = RAGRetriever(memory_manager)

    # 4. 创建 Harness
    harness = AgentHarness(
        agent=agent,
        registry=registry,
        memory_manager=memory_manager,
        max_steps=10,
        max_retries=2,
        max_replans=1
    )

    print("\n========== AI Agent V4.0 ==========")
    print("1. 执行智能任务")
    print("2. 添加知识文档")
    print("3. 查询长期记忆")
    print("4. 退出")

    while True:

        choice = input("\n请选择功能：").strip()

        if choice == "1":

            task = input("\n请输入任务：")

            state = harness.run(task)

            print("\n========== 执行报告 ==========")
            print("状态：", state.status)
            print("最终答案：", state.final_answer)

        elif choice == "2":

            source = input("文档名称：")
            text = input("请输入文档内容：")

            result = rag.add_document(
                text=text,
                source=source
            )

            print("\n知识库导入成功：")
            print(result)

        elif choice == "3":

            query = input("请输入检索问题：")

            results = memory_manager.recall(
                query,
                top_k=5
            )

            for item in results:
                print("\n记忆编号：", item["id"])
                print("记忆类型：", item["memory_type"])
                print("记忆内容：", item["content"])
                print("相似度：", item["score"])

        elif choice == "4":

            memory_manager.store.close()

            print("Agent 已退出。")
            break

        else:

            print("无效选项，请重新输入。")


if __name__ == "__main__":
    main()
