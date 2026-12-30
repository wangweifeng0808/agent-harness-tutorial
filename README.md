# AI Agent 系列 · 交互学习版

用原生 Python 从零实现 Agent 的三节交互式教程（HTML 单文件，离线可开，无外部依赖），配套原文示例代码。

| 节 | 教程页 | 示例代码 | 原文 |
|---|---|---|---|
| 一 · Harness 基础实现 | <https://wangweifeng0808.github.io/agent-harness-tutorial/> | `ai-agent-harness/` | [青云杰 / BioPaper Lab，2026-12-07](https://mp.weixin.qq.com/s/R_BapRaXR3DivpmSxbbPSg) |
| 二 · 接入真实 LLM | <https://wangweifeng0808.github.io/agent-harness-tutorial/part2.html> | `ai-agent-harness-v2/` | [青云杰 / BioPaper Lab，2026-12-09](https://mp.weixin.qq.com/s/dS3VdBquS4cXBhymBxFnew) |
| 三 · Planning + Reflection | <https://wangweifeng0808.github.io/agent-harness-tutorial/part3.html> | `ai-agent-harness-v3/` | [青云杰 / BioPaper Lab，2026-12-21](https://mp.weixin.qq.com/s/ZgZTL2YyvR750auIzzoxCA) |

本仓库是学习用的交互改写版：代码与结构依据原文（缩进与个别空格已修正），交互演示、批注与自测题为补充内容，版权归原作者所有。

## 目录

```
.
├── index.html                # 第一节教程页（Pages 入口）
├── part2.html                # 第二节教程页
├── part3.html                # 第三节教程页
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
    └── tools/
```

## 本地运行

第一节（无需 API Key）：

```bash
cd ai-agent-harness
python main.py
```

第二、三节（需要 OpenAI API Key）：

```bash
cd ai-agent-harness-v2      # 或 ai-agent-harness-v3
pip install -r requirements.txt
cp .env.example .env      # 填入真实 OPENAI_API_KEY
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

## 三节之间的关键差异

- 第一节 `add_message("tool", result)` 传的 `content` 是 dict、且没把 assistant 的工具请求写进 `messages`；第二节改为 `state.messages.extend(response.output)` + `function_call_output` 回灌，这两处都补上了。
- 第一节工具不存在时 `raise ValueError`；第二节改为返回 `{"success": False, "error": ...}`。
- 第一节 `while status == "running"` + 手动 `step += 1`；第二节 `for step in range(max_steps)`，超限后 `status = "stopped"`。
- 第三节把「LLM 每次决定下一步调什么工具」换成「LLM 先出计划 → Harness 按 `dependencies` 执行 → Reflection 决定 continue / retry / replan / finish」，兜底从 1 个上限变成 3 个（`max_steps` / `max_retries` / `max_replans`）。
- 第三节的 `run()` 不再调用 `think()`，计划、执行、反思、报告分别由 Planner / Executor / Reflector / 一次独立的 `responses.create` 完成，`state.messages` 几乎闲置。
