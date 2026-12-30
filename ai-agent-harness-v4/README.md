# ai-agent-harness-v4：Memory + RAG 长期记忆系统

第四节的示例代码，对应教程页 <https://wangweifeng0808.github.io/agent-harness-tutorial/part4.html>。

## 运行

```bash
pip install -r requirements.txt
cp .env.example .env      # 填入真实的 OPENAI_API_KEY 与 OPENAI_MODEL，.env 不要提交
python main.py
```

Apple Silicon 上 `faiss-cpu` 装不上时改用：

```bash
conda install -c conda-forge faiss-cpu
```

## 目录

```
├── main.py                    # 入口：4 选项菜单（执行任务 / 加知识文档 / 查记忆 / 退出）
├── harness.py                 # 闭环：检索记忆 → Planning → Execution → Reflection → 报告 → 写回记忆
├── state.py                   # 与 v3 相同（PlanStep + AgentState）
├── config.py                  # 新增 EMBEDDING_MODEL / EMBEDDING_DIM / MEMORY_DB / VECTOR_INDEX / RETRIEVAL_TOP_K
├── requirements.txt           # 新增 numpy、faiss-cpu
├── .env.example
├── llm/
│   └── openai_agent.py        # 与 v3 相同
├── planning/
│   └── planner.py             # create_plan(..., memory_context="")：prompt 里多了历史记忆段
├── execution/
│   └── executor.py            # 与 v3 相同
├── reflection/
│   └── reflector.py           # reflect(..., memory_context="")：prompt 里多了历史经验段
├── memory/
│   ├── embedding.py           # EmbeddingService：embed() / embed_batch()
│   ├── store.py               # MemoryStore：SQLite 存原文+向量，FAISS IndexIDMap2 做检索
│   ├── manager.py             # MemoryManager：remember / recall / forget / build_context
│   └── writer.py              # MemoryWriter：让 LLM 从任务与结果里自动提取长期记忆
├── rag/
│   ├── chunker.py             # TextChunker：按字符切块 + overlap
│   └── retriever.py           # RAGRetriever：add_document / retrieve / build_context
├── data/                      # 运行时生成：memory.db、vector.index（已 gitignore）
└── tools/
    ├── __init__.py
    ├── calculator.py
    └── search.py              # 仍是模拟数据
```

## 相对第三节的变化

- 新增两个模块：`memory/`（4 个文件）与 `rag/`（2 个文件）。
- `config.py` 增加 Embedding 模型、向量维度、SQLite 路径、FAISS 索引路径、检索条数；`OPENAI_MODEL` 改为必填（不再给默认值）。
- `Planner.create_plan()` 与 `Reflector.reflect()` 都新增 `memory_context` 参数，prompt 里多了「历史记忆仅作上下文、冲突时以当前指令为准」这类约束。
- `AgentHarness.__init__()` 新增 `memory_manager`，并内部创建 `MemoryWriter`。
- `run()` 流程两端各加一段：**开头**用 `memory_manager.build_context(task)` 检索历史记忆，**结尾**在任务成功完成后用 `memory_writer.extract()` 写回新记忆。
- 失败 / stopped 的任务在写回之前就 `return` 了，所以不会被当成成功经验保存。

## 关键设计

- **SQLite 是主存储，FAISS 只是索引**。`_rebuild_index()` 每次启动都从 SQLite 里的向量重建索引，索引文件丢了也不丢记忆。
- **向量先 L2 归一化，再用 `IndexFlatIP` 内积检索**，等价于余弦相似度。
- **删除是软删除**：`is_active = 0`，然后重建索引。
- **Memory 与知识库共用同一个 FAISS 索引**，靠 `memory_type == "knowledge"` 过滤。

## 注意

- 生成模型和 Embedding 模型是两个不同的模型，别把 `OPENAI_MODEL` 当 Embedding 用。
- 写入和查询必须用同一个 Embedding 模型与维度，否则 `_rebuild_index()` 会直接抛「向量维度不匹配」。
- `RAGRetriever.retrieve()` 是**先取 top_k 再按类型过滤**：如果命中的前 k 条都是 project 记忆，knowledge 会一条都拿不到。要按类型精确检索，得给 FAISS 加 `IDSelector` 或拆成两个索引。
- `MemoryWriter` 的「不保存密钥、不推测事实」都是 prompt 软约束，代码里只有四道硬过滤（空内容、非法 `memory_type`、`importance` 非整数、`importance` 越界）。
- 记忆冲突没有处理：原文说应「标记为待确认」，代码里没有实现，新旧记忆会同时被检索出来。
- `.env` 只放本地；`data/*.db` 与 `data/*.index` 已加入 `.gitignore`。
- `search` 仍是模拟数据。
