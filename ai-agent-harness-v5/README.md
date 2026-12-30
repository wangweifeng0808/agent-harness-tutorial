# ai-agent-harness-v5：MCP 工具生态

第五节的示例代码，对应教程页 <https://wangweifeng0808.github.io/agent-harness-tutorial/part5.html>。

## 运行

需要**两个终端**。

```bash
pip install -r requirements.txt
cp .env.example .env      # 填入真实的 OPENAI_API_KEY 与 OPENAI_MODEL，.env 不要提交
```

终端 1 —— 起 MCP Server：

```bash
mcp run mcp_servers/utility_server.py --transport streamable-http
# 默认监听 http://127.0.0.1:8000/mcp
```

终端 2 —— 起 Agent：

```bash
python main.py
```

只想验证 MCP 链路、不跑 Agent：

```bash
python -m mcp_integration.client
```

有 Node.js 时可以用 Inspector 手动点工具：

```bash
mcp dev mcp_servers/utility_server.py     # 需要 npx
```

不想连 MCP 时在 `.env` 里设 `MCP_ENABLED=0`，Agent 会退回只用本地工具。

## 目录

```
├── main.py                        # 入口：5 选项菜单（多一项「查看可用工具」）
├── harness.py                     # 与 v4 相同，一行未改
├── state.py                       # 与 v4 相同
├── config.py                      # 新增 MCP_ENABLED
├── requirements.txt               # 新增 mcp[cli]
├── .env.example                   # 新增 MCP_SERVER_URL / MCP_READ_TIMEOUT / MCP_TOOL_ALLOWLIST
├── llm/ planning/ execution/ reflection/ memory/ rag/ tools/    # 与 v4 相同
├── mcp_servers/
│   └── utility_server.py          # 自己的 MCP Server：add_numbers / get_current_time / search_knowledge
└── mcp_integration/
    ├── client.py                  # 独立验证脚本：list_tools() + call_tool()
    ├── registry.py                # ToolDefinition + ToolRegistry（异步 executor）
    ├── adapter.py                 # register_mcp_tools()：MCP Tool → ToolDefinition
    ├── session.py                 # MCPSession：把 async Client 搬进后台线程，暴露同步方法
    ├── bridge.py                  # MCP → OpenAI Function Schema 转换 + 注册进 tools.ToolRegistry
    └── config.py                  # MCP 连接配置与工具白名单
```

## 相对第四节的变化

- **Harness / Planner / Executor / Reflection / Memory / RAG 一行都没改。** 这是本节的重点：MCP 工具被 `bridge.py` 包成同步函数后注册进同一个 `tools.registry`，Planner 只看到「工具名 + JSON Schema」，不知道它来自本地 Python 还是远程 MCP。
- 新增 `mcp_servers/`（1 个文件）与 `mcp_integration/`（6 个文件）。
- `main.py` 启动时先连 MCP、把工具注册进 registry，再建 Harness；MCP 连不上只打印警告并退回本地工具，不会让 Agent 起不来。

## 对原文的三处修正

原文代码在 **MCP Python SDK v2** 下跑不通，仓库里已按 v2 改好：

| 位置 | 原文 | v2 实际 | 症状 |
|---|---|---|---|
| `adapter.py` | `tool.inputSchema` | `tool.input_schema` | `AttributeError` |
| `adapter.py` | `result.isError` | `result.is_error` | `AttributeError` |
| `client.py` | `result.structured_content` | 同名，正确 | — |

v2 把协议字段从 camelCase 全面改成 snake_case（线格式仍是 `inputSchema`，但 Python 模型暴露 `input_schema`）。

## 原文没写、仓库补上的三块

1. **`session.py`：同步 Harness 怎么用异步 MCP。** 第二到四节的 `ToolExecutor.execute()` 是同步的 `tool["function"](**arguments)`，而 MCP 的 `Client` 只能活在 `async with` 里、离开上下文就不能复用。`MCPSession` 起一个后台线程跑专属事件循环，主线程用 `run_coroutine_threadsafe` 投递协程并等结果，对外仍是同步方法。
2. **`bridge.py`：原文只画了链路图，没给转换代码。** `to_openai_schema()` 处理三处差异——MCP 生成的 schema 没有 `additionalProperties`、required 只列必填参数、strict 模式不接受 `default`。可选参数被改成 nullable，这样既满足 strict「required 必须覆盖全部属性」，模型又可以合法传 `null`。
3. **权限白名单。** 原文提醒「MCP 工具不能因为被发现就自动获得所有执行权限」，但没给实现。`MCP_TOOL_ALLOWLIST` 为空表示不限制；生产环境建议显式列出，尤其要挡住写文件、改数据库、删数据类工具。

## 注意

- **不要把自己的包命名为 `mcp`。** 官方 SDK 就叫 `mcp`，同名会导入冲突。原文自己也修正了这一点，仓库用的是 `mcp_integration/`。
- `mcp dev` / `mcp run` 会**导入**你的 server 文件，所以 `mcp.run()` 必须放在 `if __name__ == "__main__":` 里，否则导入即启动。
- 传输选项（`port` / `host` / `streamable_http_path`）是 `run()` 的参数，**不是** `MCPServer(...)` 的构造参数，写反会得到 `TypeError: MCPServer.__init__() got an unexpected keyword argument 'port'`。
- SSE 传输已被 Streamable HTTP 取代，新项目不要用。
- 工具函数里**不要 `return` 错误信息**。返回字符串时 `is_error=False`，模型会以为工具成功了。要报错就 `raise ToolError(...)`（模型能读到并自我纠正），协议级错误才用 `MCPError`。
- `result.content` 的元素是联合类型（`TextContent` / `ImageContent` / `ResourceLink` / `EmbeddedResource`），不能假定每个都有 `.text`，要先 `isinstance(item, TextContent)`。
- `mcp[cli]` 要求 Python 3.11+。
- `.env` 只放本地；`data/*.db` 与 `data/*.index` 已加入 `.gitignore`。
