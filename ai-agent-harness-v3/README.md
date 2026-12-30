# ai-agent-harness-v3：Planning + Reflection

第三节的示例代码，对应教程页 <https://wangweifeng0808.github.io/agent-harness-tutorial/part3.html>。

## 运行

```bash
pip install -r requirements.txt
cp .env.example .env      # 填入真实的 OPENAI_API_KEY，.env 不要提交
python main.py
```

## 目录

```
├── main.py                    # 入口：创建 OpenAIAgent + AgentHarness，跑任务并输出计划/反思报告
├── harness.py                 # 闭环：Planning → Execution → Observation → Reflection → Final Answer
├── state.py                   # PlanStep + AgentState（多了 plan、reflection_history）
├── config.py                  # 读取 .env 里的 API Key 与模型名
├── requirements.txt           # 多了 jsonschema
├── .env.example               # 复制成 .env 再填值
├── llm/
│   └── openai_agent.py        # 统一 client；think() 保留
├── planning/
│   └── planner.py             # create_plan(task, tool_schemas, feedback)：只生成计划，不执行工具
├── execution/
│   └── executor.py            # get_ready_steps() 按依赖找可执行任务；execute_step() 调工具并记状态
├── reflection/
│   └── reflector.py           # reflect()：continue / retry / replan / finish
└── tools/
    ├── __init__.py            # ToolRegistry + ToolExecutor + registry 实例（含 JSON Schema）
    ├── calculator.py
    └── search.py              # 仍是模拟数据
```

## 相对第二节的变化

- 新增三个模块：`planning/planner.py`、`execution/executor.py`、`reflection/reflector.py`。
- 状态新增 `PlanStep`（子任务）与 `AgentState.plan` / `reflection_history`。
- 决策方式从「LLM 决定下一次调哪个工具」改为「LLM 先出计划，Harness 按依赖执行并用 Reflection 检查」。
- `build_plan()` 对计划做程序化校验：工具是否存在、初始参数是否符合 Schema、任务 ID 是否重复、依赖是否存在、是否自依赖、是否循环依赖（拓扑排序）。
- 三个上限共同兜底：`max_steps`（工具执行总次数）、`max_retries`（单个子任务重试次数）、`max_replans`（重新规划次数）。
- `replan` 时把 Reflection 的失败原因作为 `feedback` 传给 Planner。

## 注意

- API Key 只放 `.env`，`.gitignore` 已包含 `.env`。
- 本版本是**串行**执行：能识别依赖关系，但不会并行跑互不依赖的任务。
- `replan` 会整体替换 `state.plan`，已完成任务的结果不会自动传给新的 Planner，可能重复执行。
- Reflection 说 `continue` 但工具实际失败时，Harness 会把该任务标成 `failed`；依赖它的任务会一直 `pending`，最终报「循环依赖或无法满足的任务依赖」——排查时别被这句误导。
- `search` 返回的是模拟数据，不是真实联网结果。
