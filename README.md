# AI Agent（一）：Harness 基础实现 · 交互学习版

一个可交互的 HTML 教程页：用原生 Python 从零实现最小可运行的 Agent Harness（工具注册 → 工具调用 → 状态管理 → 执行循环），配 5 个可点击的演示组件和 5 道自测题。

**在线阅读：** <https://wangweifeng0808.github.io/agent-harness-tutorial/>

## 出处

- 原文：《AI Agent（一）：Harness 基础实现》，青云杰 / BioPaper Lab，2026-12-07
- 原文链接：<https://mp.weixin.qq.com/s/R_BapRaXR3DivpmSxbbPSg>
- 本仓库是学习用的交互改写版：代码与结构依据原文（缩进已规范化），交互演示、批注与自测题为补充内容，版权归原作者所有。

## 目录

```
.
├── index.html            # 教程页（GitHub Pages 入口，单文件、离线可开、无外部依赖）
├── README.md
└── ai-agent-harness/     # 原文示例代码
    ├── main.py           # 程序入口，接收用户任务
    ├── harness.py        # Harness 核心运行框架（Registry / Executor / Loop）
    ├── state.py          # Agent 运行状态
    └── tools/            # 可供 Agent 使用的工具
        ├── calculator.py
        └── search.py
```

## 本地运行示例代码

```bash
cd ai-agent-harness
python main.py
```

预期输出（两步完成）：第 1 轮 Agent 决定调用计算器得到 300，第 2 轮 Agent 读到工具结果生成最终回答，Harness 把状态改为 `completed`。

## 教程页里有什么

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

## 接真 LLM 前要改的两处简化

1. `state.add_message("tool", result)` 传的 `content` 是 dict，主流接口要求字符串（OpenAI 兼容接口还需 `tool_call_id`）。
2. 原文没有把 assistant 的工具请求写进 `messages`，真实对话里模型需要看到自己上一步要了什么。
