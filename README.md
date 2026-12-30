# AI Agent 系列 · 交互学习版

用原生 Python 从零实现 Agent 的六节交互式教程（HTML 单文件，离线可开，无外部依赖），配套原文示例代码。

| 节 | 教程页 | 示例代码 | 原文 |
|---|---|---|---|
| 一 · Harness 基础实现 | <https://wangweifeng0808.github.io/agent-harness-tutorial/> | `ai-agent-harness/` | [青云杰 / BioPaper Lab，2026-12-07](https://mp.weixin.qq.com/s/R_BapRaXR3DivpmSxbbPSg) |
| 二 · 接入真实 LLM | <https://wangweifeng0808.github.io/agent-harness-tutorial/part2.html> | `ai-agent-harness-v2/` | [青云杰 / BioPaper Lab，2026-12-09](https://mp.weixin.qq.com/s/dS3VdBquS4cXBhymBxFnew) |
| 三 · Planning + Reflection | <https://wangweifeng0808.github.io/agent-harness-tutorial/part3.html> | `ai-agent-harness-v3/` | [青云杰 / BioPaper Lab，2026-12-21](https://mp.weixin.qq.com/s/ZgZTL2YyvR750auIzzoxCA) |
| 四 · Memory + RAG | <https://wangweifeng0808.github.io/agent-harness-tutorial/part4.html> | `ai-agent-harness-v4/` | [青云杰 / BioPaper Lab，2026-12-23](https://mp.weixin.qq.com/s/fcjJ55QKHOdfWa5d698KUw) |
| 五 · MCP 工具生态 | <https://wangweifeng0808.github.io/agent-harness-tutorial/part5.html> | `ai-agent-harness-v5/` | [青云杰 / BioPaper Lab，2026-12-28](https://mp.weixin.qq.com/s/iz2ZiMU4dbLki4EQReDhhw) |
| 六 · Multi-Agent | <https://wangweifeng0808.github.io/agent-harness-tutorial/part6.html> | `ai-agent-harness-v6/` | [青云杰 / BioPaper Lab，2026-12-29](https://mp.weixin.qq.com/s/whh_pTFgL_mr_XkEQzAnFg) |

本仓库是学习用的交互改写版：代码与结构依据原文（缩进与个别空格已修正），交互演示、批注与自测题为补充内容，版权归原作者所有。

## 目录

