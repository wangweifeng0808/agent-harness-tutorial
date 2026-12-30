# ai-agent-harness-v6：Multi-Agent 多智能体协作

第六节的示例代码，对应教程页 <https://wangweifeng0808.github.io/agent-harness-tutorial/part6.html>。

## 运行

```bash
pip install -r requirements.txt
cp .env.example .env      # 可选：填入 OPENAI_API_KEY 与 OPENAI_MODEL
python main.py
```

**不配 API Key 也能跑。** `llm=None` 时 Analysis / Writing 走内置演示文本，Research 走内置文献列表——原文明确说了这个示例「用于验证多 Agent 的任务编排结构，不应将演示结果当作真实研究结论」。

想连 MCP（第五节）就先在另一个终端起 Server：

```bash
mcp run mcp_servers/utility_server.py --transport streamable-http
```

不想连就在 `.env` 里设 `MCP_ENABLED=0`。

## 目录

```
├── main.py                          # 异步入口：4 选项菜单
├── agents/
│   ├── base.py                      # AgentTask / AgentResult（pydantic）+ BaseAgent(ABC)
│   ├── supervisor.py                # SupervisorAgent：固定工作流
│   ├── research_agent.py            # 检索（RAG 或演示数据）
│   ├── analysis_agent.py            # 分析（LLM 或演示文本）
│   ├── data_agent.py                # 统计（count / average / max / min）
│   └── writing_agent.py             # 汇总成报告
├── orchestration/
│   ├── registry.py                  # AgentRegistry：注册 / 查询 / 列举
│   ├── dispatcher.py                # AgentDispatcher：单个派发 + asyncio.gather 并行
│   ├── communication.py             # AgentMessage + MessageBus（内存队列）
│   ├── shared_state.py              # SharedState：带 asyncio 锁的共享状态
│   ├── aggregator.py                # ResultAggregator：汇总成功结果 / 收集失败
│   └── workflow.py                  # Workflow：声明式依赖 → 拓扑分层 → 逐层并行
├── mcp_integration/ mcp_servers/    # 与 v5 相同，多 Agent 共享同一套工具
├── memory/ rag/ tools/              # 与 v5 相同
├── planning/ execution/ reflection/ # 与 v5 相同（单 Agent 路径保留，main.py 默认不走）
├── harness.py state.py              # 与 v5 相同（单 Agent 路径保留）
├── requirements.txt                 # 新增 pydantic
└── .env.example
```

## 相对第五节的变化

- 新增 `agents/`（6 个文件）与 `orchestration/`（6 个文件）。
- `main.py` 从同步菜单改成 `asyncio.run(main())`，菜单换成多 Agent 的两种跑法。
- `llm/openai_agent.py` 新增 `async def generate(prompt, instructions=None)`——原文里 Analysis / Writing 调的是 `await self.llm.generate(...)`，并注明「这是适配接口示意，需要根据 Phase 2 的实际 LLM 封装实现」，v5 的 `OpenAIAgent` 并没有这个方法。
- `requirements.txt` 新增 `pydantic`（`AgentTask` / `AgentResult` / `AgentMessage` 都是 `BaseModel`）。
- 第五节的 `harness.py` / `state.py` / `planning/` / `execution/` / `reflection/` **原样保留**，只是 `main.py` 默认走多 Agent 路径。留着是为了能对照「单 Agent 闭环」和「多 Agent 编排」。

## 关键设计

- **Supervisor + Worker 架构。** Supervisor 只负责拆分、调度、检查、汇总；具体活儿由四个专业 Agent 干。
- **并行靠 `asyncio.gather`。** Research 与 Data 互不依赖，同时跑；Analysis 必须等 Research；Writing 必须等前三者。
- **两种编排方式并存。** `SupervisorAgent` 是写死的固定流程（原文建议第一版这么做）；`Workflow` 把依赖写成数据，自动拓扑分层。跑一遍菜单 1 和菜单 2 对比最直观。
- **Agent Registry 解耦。** 加新智能体只需 `registry.register(NewAgent())`，不用改 Supervisor。
- **`generate()` 用 `asyncio.to_thread` 包住同步 client。** OpenAI 的同步 SDK 没有 async 版本，直接在协程里调会阻塞事件循环——并行 Agent 会退化成串行。

## 原文没写、仓库补上的四处

1. **`shared_state.py` 原文只列了文件名。** 仓库补了带 `asyncio.Lock` 的实现：并行 Agent 同时「读-改-写」同一个 key 会互相覆盖，所以 `update()` 必须是原子的。
2. **`aggregator.py` 原文只列了文件名。** 仓库补了 `collect()` / `failures()` / `all_succeeded()` / `summary()`，把 Supervisor 里手工拼 `all_results` 那段抽出来，并且**把失败信息也带上**——原文只汇总成功结果，失败会被静默丢掉。
3. **`workflow.py` 原文只列了文件名。** 仓库补了拓扑分层实现，循环依赖会抛 `ValueError` 并指出是哪几个 step。
4. **四个 Agent 都加了 `try/except` 返回 `AgentResult(status="failed")`。** 原文的 `DataAgent` 遇到空列表会抛 `ZeroDivisionError`，`ResearchAgent` 的 RAG 抛异常会直接冒到 Supervisor——而 Supervisor 只检查 `status`，异常会让整个工作流崩掉，错误信息还指向调度层而非真正出错的地方。

## 注意

- **`dispatch_parallel` 只能跑互相独立的任务。** 有依赖关系的必须等上游完成，否则下游拿到的是空数据。原文也强调了这一点。
- **`dispatch_parallel` 原文返回类型不统一**：成功返回 `AgentResult`，失败返回裸 dict。仓库版统一成 `AgentResult`，下游不用再判断类型。
- **`MessageBus` 是内存队列，进程退出消息就没了。** 要多进程或分布式得换 Redis Streams / RabbitMQ。
- **权限应按职责最小化。** 原文建议每个 Agent 只拿到完成职责所必需的工具权限（比如 Research 只能用论文搜索 MCP，Data 只能用 CSV 分析 MCP），而不是所有 Agent 都能调所有工具。仓库里 MCP 工具注册在全局 `registry` 上，**没有做 per-Agent 隔离**——这是生产化前必须补的一环。
- **固定工作流的 Supervisor 不会动态选 Agent。** 任务换成「翻译这段话」它照样跑四个 Agent。原文说后续再让 LLM 动态决定 Agent 选择与任务分配。
- **失败恢复很粗。** 原文列了「Failure Recovery」目标，但 Supervisor 的实现是「上游失败就 `raise RuntimeError`」——没有重试、没有降级、没有部分结果可用。
- **Agent 级记忆没实现。** 原文提了「每个 Agent 使用专属记忆和共享记忆」，代码里只有 v5 的全局 `MemoryManager`，没有 per-Agent 命名空间。
- **演示数据不是研究结论。** `ResearchAgent` 在没接 RAG 时返回三条写死的文献名，`DataAgent` 的 `[0.85, 0.89, 0.91, 0.94]` 是硬编码的示例数字。
