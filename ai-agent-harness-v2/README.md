# ai-agent-harness-v2：接入真实 LLM

第二节的示例代码，对应教程页 <https://wangweifeng0808.github.io/agent-harness-tutorial/part2.html>。

## 运行

```bash
pip install -r requirements.txt
cp .env.example .env      # 填入真实的 OPENAI_API_KEY，.env 不要提交
python main.py
```

## 目录

```
├── main.py               # 入口：创建 OpenAIAgent + AgentHarness，跑任务并输出报告
├── harness.py            # 执行循环：调用 LLM → 判断 final/tool_calls → 执行工具 → 回灌结果
├── state.py              # dataclass 状态：messages 还要存 function_call / function_call_output
├── config.py             # 读取 .env 里的 API Key 与模型名
├── requirements.txt
├── .env.example          # 复制成 .env 再填值
├── llm/
│   └── openai_agent.py   # think()：请求 Responses API，解析 Function Calling
└── tools/
    ├── __init__.py       # ToolRegistry + ToolExecutor + registry 实例（含 JSON Schema）
    ├── calculator.py
    └── search.py         # 仍是模拟数据
```

## 相对第一节的变化

- 工具注册多一个 `parameters`（JSON Schema），`list_tools()` 直接产出 OpenAI function schema（`strict: True`）。
- 工具不存在时执行器**返回** `{"success": False, "error": ...}`，不再抛异常。
- 状态改为 `dataclass`，`status` 初始为 `initialized`，由 Harness 改成 `running`。
- 决策来源从 `mock_agent` 换成 `OpenAIAgent.think()`（Responses API + `tool_choice="auto"`）。
- 工具结果以 `{"type": "function_call_output", "call_id": …, "output": json.dumps(result)}` 回灌。
- 循环改为 `for step in range(max_steps)`，超限后 `status = "stopped"`。

## 注意

- API Key 只放 `.env`，`.gitignore` 已包含 `.env`。
- `strict: True` 要求 Schema 对象设 `additionalProperties: False` 且所有属性都写进 `required`。
- 模型名按账号实际可用的填写。
- `search` 返回的是模拟数据，不是真实联网结果。
