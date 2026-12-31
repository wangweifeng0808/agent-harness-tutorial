from mcp.types import TextContent

from mcp_integration.registry import ToolDefinition


def _extract_text(result):
    """把 CallToolResult.content 里的文本块抽出来。

    content 的元素类型是联合类型（TextContent / ImageContent /
    AudioContent / ResourceLink / EmbeddedResource），不能假定每个
    元素都有 .text，所以必须先做类型收窄。
    """
    texts = []

    for item in result.content:
        if isinstance(item, TextContent):
            texts.append(item.text)
        else:
            texts.append(f"[{type(item).__name__}]")

    return texts


def register_mcp_tools(registry, client, tools, allowlist=None):
    """把 MCP Server 的工具列表包装成 ToolDefinition 并注册。

    allowlist 为 None 或空列表表示不限制；给了名字列表就只注册名单内的工具。
    """

    registered = []

    for tool in tools:

        if allowlist and tool.name not in allowlist:
            continue

        # 为每个 MCP 工具创建执行函数
        async def executor(arguments, tool_name=tool.name):
            result = await client.call_tool(
                tool_name,
                arguments
            )

            # SDK v2 起字段是 snake_case：is_error，不再是 isError
            if result.is_error:
                # 原文只抛一句「执行失败」，把 Server 端的具体报错丢了。
                # 这里把文本块一起带出去，Reflection 才有可能判断该不该 retry。
                detail = " | ".join(_extract_text(result))
                raise RuntimeError(
                    f"MCP 工具执行失败：{tool_name}"
                    + (f"（{detail}）" if detail else "")
                )

            return {
                "structured_content": result.structured_content,
                "content": _extract_text(result)
            }

        definition = ToolDefinition(
            name=tool.name,
            description=tool.description or "",
            # SDK v2 起字段是 snake_case：input_schema，不再是 inputSchema
            input_schema=tool.input_schema,
            executor=executor
        )

        registry.register(definition)
        registered.append(tool.name)

    return registered
