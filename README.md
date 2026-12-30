# AI Agent 系列 · 交互学习版

用原生 Python 从零实现 Agent 的两节交互式教程（HTML 单文件，离线可开，无外部依赖），配套原文示例代码。

| 节 | 教程页 | 示例代码 | 原文 |
|---|---|---|---|
| 一 · Harness 基础实现 | <https://wangweifeng0808.github.io/agent-harness-tutorial/> | `ai-agent-harness/` | [青云杰 / BioPaper Lab，2026-12-07](https://mp.weixin.qq.com/s/R_BapRaXR3DivpmSxbbPSg) |
| 二 · 接入真实 LLM | <https://wangweifeng0808.github.io/agent-harness-tutorial/part2.html> | `ai-agent-harness-v2/` | [青云杰 / BioPaper Lab，2026-12-09](https://mp.weixin.qq.com/s/dS3VdBquS4cXBhymBxFnew) |

本仓库是学习用的交互改写版：代码与结构依据原文（缩进与个别空格已修正），交互演示、批注与自测题为补充内容，版权归原作者所有。

## 目录

```
.
├── index.html                # 第一节教程页（Pages 入口）
├── part2.html                # 第二节教程页
├── README.md
├── ai-agent-harness/         # 第一节示例代码
│   ├── main.py               # 程序入口，接收用户任务
│   ├── harness.py            # Harness 核心运行框架（Registry / Executor / Loop）
│   ├── state.py              # Agent 运行状态
│   └── tools/                # 可供 Agent 使用的工具
│       ├── calculator.py
│       └── search.py
└── ai-agent-harness-v2/      # 第二节示例代码（接入真实 LLM）
    ├── main.py
    ├── harness.py            # for step in range(max_steps) + function_call_output 回灌
    ├── state.py              # dataclass 状态
    ├── config.py             # 读取 .env
    ├── requirements.txt
    ├── .env.example          # 复制成 .env 再填值（.env 不提交）
    ├── llm/openai_agent.py   # think()：Responses API + Function Calling
    └── tools/                # Registry（含 JSON Schema）+ Executor + 工具
```

## 本地运行

第一节（无需 API Key）：

```bash
cd ai-agent-harness
python main.py
```

第二节（需要 OpenAI API Key）：

```bash
cd ai-agent-harness-v2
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

## 两节之间的关键差异

- 第一节 `add_message("tool", result)` 传的 `content` 是 dict、且没把 assistant 的工具请求写进 `messages`；第二节改为 `state.messages.extend(response.output)` + `function_call_output` 回灌，这两处都补上了。
- 第一节工具不存在时 `raise ValueError`；第二节改为返回 `{"success": False, "error": ...}`。
- 第一节 `while status == "running"` + 手动 `step += 1`；第二节 `for step in range(max_steps)`，超限后 `status = "stopped"`。
