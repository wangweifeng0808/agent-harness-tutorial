from datetime import datetime

from mcp.server import MCPServer

# 创建 MCP Server
mcp = MCPServer("AI Agent Utility Server")


@mcp.tool()
def add_numbers(a: float, b: float) -> float:
    """计算两个数字之和。"""
    return a + b


@mcp.tool()
def get_current_time() -> str:
    """获取当前系统时间。"""
    return datetime.now().astimezone().isoformat()


@mcp.tool()
def search_knowledge(keyword: str) -> str:
    """根据关键词搜索示例知识库。"""

    knowledge = {
        "MCP": "MCP 是一种用于连接 AI 应用与外部工具、数据源的开放协议。",
        "RAG": "RAG 通过检索外部知识，为大语言模型提供相关上下文。",
        "Agent": "AI Agent 可以规划任务、调用工具并根据执行结果调整策略。",
    }

    results = [
        f"{key}: {value}"
        for key, value in knowledge.items()
        if keyword.lower() in key.lower()
        or keyword.lower() in value.lower()
    ]

    return "\n".join(results) if results else "没有找到相关知识。"


if __name__ == "__main__":
    mcp.run(transport="stdio")
