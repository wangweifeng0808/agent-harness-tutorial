// Auto-generated from index.html — scoped chapter bundle for unified SPA
(function(){
  window.CHAPTERS = window.CHAPTERS || {};
  window.CHAPTERS["part1"] = {
    id: "part1",
    prefix: "p1-",
    toc: [{"id": "s0", "num": "00", "label": "四模块总览"}, {"id": "s1", "num": "01", "label": "项目目录"}, {"id": "s2", "num": "02", "label": "Tool Registry"}, {"id": "s3", "num": "03", "label": "Tool Calling"}, {"id": "s4", "num": "04", "label": "State Manager"}, {"id": "s5", "num": "05", "label": "Execution Loop"}, {"id": "s6", "num": "06", "label": "完整运行"}, {"id": "s7", "num": "07", "label": "总结与待补"}, {"id": "s8", "num": "08", "label": "自测 5 题"}],
    html: "<!-- ============ 00 ============ -->\n  <section id=\"p1-s0\">\n    <h2><span class=\"num\">00</span>四模块总览</h2>\n    <p><b>学习目标：</b>拥有一个可以运行的基础 Agent 执行框架，并搞清楚一件事——<b>Harness 不等于 LLM</b>。</p>\n    <table>\n      <tr><th>模块</th><th>主要功能</th><th>打个比方</th></tr>\n      <tr><td>Tool Registry</td><td>注册、管理和查找工具</td><td>工具的「通讯录」</td></tr>\n      <tr><td>Tool Calling（Executor）</td><td>根据参数调用指定工具</td><td>工具的「插座」</td></tr>\n      <tr><td>Execution Loop</td><td>控制 Agent 的执行循环</td><td>框架的「发动机」</td></tr>\n      <tr><td>State Manager</td><td>保存任务状态、历史消息和工具执行结果</td><td>框架的「记事本」</td></tr>\n    </table>\n\n    <div class=\"card\">\n      <svg viewBox=\"0 0 680 292\" width=\"100%\" role=\"img\" aria-label=\"Harness 四模块关系图\">\n        <title>Harness 四模块关系</title>\n        <desc>AgentHarness 居中调度：向上要 Agent 决策，向下读写 AgentState，左右分别是 Tool Registry 与 Tool Executor</desc>\n        <defs>\n          <marker id=\"p1-ah1\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"6\" markerHeight=\"6\" orient=\"auto-start-reverse\">\n            <path d=\"M2 1L8 5L2 9\" fill=\"none\" stroke=\"context-stroke\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>\n          </marker>\n        </defs>\n\n        <rect x=\"250\" y=\"24\" width=\"180\" height=\"48\" rx=\"8\" fill=\"var(--card)\" stroke=\"var(--border)\"/>\n        <text x=\"340\" y=\"42\" text-anchor=\"middle\" dominant-baseline=\"central\" font-size=\"13\" font-weight=\"500\" fill=\"var(--fg)\">Agent 决策函数</text>\n        <text x=\"340\" y=\"59\" text-anchor=\"middle\" dominant-baseline=\"central\" font-size=\"11.5\" fill=\"var(--fg3)\">mock_agent → 之后换成 LLM</text>\n\n        <rect x=\"30\" y=\"118\" width=\"160\" height=\"56\" rx=\"8\" fill=\"var(--card)\" stroke=\"var(--border)\"/>\n        <text x=\"110\" y=\"138\" text-anchor=\"middle\" dominant-baseline=\"central\" font-size=\"13\" font-weight=\"500\" fill=\"var(--fg)\">Tool Registry</text>\n        <text x=\"110\" y=\"157\" text-anchor=\"middle\" dominant-baseline=\"central\" font-size=\"11.5\" fill=\"var(--fg3)\">注册 / 查找 / 列出</text>\n\n        <rect x=\"250\" y=\"110\" width=\"180\" height=\"72\" rx=\"10\" fill=\"var(--accent-soft)\" stroke=\"var(--accent-border)\"/>\n        <text x=\"340\" y=\"136\" text-anchor=\"middle\" dominant-baseline=\"central\" font-size=\"14\" font-weight=\"600\" fill=\"var(--accent)\">AgentHarness</text>\n        <text x=\"340\" y=\"158\" text-anchor=\"middle\" dominant-baseline=\"central\" font-size=\"11.5\" fill=\"var(--fg2)\">Execution Loop 执行循环</text>\n\n        <rect x=\"490\" y=\"118\" width=\"160\" height=\"56\" rx=\"8\" fill=\"var(--card)\" stroke=\"var(--border)\"/>\n        <text x=\"570\" y=\"138\" text-anchor=\"middle\" dominant-baseline=\"central\" font-size=\"13\" font-weight=\"500\" fill=\"var(--fg)\">Tool Executor</text>\n        <text x=\"570\" y=\"157\" text-anchor=\"middle\" dominant-baseline=\"central\" font-size=\"11.5\" fill=\"var(--fg3)\">按名称 + 参数执行</text>\n\n        <rect x=\"250\" y=\"224\" width=\"180\" height=\"48\" rx=\"8\" fill=\"var(--card)\" stroke=\"var(--border)\"/>\n        <text x=\"340\" y=\"242\" text-anchor=\"middle\" dominant-baseline=\"central\" font-size=\"13\" font-weight=\"500\" fill=\"var(--fg)\">AgentState</text>\n        <text x=\"340\" y=\"259\" text-anchor=\"middle\" dominant-baseline=\"central\" font-size=\"11.5\" fill=\"var(--fg3)\">任务 / 消息 / 结果 / 状态</text>\n\n        <g stroke=\"var(--fg2)\" stroke-width=\"1.2\" fill=\"none\">\n          <path d=\"M340 74 V106\" marker-start=\"url(#p1-ah1)\" marker-end=\"url(#p1-ah1)\"/>\n          <path d=\"M248 146 H194\" marker-start=\"url(#p1-ah1)\" marker-end=\"url(#p1-ah1)\"/>\n          <path d=\"M432 146 H486\" marker-start=\"url(#p1-ah1)\" marker-end=\"url(#p1-ah1)\"/>\n          <path d=\"M340 184 V220\" marker-start=\"url(#p1-ah1)\" marker-end=\"url(#p1-ah1)\"/>\n        </g>\n        <g font-size=\"11\" fill=\"var(--fg3)\">\n          <text x=\"350\" y=\"88\">action 决策</text>\n          <text x=\"330\" y=\"88\" text-anchor=\"end\">state + 工具清单</text>\n          <text x=\"220\" y=\"138\" text-anchor=\"middle\">查 / 列</text>\n          <text x=\"460\" y=\"138\" text-anchor=\"middle\">执行</text>\n          <text x=\"350\" y=\"204\">读写状态</text>\n        </g>\n      </svg>\n      <p class=\"mini\" style=\"margin:6px 0 0\">分工：<b>LLM 负责思考决策</b>，<b>Tools 提供外部能力</b>，<b>Harness 控制整个执行过程</b>，<b>State 记录上下文与结果</b>。</p>\n    </div>\n  </section>\n\n  <!-- ============ 01 ============ -->\n  <section id=\"p1-s1\">\n    <h2><span class=\"num\">01</span>项目目录设计</h2>\n    <pre class=\"tree\">ai-agent-harness/\n├── main.py            # 程序入口，接收用户任务\n├── harness.py         # Harness 核心运行框架（Registry / Executor / Loop）\n├── state.py           # 管理 Agent 运行状态\n└── tools/\n    ├── __init__.py\n    ├── calculator.py  # 工具：数学计算\n    └── search.py      # 工具：模拟搜索</pre>\n    <div class=\"note\">四个文件对应四个模块，<b>一个文件一个职责</b>：想加新工具只动 <code class=\"inline\">tools/</code>，想改循环策略只动 <code class=\"inline\">harness.py</code>，互不牵连。</div>\n  </section>\n\n  <!-- ============ 02 ============ -->\n  <section id=\"p1-s2\">\n    <h2><span class=\"num\">02</span>模块一：Tool Registry（工具注册）</h2>\n    <p>我们希望 Agent 会算术、搜论文、查天气、读文件、分析 CSV。但<b>不要把这些功能直接写进 Agent</b>，而是每个功能封装成独立工具，再注册进工具管理器——这样工具可插拔、可替换、Agent 逻辑保持干净。</p>\n    <pre class=\"code\" data-code=\"registry\"></pre>\n\n    <table>\n      <tr><th>方法</th><th>作用</th></tr>\n      <tr><td><code class=\"inline\">__init__()</code></td><td>创建工具字典 <code class=\"inline\">self.tools = {}</code></td></tr>\n      <tr><td><code class=\"inline\">register()</code></td><td>把工具存成 <code class=\"inline\">{name: {\"function\": func, \"description\": ...}}</code></td></tr>\n      <tr><td><code class=\"inline\">get_tool()</code></td><td>按名称查找，用 <code class=\"inline\">.get()</code> → 找不到返回 <code class=\"inline\">None</code>，不报错</td></tr>\n      <tr><td><code class=\"inline\">list_tools()</code></td><td>字典推导式，返回 <code class=\"inline\">{name: description}</code>，用来喂给 LLM 告诉它「你有哪些工具」</td></tr>\n    </table>\n\n    <div class=\"demo\">\n      <div class=\"demo-h\"><span class=\"pill\">动手试试</span>点按钮操作 <code class=\"inline\">registry.tools</code>，看字典怎么变</div>\n      <div class=\"btns\" id=\"p1-regBtns\"></div>\n      <div class=\"two\">\n        <div class=\"pane\">\n          <h4>self.tools 当前内容</h4>\n          <div id=\"p1-regTools\"></div>\n        </div>\n        <div class=\"pane\">\n          <h4>调用结果 / 控制台输出</h4>\n          <div class=\"log\" id=\"p1-regOut\"></div>\n        </div>\n      </div>\n    </div>\n\n    <h3>创建第一个工具：计算器</h3>\n    <pre class=\"code\" data-code=\"calculator\"></pre>\n    <pre class=\"code\" data-code=\"search\"></pre>\n    <p class=\"mini\">搜索工具目前是模拟返回，后续可换成真实搜索 API——<b>替换工具内部实现，Registry / Executor 一行都不用改</b>。</p>\n  </section>\n\n  <!-- ============ 03 ============ -->\n  <section id=\"p1-s3\">\n    <h2><span class=\"num\">03</span>模块二：Tool Calling（工具调用）</h2>\n    <p>注册只是让系统「知道有哪些工具」，还需要一个执行器真正去调。Agent 决策产出这样一条指令：</p>\n    <pre class=\"code\" data-code=\"action_json\"></pre>\n    <p>Harness 要完成 6 件事：按名称查工具 → 取出 Python 函数 → 传参数 → 执行 → 拿结果 → 把结果交回 Agent。</p>\n    <pre class=\"code\" data-code=\"executor\"></pre>\n\n    <h3>核心只有一行：<code class=\"inline\">func(**arguments)</code></h3>\n    <p><code class=\"inline\">**</code> 把字典解包成关键字参数：<code class=\"inline\">{\"a\":10,\"b\":20,\"operation\":\"add\"}</code> → <code class=\"inline\">calculator(a=10, b=20, operation=\"add\")</code>。正因如此，<b>一个通用执行器就能调用所有工具</b>，不必为每个工具写调用逻辑。</p>\n\n    <div class=\"demo\">\n      <div class=\"demo-h\"><span class=\"pill\">动手试试</span>改参数，看 <code class=\"inline\">**</code> 解包与执行器返回结构</div>\n      <div class=\"ctrl\">\n        <label class=\"mini\">a <input id=\"p1-uA\" type=\"number\" value=\"100\" style=\"width:80px\"></label>\n        <label class=\"mini\">b <input id=\"p1-uB\" type=\"number\" value=\"200\" style=\"width:80px\"></label>\n        <label class=\"mini\">operation\n          <select id=\"p1-uOp\">\n            <option value=\"add\">add</option>\n            <option value=\"subtract\">subtract</option>\n            <option value=\"multiply\">multiply</option>\n            <option value=\"divide\">divide</option>\n          </select>\n        </label>\n        <button class=\"btn\" id=\"p1-uUnknown\">执行不存在的工具 weather</button>\n      </div>\n      <div class=\"log\" id=\"p1-uOut\"></div>\n    </div>\n\n    <div class=\"note warn\"><b>两个容易忽略的细节：</b>\n      <ul style=\"margin:6px 0 0\">\n        <li>工具函数抛异常（如除数为 0）会被 <code class=\"inline\">except Exception</code> 兜住，转成 <code class=\"inline\">{\"success\": False, \"error\": ...}</code>，主循环不会崩。</li>\n        <li>但「工具不存在」的 <code class=\"inline\">raise ValueError</code> 写在 <b>try 之前</b>，不会被包装，会直接向上抛——LLM 幻觉出一个不存在的工具名时，循环会中断。</li>\n      </ul>\n    </div>\n  </section>\n\n  <!-- ============ 04 ============ -->\n  <section id=\"p1-s4\">\n    <h2><span class=\"num\">04</span>模块三：State Manager（状态管理）</h2>\n    <p>假设任务是「先计算 100 + 200，再根据结果生成一段说明」。Agent 必须记住 5 件事：最初的任务、第一次调用的参数、第一次的执行结果、当前执行到第几步、最终生成的回答。这些全部存在状态对象里。</p>\n    <pre class=\"code\" data-code=\"state\"></pre>\n\n    <h3>方法 → 字段：谁改哪一格</h3>\n    <div class=\"card\">\n      <svg viewBox=\"0 0 680 482\" width=\"100%\" role=\"img\" aria-label=\"AgentState 方法与字段的读写关系\">\n        <title>AgentState 方法到字段的读写关系</title>\n        <desc>左侧五个方法分别修改右侧内部字段，底部 to_dict 只读导出全部字段</desc>\n        <defs>\n          <marker id=\"p1-ah2\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"6\" markerHeight=\"6\" orient=\"auto-start-reverse\">\n            <path d=\"M2 1L8 5L2 9\" fill=\"none\" stroke=\"context-stroke\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>\n          </marker>\n        </defs>\n\n        <text x=\"40\" y=\"34\" font-size=\"12\" fill=\"var(--fg3)\">写入方法（改状态）</text>\n        <text x=\"300\" y=\"34\" font-size=\"12\" fill=\"var(--fg3)\">实例字段（存数据）</text>\n\n        <g fill=\"var(--accent-soft)\" stroke=\"var(--accent-border)\">\n          <rect x=\"40\" y=\"84\" width=\"200\" height=\"52\" rx=\"8\"/>\n          <rect x=\"40\" y=\"140\" width=\"200\" height=\"52\" rx=\"8\"/>\n          <rect x=\"40\" y=\"196\" width=\"200\" height=\"52\" rx=\"8\"/>\n          <rect x=\"40\" y=\"252\" width=\"200\" height=\"52\" rx=\"8\"/>\n          <rect x=\"40\" y=\"316\" width=\"200\" height=\"52\" rx=\"8\"/>\n        </g>\n        <g font-family=\"var(--mono)\" font-size=\"13\" fill=\"var(--fg)\">\n          <text x=\"54\" y=\"104\" dominant-baseline=\"central\">__init__(task)</text>\n          <text x=\"54\" y=\"160\" dominant-baseline=\"central\">add_message(r, c)</text>\n          <text x=\"54\" y=\"216\" dominant-baseline=\"central\" font-size=\"12.5\">add_tool_result(res)</text>\n          <text x=\"54\" y=\"272\" dominant-baseline=\"central\">finish(answer)</text>\n          <text x=\"54\" y=\"336\" dominant-baseline=\"central\">fail(reason)</text>\n        </g>\n        <g font-size=\"12\" fill=\"var(--fg2)\">\n          <text x=\"54\" y=\"123\" dominant-baseline=\"central\">建档：6 个字段全部赋初值</text>\n          <text x=\"54\" y=\"179\" dominant-baseline=\"central\">往对话列表末尾追加一条</text>\n          <text x=\"54\" y=\"235\" dominant-baseline=\"central\">往工具记录末尾追加一条</text>\n          <text x=\"54\" y=\"291\" dominant-baseline=\"central\">正常结束：status → completed</text>\n          <text x=\"54\" y=\"355\" dominant-baseline=\"central\">异常终止：status → failed</text>\n        </g>\n\n        <rect x=\"300\" y=\"48\" width=\"340\" height=\"320\" rx=\"16\" fill=\"var(--card)\" stroke=\"var(--border)\"/>\n        <g stroke=\"var(--border)\">\n          <line x1=\"300\" y1=\"132\" x2=\"640\" y2=\"132\"/>\n          <line x1=\"300\" y1=\"176\" x2=\"640\" y2=\"176\"/>\n          <line x1=\"300\" y1=\"220\" x2=\"640\" y2=\"220\"/>\n          <line x1=\"300\" y1=\"264\" x2=\"640\" y2=\"264\"/>\n          <line x1=\"300\" y1=\"308\" x2=\"640\" y2=\"308\"/>\n        </g>\n        <g font-family=\"var(--mono)\" font-size=\"13\" fill=\"var(--fg)\">\n          <text x=\"316\" y=\"110\" dominant-baseline=\"central\">task</text>\n          <text x=\"316\" y=\"154\" dominant-baseline=\"central\">messages</text>\n          <text x=\"316\" y=\"198\" dominant-baseline=\"central\">tool_results</text>\n          <text x=\"316\" y=\"242\" dominant-baseline=\"central\">step</text>\n          <text x=\"316\" y=\"286\" dominant-baseline=\"central\">status</text>\n          <text x=\"316\" y=\"330\" dominant-baseline=\"central\">final_answer</text>\n        </g>\n        <g font-size=\"12\" fill=\"var(--fg2)\">\n          <text x=\"404\" y=\"110\" dominant-baseline=\"central\">初始任务字符串（只读存档）</text>\n          <text x=\"404\" y=\"154\" dominant-baseline=\"central\">对话列表，首条 = user 的 task</text>\n          <text x=\"436\" y=\"198\" dominant-baseline=\"central\">[ ] 工具返回累积</text>\n          <text x=\"404\" y=\"242\" dominant-baseline=\"central\">0</text>\n          <text x=\"624\" y=\"242\" text-anchor=\"end\" dominant-baseline=\"central\" fill=\"var(--warn)\">类内无方法改它，靠外部循环自增</text>\n          <text x=\"404\" y=\"286\" dominant-baseline=\"central\">\"running\"</text>\n          <text x=\"624\" y=\"286\" text-anchor=\"end\" dominant-baseline=\"central\">→ completed / failed</text>\n          <text x=\"436\" y=\"330\" dominant-baseline=\"central\">None</text>\n          <text x=\"624\" y=\"330\" text-anchor=\"end\" dominant-baseline=\"central\">终态时写入答案或原因</text>\n        </g>\n\n        <g fill=\"none\" stroke=\"var(--fg2)\" stroke-width=\"1.2\">\n          <path d=\"M240 110 H298\" marker-end=\"url(#p1-ah2)\"/>\n          <path d=\"M240 166 H272 V154 H298\" marker-end=\"url(#p1-ah2)\"/>\n          <path d=\"M240 222 H272 V198 H298\" marker-end=\"url(#p1-ah2)\"/>\n          <path d=\"M240 290 H258\"/>\n          <path d=\"M240 342 H258 V290\"/>\n          <path d=\"M258 286 H298\" marker-end=\"url(#p1-ah2)\"/>\n          <path d=\"M258 330 H298\" marker-end=\"url(#p1-ah2)\"/>\n        </g>\n\n        <rect x=\"360\" y=\"418\" width=\"280\" height=\"44\" rx=\"8\" fill=\"var(--muted)\" stroke=\"var(--border)\" stroke-dasharray=\"4 3\"/>\n        <text x=\"500\" y=\"441\" text-anchor=\"middle\" dominant-baseline=\"central\" font-family=\"var(--mono)\" font-size=\"13\" fill=\"var(--fg)\">to_dict() → 打包全部 6 个字段</text>\n        <path d=\"M500 368 V414\" fill=\"none\" stroke=\"var(--fg2)\" stroke-width=\"1.2\" stroke-dasharray=\"4 3\" marker-end=\"url(#p1-ah2)\"/>\n        <text x=\"488\" y=\"394\" text-anchor=\"end\" font-size=\"12\" fill=\"var(--fg3)\">只读快照，不改字段</text>\n      </svg>\n    </div>\n\n    <div class=\"demo\">\n      <div class=\"demo-h\"><span class=\"pill\">动手试试</span>逐步走一遍：外部循环每一步改了记事本的哪几格（蓝框 = 本步刚改）</div>\n      <div class=\"btns\" id=\"p1-scTabs\"></div>\n      <div class=\"btns\" id=\"p1-stBtns\"></div>\n      <div class=\"two\">\n        <div class=\"pane\">\n          <h4 id=\"p1-stTitle\"></h4>\n          <p id=\"p1-stStory\" style=\"font-size:13.5px;margin:0 0 10px\"></p>\n          <pre class=\"code\" id=\"p1-stCode\" style=\"font-size:12px\"></pre>\n          <div id=\"p1-stWarn\"></div>\n        </div>\n        <div class=\"pane\">\n          <h4>AgentState 当前快照</h4>\n          <div id=\"p1-stFields\"></div>\n        </div>\n      </div>\n    </div>\n\n    <div class=\"note warn\"><b>两个坑：</b>\n      <ul style=\"margin:6px 0 0\">\n        <li><code class=\"inline\">step</code> 没有任何方法维护，必须由外部循环手动 <code class=\"inline\">state.step += 1</code>。</li>\n        <li><code class=\"inline\">to_dict()</code> 返回的 <code class=\"inline\">messages</code>、<code class=\"inline\">tool_results</code> 是<b>原列表引用</b>（浅拷贝），外部改了会影响实例；要真快照得 <code class=\"inline\">copy.deepcopy</code>。</li>\n        <li>状态目前只在内存里，程序结束即丢失；后续可换 SQLite / Redis 持久化。</li>\n      </ul>\n    </div>\n  </section>\n\n  <!-- ============ 05 ============ -->\n  <section id=\"p1-s5\">\n    <h2><span class=\"num\">05</span>模块四：Execution Loop（执行循环）</h2>\n    <p>这是整个 Harness 最重要的模块。Agent 不是调一次工具就结束，而是<b>要根据工具执行结果继续判断下一步</b>。</p>\n    <pre class=\"code\" data-code=\"harness\"></pre>\n    <p><code class=\"inline\">self.agent</code> 是一个<b>决策函数</b>：输入 <code class=\"inline\">(state, 可用工具清单)</code>，输出一条动作 <code class=\"inline\">{\"type\": \"tool_call\" | \"final\", ...}</code>。第一阶段先用模拟 Agent 测试 Harness，下一阶段再换成真正的大语言模型。</p>\n\n    <div class=\"demo\">\n      <div class=\"demo-h\"><span class=\"pill\">动手试试</span>单步执行 <code class=\"inline\">run()</code>：左侧高亮当前行，右侧看状态与控制台</div>\n      <div class=\"ctrl\">\n        <button class=\"btn\" id=\"p1-lpPrev\">← 上一步</button>\n        <button class=\"btn primary\" id=\"p1-lpNext\">下一步 →</button>\n        <button class=\"btn\" id=\"p1-lpPlay\">自动播放</button>\n        <button class=\"btn\" id=\"p1-lpReset\">重置</button>\n        <label class=\"mini\">max_steps\n          <select id=\"p1-lpMax\">\n            <option value=\"10\">10（正常）</option>\n            <option value=\"2\">2（刚好够用）</option>\n            <option value=\"1\">1（触发超限）</option>\n          </select>\n        </label>\n        <span class=\"mini\" id=\"p1-lpPos\"></span>\n      </div>\n      <div class=\"two\">\n        <div class=\"pane\">\n          <h4>run() 精简版（行号对应高亮）</h4>\n          <div class=\"loopcode\" id=\"p1-lpCode\"></div>\n        </div>\n        <div class=\"pane\">\n          <h4>这一步在做什么</h4>\n          <p id=\"p1-lpNote\" style=\"font-size:13.5px;margin:0 0 10px\"></p>\n          <h4>关键状态</h4>\n          <div class=\"kv\" id=\"p1-lpState\" style=\"margin-bottom:10px\"></div>\n          <h4>控制台输出</h4>\n          <div class=\"log\" id=\"p1-lpLog\"></div>\n        </div>\n      </div>\n    </div>\n\n    <div class=\"note\"><b>为什么必须有 <code class=\"inline\">max_steps</code>：</b>LLM 可能反复要求调工具、永远不给 <code class=\"inline\">final</code>。步数上限是死循环的唯一兜底——把上面下拉框调到 <b>1</b> 就能看到 <code class=\"inline\">state.fail(\"超过最大执行步数\")</code> 如何让循环停下。</div>\n  </section>\n\n  <!-- ============ 06 ============ -->\n  <section id=\"p1-s6\">\n    <h2><span class=\"num\">06</span>完整运行：main.py</h2>\n    <p>把四个模块组合起来。为了暂时不依赖 API Key，先用一个纯 <code class=\"inline\">if</code> 判断的模拟 Agent：</p>\n    <pre class=\"code\" data-code=\"main\"></pre>\n    <p>在项目根目录执行 <code class=\"inline\">python main.py</code>，预期输出：</p>\n    <pre class=\"code\" data-code=\"output\"></pre>\n    <div class=\"note ok\"><b>为什么是两步：</b>第 1 轮 Agent 决定调计算器 → Harness 执行得到 300；第 2 轮 Agent 读到 <code class=\"inline\">tool_results</code> 已有结果 → 直接返回 <code class=\"inline\">final</code> → Harness 调 <code class=\"inline\">state.finish()</code> 把状态改成 <code class=\"inline\">completed</code>，循环条件失效退出。</div>\n  </section>\n\n  <!-- ============ 07 ============ -->\n  <section id=\"p1-s7\">\n    <h2><span class=\"num\">07</span>总结与生产级待补</h2>\n    <table>\n      <tr><th>核心概念</th><th>你实现了什么</th></tr>\n      <tr><td>Harness</td><td>Agent 的运行控制框架</td></tr>\n      <tr><td>Tool Registry</td><td>工具注册和管理</td></tr>\n      <tr><td>Tool Executor</td><td>工具查找和执行（<code class=\"inline\">func(**arguments)</code>）</td></tr>\n      <tr><td>Execution Loop</td><td>Agent 多轮执行循环 + 步数上限</td></tr>\n      <tr><td>State Manager</td><td>Agent 状态管理（6 个字段）</td></tr>\n    </table>\n\n    <h3>最重要的架构认识：Harness ≠ LLM</h3>\n    <ul>\n      <li><b>LLM</b> 负责思考和决策。</li>\n      <li><b>Tools</b> 负责提供外部能力。</li>\n      <li><b>Harness</b> 负责控制整个执行过程。</li>\n      <li><b>State</b> 负责记录执行过程中的上下文和结果。</li>\n    </ul>\n\n    <h3>教学版 vs 生产级：还缺什么</h3>\n    <ul>\n      <li><b>JSON Schema 参数校验</b>：模型可能生成不合法参数（缺字段、类型错），现在会直接 <code class=\"inline\">TypeError</code>。</li>\n      <li><b>工具权限控制</b>：现在任何工具都能被调，删文件、发请求这类危险操作没有闸门。</li>\n      <li><b>超时机制</b>：工具卡死会拖死整个循环。</li>\n      <li><b>异常恢复</b>：失败后没有重试 / 回退策略。</li>\n      <li><b>日志记录</b>：目前只有 <code class=\"inline\">print</code>，无法审计与回放。</li>\n    </ul>\n\n    <div class=\"note warn\"><b>接真 LLM 前必改的两处简化：</b>\n      <ul style=\"margin:6px 0 0\">\n        <li>原文 <code class=\"inline\">state.add_message(\"tool\", result)</code> 传的 <b>content 是 dict</b>，而主流接口要求字符串（OpenAI 兼容接口还要 <code class=\"inline\">tool_call_id</code>）。</li>\n        <li>原文<b>没有把 assistant 的工具请求写进 <code class=\"inline\">messages</code></b>，真实对话里模型需要看到自己上一步要了什么，否则会重复或跑偏。</li>\n      </ul>\n    </div>\n  </section>\n\n  <!-- ============ 08 ============ -->\n  <section id=\"p1-s8\">\n    <h2><span class=\"num\">08</span>自测 5 题</h2>\n    <p class=\"mini\">点选项立即判分，答错的题会显示解析。</p>\n    <div class=\"score\" id=\"p1-qzScore\"></div>\n    <div id=\"p1-qzList\"></div>\n  </section>",
    init: function(rootEl, document, onQuizUpdate, savedQuiz) {
/* ================= 代码片段（原文，缩进规范化） ================= */
const CODES = {
  registry: String.raw`class ToolRegistry:
    """工具注册中心"""

    def __init__(self):
        self.tools = {}

    def register(self, name, func, description=""):
        """注册工具"""
        self.tools[name] = {
            "function": func,
            "description": description
        }
        print(f"[Registry] 注册工具: {name}")

    def get_tool(self, name):
        """获取工具"""
        return self.tools.get(name)

    def list_tools(self):
        """列出所有工具"""
        return {
            name: info["description"]
            for name, info in self.tools.items()
        }`,

  calculator: String.raw`# tools/calculator.py
def calculator(a: float, b: float, operation: str):
    """简单计算器"""
    if operation == "add":
        return a + b
    elif operation == "subtract":
        return a - b
    elif operation == "multiply":
        return a * b
    elif operation == "divide":
        if b == 0:
            raise ValueError("除数不能为零")
        return a / b
    else:
        raise ValueError("不支持的运算类型")`,

  search: String.raw`# tools/search.py
def search(query: str):
    """模拟搜索工具"""
    return {
        "query": query,
        "results": [
            f"搜索结果1：{query}相关资料",
            f"搜索结果2：{query}相关论文",
            f"搜索结果3：{query}相关技术"
        ]
    }`,

  action_json: String.raw`{
  "tool": "calculator",
  "arguments": {"a": 10, "b": 20, "operation": "add"}
}`,

  executor: String.raw`class ToolExecutor:
    """工具执行器"""

    def __init__(self, registry):
        self.registry = registry

    def execute(self, tool_name, arguments):
        """执行指定工具"""
        tool = self.registry.get_tool(tool_name)
        if tool is None:
            raise ValueError(f"工具不存在: {tool_name}")

        func = tool["function"]

        try:
            result = func(**arguments)
            print(f"[Executor] 执行工具: {tool_name}")
            print(f"[Executor] 执行结果: {result}")
            return {
                "success": True,
                "tool": tool_name,
                "result": result
            }
        except Exception as e:
            return {
                "success": False,
                "tool": tool_name,
                "error": str(e)
            }`,

  state: String.raw`# state.py
class AgentState:
    """Agent 运行状态"""

    def __init__(self, task):
        self.task = task
        self.messages = [
            {"role": "user", "content": task}
        ]
        self.tool_results = []
        self.step = 0
        self.status = "running"
        self.final_answer = None

    def add_message(self, role, content):
        self.messages.append({"role": role, "content": content})

    def add_tool_result(self, result):
        self.tool_results.append(result)

    def finish(self, answer):
        self.final_answer = answer
        self.status = "completed"

    def fail(self, reason):
        self.final_answer = reason
        self.status = "failed"

    def to_dict(self):
        return {
            "task": self.task,
            "messages": self.messages,
            "tool_results": self.tool_results,
            "step": self.step,
            "status": self.status,
            "final_answer": self.final_answer
        }`,

  harness: String.raw`from state import AgentState


class AgentHarness:
    """Agent Harness 核心执行框架"""

    def __init__(self, agent, max_steps=10):
        self.registry = ToolRegistry()
        self.executor = ToolExecutor(self.registry)
        self.agent = agent
        self.max_steps = max_steps

    def register_tool(self, name, func, description=""):
        self.registry.register(name, func, description)

    def run(self, task):
        """执行 Agent 任务"""
        state = AgentState(task)
        print("\n========== Agent 开始运行 ==========")

        while state.status == "running":
            # 1. 检查最大执行次数
            if state.step >= self.max_steps:
                state.fail("超过最大执行步数")
                break

            state.step += 1
            print(f"\n[Harness] Step {state.step}")

            # 2. Agent 分析任务
            action = self.agent(state, self.registry.list_tools())

            # 3. 判断 Agent 的决策
            if action["type"] == "tool_call":
                tool_name = action["tool"]
                arguments = action.get("arguments", {})

                # 4. 执行工具
                result = self.executor.execute(tool_name, arguments)

                # 5. 保存工具结果
                state.add_tool_result(result)
                state.add_message("tool", result)

            elif action["type"] == "final":
                # 6. 生成最终结果
                state.finish(action["content"])

            else:
                state.fail("未知的 Agent 动作类型")

        print("\n========== Agent 执行结束 ==========")
        return state.to_dict()`,

  main: String.raw`from harness import AgentHarness
from tools.calculator import calculator
from tools.search import search


def mock_agent(state, available_tools):
    """模拟 Agent 的决策过程（之后替换为真正的 LLM）"""
    task = state.task

    # 已经有工具结果，就生成最终回答
    if state.tool_results:
        result = state.tool_results[-1]
        if result["success"]:
            return {
                "type": "final",
                "content": f"任务完成，工具返回结果：{result['result']}"
            }
        return {
            "type": "final",
            "content": f"工具执行失败：{result['error']}"
        }

    # 根据任务决定调用什么工具
    if "计算" in task:
        return {
            "type": "tool_call",
            "tool": "calculator",
            "arguments": {"a": 100, "b": 200, "operation": "add"}
        }
    elif "搜索" in task:
        return {
            "type": "tool_call",
            "tool": "search",
            "arguments": {"query": task}
        }

    # 不需要工具
    return {"type": "final", "content": "这是一个不需要工具的普通任务。"}


if __name__ == "__main__":
    # 1. 创建 Harness
    harness = AgentHarness(agent=mock_agent, max_steps=10)

    # 2. 注册工具
    harness.register_tool("calculator", calculator, "数学计算工具")
    harness.register_tool("search", search, "信息搜索工具")

    # 3. 执行任务
    result = harness.run("计算 100 + 200")

    # 4. 输出结果
    print("\n最终运行状态：")
    print(result)`,

  output: String.raw`[Registry] 注册工具: calculator
[Registry] 注册工具: search

========== Agent 开始运行 ==========

[Harness] Step 1
[Executor] 执行工具: calculator
[Executor] 执行结果: 300

[Harness] Step 2

========== Agent 执行结束 ==========

最终运行状态：
{
    'task': '计算 100 + 200',
    'step': 2,
    'status': 'completed',
    'final_answer': '任务完成，工具返回结果：300'
}`
};

/* ================= 语法高亮 ================= */
function esc(s){ return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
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

/* ================= 模块一：Registry 演示 ================= */
(function(){
  const reg = {};
  const tools = {
    calculator: { fn: 'calculator', desc: '数学计算工具' },
    search:     { fn: 'search',     desc: '信息搜索工具' },
    read_file:  { fn: 'read_file',  desc: '读取本地文件' }
  };
  const actions = [
    { label: 'register("calculator", …)', run: function(){
        reg.calculator = tools.calculator;
        return '[Registry] 注册工具: calculator';
      } },
    { label: 'register("search", …)', run: function(){
        reg.search = tools.search;
        return '[Registry] 注册工具: search';
      } },
    { label: 'register("read_file", …)', run: function(){
        reg.read_file = tools.read_file;
        return '[Registry] 注册工具: read_file';
      } },
    { label: 'get_tool("calculator")', run: function(){
        const t = reg['calculator'];
        return t ? '→ {"function": <' + t.fn + '>, "description": "' + t.desc + '"}'
                 : '→ None（.get() 找不到返回 None，不抛错）';
      } },
    { label: 'get_tool("weather")', run: function(){
        const t = reg['weather'];
        return t ? '→ 已找到' : '→ None（工具未注册）';
      } },
    { label: 'list_tools()', run: function(){
        const names = Object.keys(reg);
        if (!names.length) return '→ {}（还没有工具）';
        return '→ {' + names.map(function(n){ return '"' + n + '": "' + reg[n].desc + '"'; }).join(', ') + '}';
      } },
    { label: '清空', run: function(){
        Object.keys(reg).forEach(function(k){ delete reg[k]; });
        return '已清空 self.tools';
      } }
  ];
  const btns = document.getElementById('regBtns');
  const outEl = document.getElementById('regOut');
  const toolsEl = document.getElementById('regTools');
  let logLines = [];

  function renderTools(){
    const names = Object.keys(reg);
    if (!names.length) {
      toolsEl.innerHTML = '<div class="mini">（空字典 {}）</div>';
      return;
    }
    toolsEl.innerHTML = names.map(function(n){
      return '<div class="frow"><div class="fname">' + n + '</div>' +
        '<div class="fval">{"function": &lt;' + reg[n].fn + '&gt;, "description": "' + reg[n].desc + '"}</div></div>';
    }).join('');
  }
  actions.forEach(function(a){
    const b = document.createElement('button');
    b.className = 'btn';
    b.textContent = a.label;
    b.onclick = function(){
      logLines.push(a.label + '\n  ' + a.run());
      if (logLines.length > 6) logLines.shift();
      outEl.textContent = logLines.join('\n');
      renderTools();
    };
    btns.appendChild(b);
  });
  outEl.textContent = '点上面的按钮试试……';
  renderTools();
})();

/* ================= 模块二：**arguments 解包演示 ================= */
(function(){
  const aEl = document.getElementById('uA');
  const bEl = document.getElementById('uB');
  const opEl = document.getElementById('uOp');
  const out = document.getElementById('uOut');

  function render(){
    const a = parseFloat(aEl.value || '0');
    const b = parseFloat(bEl.value || '0');
    const op = opEl.value;
    const args = '{"a": ' + a + ', "b": ' + b + ', "operation": "' + op + '"}';
    const lines = [];
    lines.push('arguments = ' + args);
    lines.push('');
    lines.push('func(**arguments)  ≡  calculator(a=' + a + ', b=' + b + ', operation="' + op + '")');
    lines.push('');
    let ret;
    if (op === 'divide' && b === 0) {
      ret = '工具函数抛 ValueError("除数不能为零")，被 except 兜住 →\n' +
            '{"success": false, "tool": "calculator", "error": "除数不能为零"}';
    } else {
      const v = op === 'add' ? a + b : op === 'subtract' ? a - b : op === 'multiply' ? a * b : a / b;
      ret = '[Executor] 执行工具: calculator\n[Executor] 执行结果: ' + v +
            '\n{"success": true, "tool": "calculator", "result": ' + v + '}';
    }
    lines.push(ret);
    out.textContent = lines.join('\n');
  }
  [aEl, bEl, opEl].forEach(function(el){ el.addEventListener('input', render); el.addEventListener('change', render); });
  document.getElementById('uUnknown').onclick = function(){
    out.textContent =
      'executor.execute("weather", {})\n\n' +
      'tool = registry.get_tool("weather")  → None\n' +
      'if tool is None: raise ValueError("工具不存在: weather")\n\n' +
      '注意：这行 raise 在 try 之外，异常直接向上抛，不会被包成 {"success": false, ...}。';
  };
  render();
})();

/* ================= 模块三：状态 stepper ================= */
(function(){
  const SCENES = {
    calc: {
      name: '场景 A · 原文示例「计算 100 + 200」',
      steps: [
        {
          title: '外部：state = AgentState("计算 100 + 200")',
          story: '主循环建档：task 存原话，messages 首条就是 user 任务，status 标为 running。此刻工具结果、步数、答案都是空的。',
          code: ['state = AgentState("计算 100 + 200")', '# while state.status == "running":  条件成立，进入循环'].join('\n'),
          changed: ['task', 'messages', 'status'],
          vals: { task: '"计算 100 + 200"', messages: ['[user] 计算 100 + 200'], tool_results: '[]', step: '0', status: '"running"', final_answer: 'None' }
        },
        {
          title: '第 1 轮：agent 决定调工具',
          story: 'mock_agent 看到任务里有「计算」，返回一条 tool_call 动作。原文这一步只做了 step += 1，并没有把 assistant 的决策写进 messages。',
          code: ['state.step += 1', 'action = self.agent(state, self.registry.list_tools())', '# → {"type": "tool_call", "tool": "calculator", "arguments": {...}}'].join('\n'),
          changed: ['step'],
          warn: '简化点：assistant 的工具请求没进 messages。接真 LLM 时要保留这条消息，否则模型看不到自己上一步要了什么。',
          vals: { task: '"计算 100 + 200"', messages: ['[user] 计算 100 + 200'], tool_results: '[]', step: '1', status: '"running"', final_answer: 'None' }
        },
        {
          title: '执行工具并回填两笔',
          story: '执行器解包参数调用函数得到 300。结果记两笔：tool_results 留档，messages 追加一条 role=tool 让下一轮 LLM 能读到。',
          code: ['result = self.executor.execute("calculator", arguments)', 'state.add_tool_result(result)', 'state.add_message("tool", result)'].join('\n'),
          changed: ['tool_results', 'messages'],
          vals: { task: '"计算 100 + 200"',
                  messages: ['[user] 计算 100 + 200', '[tool] {"success": true, "tool": "calculator", "result": 300}'],
                  tool_results: ['{"success": true, "tool": "calculator", "result": 300}'],
                  step: '1', status: '"running"', final_answer: 'None' }
        },
        {
          title: '第 2 轮：agent 读结果给答案 → finish',
          story: 'mock_agent 发现 tool_results 非空，直接返回 final。Harness 调 finish：final_answer 填答案、status 改成 completed，step 变成 2。',
          code: ['state.step += 1', 'action = self.agent(state, ...)   # → {"type": "final", ...}', 'state.finish(action["content"])'].join('\n'),
          changed: ['step', 'status', 'final_answer'],
          vals: { task: '"计算 100 + 200"',
                  messages: ['[user] 计算 100 + 200', '[tool] {"success": true, "tool": "calculator", "result": 300}'],
                  tool_results: ['{"success": true, "tool": "calculator", "result": 300}'],
                  step: '2', status: '"completed"', final_answer: '"任务完成，工具返回结果：300"' }
        },
        {
          title: '循环退出 → to_dict() 导出',
          story: 'while 条件失效，循环结束，返回 6 个字段的快照。注意 messages / tool_results 是原列表引用，外部改了会影响实例。',
          code: ['print("========== Agent 执行结束 ==========")', 'return state.to_dict()'].join('\n'),
          changed: [],
          vals: { task: '"计算 100 + 200"',
                  messages: ['[user] 计算 100 + 200', '[tool] {"success": true, "tool": "calculator", "result": 300}'],
                  tool_results: ['{"success": true, "tool": "calculator", "result": 300}'],
                  step: '2', status: '"completed"', final_answer: '"任务完成，工具返回结果：300"' }
        }
      ]
    },
    weather: {
      name: '场景 B · 天气查询（更接近真实 LLM 用法）',
      steps: [
        {
          title: '外部：state = AgentState("查明天上海天气并给穿衣建议")',
          story: '同样先建档。区别在于：真实 LLM 场景里，assistant 的每一句话都会写进 messages。',
          code: ['state = AgentState("查明天上海天气并给穿衣建议")'].join('\n'),
          changed: ['task', 'messages', 'status'],
          vals: { task: '"查明天上海天气并给穿衣建议"', messages: ['[user] 查明天上海天气并给穿衣建议'], tool_results: '[]', step: '0', status: '"running"', final_answer: 'None' }
        },
        {
          title: 'LLM 要调工具 → 记进 messages',
          story: 'LLM 不知道天气，回复「我要调 get_weather("上海")」。LLM 自己碰不到记事本，是外部循环替它调用 add_message 记下来。',
          code: ['reply = llm.chat(state.messages)', 'state.add_message("assistant", reply)', 'state.step += 1'].join('\n'),
          changed: ['messages', 'step'],
          vals: { task: '"查明天上海天气并给穿衣建议"',
                  messages: ['[user] 查明天上海天气并给穿衣建议', '[assistant] 调用 get_weather("上海")'],
                  tool_results: '[]', step: '1', status: '"running"', final_answer: 'None' }
        },
        {
          title: '工具跑完回填',
          story: '外部真去调了天气接口，拿到 2°C 小雨。存进 tool_results 留档，再塞一条 tool 消息进 messages——不塞的话下一轮 LLM 根本看不见工具结果。',
          code: ['res = get_weather("上海")', 'state.add_tool_result(res)', 'state.add_message("tool", "明天 2°C，晴转小雨")', 'state.step += 1'].join('\n'),
          changed: ['tool_results', 'messages', 'step'],
          vals: { task: '"查明天上海天气并给穿衣建议"',
                  messages: ['[user] 查明天上海天气并给穿衣建议', '[assistant] 调用 get_weather("上海")', '[tool] 明天 2°C，晴转小雨'],
                  tool_results: ['{"city": "上海", "temp": "2°C", "weather": "小雨"}'],
                  step: '2', status: '"running"', final_answer: 'None' }
        },
        {
          title: 'LLM 作答 —— 但循环还没停',
          story: 'LLM 读到天气给出建议，外部照例 add_message 记上。看右边：status 依然是 running！光记消息不会结束循环。',
          code: ['reply = llm.chat(state.messages)   # 已无需调工具', 'state.add_message("assistant", reply)', '# status 仍是 running，若直接回到 while 会再问一次 LLM'].join('\n'),
          changed: ['messages', 'step'],
          warn: '坑点：add_message 不会改 status。必须由外部判断「这次没有工具调用」，主动调 finish。',
          vals: { task: '"查明天上海天气并给穿衣建议"',
                  messages: ['[user] 查明天上海天气并给穿衣建议', '[assistant] 调用 get_weather("上海")', '[tool] 明天 2°C，晴转小雨', '[assistant] 明天 2°C 有小雨，穿羽绒服、带伞。'],
                  tool_results: ['{"city": "上海", "temp": "2°C", "weather": "小雨"}'],
                  step: '3', status: '"running"（还没停！）', final_answer: 'None' }
        },
        {
          title: 'finish 收尾 → 导出',
          story: '外部调用 finish，一句话同时填好 final_answer、把 status 改成 completed。while 条件失效，循环结束，最后 to_dict() 拍照存档。',
          code: ['state.finish(reply)', '# status == "completed"，while 退出', 'result = state.to_dict()'].join('\n'),
          changed: ['status', 'final_answer'],
          vals: { task: '"查明天上海天气并给穿衣建议"',
                  messages: ['[user] 查明天上海天气并给穿衣建议', '[assistant] 调用 get_weather("上海")', '[tool] 明天 2°C，晴转小雨', '[assistant] 明天 2°C 有小雨，穿羽绒服、带伞。'],
                  tool_results: ['{"city": "上海", "temp": "2°C", "weather": "小雨"}'],
                  step: '3', status: '"completed"', final_answer: '"明天 2°C 有小雨，穿羽绒服、带伞。"' }
        }
      ]
    }
  };

  const FIELDS = ['task', 'messages', 'tool_results', 'step', 'status', 'final_answer'];
  let sceneKey = 'calc', idx = 0;

  const tabsEl = document.getElementById('scTabs');
  const btnsEl = document.getElementById('stBtns');
  const titleEl = document.getElementById('stTitle');
  const storyEl = document.getElementById('stStory');
  const codeEl = document.getElementById('stCode');
  const warnEl = document.getElementById('stWarn');
  const fieldsEl = document.getElementById('stFields');

  function render(){
    const scene = SCENES[sceneKey];
    const s = scene.steps[idx];

    tabsEl.innerHTML = '';
    Object.keys(SCENES).forEach(function(k){
      const b = document.createElement('button');
      b.className = 'btn' + (k === sceneKey ? ' on' : '');
      b.textContent = SCENES[k].name;
      b.onclick = function(){ sceneKey = k; idx = 0; render(); };
      tabsEl.appendChild(b);
    });

    btnsEl.innerHTML = '';
    scene.steps.forEach(function(st, i){
      const b = document.createElement('button');
      b.className = 'btn' + (i === idx ? ' on' : '');
      b.textContent = '第 ' + i + ' 步';
      b.onclick = function(){ idx = i; render(); };
      btnsEl.appendChild(b);
    });

    titleEl.textContent = s.title;
    storyEl.textContent = s.story;
    codeEl.innerHTML = hl(s.code);
    warnEl.innerHTML = s.warn ? '<div class="note warn" style="margin:10px 0 0;font-size:13px">' + esc(s.warn) + '</div>' : '';

    fieldsEl.innerHTML = FIELDS.map(function(k){
      const chg = s.changed.indexOf(k) >= 0;
      const v = s.vals[k];
      const body = Array.isArray(v)
        ? v.map(function(x){ return esc(x); }).join('<br>')
        : esc(String(v));
      return '<div class="frow' + (chg ? ' chg' : '') + '">' +
        '<div><span class="fname">' + k + '</span>' + (chg ? '<span class="tag">本步改动</span>' : '') + '</div>' +
        '<div class="fval">' + body + '</div></div>';
    }).join('');
  }
  render();
})();

/* ================= 模块四：循环单步执行 ================= */
(function(){
  const LOOP_LINES = [
    'def run(self, task):',
    '    state = AgentState(task)',
    '    while state.status == "running":',
    '        if state.step >= self.max_steps:',
    '            state.fail("超过最大执行步数"); break',
    '        state.step += 1',
    '        action = self.agent(state, self.registry.list_tools())',
    '        if action["type"] == "tool_call":',
    '            result = self.executor.execute(action["tool"], action.get("arguments", {}))',
    '            state.add_tool_result(result)',
    '            state.add_message("tool", result)',
    '        elif action["type"] == "final":',
    '            state.finish(action["content"])',
    '        else:',
    '            state.fail("未知的 Agent 动作类型")',
    '    return state.to_dict()'
  ];

  function buildTrace(maxSteps){
    const st = { task: '计算 100 + 200',
                 messages: [{ role: 'user', content: '计算 100 + 200' }],
                 tool_results: [], step: 0, status: 'running', final_answer: null };
    const trace = [];
    function snap(line, note, log){
      trace.push({ line: line, note: note, log: log || '', state: JSON.parse(JSON.stringify(st)) });
    }
    snap(2, '建档：task 写入，messages 首条 = user 任务，status = running。',
         '[Registry] 注册工具: calculator\n[Registry] 注册工具: search\n\n========== Agent 开始运行 ==========');

    let guard = 0;
    while (true) {
      if (st.status !== 'running') {
        snap(3, '回到 while 检查条件：status == "running" → 不成立，退出循环。');
        break;
      }
      snap(3, '检查 while 条件：status == "running" → 成立，继续循环。');

      if (st.step >= maxSteps) {
        snap(4, '检查步数上限：step(' + st.step + ') >= max_steps(' + maxSteps + ') → 成立，准备终止。');
        st.final_answer = '超过最大执行步数';
        st.status = 'failed';
        snap(5, 'state.fail(...)：final_answer 写入原因、status 改为 failed，然后 break 跳出循环。');
        break;
      }
      snap(4, '检查步数上限：step(' + st.step + ') >= max_steps(' + maxSteps + ') → 不成立。');

      st.step += 1;
      snap(6, 'state.step += 1 → 现在是第 ' + st.step + ' 步。', '\n[Harness] Step ' + st.step);

      let action;
      if (st.tool_results.length) {
        const r = st.tool_results[st.tool_results.length - 1];
        action = r.success
          ? { type: 'final', content: '任务完成，工具返回结果：' + r.result }
          : { type: 'final', content: '工具执行失败：' + r.error };
      } else {
        action = { type: 'tool_call', tool: 'calculator', arguments: { a: 100, b: 200, operation: 'add' } };
      }
      snap(7, '调用决策函数 self.agent(state, list_tools())，返回：' + JSON.stringify(action));

      if (action.type === 'tool_call') {
        const result = { success: true, tool: 'calculator', result: 300 };
        snap(9, '执行器按名称取函数，用 **arguments 解包参数并调用，得到 300。',
             '[Executor] 执行工具: calculator\n[Executor] 执行结果: 300');
        st.tool_results.push(result);
        snap(10, 'add_tool_result：tool_results 末尾追加一条（共 ' + st.tool_results.length + ' 条）。');
        st.messages.push({ role: 'tool', content: result });
        snap(11, 'add_message("tool", result)：结果也进对话列表（注意 content 是 dict）。');
      } else if (action.type === 'final') {
        st.final_answer = action.content;
        st.status = 'completed';
        snap(13, 'state.finish(content)：final_answer 写入答案，status 改为 completed。');
      } else {
        st.final_answer = '未知的 Agent 动作类型';
        st.status = 'failed';
        snap(15, 'state.fail("未知的 Agent 动作类型")：无法识别的动作，安全终止。');
      }
      if (++guard > 20) break;
    }
    snap(16, 'return state.to_dict()：打包 6 个字段交差。', '\n========== Agent 执行结束 ==========');
    return trace;
  }

  const codeEl = document.getElementById('lpCode');
  const noteEl = document.getElementById('lpNote');
  const stateEl = document.getElementById('lpState');
  const logEl = document.getElementById('lpLog');
  const posEl = document.getElementById('lpPos');
  const maxEl = document.getElementById('lpMax');
  const playBtn = document.getElementById('lpPlay');

  let trace = buildTrace(10), i = 0, timer = null;

  codeEl.innerHTML = LOOP_LINES.map(function(l, n){
    return '<div class="ln" data-n="' + (n + 1) + '"><span class="no">' + (n + 1) + '</span><span class="tx">' + esc(l) + '</span></div>';
  }).join('');
  const lineEls = codeEl.querySelectorAll('.ln');

  function render(){
    const t = trace[i];
    lineEls.forEach(function(el){
      const n = parseInt(el.dataset.n, 10);
      el.classList.toggle('on', n === t.line);
      el.classList.toggle('done', n < t.line);
    });
    const on = codeEl.querySelector('.ln.on');
    if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest' });

    noteEl.textContent = t.note;
    const s = t.state;
    stateEl.innerHTML =
      '<span class="k">step</span><span>' + s.step + '</span>' +
      '<span class="k">status</span><span>"' + s.status + '"</span>' +
      '<span class="k">messages</span><span>' + s.messages.length + ' 条</span>' +
      '<span class="k">tool_results</span><span>' + s.tool_results.length + ' 条</span>' +
      '<span class="k">final_answer</span><span>' + (s.final_answer === null ? 'None' : esc(String(s.final_answer))) + '</span>';

    let logs = '';
    for (let k = 0; k <= i; k++) logs += trace[k].log;
    logEl.textContent = logs.trim() || '（暂无输出）';
    logEl.scrollTop = logEl.scrollHeight;
    posEl.textContent = '第 ' + (i + 1) + ' / ' + trace.length + ' 步';
  }

  function stop(){ if (timer) { clearInterval(timer); timer = null; } playBtn.textContent = '自动播放'; }

  document.getElementById('lpNext').onclick = function(){ stop(); if (i < trace.length - 1) i++; render(); };
  document.getElementById('lpPrev').onclick = function(){ stop(); if (i > 0) i--; render(); };
  document.getElementById('lpReset').onclick = function(){ stop(); i = 0; render(); };
  playBtn.onclick = function(){
    if (timer) { stop(); return; }
    if (i >= trace.length - 1) i = 0;
    playBtn.textContent = '暂停';
    timer = setInterval(function(){
      if (i < trace.length - 1) { i++; render(); } else { stop(); }
    }, 900);
    render();
  };
  maxEl.onchange = function(){ stop(); trace = buildTrace(parseInt(maxEl.value, 10)); i = 0; render(); };

  render();
})();

/* ================= 自测 ================= */
(function(){
  const QS = [
    {
      q: '1. ToolExecutor 里 func(**arguments) 这行的作用是？',
      opts: ['把字典解包成关键字参数传给工具函数', '把函数返回值打包成字典', '深拷贝一份参数字典', '递归调用工具'],
      ans: 0,
      exp: '{"a":10,"b":20,"operation":"add"} 经 ** 解包等价于 calculator(a=10, b=20, operation="add")，所以一个执行器就能调所有工具。'
    },
    {
      q: '2. 谁把 status 改成 "completed"？',
      opts: ['AgentState 内部检测到有答案后自动改', 'AgentHarness 在 action["type"] == "final" 时调用 state.finish()', 'LLM 直接修改状态对象', 'main.py 手动赋值'],
      ans: 1,
      exp: 'AgentState 只提供 finish / fail 两个"按钮"，何时按由外部循环决定——这正是 Harness 负责"控制执行过程"的含义。'
    },
    {
      q: '3. state.step 由谁维护？',
      opts: ['AgentState.add_message 内部自增', 'ToolExecutor 每次执行后自增', 'AgentHarness.run 循环里手动 state.step += 1', '不需要维护'],
      ans: 2,
      exp: '类里没有任何方法改 step；原文在 run() 循环开头手动加 1，同时用 step >= max_steps 做死循环兜底。'
    },
    {
      q: '4. 工具函数抛异常（例如除数为 0）时，ToolExecutor.execute 返回什么？',
      opts: ['把异常直接抛给主循环', '返回 None', '返回 {"success": False, "tool": ..., "error": "除数不能为零"}', '自动重试一次'],
      ans: 2,
      exp: 'try/except 把异常转成结构化的失败结果，主循环不会崩。但注意"工具不存在"的 ValueError 抛在 try 之前，不会被包装。'
    },
    {
      q: '5. 原文 state.add_message("tool", result) 传给 content 的是什么？',
      opts: ['字符串化的结果', '完整的 result 字典', '工具名', 'None'],
      ans: 1,
      exp: '教学版直接把 dict 塞进去，而且 mock_agent 实际只读 tool_results、根本没读 messages。接真 LLM 时通常要转成字符串（OpenAI 兼容接口还需 tool_call_id）。'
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
