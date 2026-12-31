from dataclasses import dataclass
from typing import Any, Callable


@dataclass
class ToolDefinition:
    name: str
    description: str
    input_schema: dict
    executor: Callable


class ToolRegistry:
    """统一工具注册中心：本地 Python 工具和 MCP 工具都走这里。

    注意与 tools/__init__.py 里那个 ToolRegistry 的区别：
    - tools.ToolRegistry 面向第二节的 OpenAI Function Calling，存同步函数，
      list_tools() 直接产出 OpenAI 工具 schema；
    - 这里的 ToolRegistry 面向 MCP，executor 是异步协程函数，
      input_schema 是 MCP Server 生成的原始 JSON Schema。

    两者靠 mcp_integration/bridge.py 衔接：bridge 把 MCP 工具包成同步函数，
    再注册进 tools.ToolRegistry，于是 Planner 完全不用关心工具来源。
    """

    def __init__(self):
        self.tools = {}

    def register(self, tool: ToolDefinition):
        if tool.name in self.tools:
            raise ValueError(f"工具已存在：{tool.name}")

        self.tools[tool.name] = tool

    def get(self, name: str):
        return self.tools.get(name)

    def list_tools(self):
        return list(self.tools.values())

    async def execute(self, name: str, arguments: dict):

        tool = self.get(name)

        if tool is None:
            raise ValueError(f"找不到工具：{name}")

        return await tool.executor(arguments)