```
.
├── index.html                # 第一节教程页（Pages 入口）
├── part2.html                # 第二节教程页
├── part3.html                # 第三节教程页
├── part4.html                # 第四节教程页
├── part5.html                # 第五节教程页
├── part6.html                # 第六节教程页
├── README.md
├── ai-agent-harness/         # 第一节示例代码
│   ├── main.py               # 程序入口，接收用户任务
│   ├── harness.py            # Harness 核心运行框架（Registry / Executor / Loop）
│   ├── state.py              # Agent 运行状态
│   └── tools/                # 可供 Agent 使用的工具
│       ├── calculator.py
│       └── search.py
├── ai-agent-harness-v2/      # 第二节示例代码（接入真实 LLM）
│   ├── main.py
│   ├── harness.py            # for step in range(max_steps) + function_call_output 回灌
│   ├── state.py              # dataclass 状态
│   ├── config.py             # 读取 .env
│   ├── requirements.txt
│   ├── .env.example          # 复制成 .env 再填值（.env 不提交）
│   ├── llm/openai_agent.py   # think()：Responses API + Function Calling
│   └── tools/                # Registry（含 JSON Schema）+ Executor + 工具
└── ai-agent-harness-v3/      # 第三节示例代码（Planning + Reflection）
    ├── main.py
    ├── harness.py            # Planning → Execution → Observation → Reflection 闭环 + 计划校验
    ├── state.py              # PlanStep + AgentState（plan / reflection_history）
    ├── config.py
    ├── requirements.txt      # 多了 jsonschema
    ├── .env.example
    ├── llm/openai_agent.py   # 统一 client，Planner / Reflector 共用
    ├── planning/planner.py   # create_plan(task, tool_schemas, feedback)
    ├── execution/executor.py # get_ready_steps() / execute_step()
    ├── reflection/reflector.py  # continue / retry / replan / finish
    ├── tools/
    └── ...
└── ai-agent-harness-v4/      # 第四节示例代码（Memory + RAG 长期记忆）
    ├── main.py               # 4 选项菜单：执行任务 / 加知识文档 / 查记忆 / 退出
    ├── harness.py            # 闭环首尾加「检索记忆」与「写回记忆」
    ├── config.py             # 新增 Embedding 模型 / 维度 / DB 路径 / TopK
    ├── requirements.txt      # 新增 numpy、faiss-cpu
    ├── memory/
    │   ├── embedding.py      # EmbeddingService：embed() / embed_batch()
    │   ├── store.py          # SQLite 存原文+向量，FAISS IndexIDMap2 检索
    │   ├── manager.py        # remember / recall / forget / build_context
    │   └── writer.py         # LLM 自动提取长期记忆 + 四道硬过滤
    ├── rag/
    │   ├── chunker.py        # TextChunker：按字符切块 + overlap
    │   └── retriever.py      # add_document / retrieve / build_context
    ├── data/                 # 运行时生成：memory.db、vector.index（已 gitignore）
    └── ...
├── ai-agent-harness-v5/      # 第五节示例代码（MCP 工具生态）
│   ├── main.py               # 5 选项菜单（多了「查看可用工具」）；启动时连 MCP
│   ├── harness.py            # 与 v4 逐字节相同 —— MCP 接入不动 Harness
│   ├── requirements.txt      # 新增 mcp[cli]
│   ├── mcp_servers/
│   │   └── utility_server.py # 自己的 MCP Server：add_numbers / get_current_time / search_knowledge
│   └── mcp_integration/
│       ├── client.py         # 独立验证：list_tools() + call_tool()
│       ├── registry.py       # ToolDefinition + ToolRegistry（异步 executor）
│       ├── adapter.py        # MCP Tool → ToolDefinition（v2 字段名修正）
│       ├── session.py        # MCPSession：把 async Client 搬进后台线程
│       ├── bridge.py         # MCP Schema → OpenAI strict Schema + 注册进 tools.ToolRegistry
│       └── config.py         # 连接配置 + 工具白名单
└── ai-agent-harness-v6/      # 第六节示例代码（Multi-Agent 多智能体协作）
    ├── main.py               # asyncio 入口：4 选项菜单
    ├── llm/openai_agent.py   # 新增 async generate()（asyncio.to_thread 包同步 client）
    ├── requirements.txt      # 新增 pydantic
    ├── agents/
    │   ├── base.py           # AgentTask / AgentResult（pydantic）+ BaseAgent(ABC)
    │   ├── supervisor.py     # SupervisorAgent：固定工作流
    │   ├── research_agent.py # 检索（RAG 或演示数据）
    │   ├── analysis_agent.py # 分析（LLM 或演示文本）
    │   ├── data_agent.py     # 统计
    │   └── writing_agent.py  # 汇总成报告
    └── orchestration/
        ├── registry.py       # AgentRegistry
        ├── dispatcher.py     # 单个派发 + asyncio.gather 并行
        ├── communication.py  # AgentMessage + MessageBus（内存队列）
        ├── shared_state.py   # SharedState（asyncio.Lock 保护）
        ├── aggregator.py     # ResultAggregator：collect / failures / all_succeeded
        └── workflow.py       # 拓扑分层 + 逐层并行 + 循环依赖检测
```

## 本地运行

第一节（无需 API Key）：

```bash
cd ai-agent-harness
python main.py
```

第二、三、四、五节（需要 OpenAI API Key）：

```bash
cd ai-agent-harness-v2      # 或 ai-agent-harness-v3 / -v4 / -v5
pip install -r requirements.txt
cp .env.example .env      # 填入真实 OPENAI_API_KEY（第四节起还要填 OPENAI_MODEL）
python main.py
```

第四节在 Apple Silicon 上装不上 `faiss-cpu` 时改用 `conda install -c conda-forge faiss-cpu`。

第五节需要**两个终端**（MCP Server + Agent）：

```bash
# 终端 1
mcp run mcp_servers/utility_server.py --transport streamable-http

# 终端 2
python main.py
```

不想连 MCP 就在 `.env` 里设 `MCP_ENABLED=0`。

第六节**不配 API Key 也能跑**（各 Agent 退回内置演示数据）：

```bash
cd ai-agent-harness-v6
pip install -r requirements.txt
cp .env.example .env      # 可选
python main.py
```

## 第一节教程页里有什么

