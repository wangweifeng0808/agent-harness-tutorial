// Auto-generated from part6.html — scoped chapter bundle for unified SPA
(function(){
  window.CHAPTERS = window.CHAPTERS || {};
  window.CHAPTERS["part6"] = {
    id: "part6",
    prefix: "p6-",
    toc: [{"id": "s0", "num": "00", "label": "目标与架构"}, {"id": "s1", "num": "01", "label": "项目结构升级"}, {"id": "s2", "num": "02", "label": "统一 Agent 基类"}, {"id": "s3", "num": "03", "label": "四个专业 Agent"}, {"id": "s4", "num": "04", "label": "Agent Registry"}, {"id": "s5", "num": "05", "label": "通信机制"}, {"id": "s6", "num": "06", "label": "并行任务调度"}, {"id": "s7", "num": "07", "label": "Supervisor 主控"}, {"id": "s8", "num": "08", "label": "共享状态与汇总"}, {"id": "s9", "num": "09", "label": "Workflow 声明式依赖"}, {"id": "s10", "num": "10", "label": "接入 Memory 与 MCP"}, {"id": "s11", "num": "11", "label": "main.py 完整运行"}, {"id": "s12", "num": "12", "label": "局限与注意事项"}, {"id": "s13", "num": "13", "label": "自测 6 题"}],
    html: "<!-- ============ 00 ============ -->\n  <section id=\"p6-s0\">\n    <h2><span class=\"num\">00</span>第六阶段的目标与架构</h2>\n    <p>前五节之后，这个 Agent 已经会选工具、会排计划、会反思纠错、有长期记忆、能连 MCP。但它仍然是<b>单线程的</b>——所有工作都由一个 Agent 串行完成。</p>\n    <p>原文给的例子很直观。用户说：</p>\n    <div class=\"card\"><b>「帮我研究一下人工智能在智慧旅游中的应用，检索相关论文，分析技术路线，并生成一份研究报告。」</b></div>\n    <p>单 Agent 得一步步来：检索 → 分析 → 整理数据 → 写报告。第六节把它拆给多个专业 Agent：</p>\n    <table>\n      <tr><th style=\"width:160px\">Agent</th><th>职责</th><th style=\"width:170px\">能并行吗</th></tr>\n      <tr><td><b>Research Agent</b></td><td>检索相关论文</td><td>✅ 与 Data 并行</td></tr>\n      <tr><td><b>Data Agent</b></td><td>整理和分析数据</td><td>✅ 与 Research 并行</td></tr>\n      <tr><td><b>Analysis Agent</b></td><td>分析技术路线</td><td>❌ 依赖 Research</td></tr>\n      <tr><td><b>Writing Agent</b></td><td>生成研究报告</td><td>❌ 依赖前三者</td></tr>\n      <tr><td><b>Supervisor Agent</b></td><td>分配任务、协调执行、检查结果</td><td>—</td></tr>\n    </table>\n\n    <h3>原文的 11 项能力目标 vs 实际实现</h3>\n    <table>\n      <tr><th style=\"width:170px\">目标</th><th style=\"width:90px\">状态</th><th>说明</th></tr>\n      <tr><td>Agent 定义</td><td>✅</td><td><code class=\"inline\">BaseAgent(ABC)</code> + 四个子类</td></tr>\n      <tr><td>Agent Registry</td><td>✅</td><td><code class=\"inline\">AgentRegistry</code>：注册 / 查询 / 列举</td></tr>\n      <tr><td>Task Delegation</td><td>✅</td><td><code class=\"inline\">AgentDispatcher.dispatch()</code></td></tr>\n      <tr><td>Agent Communication</td><td>✅</td><td><code class=\"inline\">AgentMessage</code> + <code class=\"inline\">MessageBus</code>（内存队列）</td></tr>\n      <tr><td>Shared State</td><td>⚠️</td><td><b>原文只列了文件名，没给实现。</b>仓库补了 <code class=\"inline\">SharedState</code></td></tr>\n      <tr><td>Parallel Execution</td><td>✅</td><td><code class=\"inline\">asyncio.gather()</code></td></tr>\n      <tr><td>Result Aggregation</td><td>⚠️</td><td><b>原文只列了文件名。</b>仓库补了 <code class=\"inline\">ResultAggregator</code></td></tr>\n      <tr><td>Failure Recovery</td><td>❌</td><td>只有「上游失败就 <code class=\"inline\">raise RuntimeError</code>」，<b>没有重试、没有降级</b></td></tr>\n      <tr><td>Agent Memory</td><td>❌</td><td>只有第五节的全局 <code class=\"inline\">MemoryManager</code>，<b>没有 per-Agent 命名空间</b></td></tr>\n      <tr><td>MCP Integration</td><td>⚠️</td><td>工具注册在<b>全局</b> registry 上，<b>没有 per-Agent 权限隔离</b></td></tr>\n      <tr><td>—</td><td>⚠️</td><td><code class=\"inline\">workflow.py</code> 原文也只列了文件名，仓库补了实现</td></tr>\n    </table>\n    <div class=\"note warn\"><b>「原文列了 11 项能力，实际给出代码的只有 6 项」</b>——这不是原文写得差，而是它明确说了「本阶段先不引入 LangGraph、CrewAI 等多智能体框架，尽量自己实现核心机制」，先把骨架跑通。<b>仓库把 4 个只列文件名的模块补上了实现</b>，见第 08、09 节。</div>\n\n    <h3>架构：五个层次</h3>\n    <pre class=\"tree\">用户任务\n   ↓\n┌─────────────────────────────────────────┐\n│ 1. Supervisor 层    协调和管理任务        │\n│    SupervisorAgent（固定工作流）          │\n│    或 Workflow（声明式依赖 → 拓扑分层）    │\n├─────────────────────────────────────────┤\n│ 2. Agent 层         专业任务的具体执行    │\n│    Research / Analysis / Data / Writing │\n├─────────────────────────────────────────┤\n│ 3. Communication 层 Agent 之间的信息传递  │\n│    AgentMessage + MessageBus            │\n├─────────────────────────────────────────┤\n│ 4. Shared State 层  共享任务数据和状态    │\n│    SharedState（asyncio.Lock 保护）       │\n├─────────────────────────────────────────┤\n│ 5. Memory 层        长期记忆与经验积累    │\n│    MemoryManager（第四节）+ RAG           │\n└─────────────────────────────────────────┘\n   ↓\nMCP 工具生态（第五节，多 Agent 共享）</pre>\n    <div class=\"note err\"><b>原文给了一条重要建议：</b>「本阶段不建议一开始就实现复杂的多 Agent 自主讨论。<b>先建立一个稳定的 Supervisor + Worker 架构，再逐步升级。</b>」所以本节的 Supervisor 是<b>固定工作流</b>，不让 LLM 动态选 Agent。</div>\n  </section>\n\n  <!-- ============ 01 ============ -->\n  <section id=\"p6-s1\">\n    <h2><span class=\"num\">01</span>项目结构升级</h2>\n    <p>在第五节基础上加 <code class=\"inline\">agents/</code> 和 <code class=\"inline\">orchestration/</code> 两个核心模块：</p>\n    <pre class=\"tree\">ai-agent-harness-v6/\n├── main.py                        # 异步入口：4 选项菜单\n├── agents/\n│   ├── base.py                    # AgentTask / AgentResult + BaseAgent(ABC)\n│   ├── supervisor.py              # SupervisorAgent：固定工作流\n│   ├── research_agent.py          # 检索（RAG 或演示数据）\n│   ├── analysis_agent.py          # 分析（LLM 或演示文本）\n│   ├── data_agent.py              # 统计\n│   └── writing_agent.py           # 汇总成报告\n├── orchestration/\n│   ├── registry.py                # AgentRegistry：注册 / 查询 / 列举\n│   ├── dispatcher.py              # 单个派发 + asyncio.gather 并行\n│   ├── communication.py           # AgentMessage + MessageBus\n│   ├── shared_state.py            # SharedState（带锁）    ← 原文只列文件名\n│   ├── aggregator.py              # ResultAggregator       ← 原文只列文件名\n│   └── workflow.py                # 拓扑分层并行            ← 原文只列文件名\n├── mcp_integration/ mcp_servers/  # 与 v5 相同，多 Agent 共享\n├── memory/ rag/ tools/            # 与 v5 相同\n├── planning/ execution/ reflection/ harness.py state.py\n│                                  # 与 v5 相同，main.py 默认不走（留着对照）\n└── requirements.txt               # 新增 pydantic</pre>\n    <div class=\"note\"><b>为什么 <code class=\"inline\">harness.py</code> / <code class=\"inline\">planning/</code> / <code class=\"inline\">reflection/</code> 还留着？</b>第五节的单 Agent 闭环原样保留，只是不再是 <code class=\"inline\">main.py</code> 的默认路径。留着是为了能<b>对照</b>「单 Agent 闭环」和「多 Agent 编排」两种思路——你会发现多 Agent 并没有让单 Agent 那套闭环变复杂，只是换了个调度层。</div>\n\n    <h3>技术选型</h3>\n    <table>\n      <tr><th style=\"width:150px\">技术</th><th>用途</th><th style=\"width:120px\">本节新增</th></tr>\n      <tr><td>Python 3.11+</td><td>开发语言</td><td>—</td></tr>\n      <tr><td><b>asyncio</b></td><td>异步并发</td><td>✅ 核心</td></tr>\n      <tr><td>OpenAI API</td><td>Agent 推理</td><td>—</td></tr>\n      <tr><td><b>Pydantic</b></td><td>消息和任务数据校验</td><td>✅ <code class=\"inline\">AgentTask</code> / <code class=\"inline\">AgentResult</code> / <code class=\"inline\">AgentMessage</code> 都是 <code class=\"inline\">BaseModel</code></td></tr>\n      <tr><td>SQLite</td><td>任务与执行记录</td><td>❌ 原文提了，代码里没有</td></tr>\n      <tr><td>MCP SDK</td><td>外部工具调用</td><td>—（第五节）</td></tr>\n      <tr><td>FAISS</td><td>向量记忆检索</td><td>—（第四节）</td></tr>\n      <tr><td>FastAPI（可选）</td><td>后续 Web API</td><td>❌ 未实现</td></tr>\n    </table>\n    <div class=\"note ok\"><b>为什么不直接用 LangGraph / CrewAI？</b>原文说得很清楚：「本阶段先不引入多智能体框架，尽量自己实现核心机制。<b>这样能真正理解 Agent 的调度、通信、状态管理和执行过程。</b>」——框架能帮你省代码，但省不掉理解。</div>\n  </section>\n\n  <!-- ============ 02 ============ -->\n  <section id=\"p6-s2\">\n    <h2><span class=\"num\">02</span>统一 Agent 基类</h2>\n    <p>不同 Agent 的专业职责不同，但应该具有<b>统一的接口</b>——这样 Supervisor 才能用同一套代码调度它们。</p>\n    <pre class=\"code\" data-code=\"base\"></pre>\n\n    <h3>三个核心类型</h3>\n    <table>\n      <tr><th style=\"width:150px\">类型</th><th>是什么</th><th style=\"width:200px\">关键字段</th></tr>\n      <tr><td><b>AgentTask</b></td><td>一个智能体需要执行的任务</td><td><code class=\"inline\">task_id</code>（uuid 自动生成）、<code class=\"inline\">description</code>、<code class=\"inline\">input_data</code>、<code class=\"inline\">context</code></td></tr>\n      <tr><td><b>AgentResult</b></td><td>执行后的结果</td><td><code class=\"inline\">task_id</code>、<code class=\"inline\">agent_name</code>、<b><code class=\"inline\">status</code></b>、<code class=\"inline\">content</code>、<code class=\"inline\">error</code>、<code class=\"inline\">created_at</code></td></tr>\n      <tr><td><b>BaseAgent</b></td><td>抽象基类，所有专业 Agent 继承它</td><td><code class=\"inline\">name</code>、<code class=\"inline\">description</code>、抽象方法 <code class=\"inline\">execute()</code></td></tr>\n    </table>\n\n    <div class=\"demo\">\n      <div class=\"demo-h\"><span class=\"pill\">动手试试</span>AgentTask → AgentResult：造一个任务、选一个 Agent，看契约长什么样</div>\n      <div class=\"btns\" id=\"p6-bgBtns\"></div>\n      <div class=\"two\" style=\"grid-template-columns:minmax(0,1fr) minmax(0,1fr)\">\n        <div class=\"pane\">\n          <h4>输入：AgentTask</h4>\n          <pre class=\"planjson\" id=\"p6-bgTask\" style=\"max-height:260px\"></pre>\n        </div>\n        <div class=\"pane\">\n          <h4>输出：AgentResult</h4>\n          <pre class=\"planjson\" id=\"p6-bgResult\" style=\"max-height:260px\"></pre>\n        </div>\n      </div>\n      <div class=\"pane\" style=\"margin-top:10px\">\n        <h4>契约要点</h4>\n        <div id=\"p6-bgNote\" style=\"font-size:13px\"></div>\n      </div>\n    </div>\n\n    <h3>为什么用 Pydantic 而不是 dataclass</h3>\n    <div class=\"card\">\n      <ul style=\"margin:0;padding-left:20px\">\n        <li><b>字段校验。</b><code class=\"inline\">AgentResult(status=\"success\")</code> 少了 <code class=\"inline\">task_id</code> 会直接报错，而不是等到下游 <code class=\"inline\">KeyError</code>。</li>\n        <li><b><code class=\"inline\">task_id</code> 自动生成。</b><code class=\"inline\">default_factory=lambda: str(uuid.uuid4())</code>，不用调用方自己造。</li>\n        <li><b><code class=\"inline\">created_at</code> 用 UTC。</b><code class=\"inline\">datetime.now(timezone.utc).isoformat()</code>，跨时区不出错。</li>\n        <li><b>多 Agent 场景下类型一致更重要。</b>四个 Agent 各写各的，返回值形状一旦不统一，Supervisor 就得写一堆 <code class=\"inline\">isinstance</code> 判断。</li>\n      </ul>\n    </div>\n    <div class=\"note warn\"><b>注意 <code class=\"inline\">input_data: dict = {}</code> 这个写法。</b>Pydantic 会对每个实例<b>深拷贝</b>默认值，所以不会踩「可变默认值共享」那个坑——换成普通 dataclass 就必须写 <code class=\"inline\">field(default_factory=dict)</code>。</div>\n    <div class=\"note\"><b><code class=\"inline\">@abstractmethod</code> 的作用：</b>忘了实现 <code class=\"inline\">execute()</code> 的子类<b>实例化时</b>就报错，而不是等到被调度才炸。这在多 Agent 系统里很值——注册时就能发现漏写的 Agent。</div>\n  </section>\n\n  <!-- ============ 03 ============ -->\n  <section id=\"p6-s3\">\n    <h2><span class=\"num\">03</span>四个专业 Agent</h2>\n    <p>原文先实现四个专业智能体。它们的共同点是：<b>都能在「没接 LLM / RAG」时退回内置演示数据</b>，这样不配 API Key 也能验证编排结构。</p>\n    <pre class=\"code\" data-code=\"research\"></pre>\n    <pre class=\"code\" data-code=\"analysis\"></pre>\n    <pre class=\"code\" data-code=\"data\"></pre>\n    <pre class=\"code\" data-code=\"writing\"></pre>\n\n    <h3>每个 Agent 的「有依赖 vs 兜底」</h3>\n    <table>\n      <tr><th style=\"width:160px\">Agent</th><th style=\"width:170px\">注入的依赖</th><th>没有依赖时</th></tr>\n      <tr><td>Research</td><td><code class=\"inline\">rag_retriever</code></td><td>返回三条写死的文献名</td></tr>\n      <tr><td>Analysis</td><td><code class=\"inline\">llm</code></td><td>返回一句示例分析文本</td></tr>\n      <tr><td>Data</td><td>无</td><td>用 <code class=\"inline\">input_data</code> 里的 <code class=\"inline\">data</code>，默认 <code class=\"inline\">[0.85, 0.89, 0.91, 0.94]</code></td></tr>\n      <tr><td>Writing</td><td><code class=\"inline\">llm</code></td><td>拼一个 <code class=\"inline\"># 标题 + 研究结果</code> 的 Markdown</td></tr>\n    </table>\n\n    <h3>原文自己标注的一个坑</h3>\n    <div class=\"note warn\"><b>关于 <code class=\"inline\">llm.generate()</code>：</b>原文在 AnalysisAgent 后面专门写了一句——「这里的 <code class=\"inline\">llm.generate()</code> 是一个<b>适配接口示意</b>，需要根据你 Phase 2 的实际 LLM 封装实现，<b>不能假定现有客户端已经提供这个方法</b>。」</div>\n    <p>事实确实如此：第二节的 <code class=\"inline\">OpenAIAgent</code> 只有 <code class=\"inline\">think()</code>，<b>没有 <code class=\"inline\">generate()</code></b>。仓库在 v6 里补了一个：</p>\n    <pre class=\"code\" data-code=\"generate\"></pre>\n    <div class=\"note err\"><b>为什么必须用 <code class=\"inline\">asyncio.to_thread</code> 包一层？</b>OpenAI 的同步 SDK 没有 async 版本。如果直接在协程里调同步 client，它会<b>阻塞整个事件循环</b>——<code class=\"inline\">asyncio.gather</code> 的并行就退化成串行，而且四个 Agent 排着队等网络，比串行还慢。<code class=\"inline\">to_thread</code> 把阻塞调用丢进线程池，事件循环继续跑别的协程。</div>\n    <div class=\"note\"><b>生产环境更好的做法：</b>直接用 <code class=\"inline\">AsyncOpenAI</code> 客户端，原生 async，不用线程池。仓库用 <code class=\"inline\">to_thread</code> 是为了<b>不改第五节的 <code class=\"inline\">OpenAIAgent</code> 构造</b>——同步 client 已经建好了，包一层就能复用。</div>\n\n    <h3>仓库补的一处健壮性</h3>\n    <div class=\"note warn\"><b>原文的 <code class=\"inline\">DataAgent</code> 遇到空 <code class=\"inline\">data</code> 会抛 <code class=\"inline\">ZeroDivisionError</code></b>（<code class=\"inline\">sum(data) / len(data)</code>），<code class=\"inline\">ResearchAgent</code> 的 RAG 抛异常会直接冒到 Supervisor。而 <b>Supervisor 只检查 <code class=\"inline\">status</code> 字段</b>——异常会让整个工作流崩掉，错误信息还指向调度层而不是真正出错的地方。</div>\n    <p>仓库给四个 Agent 都加了 <code class=\"inline\">try/except</code>，统一返回 <code class=\"inline\">AgentResult(status=\"failed\", error=...)</code>：</p>\n    <pre class=\"code\" data-code=\"guard\"></pre>\n    <div class=\"note ok\"><b>好处是错误信息能指到真正的地方。</b>「Data Agent 执行失败：data 为空，无法统计」比「工作流中断：ZeroDivisionError」有用得多——后者还得翻堆栈才知道是哪个 Agent、哪一行。</div>\n    <div class=\"note err\"><b>但这只是第一步。</b>原文目标里的「Failure Recovery（处理子 Agent 失败和重试）」<b>并没有实现</b>——现在的行为是「上游失败就整体失败」。要真做恢复，得给每个 Agent 加重试策略、降级路径（比如 Writing 失败就退回拼模板报告），以及「部分结果可用」的处理。</div>\n  </section>\n  <!-- ============ 04 ============ -->\n  <section id=\"p6-s4\">\n    <h2><span class=\"num\">04</span>Agent Registry</h2>\n    <p>现在有了四个 Agent，需要一个统一的注册中心。</p>\n    <pre class=\"code\" data-code=\"registry\"></pre>\n    <pre class=\"code\" data-code=\"registry_use\"></pre>\n    <div class=\"note ok\"><b>Agent Registry 的意义：</b>以后增加新的智能体，<b>不需要修改整个 Harness</b>，只需要 <code class=\"inline\">registry.register(NewAgent())</code>。这跟第二节的 <code class=\"inline\">ToolRegistry</code>、第五节的 MCP <code class=\"inline\">ToolRegistry</code> 是同一个思路——<b>把「有什么」变成数据，而不是写死在流程里</b>。</div>\n\n    <h3>跟工具注册中心的对照</h3>\n    <table>\n      <tr><th style=\"width:150px\">注册中心</th><th style=\"width:130px\">注册什么</th><th style=\"width:170px\">冲突时</th><th>用在哪一节</th></tr>\n      <tr><td><code class=\"inline\">tools.ToolRegistry</code></td><td>同步 Python 函数</td><td><code class=\"inline\">register()</code> 直接覆盖</td><td>第二节起</td></tr>\n      <tr><td><code class=\"inline\">mcp_integration.ToolRegistry</code></td><td>异步 MCP executor</td><td><code class=\"inline\">raise ValueError</code></td><td>第五节</td></tr>\n      <tr><td><b><code class=\"inline\">AgentRegistry</code></b></td><td>Agent 实例</td><td><code class=\"inline\">raise ValueError</code></td><td><b>本节</b></td></tr>\n    </table>\n    <div class=\"note warn\"><b>注意第二节的 <code class=\"inline\">tools.ToolRegistry.register()</code> 遇到重名是<b>静默覆盖</b>的</b>（<code class=\"inline\">self.tools[name] = {...}</code>，没检查）。这跟另外两个注册中心不一致——本地工具重名会被悄悄换掉，很难查。仓库的 <code class=\"inline\">MCPToolBridge.register_all()</code> 专门加了冲突检查，就是为了堵这个口子。</div>\n\n    <div class=\"demo\">\n      <div class=\"demo-h\"><span class=\"pill\">动手试试</span>注册中心：注册 / 查询 / 列举 / 重复注册 / 查不存在的 Agent</div>\n      <div class=\"ctrl\">\n        <button class=\"btn primary\" id=\"p6-rgAdd\">注册一个新 Agent</button>\n        <button class=\"btn\" id=\"p6-rgDup\">重复注册 ResearchAgent</button>\n        <button class=\"btn\" id=\"p6-rgGet\">查询不存在的 Agent</button>\n        <button class=\"btn\" id=\"p6-rgReset\">重置</button>\n      </div>\n      <div class=\"two\" style=\"grid-template-columns:minmax(0,1fr) minmax(0,1fr)\">\n        <div class=\"pane\">\n          <h4>registry.agents（内部字典）</h4>\n          <div id=\"p6-rgTable\"></div>\n        </div>\n        <div>\n          <div class=\"pane\" style=\"margin-bottom:10px\">\n            <h4>list_agents() 返回</h4>\n            <pre class=\"planjson\" id=\"p6-rgList\" style=\"max-height:180px\"></pre>\n          </div>\n          <div class=\"pane\">\n            <h4>操作日志</h4>\n            <div class=\"log\" id=\"p6-rgLog\"></div>\n          </div>\n        </div>\n      </div>\n      <div class=\"mini\" style=\"margin-top:8px\">说明：<code class=\"inline\">list_agents()</code> 只返回 <code class=\"inline\">name</code> 和 <code class=\"inline\">description</code>——<b>这是给 LLM 看的</b>，不是给调度器用的。要调度得用 <code class=\"inline\">get(name)</code> 拿实例。</div>\n    </div>\n  </section>\n\n  <!-- ============ 05 ============ -->\n  <section id=\"p6-s5\">\n    <h2><span class=\"num\">05</span>通信机制</h2>\n    <p>多 Agent 系统不能只依靠直接调用 Python 对象，还需要定义<b>统一的消息结构</b>。例如 Research Agent 完成论文检索后，把研究结果发送给 Analysis Agent。</p>\n    <pre class=\"code\" data-code=\"communication\"></pre>\n    <pre class=\"code\" data-code=\"message_use\"></pre>\n\n    <h3>AgentMessage 的字段</h3>\n    <table>\n      <tr><th style=\"width:150px\">字段</th><th style=\"width:130px\">默认值</th><th>作用</th></tr>\n      <tr><td><code class=\"inline\">message_id</code></td><td>uuid4 自动</td><td>消息唯一标识，排查时能定位到具体某条</td></tr>\n      <tr><td><code class=\"inline\">sender</code></td><td>必填</td><td>谁发的</td></tr>\n      <tr><td><code class=\"inline\">receiver</code></td><td>必填</td><td>发给谁。<code class=\"inline\">get_messages(receiver)</code> 按它过滤</td></tr>\n      <tr><td><code class=\"inline\">message_type</code></td><td><code class=\"inline\">\"task_result\"</code></td><td>消息种类，方便按类型分流</td></tr>\n      <tr><td><code class=\"inline\">content</code></td><td><code class=\"inline\">{}</code></td><td>载荷</td></tr>\n      <tr><td><code class=\"inline\">created_at</code></td><td>UTC 自动</td><td>时间戳</td></tr>\n    </table>\n\n    <div class=\"note warn\"><b>这个 <code class=\"inline\">MessageBus</code> 是个「只进不出」的黑板。</b><code class=\"inline\">send()</code> 只是 <code class=\"inline\">append</code> 到列表，<code class=\"inline\">get_messages()</code> 只是过滤——<b>没有投递、没有回调、没有消费确认</b>。接收方得自己主动来读。这在教学示例里够用，但它不是真正的消息队列。</div>\n    <div class=\"note err\"><b>原文也点明了边界：</b>「这里先使用内存消息队列，适合<b>单进程教学版本</b>。未来需要支持多进程或分布式 Agent 时，可以升级为 Redis Streams、RabbitMQ 等消息系统。」<b>进程退出，消息就没了</b>——没有持久化。</div>\n    <div class=\"note\"><b>仓库里 Supervisor 真的走了一遍消息总线。</b>Research 完成后 <code class=\"inline\">message_bus.send(AgentMessage(sender=\"ResearchAgent\", receiver=\"AnalysisAgent\", ...))</code>，然后 Analysis 从 <code class=\"inline\">input_data</code> 拿数据。<b>注意这里有个不一致：</b>消息发出去了，但 Analysis 实际读的是 <code class=\"inline\">task.input_data</code>，不是 <code class=\"inline\">message_bus.get_messages(\"AnalysisAgent\")</code>。所以消息总线<b>目前是「留痕」而非「投递」</b>——真要靠它通信，得让接收方从 bus 读。</div>\n\n    <div class=\"demo\">\n      <div class=\"demo-h\"><span class=\"pill\">动手试试</span>消息总线：发几条消息，看 get_messages(receiver) 怎么过滤</div>\n      <div class=\"ctrl\">\n        <select id=\"p6-mbFrom\">\n          <option value=\"ResearchAgent\">ResearchAgent</option>\n          <option value=\"AnalysisAgent\">AnalysisAgent</option>\n          <option value=\"DataAgent\">DataAgent</option>\n        </select>\n        <span class=\"mini\">→</span>\n        <select id=\"p6-mbTo\">\n          <option value=\"AnalysisAgent\">AnalysisAgent</option>\n          <option value=\"WritingAgent\">WritingAgent</option>\n          <option value=\"SupervisorAgent\">SupervisorAgent</option>\n        </select>\n        <button class=\"btn primary\" id=\"p6-mbSend\">发送</button>\n        <button class=\"btn\" id=\"p6-mbClear\">清空</button>\n      </div>\n      <div class=\"two\" style=\"grid-template-columns:minmax(0,1.2fr) minmax(0,1fr)\">\n        <div class=\"pane\">\n          <h4>message_bus.messages（全部）</h4>\n          <div id=\"p6-mbAll\"></div>\n        </div>\n        <div class=\"pane\">\n          <h4>get_messages(<span id=\"p6-mbWho\">AnalysisAgent</span>)</h4>\n          <div id=\"p6-mbFiltered\"></div>\n        </div>\n      </div>\n      <div class=\"mini\" style=\"margin-top:8px\">说明：<code class=\"inline\">message_id</code> 和 <code class=\"inline\">created_at</code> 是 Pydantic 自动生成的，这里用示意值。<b>注意「全部」和「过滤后」的数量差</b>——<code class=\"inline\">get_messages()</code> 是纯过滤，不删消息。</div>\n    </div>\n  </section>\n\n  <!-- ============ 06 ============ -->\n  <section id=\"p6-s6\">\n    <h2><span class=\"num\">06</span>并行任务调度</h2>\n    <p>这是 Multi-Agent 最重要的功能之一。原文用「分析智慧旅游人工智能的发展现状」举例，Supervisor 拆成四个任务，其中 <b>Research 和 Data 互不依赖，可以并行</b>。</p>\n    <pre class=\"code\" data-code=\"dispatcher\"></pre>\n\n    <h3><code class=\"inline\">asyncio.gather()</code> 在做什么</h3>\n    <div class=\"card\">\n      <p style=\"margin:0 0 6px\"><b>串行（不用 gather）：</b></p>\n      <pre class=\"tree\" style=\"margin:0 0 10px\">时间轴 ──────────────────────────────────→\nResearch ████████  (2s)\n                 Data ████████  (2s)\n                                      总计 4s</pre>\n      <p style=\"margin:0 0 6px\"><b>并行（用 gather）：</b></p>\n      <pre class=\"tree\" style=\"margin:0\">时间轴 ──────────────────────────────────→\nResearch ████████  (2s)\nData     ████████  (2s)\n                 总计 2s</pre>\n    </div>\n    <div class=\"note\"><b>gather 的语义是「一起等」：</b>它把多个协程<b>同时</b>提交给事件循环，全部完成后才返回结果列表。<b>顺序与提交顺序一致</b>（第 0 个结果对应第 0 个任务），不是完成顺序。</div>\n    <div class=\"note err\"><b>原文特别强调的约束：</b>「并行调度适用于<b>互相独立</b>的任务；<b>存在依赖关系的任务，必须等待上游结果完成后再启动。</b>」——把 Analysis 也塞进 gather，它会拿到空的 <code class=\"inline\">research_data</code>，因为 Research 还没跑完。</div>\n\n    <div class=\"demo\">\n      <div class=\"demo-h\"><span class=\"pill\">动手试试</span>并行调度模拟器：勾选依赖关系，看谁真的能并行、谁被上游卡住</div>\n      <div class=\"ctrl\">\n        <label class=\"mini\"><input type=\"checkbox\" id=\"p6-dpDep1\" checked> Analysis 依赖 Research</label>\n        <label class=\"mini\"><input type=\"checkbox\" id=\"p6-dpDep2\" checked> Writing 依赖前三者</label>\n        <label class=\"mini\"><input type=\"checkbox\" id=\"p6-dpFail\"> 让 Research 失败</label>\n        <button class=\"btn primary\" id=\"p6-dpRun\">执行</button>\n      </div>\n      <div class=\"two\" style=\"grid-template-columns:minmax(0,1fr) minmax(0,1fr)\">\n        <div class=\"pane\">\n          <h4>分层结果</h4>\n          <div id=\"p6-dpLayers\"></div>\n        </div>\n        <div>\n          <div class=\"pane\" style=\"margin-bottom:10px\">\n            <h4>时间轴（每格 1 单位）</h4>\n            <div id=\"p6-dpTimeline\"></div>\n          </div>\n          <div class=\"pane\">\n            <h4>结论</h4>\n            <div id=\"p6-dpNote\" style=\"font-size:13px\"></div>\n          </div>\n        </div>\n      </div>\n      <div class=\"mini\" style=\"margin-top:8px\">说明：每个 Agent 的耗时是示意值（Research 2、Data 2、Analysis 3、Writing 2）。<b>取消「Analysis 依赖 Research」看层数怎么变</b>——但这在真实系统里是错的，Analysis 会拿到空数据。</div>\n    </div>\n\n    <h3>仓库对 <code class=\"inline\">dispatch_parallel</code> 的一处修正</h3>\n    <div class=\"note warn\"><b>原文的返回类型不统一：</b>成功时返回 <code class=\"inline\">AgentResult</code>，失败时返回<b>裸 dict</b>：</div>\n    <pre class=\"code\" data-code=\"dispatch_bug\"></pre>\n    <p>两种类型混在一个列表里，下游处理要额外判断类型——<code class=\"inline\">result.status</code> 还是 <code class=\"inline\">result[\"status\"]</code>？仓库统一成 <code class=\"inline\">AgentResult</code>：</p>\n    <pre class=\"code\" data-code=\"dispatch_fix\"></pre>\n    <div class=\"note ok\"><b>好处：</b>下游可以无脑 <code class=\"inline\">result.status</code> / <code class=\"inline\">result.content</code> / <code class=\"inline\">result.error</code>，失败和成功走同一条代码路径。</div>\n  </section>\n\n  <!-- ============ 07 ============ -->\n  <section id=\"p6-s7\">\n    <h2><span class=\"num\">07</span>Supervisor 主控智能体</h2>\n    <p>Supervisor 是整个多智能体系统的调度中心。原文列了它的七项职责：</p>\n    <div class=\"card\">\n      <ol style=\"margin:0;padding-left:20px\">\n        <li>接收用户任务</li>\n        <li>分析任务需要哪些专业 Agent</li>\n        <li>拆分任务</li>\n        <li>安排并行或顺序执行</li>\n        <li>收集结果</li>\n        <li>判断任务是否完成</li>\n        <li>将结果交给 Writing Agent</li>\n      </ol>\n    </div>\n    <div class=\"note warn\"><b>但代码里<b>只做到了 1、3、4、5、7</b>。</b>第 2 项「分析需要哪些 Agent」和第 6 项「判断任务是否完成」都没有——因为固定工作流里这俩是写死的（<b>永远</b>要这四个 Agent，<b>永远</b>在 Writing 之后结束）。原文自己也说了：「建议第一版先使用固定工作流，确保流程可控。」</div>\n    <pre class=\"code\" data-code=\"supervisor\"></pre>\n\n    <h3>执行顺序：谁等谁</h3>\n    <pre class=\"tree\">用户任务\n   ↓\n┌─ asyncio.gather ────────────────┐\n│  ResearchAgent    DataAgent     │  ← 并行（互不依赖）\n│  检索资料          统计指标       │\n└─────────────────────────────────┘\n   ↓  两个都成功才继续（否则 raise）\n   ↓  message_bus.send(Research → Analysis)\nAnalysisAgent\n   分析技术路线（读 Research 的 content）\n   ↓  成功才继续\n汇总 all_results\n   ↓\nWritingAgent\n   生成报告（读 all_results）\n   ↓\n返回 AgentResult</pre>\n    <div class=\"note\"><b>三个 <code class=\"inline\">raise RuntimeError</code> 就是全部的「失败处理」。</b>原文目标是「处理子 Agent 失败和重试」，实际实现是「失败就整体失败」——没有重试、没有降级、没有「Data 挂了但 Research 和 Analysis 的结果还有用」这种部分成功。</div>\n    <div class=\"note ok\"><b>仓库补了一个前置检查：</b>原文直接 <code class=\"inline\">registry.get(\"ResearchAgent\")</code> 然后就 <code class=\"inline\">.execute()</code>——如果 Agent 没注册，会得到 <code class=\"inline\">AttributeError: 'NoneType' object has no attribute 'execute'</code>，错误信息完全指不到「你少注册了一个 Agent」。仓库改成先收集缺失名单再一次性报出来。</div>\n\n    <div class=\"demo\">\n      <div class=\"demo-h\"><span class=\"pill\">动手试试</span>单步执行 Supervisor.execute()：看每一步谁在跑、谁在等、失败时卡在哪</div>\n      <div class=\"ctrl\">\n        <label class=\"mini\">场景</label>\n        <select id=\"p6-spTask\">\n          <option value=\"ok\">A · 全部成功</option>\n          <option value=\"research_fail\">B · Research 失败（并行阶段）</option>\n          <option value=\"analysis_fail\">C · Analysis 失败（顺序阶段）</option>\n          <option value=\"missing\">D · 有 Agent 没注册</option>\n        </select>\n        <button class=\"btn\" id=\"p6-spPrev\">上一步</button>\n        <button class=\"btn primary\" id=\"p6-spNext\">下一步</button>\n        <button class=\"btn\" id=\"p6-spPlay\">自动播放</button>\n        <button class=\"btn\" id=\"p6-spReset\">重置</button>\n        <span class=\"mini\" id=\"p6-spPos\"></span>\n      </div>\n      <div class=\"two\" style=\"grid-template-columns:minmax(0,1fr) minmax(0,1fr)\">\n        <div class=\"pane\">\n          <h4>execute() 精简版（行号对应高亮）</h4>\n          <div class=\"loopcode\" id=\"p6-spCode\"></div>\n        </div>\n        <div>\n          <div class=\"pane\" style=\"margin-bottom:10px\">\n            <h4>本步说明</h4>\n            <div id=\"p6-spNote\" style=\"font-size:13px\"></div>\n          </div>\n          <div class=\"pane\" style=\"margin-bottom:10px\">\n            <h4>各 Agent 状态</h4>\n            <div id=\"p6-spAgents\"></div>\n          </div>\n          <div class=\"pane\">\n            <h4>控制台输出</h4>\n            <div class=\"log\" id=\"p6-spLog\"></div>\n          </div>\n        </div>\n      </div>\n      <div class=\"mini\" style=\"margin-top:8px\">说明：左侧是 <code class=\"inline\">execute()</code> 的精简骨架（省略 message_bus 与 shared_state 细节），行号与右侧状态一一对应；完整代码见仓库 <code class=\"inline\">ai-agent-harness-v6/agents/supervisor.py</code>。结果按原文逻辑模拟，不真的调用 OpenAI。</div>\n    </div>\n  </section>\n\n  <!-- ============ 08 ============ -->\n  <section id=\"p6-s8\">\n    <h2><span class=\"num\">08</span>共享状态与结果汇总</h2>\n    <div class=\"note warn\"><b>原文的目录里列了 <code class=\"inline\">shared_state.py</code> 和 <code class=\"inline\">aggregator.py</code>，但正文没给实现。</b>仓库把这两个补上了。</div>\n\n    <h3>SharedState：为什么需要锁</h3>\n    <p><code class=\"inline\">asyncio.gather</code> 并行跑多个 Agent 时，如果它们同时「读-改-写」同一个 key，会互相覆盖。经典的丢失更新：</p>\n    <pre class=\"code\" data-code=\"race\"></pre>\n    <pre class=\"code\" data-code=\"sharedstate\"></pre>\n    <div class=\"note ok\"><b><code class=\"inline\">update(key, func)</code> 是原子的：</b>读旧值、算新值、写回全在同一个 <code class=\"inline\">async with self._lock</code> 里，中间不会被打断。这是 <code class=\"inline\">asyncio.Lock</code> 的标准用法——注意 <b>asyncio 的锁是协程级的，不需要跨线程</b>，但仍然要 <code class=\"inline\">await</code>。</div>\n    <div class=\"note\"><b><code class=\"inline\">wait_for(key)</code> 的用途：</b>让下游 Agent 等某个上游结果就绪。比「传 <code class=\"inline\">dependencies</code>」更灵活——适合「谁先跑完谁先通知」的场景，Supervisor 可以 <code class=\"inline\">await shared_state.wait_for(\"research_done\")</code>。</div>\n    <div class=\"note warn\"><b>但本节的 Supervisor <b>并没有用</b> <code class=\"inline\">SharedState</code> 做调度。</b>它用的是 <code class=\"inline\">asyncio.gather</code> + 显式 <code class=\"inline\">await</code>，共享状态只是把结果存一份备查（<code class=\"inline\">await shared_state.set(\"agent_results\", ...)</code>）。<b>这是对的</b>——固定工作流里依赖关系是已知的，用 <code class=\"inline\">gather</code> 更直接；<code class=\"inline\">SharedState</code> 是给「动态依赖」留的扩展点。</div>\n\n    <h3>ResultAggregator：别把失败悄悄丢掉</h3>\n    <pre class=\"code\" data-code=\"aggregator\"></pre>\n    <table>\n      <tr><th style=\"width:200px\">方法</th><th>返回</th></tr>\n      <tr><td><code class=\"inline\">collect(results)</code></td><td><code class=\"inline\">{agent_name: content}</code>，<b>只含成功的</b></td></tr>\n      <tr><td><code class=\"inline\">failures(results)</code></td><td><code class=\"inline\">[{agent, error}]</code>，<b>失败的单独列出</b></td></tr>\n      <tr><td><code class=\"inline\">all_succeeded(results)</code></td><td>布尔值，给「要不要继续」用</td></tr>\n      <tr><td><code class=\"inline\">summary(results)</code></td><td><code class=\"inline\">\"3/4 个 Agent 成功\"</code>，给日志用</td></tr>\n    </table>\n    <div class=\"note err\"><b>为什么要单独做 <code class=\"inline\">failures()</code>？</b>原文的 Supervisor 里那段手工汇总：</div>\n    <pre class=\"code\" data-code=\"agg_orig\"></pre>\n    <p>它<b>只汇总成功结果</b>——因为能走到这一步说明三个都成功了（前面 raise 掉了）。但一旦你加上「部分成功也继续」的恢复逻辑，失败信息就会被静默丢掉，下游 Writing Agent 拿到一份缺胳膊少腿的 <code class=\"inline\">all_results</code>，还以为那就是全部。</p>\n\n    <div class=\"demo\">\n      <div class=\"demo-h\"><span class=\"pill\">动手试试</span>汇总器：造一批混合成功/失败的结果，看 collect 和 failures 各拿到什么</div>\n      <div class=\"btns\" id=\"p6-agBtns\"></div>\n      <div class=\"two\" style=\"grid-template-columns:minmax(0,1fr) minmax(0,1fr)\">\n        <div class=\"pane\">\n          <h4>输入：AgentResult 列表</h4>\n          <div id=\"p6-agIn\"></div>\n        </div>\n        <div>\n          <div class=\"pane\" style=\"margin-bottom:10px\">\n            <h4>collect() → 只含成功</h4>\n            <pre class=\"planjson\" id=\"p6-agCollect\" style=\"max-height:150px\"></pre>\n          </div>\n          <div class=\"pane\" style=\"margin-bottom:10px\">\n            <h4>failures() → 失败单列</h4>\n            <pre class=\"planjson\" id=\"p6-agFail\" style=\"max-height:150px\"></pre>\n          </div>\n          <div class=\"pane\">\n            <h4>判断</h4>\n            <div class=\"kv\" id=\"p6-agJudge\"></div>\n          </div>\n        </div>\n      </div>\n      <div class=\"pane\" style=\"margin-top:10px\">\n        <h4>说明</h4>\n        <div id=\"p6-agNote\" style=\"font-size:13px\"></div>\n      </div>\n    </div>\n  </section>\n  <!-- ============ 09 ============ -->\n  <section id=\"p6-s9\">\n    <h2><span class=\"num\">09</span>Workflow：声明式依赖</h2>\n    <div class=\"note warn\"><b>原文目录里列了 <code class=\"inline\">workflow.py</code>（「控制多 Agent 执行流程」），正文没给实现。</b>仓库补了一个，跟 <code class=\"inline\">SupervisorAgent</code> 并存——正好用来对比两种编排方式。</div>\n\n    <h3>两种编排方式</h3>\n    <table>\n      <tr><th style=\"width:170px\">维度</th><th>SupervisorAgent（固定工作流）</th><th>Workflow（声明式依赖）</th></tr>\n      <tr><td>依赖怎么表达</td><td><b>写死在代码顺序里</b>：先 gather 两个，再 await 第三个</td><td><b>写成数据</b>：<code class=\"inline\">dependencies=[\"research\"]</code></td></tr>\n      <tr><td>并行怎么决定</td><td>手工 <code class=\"inline\">asyncio.gather(...)</code></td><td>自动拓扑分层，每层并行</td></tr>\n      <tr><td>加一个 Agent</td><td>要改 <code class=\"inline\">execute()</code> 的代码结构</td><td>只加一个 <code class=\"inline\">add_step()</code></td></tr>\n      <tr><td>循环依赖</td><td>写错就死锁，<b>没有检查</b></td><td><code class=\"inline\">_layers()</code> 直接抛 <code class=\"inline\">ValueError</code> 并指出是哪些 step</td></tr>\n      <tr><td>可读性</td><td>流程一眼看清，<b>适合教学和固定场景</b></td><td>依赖关系要读 <code class=\"inline\">add_step</code> 列表</td></tr>\n      <tr><td>动态性</td><td>要动态选 Agent 就得重写</td><td>改 <code class=\"inline\">steps</code> 列表即可，<b>更接近「让 LLM 决定」的终态</b></td></tr>\n    </table>\n\n    <pre class=\"code\" data-code=\"workflow\"></pre>\n    <pre class=\"code\" data-code=\"workflow_use\"></pre>\n\n    <h3>拓扑分层怎么工作</h3>\n    <div class=\"card\">\n      <p style=\"margin:0 0 6px\"><b>输入的依赖关系：</b></p>\n      <pre class=\"tree\" style=\"margin:0 0 10px\">research  →  无依赖\ndata      →  无依赖\nanalysis  →  依赖 research\nwriting   →  依赖 research, analysis, data</pre>\n      <p style=\"margin:0 0 6px\"><b>算法：反复找出「依赖已全部满足」的 step，凑成一层，删掉，再来一遍。</b></p>\n      <pre class=\"tree\" style=\"margin:0\">第 1 轮：ready = [research, data]        → 第 1 层（并行 2 个）\n        删掉它们，剩余依赖差集更新\n\n第 2 轮：ready = [analysis]               → 第 2 层（1 个）\n        删掉它\n\n第 3 轮：ready = [writing]                → 第 3 层（1 个）\n\n结束：共 3 层，耗时 = 2 + 3 + 2 = 7</pre>\n    </div>\n    <div class=\"note ok\"><b>这个算法和第三节 <code class=\"inline\">build_plan()</code> 里检查循环依赖的拓扑排序是同一个。</b>区别是：第三节用它来<b>校验</b>计划（发现环就报错），这里用它来<b>排执行顺序</b>（顺带也能发现环）。</div>\n    <div class=\"note warn\"><b><code class=\"inline\">input_data</code> 支持传 callable。</b>因为上游结果在运行时才知道，所以第 2、3 层的 <code class=\"inline\">input_data</code> 得是个函数——<code class=\"inline\">lambda results: {\"research_data\": results[\"research\"].content}</code>。<code class=\"inline\">run()</code> 里会判断 <code class=\"inline\">callable(data)</code> 再决定是否调用。</div>\n\n    <div class=\"demo\">\n      <div class=\"demo-h\"><span class=\"pill\">动手试试</span>拓扑分层：改依赖关系，看分出几层、并行度怎么变</div>\n      <div class=\"ctrl\">\n        <label class=\"mini\"><input type=\"checkbox\" id=\"p6-wfD1\" checked> analysis 依赖 research</label>\n        <label class=\"mini\"><input type=\"checkbox\" id=\"p6-wfD2\" checked> writing 依赖 research</label>\n        <label class=\"mini\"><input type=\"checkbox\" id=\"p6-wfD3\" checked> writing 依赖 analysis</label>\n        <label class=\"mini\"><input type=\"checkbox\" id=\"p6-wfD4\" checked> writing 依赖 data</label>\n        <button class=\"btn\" id=\"p6-wfCycle\">制造循环依赖</button>\n        <button class=\"btn\" id=\"p6-wfReset\">重置</button>\n      </div>\n      <div class=\"two\" style=\"grid-template-columns:minmax(0,1fr) minmax(0,1fr)\">\n        <div class=\"pane\">\n          <h4>分层结果</h4>\n          <div id=\"p6-wfLayers\"></div>\n        </div>\n        <div>\n          <div class=\"pane\" style=\"margin-bottom:10px\">\n            <h4>依赖关系</h4>\n            <div id=\"p6-wfDeps\"></div>\n          </div>\n          <div class=\"pane\">\n            <h4>结论</h4>\n            <div id=\"p6-wfNote\" style=\"font-size:13px\"></div>\n          </div>\n        </div>\n      </div>\n      <div class=\"mini\" style=\"margin-top:8px\">说明：耗时按示意值算（research 2、data 2、analysis 3、writing 2），<b>每层取该层最慢的那个</b>——这就是并行的收益上限。<b>取消所有 writing 依赖试试</b>，它会跳到第 1 层跟 research、data 一起并行；<b>再取消 analysis 依赖</b>，四个任务会全部挤进第 1 层（这时就没有任何顺序约束了）。</div>\n    </div>\n  </section>\n\n  <!-- ============ 10 ============ -->\n  <section id=\"p6-s10\">\n    <h2><span class=\"num\">10</span>接入 Memory 与 MCP</h2>\n    <p>原文明确说：前面已经完成的长期记忆和 MCP 工具生态，<b>这两个模块不应该在 Phase 6 中被重新实现</b>。建议的分工：</p>\n    <table>\n      <tr><th style=\"width:180px\">模块</th><th>在 Multi-Agent 中的职责</th><th style=\"width:130px\">仓库状态</th></tr>\n      <tr><td>Memory Manager</td><td>保存共享记忆、用户偏好和项目经验</td><td>✅ 第四节</td></tr>\n      <tr><td><b>Agent Memory</b></td><td>保存<b>特定 Agent</b> 的专业经验</td><td>❌ 未实现</td></tr>\n      <tr><td>RAG Retriever</td><td>为不同 Agent 提供知识检索</td><td>✅ 注入给 ResearchAgent</td></tr>\n      <tr><td>MCP Client</td><td>连接外部工具服务器</td><td>✅ 第五节</td></tr>\n      <tr><td>Tool Registry</td><td>管理各类工具</td><td>✅ 全局</td></tr>\n      <tr><td>Agent Registry</td><td>管理各类 Agent</td><td>✅ 本节</td></tr>\n    </table>\n\n    <h3>原文举的分工例子</h3>\n    <div class=\"card\">\n      <ul style=\"margin:0;padding-left:20px\">\n        <li>Research Agent 可以使用<b>论文搜索 MCP</b></li>\n        <li>Data Agent 可以使用 <b>CSV 分析 MCP</b></li>\n        <li>Writing Agent 可以使用<b>文件生成 MCP</b></li>\n        <li>Supervisor 可以调用 Memory Manager 获取历史任务经验</li>\n      </ul>\n    </div>\n    <div class=\"note err\"><b>但仓库里 MCP 工具注册在<b>全局</b> <code class=\"inline\">registry</code> 上，<b>没有做 per-Agent 隔离</b>。</b>也就是说四个 Agent 都能调全部工具——Research 也能调「文件生成」。<b>这是生产化前必须补的一环。</b></div>\n    <div class=\"note warn\"><b>原文给的设计原则：</b>「推荐的权限设计是：<b>每个 Agent 只获得完成职责所必需的工具权限</b>，而不是所有 Agent 都能调用所有工具。」——最小权限原则，跟第五节的 <code class=\"inline\">MCP_TOOL_ALLOWLIST</code> 是同一个思路，只是粒度从「全局白名单」细化成「per-Agent 白名单」。</div>\n\n    <h3>要实现 per-Agent 权限，最小改法</h3>\n    <pre class=\"code\" data-code=\"peragent\"></pre>\n    <div class=\"note\"><b>关键是 <code class=\"inline\">registry.list_tools()</code> 要能按名字过滤。</b>这样 <code class=\"inline\">BaseAgent</code> 拿到的就是自己那一份 schema，LLM 也只看到自己该用的工具——<b>不在名单里的工具，模型根本不会去尝试调用</b>（第五节讲过这个好处）。</div>\n\n    <h3>Agent 级记忆要怎么做</h3>\n    <div class=\"card\">\n      <p style=\"margin:0 0 6px\">第四节的 <code class=\"inline\">MemoryStore</code> 已经有 <code class=\"inline\">source</code> 字段，天然能扩展：</p>\n      <ul style=\"margin:0;padding-left:20px\">\n        <li><b>共享记忆：</b><code class=\"inline\">source=\"agent\"</code>（现状）</li>\n        <li><b>Agent 专属：</b><code class=\"inline\">source=\"agent:ResearchAgent\"</code>，检索时按前缀过滤</li>\n        <li><b>Supervisor 经验：</b><code class=\"inline\">source=\"agent:SupervisorAgent\"</code>，存「哪类任务该派给谁」</li>\n      </ul>\n      <p style=\"margin:6px 0 0\" class=\"mini\">注意第四节的已知限制：<code class=\"inline\">recall()</code> 是<b>先取 top_k 再过滤</b>——如果前 k 条都是别的 Agent 的记忆，这个 Agent 会一条都拿不到。要精确按 source 检索得用 FAISS 的 <code class=\"inline\">IDSelector</code> 或拆索引。</p>\n    </div>\n  </section>\n\n  <!-- ============ 11 ============ -->\n  <section id=\"p6-s11\">\n    <h2><span class=\"num\">11</span>main.py：完整运行</h2>\n    <pre class=\"code\" data-code=\"main\"></pre>\n    <table>\n      <tr><th style=\"width:70px\">选项</th><th style=\"width:220px\">功能</th><th>背后做什么</th></tr>\n      <tr><td>1</td><td>Supervisor 固定工作流</td><td><code class=\"inline\">await supervisor.execute(user_task)</code>——gather 两个 → await Analysis → 汇总 → Writing</td></tr>\n      <tr><td>2</td><td><b>Workflow 声明式依赖</b></td><td><code class=\"inline\">await wf.run()</code>——自动拓扑分层、逐层并行。<b>仓库新增，用来对比</b></td></tr>\n      <tr><td>3</td><td>查看已注册 Agent</td><td><code class=\"inline\">agent_registry.list_agents()</code></td></tr>\n      <tr><td>4</td><td>退出</td><td>关 SQLite、关 MCP 会话</td></tr>\n    </table>\n    <div class=\"note ok\"><b>不配 API Key 也能跑。</b><code class=\"inline\">main.py</code> 里 <code class=\"inline\">OpenAIAgent()</code> / <code class=\"inline\">MemoryManager()</code> 构造失败时只是打印提示并把 <code class=\"inline\">llm=None</code> / <code class=\"inline\">rag=None</code> 传给各 Agent——它们会退回内置演示数据。<b>这正是原文的意图：</b>「它用于验证多 Agent 的任务编排结构，不应将演示结果当作真实研究结论。」</div>\n    <div class=\"note warn\"><b>原文最后这句提醒值得单独拎出来：</b>「当前示例中 Research、Data 使用演示数据，Analysis 和 Writing 在没有连接 LLM 时也会生成示例内容。<b>它用于验证多 Agent 的任务编排结构，不应将演示结果当作真实研究结论。</b>」——别把「# 智慧旅游人工智能研究报告」当成真研究。</div>\n\n    <h3>预期输出</h3>\n    <pre class=\"code\" data-code=\"expected\"></pre>\n  </section>\n\n  <!-- ============ 12 ============ -->\n  <section id=\"p6-s12\">\n    <h2><span class=\"num\">12</span>局限与注意事项</h2>\n\n    <h3>仓库补上、原文没实现的部分</h3>\n    <table>\n      <tr><th style=\"width:190px\">模块</th><th>原文状态</th><th>仓库补了什么</th></tr>\n      <tr><td><code class=\"inline\">shared_state.py</code></td><td>只列文件名</td><td>带 <code class=\"inline\">asyncio.Lock</code> 的字典 + 原子 <code class=\"inline\">update()</code> + <code class=\"inline\">wait_for()</code></td></tr>\n      <tr><td><code class=\"inline\">aggregator.py</code></td><td>只列文件名</td><td><code class=\"inline\">collect()</code> / <code class=\"inline\">failures()</code> / <code class=\"inline\">all_succeeded()</code> / <code class=\"inline\">summary()</code>，<b>失败信息不再被丢掉</b></td></tr>\n      <tr><td><code class=\"inline\">workflow.py</code></td><td>只列文件名</td><td>拓扑分层 + 逐层并行 + 循环依赖检测</td></tr>\n      <tr><td><code class=\"inline\">llm.generate()</code></td><td>标注「适配接口示意」</td><td>真的实现了，用 <code class=\"inline\">asyncio.to_thread</code> 包同步 client</td></tr>\n      <tr><td>Agent 异常兜底</td><td>无</td><td>四个 Agent 都返回 <code class=\"inline\">AgentResult(status=\"failed\")</code> 而不是抛异常</td></tr>\n      <tr><td>Supervisor 前置检查</td><td>无</td><td>收集缺失 Agent 名单，一次性报清楚</td></tr>\n    </table>\n\n    <h3>原文列了但没实现的</h3>\n    <table>\n      <tr><th style=\"width:190px\">目标</th><th>缺什么</th></tr>\n      <tr><td>Failure Recovery</td><td>只有「失败就 raise」。<b>没有重试、没有降级、没有部分结果可用</b></td></tr>\n      <tr><td>Agent Memory</td><td>没有 per-Agent 命名空间，只有全局 <code class=\"inline\">MemoryManager</code></td></tr>\n      <tr><td>MCP per-Agent 权限</td><td>工具注册在全局 registry，<b>四个 Agent 都能调全部工具</b></td></tr>\n      <tr><td>SQLite 任务与执行记录</td><td>技术选型里写了，代码里没有——<b>出问题后无法回溯</b></td></tr>\n      <tr><td>动态 Agent 选择</td><td>Supervisor 是固定工作流，任务换成「翻译这段话」它照样跑四个 Agent</td></tr>\n      <tr><td>FastAPI Web API</td><td>标注可选，未实现</td></tr>\n    </table>\n\n    <h3>容易踩的坑</h3>\n    <table>\n      <tr><th style=\"width:230px\">坑</th><th>症状 / 后果</th></tr>\n      <tr><td>在协程里直接调同步 OpenAI client</td><td>阻塞事件循环，<b><code class=\"inline\">gather</code> 的并行退化成串行</b>，比串行还慢</td></tr>\n      <tr><td>把有依赖的任务塞进同一个 <code class=\"inline\">gather</code></td><td>下游拿到空的 <code class=\"inline\">input_data</code>，因为上游还没跑完</td></tr>\n      <tr><td>以为 <code class=\"inline\">gather</code> 返回顺序是完成顺序</td><td>是<b>提交顺序</b>——第 0 个结果对应第 0 个任务，跟谁先跑完无关</td></tr>\n      <tr><td>Agent 抛异常而不是返回 failed</td><td>Supervisor 只查 <code class=\"inline\">status</code>，异常会让整个工作流崩，错误指向调度层</td></tr>\n      <tr><td><code class=\"inline\">dispatch_parallel</code> 返回类型不统一</td><td>成功是 <code class=\"inline\">AgentResult</code>、失败是裸 dict，下游要写一堆类型判断</td></tr>\n      <tr><td>并行「读-改-写」共享状态不加锁</td><td>丢失更新：两个 Agent 都读到 0，都写 1，最终是 1 而不是 2</td></tr>\n      <tr><td>把 <code class=\"inline\">MessageBus</code> 当真队列用</td><td>它只是 append + 过滤，<b>没有投递、没有消费确认、没有持久化</b></td></tr>\n      <tr><td>只看 <code class=\"inline\">collect()</code> 不看 <code class=\"inline\">failures()</code></td><td>失败被静默丢掉，下游以为那就是全部结果</td></tr>\n      <tr><td>把演示输出当研究结论</td><td>Research 返回三条写死的文献名，Data 的数字是硬编码的</td></tr>\n    </table>\n\n    <h3>生产化前必须补的</h3>\n    <div class=\"note warn\">\n      <b>① 失败恢复。</b>每个 Agent 加重试策略（区分「可重试」和「不可重试」）、降级路径（Writing 失败退回模板报告）、部分结果可用（Data 挂了不影响 Research + Analysis）。<br>\n      <b>② per-Agent 权限。</b>按职责给最小工具集，别让 Research 能调文件删除。<br>\n      <b>③ 持久化与审计。</b>任务、执行记录、消息落 SQLite，出问题能回溯「谁在什么时候调了什么、传了什么参数」。<br>\n      <b>④ 真正的消息队列。</b>多进程/分布式场景换 Redis Streams 或 RabbitMQ，<code class=\"inline\">MessageBus</code> 只是单进程教学版。<br>\n      <b>⑤ 动态编排。</b>让 LLM 决定「这个任务需要哪些 Agent、怎么拆、谁依赖谁」，把 <code class=\"inline\">Workflow.steps</code> 交给模型生成——这正是原文说的「后续再让 LLM 动态决定 Agent 的选择和任务分配」。\n    </div>\n    <div class=\"note\"><b>六节下来的整体轨迹：</b>工具注册（第一节）→ 接真 LLM（第二节）→ 规划与反思（第三节）→ 长期记忆（第四节）→ MCP 工具生态（第五节）→ 多智能体协作（第六节）。每一步都是<b>在上一节的基础上加一层，不推翻</b>——这就是「Harness」这个名字的含义：马具，一层层套在模型外面，让它能干活。</div>\n  </section>\n\n  <!-- ============ 13 ============ -->\n  <section id=\"p6-s13\">\n    <h2><span class=\"num\">13</span>自测 6 题</h2>\n    <div class=\"score\" id=\"p6-qzScore\"></div>\n    <div id=\"p6-qzList\"></div>\n  </section>",
    init: function(rootEl, document, onQuizUpdate, savedQuiz) {
/* ================= 代码片段（原文，缩进已规范化） ================= */
const CODES = {
  base: String.raw`from abc import ABC, abstractmethod
from typing import Any
from pydantic import BaseModel, Field
from datetime import datetime, timezone
import uuid


class AgentTask(BaseModel):
    task_id: str = Field(
        default_factory=lambda: str(uuid.uuid4())
    )
    description: str
    input_data: dict = {}
    context: dict = {}


class AgentResult(BaseModel):
    task_id: str
    agent_name: str
    status: str
    content: Any = None
    error: str | None = None
    created_at: str = Field(
        default_factory=lambda:
        datetime.now(timezone.utc).isoformat()
    )


class BaseAgent(ABC):

    def __init__(
        self,
        name: str,
        description: str
    ):
        self.name = name
        self.description = description

    @abstractmethod
    async def execute(
        self,
        task: AgentTask
    ) -> AgentResult:
        pass`,

  research: String.raw`from agents.base import (
    BaseAgent,
    AgentTask,
    AgentResult
)


class ResearchAgent(BaseAgent):

    def __init__(self, rag_retriever=None):
        super().__init__(
            name="ResearchAgent",
            description="负责论文检索和资料收集"
        )
        self.rag_retriever = rag_retriever

    async def execute(
        self,
        task: AgentTask
    ) -> AgentResult:

        keyword = task.input_data.get(
            "keyword",
            task.description
        )

        if self.rag_retriever:
            results = self.rag_retriever.retrieve(
                keyword,
                top_k=5
            )
        else:
            results = [
                "智慧旅游中的人工智能应用",
                "旅游推荐系统与深度学习",
                "基于知识图谱的景点推荐"
            ]

        return AgentResult(
            task_id=task.task_id,
            agent_name=self.name,
            status="success",
            content=results
        )`,

  analysis: String.raw`class AnalysisAgent(BaseAgent):

    def __init__(self, llm=None):
        super().__init__(
            name="AnalysisAgent",
            description="负责技术分析和方案研究"
        )
        self.llm = llm

    async def execute(
        self,
        task: AgentTask
    ) -> AgentResult:

        research_data = task.input_data.get(
            "research_data",
            []
        )

        if self.llm:
            analysis = await self.llm.generate(
                f"""
                请分析以下研究资料：

                {research_data}

                重点分析：
                1. 核心技术
                2. 算法模型
                3. 技术路线
                4. 存在的问题
                """
            )
        else:
            analysis = (
                "示例分析：可以从知识图谱、"
                "推荐算法和多模态模型三个方向展开。"
            )

        return AgentResult(
            task_id=task.task_id,
            agent_name=self.name,
            status="success",
            content=analysis
        )`,

  data: String.raw`class DataAgent(BaseAgent):

    def __init__(self):
        super().__init__(
            name="DataAgent",
            description="负责数据处理和统计分析"
        )

    async def execute(
        self,
        task: AgentTask
    ) -> AgentResult:

        data = task.input_data.get(
            "data",
            [0.85, 0.89, 0.91, 0.94]
        )

        average = sum(data) / len(data)

        result = {
            "count": len(data),
            "average": average,
            "maximum": max(data),
            "minimum": min(data)
        }

        return AgentResult(
            task_id=task.task_id,
            agent_name=self.name,
            status="success",
            content=result
        )`,

  writing: String.raw`class WritingAgent(BaseAgent):

    def __init__(self, llm=None):
        super().__init__(
            name="WritingAgent",
            description="负责生成综合研究报告"
        )
        self.llm = llm

    async def execute(
        self,
        task: AgentTask
    ) -> AgentResult:

        results = task.input_data.get(
            "agent_results",
            {}
        )

        if self.llm:
            report = await self.llm.generate(
                f"""
                请根据以下研究结果生成报告：

                {results}

                报告需要包含：
                1. 研究背景
                2. 相关研究
                3. 技术分析
                4. 数据分析
                5. 总结与展望
                """
            )
        else:
            report = (
                "# 智慧旅游人工智能研究报告\n\n"
                f"研究结果：\n{results}"
            )

        return AgentResult(
            task_id=task.task_id,
            agent_name=self.name,
            status="success",
            content=report
        )`,

  generate: String.raw`# llm/openai_agent.py（v6 新增）
async def generate(self, prompt, instructions=None):
    """给第六节的专业 Agent 用的异步文本生成接口。"""
    import asyncio

    def _call():
        return self.client.responses.create(
            model=self.model,
            instructions=instructions or (
                "你是一个专业 AI Agent。"
                "必须根据提供的资料回答，不得编造事实。"
            ),
            input=prompt
        )

    # 同步 client 会阻塞事件循环，包进线程池
    response = await asyncio.to_thread(_call)

    return response.output_text`,

  guard: String.raw`# 仓库版 DataAgent：空列表不再抛 ZeroDivisionError
async def execute(self, task: AgentTask) -> AgentResult:

    data = task.input_data.get("data", [0.85, 0.89, 0.91, 0.94])

    if not data:
        return AgentResult(
            task_id=task.task_id,
            agent_name=self.name,
            status="failed",
            error="data 为空，无法统计"
        )

    try:
        average = sum(data) / len(data)
        result = {
            "count": len(data),
            "average": average,
            "maximum": max(data),
            "minimum": min(data)
        }
    except Exception as e:
        return AgentResult(
            task_id=task.task_id,
            agent_name=self.name,
            status="failed",
            error=f"统计失败：{e}"
        )

    return AgentResult(
        task_id=task.task_id,
        agent_name=self.name,
        status="success",
        content=result
    )`,

  registry: String.raw`class AgentRegistry:

    def __init__(self):
        self.agents = {}

    def register(self, agent):

        if agent.name in self.agents:
            raise ValueError(
                f"Agent 已存在：{agent.name}"
            )

        self.agents[agent.name] = agent

    def get(self, name):

        return self.agents.get(name)

    def list_agents(self):

        return [
            {
                "name": agent.name,
                "description": agent.description
            }
            for agent in self.agents.values()
        ]`,

  registry_use: String.raw`from orchestration.registry import AgentRegistry

from agents.research_agent import ResearchAgent
from agents.analysis_agent import AnalysisAgent
from agents.data_agent import DataAgent
from agents.writing_agent import WritingAgent


registry = AgentRegistry()

registry.register(ResearchAgent())
registry.register(AnalysisAgent())
registry.register(DataAgent())
registry.register(WritingAgent())

print(registry.list_agents())`,

  communication: String.raw`from pydantic import BaseModel, Field
from datetime import datetime, timezone
import uuid


class AgentMessage(BaseModel):

    message_id: str = Field(
        default_factory=lambda: str(uuid.uuid4())
    )

    sender: str
    receiver: str

    message_type: str = "task_result"

    content: dict = {}

    created_at: str = Field(
        default_factory=lambda:
        datetime.now(timezone.utc).isoformat()
    )


class MessageBus:

    def __init__(self):
        self.messages = []

    async def send(self, message: AgentMessage):

        self.messages.append(message)

    def get_messages(self, receiver):

        return [
            message
            for message in self.messages
            if message.receiver == receiver
        ]`,

  message_use: String.raw`message = AgentMessage(
    sender="ResearchAgent",
    receiver="AnalysisAgent",
    message_type="task_result",
    content={
        "papers": [
            "论文A",
            "论文B",
            "论文C"
        ]
    }
)

await message_bus.send(message)`,

  dispatcher: String.raw`import asyncio

from agents.base import AgentTask


class AgentDispatcher:

    def __init__(self, registry):
        self.registry = registry

    async def dispatch(
        self,
        agent_name,
        task
    ):

        agent = self.registry.get(agent_name)

        if agent is None:
            raise ValueError(
                f"找不到 Agent：{agent_name}"
            )

        return await agent.execute(task)

    async def dispatch_parallel(self, tasks):

        async def run_one(item):

            agent_name, task = item

            try:
                result = await self.dispatch(
                    agent_name,
                    task
                )
                return result

            except Exception as exc:
                return {
                    "agent_name": agent_name,
                    "status": "failed",
                    "error": str(exc)
                }

        results = await asyncio.gather(
            *[
                run_one(item)
                for item in tasks
            ]
        )

        return results`,

  dispatch_bug: String.raw`# 原文：成功返回 AgentResult，失败返回裸 dict
try:
    result = await self.dispatch(agent_name, task)
    return result                      # AgentResult

except Exception as exc:
    return {                           # dict ← 类型不一致
        "agent_name": agent_name,
        "status": "failed",
        "error": str(exc)
    }

# 下游就得判断：
#   result.status    还是    result["status"] ?`,

  dispatch_fix: String.raw`# 仓库：统一返回 AgentResult
async def run_one(item):

    agent_name, task = item

    try:
        return await self.dispatch(agent_name, task)

    except Exception as exc:
        return AgentResult(
            task_id=task.task_id,
            agent_name=agent_name,
            status="failed",
            error=str(exc)
        )

# 下游无脑用 result.status / .content / .error`,

  supervisor: String.raw`class SupervisorAgent:

    def __init__(self, registry):
        self.registry = registry

    async def execute(self, user_task):

        # 1. 获取 Agent
        research = self.registry.get("ResearchAgent")
        analysis = self.registry.get("AnalysisAgent")
        data_agent = self.registry.get("DataAgent")
        writing = self.registry.get("WritingAgent")

        # 2. Research 和 Data 并行执行
        research_task = AgentTask(
            description="检索智慧旅游相关研究资料",
            input_data={"keyword": user_task}
        )

        data_task = AgentTask(
            description="分析研究指标数据",
            input_data={"data": [0.85, 0.89, 0.91, 0.94]}
        )

        research_result, data_result = (
            await asyncio.gather(
                research.execute(research_task),
                data_agent.execute(data_task)
            )
        )

        # 3. 检查上游执行结果
        if research_result.status != "success":
            raise RuntimeError("Research Agent 执行失败")

        if data_result.status != "success":
            raise RuntimeError("Data Agent 执行失败")

        # 4. Analysis 依赖 Research 结果
        analysis_task = AgentTask(
            description="分析智慧旅游技术路线",
            input_data={"research_data": research_result.content}
        )

        analysis_result = await analysis.execute(analysis_task)

        if analysis_result.status != "success":
            raise RuntimeError("Analysis Agent 执行失败")

        # 5. 汇总结果
        all_results = {
            "research": research_result.content,
            "analysis": analysis_result.content,
            "data": data_result.content
        }

        # 6. Writing Agent 生成报告
        writing_task = AgentTask(
            description="生成综合研究报告",
            input_data={"agent_results": all_results}
        )

        final_result = await writing.execute(writing_task)

        return final_result`,

  race: String.raw`# 两个 Agent 并行「读-改-写」同一个计数器
# Agent A                    Agent B
count = await state.get("n")  # 读到 0
                             count = await state.get("n")  # 也读到 0
await state.set("n", count+1) # 写 1
                             await state.set("n", count+1) # 也写 1
# 结果：n = 1，但期望是 2 —— 丢失更新`,

  sharedstate: String.raw`class SharedState:
    """多个 Agent 共享的任务状态。"""

    def __init__(self):
        self._data = {}
        self._lock = asyncio.Lock()
        self._events = {}

    async def set(self, key, value):
        async with self._lock:
            self._data[key] = value

            event = self._events.get(key)
            if event:
                event.set()

    async def get(self, key, default=None):
        async with self._lock:
            return self._data.get(key, default)

    async def update(self, key, func, default=None):
        """原子读-改-写：func 收到旧值，返回新值。"""
        async with self._lock:
            old = self._data.get(key, default)
            self._data[key] = func(old)
            return self._data[key]

    async def wait_for(self, key, timeout=None):
        """等某个 key 被 set 过一次。"""
        async with self._lock:
            if key in self._data:
                return self._data[key]

            event = self._events.setdefault(key, asyncio.Event())

        if timeout is None:
            await event.wait()
        else:
            await asyncio.wait_for(event.wait(), timeout)

        return await self.get(key)

    def snapshot(self):
        return dict(self._data)`,

  aggregator: String.raw`class ResultAggregator:
    """把多个 AgentResult 汇总成一份给下游用的结果。"""

    @staticmethod
    def collect(results):
        """results: AgentResult 列表 → {"<agent_name>": content}"""
        return {
            result.agent_name: result.content
            for result in results
            if result.status == "success"
        }

    @staticmethod
    def failures(results):
        return [
            {
                "agent": result.agent_name,
                "error": result.error
            }
            for result in results
            if result.status != "success"
        ]

    @staticmethod
    def all_succeeded(results):
        return all(
            result.status == "success"
            for result in results
        )

    @staticmethod
    def summary(results):
        ok = sum(1 for r in results if r.status == "success")
        return f"{ok}/{len(results)} 个 Agent 成功"`,

  agg_orig: String.raw`# 原文的汇总：只含成功结果，失败信息被丢掉
all_results = {
    "research": research_result.content,
    "analysis": analysis_result.content,
    "data": data_result.content
}

# 能走到这里说明三个都成功了（前面 raise 掉了），
# 但一旦加上「部分成功也继续」的恢复逻辑，
# 失败就会静默消失，下游还以为那就是全部。`,

  workflow: String.raw`class Workflow:

    def __init__(self, registry):
        self.dispatcher = AgentDispatcher(registry)
        self.steps = []

    def add_step(
        self,
        step_id,
        agent_name,
        description,
        input_data=None,
        dependencies=None
    ):
        """input_data 可以是 dict，也可以是 callable(上游结果) -> dict。"""
        self.steps.append({
            "id": step_id,
            "agent_name": agent_name,
            "description": description,
            "input_data": input_data or {},
            "dependencies": dependencies or []
        })
        return self

    def _layers(self):
        """拓扑分层：每一层是互不依赖、可以并行的一批 step。"""
        remaining = {
            step["id"]: set(step["dependencies"])
            for step in self.steps
        }

        layers = []

        while remaining:
            ready = [
                step_id
                for step_id, deps in remaining.items()
                if not deps
            ]

            if not ready:
                raise ValueError(
                    "工作流存在循环依赖："
                    + "、".join(sorted(remaining))
                )

            layers.append(ready)

            for step_id in ready:
                del remaining[step_id]

            for deps in remaining.values():
                deps.difference_update(ready)

        return layers

    async def run(self):
        by_id = {step["id"]: step for step in self.steps}
        results = {}
        history = []

        for index, layer in enumerate(self._layers(), start=1):
            tasks = []

            for step_id in layer:
                step = by_id[step_id]

                data = step["input_data"]
                if callable(data):
                    data = data(results)

                tasks.append((
                    step["agent_name"],
                    AgentTask(
                        description=step["description"],
                        input_data=data
                    )
                ))

            layer_results = await self.dispatcher.dispatch_parallel(tasks)

            for step_id, result in zip(layer, layer_results):
                results[step_id] = result
                history.append(result)

            print(
                f"第 {index} 层（并行 {len(layer)} 个）："
                f"{ResultAggregator.summary(layer_results)}"
            )

        return results, history`,

  workflow_use: String.raw`wf = Workflow(agent_registry)

wf.add_step(
    step_id="research",
    agent_name="ResearchAgent",
    description="检索智慧旅游相关研究资料",
    input_data={"keyword": "AI Smart Tourism"}
)

wf.add_step(
    step_id="data",
    agent_name="DataAgent",
    description="分析研究指标数据",
    input_data={"data": [0.85, 0.89, 0.91, 0.94]}
)

# Analysis 依赖 research 的结果
wf.add_step(
    step_id="analysis",
    agent_name="AnalysisAgent",
    description="分析智慧旅游技术路线",
    input_data=lambda results: {
        "research_data": results["research"].content
    },
    dependencies=["research"]
)

# Writing 依赖前三者
wf.add_step(
    step_id="writing",
    agent_name="WritingAgent",
    description="生成综合研究报告",
    input_data=lambda results: {
        "agent_results": {
            "research": results["research"].content,
            "analysis": results["analysis"].content,
            "data": results["data"].content
        }
    },
    dependencies=["research", "analysis", "data"]
)

results, history = await wf.run()`,

  peragent: String.raw`# 最小改法：给 BaseAgent 加一份工具白名单
class BaseAgent(ABC):

    def __init__(self, name, description, allowed_tools=None):
        self.name = name
        self.description = description
        self.allowed_tools = allowed_tools    # None = 不限制

    def my_tools(self, registry):
        """只返回自己该用的工具 schema。"""
        return [
            tool
            for tool in registry.list_tools()
            if self.allowed_tools is None
            or tool["name"] in self.allowed_tools
        ]


# 注册时声明权限
registry.register(ResearchAgent(
    rag_retriever=rag,
    allowed_tools=["search", "search_knowledge"]
))

registry.register(WritingAgent(
    llm=llm,
    allowed_tools=["write_file"]
))`,

  main: String.raw`import asyncio

from orchestration.registry import AgentRegistry

from agents.research_agent import ResearchAgent
from agents.analysis_agent import AnalysisAgent
from agents.data_agent import DataAgent
from agents.writing_agent import WritingAgent
from agents.supervisor import SupervisorAgent


async def main():

    # 1. 创建 Agent Registry
    registry = AgentRegistry()

    # 2. 注册专业 Agent
    registry.register(ResearchAgent())
    registry.register(AnalysisAgent())
    registry.register(DataAgent())
    registry.register(WritingAgent())

    # 3. 创建 Supervisor
    supervisor = SupervisorAgent(registry)

    # 4. 接收任务
    user_task = (
        "分析人工智能在智慧旅游中的应用，"
        "并生成一份研究报告"
    )

    print("用户任务：", user_task)

    # 5. 执行多 Agent 工作流
    result = await supervisor.execute(user_task)

    # 6. 输出结果
    print("\n最终报告：")
    print(result.content)


if __name__ == "__main__":
    asyncio.run(main())`,

  expected: String.raw`用户任务： 分析人工智能在智慧旅游中的应用，并生成一份研究报告

最终报告：
# 智慧旅游人工智能研究报告

研究结果：
{'ResearchAgent': ['智慧旅游中的人工智能应用', '旅游推荐系统与深度学习',
                  '基于知识图谱的景点推荐'],
 'AnalysisAgent': '示例分析：可以从知识图谱、推荐算法和多模态模型三个方向展开。',
 'DataAgent': {'count': 4, 'average': 0.8975, 'maximum': 0.94, 'minimum': 0.85}}

# 仓库版 Workflow 模式额外打印分层信息：
第 1 层（并行 2 个）：2/2 个 Agent 成功
第 2 层（并行 1 个）：1/1 个 Agent 成功
第 3 层（并行 1 个）：1/1 个 Agent 成功`
};

/* ================= 语法高亮 ================= */
function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function hl(src){
  const re = /(#[^\n]*)|("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|\b(def|class|return|if|elif|else|while|for|in|import|from|try|except|raise|break|continue|and|or|not|is|lambda|with|as|pass|async|await)\b|\b(None|True|False)\b|\b(\d+(?:\.\d+)?)\b|\b(self)\b/g;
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

/* ================= 02：AgentTask → AgentResult ================= */
(function(){
  const CASES = [
    {
      label: 'ResearchAgent（成功）',
      task: {
        task_id: '3f2a…c91e（uuid 自动生成）',
        description: '检索智慧旅游相关研究资料',
        input_data: { keyword: 'AI Smart Tourism' },
        context: {}
      },
      result: {
        task_id: '3f2a…c91e',
        agent_name: 'ResearchAgent',
        status: 'success',
        content: [
          '智慧旅游中的人工智能应用',
          '旅游推荐系统与深度学习',
          '基于知识图谱的景点推荐'
        ],
        error: null,
        created_at: '2026-12-30T07:27:28+00:00'
      },
      note: '<b>关键在 <code class="inline">status</code>。</b>Supervisor 靠它决定要不要继续——<code class="inline">status != "success"</code> 就 <code class="inline">raise RuntimeError</code>。<b><code class="inline">task_id</code> 把任务和结果串起来</b>，多 Agent 并行时不会搞混谁的结果。<code class="inline">created_at</code> 用 UTC，跨时区不出错。'
    },
    {
      label: 'DataAgent（成功）',
      task: {
        task_id: '8b41…07aa（uuid 自动生成）',
        description: '分析研究指标数据',
        input_data: { data: [0.85, 0.89, 0.91, 0.94] },
        context: {}
      },
      result: {
        task_id: '8b41…07aa',
        agent_name: 'DataAgent',
        status: 'success',
        content: { count: 4, average: 0.8975, maximum: 0.94, minimum: 0.85 },
        error: null,
        created_at: '2026-12-30T07:27:28+00:00'
      },
      note: '<b><code class="inline">content</code> 是 <code class="inline">Any</code> 类型</b>——Research 塞 list，Data 塞 dict，Analysis / Writing 塞 str。这就是为什么 <code class="inline">ResultAggregator.collect()</code> 只做「按 agent_name 收集」，不做结构假设。<b>好处是灵活，坏处是下游得自己判断类型。</b>'
    },
    {
      label: 'DataAgent（失败 · 空数据）',
      task: {
        task_id: 'c07d…55b2（uuid 自动生成）',
        description: '分析研究指标数据',
        input_data: { data: [] },
        context: {}
      },
      result: {
        task_id: 'c07d…55b2',
        agent_name: 'DataAgent',
        status: 'failed',
        content: null,
        error: 'data 为空，无法统计',
        created_at: '2026-12-30T07:27:29+00:00'
      },
      note: '<b>这是仓库补的健壮性。</b>原文的 <code class="inline">sum(data) / len(data)</code> 遇到空列表会抛 <code class="inline">ZeroDivisionError</code>——异常直接冒到 Supervisor，而 Supervisor 只查 <code class="inline">status</code> 字段，于是整个工作流崩掉、错误信息还指向调度层。<b>改成返回 <code class="inline">status="failed"</code> 后，错误能指到真正的地方。</b>'
    },
    {
      label: 'AnalysisAgent（读上游结果）',
      task: {
        task_id: 'e93c…11f8（uuid 自动生成）',
        description: '分析智慧旅游技术路线',
        input_data: {
          research_data: [
            '智慧旅游中的人工智能应用',
            '旅游推荐系统与深度学习',
            '基于知识图谱的景点推荐'
          ]
        },
        context: {}
      },
      result: {
        task_id: 'e93c…11f8',
        agent_name: 'AnalysisAgent',
        status: 'success',
        content: '示例分析：可以从知识图谱、推荐算法和多模态模型三个方向展开。',
        error: null,
        created_at: '2026-12-30T07:27:30+00:00'
      },
      note: '<b>注意 <code class="inline">input_data.research_data</code> 就是上游 ResearchAgent 的 <code class="inline">content</code>。</b>这是多 Agent 传递数据的方式——<b>没有魔法，就是把上一个 AgentResult 的 content 塞进下一个 AgentTask 的 input_data</b>。Supervisor 第 4 步做的就是这件事。'
    }
  ];

  const btns = document.getElementById('bgBtns');
  const taskEl = document.getElementById('bgTask');
  const resEl = document.getElementById('bgResult');
  const noteEl = document.getElementById('bgNote');
  let cur = 0;

  function render(){
    const c = CASES[cur];
    taskEl.textContent = JSON.stringify(c.task, null, 2);
    resEl.textContent = JSON.stringify(c.result, null, 2);
    noteEl.innerHTML = c.note;
    btns.querySelectorAll('.btn').forEach(function(b, i){
      b.classList.toggle('on', i === cur);
    });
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

/* ================= 04：Agent Registry ================= */
(function(){
  const SEED = [
    { name: 'ResearchAgent', description: '负责论文检索和资料收集' },
    { name: 'AnalysisAgent', description: '负责技术分析和方案研究' },
    { name: 'DataAgent', description: '负责数据处理和统计分析' },
    { name: 'WritingAgent', description: '负责生成综合研究报告' }
  ];

  const QUEUE = [
    { name: 'ReviewAgent', description: '负责审校报告质量' },
    { name: 'TranslateAgent', description: '负责多语言翻译' },
    { name: 'ChartAgent', description: '负责生成图表' }
  ];

  const tableEl = document.getElementById('rgTable');
  const listEl = document.getElementById('rgList');
  const logEl = document.getElementById('rgLog');

  let agents, queuePos, logs, isNew, flash;

  function reset(){
    agents = SEED.map(function(a){ return Object.assign({}, a); });
    queuePos = 0;
    logs = ['启动：注册 4 个专业 Agent。'];
    isNew = null;
    flash = null;
    render();
  }

  function render(){
    tableEl.innerHTML = '<table class="dbtbl"><tr><th>key（agent.name）</th><th>value</th></tr>' +
      agents.map(function(a){
        const cls = isNew === a.name ? 'new' : '';
        return '<tr class="' + cls + '"><td>' + esc(a.name) + '</td><td>' +
          esc(a.description) + '</td></tr>';
      }).join('') + '</table>';

    listEl.textContent = JSON.stringify(
      agents.map(function(a){ return { name: a.name, description: a.description }; }),
      null, 2
    );

    logEl.textContent = logs.join('\n');
  }

  document.getElementById('rgAdd').onclick = function(){
    if (queuePos >= QUEUE.length){
      logs.push('队列已空：示例只准备了 3 个待注册 Agent。');
      render();
      return;
    }
    const item = QUEUE[queuePos++];
    if (agents.some(function(a){ return a.name === item.name; })){
      logs.push('register() → ValueError: Agent 已存在：' + item.name);
      render();
      return;
    }
    agents.push(Object.assign({}, item));
    isNew = item.name;
    logs.push('register(' + item.name + '()) → 成功，agents 字典变成 ' + agents.length + ' 项。');
    logs.push('注意：Supervisor 的 execute() 代码不用改——它按名字 get()。');
    render();
  };

  document.getElementById('rgDup').onclick = function(){
    isNew = null;
    logs.push('register(ResearchAgent()) → ValueError: Agent 已存在：ResearchAgent');
    logs.push('  第二个实例没有覆盖第一个，字典仍是 ' + agents.length + ' 项。');
    render();
  };

  document.getElementById('rgGet').onclick = function(){
    isNew = null;
    logs.push('get("ChartAgent") → None（不抛异常）');
    logs.push('  危险：Supervisor 若直接 research.execute(task) 会得到');
    logs.push('  AttributeError: \'NoneType\' object has no attribute \'execute\'');
    logs.push('  仓库版会先收集缺失名单，再一次性报清楚。');
    render();
  };

  document.getElementById('rgReset').onclick = reset;

  reset();
})();

/* ================= 05：消息总线 ================= */
(function(){
  const allEl = document.getElementById('mbAll');
  const filtEl = document.getElementById('mbFiltered');
  const whoEl = document.getElementById('mbWho');
  const fromEl = document.getElementById('mbFrom');
  const toEl = document.getElementById('mbTo');

  let messages, seq;

  function reset(){
    messages = [
      { id: 'm-0001', sender: 'ResearchAgent', receiver: 'AnalysisAgent', type: 'task_result',
        content: { papers: ['论文A', '论文B', '论文C'] }, at: '07:27:28' },
      { id: 'm-0002', sender: 'DataAgent', receiver: 'WritingAgent', type: 'task_result',
        content: { count: 4, average: 0.8975 }, at: '07:27:28' },
      { id: 'm-0003', sender: 'AnalysisAgent', receiver: 'WritingAgent', type: 'task_result',
        content: { analysis: '知识图谱 / 推荐算法 / 多模态' }, at: '07:27:30' }
    ];
    seq = 4;
  }

  function render(){
    const who = toEl.value;
    whoEl.textContent = who;

    allEl.innerHTML = messages.length
      ? messages.map(function(m){
          const hit = m.receiver === who;
          return '<div class="frow' + (hit ? ' chg' : '') + '"><div class="fname">' + esc(m.id) +
            ' · ' + esc(m.sender) + ' → ' + esc(m.receiver) +
            '<span class="tag">' + esc(m.type) + '</span></div>' +
            '<div class="fval">' + esc(JSON.stringify(m.content)) + '</div></div>';
        }).join('')
      : '<span class="mini">总线是空的</span>';

    const mine = messages.filter(function(m){ return m.receiver === who; });
    filtEl.innerHTML = mine.length
      ? mine.map(function(m){
          return '<div class="frow"><div class="fname">' + esc(m.id) + ' ← ' + esc(m.sender) + '</div>' +
            '<div class="fval">' + esc(JSON.stringify(m.content)) + '</div></div>';
        }).join('')
      : '<span class="mini">get_messages("' + esc(who) + '") 返回 []</span>';
  }

  document.getElementById('mbSend').onclick = function(){
    const id = 'm-' + String(seq++).padStart(4, '0');
    messages.push({
      id: id,
      sender: fromEl.value,
      receiver: toEl.value,
      type: 'task_result',
      content: { note: '手动发送的测试消息' },
      at: '07:27:31'
    });
    render();
  };

  document.getElementById('mbClear').onclick = function(){
    messages = [];
    render();
  };

  toEl.onchange = render;

  reset();
  render();
})();

/* ================= 06：并行调度模拟器 ================= */
(function(){
  const COST = { research: 2, data: 2, analysis: 3, writing: 2 };
  const NAMES = { research: 'ResearchAgent', data: 'DataAgent', analysis: 'AnalysisAgent', writing: 'WritingAgent' };

  const d1 = document.getElementById('dpDep1');
  const d2 = document.getElementById('dpDep2');
  const failEl = document.getElementById('dpFail');
  const layersEl = document.getElementById('dpLayers');
  const tlEl = document.getElementById('dpTimeline');
  const noteEl = document.getElementById('dpNote');

  function deps(){
    const map = { research: [], data: [], analysis: [], writing: [] };
    if (d1.checked) map.analysis = ['research'];
    if (d2.checked) map.writing = ['research', 'analysis', 'data'];
    return map;
  }

  function layersOf(map){
    const remaining = {};
    Object.keys(map).forEach(function(k){ remaining[k] = new Set(map[k]); });
    const layers = [];
    while (Object.keys(remaining).length){
      const ready = Object.keys(remaining).filter(function(k){ return remaining[k].size === 0; });
      if (!ready.length) return null;
      layers.push(ready);
      ready.forEach(function(k){ delete remaining[k]; });
      Object.keys(remaining).forEach(function(k){
        ready.forEach(function(r){ remaining[k].delete(r); });
      });
    }
    return layers;
  }

  function render(){
    const map = deps();
    const layers = layersOf(map);

    if (!layers){
      layersEl.innerHTML = '<div class="note err" style="margin:0"><b>循环依赖</b>，无法分层。</div>';
      tlEl.innerHTML = '<span class="mini">—</span>';
      noteEl.innerHTML = '把 writing 的依赖设成「依赖 analysis」而 analysis 又依赖 writing 时会这样。';
      return;
    }

    const researchFailed = failEl.checked;

    // 分层渲染
    let t = 0;
    const rows = [];
    layers.forEach(function(layer, i){
      const cost = Math.max.apply(null, layer.map(function(k){ return COST[k]; }));
      let html = '<div class="frow"><div class="fname">第 ' + (i + 1) + ' 层' +
        '<span class="tag">并行 ' + layer.length + ' 个</span>' +
        '<span class="tag">耗时 ' + cost + '</span></div>' +
        '<div class="fval">' + layer.map(function(k){
          const bad = researchFailed && k === 'research';
          return NAMES[k] + (bad ? ' ❌' : '');
        }).join('  ·  ') + '</div></div>';
      rows.push(html);
      t += cost;
    });

    // 失败会打断后续
    let blocked = null;
    if (researchFailed){
      const ri = layers.findIndex(function(l){ return l.indexOf('research') >= 0; });
      blocked = ri;
    }

    layersEl.innerHTML = rows.join('');

    // 时间轴
    let tl = '';
    let cursor = 0;
    layers.forEach(function(layer, i){
      const cost = Math.max.apply(null, layer.map(function(k){ return COST[k]; }));
      const dim = blocked !== null && i > blocked;
      layer.forEach(function(k){
        tl += '<div class="srow" style="' + (dim ? 'opacity:.35' : '') + '">' +
          '<span class="mono" style="font-size:11.5px">' + esc(NAMES[k]) + '</span>' +
          '<div class="bar' + (blocked !== null && i >= blocked && k === 'research' ? ' err' : '') + '">' +
          '<i style="width:' + (cost / 9 * 100) + '%;margin-left:' + (cursor / 9 * 100) + '%"></i></div>' +
          '<span class="mini">' + (dim ? '未跑' : cost) + '</span></div>';
      });
      cursor += cost;
    });
    tlEl.innerHTML = tl;

    // 结论
    if (researchFailed){
      const after = layers.slice(blocked + 1).reduce(function(s, l){ return s + l.length; }, 0);
      noteEl.innerHTML = '<b>Research 失败 → 第 ' + (blocked + 1) + ' 层之后全部没跑。</b>' +
        'Supervisor 的 <code class="inline">if research_result.status != "success": raise RuntimeError</code> 直接把工作流打断，后面 ' +
        after + ' 个 Agent 一个都没执行。<b>这就是「失败恢复」缺失的具体表现</b>——没有重试、没有降级、没有「用 Data 的结果先出一份部分报告」。';
    } else {
      const serial = Object.keys(COST).reduce(function(s, k){ return s + COST[k]; }, 0);
      noteEl.innerHTML = '<b>并行耗时 ' + t + '，串行耗时 ' + serial + '，省了 ' + (serial - t) + '。</b>' +
        (layers[0].length > 1
          ? '第 1 层有 ' + layers[0].length + ' 个任务同时跑——<b>这就是 gather 的收益</b>。'
          : '当前配置下第 1 层只有 1 个任务，<b>没有任何并行收益</b>。') +
        (d1.checked && d2.checked ? '' : '<br><span style="color:var(--err)"><b>注意：</b>你取消了某个依赖，这在真实系统里是错的——下游会拿到空数据。</span>');
    }
  }

  document.getElementById('dpRun').onclick = render;
  d1.onchange = render;
  d2.onchange = render;
  failEl.onchange = render;

  render();
})();

/* ================= 07：Supervisor 单步执行 ================= */
(function(){
  const LINES = [
    'async def execute(self, user_task):',
    '    research = self.registry.get("ResearchAgent")',
    '    analysis = self.registry.get("AnalysisAgent")',
    '    data_agent = self.registry.get("DataAgent")',
    '    writing = self.registry.get("WritingAgent")',
    '',
    '    research_task = AgentTask(',
    '        description="检索智慧旅游相关研究资料",',
    '        input_data={"keyword": user_task})',
    '    data_task = AgentTask(',
    '        description="分析研究指标数据",',
    '        input_data={"data": [0.85, 0.89, 0.91, 0.94]})',
    '',
    '    research_result, data_result = await asyncio.gather(',
    '        research.execute(research_task),',
    '        data_agent.execute(data_task))',
    '',
    '    if research_result.status != "success":',
    '        raise RuntimeError("Research Agent 执行失败")',
    '    if data_result.status != "success":',
    '        raise RuntimeError("Data Agent 执行失败")',
    '',
    '    analysis_task = AgentTask(',
    '        description="分析智慧旅游技术路线",',
    '        input_data={"research_data": research_result.content})',
    '    analysis_result = await analysis.execute(analysis_task)',
    '',
    '    if analysis_result.status != "success":',
    '        raise RuntimeError("Analysis Agent 执行失败")',
    '',
    '    all_results = {',
    '        "research": research_result.content,',
    '        "analysis": analysis_result.content,',
    '        "data": data_result.content}',
    '',
    '    writing_task = AgentTask(',
    '        description="生成综合研究报告",',
    '        input_data={"agent_results": all_results})',
    '    return await writing.execute(writing_task)'
  ];

  const SCENES = {
    ok: {
      label: 'A · 全部成功',
      frames: [
        { ln: [1, 2, 3, 4, 5],
          note: '<b>第 1 步：拿四个 Agent 实例。</b>仓库版会先检查有没有 <code class="inline">None</code>，有就一次性报出缺失名单——原文直接 <code class="inline">.execute()</code>，会得到 <code class="inline">AttributeError</code>。',
          ag: { Research: 'idle', Analysis: 'idle', Data: 'idle', Writing: 'idle' },
          log: ['用户任务：分析人工智能在智慧旅游中的应用，并生成一份研究报告'] },
        { ln: [7, 8, 9, 10, 11, 12],
          note: '<b>第 2 步：造两个 AgentTask。</b>注意 <code class="inline">task_id</code> 是 Pydantic 自动生成的 uuid——它会把任务和结果串起来。',
          ag: { Research: 'idle', Analysis: 'idle', Data: 'idle', Writing: 'idle' },
          log: ['造 research_task（keyword=user_task）', '造 data_task（data=[0.85, 0.89, 0.91, 0.94]）'] },
        { ln: [14, 15, 16],
          note: '<b>第 3 步：<code class="inline">asyncio.gather</code> 并行跑 Research 和 Data。</b>两个任务互不依赖，同时提交给事件循环，全部完成后才返回。<b>返回顺序是提交顺序，不是完成顺序。</b>',
          ag: { Research: 'running', Analysis: 'idle', Data: 'running', Writing: 'idle' },
          log: ['asyncio.gather 提交 2 个协程', 'ResearchAgent 开始检索…', 'DataAgent 开始统计…', '两者都完成，耗时取较慢的'] },
        { ln: [18, 19, 20, 21],
          note: '<b>第 4 步：检查上游结果。</b>两个 <code class="inline">if</code> 就是全部的失败处理——<b>没有重试、没有降级</b>。',
          ag: { Research: 'ok', Analysis: 'idle', Data: 'ok', Writing: 'idle' },
          log: ['research_result.status = "success"', 'data_result.status = "success"', '两项检查都通过'] },
        { ln: [23, 24, 25, 26],
          note: '<b>第 5 步：Analysis 依赖 Research 结果。</b>把 <code class="inline">research_result.content</code> 塞进 <code class="inline">analysis_task.input_data</code>——<b>这就是多 Agent 传数据的全部机制</b>，没有魔法。',
          ag: { Research: 'ok', Analysis: 'running', Data: 'ok', Writing: 'idle' },
          log: ['message_bus.send(ResearchAgent → AnalysisAgent)', 'AnalysisAgent 开始分析…'] },
        { ln: [28, 29],
          note: '<b>第 6 步：检查 Analysis。</b>又一个只查 <code class="inline">status</code> 的 <code class="inline">if</code>。',
          ag: { Research: 'ok', Analysis: 'ok', Data: 'ok', Writing: 'idle' },
          log: ['analysis_result.status = "success"'] },
        { ln: [31, 32, 33, 34],
          note: '<b>第 7 步：汇总结果。</b>仓库版这里用 <code class="inline">ResultAggregator.collect()</code>，并且<b>额外记一份 failures</b>——原文只汇总成功结果，失败会被静默丢掉。',
          ag: { Research: 'ok', Analysis: 'ok', Data: 'ok', Writing: 'idle' },
          log: ['all_results = {research, analysis, data}', 'shared_state.set("agent_results", all_results)'] },
        { ln: [36, 37, 38, 39],
          note: '<b>第 8 步：Writing 生成报告并返回。</b>四个 Agent 全部完成，返回 <code class="inline">AgentResult</code>。',
          ag: { Research: 'ok', Analysis: 'ok', Data: 'ok', Writing: 'ok' },
          log: ['WritingAgent 开始撰写…', '', '最终报告：', '# 智慧旅游人工智能研究报告', '', '研究结果：{...}'] }
      ]
    },
    research_fail: {
      label: 'B · Research 失败',
      frames: [
        { ln: [1, 2, 3, 4, 5],
          note: '<b>第 1 步：拿 Agent 实例。</b>',
          ag: { Research: 'idle', Analysis: 'idle', Data: 'idle', Writing: 'idle' },
          log: ['用户任务：分析人工智能在智慧旅游中的应用…'] },
        { ln: [7, 8, 9, 10, 11, 12],
          note: '<b>第 2 步：造两个 AgentTask。</b>',
          ag: { Research: 'idle', Analysis: 'idle', Data: 'idle', Writing: 'idle' },
          log: ['造 research_task', '造 data_task'] },
        { ln: [14, 15, 16],
          note: '<b>第 3 步：并行执行。</b>这次 Research 的 RAG 检索抛异常了——仓库版会捕获并返回 <code class="inline">status="failed"</code>，而不是让异常冒出来。',
          ag: { Research: 'running', Analysis: 'idle', Data: 'running', Writing: 'idle' },
          log: ['asyncio.gather 提交 2 个协程', 'DataAgent 完成统计 ✓', 'ResearchAgent: 检索失败：FAISS 索引为空'] },
        { ln: [18, 19],
          note: '<b>第 4 步：第一个 <code class="inline">if</code> 就拦住了。</b><code class="inline">raise RuntimeError</code> ——<b>工作流到此结束</b>。',
          ag: { Research: 'fail', Analysis: 'idle', Data: 'ok', Writing: 'idle' },
          log: ['research_result.status = "failed"', 'raise RuntimeError("Research Agent 执行失败：检索失败：FAISS 索引为空")'] },
        { ln: [],
          note: '<b>结束：Analysis 和 Writing 根本没跑。</b>Data 的结果虽然成功了，但也被一起丢掉。<b>这就是「失败恢复」缺失的代价</b>——没有「用 Data 的结果先出一份部分报告」这种降级路径。<br><br>要真做恢复，得加：① 可重试错误自动重试；② 不可重试时降级（跳过 Research，用内置数据）；③ 部分结果可用时继续往下走。',
          ag: { Research: 'fail', Analysis: 'skip', Data: 'ok', Writing: 'skip' },
          log: ['', '（Analysis 和 Writing 从未被调度）', '（Data 的成功结果也一起丢了）'] }
      ]
    },
    analysis_fail: {
      label: 'C · Analysis 失败',
      frames: [
        { ln: [1, 2, 3, 4, 5],
          note: '<b>第 1 步：拿 Agent 实例。</b>',
          ag: { Research: 'idle', Analysis: 'idle', Data: 'idle', Writing: 'idle' },
          log: ['用户任务：分析人工智能在智慧旅游中的应用…'] },
        { ln: [7, 8, 9, 10, 11, 12, 14, 15, 16],
          note: '<b>第 2-3 步：造任务 + 并行执行。</b>这次 Research 和 Data 都成功。',
          ag: { Research: 'ok', Analysis: 'idle', Data: 'ok', Writing: 'idle' },
          log: ['造两个 AgentTask', 'Research ✓  Data ✓（并行）'] },
        { ln: [18, 19, 20, 21],
          note: '<b>第 4 步：两个 <code class="inline">if</code> 都通过。</b>',
          ag: { Research: 'ok', Analysis: 'idle', Data: 'ok', Writing: 'idle' },
          log: ['research_result.status = "success"', 'data_result.status = "success"'] },
        { ln: [23, 24, 25, 26],
          note: '<b>第 5 步：Analysis 这次失败了。</b>LLM 调用抛异常，仓库版捕获成 <code class="inline">status="failed"</code>。',
          ag: { Research: 'ok', Analysis: 'running', Data: 'ok', Writing: 'idle' },
          log: ['AnalysisAgent 开始分析…', 'AnalysisAgent: 分析失败：API rate limit exceeded'] },
        { ln: [28, 29],
          note: '<b>第 6 步：第三个 <code class="inline">if</code> 拦住。</b><code class="inline">raise RuntimeError</code>。',
          ag: { Research: 'ok', Analysis: 'fail', Data: 'ok', Writing: 'idle' },
          log: ['analysis_result.status = "failed"', 'raise RuntimeError("Analysis Agent 执行失败：分析失败：API rate limit exceeded")'] },
        { ln: [],
          note: '<b>结束：Writing 没跑，前两个成功结果也丢了。</b><br><br><b>最讽刺的是：</b>「API rate limit」是<b>典型的可重试错误</b>——等几秒再试一次多半就好了。但这个 Supervisor 没有任何重试逻辑，直接把整条工作流判死。<b>生产环境至少要区分「可重试」和「不可重试」。</b>',
          ag: { Research: 'ok', Analysis: 'fail', Data: 'ok', Writing: 'skip' },
          log: ['', '（Writing 从未被调度）', '（Research 和 Data 的成功结果也一起丢了）'] }
      ]
    },
    missing: {
      label: 'D · 有 Agent 没注册',
      frames: [
        { ln: [1, 2, 3, 4, 5],
          note: '<b>第 1 步：<code class="inline">registry.get()</code> 返回 <code class="inline">None</code>。</b>这次忘了注册 WritingAgent。<b>注意 <code class="inline">get()</code> 不抛异常，只是返回 None</b>——这跟 <code class="inline">register()</code> 遇到重名时抛 <code class="inline">ValueError</code> 不一样。',
          ag: { Research: 'ok', Analysis: 'ok', Data: 'ok', Writing: 'miss' },
          log: ['research = <ResearchAgent 实例>', 'analysis = <AnalysisAgent 实例>', 'data_agent = <DataAgent 实例>', 'writing = None   ← 没注册'] },
        { ln: [],
          note: '<b>仓库版在这里拦住：</b>先收集缺失名单，一次性报清楚——<br><code class="inline">ValueError: 以下 Agent 未注册：WritingAgent</code><br><br><b>原文会走到第 37 行才炸：</b><code class="inline">writing.execute(writing_task)</code> → <code class="inline">AttributeError: \'NoneType\' object has no attribute \'execute\'</code>。<b>问题在于：</b>那时代码已经跑完 Research、Data、Analysis 三个 Agent（可能花了几十秒和若干次 API 调用），才发现少注册了一个。<b>前置检查把「跑完才发现」变成「一开始就发现」。</b>',
          ag: { Research: 'skip', Analysis: 'skip', Data: 'skip', Writing: 'miss' },
          log: ['', '仓库版：ValueError: 以下 Agent 未注册：WritingAgent', '原文版：跑到第 37 行才 AttributeError', '          （三个 Agent 已经白跑一遍）'] }
      ]
    }
  };

  const codeEl = document.getElementById('spCode');
  const noteEl = document.getElementById('spNote');
  const agentsEl = document.getElementById('spAgents');
  const logEl = document.getElementById('spLog');
  const posEl = document.getElementById('spPos');
  const taskEl = document.getElementById('spTask');

  let scene = 'ok';
  let idx = 0;
  let timer = null;

  const BADGE = {
    idle: ['pending', '未开始'],
    running: ['running', '运行中'],
    ok: ['completed', '成功'],
    fail: ['failed', '失败'],
    skip: ['skipped', '未调度'],
    miss: ['failed', '未注册']
  };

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

    noteEl.innerHTML = '<b>' + esc(sc.label) + '</b><div style="margin-top:6px">' + f.note + '</div>';

    agentsEl.innerHTML = Object.keys(f.ag).map(function(name){
      const st = f.ag[name];
      const b = BADGE[st];
      return '<div class="frow"><div class="fname">' + esc(name) + 'Agent' +
        '<span class="badge ' + b[0] + '" style="margin-left:6px">' + b[1] + '</span></div></div>';
    }).join('');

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
  document.getElementById('spNext').onclick = function(){ stop(); go(idx + 1); };
  document.getElementById('spPrev').onclick = function(){ stop(); go(idx - 1); };
  document.getElementById('spReset').onclick = function(){ stop(); go(0); };
  document.getElementById('spPlay').onclick = function(){
    if (timer){ stop(); return; }
    const sc = SCENES[scene];
    if (idx >= sc.frames.length - 1) idx = 0;
    render();
    timer = setInterval(function(){
      const s = SCENES[scene];
      if (idx >= s.frames.length - 1){ stop(); return; }
      idx += 1;
      render();
    }, 1500);
  };

  render();
})();

/* ================= 08：汇总器 ================= */
(function(){
  const CASES = [
    {
      label: '全部成功',
      results: [
        { agent_name: 'ResearchAgent', status: 'success', content: ['论文A', '论文B'], error: null },
        { agent_name: 'AnalysisAgent', status: 'success', content: '示例分析…', error: null },
        { agent_name: 'DataAgent', status: 'success', content: { count: 4, average: 0.8975 }, error: null }
      ],
      note: '<b>三个都成功时，<code class="inline">collect()</code> 的输出跟原文手工拼的 <code class="inline">all_results</code> 完全一样。</b>所以仓库的 <code class="inline">ResultAggregator</code> 不改变现有行为，只是把它抽出来、顺手把失败信息也带上。'
    },
    {
      label: '一个失败',
      results: [
        { agent_name: 'ResearchAgent', status: 'success', content: ['论文A', '论文B'], error: null },
        { agent_name: 'AnalysisAgent', status: 'failed', content: null, error: '分析失败：API rate limit exceeded' },
        { agent_name: 'DataAgent', status: 'success', content: { count: 4, average: 0.8975 }, error: null }
      ],
      note: '<b>这是 <code class="inline">failures()</code> 存在的意义。</b><code class="inline">collect()</code> 只给 2 个键——<b>AnalysisAgent 直接消失了</b>。如果下游 Writing Agent 只读 <code class="inline">collect()</code> 的结果，它会以为「分析这步本来就不存在」，写出一份缺章节的报告还不报错。<b>把失败单独列出来，下游才能决定「缺了这块要不要降级」。</b>'
    },
    {
      label: '两个失败',
      results: [
        { agent_name: 'ResearchAgent', status: 'failed', content: null, error: '检索失败：FAISS 索引为空' },
        { agent_name: 'AnalysisAgent', status: 'failed', content: null, error: '分析失败：上游数据缺失' },
        { agent_name: 'DataAgent', status: 'success', content: { count: 4, average: 0.8975 }, error: null }
      ],
      note: '<b><code class="inline">all_succeeded()</code> 返回 False，<code class="inline">summary()</code> 说「1/3 个 Agent 成功」。</b>如果 Supervisor 用这两个判断，就能实现「只有 Data 成功时，先出一份纯数据报告」这种降级——<b>但现在的 Supervisor 压根不会走到这一步，它在第一个 <code class="inline">if</code> 就 raise 了。</b>'
    },
    {
      label: '全失败',
      results: [
        { agent_name: 'ResearchAgent', status: 'failed', content: null, error: '检索失败' },
        { agent_name: 'AnalysisAgent', status: 'failed', content: null, error: '分析失败' },
        { agent_name: 'DataAgent', status: 'failed', content: null, error: '统计失败' }
      ],
      note: '<b><code class="inline">collect()</code> 返回空字典 <code class="inline">{}</code>，<code class="inline">failures()</code> 返回 3 条。</b>下游拿空字典去生成报告，Writing Agent 会写出一份「没有任何研究结果」的空壳——<b>所以真做降级时，得先判断 <code class="inline">all_succeeded()</code> 再决定要不要继续。</b>'
    }
  ];

  const btns = document.getElementById('agBtns');
  const inEl = document.getElementById('agIn');
  const collectEl = document.getElementById('agCollect');
  const failEl = document.getElementById('agFail');
  const judgeEl = document.getElementById('agJudge');
  const noteEl = document.getElementById('agNote');
  let cur = 0;

  function render(){
    const c = CASES[cur];

    inEl.innerHTML = c.results.map(function(r){
      const ok = r.status === 'success';
      return '<div class="frow' + (ok ? '' : ' chg') + '"><div class="fname">' + esc(r.agent_name) +
        '<span class="badge ' + (ok ? 'completed' : 'failed') + '" style="margin-left:6px">' + esc(r.status) + '</span></div>' +
        '<div class="fval">' + (ok ? esc(JSON.stringify(r.content)) : '<span style="color:var(--err)">' + esc(r.error) + '</span>') + '</div></div>';
    }).join('');

    const collected = {};
    const failures = [];
    c.results.forEach(function(r){
      if (r.status === 'success') collected[r.agent_name] = r.content;
      else failures.push({ agent: r.agent_name, error: r.error });
    });

    collectEl.textContent = JSON.stringify(collected, null, 2);
    failEl.textContent = JSON.stringify(failures, null, 2);

    const okCount = c.results.filter(function(r){ return r.status === 'success'; }).length;
    judgeEl.innerHTML =
      '<span class="k">all_succeeded()</span><span>' + (okCount === c.results.length) + '</span>' +
      '<span class="k">summary()</span><span>' + okCount + '/' + c.results.length + ' 个 Agent 成功</span>' +
      '<span class="k">collect() 键数</span><span>' + Object.keys(collected).length + '</span>' +
      '<span class="k">failures() 条数</span><span>' + failures.length + '</span>';

    noteEl.innerHTML = c.note;
    btns.querySelectorAll('.btn').forEach(function(b, i){
      b.classList.toggle('on', i === cur);
    });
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

/* ================= 09：拓扑分层 ================= */
(function(){
  const COST = { research: 2, data: 2, analysis: 3, writing: 2 };
  const NAMES = { research: 'ResearchAgent', data: 'DataAgent', analysis: 'AnalysisAgent', writing: 'WritingAgent' };

  const c1 = document.getElementById('wfD1');
  const c2 = document.getElementById('wfD2');
  const c3 = document.getElementById('wfD3');
  const c4 = document.getElementById('wfD4');
  const layersEl = document.getElementById('wfLayers');
  const depsEl = document.getElementById('wfDeps');
  const noteEl = document.getElementById('wfNote');

  let cycle = false;

  function deps(){
    const map = { research: [], data: [], analysis: [], writing: [] };
    if (c1.checked) map.analysis.push('research');
    if (c2.checked) map.writing.push('research');
    if (c3.checked) map.writing.push('analysis');
    if (c4.checked) map.writing.push('data');
    if (cycle){
      map.research.push('writing');
      map.writing.push('research');
    }
    return map;
  }

  function layersOf(map){
    const remaining = {};
    Object.keys(map).forEach(function(k){ remaining[k] = new Set(map[k]); });
    const layers = [];
    while (Object.keys(remaining).length){
      const ready = Object.keys(remaining).filter(function(k){ return remaining[k].size === 0; });
      if (!ready.length){
        return { error: Object.keys(remaining).sort() };
      }
      layers.push(ready);
      ready.forEach(function(k){ delete remaining[k]; });
      Object.keys(remaining).forEach(function(k){
        ready.forEach(function(r){ remaining[k].delete(r); });
      });
    }
    return { layers: layers };
  }

  function render(){
    const map = deps();
    const res = layersOf(map);

    depsEl.innerHTML = Object.keys(map).map(function(k){
      return '<div class="frow"><div class="fname">' + esc(NAMES[k]) + '</div>' +
        '<div class="fval">依赖：' + (map[k].length ? esc(map[k].map(function(d){ return NAMES[d]; }).join('、')) : '无') + '</div></div>';
    }).join('');

    if (res.error){
      layersEl.innerHTML = '<div class="note err" style="margin:0"><b>ValueError: 工作流存在循环依赖：</b>' +
        esc(res.error.map(function(k){ return NAMES[k]; }).join('、')) + '</div>';
      noteEl.innerHTML = '<b><code class="inline">_layers()</code> 抛异常了。</b>' +
        'remaining 里剩下的这些 step <b>互相等着对方先完成</b>，永远凑不出一层 <code class="inline">ready</code>。' +
        '<b>这就是拓扑排序检测环的原理</b>——跟第三节 <code class="inline">build_plan()</code> 里检查计划循环依赖是同一套算法。' +
        '<br><br><b>注意：</b>原文的固定工作流<b>没有这种检查</b>——写错依赖顺序只会表现为「某个 Agent 拿到空数据」，不会报错。';
      return;
    }

    const layers = res.layers;
    let t = 0;
    let maxPar = 1;

    layersEl.innerHTML = layers.map(function(layer, i){
      const cost = Math.max.apply(null, layer.map(function(k){ return COST[k]; }));
      t += cost;
      if (layer.length > maxPar) maxPar = layer.length;
      return '<div class="frow"><div class="fname">第 ' + (i + 1) + ' 层' +
        '<span class="tag">并行 ' + layer.length + ' 个</span>' +
        '<span class="tag">耗时 ' + cost + '</span></div>' +
        '<div class="fval">' + layer.map(function(k){ return NAMES[k]; }).join('  ·  ') + '</div></div>';
    }).join('');

    const serial = Object.keys(COST).reduce(function(s, k){ return s + COST[k]; }, 0);

    noteEl.innerHTML = '<b>共 ' + layers.length + ' 层，总耗时 ' + t + '（串行是 ' + serial + '，省 ' + (serial - t) + '）。</b>' +
      '最大并行度 ' + maxPar + '。' +
      (layers.length === 1
        ? '<br><br><span style="color:var(--warn)"><b>所有任务挤在第 1 层</b>——完全没有依赖，等于「四个 Agent 同时干」。这在真实系统里通常是错的（Writing 需要前三个的结果）。</span>'
        : '') +
      '<br><br><b>每层耗时取该层最慢的那个</b>——这就是并行收益的上限。把耗时最长的任务单独放一层，其他任务跟它并行，收益最大。';
  }

  [c1, c2, c3, c4].forEach(function(el){ el.onchange = render; });

  document.getElementById('wfCycle').onclick = function(){
    cycle = !cycle;
    this.classList.toggle('on', cycle);
    this.textContent = cycle ? '取消循环依赖' : '制造循环依赖';
    render();
  };

  document.getElementById('wfReset').onclick = function(){
    cycle = false;
    c1.checked = c2.checked = c3.checked = c4.checked = true;
    const btn = document.getElementById('wfCycle');
    btn.classList.remove('on');
    btn.textContent = '制造循环依赖';
    render();
  };

  render();
})();

/* ================= 自测 ================= */
(function(){
  const QS = [
    {
      q: '1. 第六节相对第五节最本质的变化是什么？',
      opts: ['把工具数量翻倍', '从一个 Agent 干所有活，升级成 Supervisor 分配任务 + 多个专业 Agent 并行执行 + 汇总结果', '把同步改成异步', '换了一个更强的大模型'],
      ans: 1,
      exp: '重点不是「Agent 变多」，而是引入了编排层：统一 Agent 基类、Agent Registry、消息总线、并行调度、共享状态、结果汇总。原文明确说先不引入 LangGraph / CrewAI，自己实现核心机制——为了真正理解调度、通信、状态管理和执行过程。'
    },
    {
      q: '2. 为什么 llm.generate() 里要用 asyncio.to_thread 包一层？',
      opts: ['为了代码更规范', 'OpenAI 同步 client 会阻塞事件循环，直接在协程里调会让 asyncio.gather 的并行退化成串行', '因为 to_thread 性能更好', '因为 OpenAI 要求这样写'],
      ans: 1,
      exp: '同步调用会占住事件循环，其他协程没法推进——四个 Agent 排着队等网络，比串行还慢。to_thread 把阻塞调用丢进线程池，事件循环继续跑别的协程。生产环境更好的做法是直接用 AsyncOpenAI。'
    },
    {
      q: '3. asyncio.gather() 返回的结果列表按什么顺序排？',
      opts: ['按完成先后顺序', '按提交顺序——第 0 个结果对应第 0 个任务，跟谁先跑完无关', '按耗时从短到长', '随机顺序'],
      ans: 1,
      exp: 'gather 保证结果顺序与提交顺序一致。这正是 Supervisor 能写 research_result, data_result = await asyncio.gather(...) 解包的原因——左边两个变量分别对应提交的两个协程。'
    },
    {
      q: '4. 原文的 dispatch_parallel 有一个什么问题，仓库怎么修的？',
      opts: ['不能并行', '成功返回 AgentResult、失败返回裸 dict，两种类型混在一个列表里；仓库统一成 AgentResult', '不支持超时', '会重复执行任务'],
      ans: 1,
      exp: '类型不统一导致下游要额外判断 result.status 还是 result["status"]。统一成 AgentResult 后，成功和失败走同一条代码路径，下游无脑用 .status / .content / .error。'
    },
    {
      q: '5. 原文的 Supervisor 在「失败恢复」上实际做到了什么程度？',
      opts: ['完整的重试 + 降级 + 部分结果可用', '只有「上游失败就 raise RuntimeError」——没有重试、没有降级、没有部分结果可用', '会自动跳过失败的 Agent', '会重试三次'],
      ans: 1,
      exp: '原文目标里列了 Failure Recovery，但实现只有三个 if + raise。Research 失败时，Data 的成功结果也一起丢掉；Analysis 遇到 API rate limit 这种典型可重试错误也直接判死。生产环境至少要区分可重试与不可重试。'
    },
    {
      q: '6. 为什么 ResultAggregator 要单独提供 failures()？',
      opts: ['为了统计好看', '因为 collect() 只含成功结果，失败会静默消失——下游 Writing Agent 会以为「分析这步本来就不存在」，写出缺章节的报告还不报错', '为了省内存', '因为 pydantic 要求'],
      ans: 1,
      exp: '原文手工拼的 all_results 只汇总成功结果。能走到那一步说明三个都成功了，所以现在没问题；但一旦加上「部分成功也继续」的恢复逻辑，失败就会被静默丢掉。failures() 让下游能决定「缺了这块要不要降级」。'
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
