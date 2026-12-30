from config import MCP_ENABLED

from tools import registry

from llm.openai_agent import OpenAIAgent

from harness import AgentHarness

from memory.manager import MemoryManager

from rag.retriever import RAGRetriever

from mcp_integration.config import MCP_TOOL_ALLOWLIST
from mcp_integration.session import MCPSession
from mcp_integration.bridge import MCPToolBridge


def main():

    # 1. 初始化真实 LLM
    agent = OpenAIAgent()

    # 2. 初始化长期记忆
    memory_manager = MemoryManager()

    # 3. 初始化 RAG
    rag = RAGRetriever(memory_manager)

    # 4. 连接 MCP Server，把它的工具注册进同一个 registry
    #    注意：MCP Server 要先在另一个终端起来：
    #      mcp run mcp_servers/utility_server.py --transport streamable-http
    session = None

    if MCP_ENABLED:
        try:
            session = MCPSession().__enter__()

            bridge = MCPToolBridge(
                session=session,
                registry=registry,
                allowlist=MCP_TOOL_ALLOWLIST or None
            )

            names = bridge.register_all()

            print("\n========== MCP 工具已接入 ==========")
            print("Server：", session.server_info())
            print("新注册工具：", names)

        except Exception as e:
            # MCP 挂了不该让整个 Agent 起不来：退回只用本地工具
            print("\n[警告] MCP 连接失败，仅使用本地工具：", e)
            session = None

    # 5. 创建 Harness（与第四节完全一致，Planner 不知道工具来源）
    harness = AgentHarness(
        agent=agent,
        registry=registry,
        memory_manager=memory_manager,
        max_steps=10,
        max_retries=2,
        max_replans=1
    )

    print("\n========== AI Agent V5.0 ==========")
    print("1. 执行智能任务")
    print("2. 添加知识文档")
    print("3. 查询长期记忆")
    print("4. 查看可用工具")
    print("5. 退出")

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

            print("\n========== 当前可用工具 ==========")

            for tool in registry.list_tools():
                print(f"- {tool['name']}：{tool['description']}")

        elif choice == "5":

            memory_manager.store.close()

            if session is not None:
                session.__exit__(None, None, None)

            print("Agent 已退出。")
            break

        else:

            print("无效选项，请重新输入。")


if __name__ == "__main__":
    main()
