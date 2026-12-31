import asyncio

from config import MCP_ENABLED

from tools import registry

from llm.openai_agent import OpenAIAgent

from memory.manager import MemoryManager

from rag.retriever import RAGRetriever

from mcp_integration.config import MCP_TOOL_ALLOWLIST
from mcp_integration.session import MCPSession
from mcp_integration.bridge import MCPToolBridge

from orchestration.registry import AgentRegistry
from orchestration.shared_state import SharedState
from orchestration.workflow import Workflow

from agents.research_agent import ResearchAgent
from agents.analysis_agent import AnalysisAgent
from agents.data_agent import DataAgent
from agents.writing_agent import WritingAgent
from agents.supervisor import SupervisorAgent


def build_agent_registry(llm=None, rag=None):
    """创建并注册四个专业 Agent。

    llm / rag 传 None 时各 Agent 走内置演示数据，
    这样不配 API Key 也能验证多 Agent 的编排结构。
    """
    agent_registry = AgentRegistry()

    agent_registry.register(ResearchAgent(rag_retriever=rag))
    agent_registry.register(AnalysisAgent(llm=llm))
    agent_registry.register(DataAgent())
    agent_registry.register(WritingAgent(llm=llm))

    return agent_registry


def build_workflow(agent_registry):
    """把「谁依赖谁」写成数据，交给 Workflow 自动分层并行。"""
    wf = Workflow(agent_registry)

    wf.add_step(
        step_id="research",
        agent_name="ResearchAgent",
        description="检索智慧旅游相关研究资料",
        input_data={"keyword": "AI Smart Tourism"}
    )

    wf.add_step(
        step_id="data",
        agent_name="DataAgent",
        description="分析研究指标数据",
        input_data={"data": [0.85, 0.89, 0.91, 0.94]}
    )

    # Analysis 依赖 research 的结果
    wf.add_step(
        step_id="analysis",
        agent_name="AnalysisAgent",
        description="分析智慧旅游技术路线",
        input_data=lambda results: {
            "research_data": results["research"].content
        },
        dependencies=["research"]
    )

    # Writing 依赖前三者
    wf.add_step(
        step_id="writing",
        agent_name="WritingAgent",
        description="生成综合研究报告",
        input_data=lambda results: {
            "agent_results": {
                "research": results["research"].content,
                "analysis": results["analysis"].content,
                "data": results["data"].content
            }
        },
        dependencies=["research", "analysis", "data"]
    )

    return wf


async def main():

    # 1. 初始化 LLM 与记忆（可选：没有 API Key 时各 Agent 走演示数据）
    llm = None
    memory_manager = None
    rag = None

    try:
        llm = OpenAIAgent()
        memory_manager = MemoryManager()
        rag = RAGRetriever(memory_manager)
    except Exception as e:
        print("\n[提示] 未配置 LLM / 记忆，各 Agent 使用内置演示数据：", e)

    # 2. 连接 MCP Server（第五节的成果，多 Agent 共享同一套工具）
    session = None

    if MCP_ENABLED:
        try:
            session = MCPSession().__enter__()

            bridge = MCPToolBridge(
                session=session,
                registry=registry,
                allowlist=MCP_TOOL_ALLOWLIST or None
            )

            print("\n========== MCP 工具已接入 ==========")
            print("新注册工具：", bridge.register_all())

        except Exception as e:
            print("\n[警告] MCP 连接失败，仅使用本地工具：", e)
            session = None

    # 3. 创建 Agent Registry
    agent_registry = build_agent_registry(llm=llm, rag=rag)

    # 4. 创建 Supervisor
    supervisor = SupervisorAgent(agent_registry)

    shared_state = SharedState()

    print("\n========== AI Agent V6.0 · Multi-Agent ==========")
    print("1. Supervisor 固定工作流")
    print("2. Workflow 声明式依赖（自动分层并行）")
    print("3. 查看已注册 Agent")
    print("4. 退出")

    while True:

        choice = input("\n请选择功能：").strip()

        if choice == "1":

            user_task = input("\n请输入任务：").strip()

            if not user_task:
                user_task = (
                    "分析人工智能在智慧旅游中的应用，"
                    "并生成一份研究报告"
                )

            print("用户任务：", user_task)

            try:
                result = await supervisor.execute(user_task)

                print("\n最终报告：")
                print(result.content)

                await shared_state.set("last_report", result.content)

            except Exception as e:
                print("\n[失败] 工作流中断：", e)

        elif choice == "2":

            wf = build_workflow(agent_registry)

            print("\n========== Workflow 分层执行 ==========")

            try:
                results, history = await wf.run()

                print("\n最终报告：")
                print(results["writing"].content)

            except Exception as e:
                print("\n[失败] 工作流中断：", e)

        elif choice == "3":

            print("\n========== 已注册 Agent ==========")

            for item in agent_registry.list_agents():
                print(f"- {item['name']}：{item['description']}")

        elif choice == "4":

            if memory_manager is not None:
                memory_manager.store.close()

            if session is not None:
                session.__exit__(None, None, None)

            print("Agent 已退出。")
            break

        else:

            print("无效选项，请重新输入。")


if __name__ == "__main__":
    asyncio.run(main())
