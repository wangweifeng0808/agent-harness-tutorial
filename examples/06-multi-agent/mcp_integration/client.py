import asyncio

from mcp import Client

from mcp_integration.config import (
    MCP_READ_TIMEOUT,
    MCP_SERVER_URL
)


async def main():
    # 连接 MCP Server
    async with Client(
        MCP_SERVER_URL,
        read_timeout_seconds=MCP_READ_TIMEOUT
    ) as client:

        # 1. 自动发现工具
        result = await client.list_tools()

        print("\n发现 MCP 工具：")

        for tool in result.tools:
            print(f"\n工具名称：{tool.name}")
            print(f"工具描述：{tool.description}")
            # SDK v2 起字段是 snake_case：input_schema，不再是 inputSchema
            print(f"参数结构：{tool.input_schema}")

        # 2. 调用加法工具
        print("\n开始调用 add_numbers...")

        result = await client.call_tool(
            "add_numbers",
            {
                "a": 10,
                "b": 20
            }
        )

        print("\n工具执行结果：")
        print(result.structured_content)

        # 3. 调用时间工具
        result = await client.call_tool(
            "get_current_time",
            {}
        )

        print("\n当前时间：")
        print(result)


if __name__ == "__main__":
    asyncio.run(main())
