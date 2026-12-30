"""MCP 连接配置：集中管理要连接的 MCP Server。"""

import os

from dotenv import load_dotenv

load_dotenv()

# Streamable HTTP 端点。mcp run 默认监听 127.0.0.1:8000，路径 /mcp
MCP_SERVER_URL = os.getenv(
    "MCP_SERVER_URL",
    "http://localhost:8000/mcp"
)

# 单次 MCP 请求超时（秒）。不设则默认无超时，Server 挂死会一直阻塞
MCP_READ_TIMEOUT = float(
    os.getenv("MCP_READ_TIMEOUT", "30")
)

# 允许 Agent 调用的 MCP 工具白名单。
# 空列表表示不限制；生产环境建议显式列出，尤其要挡住写文件、改数据库类工具。
MCP_TOOL_ALLOWLIST = [
    item.strip()
    for item in os.getenv("MCP_TOOL_ALLOWLIST", "").split(",")
    if item.strip()
]