| 章节 | 交互 |
|---|---|
| 四模块总览 | 关系图 |
| Tool Registry | 点按钮操作 `registry.tools`，看 `get_tool` / `list_tools` 返回 |
| Tool Calling | 改参数看 `**arguments` 解包；除零走 `except`；未知工具的未包装异常 |
| State Manager | 方法 → 字段关系图；状态 stepper（两个场景，逐步高亮改动字段） |
| Execution Loop | 单步执行 `run()`，逐行高亮 + 状态 + 控制台；`max_steps` 可切 10 / 2 / 1 |
| 完整运行 | `main.py` 与预期输出 |
| 总结 | 生产级待补清单（参数校验、权限、超时、异常恢复、日志） |
| 自测 | 5 题即时判分 + 解析 |

## 第二节教程页里有什么

| 章节 | 交互 |
|---|---|
| 目标与流程 | 升级后的执行流程图 |
| 依赖与配置 | 模拟 `git status`：看 `.gitignore` 有没有挡住 `.env` |
| 工具注册升级 | 注册工具 → 实时生成 `list_tools()` schema + strict 严格模式自检 |
| OpenAIAgent.think() | 三个测试任务的决策流 stepper（messages 逐步增长、工具结果回灌） |
| Harness 升级 | 单步执行 `run()`；任务与 `max_steps` 可切换，看 `completed` 与 `stopped` 两种结局 |
| 自测 | 6 题即时判分 + 解析 |

## 第三节教程页里有什么

| 章节 | 交互 |
|---|---|
| 目标与架构 | Planning + Reflection 闭环图；六子任务依赖图 |
| Planner | 换 4 个任务，看 `create_plan()` 拆出的 steps 与依赖说明 |
| Executor | 依赖调度模拟器：逐轮跑 `get_ready_steps()`，可让任务 2 失败看后续任务卡住 |
| Reflection | 决策演练：6 个情境，替 LLM 在 continue / retry / replan / finish 里选一个 |
| Harness 整合 | 单步执行 `run()`（5 个场景 × 4 档 `max_steps`），看 completed / failed / stopped 三种结局 |
| 依赖与参数验证 | 计划校验器：7 个「模型可能吐出来的计划」，看 `build_plan()` 在哪一步拦住 |
| 自测 | 6 题即时判分 + 解析 |

## 第四节教程页里有什么

| 章节 | 交互 |
|---|---|
| 目标与架构 | Memory / RAG 概念区分；「读记忆 → 规划 → 执行 → 反思 → 写回」闭环图 |
| Embedding | 相似度实验室：4 个查询 × 3 段文本，实时算余弦相似度并排序 |
| SQLite + FAISS 存储 | 双存储模拟器：写入 / 检索 / 软删除 / 重启，看 SQLite 表与 `index.ntotal` 各自怎么变 |
| MemoryWriter | 提取演练：3 个情境，看四道硬过滤分别拦住什么（含「密钥被原样存下」的反例） |
| TextChunker | 分块演示：调 `chunk_size` / `overlap`，高亮重叠区；`overlap >= chunk_size` 触发 ValueError |
| Harness 闭环 | 单步执行 `run()`：3 个场景（首次会话 / 第二次会话 / 任务失败），看记忆在哪一步读入、哪一步写回 |
| 自测 | 6 题即时判分 + 解析 |

## 第五节教程页里有什么

| 章节 | 交互 |
|---|---|
| 目标与架构 | host / client / server 三角色；tool / resource / prompt 三种 primitive；MCP 层插入位置图 |
| 环境与配置 | SDK v1 → v2 变化对照（`FastMCP` → `MCPServer`、camelCase → snake_case） |
| 写 MCP Server | Schema 生成器：6 个函数签名，看 SDK 自动生成的 `inputSchema` / `outputSchema` |
| 独立测试 Server | 传输方式选择器：stdio / streamable-http / sse 的命令、端口、链路差异 |
| MCP Client | `list_tools()` / `call_tool()` 返回结构；`content` 联合类型的类型收窄 |
| Tool Adapter | 闭包延迟绑定演示：切「写错 / 写对」，看三个工具实际调到了谁 |
| 接入 Harness | Schema 转换器：4 个案例看 `to_openai_schema()` 改了哪些键 |
| 权限与错误 | `ToolError` / `MCPError` / 其他异常三者的区别；白名单 |
| 完整链路 | 9 步走一遍「现在几点 + 100+200」，7 层链路逐层高亮 |
| 自测 | 6 题即时判分 + 解析 |

## 第六节教程页里有什么

