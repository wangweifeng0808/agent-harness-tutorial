"""把 MCP Client 的生命周期搬到一个后台线程里。

为什么需要这一层：第二节到第四节的 Harness 是同步代码
（ToolExecutor.execute 直接调 tool["function"](**arguments)），
而 MCP 的 Client 只能活在 async with 里，且离开上下文就不能再用。

解决办法：起一个后台线程，线程里跑一个专属事件循环，
Client 的连接建立、工具调用、断开全在这个循环里完成；
主线程通过 run_coroutine_threadsafe 把协程投递进去并等结果，
对外暴露的仍然是同步方法。
"""

import asyncio
import threading
from contextlib import AsyncExitStack

from mcp import Client

from mcp_integration.config import (
    MCP_READ_TIMEOUT,
    MCP_SERVER_URL
)


class MCPSession:
    """同步代码可用的 MCP 会话。用法：

        with MCPSession() as session:
            tools = session.list_tools()
            result = session.call_tool("add_numbers", {"a": 1, "b": 2})
    """

    def __init__(self, url=MCP_SERVER_URL, read_timeout=MCP_READ_TIMEOUT):
        self.url = url
        self.read_timeout = read_timeout

        self._loop = None
        self._thread = None
        self._stack = None
        self._client = None
        self._ready = threading.Event()
        self._error = None

    # ---------- 生命周期 ----------

    def __enter__(self):
        self._loop = asyncio.new_event_loop()
        self._thread = threading.Thread(
            target=self._run_loop,
            name="mcp-session",
            daemon=True
        )
        self._thread.start()

        # 等后台线程把连接建好（或把异常带回来）
        self._ready.wait()

        if self._error:
            self.__exit__(None, None, None)
            raise self._error

        return self

    def __exit__(self, exc_type, exc, tb):
        if self._loop and self._loop.is_running():
            try:
                self._submit(self._stack.aclose())
            except Exception:
                pass
            self._loop.call_soon_threadsafe(self._loop.stop)

        if self._thread:
            self._thread.join(timeout=5)

        self._client = None
        self._stack = None
        self._loop = None
        self._thread = None

        return False

    def _run_loop(self):
        asyncio.set_event_loop(self._loop)

        async def setup():
            self._stack = AsyncExitStack()
            self._client = await self._stack.enter_async_context(
                Client(
                    self.url,
                    read_timeout_seconds=self.read_timeout
                )
            )

        try:
            self._loop.run_until_complete(setup())
        except Exception as e:
            self._error = e
            self._ready.set()
            return

        self._ready.set()
        self._loop.run_forever()

    # ---------- 同步封装 ----------

    def _submit(self, coro):
        future = asyncio.run_coroutine_threadsafe(coro, self._loop)
        return future.result()

    def _require_client(self):
        if self._client is None:
            raise RuntimeError("MCPSession 尚未连接，或已经关闭")
        return self._client

    def list_tools(self):
        """返回 MCP Server 提供的原始 Tool 对象列表。"""
        client = self._require_client()
        return self._submit(client.list_tools()).tools

    def call_tool(self, name, arguments):
        """调用一个 MCP 工具，返回原始 CallToolResult。"""
        client = self._require_client()
        return self._submit(client.call_tool(name, arguments))

    def server_info(self):
        return self._require_client().server_info
