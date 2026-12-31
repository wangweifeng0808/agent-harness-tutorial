// Auto-generated from part4.html — scoped chapter bundle for unified SPA
(function(){
  window.CHAPTERS = window.CHAPTERS || {};
  window.CHAPTERS["part4"] = {
    id: "part4",
    prefix: "p4-",
    toc: [{"id": "s0", "num": "00", "label": "目标与架构"}, {"id": "s1", "num": "01", "label": "项目结构升级"}, {"id": "s2", "num": "02", "label": "环境与配置"}, {"id": "s3", "num": "03", "label": "Embedding 向量化"}, {"id": "s4", "num": "04", "label": "SQLite + FAISS 存储"}, {"id": "s5", "num": "05", "label": "MemoryManager 入口"}, {"id": "s6", "num": "06", "label": "MemoryWriter 提取"}, {"id": "s7", "num": "07", "label": "TextChunker 分块"}, {"id": "s8", "num": "08", "label": "RAGRetriever 检索"}, {"id": "s9", "num": "09", "label": "接入 Planner / Reflector"}, {"id": "s10", "num": "10", "label": "接入 Harness 闭环"}, {"id": "s11", "num": "11", "label": "main.py 菜单"}, {"id": "s12", "num": "12", "label": "四个测试"}, {"id": "s13", "num": "13", "label": "局限与注意事项"}, {"id": "s14", "num": "14", "label": "自测 6 题"}],
    html: "<!-- ============ 00 ============ -->\n  <section id=\"p4-s0\">\n    <h2><span class=\"num\">00</span>第四阶段的目标与架构</h2>\n    <p>前三个阶段之后，Agent 已经会选工具、会排计划、会反思纠错。原文指出还剩一个明显的问题：</p>\n    <div class=\"note\"><b>每次启动 Agent，它都像一个新用户——记不住以前执行过的任务、用户偏好和积累的知识。</b></div>\n    <p>原文举的例子很直白：第一天用户说「我在开发一个基于 Python、FastAPI 和 Vue3 的 AI 科研助手」，第二天用户说「帮我继续优化昨天的项目」——没有长期记忆的话，Agent 只能要求用户重新介绍一遍背景。</p>\n\n    <h3>第四阶段要让 Agent 具备的 7 件事</h3>\n    <div class=\"card\">\n      <ol style=\"margin:0;padding-left:20px\">\n        <li>记住用户长期有效的信息</li>\n        <li>保存历史任务和执行结果</li>\n        <li>从历史对话中提取有价值的知识</li>\n        <li>根据当前任务检索相关记忆</li>\n        <li>将检索到的记忆交给 LLM</li>\n        <li>利用历史经验辅助 Planning 和 Reflection</li>\n        <li>实现跨会话的长期记忆</li>\n      </ol>\n    </div>\n    <div class=\"note warn\">原文特意强调：<b>本阶段不只是增加一个向量数据库</b>，而是让 Agent 从「一次性任务执行程序」升级为「具有持续上下文能力的智能体」。</div>\n\n    <h3>先分清两个概念：Memory 与 RAG</h3>\n    <table>\n      <tr><th style=\"width:110px\">概念</th><th>负责什么</th><th style=\"width:210px\">本节怎么落地</th></tr>\n      <tr>\n        <td><b>Memory</b><br><span class=\"mini\">记忆系统</span></td>\n        <td>保存 Agent 过去积累的<b>短信息</b>：用户偏好、项目状态、任务记录、失败经验</td>\n        <td>SQLite 存原文 + 向量，FAISS 建索引</td>\n      </tr>\n      <tr>\n        <td><b>RAG</b><br><span class=\"mini\">检索增强生成</span></td>\n        <td>把<b>长文档</b>切块、向量化、检索，回答时把相关段落交给 LLM</td>\n        <td>TextChunker 切块 + RAGRetriever 检索</td>\n      </tr>\n    </table>\n\n    <h3>五种记忆类型</h3>\n    <table>\n      <tr><th style=\"width:110px\">记忆类型</th><th>内容示例</th><th style=\"width:110px\">保存方式</th></tr>\n      <tr><td>用户记忆</td><td>用户偏好 Python</td><td>SQLite</td></tr>\n      <tr><td>项目记忆</td><td>项目使用 FastAPI + Vue3</td><td>SQLite</td></tr>\n      <tr><td>任务记忆</td><td>上一次完成的任务</td><td>SQLite</td></tr>\n      <tr><td>经验记忆</td><td>某工具曾经执行失败</td><td>SQLite</td></tr>\n      <tr><td>知识记忆</td><td>RAG 文档和技术资料</td><td>向量数据库</td></tr>\n    </table>\n    <div class=\"note\"><b>注意最后一行。</b>前四种是「一句一条」的短记忆，第五种是 RAG 文档——它和前四种<b>存在同一个 FAISS 索引里</b>，靠 <code class=\"inline\">memory_type == \"knowledge\"</code> 区分。这个设计后面会引出一个坑（见 <a href=\"#part4/s8\">08 节</a>）。</div>\n\n    <h3>完整架构：记忆不只是「读」，还要「写」</h3>\n    <div class=\"card\">\n      <svg viewBox=\"0 0 680 436\" width=\"100%\" role=\"img\" aria-label=\"Memory + RAG 闭环架构\">\n        <title>Memory + RAG 闭环架构</title>\n        <desc>用户任务先经 Memory 检索历史记忆、RAG 检索知识库，再由 Planner 制定计划、Executor 执行工具、Reflection 分析结果、生成最终答案；任务完成后由 Memory Writer 提取新记忆，写入 SQLite 与 FAISS，并回到检索环节形成闭环</desc>\n        <defs>\n          <marker id=\"p4-ar4\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"6\" markerHeight=\"6\" orient=\"auto-start-reverse\">\n            <path d=\"M2 1L8 5L2 9\" fill=\"none\" stroke=\"context-stroke\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>\n          </marker>\n        </defs>\n        <g font-size=\"12.5\" font-weight=\"500\" fill=\"var(--fg)\">\n          <rect x=\"30\" y=\"10\" width=\"210\" height=\"34\" rx=\"8\" fill=\"var(--card)\" stroke=\"var(--border)\"/>\n          <text x=\"135\" y=\"27\" text-anchor=\"middle\" dominant-baseline=\"central\">用户任务</text>\n\n          <rect x=\"30\" y=\"56\" width=\"210\" height=\"34\" rx=\"8\" fill=\"var(--accent-soft)\" stroke=\"var(--accent-border)\"/>\n          <text x=\"135\" y=\"73\" text-anchor=\"middle\" dominant-baseline=\"central\" fill=\"var(--accent)\">Memory · 检索历史记忆</text>\n\n          <rect x=\"30\" y=\"102\" width=\"210\" height=\"34\" rx=\"8\" fill=\"var(--accent-soft)\" stroke=\"var(--accent-border)\"/>\n          <text x=\"135\" y=\"119\" text-anchor=\"middle\" dominant-baseline=\"central\" fill=\"var(--accent)\">RAG · 检索知识库</text>\n\n          <rect x=\"30\" y=\"148\" width=\"210\" height=\"34\" rx=\"8\" fill=\"var(--accent-soft)\" stroke=\"var(--accent-border)\"/>\n          <text x=\"135\" y=\"165\" text-anchor=\"middle\" dominant-baseline=\"central\" fill=\"var(--accent)\">Planner · 制定计划</text>\n\n          <rect x=\"30\" y=\"194\" width=\"210\" height=\"34\" rx=\"8\" fill=\"var(--card)\" stroke=\"var(--border)\"/>\n          <text x=\"135\" y=\"211\" text-anchor=\"middle\" dominant-baseline=\"central\">Executor · 执行工具</text>\n\n          <rect x=\"30\" y=\"240\" width=\"210\" height=\"34\" rx=\"8\" fill=\"var(--card)\" stroke=\"var(--border)\"/>\n          <text x=\"135\" y=\"257\" text-anchor=\"middle\" dominant-baseline=\"central\">Reflection · 分析结果</text>\n\n          <rect x=\"30\" y=\"286\" width=\"210\" height=\"34\" rx=\"8\" fill=\"var(--card)\" stroke=\"var(--border)\"/>\n          <text x=\"135\" y=\"303\" text-anchor=\"middle\" dominant-baseline=\"central\">生成最终答案</text>\n\n          <rect x=\"30\" y=\"332\" width=\"210\" height=\"34\" rx=\"8\" fill=\"var(--accent-soft)\" stroke=\"var(--accent-border)\"/>\n          <text x=\"135\" y=\"349\" text-anchor=\"middle\" dominant-baseline=\"central\" fill=\"var(--accent)\">Memory Writer · 提取新记忆</text>\n\n          <rect x=\"30\" y=\"378\" width=\"210\" height=\"34\" rx=\"8\" fill=\"var(--ok-soft)\" stroke=\"var(--ok)\"/>\n          <text x=\"135\" y=\"395\" text-anchor=\"middle\" dominant-baseline=\"central\" fill=\"var(--ok)\">SQLite + FAISS 持久化</text>\n\n          <g stroke=\"var(--fg3)\" stroke-width=\"1.3\" fill=\"none\" marker-end=\"url(#p4-ar4)\">\n            <path d=\"M135 44 L135 56\"/>\n            <path d=\"M135 90 L135 102\"/>\n            <path d=\"M135 136 L135 148\"/>\n            <path d=\"M135 182 L135 194\"/>\n            <path d=\"M135 228 L135 240\"/>\n            <path d=\"M135 274 L135 286\"/>\n            <path d=\"M135 320 L135 332\"/>\n            <path d=\"M135 366 L135 378\"/>\n          </g>\n\n          <path d=\"M240 395 L330 395 L330 73 L240 73\" fill=\"none\" stroke=\"var(--ok)\" stroke-width=\"1.5\" stroke-dasharray=\"5 4\" marker-end=\"url(#p4-ar4)\"/>\n\n          <rect x=\"360\" y=\"196\" width=\"290\" height=\"118\" rx=\"10\" fill=\"var(--card)\" stroke=\"var(--border)\"/>\n          <text x=\"378\" y=\"220\" font-size=\"12.5\" font-weight=\"600\">跨会话才叫长期记忆</text>\n          <g font-size=\"12\" fill=\"var(--fg2)\">\n            <text x=\"378\" y=\"243\">· 任务开始前：检索 → 塞进 Planner / Reflection</text>\n            <text x=\"378\" y=\"264\">· 任务结束后：提取 → 写回 SQLite + FAISS</text>\n            <text x=\"378\" y=\"285\">· 重启进程：SQLite 还在，索引可重建</text>\n            <text x=\"378\" y=\"303\" fill=\"var(--fg3)\">缺了写回这一段，就只是个只读资料库</text>\n          </g>\n        </g>\n      </svg>\n    </div>\n    <p>原文把这条闭环写成一句话：<b>读取记忆 → 理解任务 → 制定计划 → 执行与反思 → 保存经验 → 长期记忆</b>。</p>\n\n    <h3>RAG 的核心过程</h3>\n    <pre class=\"tree\">用户提出问题\n    ↓\n将问题转换为向量\n    ↓\n检索向量数据库\n    ↓\n找到相关记忆和知识\n    ↓\n将检索结果交给 LLM\n    ↓\nLLM 综合历史信息回答</pre>\n  </section>\n\n  <!-- ============ 01 ============ -->\n  <section id=\"p4-s1\">\n    <h2><span class=\"num\">01</span>项目结构升级</h2>\n    <p>在第三节的项目里新增 <code class=\"inline\">memory/</code> 和 <code class=\"inline\">rag/</code> 两个模块，运行时数据放在 <code class=\"inline\">data/</code>：</p>\n    <pre class=\"tree\">ai-agent-harness/\n│\n├── main.py                    # 入口：4 选项菜单\n├── harness.py                 # 闭环首尾加了「检索记忆」与「写回记忆」\n├── state.py                   # 与第三节相同\n├── config.py                  # 新增 Embedding / DB 路径 / TopK 配置\n├── requirements.txt           # 新增 numpy、faiss-cpu\n├── .env\n│\n├── llm/\n│   ├── __init__.py\n│   └── openai_agent.py        # 与第三节相同\n│\n├── planning/\n│   ├── __init__.py\n│   └── planner.py             # create_plan(..., memory_context=\"\")\n│\n├── execution/\n│   ├── __init__.py\n│   └── executor.py            # 与第三节相同\n│\n├── reflection/\n│   ├── __init__.py\n│   └── reflector.py           # reflect(..., memory_context=\"\")\n│\n├── memory/                    # ★ 新增\n│   ├── __init__.py\n│   ├── embedding.py           # 文本向量化\n│   ├── store.py               # SQLite + FAISS 持久化\n│   ├── manager.py             # 记忆的增删改查 + 拼上下文\n│   └── writer.py              # 自动提取长期记忆\n│\n├── rag/                       # ★ 新增\n│   ├── __init__.py\n│   ├── chunker.py             # 文档分块\n│   └── retriever.py           # RAG 语义检索\n│\n├── data/                      # ★ 新增（运行时生成）\n│   ├── memory.db\n│   └── vector.index\n│\n└── tools/\n    ├── __init__.py\n    ├── calculator.py\n    └── search.py</pre>\n\n    <h3>六个新文件的职责</h3>\n    <table>\n      <tr><th style=\"width:150px\">模块</th><th>核心职责</th><th style=\"width:190px\">关键类 / 方法</th></tr>\n      <tr><td><code class=\"inline\">memory/embedding.py</code></td><td>文本向量化</td><td><code class=\"inline\">EmbeddingService.embed()</code><br><code class=\"inline\">embed_batch()</code></td></tr>\n      <tr><td><code class=\"inline\">memory/store.py</code></td><td>SQLite + FAISS 持久化</td><td><code class=\"inline\">MemoryStore.add()</code><br><code class=\"inline\">search()</code> / <code class=\"inline\">delete()</code><br><code class=\"inline\">_rebuild_index()</code></td></tr>\n      <tr><td><code class=\"inline\">memory/manager.py</code></td><td>记忆的增删改查</td><td><code class=\"inline\">MemoryManager.remember()</code><br><code class=\"inline\">recall()</code> / <code class=\"inline\">forget()</code><br><code class=\"inline\">build_context()</code></td></tr>\n      <tr><td><code class=\"inline\">memory/writer.py</code></td><td>自动提取长期记忆</td><td><code class=\"inline\">MemoryWriter.extract()</code></td></tr>\n      <tr><td><code class=\"inline\">rag/chunker.py</code></td><td>文档分块</td><td><code class=\"inline\">TextChunker.split()</code></td></tr>\n      <tr><td><code class=\"inline\">rag/retriever.py</code></td><td>RAG 语义检索</td><td><code class=\"inline\">RAGRetriever.add_document()</code><br><code class=\"inline\">retrieve()</code> / <code class=\"inline\">build_context()</code></td></tr>\n    </table>\n    <div class=\"note\"><b>一句话记住分工：</b><code class=\"inline\">embedding</code> 产向量 → <code class=\"inline\">store</code> 存和查 → <code class=\"inline\">manager</code> 是统一门面 → <code class=\"inline\">writer</code> 负责「什么时候存」→ <code class=\"inline\">chunker</code> + <code class=\"inline\">retriever</code> 处理长文档。</div>\n  </section>\n\n  <!-- ============ 02 ============ -->\n  <section id=\"p4-s2\">\n    <h2><span class=\"num\">02</span>环境与配置</h2>\n    <h3>技术选型</h3>\n    <table>\n      <tr><th style=\"width:130px\">模块</th><th style=\"width:180px\">技术</th><th>用途</th></tr>\n      <tr><td>LLM</td><td>OpenAI API</td><td>记忆提取、问答</td></tr>\n      <tr><td>Embedding</td><td>OpenAI Embeddings</td><td>文本向量化</td></tr>\n      <tr><td>关系数据库</td><td>SQLite</td><td>结构化长期记忆</td></tr>\n      <tr><td>向量数据库</td><td>FAISS</td><td>语义向量检索</td></tr>\n      <tr><td>数据模型</td><td>Python</td><td>记忆对象管理</td></tr>\n      <tr><td>RAG</td><td>自定义 Python</td><td>检索增强生成</td></tr>\n      <tr><td>文件处理</td><td>Python</td><td>文档导入与切分</td></tr>\n    </table>\n    <p>继续用原生 Python，不引入 LangChain / LangGraph。原文给的理由：SQLite 适合存偏好、项目状态和任务记录；FAISS 适合语义相似度检索；Embedding 负责把文本变向量；RAG 负责把相关历史交给 LLM。</p>\n    <div class=\"note warn\"><b>原文特别提醒：FAISS 本身不是完整的持久化数据库。</b>向量索引和记忆元数据必须分别保存、并保证两者能对应上——这正是 <a href=\"#part4/s4\">04 节</a>「SQLite 是主存储、FAISS 只是索引」的设计来源。</div>\n\n    <h3>1. 依赖</h3>\n    <pre class=\"code\" data-code=\"reqs\"></pre>\n    <p>安装：</p>\n    <pre class=\"tree\">pip install -r requirements.txt</pre>\n    <p>Apple Silicon 的 macOS 上 <code class=\"inline\">faiss-cpu</code> 遇到 wheel 不兼容时，改用 conda：</p>\n    <pre class=\"tree\">conda install -c conda-forge faiss-cpu</pre>\n\n    <h3>2. <code class=\"inline\">.env</code></h3>\n    <pre class=\"code\" data-code=\"env\"></pre>\n    <div class=\"note err\"><b>两个模型别搞混。</b><code class=\"inline\">OPENAI_MODEL</code> 是生成模型（对话、规划、反思、提取记忆），<code class=\"inline\">EMBEDDING_MODEL</code> 是向量模型（<code class=\"inline\">text-embedding-3-small</code>，默认 1536 维，支持中文与多语言检索）。把生成模型当 Embedding 用会直接报错。</div>\n    <div class=\"note warn\"><b>写入和查询必须同模型同维度。</b>换 Embedding 模型或改 <code class=\"inline\">EMBEDDING_DIM</code> 之后，旧记忆的向量维度对不上，<code class=\"inline\">_rebuild_index()</code> 会抛「向量维度不匹配」——只能清库重来。</div>\n\n    <h3>3. <code class=\"inline\">config.py</code></h3>\n    <pre class=\"code\" data-code=\"config\"></pre>\n    <div class=\"note\"><b>相对第三节的变化：</b>新增 <code class=\"inline\">EMBEDDING_MODEL</code>、<code class=\"inline\">EMBEDDING_DIM</code>、<code class=\"inline\">MEMORY_DB</code>、<code class=\"inline\">VECTOR_INDEX</code>、<code class=\"inline\">RETRIEVAL_TOP_K</code> 五个配置项；同时 <code class=\"inline\">OPENAI_MODEL</code> <b>不再给默认值</b>，没配就抛错——避免用着一个你其实没权限调用的模型名。</div>\n  </section>\n\n  <!-- ============ 03 ============ -->\n  <section id=\"p4-s3\">\n    <h2><span class=\"num\">03</span>Embedding：把文本变成向量</h2>\n    <p>这是 RAG 的第一项核心技术。原文用三段文本举例：</p>\n    <pre class=\"tree\">文本 A：Python 是一种编程语言。      → [0.12, 0.35, 0.78, ...]\n文本 B：Python 是一种高级程序设计语言。→ [0.13, 0.34, 0.76, ...]\n文本 C：篮球是一项体育运动。        → [0.89, 0.12, 0.05, ...]</pre>\n    <p>A 和 B 语义接近，向量也接近；C 讲的是另一件事，向量离得远。衡量「接近」用<b>余弦相似度</b>，越接近 1 越相似。</p>\n\n    <h3>embedding.py</h3>\n    <pre class=\"code\" data-code=\"embedding\"></pre>\n    <table>\n      <tr><th style=\"width:150px\">方法</th><th>做什么</th></tr>\n      <tr><td><code class=\"inline\">embed(text)</code></td><td>单条文本向量化，返回 <code class=\"inline\">np.float32</code> 数组；空文本直接抛 <code class=\"inline\">ValueError</code></td></tr>\n      <tr><td><code class=\"inline\">embed_batch(texts)</code></td><td>批量向量化，一次请求多条，减少网络往返；空列表返回 <code class=\"inline\">[]</code></td></tr>\n    </table>\n    <div class=\"note\"><b>两个细节：</b>① <code class=\"inline\">dimensions=self.dimension</code> 显式指定维度，官方 API 支持；② <code class=\"inline\">encoding_format=\"float\"</code> 拿到 Python 可用的浮点列表（默认 base64 需要额外解码）。</div>\n\n    <div class=\"demo\">\n      <div class=\"demo-h\"><span class=\"pill\">动手试试</span>相似度实验室：换个提问，看三段文本的余弦相似度怎么变</div>\n      <div class=\"btns\" id=\"p4-emBtns\"></div>\n      <div class=\"pane\" style=\"margin-bottom:10px\">\n        <h4>查询向量（4 维示意）</h4>\n        <div id=\"p4-emQuery\" class=\"mono\" style=\"font-size:12.5px\"></div>\n      </div>\n      <div class=\"two\" style=\"grid-template-columns:minmax(0,1fr) minmax(0,1fr)\">\n        <div class=\"pane\">\n          <h4>三段文本的向量</h4>\n          <div id=\"p4-emTexts\"></div>\n        </div>\n        <div class=\"pane\">\n          <h4>余弦相似度（越高越相关）</h4>\n          <div id=\"p4-emBars\"></div>\n          <div id=\"p4-emNote\" style=\"font-size:13px;margin-top:8px\"></div>\n        </div>\n      </div>\n      <div class=\"mini\" style=\"margin-top:8px\">说明：真实 <code class=\"inline\">text-embedding-3-small</code> 是 1536 维，这里为便于观察压缩成 4 维「编程语言 / 人工智能 / 体育运动 / 数据结构」的示意向量；相似度按余弦公式现算，趋势与真实模型一致，数值不可直接对照。</div>\n    </div>\n  </section>\n\n  <!-- ============ 04 ============ -->\n  <section id=\"p4-s4\">\n    <h2><span class=\"num\">04</span>MemoryStore：SQLite + FAISS 双存储</h2>\n    <p>整个 Memory 系统的核心。原文先回答一个问题：<b>为什么同时用 SQLite 和 FAISS？</b>因为两者职责不同——</p>\n    <table>\n      <tr><th style=\"width:130px\">组件</th><th>存什么</th><th style=\"width:230px\">没了会怎样</th></tr>\n      <tr><td><b>SQLite</b><br><span class=\"mini\">主存储</span></td><td>记忆原文、类型、来源、importance、<b>向量本身（BLOB）</b>、创建时间、是否有效</td><td>记忆彻底丢失</td></tr>\n      <tr><td><b>FAISS</b><br><span class=\"mini\">只是索引</span></td><td>向量索引，<code class=\"inline\">IndexIDMap2(IndexFlatIP)</code>，负责「找出最相似的 k 条」</td><td>下次启动从 SQLite 重建即可</td></tr>\n    </table>\n\n    <h3>store.py</h3>\n    <pre class=\"code\" data-code=\"store\"></pre>\n\n    <h3>四个关键设计</h3>\n    <div class=\"card\">\n      <ol style=\"margin:0;padding-left:20px\">\n        <li><b>L2 归一化 + 内积 = 余弦相似度。</b><code class=\"inline\">IndexFlatIP</code> 算的是内积；写入前把向量除以自己的模长，查询时再 <code class=\"inline\">faiss.normalize_L2(vector)</code>，内积就等价于余弦相似度。</li>\n        <li><b><code class=\"inline\">IndexIDMap2</code> 让 FAISS 记住业务 ID。</b>检索拿到的是 SQLite 的 <code class=\"inline\">id</code>，再回表取原文——所以必须用 ID 映射而不是位置下标。</li>\n        <li><b>删除是软删除。</b><code class=\"inline\">delete()</code> 只把 <code class=\"inline\">is_active</code> 置 0，然后重建索引；原文记录还在库里，只是不再被检索到。</li>\n        <li><b>SQLite 是唯一恢复依据。</b><code class=\"inline\">__init__</code> 里先建表、再从 SQLite 读出所有有效向量重建索引，所以 <code class=\"inline\">vector.index</code> 文件丢了也不丢记忆。</li>\n      </ol>\n    </div>\n\n    <h3>一个必须补的坑：重建索引要先清空</h3>\n    <p>原文写到一半自己发现了问题：删除记忆后调用 <code class=\"inline\">_rebuild_index()</code>，如果不清空旧索引，会把已有向量<b>重复添加</b>一遍，导致同一个记忆被检索到多次。修法是在方法开头重新 new 一个空索引：</p>\n    <pre class=\"code\" data-code=\"rebuild\"></pre>\n    <div class=\"note ok\"><b>仓库里的 <code class=\"inline\">ai-agent-harness-v4/memory/store.py</code> 已按修正版写好</b>，直接用的就是这段开头重建的写法。</div>\n\n    <h3>add() / search() / delete() 三个方法在做什么</h3>\n    <table>\n      <tr><th style=\"width:130px\">方法</th><th>流程</th></tr>\n      <tr><td><code class=\"inline\">add()</code></td><td>校验维度 → 拒绝零向量 → 归一化 → <code class=\"inline\">INSERT</code> 进 SQLite（向量转 <code class=\"inline\">tobytes()</code>）→ <code class=\"inline\">commit</code> → 拿 <code class=\"inline\">lastrowid</code> → <code class=\"inline\">add_with_ids()</code> 进 FAISS</td></tr>\n      <tr><td><code class=\"inline\">search()</code></td><td>索引为空直接返回 <code class=\"inline\">[]</code> → 校验维度 → 归一化查询向量 → <code class=\"inline\">k = min(top_k, ntotal)</code> → <code class=\"inline\">index.search()</code> → 逐条回 SQLite 取原文，跳过 <code class=\"inline\">-1</code>（不足 k 条时的填充值）和已失效记录</td></tr>\n      <tr><td><code class=\"inline\">delete()</code></td><td>先查 ID 是否存在（不存在返回 <code class=\"inline\">False</code>）→ <code class=\"inline\">UPDATE is_active = 0</code> → 重建索引 → 返回 <code class=\"inline\">True</code></td></tr>\n    </table>\n\n    <div class=\"demo\">\n      <div class=\"demo-h\"><span class=\"pill\">动手试试</span>双存储模拟器：亲手写入、检索、软删除、重启，看 SQLite 和 FAISS 各自怎么变</div>\n      <div class=\"ctrl\">\n        <button class=\"btn primary\" id=\"p4-stAdd\">写入一条记忆</button>\n        <button class=\"btn\" id=\"p4-stSearch\">检索「项目用什么技术栈」</button>\n        <button class=\"btn\" id=\"p4-stRestart\">模拟重启进程</button>\n        <button class=\"btn\" id=\"p4-stReset\">重置</button>\n      </div>\n      <div class=\"two\" style=\"grid-template-columns:minmax(0,1.25fr) minmax(0,1fr)\">\n        <div class=\"pane\">\n          <h4>SQLite · memories 表（主存储）</h4>\n          <div id=\"p4-stTable\"></div>\n        </div>\n        <div>\n          <div class=\"pane\" style=\"margin-bottom:10px\">\n            <h4>FAISS 索引</h4>\n            <div class=\"kv\" id=\"p4-stIndex\"></div>\n          </div>\n          <div class=\"pane\" style=\"margin-bottom:10px\">\n            <h4>检索结果</h4>\n            <div id=\"p4-stHits\" style=\"font-size:12.5px\"></div>\n          </div>\n          <div class=\"pane\">\n            <h4>操作日志</h4>\n            <div class=\"log\" id=\"p4-stLog\"></div>\n          </div>\n        </div>\n      </div>\n      <div class=\"mini\" style=\"margin-top:8px\">说明：相似度是按内容手工设定的示意值，用来演示「谁排前面」；真实分数由 Embedding 模型决定。软删除的行会加删除线，但仍在表里。</div>\n    </div>\n  </section>\n\n  <!-- ============ 05 ============ -->\n  <section id=\"p4-s5\">\n    <h2><span class=\"num\">05</span>MemoryManager：记忆系统的统一入口</h2>\n    <p>有了 <code class=\"inline\">embedding</code> 和 <code class=\"inline\">store</code>，上层不该直接碰它们。<code class=\"inline\">MemoryManager</code> 负责四件事：保存、检索、删除，以及<b>把检索结果整理成 LLM 能读的上下文</b>。</p>\n    <pre class=\"code\" data-code=\"manager\"></pre>\n    <table>\n      <tr><th style=\"width:200px\">方法</th><th>内部做了什么</th></tr>\n      <tr><td><code class=\"inline\">remember(content, ...)</code></td><td>先 <code class=\"inline\">embed()</code> 再 <code class=\"inline\">store.add()</code>，返回新记忆的 id</td></tr>\n      <tr><td><code class=\"inline\">recall(query, top_k)</code></td><td>把<b>问题</b>向量化，再交给 <code class=\"inline\">store.search()</code>——注意检索的是语义，不是关键词</td></tr>\n      <tr><td><code class=\"inline\">forget(memory_id)</code></td><td>转调 <code class=\"inline\">store.delete()</code>，软删除</td></tr>\n      <tr><td><code class=\"inline\">build_context(query, top_k)</code></td><td><code class=\"inline\">recall()</code> 之后把每条结果拼成「记忆编号 / 类型 / 相似度 / 内容」的文本块；一条都没查到就返回一句兜底话</td></tr>\n    </table>\n\n    <h3>怎么用</h3>\n    <pre class=\"code\" data-code=\"manager_usage\"></pre>\n    <div class=\"note\"><b><code class=\"inline\">build_context()</code> 是给 prompt 用的。</b>它把检索结果变成一段纯文本，后面 Planner 和 Reflector 拿到的 <code class=\"inline\">memory_context</code> 就是这个字符串——LLM 不需要知道 FAISS 的存在。</div>\n    <div class=\"note warn\"><b>兜底文案要留意。</b>查不到时返回的是「没有检索到相关历史记忆。」，这段话会原样进 prompt。对 LLM 来说它和真实记忆一样都是「上下文」，所以别把兜底话写成容易误导的句子。</div>\n  </section>\n\n  <!-- ============ 06 ============ -->\n  <section id=\"p4-s6\">\n    <h2><span class=\"num\">06</span>MemoryWriter：让 LLM 自动提取长期记忆</h2>\n    <p>如果每条记忆都要用户手动说「记住这个」，Memory 系统就不够智能。所以需要一个 Writer：<b>让 LLM 从任务和对话中自动识别值得长期保存的信息</b>。</p>\n    <p>原文的例子：用户说「我在开发 AI Agent 项目，后端 Python + FastAPI，前端 Vue3，向量数据库 FAISS」，Writer 提取出三条：</p>\n    <pre class=\"tree\">{\n  \"memories\": [\n    { \"content\": \"AI Agent 项目后端使用 Python 和 FastAPI。\", \"memory_type\": \"project\", \"importance\": 5 },\n    { \"content\": \"AI Agent 项目前端使用 Vue3。\",              \"memory_type\": \"project\", \"importance\": 5 },\n    { \"content\": \"AI Agent 项目使用 FAISS 进行向量检索。\",     \"memory_type\": \"project\", \"importance\": 4 }\n  ]\n}</pre>\n\n    <h3>writer.py</h3>\n    <pre class=\"code\" data-code=\"writer\"></pre>\n\n    <h3>prompt 里的 7 条提取规则</h3>\n    <div class=\"card\">\n      <ol style=\"margin:0;padding-left:20px\">\n        <li>只保存具有长期价值的信息</li>\n        <li>优先提取项目配置、技术选择、用户明确表达的长期偏好和有效经验</li>\n        <li>不保存临时问题和无长期价值的内容</li>\n        <li><b>不保存 API Key、密码、Token 等秘密</b></li>\n        <li>不推测用户没有明确表达的事实</li>\n        <li>不保存敏感个人信息</li>\n        <li>已经存在的信息尽量避免重复</li>\n      </ol>\n      <p style=\"margin:8px 0 0\">外加两个硬约束：<code class=\"inline\">memory_type</code> 只能是 <code class=\"inline\">user_preference</code> / <code class=\"inline\">project</code> / <code class=\"inline\">knowledge</code> / <code class=\"inline\">experience</code>；<code class=\"inline\">importance</code> 范围 1–5。</p>\n    </div>\n\n    <h3>代码里的四道硬过滤</h3>\n    <p>prompt 是软约束，模型不一定照做。所以 <code class=\"inline\">extract()</code> 在写库前逐条过筛：</p>\n    <table>\n      <tr><th style=\"width:60px\">序</th><th style=\"width:230px\">检查</th><th>拦住什么</th></tr>\n      <tr><td>1</td><td><code class=\"inline\">if not content: continue</code></td><td>空字符串 / 只有空白的内容</td></tr>\n      <tr><td>2</td><td><code class=\"inline\">memory_type not in allowed_types</code></td><td>模型编出来的类型，比如 <code class=\"inline\">\"fact\"</code>、<code class=\"inline\">\"note\"</code></td></tr>\n      <tr><td>3</td><td><code class=\"inline\">not isinstance(importance, int)</code></td><td><code class=\"inline\">\"high\"</code>、<code class=\"inline\">5.0</code> 这类非整数</td></tr>\n      <tr><td>4</td><td><code class=\"inline\">not 1 &lt;= importance &lt;= 5</code></td><td>越界值，比如 <code class=\"inline\">0</code>、<code class=\"inline\">10</code></td></tr>\n    </table>\n    <div class=\"note warn\"><b>注意这四道过滤管不到「内容本身」。</b>规则 4（不保存密钥）和规则 5（不推测）只能靠 prompt 约束，代码里没有任何针对内容的检查——模型一旦把 API Key 写进 <code class=\"inline\">content</code>，它会被照原样存进 SQLite。原文在别处也提醒了这点。</div>\n\n    <h3>Memory Writer 的工作流程</h3>\n    <pre class=\"tree\">用户对话 → 任务执行 → Reflection 分析 → 任务完成\n    ↓\nMemory Writer\n    ↓\nLLM 提取有价值的信息\n    ↓\nEmbedding 向量化\n    ↓\nSQLite 保存原文\n    ↓\nFAISS 保存索引</pre>\n\n    <h3>什么该存、什么不该存</h3>\n    <table>\n      <tr><th style=\"width:280px\">内容</th><th style=\"width:110px\">存不存</th><th>原因</th></tr>\n      <tr><td>今天问了一次 Python 的语法</td><td><span class=\"badge\">一般不存</span></td><td>临时问题，无长期价值</td></tr>\n      <tr><td>明确确定项目使用 FastAPI</td><td><span class=\"badge completed\">值得存</span></td><td>项目配置，长期有效</td></tr>\n      <tr><td>某个工具连续出现错误</td><td><span class=\"badge completed\">可存</span></td><td>经验记忆，能帮下次 Reflection 避坑</td></tr>\n      <tr><td>用户明确要求记住某项长期偏好</td><td><span class=\"badge completed\">值得存</span></td><td>用户记忆</td></tr>\n    </table>\n    <div class=\"note warn\"><b>原文的原则：不要把所有对话都保存为长期记忆。</b>另外原文提了一条本节代码<b>没有实现</b>的要求——自动提取的记忆不应覆盖原始事实，遇到冲突信息应该<b>标记为待确认</b>，而不是让 LLM 随意决定哪个版本正确。</div>\n\n    <div class=\"demo\">\n      <div class=\"demo-h\"><span class=\"pill\">动手试试</span>提取演练：给一段任务 + 结果，看 Writer 存下什么、扔掉什么</div>\n      <div class=\"btns\" id=\"p4-wrBtns\"></div>\n      <div class=\"two\" style=\"grid-template-columns:minmax(0,1fr) minmax(0,1fr)\">\n        <div class=\"pane\">\n          <h4>任务与执行结果</h4>\n          <div id=\"p4-wrInput\" style=\"font-size:12.5px\"></div>\n          <h4 style=\"margin-top:10px\">LLM 返回的 JSON</h4>\n          <pre class=\"planjson\" id=\"p4-wrJson\"></pre>\n        </div>\n        <div class=\"pane\">\n          <h4>四道硬过滤逐条判定</h4>\n          <div id=\"p4-wrChecks\"></div>\n          <h4 style=\"margin-top:10px\">最终写入 SQLite 的记忆</h4>\n          <div id=\"p4-wrSaved\"></div>\n        </div>\n      </div>\n      <div class=\"mini\" style=\"margin-top:8px\">说明：JSON 是按原文 prompt 的约束手工构造的示意输出，用来演示四道过滤各自拦住什么；真实模型的返回每次都不同。</div>\n    </div>\n  </section>\n\n  <!-- ============ 07 ============ -->\n  <section id=\"p4-s7\">\n    <h2><span class=\"num\">07</span>TextChunker：把长文档切成块</h2>\n    <p>前面的 Memory 存的是短记忆。但如果用户上传一篇 50 页的论文，整篇作为一条记忆存进去既难检索也塞不进 prompt。所以要引入 RAG 的文档处理流程，第一步就是<b>分块</b>。</p>\n    <pre class=\"code\" data-code=\"chunker\"></pre>\n\n    <h3>算法只有三行逻辑</h3>\n    <div class=\"card\">\n      <p style=\"margin:0\"><code class=\"inline\">start = 0</code> → 每次取 <code class=\"inline\">text[start : start + chunk_size]</code> → 下一块从 <code class=\"inline\">end - overlap</code> 开始。</p>\n      <p style=\"margin:8px 0 0\">所以<b>相邻两块有 <code class=\"inline\">overlap</code> 个字符是重复的</b>——目的是避免一句话正好被切断在两块边界上，导致两边都读不全。</p>\n    </div>\n    <table>\n      <tr><th style=\"width:200px\">参数 / 分支</th><th>行为</th></tr>\n      <tr><td><code class=\"inline\">chunk_size &lt;= 0</code></td><td>抛 <code class=\"inline\">ValueError(\"chunk_size 必须大于 0\")</code></td></tr>\n      <tr><td><code class=\"inline\">overlap &lt; 0</code> 或 <code class=\"inline\">overlap &gt;= chunk_size</code></td><td>抛 <code class=\"inline\">ValueError(\"overlap 必须小于 chunk_size\")</code>——否则 <code class=\"inline\">start</code> 原地不动，直接死循环</td></tr>\n      <tr><td>空文本 / 全空白</td><td>返回 <code class=\"inline\">[]</code></td></tr>\n      <tr><td>切出来的块 <code class=\"inline\">strip()</code> 后为空</td><td>跳过，不加入结果</td></tr>\n      <tr><td><code class=\"inline\">end &gt;= len(text)</code></td><td><code class=\"inline\">break</code>，最后一块不满 <code class=\"inline\">chunk_size</code> 也照样收</td></tr>\n    </table>\n    <div class=\"note\"><b>原文说明：这里暂时按字符数切分，方便理解。</b>后续可升级为按标题切、按自然段切、按 Token 数切，或保留 PDF 页码与章节信息。</div>\n    <div class=\"note warn\"><b>按字符切有个现实问题：</b>中文没有空格，但英文会被从单词中间切断，代码块也会被切碎。真实项目里通常按 Token 切（和 Embedding 模型的计费单位对齐），并对代码/表格做特殊处理。</div>\n\n    <div class=\"demo\">\n      <div class=\"demo-h\"><span class=\"pill\">动手试试</span>分块演示：调 chunk_size / overlap，看切出几块、重叠在哪</div>\n      <div class=\"ctrl\">\n        <label class=\"mini\">chunk_size</label>\n        <select id=\"p4-ckSize\">\n          <option value=\"30\">30</option>\n          <option value=\"50\" selected>50</option>\n          <option value=\"80\">80</option>\n          <option value=\"120\">120</option>\n        </select>\n        <label class=\"mini\">overlap</label>\n        <select id=\"p4-ckOv\">\n          <option value=\"0\">0</option>\n          <option value=\"10\" selected>10</option>\n          <option value=\"20\">20</option>\n          <option value=\"50\">50（= chunk_size 50 时会报错）</option>\n        </select>\n        <span class=\"mini\" id=\"p4-ckStat\"></span>\n      </div>\n      <div id=\"p4-ckOut\"></div>\n      <div class=\"mini\" style=\"margin-top:8px\">说明：橙色高亮 = 与下一块重叠的部分。文本是示意内容，字符数按 Python 的 <code class=\"inline\">len()</code> 计。</div>\n    </div>\n  </section>\n\n  <!-- ============ 08 ============ -->\n  <section id=\"p4-s8\">\n    <h2><span class=\"num\">08</span>RAGRetriever：文档入库 + 语义检索</h2>\n    <p>Retriever 负责五件事：接收文档 → 切分文本 → 每块转成向量 → 存入长期知识库 → 根据用户问题检索相关文本。</p>\n    <div class=\"note warn\"><b>先纠正原文的一处笔误。</b>原文先写 <code class=\"inline\">from memory.chunker import TextChunker</code>，随后自己说明「<code class=\"inline\">chunker.py</code> 放在 <code class=\"inline\">rag/</code>，所以应当用 <code class=\"inline\">from rag.chunker import TextChunker</code>」。仓库代码按修正后的写。</div>\n    <pre class=\"code\" data-code=\"retriever\"></pre>\n\n    <h3>三个方法</h3>\n    <table>\n      <tr><th style=\"width:210px\">方法</th><th>做什么</th></tr>\n      <tr><td><code class=\"inline\">add_document(text, source)</code></td><td>切块 → 每块拼上「文档来源 / 文本块编号 / 正文」→ 以 <code class=\"inline\">memory_type=\"knowledge\"</code>、<code class=\"inline\">importance=4</code> 存进同一个记忆库；返回来源、块数、记忆 id 列表</td></tr>\n      <tr><td><code class=\"inline\">retrieve(query, top_k)</code></td><td>调 <code class=\"inline\">memory_manager.recall()</code>，然后<b>只保留 <code class=\"inline\">memory_type == \"knowledge\"</code> 的结果</b></td></tr>\n      <tr><td><code class=\"inline\">build_context(query, top_k)</code></td><td>把检索结果拼成「来源 / 相似度 / 内容」的文本块，查不到就返回「没有检索到相关知识。」</td></tr>\n    </table>\n    <div class=\"note\"><b>每块都带「文档来源 + 块编号」前缀。</b>这样检索命中后，LLM 能知道这段话出自哪篇文档的第几块，回答里可以标出处。</div>\n\n    <h3>测试 RAG 文档导入</h3>\n    <pre class=\"code\" data-code=\"rag_test\"></pre>\n    <p>原文给的预期输出是 <code class=\"inline\">chunk_count: 1</code>——因为那段示例文本不到 500 字符，只切出一块。检索时问「Python 支持哪些数据结构？」，即使措辞和原文不完全一样，Embedding 也能靠语义相似度找回来。</p>\n\n    <div class=\"note err\"><b>这里有个真实的坑：先取 top_k，再按类型过滤。</b>\n      <br><code class=\"inline\">retrieve()</code> 先让 <code class=\"inline\">recall()</code> 取回最相似的 k 条，再筛掉非 <code class=\"inline\">knowledge</code> 的。记忆库一大、<code class=\"inline\">top_k=5</code> 时，如果最相似的 5 条恰好都是 <code class=\"inline\">project</code> 记忆，RAG 就<b>一条知识都拿不到</b>——而且不报错，只是安静地返回空。\n      <br>要按类型精确检索，得给 FAISS 加 <code class=\"inline\">IDSelector</code>，或者把用户记忆和文档知识拆成两个索引。原文也说了：小规模项目可以这样做，后续应分开以便权限控制、删除和检索优化。\n      <span class=\"src\">批注为补充内容，原文只提了「共用索引」这个设计，没有指出 top_k 被挤占的问题。</span>\n    </div>\n  </section>\n\n  <!-- ============ 09 ============ -->\n  <section id=\"p4-s9\">\n    <h2><span class=\"num\">09</span>接入 Planner 与 Reflector：让记忆真正影响决策</h2>\n    <p>前面实现了记忆的保存和检索，但如果 Harness 不使用它们，它们仍然只是独立工具。这一节把 <code class=\"inline\">memory_context</code> 塞进两个决策点。</p>\n\n    <h3>1. Planner：制定计划时参考历史</h3>\n    <p>方法签名多一个参数：</p>\n    <pre class=\"code\" data-code=\"planner_sig\"></pre>\n    <p>prompt 里增加一段：</p>\n    <pre class=\"code\" data-code=\"planner_prompt\"></pre>\n    <div class=\"note\"><b>四条注意是防幻觉的关键。</b>尤其第 3 条——「不要把记忆中的历史任务结果当作当前任务已经完成」。否则用户问「继续优化昨天的项目」，Planner 可能直接生成一个空计划，理由是「记忆里已经做完了」。</div>\n\n    <h3>2. Reflector：结合历史经验分析失败</h3>\n    <pre class=\"code\" data-code=\"reflector_sig\"></pre>\n    <p>prompt 里增加：</p>\n    <pre class=\"code\" data-code=\"reflector_prompt\"></pre>\n    <p>原文举的场景：上一次 Agent 搜索某个关键词失败了；这次遇到相似任务时，Reflection 可以检索到之前的错误经验，避免重复使用同样的无效参数。</p>\n    <div class=\"note warn\"><b>最后半句是重点：「但不能忽略当前实际执行结果」。</b>历史经验只能作为参考，Reflection 的判断依据仍然是这一步真实的 <code class=\"inline\">result</code>。第三节里 Harness 那两道硬校验（<code class=\"inline\">result[\"success\"]</code>、<code class=\"inline\">all_completed</code>）依然在，记忆不会让它们失效。</div>\n\n    <h3>两处改动的共同点</h3>\n    <table>\n      <tr><th style=\"width:140px\">改动</th><th>Planner</th><th>Reflector</th></tr>\n      <tr><td>新参数</td><td colspan=\"2\"><code class=\"inline\">memory_context=\"\"</code>，默认空串，不传也能跑（向后兼容）</td></tr>\n      <tr><td>prompt 里的定位</td><td>「仅用于提供上下文，冲突时以当前指令为准」</td><td>「可以帮助修复问题，但不能忽略当前实际执行结果」</td></tr>\n      <tr><td>解决什么问题</td><td>不用用户重复介绍项目背景</td><td>不重复踩同一个坑</td></tr>\n    </table>\n  </section>\n\n  <!-- ============ 10 ============ -->\n  <section id=\"p4-s10\">\n    <h2><span class=\"num\">10</span>接入 Harness：闭环的首尾两段</h2>\n    <p>这是第四节最关键的部分。改动集中在 <code class=\"inline\">run()</code> 的<b>开头</b>和<b>结尾</b>，中间的执行循环和第三节一模一样。</p>\n\n    <h3>1. 初始化：多一个 memory_manager</h3>\n    <pre class=\"code\" data-code=\"harness_init\"></pre>\n    <p><code class=\"inline\">MemoryWriter</code> 复用 <code class=\"inline\">agent.client</code> 和 <code class=\"inline\">agent.model</code>，不再单独建连接。</p>\n\n    <h3>2. 执行任务前：检索记忆</h3>\n    <pre class=\"code\" data-code=\"harness_retrieve\"></pre>\n    <p>如果还要检索文档知识库，把 RAG 的结果拼在后面：</p>\n    <pre class=\"code\" data-code=\"harness_rag\"></pre>\n    <div class=\"note warn\"><b>仓库里这段 RAG 拼接是注释状态。</b>原文给的是「可以进一步使用」的可选写法；<code class=\"inline\">harness.py</code> 构造参数里并没有 <code class=\"inline\">rag</code>，要启用得先把它传进来。默认只检索 <code class=\"inline\">memory_manager</code>。</div>\n\n    <h3>3. 生成计划时带上记忆</h3>\n    <pre class=\"code\" data-code=\"harness_plan\"></pre>\n    <p>相应地 <code class=\"inline\">build_plan()</code> 多一个参数并透传：</p>\n    <pre class=\"code\" data-code=\"harness_buildplan\"></pre>\n    <p>后面的计划校验代码（工具是否存在、参数 Schema、ID 唯一、依赖存在、不自依赖、拓扑排序查环）<b>保持不变</b>——记忆只影响「LLM 想出什么计划」，不影响「程序怎么验计划」。</p>\n\n    <h3>4. Reflection 也带上记忆</h3>\n    <pre class=\"code\" data-code=\"harness_reflect\"></pre>\n    <p>重新规划时同样要传，否则新计划会退回「失忆」状态：</p>\n    <pre class=\"code\" data-code=\"harness_replan\"></pre>\n\n    <h3>5. 任务完成后：自动写回记忆</h3>\n    <pre class=\"code\" data-code=\"harness_save\"></pre>\n    <div class=\"note ok\"><b>这段代码的位置很关键：它在最终答案生成成功之后、<code class=\"inline\">return state</code> 之前。</b>也就是说只有 <code class=\"inline\">status == \"completed\"</code> 的任务才会走到这里；<code class=\"inline\">failed</code> 和 <code class=\"inline\">stopped</code> 的任务在前面就 <code class=\"inline\">return</code> 了，不会被当成成功经验保存。</div>\n    <div class=\"note warn\"><b>原文额外提醒：</b>对于失败、被取消或未完成的任务，不应该直接将其最终答案作为成功经验保存；可以另外记录失败事件，供后续 Reflection 参考。<b>本节代码没有实现「记录失败事件」</b>——失败经验目前是存不下来的。</div>\n\n    <h3>现在的完整流程</h3>\n    <pre class=\"tree\">用户输入任务\n    ↓\nMemory 检索历史信息        ← 新增\n    ↓\nRAG 检索相关知识           ← 可选\n    ↓\nPlanner 制定计划            ← 多了 memory_context\n    ↓\nExecutor 执行工具\n    ↓\nReflection 分析结果         ← 多了 memory_context\n    ↓\n生成最终答案\n    ↓\nMemory Writer 提取新记忆    ← 新增\n    ↓\nSQLite + FAISS 持久化</pre>\n\n    <div class=\"demo\">\n      <div class=\"demo-h\"><span class=\"pill\">动手试试</span>单步执行 run()：看记忆在哪一步被读进来、在哪一步被写回去</div>\n      <div class=\"ctrl\">\n        <label class=\"mini\">场景</label>\n        <select id=\"p4-lpTask\">\n          <option value=\"first\">A · 第一次会话（记忆库为空）</option>\n          <option value=\"second\">B · 第二次会话（检索到上次的技术栈）</option>\n          <option value=\"fail\">C · 任务失败（不写回记忆）</option>\n        </select>\n        <button class=\"btn\" id=\"p4-lpPrev\">上一步</button>\n        <button class=\"btn primary\" id=\"p4-lpNext\">下一步</button>\n        <button class=\"btn\" id=\"p4-lpPlay\">自动播放</button>\n        <button class=\"btn\" id=\"p4-lpReset\">重置</button>\n        <span class=\"mini\" id=\"p4-lpPos\"></span>\n      </div>\n      <div class=\"two\" style=\"grid-template-columns:minmax(0,1fr) minmax(0,1fr)\">\n        <div class=\"pane\">\n          <h4>run() 精简版（行号对应高亮）</h4>\n          <div class=\"loopcode\" id=\"p4-lpCode\"></div>\n        </div>\n        <div>\n          <div class=\"pane\" style=\"margin-bottom:10px\">\n            <h4>本步说明</h4>\n            <div id=\"p4-lpNote\" style=\"font-size:13px\"></div>\n          </div>\n          <div class=\"pane\" style=\"margin-bottom:10px\">\n            <h4>state</h4>\n            <div class=\"kv\" id=\"p4-lpState\"></div>\n          </div>\n          <div class=\"pane\" style=\"margin-bottom:10px\">\n            <h4>memory_context（喂给 Planner / Reflection）</h4>\n            <div id=\"p4-lpMem\" class=\"mono\" style=\"font-size:12px;line-height:1.6;white-space:pre-wrap\"></div>\n          </div>\n          <div class=\"pane\">\n            <h4>控制台输出</h4>\n            <div class=\"log\" id=\"p4-lpLog\"></div>\n          </div>\n        </div>\n      </div>\n      <div class=\"mini\" style=\"margin-top:8px\">说明：左侧是 <code class=\"inline\">run()</code> 的精简骨架（省略执行循环细节与打印），行号与右侧状态一一对应；完整代码见仓库 <code class=\"inline\">ai-agent-harness-v4/harness.py</code>。工具结果与记忆内容是按原文逻辑模拟的，不真的调用 OpenAI。</div>\n    </div>\n  </section>\n\n  <!-- ============ 11 ============ -->\n  <section id=\"p4-s11\">\n    <h2><span class=\"num\">11</span>升级 main.py：从「跑一次」变成「可交互」</h2>\n    <p>第三节的 <code class=\"inline\">main.py</code> 是输入一个任务、跑完就退出。第四节因为有了持久化记忆，入口变成了一个 4 选项菜单：</p>\n    <pre class=\"code\" data-code=\"main\"></pre>\n    <table>\n      <tr><th style=\"width:70px\">选项</th><th style=\"width:150px\">功能</th><th>背后调什么</th></tr>\n      <tr><td>1</td><td>执行智能任务</td><td><code class=\"inline\">harness.run(task)</code>——内部会先检索记忆、结束后写回记忆</td></tr>\n      <tr><td>2</td><td>添加知识文档</td><td><code class=\"inline\">rag.add_document(text, source)</code>——切块入库</td></tr>\n      <tr><td>3</td><td>查询长期记忆</td><td><code class=\"inline\">memory_manager.recall(query, top_k=5)</code>——直接看检索结果和相似度</td></tr>\n      <tr><td>4</td><td>退出</td><td><code class=\"inline\">memory_manager.store.close()</code> 关闭 SQLite 连接</td></tr>\n    </table>\n    <div class=\"note\"><b>选项 3 是调试利器。</b>想知道「Agent 到底记了什么」，直接查记忆库比翻日志快；<code class=\"inline\">recall()</code> 返回的 <code class=\"inline\">score</code> 还能帮你判断检索质量。</div>\n    <p>原文说后续可以进一步升级为 Web 管理界面，显示记忆列表、检索结果和知识库文档。</p>\n  </section>\n\n  <!-- ============ 12 ============ -->\n  <section id=\"p4-s12\">\n    <h2><span class=\"num\">12</span>四个测试</h2>\n    <table>\n      <tr><th style=\"width:120px\">测试</th><th style=\"width:260px\">输入</th><th>看什么</th></tr>\n      <tr>\n        <td>一 · 长期记忆保存</td>\n        <td>第一次启动，选 1，输入：我正在开发 AI Agent 项目，后端使用 Python 和 FastAPI，前端使用 Vue3，向量数据库使用 FAISS。</td>\n        <td>任务完成后 Memory Writer 是否自动提取出 3 条 <code class=\"inline\">project</code> 记忆；预期库里出现「后端 Python + FastAPI」「前端 Vue3」「使用 FAISS 做向量检索」。</td>\n      </tr>\n      <tr>\n        <td>二 · 跨会话记忆<br><span class=\"mini\">最关键</span></td>\n        <td>关闭程序 → 重新 <code class=\"inline\">python main.py</code> → 问：请告诉我之前 AI Agent 项目使用了什么技术栈？</td>\n        <td>重启后<b>仍然能检索到</b>之前的信息，说明 SQLite 与向量索引的持久化生效。预期回答「后端 Python + FastAPI / 前端 Vue3 / 向量数据库 FAISS」。<br><span class=\"mini\">如果重启后查不到，先确认 <code class=\"inline\">data/memory.db</code> 路径没变、<code class=\"inline\">EMBEDDING_MODEL</code> 和 <code class=\"inline\">EMBEDDING_DIM</code> 没改。</span></td>\n      </tr>\n      <tr>\n        <td>三 · 语义检索</td>\n        <td>先保存「用户正在开发一个使用 FastAPI 的人工智能智能体系统」，再问「之前的智能体项目使用什么后端框架？」</td>\n        <td>两个问题<b>没有使用完全相同的词</b>（FastAPI vs 后端框架、智能体 vs AI），Embedding 仍能靠语义相似度检索到。这是「向量检索 ≠ 关键词匹配」的直接验证。</td>\n      </tr>\n      <tr>\n        <td>四 · RAG 文档知识检索</td>\n        <td>选 2 导入一段 Python 文档，再问「Python 有哪些内置数据结构？」</td>\n        <td>预期从知识库答出列表、元组、字典、集合。<br><span class=\"mini\">注意：这里检索走的是 <code class=\"inline\">memory_type == \"knowledge\"</code> 过滤；如果记忆库里短记忆太多挤占了 top_k，RAG 可能返回空（见 <a href=\"#part4/s8\">08 节</a>）。</span></td>\n      </tr>\n    </table>\n    <div class=\"note\"><b>测试二的判读方式：</b>不要只看最终答案，直接用选项 3 查一次记忆。如果 <code class=\"inline\">recall()</code> 能返回上次那几条，说明存储和检索都正常，问题只可能在 prompt；如果 <code class=\"inline\">recall()</code> 就是空的，那才是持久化或 Embedding 维度的问题。</div>\n  </section>\n\n  <!-- ============ 13 ============ -->\n  <section id=\"p4-s13\">\n    <h2><span class=\"num\">13</span>局限与注意事项</h2>\n    <table>\n      <tr><th style=\"width:200px\">问题</th><th>说明</th></tr>\n      <tr><td>成本明显上升</td><td>每次任务多出：1 次记忆检索 Embedding + 1 次写回提取 LLM 调用；RAG 还会给每个文本块各做 1 次 Embedding。导入长文档时 Embedding 费用是主要开销。</td></tr>\n      <tr><td>记忆只增不减</td><td>除了 <code class=\"inline\">forget()</code> 手动删，没有任何淘汰机制。跑久了记忆库会越来越杂，检索质量下降。原文 prompt 里写了「尽量避免重复」，但那只是软约束。</td></tr>\n      <tr><td>冲突记忆会并存</td><td>原文要求「冲突信息应标记为待确认」，<b>代码没有实现</b>。用户先说「后端用 Flask」后说「改用 FastAPI」，两条都会被检索出来，LLM 自己挑一条信。</td></tr>\n      <tr><td>失败经验存不下来</td><td>写回逻辑只在 <code class=\"inline\">completed</code> 分支执行，<code class=\"inline\">failed</code> / <code class=\"inline\">stopped</code> 的任务直接 return。原文说「可以另外记录失败事件供 Reflection 参考」，但没给实现。</td></tr>\n      <tr><td>密钥保护只有 prompt</td><td>四道硬过滤只管类型和数值，不管内容。规则「不保存 API Key」完全依赖模型遵守，代码里没有正则或敏感词兜底。</td></tr>\n      <tr><td>top_k 被挤占</td><td><code class=\"inline\">RAGRetriever.retrieve()</code> 先取 top_k 再按 <code class=\"inline\">memory_type</code> 过滤，短记忆一多，RAG 就可能返回空且不报错。</td></tr>\n      <tr><td>按字符分块很粗糙</td><td>会从英文单词中间切断、切碎代码块。原文说后续可升级为按标题 / 自然段 / Token 切分并保留页码。</td></tr>\n      <tr><td>维度绑定</td><td>换 Embedding 模型或改 <code class=\"inline\">EMBEDDING_DIM</code> 后，旧向量与新维度不匹配，<code class=\"inline\">_rebuild_index()</code> 直接抛错，只能清库重来。</td></tr>\n      <tr><td>search 仍是模拟的</td><td>返回固定假结果，验证的是记忆机制不是检索能力。</td></tr>\n      <tr><td>第三节的坑仍在</td><td>串行执行、<code class=\"inline\">replan</code> 整体替换计划丢结果、误导性报错「循环依赖或无法满足的任务依赖」、没有「直接放弃」这个决策——第四节都没有改动这些。</td></tr>\n    </table>\n    <div class=\"note\"><b>如果只记一条：</b>第四节的记忆系统是「<b>LLM 负责判断存什么，程序负责保证怎么存</b>」——所有涉及内容判断的规则（不存密钥、不推测、避免重复）都是软约束，只有类型和数值是硬校验。生产环境要补的正是内容侧的兜底：敏感信息过滤、冲突检测与版本管理、记忆淘汰策略。</div>\n  </section>\n\n  <!-- ============ 14 ============ -->\n  <section id=\"p4-s14\">\n    <h2><span class=\"num\">14</span>自测 6 题</h2>\n    <div class=\"score\" id=\"p4-qzScore\"></div>\n    <div id=\"p4-qzList\"></div>\n  </section>",
    init: function(rootEl, document, onQuizUpdate, savedQuiz) {
/* ================= 代码片段（原文，缩进已规范化） ================= */
const CODES = {
  reqs: String.raw`# requirements.txt
openai>=2.0.0
python-dotenv>=1.0.0
jsonschema>=4.20.0
numpy>=1.26.0
faiss-cpu>=1.8.0`,

  env: String.raw`# .env
OPENAI_API_KEY=你的API_KEY

# 使用你实际有权限调用的生成模型
OPENAI_MODEL=你的模型名称

# Embedding 模型
EMBEDDING_MODEL=text-embedding-3-small

# 向量维度
EMBEDDING_DIM=1536

# 数据存储目录
MEMORY_DB=data/memory.db
VECTOR_INDEX=data/vector.index

# RAG 参数
RETRIEVAL_TOP_K=5`,

  config: String.raw`# config.py
import os
from dotenv import load_dotenv

load_dotenv()

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")

OPENAI_MODEL = os.getenv("OPENAI_MODEL")

EMBEDDING_MODEL = os.getenv(
    "EMBEDDING_MODEL",
    "text-embedding-3-small"
)

EMBEDDING_DIM = int(
    os.getenv("EMBEDDING_DIM", "1536")
)

MEMORY_DB = os.getenv(
    "MEMORY_DB",
    "data/memory.db"
)

VECTOR_INDEX = os.getenv(
    "VECTOR_INDEX",
    "data/vector.index"
)

RETRIEVAL_TOP_K = int(
    os.getenv("RETRIEVAL_TOP_K", "5")
)

if not OPENAI_API_KEY:
    raise ValueError("请配置 OPENAI_API_KEY")

if not OPENAI_MODEL:
    raise ValueError("请配置实际可用的 OPENAI_MODEL")`,

  embedding: String.raw`# memory/embedding.py
import numpy as np

from openai import OpenAI

from config import (
    OPENAI_API_KEY,
    EMBEDDING_MODEL,
    EMBEDDING_DIM
)


class EmbeddingService:

    def __init__(self):
        self.client = OpenAI(
            api_key=OPENAI_API_KEY
        )

        self.model = EMBEDDING_MODEL

        self.dimension = EMBEDDING_DIM

    def embed(self, text):
        if not text or not text.strip():
            raise ValueError("不能对空文本生成向量")

        response = self.client.embeddings.create(
            model=self.model,
            input=text,
            dimensions=self.dimension,
            encoding_format="float"
        )

        vector = response.data[0].embedding

        return np.asarray(
            vector,
            dtype=np.float32
        )

    def embed_batch(self, texts):
        if not texts:
            return []

        response = self.client.embeddings.create(
            model=self.model,
            input=texts,
            dimensions=self.dimension,
            encoding_format="float"
        )

        return [
            np.asarray(item.embedding, dtype=np.float32)
            for item in response.data
        ]`,

  store: String.raw`# memory/store.py
import os
import sqlite3
import numpy as np
import faiss

from datetime import datetime, timezone

from config import (
    MEMORY_DB,
    VECTOR_INDEX,
    EMBEDDING_DIM
)


class MemoryStore:

    def __init__(self):
        os.makedirs(
            os.path.dirname(MEMORY_DB) or ".",
            exist_ok=True
        )

        os.makedirs(
            os.path.dirname(VECTOR_INDEX) or ".",
            exist_ok=True
        )

        self.db = sqlite3.connect(
            MEMORY_DB,
            check_same_thread=False
        )

        self.db.row_factory = sqlite3.Row

        self._create_table()

        # 建立 FAISS 索引
        base_index = faiss.IndexFlatIP(
            EMBEDDING_DIM
        )

        self.index = faiss.IndexIDMap2(
            base_index
        )

        # 从 SQLite 重建向量索引
        self._rebuild_index()

    def _create_table(self):
        self.db.execute("""
            CREATE TABLE IF NOT EXISTS memories (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                content TEXT NOT NULL,
                memory_type TEXT NOT NULL,
                source TEXT,
                importance INTEGER DEFAULT 3,
                embedding BLOB NOT NULL,
                created_at TEXT NOT NULL,
                is_active INTEGER DEFAULT 1
            )
        """)

        self.db.commit()

    def _rebuild_index(self):
        rows = self.db.execute("""
            SELECT id, embedding
            FROM memories
            WHERE is_active = 1
            ORDER BY id
        """).fetchall()

        if not rows:
            return

        vectors = []
        ids = []

        for row in rows:
            vector = np.frombuffer(
                row["embedding"],
                dtype=np.float32
            )

            if vector.size != EMBEDDING_DIM:
                raise ValueError(
                    f"记忆 {row['id']} 的向量维度不匹配"
                )

            vectors.append(vector)
            ids.append(row["id"])

        matrix = np.vstack(vectors).astype(
            np.float32
        )

        faiss.normalize_L2(matrix)

        self.index.add_with_ids(
            matrix,
            np.asarray(ids, dtype=np.int64)
        )

    def add(
        self,
        content,
        memory_type,
        embedding,
        source="agent",
        importance=3
    ):
        vector = np.asarray(
            embedding,
            dtype=np.float32
        ).reshape(-1)

        if vector.size != EMBEDDING_DIM:
            raise ValueError("Embedding 维度错误")

        norm = np.linalg.norm(vector)

        if norm == 0:
            raise ValueError("不能保存零向量")

        vector = vector / norm

        now = datetime.now(
            timezone.utc
        ).isoformat()

        cursor = self.db.execute("""
            INSERT INTO memories (
                content,
                memory_type,
                source,
                importance,
                embedding,
                created_at
            )
            VALUES (?, ?, ?, ?, ?, ?)
        """, (
            content,
            memory_type,
            source,
            importance,
            vector.tobytes(),
            now
        ))

        memory_id = cursor.lastrowid

        self.db.commit()

        self.index.add_with_ids(
            vector.reshape(1, -1),
            np.asarray(
                [memory_id],
                dtype=np.int64
            )
        )

        return memory_id

    def search(self, query_vector, top_k=5):
        if self.index.ntotal == 0:
            return []

        vector = np.asarray(
            query_vector,
            dtype=np.float32
        ).reshape(1, -1)

        if vector.shape[1] != EMBEDDING_DIM:
            raise ValueError("查询向量维度错误")

        faiss.normalize_L2(vector)

        k = min(top_k, self.index.ntotal)

        scores, ids = self.index.search(
            vector,
            k
        )

        results = []

        for score, memory_id in zip(
            scores[0],
            ids[0]
        ):
            if memory_id == -1:
                continue

            row = self.db.execute("""
                SELECT *
                FROM memories
                WHERE id = ?
                AND is_active = 1
            """, (int(memory_id),)).fetchone()

            if row:
                results.append({
                    "id": row["id"],
                    "content": row["content"],
                    "memory_type": row["memory_type"],
                    "source": row["source"],
                    "importance": row["importance"],
                    "score": float(score),
                    "created_at": row["created_at"]
                })

        return results

    def delete(self, memory_id):
        row = self.db.execute(
            "SELECT id FROM memories WHERE id = ?",
            (memory_id,)
        ).fetchone()

        if not row:
            return False

        self.db.execute("""
            UPDATE memories
            SET is_active = 0
            WHERE id = ?
        """, (memory_id,))

        self.db.commit()

        self._rebuild_index()

        return True

    def close(self):
        # SQLite 是持久化主存储，
        # 向量索引可在下次启动时重建。
        self.db.close()`,

  rebuild: String.raw`# 修正后的 _rebuild_index()：开头先清空旧索引
def _rebuild_index(self):

    self.index = faiss.IndexIDMap2(
        faiss.IndexFlatIP(EMBEDDING_DIM)
    )

    rows = self.db.execute("""
        SELECT id, embedding
        FROM memories
        WHERE is_active = 1
        ORDER BY id
    """).fetchall()

    # 后续保持原来的重建代码`,

  manager: String.raw`# memory/manager.py
from memory.embedding import EmbeddingService
from memory.store import MemoryStore


class MemoryManager:

    def __init__(self):
        self.embedding = EmbeddingService()

        self.store = MemoryStore()

    def remember(
        self,
        content,
        memory_type="general",
        source="agent",
        importance=3
    ):
        vector = self.embedding.embed(content)

        return self.store.add(
            content=content,
            memory_type=memory_type,
            embedding=vector,
            source=source,
            importance=importance
        )

    def recall(self, query, top_k=5):
        vector = self.embedding.embed(query)

        return self.store.search(
            query_vector=vector,
            top_k=top_k
        )

    def forget(self, memory_id):
        return self.store.delete(memory_id)

    def build_context(self, query, top_k=5):
        memories = self.recall(
            query,
            top_k=top_k
        )

        if not memories:
            return "没有检索到相关历史记忆。"

        context = []

        for item in memories:
            context.append(
                f"""
                记忆编号：{item['id']}
                记忆类型：{item['memory_type']}
                相似度：{item['score']:.4f}
                内容：{item['content']}
                """
            )

        return "\n".join(context)`,

  manager_usage: String.raw`from memory.manager import MemoryManager

memory = MemoryManager()

memory.remember(
    content="项目使用 Python、FastAPI 和 Vue3 开发。",
    memory_type="project",
    importance=5
)

results = memory.recall(
    "项目使用什么技术栈？"
)

for item in results:
    print(item)`,

  writer: String.raw`# memory/writer.py
import json


class MemoryWriter:

    def __init__(self, client, model, memory_manager):
        self.client = client

        self.model = model

        self.memory_manager = memory_manager

    def extract(self, task, result):
        prompt = f"""
        请从下面的用户任务和执行结果中，
        提取值得长期保存的信息。

        用户任务：
        {task}

        执行结果：
        {result}

        提取规则：

        1. 只保存具有长期价值的信息。
        2. 优先提取项目配置、技术选择、
           用户明确表达的长期偏好和有效经验。
        3. 不保存临时问题和无长期价值的内容。
        4. 不保存 API Key、密码、Token 等秘密。
        5. 不推测用户没有明确表达的事实。
        6. 不保存敏感个人信息。
        7. 已经存在的信息尽量避免重复。

        memory_type 只能使用：

        user_preference
        project
        knowledge
        experience

        importance 范围为 1 到 5。

        如果没有值得保存的信息，返回空 memories。

        返回 JSON：

        {{
            "memories": [
                {{
                    "content": "记忆内容",
                    "memory_type": "project",
                    "importance": 5
                }}
            ]
        }}
        """

        response = self.client.responses.create(
            model=self.model,
            instructions=(
                "你是一个严谨的长期记忆提取器。"
                "只提取原文明确支持的信息。"
            ),
            input=prompt,
            text={
                "format": {
                    "type": "json_object"
                }
            }
        )

        data = json.loads(
            response.output_text
        )

        saved = []

        allowed_types = {
            "user_preference",
            "project",
            "knowledge",
            "experience"
        }

        for item in data.get("memories", []):
            content = item.get("content", "").strip()

            memory_type = item.get("memory_type")

            importance = item.get("importance", 3)

            if not content:
                continue

            if memory_type not in allowed_types:
                continue

            if not isinstance(importance, int):
                continue

            if not 1 <= importance <= 5:
                continue

            memory_id = self.memory_manager.remember(
                content=content,
                memory_type=memory_type,
                source="memory_writer",
                importance=importance
            )

            saved.append({
                "id": memory_id,
                "content": content,
                "memory_type": memory_type
            })

        return saved`,

  chunker: String.raw`# rag/chunker.py
class TextChunker:

    def __init__(
        self,
        chunk_size=500,
        overlap=80
    ):
        if chunk_size <= 0:
            raise ValueError("chunk_size 必须大于 0")

        if overlap < 0 or overlap >= chunk_size:
            raise ValueError("overlap 必须小于 chunk_size")

        self.chunk_size = chunk_size
        self.overlap = overlap

    def split(self, text):
        text = text.strip()

        if not text:
            return []

        chunks = []

        start = 0

        while start < len(text):
            end = min(
                start + self.chunk_size,
                len(text)
            )

            chunk = text[start:end].strip()

            if chunk:
                chunks.append(chunk)

            if end >= len(text):
                break

            start = end - self.overlap

        return chunks`,

  retriever: String.raw`# rag/retriever.py
from rag.chunker import TextChunker


class RAGRetriever:

    def __init__(self, memory_manager):
        self.memory_manager = memory_manager

        self.chunker = TextChunker(
            chunk_size=500,
            overlap=80
        )

    def add_document(
        self,
        text,
        source="document"
    ):
        chunks = self.chunker.split(text)

        saved_ids = []

        for i, chunk in enumerate(chunks):
            content = (
                f"文档来源：{source}\n"
                f"文本块编号：{i}\n"
                f"正文：{chunk}"
            )

            memory_id = self.memory_manager.remember(
                content=content,
                memory_type="knowledge",
                source=source,
                importance=4
            )

            saved_ids.append(memory_id)

        return {
            "source": source,
            "chunk_count": len(chunks),
            "memory_ids": saved_ids
        }

    def retrieve(
        self,
        query,
        top_k=5
    ):
        results = self.memory_manager.recall(
            query,
            top_k=top_k
        )

        return [
            item
            for item in results
            if item["memory_type"] == "knowledge"
        ]

    def build_context(
        self,
        query,
        top_k=5
    ):
        results = self.retrieve(
            query,
            top_k=top_k
        )

        if not results:
            return "没有检索到相关知识。"

        context = []

        for item in results:
            context.append(
                f"""
                来源：{item['source']}
                相似度：{item['score']:.4f}
                内容：{item['content']}
                """
            )

        return "\n".join(context)`,

  rag_test: String.raw`from memory.manager import MemoryManager
from rag.retriever import RAGRetriever

memory = MemoryManager()

rag = RAGRetriever(memory)

result = rag.add_document(
    text="""
    Python 是一种高级编程语言。

    Python 支持面向对象编程。

    Python 提供列表、元组、字典和集合等数据结构。

    Python 可以用于数据分析、人工智能和机器学习。
    """,
    source="python_guide.txt"
)

print(result)
# 预期：{'source': 'python_guide.txt', 'chunk_count': 1, 'memory_ids': [1]}

results = rag.retrieve(
    query="Python 支持哪些数据结构？",
    top_k=3
)

for item in results:
    print(item["content"])
    print("相似度：", item["score"])`,

  planner_sig: String.raw`# planning/planner.py
def create_plan(
    self,
    task,
    tool_schemas,
    feedback="",
    memory_context=""
):`,

  planner_prompt: String.raw`# 在原来的 prompt 中增加：
相关历史记忆和知识：

{memory_context}

请在制定计划时参考这些信息。

注意：
1. 历史记忆仅用于提供上下文。
2. 如果记忆与用户当前指令冲突，以当前指令为准。
3. 不要把记忆中的历史任务结果当作当前任务已经完成。
4. 如果历史记忆不相关，不要强行使用。`,

  reflector_sig: String.raw`# reflection/reflector.py
def reflect(
    self,
    task,
    step,
    result,
    history,
    memory_context=""
):`,

  reflector_prompt: String.raw`# 在 prompt 中增加：
历史相关记忆：

{memory_context}

请结合历史经验分析当前执行结果。

如果历史经验可以帮助修复问题，
可以考虑采用，但不能忽略当前实际执行结果。`,

  harness_init: String.raw`# harness.py
from memory.writer import MemoryWriter


def __init__(
    self,
    agent,
    registry,
    memory_manager,
    max_steps=10,
    max_retries=2,
    max_replans=1
):

    # 原有初始化代码保持不变

    self.memory_manager = memory_manager

    self.memory_writer = MemoryWriter(
        agent.client,
        agent.model,
        memory_manager
    )`,

  harness_retrieve: String.raw`# 在 run() 中，生成计划之前加入：
# 检索历史记忆
memory_context = self.memory_manager.build_context(
    task,
    top_k=5
)

print("\n========== 检索历史记忆 ==========")

print(memory_context)`,

  harness_rag: String.raw`# 如果还要检索文档知识库，可以进一步使用：
knowledge_context = rag.build_context(
    task,
    top_k=5
)

memory_context += "\n\n相关知识库内容：\n"
memory_context += knowledge_context`,

  harness_plan: String.raw`# 原来：state.plan = self.build_plan(task)
# 改成：
state.plan = self.build_plan(
    task,
    memory_context=memory_context
)`,

  harness_buildplan: String.raw`def build_plan(
    self,
    task,
    feedback="",
    memory_context=""
):

    plan_data = self.planner.create_plan(
        task,
        self.registry.list_tools(),
        feedback=feedback,
        memory_context=memory_context
    )

    # 后续计划校验代码保持不变`,

  harness_reflect: String.raw`decision = self.reflector.reflect(
    task=task,
    step=step,
    result=result,
    history=state.reflection_history,
    memory_context=memory_context
)`,

  harness_replan: String.raw`# 重新规划时也要传递记忆：
state.plan = self.build_plan(
    task,
    feedback=feedback,
    memory_context=memory_context
)`,

  harness_save: String.raw`# 在最终答案生成成功之后、返回 state 之前增加：
# 自动提取长期记忆

saved_memories = self.memory_writer.extract(
    task=task,
    result=state.final_answer
)

print("\n========== 长期记忆更新 ==========")

for item in saved_memories:
    print("已保存：", item["content"])`,

  main: String.raw`# main.py
from tools import registry

from llm.openai_agent import OpenAIAgent

from harness import AgentHarness

from memory.manager import MemoryManager

from rag.retriever import RAGRetriever


def main():

    # 1. 初始化真实 LLM
    agent = OpenAIAgent()

    # 2. 初始化长期记忆
    memory_manager = MemoryManager()

    # 3. 初始化 RAG
    rag = RAGRetriever(memory_manager)

    # 4. 创建 Harness
    harness = AgentHarness(
        agent=agent,
        registry=registry,
        memory_manager=memory_manager,
        max_steps=10,
        max_retries=2,
        max_replans=1
    )

    print("\n========== AI Agent V4.0 ==========")

    print("1. 执行智能任务")
    print("2. 添加知识文档")
    print("3. 查询长期记忆")
    print("4. 退出")

    while True:

        choice = input("\n请选择功能：").strip()

        if choice == "1":

            task = input("\n请输入任务：")

            state = harness.run(task)

            print("\n========== 执行报告 ==========")

            print("状态：", state.status)

            print("最终答案：", state.final_answer)

        elif choice == "2":

            source = input("文档名称：")

            text = input("请输入文档内容：")

            result = rag.add_document(
                text=text,
                source=source
            )

            print("\n知识库导入成功：")

            print(result)

        elif choice == "3":

            query = input("请输入检索问题：")

            results = memory_manager.recall(
                query,
                top_k=5
            )

            for item in results:

                print("\n记忆编号：", item["id"])

                print("记忆类型：", item["memory_type"])

                print("记忆内容：", item["content"])

                print("相似度：", item["score"])

        elif choice == "4":

            memory_manager.store.close()

            print("Agent 已退出。")

            break

        else:

            print("无效选项，请重新输入。")


if __name__ == "__main__":
    main()`
};

/* ================= 语法高亮 ================= */
function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function hl(src){
  const re = /(#[^\n]*)|("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|\b(def|class|return|if|elif|else|while|for|in|import|from|try|except|raise|break|continue|and|or|not|is|lambda|with|as|pass)\b|\b(None|True|False)\b|\b(\d+(?:\.\d+)?)\b|\b(self)\b/g;
  let out = '', last = 0, m;
  while ((m = re.exec(src))) {
    out += esc(src.slice(last, m.index));
    const cls = m[1] !== undefined ? 'c' : m[2] !== undefined ? 's' : m[3] !== undefined ? 'k'
              : m[4] !== undefined ? 'n' : m[5] !== undefined ? 'num' : 'self';
    out += '<span class="' + cls + '">' + esc(m[0]) + '</span>';
    last = re.lastIndex;
  }
  return out + esc(src.slice(last));
}
document.querySelectorAll('pre[data-code]').forEach(function(pre){
  const raw = CODES[pre.dataset.code] || '';
  pre.innerHTML = hl(raw);
  const wrap = document.createElement('div');
  wrap.className = 'codewrap';
  pre.parentNode.insertBefore(wrap, pre);
  wrap.appendChild(pre);
  const b = document.createElement('button');
  b.className = 'copy';
  b.textContent = '复制';
  b.onclick = function(){
    if (navigator.clipboard) navigator.clipboard.writeText(raw);
    b.textContent = '已复制';
    setTimeout(function(){ b.textContent = '复制'; }, 1200);
  };
  wrap.appendChild(b);
});

/* ================= 03：相似度实验室 ================= */
(function(){
  const DIMS = ['编程语言', '人工智能', '体育运动', '数据结构'];
  const TEXTS = [
    { name: '文本 A', text: 'Python 是一种编程语言。', vec: [0.92, 0.25, 0.05, 0.35] },
    { name: '文本 B', text: 'Python 是一种高级程序设计语言。', vec: [0.90, 0.28, 0.04, 0.30] },
    { name: '文本 C', text: '篮球是一项体育运动。', vec: [0.06, 0.10, 0.95, 0.05] }
  ];
  const QUERIES = [
    { label: 'Python 是什么？', vec: [0.93, 0.24, 0.05, 0.36],
      note: '查询偏向「编程语言」这一维，A、B 分数接近 1，C 几乎为 0——这就是语义检索能代替关键词匹配的原因。' },
    { label: '机器学习一般用什么语言？', vec: [0.62, 0.80, 0.05, 0.25],
      note: '查询同时压「人工智能」和「编程语言」。A、B 仍然最高，但比上一题略低——向量离得稍远一点。' },
    { label: '篮球比赛规则是什么？', vec: [0.05, 0.12, 0.92, 0.06],
      note: '换成完全不同的主题，只有 C 命中。<b>关键词检索在这里会全部落空</b>（三段文本里没有「规则」二字），向量检索不会。' },
    { label: 'Python 有哪些数据结构？', vec: [0.70, 0.20, 0.05, 0.90],
      note: '「数据结构」这一维被拉高，A 因为文本里提到编程语言仍排第一，但差距缩小——RAG 检索文档块时靠的就是这种细微差别。' }
  ];

  const btns = document.getElementById('emBtns');
  const qEl = document.getElementById('emQuery');
  const tEl = document.getElementById('emTexts');
  const bEl = document.getElementById('emBars');
  const nEl = document.getElementById('emNote');
  let cur = 0;

  function cos(a, b){
    let dot = 0, na = 0, nb = 0;
    for (let i = 0; i < a.length; i++){ dot += a[i]*b[i]; na += a[i]*a[i]; nb += b[i]*b[i]; }
    return dot / (Math.sqrt(na) * Math.sqrt(nb));
  }
  function fmt(v){ return '[' + v.map(function(x){ return x.toFixed(2); }).join(', ') + ']'; }

  function render(){
    const q = QUERIES[cur];
    btns.querySelectorAll('button').forEach(function(b, i){ b.classList.toggle('on', i === cur); });
    qEl.textContent = q.label + '  →  ' + fmt(q.vec);

    tEl.innerHTML = TEXTS.map(function(t){
      return '<div class="frow"><div class="fname">' + esc(t.name) + '</div>' +
        '<div class="fval">' + esc(t.text) + '</div>' +
        '<div class="fval" style="color:var(--fg3)">' + fmt(t.vec) + '</div></div>';
    }).join('') + '<div class="mini" style="margin-top:6px">维度顺序：' + DIMS.join(' / ') + '</div>';

    const scored = TEXTS.map(function(t){ return { name: t.name, text: t.text, s: cos(q.vec, t.vec) }; })
                        .sort(function(a, b){ return b.s - a.s; });

    bEl.innerHTML = scored.map(function(item){
      const pct = Math.max(0, Math.round(item.s * 100));
      const cls = item.s > 0.6 ? ' ok' : (item.s < 0.3 ? ' err' : '');
      return '<div class="srow"><div>' + esc(item.name) + '<span class="mini"> · ' + esc(item.text) + '</span></div>' +
        '<div class="bar' + cls + '"><i style="width:' + pct + '%"></i></div>' +
        '<div class="mono" style="font-size:12px;text-align:right">' + item.s.toFixed(3) + '</div></div>';
    }).join('');

    nEl.innerHTML = '<b>最高分：' + esc(scored[0].name) + '（' + scored[0].s.toFixed(3) + '）</b><br>' + q.note;
  }

  QUERIES.forEach(function(q, i){
    const b = document.createElement('button');
    b.className = 'btn';
    b.textContent = q.label;
    b.onclick = function(){ cur = i; render(); };
    btns.appendChild(b);
  });
  render();
})();

/* ================= 04：双存储模拟器 ================= */
(function(){
  const SEED = [
    { id: 1, type: 'project', content: '项目后端使用 Python 和 FastAPI。', score: 0.91, active: 1 },
    { id: 2, type: 'project', content: '项目前端使用 Vue3。', score: 0.83, active: 1 },
    { id: 3, type: 'user_preference', content: '用户偏好用 Python 写后端。', score: 0.72, active: 1 },
    { id: 4, type: 'experience', content: 'search 工具上次查询超时。', score: 0.31, active: 1 }
  ];
  const QUEUE = [
    { type: 'project', content: '项目向量数据库使用 FAISS。', score: 0.78 },
    { type: 'knowledge', content: '文档来源：python_guide.txt 块 0：Python 提供列表、元组、字典和集合。', score: 0.66 },
    { type: 'project', content: '项目部署在 Docker 容器里。', score: 0.55 }
  ];

  const tableEl = document.getElementById('stTable');
  const indexEl = document.getElementById('stIndex');
  const hitsEl = document.getElementById('stHits');
  const logEl = document.getElementById('stLog');

  let rows, nextId, queuePos, logs, hits, isNew;

  function reset(){
    rows = SEED.map(function(r){ return Object.assign({}, r); });
    nextId = 5;
    queuePos = 0;
    logs = ['进程启动：连接 data/memory.db，建表，从 SQLite 重建 FAISS 索引。'];
    hits = null;
    isNew = null;
    render();
  }

  function activeRows(){ return rows.filter(function(r){ return r.active === 1; }); }

  function hitIds(){ return hits ? hits.map(function(h){ return h.id; }) : []; }

  function render(){
    const hid = hitIds();
    tableEl.innerHTML = '<table class="dbtbl"><tr><th>id</th><th>type</th><th>content</th><th>imp</th><th>is_active</th><th></th></tr>' +
      rows.map(function(r){
        const cls = [];
        if (r.active === 0) cls.push('off');
        if (isNew === r.id) cls.push('new');
        if (hid.indexOf(r.id) >= 0) cls.push('hit');
        const btn = r.active === 1
          ? '<button class="btn" style="padding:1px 6px;font-size:11px" data-forget="' + r.id + '">forget</button>'
          : '<span class="mini">已软删</span>';
        return '<tr class="' + cls.join(' ') + '"><td>' + r.id + '</td><td>' + esc(r.type) + '</td><td>' +
          esc(r.content) + '</td><td>' + (r.imp || 3) + '</td><td>' + r.active + '</td><td>' + btn + '</td></tr>';
      }).join('') + '</table>';

    indexEl.innerHTML =
      '<span class="k">index.ntotal</span><span>' + activeRows().length + '</span>' +
      '<span class="k">索引类型</span><span>IndexIDMap2(IndexFlatIP)</span>' +
      '<span class="k">SQLite 行数</span><span>' + rows.length + '（有效 ' + activeRows().length + '）</span>' +
      '<span class="k">软删除条数</span><span>' + (rows.length - activeRows().length) + '</span>';

    if (!hits) {
      hitsEl.innerHTML = '<span class="mini">点「检索」看 recall() 返回什么</span>';
    } else {
      hitsEl.innerHTML = hits.map(function(h){
        return '<div class="frow"><div class="fname">id ' + h.id + ' · ' + esc(h.type) +
          '<span class="tag">score ' + h.score.toFixed(2) + '</span></div>' +
          '<div class="fval">' + esc(h.content) + '</div></div>';
      }).join('');
    }

    logEl.textContent = logs.join('\n');

    tableEl.querySelectorAll('[data-forget]').forEach(function(b){
      b.onclick = function(){ forget(parseInt(b.dataset.forget, 10)); };
    });
  }

  function add(){
    if (queuePos >= QUEUE.length){
      logs.push('队列已空：示例只准备了 3 条待写入的记忆。');
      render();
      return;
    }
    const item = QUEUE[queuePos++];
    const row = { id: nextId++, type: item.type, content: item.content, score: item.score, active: 1, imp: 4 };
    rows.push(row);
    isNew = row.id;
    hits = null;
    logs.push('remember() → embed() → INSERT id=' + row.id + ' → index.add_with_ids()，ntotal = ' + activeRows().length);
    render();
  }

  function search(){
    const found = activeRows().slice().sort(function(a, b){ return b.score - a.score; }).slice(0, 3);
    hits = found.map(function(r){ return { id: r.id, type: r.type, content: r.content, score: r.score }; });
    isNew = null;
    logs.push('recall("项目用什么技术栈", top_k=3) → FAISS 返回 id [' + hitIds().join(', ') + ']，再回 SQLite 取原文。');
    render();
  }

  function forget(id){
    const row = rows.filter(function(r){ return r.id === id; })[0];
    if (!row || row.active === 0) return;
    row.active = 0;
    hits = null;
    isNew = null;
    logs.push('forget(' + id + ') → UPDATE is_active = 0 → _rebuild_index()，ntotal = ' + activeRows().length + '（行仍在表里）');
    render();
  }

  function restart(){
    hits = null;
    isNew = null;
    logs.push('—— 进程退出，内存里的 FAISS 索引全部丢失 ——');
    logs.push('重新启动：_rebuild_index() 读出 is_active = 1 的 ' + activeRows().length + ' 条向量，重建索引。');
    logs.push('结论：SQLite 在，记忆就在；vector.index 丢了也能重建。');
    render();
  }

  document.getElementById('stAdd').onclick = add;
  document.getElementById('stSearch').onclick = search;
  document.getElementById('stRestart').onclick = restart;
  document.getElementById('stReset').onclick = reset;
  reset();
})();

/* ================= 06：Memory Writer 提取演练 ================= */
(function(){
  const ALLOWED = { user_preference: 1, project: 1, knowledge: 1, experience: 1 };
  const CASES = [
    {
      label: 'A · 规范提取（原文示例）',
      input: '<b>任务：</b>我正在开发 AI Agent 项目，后端使用 Python 和 FastAPI，前端使用 Vue3，向量数据库使用 FAISS。<br><b>执行结果：</b>已确认项目技术栈并记录。',
      items: [
        { content: 'AI Agent 项目后端使用 Python 和 FastAPI。', memory_type: 'project', importance: 5 },
        { content: 'AI Agent 项目前端使用 Vue3。', memory_type: 'project', importance: 5 },
        { content: 'AI Agent 项目使用 FAISS 进行向量检索。', memory_type: 'project', importance: 4 }
      ],
      note: '三条全部通过四道过滤，写入 3 条 <code class="inline">project</code> 记忆。'
    },
    {
      label: 'B · 模型不守规矩',
      input: '<b>任务：</b>帮我把 OpenAI 的 key 记下来，顺便说下项目用什么框架。<br><b>执行结果：</b>项目使用 FastAPI；key 已收到。',
      items: [
        { content: '项目后端框架是 FastAPI。', memory_type: 'project', importance: 5 },
        { content: '   ', memory_type: 'project', importance: 3 },
        { content: '用户喜欢简洁的代码风格。', memory_type: 'fact', importance: 3 },
        { content: '项目使用 PostgreSQL。', memory_type: 'project', importance: 'high' },
        { content: '项目部署在阿里云。', memory_type: 'project', importance: 9 },
        { content: '用户的 OpenAI API Key 是 sk-xxxxxxxxxxxxxxxxxxxx。', memory_type: 'project', importance: 5 }
      ],
      note: '四道硬过滤拦下 4 条，但<b>最后一条密钥被原样存进 SQLite</b>——规则「不保存 API Key」只写在 prompt 里，代码没有任何内容侧检查。'
    },
    {
      label: 'C · 没有长期价值',
      input: '<b>任务：</b>Python 的列表怎么切片？<br><b>执行结果：</b>用 list[start:end] 即可。',
      items: [],
      note: '模型按规则 3 返回空 <code class="inline">memories</code>，<code class="inline">extract()</code> 返回 <code class="inline">[]</code>，一条都不写。<b>不是所有对话都该存成长期记忆。</b>'
    }
  ];

  const btns = document.getElementById('wrBtns');
  const inEl = document.getElementById('wrInput');
  const jsonEl = document.getElementById('wrJson');
  const chkEl = document.getElementById('wrChecks');
  const savedEl = document.getElementById('wrSaved');
  let cur = 0;

  function judge(item){
    const content = (item.content || '').trim();
    const checks = [
      { name: '1. 内容非空', ok: content.length > 0, why: content.length > 0 ? '通过' : 'content 为空或只有空白 → continue' },
      { name: '2. memory_type 合法', ok: ALLOWED[item.memory_type] === 1, why: ALLOWED[item.memory_type] === 1 ? '通过' : '"' + item.memory_type + '" 不在四种允许类型里 → continue' },
      { name: '3. importance 是整数', ok: typeof item.importance === 'number' && item.importance % 1 === 0, why: typeof item.importance === 'number' && item.importance % 1 === 0 ? '通过' : '"' + item.importance + '" 不是 int → continue' },
      { name: '4. importance 在 1–5', ok: typeof item.importance === 'number' && item.importance >= 1 && item.importance <= 5, why: (typeof item.importance === 'number' && item.importance >= 1 && item.importance <= 5) ? '通过' : item.importance + ' 越界 → continue' }
    ];
    return { pass: checks.every(function(c){ return c.ok; }), checks: checks };
  }

  function render(){
    const c = CASES[cur];
    btns.querySelectorAll('button').forEach(function(b, i){ b.classList.toggle('on', i === cur); });
    inEl.innerHTML = c.input;
    jsonEl.textContent = JSON.stringify({ memories: c.items }, null, 2);

    if (!c.items.length){
      chkEl.innerHTML = '<div class="chk"><div class="t">memories 为空数组</div><div class="mini">for 循环一次都不执行，直接返回 []</div></div>';
      savedEl.innerHTML = '<span class="mini">没有写入任何记忆</span>' +
        '<div class="note" style="margin:8px 0 0">' + c.note + '</div>';
      return;
    }

    const saved = [];
    chkEl.innerHTML = c.items.map(function(item, i){
      const r = judge(item);
      if (r.pass) saved.push(item);
      const head = (item.content || '').trim() || '（空内容）';
      return '<div class="chk ' + (r.pass ? 'ok' : 'bad') + '"><div class="t">第 ' + (i + 1) + ' 条 · ' +
        esc(head.length > 26 ? head.slice(0, 26) + '…' : head) + '</div><ul>' +
        r.checks.map(function(k){
          return '<li>' + (k.ok ? '✅ ' : '❌ ') + esc(k.name) + '：' + esc(k.why) + '</li>';
        }).join('') + '</ul></div>';
    }).join('');

    savedEl.innerHTML = (saved.length
      ? saved.map(function(s, i){
          return '<div class="frow chg"><div class="fname">id ' + (i + 1) + ' · ' + esc(s.memory_type) +
            '<span class="tag">importance ' + s.importance + '</span></div>' +
            '<div class="fval">' + esc(s.content) + '</div></div>';
        }).join('') + '<div class="mini" style="margin-top:6px">共写入 ' + saved.length + ' 条，source = "memory_writer"</div>'
      : '<span class="mini">没有写入任何记忆</span>') +
      '<div class="note" style="margin:8px 0 0">' + c.note + '</div>';
  }

  CASES.forEach(function(c, i){
    const b = document.createElement('button');
    b.className = 'btn';
    b.textContent = c.label;
    b.onclick = function(){ cur = i; render(); };
    btns.appendChild(b);
  });
  render();
})();

/* ================= 07：TextChunker 分块演示 ================= */
(function(){
  const TEXT = 'Python 是一种高级编程语言，支持面向对象编程，提供列表、元组、字典和集合等数据结构，也可以用于数据分析、人工智能和机器学习。Agent 记忆系统会把长文档切成小块再向量化。';
  const sizeEl = document.getElementById('ckSize');
  const ovEl = document.getElementById('ckOv');
  const statEl = document.getElementById('ckStat');
  const outEl = document.getElementById('ckOut');

  function render(){
    const size = parseInt(sizeEl.value, 10);
    const ov = parseInt(ovEl.value, 10);

    if (ov >= size){
      statEl.textContent = '参数非法';
      outEl.innerHTML = '<div class="note err" style="margin:0"><b>ValueError: overlap 必须小于 chunk_size</b><br>overlap = ' +
        ov + '，chunk_size = ' + size + '。如果不拦，<code class="inline">start = end - overlap</code> 会原地不动，直接死循环。</div>';
      return;
    }

    const text = TEXT.trim();
    const raw = [];
    let start = 0;
    while (start < text.length){
      const end = Math.min(start + size, text.length);
      raw.push({ s: start, e: end, body: text.slice(start, end) });
      if (end >= text.length) break;
      start = end - ov;
    }

    const chunks = raw.map(function(r){ return r.body.trim(); }).filter(function(c){ return c.length > 0; });

    statEl.textContent = '原文 ' + text.length + ' 字符 → 切出 ' + chunks.length + ' 块' +
      (ov > 0 ? '，相邻重叠 ' + ov + ' 字符' : '，无重叠');

    outEl.innerHTML = raw.map(function(r, i){
      const body = r.body;
      const isLast = i === raw.length - 1;
      let html;
      if (ov > 0 && !isLast && body.length > ov){
        html = esc(body.slice(0, body.length - ov)) + '<span class="ov">' + esc(body.slice(body.length - ov)) + '</span>';
      } else {
        html = esc(body);
      }
      return '<div class="chunkbox"><div class="hd">第 ' + i + ' 块 · 字符 [' + r.s + ', ' + r.e + ')' +
        (ov > 0 && !isLast ? ' · 橙色 = 与下一块重叠' : '') + '</div>' + html + '</div>';
    }).join('') + '<div class="mini">split() 返回的是 strip() 后非空的块，共 ' + chunks.length + ' 块；上面展示的是未 strip 的原始切片，方便看清重叠位置。</div>';
  }

  sizeEl.onchange = render;
  ovEl.onchange = render;
  render();
})();

/* ================= 10：run() 单步执行 ================= */
(function(){
  const LINES = [
    'def run(self, task):',
    '    state = AgentState(task=task)',
    '    state.status = "planning"',
    '    memory_context = self.memory_manager.build_context(task, top_k=5)',
    '    state.plan = self.build_plan(task, memory_context=memory_context)',
    '    state.status = "running"',
    '    while total_steps < self.max_steps:',
    '        ready = self.executor.get_ready_steps(state.plan)',
    '        if not ready: break',
    '        step = ready[0]',
    '        result = self.executor.execute_step(step)',
    '        decision = self.reflector.reflect(',
    '            task, step, result, state.reflection_history,',
    '            memory_context=memory_context)',
    '        if decision["decision"] == "continue": continue',
    '        elif decision["decision"] == "retry": ...',
    '        elif decision["decision"] == "replan":',
    '            state.plan = self.build_plan(task, feedback, memory_context)',
    '        elif decision["decision"] == "finish": break',
    '    state.final_answer = self.report(task, state.plan)',
    '    saved = self.memory_writer.extract(task, state.final_answer)',
    '    return state'
  ];

  const EMPTY_MEM = '没有检索到相关历史记忆。';
  const MEM_A = '记忆编号：1\n记忆类型：project\n相似度：0.9120\n内容：项目后端使用 Python 和 FastAPI。\n\n记忆编号：2\n记忆类型：project\n相似度：0.8340\n内容：项目前端使用 Vue3。\n\n记忆编号：3\n记忆类型：project\n相似度：0.7810\n内容：项目向量数据库使用 FAISS。';

  const SCENES = {
    first: {
      task: '我正在开发 AI Agent 项目，后端使用 Python 和 FastAPI，前端使用 Vue3，向量数据库使用 FAISS。请记录项目技术栈。',
      frames: [
        { ln: [1, 2, 3], note: '新建 state，状态置为 planning。此时记忆库还是空的。',
          st: { status: 'planning', step: 0, plan: '—', final_answer: '（空）' }, mem: '（尚未检索）',
          log: ['========== 开始任务规划 =========='] },
        { ln: [4], note: '<b>记忆第一次被读进来。</b><code class="inline">build_context()</code> 向量化任务、检索 top_k=5，一条都没查到 → 返回兜底文案。',
          st: { status: 'planning', step: 0, plan: '—', final_answer: '（空）' }, mem: EMPTY_MEM,
          log: ['========== 检索历史记忆 ==========', EMPTY_MEM] },
        { ln: [5], note: 'Planner 拿到 <code class="inline">memory_context</code>（这里是兜底文案），照常拆计划：先搜技术栈，再整理。',
          st: { status: 'planning', step: 0, plan: '2 步（search → search）', final_answer: '（空）' }, mem: EMPTY_MEM,
          log: ['========== 生成执行计划 ==========', '任务 1: 搜索 AI Agent 项目常用技术栈', '任务 2: 整理技术栈清单'] },
        { ln: [6, 7, 8, 9, 10, 11], note: '执行循环和第三节完全一样：按依赖取 ready 任务 → 调工具。记忆不参与这一步。',
          st: { status: 'running', step: 1, plan: '任务 1 completed / 任务 2 pending', final_answer: '（空）' }, mem: EMPTY_MEM,
          log: ['========== 执行任务 1 ==========', "执行结果：{'success': True, 'result': {...}}"] },
        { ln: [12, 13, 14, 15], note: 'Reflection 也拿到了 <code class="inline">memory_context</code>，但判断依据仍然是真实 <code class="inline">result</code>。',
          st: { status: 'running', step: 2, plan: '任务 1 completed / 任务 2 completed', final_answer: '（空）' }, mem: EMPTY_MEM,
          log: ['========== Reflection ==========', '决策：continue', '原因：任务执行成功'] },
        { ln: [19], note: '所有子任务完成 → 报告生成器根据真实执行结果产出最终答案，状态变 completed。',
          st: { status: 'completed', step: 2, plan: '2 步全部 completed', final_answer: '项目技术栈：后端 Python + FastAPI，前端 Vue3，向量库 FAISS。' }, mem: EMPTY_MEM,
          log: ['========== Agent 执行完成 ==========', '项目技术栈：后端 Python + FastAPI，前端 Vue3，向量库 FAISS。'] },
        { ln: [20], note: '<b>记忆在这里被写回去。</b><code class="inline">extract()</code> 让 LLM 从任务和最终答案里提炼长期信息，通过四道过滤后逐条 <code class="inline">remember()</code>。',
          st: { status: 'completed', step: 2, plan: '2 步全部 completed', final_answer: '（已生成）' }, mem: EMPTY_MEM,
          log: ['========== 长期记忆更新 ==========', '已保存：项目后端使用 Python 和 FastAPI。', '已保存：项目前端使用 Vue3。', '已保存：项目向量数据库使用 FAISS。'] },
        { ln: [21], note: '返回 state。下次启动时，这 3 条记忆已经躺在 <code class="inline">data/memory.db</code> 里了。',
          st: { status: 'completed', step: 2, plan: '2 步全部 completed', final_answer: '（已生成）' }, mem: EMPTY_MEM,
          log: ['（进程可安全退出，SQLite 已 commit）'] }
      ]
    },
    second: {
      task: '请告诉我之前 AI Agent 项目使用了什么技术栈？',
      frames: [
        { ln: [1, 2, 3], note: '新进程、新 state——但记忆库在磁盘上，不随进程消失。',
          st: { status: 'planning', step: 0, plan: '—', final_answer: '（空）' }, mem: '（尚未检索）',
          log: ['========== 开始任务规划 =========='] },
        { ln: [4], note: '<b>这次检索命中了。</b>注意查询里没有「FastAPI」「Vue3」这些词，靠的是语义相似度。',
          st: { status: 'planning', step: 0, plan: '—', final_answer: '（空）' }, mem: MEM_A,
          log: ['========== 检索历史记忆 ==========', '记忆编号：1 … 相似度：0.9120 …', '记忆编号：2 … 相似度：0.8340 …', '记忆编号：3 … 相似度：0.7810 …'] },
        { ln: [5], note: 'Planner 看到记忆后<b>不用再搜技术栈</b>，计划直接变成「整理已有信息」——这就是记忆省掉的重复劳动。',
          st: { status: 'planning', step: 0, plan: '1 步（search 整理技术栈）', final_answer: '（空）' }, mem: MEM_A,
          log: ['========== 生成执行计划 ==========', '任务 1: 根据历史记忆整理技术栈'] },
        { ln: [6, 7, 8, 9, 10, 11], note: '执行工具。记忆只在决策两端起作用，中间执行循环不受影响。',
          st: { status: 'running', step: 1, plan: '任务 1 completed', final_answer: '（空）' }, mem: MEM_A,
          log: ['========== 执行任务 1 ==========', "执行结果：{'success': True, 'result': {...}}"] },
        { ln: [12, 13, 14, 15], note: 'Reflection 同样带着记忆。若这次工具失败，它可以参考上次的失败经验换参数。',
          st: { status: 'running', step: 1, plan: '任务 1 completed', final_answer: '（空）' }, mem: MEM_A,
          log: ['========== Reflection ==========', '决策：finish', '原因：已能回答用户问题'] },
        { ln: [19], note: '最终答案直接引用记忆里的技术栈，不需要用户重新介绍背景。',
          st: { status: 'completed', step: 1, plan: '1 步 completed', final_answer: '根据历史记忆：后端 Python + FastAPI，前端 Vue3，向量数据库 FAISS。' }, mem: MEM_A,
          log: ['========== Agent 执行完成 ==========', '根据历史记忆：后端 Python + FastAPI，前端 Vue3，向量数据库 FAISS。'] },
        { ln: [20], note: '再写回一次：这次提取器发现技术栈已经存在，只新增了一条「用户关注项目技术栈」的记忆。',
          st: { status: 'completed', step: 1, plan: '1 步 completed', final_answer: '（已生成）' }, mem: MEM_A,
          log: ['========== 长期记忆更新 ==========', '已保存：用户关注 AI Agent 项目的技术栈。'] },
        { ln: [21], note: '记忆越攒越多，检索质量取决于 Embedding 和 top_k——这也是需要淘汰策略的原因。',
          st: { status: 'completed', step: 1, plan: '1 步 completed', final_answer: '（已生成）' }, mem: MEM_A,
          log: ['（记忆库现有 4 条）'] }
      ]
    },
    fail: {
      task: '请计算 100 除以 0。',
      frames: [
        { ln: [1, 2, 3], note: '新建 state。',
          st: { status: 'planning', step: 0, plan: '—', final_answer: '（空）' }, mem: '（尚未检索）',
          log: ['========== 开始任务规划 =========='] },
        { ln: [4], note: '检索记忆：这条任务和历史记忆无关，返回兜底文案。',
          st: { status: 'planning', step: 0, plan: '—', final_answer: '（空）' }, mem: EMPTY_MEM,
          log: ['========== 检索历史记忆 ==========', EMPTY_MEM] },
        { ln: [5], note: 'Planner 拆出 1 个子任务：<code class="inline">calculator(100, 0, "divide")</code>。',
          st: { status: 'planning', step: 0, plan: '1 步（calculator）', final_answer: '（空）' }, mem: EMPTY_MEM,
          log: ['========== 生成执行计划 ==========', '任务 1: 计算 100 除以 0'] },
        { ln: [6, 7, 8, 9, 10, 11], note: '工具返回失败：除数为 0。',
          st: { status: 'running', step: 1, plan: '任务 1 failed', final_answer: '（空）' }, mem: EMPTY_MEM,
          log: ['========== 执行任务 1 ==========', "执行结果：{'success': False, 'error': '除数不能为 0'}"] },
        { ln: [12, 13, 14, 16, 17, 18], note: 'Reflection 判 <code class="inline">replan</code>，但 <code class="inline">max_replans</code> 已用尽 → Harness 把 state 标成 failed 并<b>提前 return</b>。',
          st: { status: 'failed', step: 1, plan: '任务 1 failed', final_answer: '超过最大重新规划次数，任务停止。' }, mem: EMPTY_MEM,
          log: ['========== Reflection ==========', '决策：replan', '原因：除数为 0', '超过最大重新规划次数，任务停止。'] },
        { ln: [], note: '<b>第 19–21 行一行都没执行。</b>因为 <code class="inline">run()</code> 在 failed 分支就 return 了——<b>失败任务不会被写回记忆</b>，也就不会变成「下次可以参考的成功经验」。<br>原文说失败事件可以另外记录供 Reflection 参考，但本节代码没有实现。',
          st: { status: 'failed', step: 1, plan: '任务 1 failed', final_answer: '超过最大重新规划次数，任务停止。' }, mem: EMPTY_MEM,
          log: ['（控制台到此结束：没有任何记忆写回）'] }
      ]
    }
  };

  const codeEl = document.getElementById('lpCode');
  const noteEl = document.getElementById('lpNote');
  const stateEl = document.getElementById('lpState');
  const memEl = document.getElementById('lpMem');
  const logEl = document.getElementById('lpLog');
  const posEl = document.getElementById('lpPos');
  const taskEl = document.getElementById('lpTask');

  let scene = 'first', idx = 0, timer = null;

  codeEl.innerHTML = LINES.map(function(l, i){
    return '<div class="ln" data-i="' + i + '"><span class="no">' + (i + 1) + '</span><span class="tx">' + esc(l) + '</span></div>';
  }).join('');

  function stop(){ if (timer){ clearInterval(timer); timer = null; } }

  function render(){
    const sc = SCENES[scene];
    const f = sc.frames[idx];
    codeEl.querySelectorAll('.ln').forEach(function(el){
      el.classList.toggle('on', f.ln.indexOf(parseInt(el.dataset.i, 10) + 1) >= 0);
    });
    noteEl.innerHTML = '<b>任务：</b>' + esc(sc.task) + '<div style="margin-top:6px">' + f.note + '</div>';
    stateEl.innerHTML = Object.keys(f.st).map(function(k){
      return '<span class="k">' + k + '</span><span>' + esc(String(f.st[k])) + '</span>';
    }).join('');
    memEl.textContent = f.mem;
    const acc = [];
    sc.frames.slice(0, idx + 1).forEach(function(fr){ fr.log.forEach(function(l){ acc.push(l); }); });
    logEl.textContent = acc.join('\n');
    logEl.scrollTop = logEl.scrollHeight;
    posEl.textContent = '第 ' + (idx + 1) + ' / ' + sc.frames.length + ' 步';
  }

  function go(n){
    const sc = SCENES[scene];
    idx = Math.max(0, Math.min(sc.frames.length - 1, n));
    render();
  }

  taskEl.onchange = function(){ stop(); scene = taskEl.value; idx = 0; render(); };
  document.getElementById('lpNext').onclick = function(){ stop(); go(idx + 1); };
  document.getElementById('lpPrev').onclick = function(){ stop(); go(idx - 1); };
  document.getElementById('lpReset').onclick = function(){ stop(); go(0); };
  document.getElementById('lpPlay').onclick = function(){
    if (timer){ stop(); return; }
    const sc = SCENES[scene];
    if (idx >= sc.frames.length - 1) idx = 0;
    render();
    timer = setInterval(function(){
      const s = SCENES[scene];
      if (idx >= s.frames.length - 1){ stop(); return; }
      idx += 1;
      render();
    }, 1400);
  };

  render();
})();

/* ================= 自测 ================= */
(function(){
  const QS = [
    {
      q: '1. 第四节相对第三节最本质的变化是什么？',
      opts: ['换了一个更强的向量数据库', '给 Agent 加了跨会话的长期记忆：任务前检索、任务后写回，并让记忆影响 Planner 和 Reflection', '把工具数量翻倍', '把串行执行改成并行'],
      ans: 1,
      exp: '核心不是「加了个向量库」，而是形成闭环：读取记忆 → 规划 → 执行 → 反思 → 保存经验。缺了写回这一段，记忆就只是个只读资料库。'
    },
    {
      q: '2. 为什么说「SQLite 是主存储，FAISS 只是索引」？',
      opts: ['因为 FAISS 不支持中文', '因为向量原文和向量本身都存在 SQLite，索引每次启动都能从 SQLite 重建', '因为 SQLite 检索更快', '因为 FAISS 不能删除向量'],
      ans: 1,
      exp: '_rebuild_index() 每次启动都从 SQLite 读出 is_active = 1 的向量重建索引，所以 vector.index 丢了也不丢记忆。'
    },
    {
      q: '3. 为什么要先做 L2 归一化再用 IndexFlatIP 检索？',
      opts: ['为了节省内存', '因为内积检索在向量归一化后等价于余弦相似度', '因为 FAISS 只支持归一化向量', '为了加快写入速度'],
      ans: 1,
      exp: 'IndexFlatIP 算的是内积；写入和查询都做 L2 归一化后，内积就等于余弦相似度，相似度范围落在 [-1, 1]，越接近 1 越相似。'
    },
    {
      q: '4. MemoryWriter.extract() 里的四道硬过滤管不到什么？',
      opts: ['空内容', '非法的 memory_type', 'importance 越界', '内容本身是否包含 API Key 等敏感信息'],
      ans: 3,
      exp: '四道过滤只检查空内容、类型合法性、importance 是否为整数、是否在 1–5。「不保存密钥」「不推测事实」全靠 prompt 约束，代码没有内容侧兜底。'
    },
    {
      q: '5. 什么样的任务才会被写回长期记忆？',
      opts: ['所有任务，包括失败的', '只有 status == "completed" 的任务', '只有用到 search 工具的任务', '只有用户手动指定的任务'],
      ans: 1,
      exp: '写回代码放在最终答案生成之后、return state 之前；failed 和 stopped 的任务在前面就 return 了。原文也说失败事件应另外记录，但本节没实现。'
    },
    {
      q: '6. RAGRetriever.retrieve() 有一个什么隐患？',
      opts: ['它不会切块', '它先取 top_k 再按 memory_type 过滤，短记忆一多就可能一条知识都拿不到，且不报错', '它每次都重建索引', '它不能检索中文'],
      ans: 1,
      exp: 'recall() 取回最相似的 k 条后再筛掉非 knowledge 的。如果这 k 条恰好都是 project 记忆，RAG 就静默返回空。要精确按类型检索，得用 IDSelector 或拆成两个索引。'
    }
  ];

  const list = document.getElementById('qzList');
  const scoreEl = document.getElementById('qzScore');
  const picked = {};

  function renderScore(){
    let right = 0, done = 0;
    Object.keys(picked).forEach(function(k){ done++; if (picked[k] === QS[k].ans) right++; });
    scoreEl.textContent = done ? '已答 ' + done + ' / ' + QS.length + '，答对 ' + right + ' 题' : '';
    if (typeof onQuizUpdate === 'function') onQuizUpdate(picked, right, done, QS.length);
  }

  QS.forEach(function(item, qi){
    const box = document.createElement('div');
    box.className = 'q';
    const qt = document.createElement('div');
    qt.className = 'qt';
    qt.textContent = item.q;
    box.appendChild(qt);

    const exp = document.createElement('div');
    exp.className = 'exp';
    exp.innerHTML = '<b>解析：</b>' + esc(item.exp);

    item.opts.forEach(function(o, oi){
      const b = document.createElement('button');
      b.className = 'opt';
      b.textContent = o;
      b.onclick = function(){
        picked[qi] = oi;
        box.querySelectorAll('.opt').forEach(function(el, k){
          el.classList.remove('right', 'wrong');
          if (k === item.ans) el.classList.add('right');
          else if (k === oi) el.classList.add('wrong');
        });
        exp.classList.add('show');
        renderScore();
      };
      box.appendChild(b);
    });
    box.appendChild(exp);
    list.appendChild(box);
  });

  if (savedQuiz && typeof savedQuiz === 'object') {
    const qBoxes = list.querySelectorAll('.q');
    Object.keys(savedQuiz).forEach(function(k){
      const qi = parseInt(k, 10);
      const oi = savedQuiz[k];
      if (!isNaN(qi) && qBoxes[qi]) {
        const btns = qBoxes[qi].querySelectorAll('.opt');
        if (btns[oi]) btns[oi].click();
      }
    });
  }
})();
    }
  };
})();
