# 01-harness-basics：Harness 基础实现

第一节的示例代码，对应交互教程 <https://wangweifeng0808.github.io/agent-harness-tutorial/#part1>。

## 运行（无需 API Key）

```bash
python main.py
```

## 目录

- `main.py`：程序入口，接收用户任务
- `harness.py`：Harness 核心运行框架（Registry / Executor / Loop）
- `state.py`：Agent 运行状态
- `tools/`：可供 Agent 使用的工具（`calculator.py`、`search.py`）
