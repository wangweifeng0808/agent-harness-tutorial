"""MCP 工具 → 第二节那套 OpenAI Function Calling 格式的转换层。

原文只画了一张链路图（「MCP Tool Schema → OpenAI Function Schema → …」），
没有给代码。这里补上三件事：

1. to_openai_schema()：把 MCP Server 生成的 input_schema 规范化成
   OpenAI strict 模式能接受的形状。
2. MCPToolBridge：把异步的 MCP executor 包成同步函数，
   注册进 tools.ToolRegistry，于是 Planner / Executor / Reflection
   完全不用知道工具是本地 Python 还是远程 MCP。
3. 权限白名单：只有 allowlist 里的工具才会被注册。
"""

import copy

from mcp.types import TextContent


# ---------- Schema 规范化 ----------

def _normalize_object(node):
    """递归处理 object 节点，让它满足 OpenAI strict 模式的要求。"""
    if not isinstance(node, dict):
        return node

    if node.get("type") == "object" or "properties" in node:
        properties = node.get("properties", {})

        node["additionalProperties"] = False

        # strict 模式要求 required 覆盖 properties 里的每一个键
        node["required"] = sorted(properties.keys())

        for key, value in properties.items():
            properties[key] = _normalize_object(value)

    if "items" in node:
        node["items"] = _normalize_object(node["items"])

    if "$defs" in node:
        for key, value in node["$defs"].items():
            node["$defs"][key] = _normalize_object(value)

    for key in ("anyOf", "oneOf", "allOf"):
        if key in node:
            node[key] = [_normalize_object(item) for item in node[key]]

    return node


def _make_nullable(node):
    """strict 模式下可选参数仍必须出现在 required 里，
    所以把它的类型放宽成「原类型 或 null」，模型就能合法地传 null。"""
    if not isinstance(node, dict) or "type" not in node:
        return node

    if isinstance(node["type"], list):
        if "null" not in node["type"]:
            node["type"] = node["type"] + ["null"]
        return node

    if node["type"] == "null":
        return node

    original = dict(node)
    original.pop("default", None)

    return {"anyOf": [original, {"type": "null"}]}


def to_openai_schema(input_schema):
    """MCP input_schema → OpenAI strict 模式可用的 parameters。

    处理三处差异：
    - MCP 生成的 schema 没有 additionalProperties，strict 模式要求 false
    - MCP 的 required 只列必填参数，strict 要求列全
    - strict 模式不接受 default 关键字，可选参数要改成 nullable
    """
    schema = copy.deepcopy(input_schema or {})

    schema.pop("$schema", None)

    required = set(schema.get("required", []))
    properties = schema.get("properties", {})

    for key, value in properties.items():
        if key not in required:
            properties[key] = _make_nullable(value)

    return _normalize_object(schema)


def to_openai_tool(name, description, input_schema):
    """产出第二节 tools.ToolRegistry.list_tools() 那种形状的条目。"""
    return {
        "type": "function",
        "name": name,
        "description": description or "",
        "parameters": to_openai_schema(input_schema),
        "strict": True
    }


# ---------- 桥接 ----------

class MCPToolBridge:
    """把 MCPSession 暴露的工具注册进第二节的 tools.ToolRegistry。"""

    def __init__(self, session, registry, allowlist=None):
        self.session = session
        self.registry = registry
        self.allowlist = allowlist
        self.registered = []

    def register_all(self):
        for tool in self.session.list_tools():

            if self.allowlist and tool.name not in self.allowlist:
                continue

            if self.registry.get_tool(tool.name) is not None:
                raise ValueError(
                    f"工具名冲突：{tool.name} 已在本地注册，"
                    "请给 MCP 工具加前缀或改本地工具名"
                )

            self.registry.register(
                name=tool.name,
                func=self._make_sync_executor(tool.name),
                description=tool.description or "",
                parameters=to_openai_schema(tool.input_schema)
            )

            self.registered.append(tool.name)

        return self.registered

    def _make_sync_executor(self, tool_name):
        """把一次 MCP 调用包成 tools.ToolExecutor 期望的同步函数。

        tools.ToolExecutor 会做 tool["function"](**arguments)，
        所以这里返回的函数必须接收 **arguments。
        """

        def run(**arguments):
            result = self.session.call_tool(tool_name, arguments)

            if result.is_error:
                detail = " | ".join(
                    item.text
                    for item in result.content
                    if isinstance(item, TextContent)
                )
                raise RuntimeError(
                    f"MCP 工具执行失败：{tool_name}"
                    + (f"（{detail}）" if detail else "")
                )

            # structured_content 是给程序用的结构化结果；
            # 没有声明返回类型时它可能是 None，这时退回文本块。
            if result.structured_content is not None:
                return result.structured_content

            return "\n".join(
                item.text
                for item in result.content
                if isinstance(item, TextContent)
            )

        run.__name__ = tool_name
        return run