| 章节 | 交互 |
|---|---|
| 目标与架构 | 11 项能力目标 vs 实际实现对照；五层架构图 |
| 统一 Agent 基类 | AgentTask → AgentResult 契约演示：4 个案例（含失败案例） |
| Agent Registry | 注册 / 查询 / 列举 / 重复注册 / 查不存在的 Agent |
| 通信机制 | 消息总线：发消息看 `get_messages(receiver)` 怎么过滤 |
| 并行任务调度 | 并行调度模拟器：勾选依赖关系看谁真能并行；让 Research 失败看后续全卡住 |
| Supervisor | 单步执行 `execute()`：39 行逐行高亮 + 4 个 Agent 状态；4 个场景（全成功 / Research 失败 / Analysis 失败 / Agent 未注册） |
| 共享状态与汇总 | 汇总器：4 批混合成功失败的结果，看 `collect()` 与 `failures()` 各拿到什么 |
| Workflow | 拓扑分层：改依赖关系看分几层；一键制造循环依赖 |
| 自测 | 6 题即时判分 + 解析 |

## 六节之间的关键差异

- 第一节 `add_message("tool", result)` 传的 `content` 是 dict、且没把 assistant 的工具请求写进 `messages`；第二节改为 `state.messages.extend(response.output)` + `function_call_output` 回灌，这两处都补上了。
- 第一节工具不存在时 `raise ValueError`；第二节改为返回 `{"success": False, "error": ...}`。
- 第一节 `while status == "running"` + 手动 `step += 1`；第二节 `for step in range(max_steps)`，超限后 `status = "stopped"`。
- 第三节把「LLM 每次决定下一步调什么工具」换成「LLM 先出计划 → Harness 按 `dependencies` 执行 → Reflection 决定 continue / retry / replan / finish」，兜底从 1 个上限变成 3 个（`max_steps` / `max_retries` / `max_replans`）。
- 第三节的 `run()` 不再调用 `think()`，计划、执行、反思、报告分别由 Planner / Executor / Reflector / 一次独立的 `responses.create` 完成，`state.messages` 几乎闲置。
- 第四节新增 `memory/`（4 个文件）与 `rag/`（2 个文件）；`Planner.create_plan()` 与 `Reflector.reflect()` 各多一个 `memory_context` 参数。
- 第四节 `run()` 只改首尾两段：开头 `memory_manager.build_context(task)` 检索记忆，结尾在 `completed` 之后用 `memory_writer.extract()` 写回；`failed` / `stopped` 的任务提前 return，不会被写成「成功经验」。
- 第四节 `config.py` 的 `OPENAI_MODEL` 改为必填（不再给默认值），并新增 Embedding 模型、向量维度、SQLite 路径、FAISS 索引路径、检索条数五个配置项。
- 第五节新增 `mcp_servers/`（1 个文件）与 `mcp_integration/`（6 个文件）；**`harness.py` 与第四节逐字节相同**——MCP 工具被 `bridge.py` 包成同步函数注册进同一个 `tools.ToolRegistry`，Planner 不知道工具来源。
- 第五节对原文做了三处 SDK v2 修正：`tool.inputSchema` → `tool.input_schema`、`result.isError` → `result.is_error`、`content` 元素改成 `isinstance(item, TextContent)` 显式收窄。前两处在 v2 下会直接 `AttributeError`。
- 第五节补了原文只画图没给代码的两块：`session.py`（同步 Harness 怎么用异步 MCP Client）与 `bridge.py`（MCP Schema → OpenAI strict Schema 的三处差异）。
- 第六节新增 `agents/`（6 个文件）与 `orchestration/`（6 个文件），`main.py` 改成 `asyncio.run(main())`；`llm/openai_agent.py` 新增 `async generate()`（原文标注「适配接口示意」，v5 里并没有这个方法）。
- 第六节补了原文只列文件名的三个模块：`shared_state.py`（带 `asyncio.Lock` 的原子更新）、`aggregator.py`（失败信息不再被静默丢掉）、`workflow.py`（拓扑分层 + 循环依赖检测）。
- 第六节给四个 Agent 都加了 `try/except` 返回 `AgentResult(status="failed")`——原文的 `DataAgent` 遇空列表会抛 `ZeroDivisionError`，而 Supervisor 只查 `status` 字段，异常会让整个工作流崩掉且错误指向调度层。
- 第六节 `dispatch_parallel` 统一返回 `AgentResult`（原文成功返回 `AgentResult`、失败返回裸 dict，两种类型混在一个列表里）。
