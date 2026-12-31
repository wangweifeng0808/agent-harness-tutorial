// Auto-generated from part3.html — scoped chapter bundle for unified SPA
(function(){
  window.CHAPTERS = window.CHAPTERS || {};
  window.CHAPTERS["part3"] = {
    id: "part3",
    prefix: "p3-",
    toc: [{"id": "s0", "num": "00", "label": "目标与架构"}, {"id": "s1", "num": "01", "label": "项目结构升级"}, {"id": "s2", "num": "02", "label": "PlanStep 数据结构"}, {"id": "s3", "num": "03", "label": "Planner 任务分解"}, {"id": "s4", "num": "04", "label": "Executor 依赖调度"}, {"id": "s5", "num": "05", "label": "Reflection 四种决策"}, {"id": "s6", "num": "06", "label": "统一 LLM 客户端"}, {"id": "s7", "num": "07", "label": "Harness 整合闭环"}, {"id": "s8", "num": "08", "label": "Planner 支持反馈"}, {"id": "s9", "num": "09", "label": "main.py"}, {"id": "s10", "num": "10", "label": "依赖与参数验证"}, {"id": "s11", "num": "11", "label": "四个测试"}, {"id": "s12", "num": "12", "label": "局限与注意事项"}, {"id": "s13", "num": "13", "label": "自测 6 题"}],
    html: "<!-- ============ 00 ============ -->\n  <section id=\"p3-s0\">\n    <h2><span class=\"num\">00</span>第三阶段的目标与架构</h2>\n    <p>第二节之后，Agent 已经能自主选工具，但原文指出还差一件事：</p>\n    <div class=\"note\"><b>它能决定调用什么工具，却不一定知道应该先做什么、后做什么，以及执行失败后应该如何调整。</b></div>\n    <p>典型反例：用户说「研究 Python、机器学习和深度学习的区别，搜索资料，整理知识点，并计算三者学习时间占比」——第二节的 Agent 可能抓一个工具就往下走，没有顺序，也没有失败后的退路。</p>\n\n    <h3>第三阶段希望 Agent 具备的 9 件事</h3>\n    <div class=\"card\">\n      <ol style=\"margin:0;padding-left:20px\">\n        <li>理解复杂任务</li>\n        <li>自动拆分子任务</li>\n        <li>制定有先后顺序的执行计划</li>\n        <li>根据计划选择工具</li>\n        <li>检查每一步的执行结果</li>\n        <li>发现失败或错误</li>\n        <li>反思失败原因并尝试修复</li>\n        <li>必要时重新制定计划</li>\n        <li>最后检查任务是否真正完成</li>\n      </ol>\n    </div>\n\n    <h3>执行架构</h3>\n    <div class=\"card\">\n      <svg viewBox=\"0 0 680 470\" width=\"100%\" role=\"img\" aria-label=\"Planning + Reflection 执行架构\">\n        <title>Planning + Reflection 执行架构</title>\n        <desc>用户任务经 LLM 理解后由 Planner 分解成计划，存入 Agent State；Executor 按依赖执行子任务并调用 ToolExecutor，Observation 拿到结果后交给 Reflection，Reflection 判定成功继续、失败重试或需要调整则重新规划，最终汇总成最终答案</desc>\n        <defs>\n          <marker id=\"p3-ar3\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"6\" markerHeight=\"6\" orient=\"auto-start-reverse\">\n            <path d=\"M2 1L8 5L2 9\" fill=\"none\" stroke=\"context-stroke\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>\n          </marker>\n        </defs>\n        <g font-size=\"12.5\" font-weight=\"500\" fill=\"var(--fg)\">\n          <rect x=\"30\" y=\"10\" width=\"170\" height=\"36\" rx=\"8\" fill=\"var(--card)\" stroke=\"var(--border)\"/>\n          <text x=\"115\" y=\"28\" text-anchor=\"middle\" dominant-baseline=\"central\">用户任务</text>\n\n          <rect x=\"30\" y=\"58\" width=\"170\" height=\"36\" rx=\"8\" fill=\"var(--accent-soft)\" stroke=\"var(--accent-border)\"/>\n          <text x=\"115\" y=\"76\" text-anchor=\"middle\" dominant-baseline=\"central\" fill=\"var(--accent)\">真实 LLM · 任务理解</text>\n\n          <rect x=\"30\" y=\"106\" width=\"170\" height=\"36\" rx=\"8\" fill=\"var(--accent-soft)\" stroke=\"var(--accent-border)\"/>\n          <text x=\"115\" y=\"124\" text-anchor=\"middle\" dominant-baseline=\"central\" fill=\"var(--accent)\">Planner · 任务分解</text>\n\n          <rect x=\"30\" y=\"154\" width=\"170\" height=\"36\" rx=\"8\" fill=\"var(--card)\" stroke=\"var(--border)\"/>\n          <text x=\"115\" y=\"172\" text-anchor=\"middle\" dominant-baseline=\"central\">Agent State · 保存计划</text>\n\n          <rect x=\"30\" y=\"202\" width=\"170\" height=\"36\" rx=\"8\" fill=\"var(--card)\" stroke=\"var(--border)\"/>\n          <text x=\"115\" y=\"220\" text-anchor=\"middle\" dominant-baseline=\"central\">Executor · 执行子任务</text>\n\n          <rect x=\"30\" y=\"250\" width=\"170\" height=\"36\" rx=\"8\" fill=\"var(--card)\" stroke=\"var(--border)\"/>\n          <text x=\"115\" y=\"268\" text-anchor=\"middle\" dominant-baseline=\"central\">ToolExecutor · 调用工具</text>\n\n          <rect x=\"30\" y=\"298\" width=\"170\" height=\"36\" rx=\"8\" fill=\"var(--card)\" stroke=\"var(--border)\"/>\n          <text x=\"115\" y=\"316\" text-anchor=\"middle\" dominant-baseline=\"central\">Observation · 执行结果</text>\n\n          <rect x=\"30\" y=\"346\" width=\"170\" height=\"36\" rx=\"8\" fill=\"var(--accent-soft)\" stroke=\"var(--accent-border)\"/>\n          <text x=\"115\" y=\"364\" text-anchor=\"middle\" dominant-baseline=\"central\" fill=\"var(--accent)\">Reflection · 检查结果</text>\n\n          <rect x=\"270\" y=\"300\" width=\"160\" height=\"34\" rx=\"8\" fill=\"var(--ok-soft)\" stroke=\"var(--ok)\"/>\n          <text x=\"350\" y=\"317\" text-anchor=\"middle\" dominant-baseline=\"central\" fill=\"var(--ok)\">成功 → 下一步</text>\n\n          <rect x=\"270\" y=\"350\" width=\"160\" height=\"34\" rx=\"8\" fill=\"var(--warn-soft)\" stroke=\"var(--warn)\"/>\n          <text x=\"350\" y=\"367\" text-anchor=\"middle\" dominant-baseline=\"central\" fill=\"var(--warn)\">失败 → Retry</text>\n\n          <rect x=\"270\" y=\"400\" width=\"160\" height=\"34\" rx=\"8\" fill=\"var(--accent-soft)\" stroke=\"var(--accent-border)\"/>\n          <text x=\"350\" y=\"417\" text-anchor=\"middle\" dominant-baseline=\"central\" fill=\"var(--accent)\">需调整 → Replan</text>\n\n          <rect x=\"500\" y=\"350\" width=\"150\" height=\"40\" rx=\"8\" fill=\"var(--card)\" stroke=\"var(--border)\"/>\n          <text x=\"575\" y=\"370\" text-anchor=\"middle\" dominant-baseline=\"central\">最终答案</text>\n        </g>\n        <g fill=\"none\" stroke=\"var(--fg3)\" stroke-width=\"1.3\" marker-end=\"url(#p3-ar3)\">\n          <path d=\"M115 46 L115 56\"/>\n          <path d=\"M115 94 L115 104\"/>\n          <path d=\"M115 142 L115 152\"/>\n          <path d=\"M115 190 L115 200\"/>\n          <path d=\"M115 238 L115 248\"/>\n          <path d=\"M115 286 L115 296\"/>\n          <path d=\"M115 334 L115 344\"/>\n          <path d=\"M200 364 C 235 364, 235 317, 268 317\"/>\n          <path d=\"M200 364 L268 367\"/>\n          <path d=\"M200 364 C 235 364, 235 417, 268 417\"/>\n          <path d=\"M430 317 C 465 317, 465 370, 498 370\"/>\n          <path d=\"M430 367 L498 370\"/>\n          <path d=\"M430 417 C 465 417, 465 370, 498 370\"/>\n        </g>\n        <text x=\"30\" y=\"458\" font-size=\"11.5\" fill=\"var(--fg3)\">retry 与 replan 都会回到执行环节重新跑；Harness 用 max_retries / max_replans 防止无限循环。</text>\n      </svg>\n    </div>\n\n    <table>\n      <tr><th style=\"width:120px\">对比项</th><th>第二节</th><th>第三节</th></tr>\n      <tr><td>谁决定下一步</td><td>LLM 每次决定下一次调用哪个工具</td><td>LLM 先制定计划，Harness 管理计划执行</td></tr>\n      <tr><td>顺序</td><td>隐含在对话历史里，模型自己把握</td><td>显式写在 <code class=\"inline\">dependencies</code> 里，由 Executor 判定</td></tr>\n      <tr><td>失败处理</td><td>工具返回 <code class=\"inline\">success: False</code>，模型下一轮自己看着办</td><td>Reflection 显式给出 continue / retry / replan / finish</td></tr>\n      <tr><td>兜底</td><td><code class=\"inline\">max_steps</code></td><td><code class=\"inline\">max_steps</code> + <code class=\"inline\">max_retries</code> + <code class=\"inline\">max_replans</code></td></tr>\n    </table>\n  </section>\n\n  <!-- ============ 01 ============ -->\n  <section id=\"p3-s1\">\n    <h2><span class=\"num\">01</span>项目结构升级</h2>\n    <p>保留第二节的 <code class=\"inline\">ToolRegistry</code>、<code class=\"inline\">ToolExecutor</code>、<code class=\"inline\">AgentState</code>、<code class=\"inline\">OpenAIAgent</code>，新增三个模块。</p>\n    <pre class=\"tree\">ai-agent-harness-v3/\n├── main.py\n├── harness.py\n├── state.py\n├── config.py\n├── requirements.txt\n├── .env                       # 本地放 API Key，不提交\n├── llm/\n│   ├── __init__.py\n│   └── openai_agent.py        # 统一 client，供 Planner / Reflector / 报告共用\n├── planning/\n│   ├── __init__.py\n│   └── planner.py             # 任务分解、生成执行计划\n├── execution/\n│   ├── __init__.py\n│   └── executor.py            # 按计划执行子任务\n├── reflection/\n│   ├── __init__.py\n│   └── reflector.py           # 分析执行结果、决定下一步行动\n└── tools/\n    ├── __init__.py\n    ├── calculator.py\n    └── search.py</pre>\n    <table>\n      <tr><th style=\"width:210px\">新增文件</th><th>职责</th></tr>\n      <tr><td><code class=\"inline\">planning/planner.py</code></td><td>任务分解、生成执行计划</td></tr>\n      <tr><td><code class=\"inline\">execution/executor.py</code></td><td>按计划执行子任务</td></tr>\n      <tr><td><code class=\"inline\">reflection/reflector.py</code></td><td>分析执行结果、决定下一步行动</td></tr>\n    </table>\n    <div class=\"note warn\"><b>排版提醒：</b>原文的目录树把三个新模块画在 <code class=\"inline\">llm/</code> 下面（微信缩进丢失），但代码里写的是 <code class=\"inline\">from planning.planner import Planner</code>——所以它们与 <code class=\"inline\">llm/</code>、<code class=\"inline\">tools/</code> 是<b>同级</b>目录。</div>\n  </section>\n\n  <!-- ============ 02 ============ -->\n  <section id=\"p3-s2\">\n    <h2><span class=\"num\">02</span>PlanStep：把「计划」变成数据结构</h2>\n    <p>计划不能只是一段自然语言，否则程序没法判断谁先谁后。所以引入 <code class=\"inline\">PlanStep</code> 表示一个独立子任务。</p>\n    <pre class=\"code\" data-code=\"state\"></pre>\n\n    <h3>PlanStep 的 8 个字段</h3>\n    <table>\n      <tr><th style=\"width:130px\">字段</th><th>含义</th></tr>\n      <tr><td><code class=\"inline\">id</code></td><td>任务编号</td></tr>\n      <tr><td><code class=\"inline\">description</code></td><td>任务描述</td></tr>\n      <tr><td><code class=\"inline\">tool_name</code></td><td>需要调用的工具</td></tr>\n      <tr><td><code class=\"inline\">arguments</code></td><td>工具参数</td></tr>\n      <tr><td><code class=\"inline\">dependencies</code></td><td>依赖的其他任务编号</td></tr>\n      <tr><td><code class=\"inline\">status</code></td><td>执行状态</td></tr>\n      <tr><td><code class=\"inline\">result</code></td><td>执行结果</td></tr>\n      <tr><td><code class=\"inline\">attempts</code> / <code class=\"inline\">error</code></td><td>尝试次数 / 错误信息</td></tr>\n    </table>\n\n    <h3>子任务的 5 种状态</h3>\n    <table>\n      <tr><th style=\"width:130px\">状态</th><th>含义</th></tr>\n      <tr><td><span class=\"badge pending\">pending</span></td><td>等待执行</td></tr>\n      <tr><td><span class=\"badge running\">running</span></td><td>正在执行</td></tr>\n      <tr><td><span class=\"badge completed\">completed</span></td><td>执行成功</td></tr>\n      <tr><td><span class=\"badge failed\">failed</span></td><td>执行失败</td></tr>\n      <tr><td><span class=\"badge skipped\">skipped</span></td><td>已跳过（本版本代码里还没用到）</td></tr>\n    </table>\n\n    <div class=\"note\"><b>AgentState 多了两个字段：</b><code class=\"inline\">plan</code>（存 <code class=\"inline\">PlanStep</code> 列表）和 <code class=\"inline\">reflection_history</code>（存每次反思的决策与原因）。<code class=\"inline\">messages</code> 还在，但第三节的 <code class=\"inline\">run()</code> 已经不靠它推进了——见 <a href=\"#part3/s6\">06 节</a>。</div>\n  </section>\n\n  <!-- ============ 03 ============ -->\n  <section id=\"p3-s3\">\n    <h2><span class=\"num\">03</span>Planner：只生成计划，不执行</h2>\n    <p>任务分解的产物是一串带依赖关系的子任务。以原文的例子：</p>\n    <div class=\"card\">\n      <svg viewBox=\"0 0 680 210\" width=\"100%\" role=\"img\" aria-label=\"六个子任务的依赖关系\">\n        <title>六个子任务的依赖关系</title>\n        <desc>任务 1 搜索 Python；任务 2 搜索机器学习与任务 3 搜索深度学习并行；任务 4 比较区别依赖 1、2、3；任务 5 计算比例依赖 4；任务 6 生成报告依赖 5</desc>\n        <defs>\n          <marker id=\"p3-ar4\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"6\" markerHeight=\"6\" orient=\"auto-start-reverse\">\n            <path d=\"M2 1L8 5L2 9\" fill=\"none\" stroke=\"context-stroke\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>\n          </marker>\n        </defs>\n        <g font-size=\"12.5\" font-weight=\"500\" fill=\"var(--fg)\">\n          <rect x=\"20\" y=\"80\" width=\"130\" height=\"36\" rx=\"8\" fill=\"var(--card)\" stroke=\"var(--border)\"/>\n          <text x=\"85\" y=\"98\" text-anchor=\"middle\" dominant-baseline=\"central\">1 搜索 Python</text>\n\n          <rect x=\"200\" y=\"20\" width=\"130\" height=\"36\" rx=\"8\" fill=\"var(--card)\" stroke=\"var(--border)\"/>\n          <text x=\"265\" y=\"38\" text-anchor=\"middle\" dominant-baseline=\"central\">2 搜索 ML</text>\n\n          <rect x=\"200\" y=\"140\" width=\"130\" height=\"36\" rx=\"8\" fill=\"var(--card)\" stroke=\"var(--border)\"/>\n          <text x=\"265\" y=\"158\" text-anchor=\"middle\" dominant-baseline=\"central\">3 搜索 DL</text>\n\n          <rect x=\"380\" y=\"80\" width=\"130\" height=\"36\" rx=\"8\" fill=\"var(--accent-soft)\" stroke=\"var(--accent-border)\"/>\n          <text x=\"445\" y=\"98\" text-anchor=\"middle\" dominant-baseline=\"central\" fill=\"var(--accent)\">4 比较区别</text>\n\n          <rect x=\"380\" y=\"160\" width=\"130\" height=\"36\" rx=\"8\" fill=\"var(--card)\" stroke=\"var(--border)\"/>\n          <text x=\"445\" y=\"178\" text-anchor=\"middle\" dominant-baseline=\"central\">5 计算比例</text>\n\n          <rect x=\"540\" y=\"160\" width=\"120\" height=\"36\" rx=\"8\" fill=\"var(--card)\" stroke=\"var(--border)\"/>\n          <text x=\"600\" y=\"178\" text-anchor=\"middle\" dominant-baseline=\"central\">6 生成报告</text>\n        </g>\n        <g fill=\"none\" stroke=\"var(--fg3)\" stroke-width=\"1.3\" marker-end=\"url(#p3-ar4)\">\n          <path d=\"M150 92 C 175 92, 175 38, 198 38\"/>\n          <path d=\"M150 104 C 175 104, 175 158, 198 158\"/>\n          <path d=\"M330 38 C 355 38, 355 92, 378 92\"/>\n          <path d=\"M330 158 C 355 158, 355 104, 378 104\"/>\n          <path d=\"M445 116 L445 158\"/>\n          <path d=\"M510 178 L538 178\"/>\n        </g>\n        <text x=\"20\" y=\"196\" font-size=\"11.5\" fill=\"var(--fg3)\">任务 4 需要 1、2、3 的结果；任务 5 需要 4；任务 6 需要 5。dependencies 就是照这张图填的。</text>\n      </svg>\n    </div>\n\n    <pre class=\"code\" data-code=\"planner_v1\"></pre>\n    <div class=\"note\"><b>关键设计：<code class=\"inline\">tool_choice=\"none\"</code>。</b>Planner 的工作是生成计划，不是立即执行工具——所以这次请求<b>不允许</b>模型发起工具调用，同时用 <code class=\"inline\">text.format = json_object</code> 要求它按 JSON 返回，方便 Python 解析。</div>\n    <div class=\"note warn\"><b>JSON 格式 ≠ 数据合法。</b>模型按格式返回了 JSON，不代表工具名存在、参数符合 Schema、依赖不循环。这些必须由程序再验一遍（见 <a href=\"#part3/s10\">10 节</a>）。</div>\n\n    <div class=\"demo\">\n      <div class=\"demo-h\"><span class=\"pill\">动手试试</span>换个任务，看 Planner 会拆成什么</div>\n      <div class=\"btns\" id=\"p3-plBtns\"></div>\n      <div class=\"pane\" style=\"margin-bottom:10px\">\n        <h4>用户任务</h4>\n        <div id=\"p3-plTask\" class=\"mono\" style=\"font-size:12.5px\"></div>\n      </div>\n      <div class=\"two\">\n        <div class=\"pane\">\n          <h4>create_plan() 返回的 steps</h4>\n          <pre class=\"planjson\" id=\"p3-plJson\"></pre>\n        </div>\n        <div class=\"pane\">\n          <h4>读这份计划</h4>\n          <div id=\"p3-plNote\" style=\"font-size:13px\"></div>\n        </div>\n      </div>\n      <div class=\"mini\" style=\"margin-top:8px\">说明：原文只给了依赖关系图，没给具体 JSON；这里的工具名与参数是按已注册的 search / calculator 补的示意。</div>\n    </div>\n  </section>\n\n  <!-- ============ 04 ============ -->\n  <section id=\"p3-s4\">\n    <h2><span class=\"num\">04</span>Executor：按依赖关系决定谁能跑</h2>\n    <p>Planner 只制定计划，不能直接执行。Executor 负责两件事：<b>找出当前可以执行的任务</b>，以及<b>执行它并记录状态</b>。</p>\n    <pre class=\"code\" data-code=\"executor\"></pre>\n\n    <h3>两个方法</h3>\n    <table>\n      <tr><th style=\"width:180px\">方法</th><th>做什么</th></tr>\n      <tr><td><code class=\"inline\">get_ready_steps(plan)</code></td><td>挑出 <code class=\"inline\">status == \"pending\"</code> 且所有依赖都已 <code class=\"inline\">completed</code> 的任务</td></tr>\n      <tr><td><code class=\"inline\">execute_step(step)</code></td><td>标 <code class=\"inline\">running</code> → <code class=\"inline\">attempts += 1</code> → 调工具 → 按 <code class=\"inline\">result[\"success\"]</code> 标 <code class=\"inline\">completed</code> / <code class=\"inline\">failed</code></td></tr>\n    </table>\n    <p>有了它，执行顺序不再需要人工指定：</p>\n    <pre class=\"code\" data-code=\"exec_usage\"></pre>\n    <div class=\"note warn\"><b>注意 <code class=\"inline\">execute_step</code> 的 <code class=\"inline\">try/except</code> 是双保险。</b>第二节的 <code class=\"inline\">ToolExecutor.execute</code> 已经把异常转成 <code class=\"inline\">{\"success\": False, ...}</code> 了，正常不会抛；这里再兜一层，是防止执行器自身出错。</div>\n\n    <div class=\"demo\">\n      <div class=\"demo-h\"><span class=\"pill\">动手试试</span>依赖调度模拟器：每点一次「推进一轮」就跑一次 get_ready_steps()</div>\n      <div class=\"ctrl\">\n        <button class=\"btn primary\" id=\"p3-exNext\">推进一轮</button>\n        <button class=\"btn\" id=\"p3-exReset\">重置</button>\n        <label class=\"mini\" style=\"display:flex;align-items:center;gap:5px;cursor:pointer\">\n          <input type=\"checkbox\" id=\"p3-exFail\"> 让任务 2 执行失败（观察依赖它的任务会怎样）\n        </label>\n      </div>\n      <div class=\"two\">\n        <div class=\"pane\">\n          <h4>计划状态（蓝框 = 本轮 ready）</h4>\n          <div id=\"p3-exSteps\"></div>\n        </div>\n        <div class=\"pane\">\n          <h4>执行日志</h4>\n          <div class=\"log\" id=\"p3-exLog\" style=\"max-height:340px\"></div>\n        </div>\n      </div>\n      <div class=\"mini\" style=\"margin-top:8px\">本版本按 <code class=\"inline\">ready_steps[0]</code> <b>串行</b>执行：能识别出「1、2、3 互不依赖」，但不会真的并行调用。</div>\n    </div>\n  </section>\n\n  <!-- ============ 05 ============ -->\n  <section id=\"p3-s5\">\n    <h2><span class=\"num\">05</span>Reflection：让 Agent 学会反思和纠错</h2>\n    <p>普通程序遇到错误只能这样：</p>\n    <pre class=\"code\" data-code=\"plain_try\"></pre>\n    <p>它能捕获异常，但<b>不理解失败原因</b>。Reflection 让 LLM 去看：为什么失败？参数错了？工具返回了无效数据？需要改参数吗？还是该重新规划？能不能先跑别的任务？</p>\n\n    <h3>四种决策</h3>\n    <table>\n      <tr><th style=\"width:110px\">决策</th><th style=\"width:170px\">含义</th><th>Harness 的后续动作</th></tr>\n      <tr><td><span class=\"dec continue\">continue</span></td><td>任务成功</td><td>执行下一任务</td></tr>\n      <tr><td><span class=\"dec retry\">retry</span></td><td>可以修复</td><td>校验 <code class=\"inline\">new_arguments</code> → 换参数重试</td></tr>\n      <tr><td><span class=\"dec replan\">replan</span></td><td>原计划不合理</td><td>把失败原因当 feedback，重新生成计划</td></tr>\n      <tr><td><span class=\"dec finish\">finish</span></td><td>全部完成</td><td>校验是否真的全部 completed → 生成最终答案</td></tr>\n    </table>\n\n    <pre class=\"code\" data-code=\"reflector\"></pre>\n    <div class=\"note err\"><b>retry 不能篡改用户原意。</b>原文举的 <code class=\"inline\">100 ÷ 0</code> 例子：Reflection 可能返回 <code class=\"inline\">retry</code> 并把 <code class=\"inline\">b</code> 改成 10——这只是为了展示返回格式。真实执行时必须检查修改是否有依据；无法合理修复的错误应该 <code class=\"inline\">replan</code> 或停止，而不是随意改掉用户的要求。</div>\n\n    <div class=\"demo\">\n      <div class=\"demo-h\"><span class=\"pill\">动手试试</span>Reflection 决策演练：看执行结果，替 LLM 选一个决策</div>\n      <div class=\"btns\" id=\"p3-rfBtns\"></div>\n      <div class=\"pane\" style=\"margin-bottom:10px\">\n        <h4>当前情境</h4>\n        <div id=\"p3-rfCase\" style=\"font-size:12.5px\"></div>\n      </div>\n      <div class=\"pane\">\n        <h4>你会返回哪个 decision？</h4>\n        <div id=\"p3-rfOpts\"></div>\n        <div id=\"p3-rfFb\" style=\"margin-top:10px\"></div>\n      </div>\n    </div>\n  </section>\n\n  <!-- ============ 06 ============ -->\n  <section id=\"p3-s6\">\n    <h2><span class=\"num\">06</span>升级 OpenAIAgent：统一管理 LLM 客户端</h2>\n    <p>Planner、Reflector 和原来的 Agent 都要调 OpenAI，如果各自创建客户端，就是三份连接配置。所以改成统一管理：<code class=\"inline\">OpenAIAgent</code> 只建一次 <code class=\"inline\">client</code>，Harness 把 <code class=\"inline\">agent.client</code> / <code class=\"inline\">agent.model</code> 分发给 Planner 和 Reflector。</p>\n    <pre class=\"code\" data-code=\"agent\"></pre>\n    <div class=\"note warn\"><b>一个容易忽略的点：第三节的 <code class=\"inline\">run()</code> 里其实没调用 <code class=\"inline\">think()</code>。</b>计划由 Planner 生成，结果由 Reflector 判断，最终报告直接 <code class=\"inline\">self.agent.client.responses.create(...)</code>。原文保留 <code class=\"inline\">think()</code> 是「以便最终报告生成和后续自由工具调用」，属于为下一阶段留的口子。<code class=\"inline\">state.messages</code> 因此在第三节几乎没被用上。</div>\n  </section>\n\n  <!-- ============ 07 ============ -->\n  <section id=\"p3-s7\">\n    <h2><span class=\"num\">07</span>升级 Harness：把三个模块串成闭环</h2>\n    <p>这是第三节最核心的改动。完整闭环：</p>\n    <div class=\"card\">\n      <div class=\"mono\" style=\"font-size:13px;line-height:1.9\">\n        Planning → Execution → Observation → Reflection<br>\n        <span style=\"color:var(--fg3)\">　　　　　├── <span class=\"dec continue\">continue</span>　下一步</span><br>\n        <span style=\"color:var(--fg3)\">　　　　　├── <span class=\"dec retry\">retry</span>　　换参数重试</span><br>\n        <span style=\"color:var(--fg3)\">　　　　　├── <span class=\"dec replan\">replan</span>　 重新规划</span><br>\n        <span style=\"color:var(--fg3)\">　　　　　└── <span class=\"dec finish\">finish</span>　 全部完成</span><br>\n        → Final Answer\n      </div>\n    </div>\n\n    <h3>build_plan()：先规划，再校验</h3>\n    <pre class=\"code\" data-code=\"build_plan\"></pre>\n\n    <h3>run()：主循环</h3>\n    <pre class=\"code\" data-code=\"run_loop\"></pre>\n\n    <div class=\"note\"><b>三个上限各管一段：</b><code class=\"inline\">max_steps</code> 限制<b>工具执行总次数</b>，<code class=\"inline\">max_retries</code> 限制<b>单个子任务</b>的执行次数，<code class=\"inline\">max_replans</code> 限制<b>重新规划</b>次数。三者同时存在，才不会无限重试。</div>\n\n    <div class=\"demo\">\n      <div class=\"demo-h\"><span class=\"pill\">动手试试</span>单步执行 run()：左边逐行高亮，右边同步计划状态与控制台</div>\n      <div class=\"ctrl\">\n        <label class=\"mini\">任务</label>\n        <select id=\"p3-lpTask\">\n          <option value=\"ok\">A · 三步计划全部成功</option>\n          <option value=\"retry\">B · 参数为空 → retry 修复</option>\n          <option value=\"div0\">C · 100 ÷ 0 → replan → 超限停止</option>\n          <option value=\"stopped\">D · 计划 4 步但 max_steps = 2</option>\n          <option value=\"cycle\">E · 计划存在循环依赖</option>\n        </select>\n        <label class=\"mini\">max_steps</label>\n        <select id=\"p3-lpMax\">\n          <option value=\"10\">10</option>\n          <option value=\"3\">3</option>\n          <option value=\"2\">2</option>\n          <option value=\"1\">1</option>\n        </select>\n        <button class=\"btn\" id=\"p3-lpPrev\">上一步</button>\n        <button class=\"btn primary\" id=\"p3-lpNext\">下一步</button>\n        <button class=\"btn\" id=\"p3-lpPlay\">自动播放</button>\n        <button class=\"btn\" id=\"p3-lpReset\">重置</button>\n        <span class=\"mini\" id=\"p3-lpPos\"></span>\n      </div>\n      <div class=\"two\" style=\"grid-template-columns:minmax(0,1fr) minmax(0,1fr)\">\n        <div class=\"pane\">\n          <h4>run() 精简版（行号对应高亮）</h4>\n          <div class=\"loopcode\" id=\"p3-lpCode\"></div>\n        </div>\n        <div>\n          <div class=\"pane\" style=\"margin-bottom:10px\">\n            <h4>本步说明</h4>\n            <div id=\"p3-lpNote\" style=\"font-size:13px\"></div>\n          </div>\n          <div class=\"pane\" style=\"margin-bottom:10px\">\n            <h4>state</h4>\n            <div class=\"kv\" id=\"p3-lpState\"></div>\n          </div>\n          <div class=\"pane\" style=\"margin-bottom:10px\">\n            <h4>state.plan</h4>\n            <div id=\"p3-lpPlan\"></div>\n          </div>\n          <div class=\"pane\">\n            <h4>控制台输出</h4>\n            <div class=\"log\" id=\"p3-lpLog\"></div>\n          </div>\n        </div>\n      </div>\n      <div class=\"mini\" style=\"margin-top:8px\">左侧是 <code class=\"inline\">run()</code> 的精简骨架（省略打印与细节），行号与右侧状态一一对应；完整代码见上方代码块或仓库 <code class=\"inline\">ai-agent-harness-v3/harness.py</code>。工具与 Reflection 的返回值是按原文逻辑模拟的，不真的调用 OpenAI。</div>\n    </div>\n  </section>\n\n  <!-- ============ 08 ============ -->\n  <section id=\"p3-s8\">\n    <h2><span class=\"num\">08</span>Planner 再升级：把失败反馈带进重新规划</h2>\n    <p>前面 <code class=\"inline\">build_plan()</code> 已经接收了 <code class=\"inline\">feedback</code>，但第一版 Planner 根本没用它——参数收了却丢掉。补上：</p>\n    <pre class=\"code\" data-code=\"planner_v2\"></pre>\n    <p>同时 <code class=\"inline\">harness.py</code> 的调用改成：</p>\n    <pre class=\"code\" data-code=\"plan_call\"></pre>\n    <p>这样 Reflection 判定需要 <code class=\"inline\">replan</code> 时，Planner 就能看到上一次的失败原因：</p>\n    <div class=\"card\">\n      <div class=\"mono\" style=\"font-size:12.5px;line-height:1.8\">\n        第一次规划：Task 1 搜索 Python 教程（tool=search，参数「Python 教程」）<br>\n        <span style=\"color:var(--err)\">执行失败：搜索接口暂时不可用</span><br>\n        Reflection：<span class=\"dec replan\">replan</span><br>\n        第二次规划：Task 1 搜索 Python 入门学习资料（tool=search，参数「Python beginner tutorial」）\n      </div>\n    </div>\n    <div class=\"note warn\"><b>原文自己提醒的两个坑：</b>① 上面「换个关键词」只是演示，真实系统不能靠改关键词蒙混过关；② <code class=\"inline\">replan</code> 会<b>整体替换</b> <code class=\"inline\">state.plan</code>，已完成任务的结果不会自动传给新的 Planner，可能重复执行已经做过的搜索。要修好得把已完成结果一起塞进 prompt。</div>\n    <div class=\"note\"><b>Prompt 写法上的变化：</b>第一版把工具通过 <code class=\"inline\">tools=tool_schemas</code> + <code class=\"inline\">tool_choice=\"none\"</code> 传给模型；第二版改成把工具名/描述/Schema 直接写进 prompt，并且<b>不再传 tools</b>——这样 <code class=\"inline\">json_object</code> 输出格式不会和 function schema 打架，也不用维护 strict 模式的那套约束。</div>\n  </section>\n\n  <!-- ============ 09 ============ -->\n  <section id=\"p3-s9\">\n    <h2><span class=\"num\">09</span>升级 main.py</h2>\n    <p>入口几乎没变，只是多传两个上限，报告里多打印计划与反思次数。</p>\n    <pre class=\"code\" data-code=\"main\"></pre>\n  </section>\n\n  <!-- ============ 10 ============ -->\n  <section id=\"p3-s10\">\n    <h2><span class=\"num\">10</span>完善依赖与参数验证</h2>\n    <p>跑起来之前还得补两件事：装 JSON Schema 校验库，以及把校验做全。</p>\n    <pre class=\"code\" data-code=\"reqs\"></pre>\n    <div class=\"note warn\"><b>不能只校验 Reflection 改后的参数。</b>原文在 <code class=\"inline\">retry</code> 分支里已经用 <code class=\"inline\">Draft202012Validator</code> 校验 <code class=\"inline\">new_arguments</code>，但<b>初始计划</b>的 <code class=\"inline\">arguments</code> 同样来自模型，同样可能不合法——所以 <code class=\"inline\">build_plan()</code> 里也要校验一遍。</div>\n    <pre class=\"code\" data-code=\"validate_args\"></pre>\n    <p>再给依赖关系加一道拓扑排序，防止模型生成「1 依赖 2、2 依赖 3、3 依赖 1」这种永远跑不起来的计划：</p>\n    <pre class=\"code\" data-code=\"toposort\"></pre>\n\n    <div class=\"demo\">\n      <div class=\"demo-h\"><span class=\"pill\">动手试试</span>计划校验器：点一个「模型可能吐出来的计划」，看 build_plan() 在哪一步拦住它</div>\n      <div class=\"btns\" id=\"p3-pvBtns\"></div>\n      <div class=\"two\">\n        <div class=\"pane\">\n          <h4>Planner 返回的 steps</h4>\n          <pre class=\"planjson\" id=\"p3-pvJson\"></pre>\n        </div>\n        <div class=\"pane\">\n          <h4>build_plan() 的六道检查</h4>\n          <div id=\"p3-pvChecks\"></div>\n          <div id=\"p3-pvResult\" style=\"margin-top:8px\"></div>\n        </div>\n      </div>\n    </div>\n  </section>\n\n  <!-- ============ 11 ============ -->\n  <section id=\"p3-s11\">\n    <h2><span class=\"num\">11</span>四个测试</h2>\n    <table>\n      <tr><th style=\"width:110px\">测试</th><th style=\"width:250px\">输入</th><th>看什么</th></tr>\n      <tr>\n        <td>一 · 复杂任务自动分解</td>\n        <td>请搜索 Python、机器学习和深度学习的相关资料，整理三者的区别，并生成一份学习知识点报告。</td>\n        <td>是否拆成多个子任务、依赖是否正确、是否按顺序执行、最终报告是否只基于真实结果。<br><span class=\"mini\">注意：<code class=\"inline\">search</code> 仍是模拟工具，这里只验证规划与执行机制，不代表实现了真实联网检索。</span></td>\n      </tr>\n      <tr>\n        <td>二 · 失败识别</td>\n        <td>请计算 100 除以 0。</td>\n        <td>Planning → 选 calculator → 执行失败 → Reflection 分析 → <b>判断不能改动原始算式</b> → 任务失败并返回原因。重点是「识别失败」，而不是为了重试而重试。</td>\n      </tr>\n      <tr>\n        <td>三 · 依赖管理</td>\n        <td>先搜索 Python，再搜索机器学习，最后搜索深度学习。</td>\n        <td>是否生成三个子任务、是否设置成链式依赖、是否按顺序执行、每个任务结果是否留档。</td>\n      </tr>\n      <tr>\n        <td>四 · 重新规划</td>\n        <td>在 <code class=\"inline\">search.py</code> 里临时让含「Python」的查询抛 <code class=\"inline\">RuntimeError</code></td>\n        <td>Agent 是否发现错误、触发 Reflection、尝试重新规划。<br><span class=\"mini\">如果重新规划后仍然用同一个坏掉的工具，系统应当停下来，而不是无限循环——这正是 <code class=\"inline\">max_replans</code> 的作用。</span></td>\n      </tr>\n    </table>\n    <pre class=\"code\" data-code=\"search_fail\"></pre>\n  </section>\n\n  <!-- ============ 12 ============ -->\n  <section id=\"p3-s12\">\n    <h2><span class=\"num\">12</span>局限与注意事项</h2>\n    <table>\n      <tr><th style=\"width:190px\">问题</th><th>说明</th></tr>\n      <tr><td>串行执行</td><td>能识别依赖关系，但只取 <code class=\"inline\">ready_steps[0]</code> 逐个跑，不会并行。原文说后续可升级为 DAG 调度器。</td></tr>\n      <tr><td>replan 丢结果</td><td><code class=\"inline\">state.plan = self.build_plan(...)</code> 整体替换，已完成任务的结果没传给新 Planner，可能重复劳动。</td></tr>\n      <tr><td>误导性报错</td><td>Reflection 说 <code class=\"inline\">continue</code> 但工具其实失败时，任务被标 <code class=\"inline\">failed</code>；依赖它的任务永远 <code class=\"inline\">pending</code>，最后报「计划存在循环依赖或无法满足的任务依赖」——排查时别被这句话带偏。</td></tr>\n      <tr><td>没有「直接放弃」这个决策</td><td>四种决策里没有「停下来并说明原因」。像 100 ÷ 0 这种不能改原意的任务，只能靠 <code class=\"inline\">replan</code> 上限兜底，错误信息是「超过最大重新规划次数」，而不是「这个任务本身无解」。</td></tr>\n      <tr><td>Reflection 也会幻觉</td><td>prompt 里写了「不允许把失败的任务判断为成功」，但那是软约束；Harness 用 <code class=\"inline\">if not result[\"success\"]</code> 和 <code class=\"inline\">all_completed</code> 做了两处硬校验。</td></tr>\n      <tr><td>search 是模拟的</td><td>返回固定的两条假结果，验证的是机制不是检索能力。</td></tr>\n      <tr><td>成本</td><td>每个子任务都要多调一次 LLM 做 Reflection：N 步任务 ≈ 1 次规划 + N 次执行 + N 次反思 + 1 次报告。</td></tr>\n    </table>\n  </section>\n\n  <!-- ============ 13 ============ -->\n  <section id=\"p3-s13\">\n    <h2><span class=\"num\">13</span>自测 6 题</h2>\n    <div class=\"score\" id=\"p3-qzScore\"></div>\n    <div id=\"p3-qzList\"></div>\n  </section>",
    init: function(rootEl, document, onQuizUpdate, savedQuiz) {
/* ================= 代码片段（原文，缩进已规范化） ================= */
const CODES = {
  state: String.raw`# state.py
from dataclasses import dataclass, field
from typing import Optional


@dataclass
class PlanStep:
    """计划中的一个子任务"""

    id: int
    description: str
    tool_name: str
    arguments: dict
    dependencies: list = field(default_factory=list)
    status: str = "pending"
    result: Optional[dict] = None
    attempts: int = 0
    error: Optional[str] = None


@dataclass
class AgentState:
    task: str
    messages: list = field(default_factory=list)
    tool_results: list = field(default_factory=list)
    plan: list = field(default_factory=list)
    step: int = 0
    status: str = "initialized"
    final_answer: str = ""
    reflection_history: list = field(default_factory=list)

    def __post_init__(self):
        if not self.messages:
            self.messages.append({
                "role": "user",
                "content": self.task
            })`,

  planner_v1: String.raw`# planning/planner.py（第一版）
import json


class Planner:

    def __init__(self, client, model):
        self.client = client
        self.model = model

    def create_plan(self, task, tool_schemas):
        response = self.client.responses.create(
            model=self.model,
            instructions="""
            你是一个专业的 AI Agent Planner。
            你的工作是把用户任务拆解成可执行的子任务。

            要求：
            1. 将复杂任务拆解为多个合理步骤。
            2. 每个步骤必须具有明确目标。
            3. 每个步骤必须对应一个已经注册的工具。
            4. 工具参数必须符合对应工具的 Schema。
            5. dependencies 用于表示任务依赖。
            6. 无依赖任务可以并行执行。
            7. 不允许调用不存在的工具。
            8. 不要编造工具执行结果。

            返回 JSON 格式：
            {
                "steps": [
                    {
                        "id": 1,
                        "description": "任务描述",
                        "tool_name": "search",
                        "arguments": {"query": "Python"},
                        "dependencies": []
                    }
                ]
            }
            """,
            input=task,
            tools=tool_schemas,
            tool_choice="none",     # 这次请求不允许模型发起工具调用
            text={
                "format": {
                    "type": "json_object"
                }
            }
        )

        data = json.loads(response.output_text)

        return data["steps"]`,

  executor: String.raw`# execution/executor.py
class PlanExecutor:

    def __init__(self, tool_executor, registry):
        self.tool_executor = tool_executor
        self.registry = registry

    def get_ready_steps(self, plan):
        """
        找出所有依赖已经完成的待执行任务。
        """
        completed_ids = {
            step.id
            for step in plan
            if step.status == "completed"
        }

        ready_steps = []

        for step in plan:
            if step.status != "pending":
                continue

            # 检查依赖任务是否全部完成
            if all(
                dependency in completed_ids
                for dependency in step.dependencies
            ):
                ready_steps.append(step)

        return ready_steps

    def execute_step(self, step):
        """
        执行一个计划任务。
        """
        step.status = "running"
        step.attempts += 1

        try:
            result = self.tool_executor.execute(
                step.tool_name,
                step.arguments
            )

            step.result = result

            if result["success"]:
                step.status = "completed"
                step.error = None
            else:
                step.status = "failed"
                step.error = result["error"]

            return result

        except Exception as e:
            step.status = "failed"
            step.error = str(e)
            return {
                "success": False,
                "error": str(e)
            }`,

  exec_usage: String.raw`# 不再需要人工指定执行顺序
ready_steps = executor.get_ready_steps(state.plan)

for step in ready_steps:
    executor.execute_step(step)`,

  plain_try: String.raw`# 普通程序遇到错误
try:
    result = calculator(...)
except Exception:
    print("执行失败")     # 只知道失败了，不知道为什么`,

  reflector: String.raw`# reflection/reflector.py
import json


class Reflector:

    def __init__(self, client, model):
        self.client = client
        self.model = model

    def reflect(self, task, step, result, history):
        prompt = f"""
        用户总任务：
        {task}

        当前子任务：
        {step.description}

        使用工具：
        {step.tool_name}

        使用参数：
        {json.dumps(step.arguments, ensure_ascii=False)}

        执行结果：
        {json.dumps(result, ensure_ascii=False)}

        历史反思：
        {json.dumps(history, ensure_ascii=False)}

        请分析当前任务是否成功。

        只能返回以下四种决策：
        continue：当前任务成功，可以继续。
        retry：当前任务失败，但可以修改参数重试。
        replan：当前计划不合理，需要重新制定计划。
        finish：整个用户任务已经完成。

        返回 JSON：
        {
            "decision": "continue",
            "reason": "任务执行成功",
            "new_arguments": {},
            "feedback": "继续执行下一任务"
        }
        """

        response = self.client.responses.create(
            model=self.model,
            instructions="""
            你是一个严谨的 AI Agent Reflection 模块。

            必须根据实际执行结果判断任务状态。
            不允许把失败的任务判断为成功。
            不允许编造工具执行结果。
            只有全部任务已经满足用户目标时才能 finish。
            retry 必须给出合理的新参数。
            如果现有工具无法解决问题，应选择 replan。
            """,
            input=prompt,
            text={
                "format": {
                    "type": "json_object"
                }
            }
        )

        return json.loads(response.output_text)`,

  agent: String.raw`# llm/openai_agent.py
from openai import OpenAI

from config import OPENAI_API_KEY, OPENAI_MODEL


class OpenAIAgent:

    def __init__(self):
        self.client = OpenAI(api_key=OPENAI_API_KEY)
        self.model = OPENAI_MODEL

    def think(self, state, tool_schemas):
        response = self.client.responses.create(
            model=self.model,
            instructions="""
            你是一个专业 AI Agent。
            你负责理解任务、分析信息、
            调用工具以及生成最终答案。
            必须根据真实工具结果回答，
            不得编造执行结果。
            """,
            input=state.messages,
            tools=tool_schemas,
            tool_choice="auto"
        )

        state.messages.extend(response.output)

        tool_calls = [
            item
            for item in response.output
            if item.type == "function_call"
        ]

        if tool_calls:
            return {"type": "tool_calls", "calls": tool_calls}

        return {"type": "final", "content": response.output_text}`,

  build_plan: String.raw`# harness.py：build_plan()
def build_plan(self, task, feedback=""):
    """让 LLM 制定执行计划，并校验计划合法性。"""
    plan_data = self.planner.create_plan(
        task,
        self.registry.list_tools(),
        feedback=feedback
    )

    steps = []

    for item in plan_data:
        tool_name = item["tool_name"]

        if self.registry.get_tool(tool_name) is None:
            raise ValueError(f"计划包含不存在的工具：{tool_name}")

        # 校验初始参数是否符合工具 Schema
        tool = self.registry.get_tool(tool_name)
        Draft202012Validator(tool["parameters"]).validate(item["arguments"])

        steps.append(
            PlanStep(
                id=item["id"],
                description=item["description"],
                tool_name=tool_name,
                arguments=item["arguments"],
                dependencies=item.get("dependencies", [])
            )
        )

    # 验证任务编号唯一
    ids = [step.id for step in steps]
    if len(ids) != len(set(ids)):
        raise ValueError("计划中存在重复任务 ID")

    # 验证依赖任务存在
    valid_ids = set(ids)
    for step in steps:
        for dependency in step.dependencies:
            if dependency not in valid_ids:
                raise ValueError(f"任务 {step.id} 依赖不存在的任务 {dependency}")
            if dependency == step.id:
                raise ValueError("任务不能依赖自身")

    # 使用拓扑排序检查循环依赖
    remaining = {step.id: set(step.dependencies) for step in steps}

    while remaining:
        ready = [
            task_id
            for task_id, dependencies in remaining.items()
            if not dependencies
        ]

        if not ready:
            raise ValueError("任务计划存在循环依赖")

        for task_id in ready:
            del remaining[task_id]

        for dependencies in remaining.values():
            dependencies.difference_update(ready)

    return steps`,

  run_loop: String.raw`# harness.py：run()（精简版，去掉 print，逻辑与原文一致）
def run(self, task):
    state = AgentState(task=task)
    state.status = "planning"

    try:
        state.plan = self.build_plan(task)
    except Exception as e:
        state.status = "failed"
        state.final_answer = f"任务规划失败：{e}"
        return state

    state.status = "running"
    total_steps = 0
    replan_count = 0

    while total_steps < self.max_steps:
        # 找到当前可以执行的任务
        ready_steps = self.executor.get_ready_steps(state.plan)

        if not ready_steps:
            pending = [s for s in state.plan if s.status == "pending"]

            if pending:
                state.status = "failed"
                state.final_answer = "计划存在循环依赖或无法满足的任务依赖。"
                return state

            break

        # 本版本按顺序执行，不并行调用工具
        step = ready_steps[0]
        total_steps += 1
        state.step = total_steps

        result = self.executor.execute_step(step)

        state.tool_results.append({
            "step_id": step.id,
            "tool": step.tool_name,
            "result": result
        })

        # Reflection：分析执行结果
        decision = self.reflector.reflect(
            task=task,
            step=step,
            result=result,
            history=state.reflection_history
        )

        action = decision["decision"]

        state.reflection_history.append({
            "step_id": step.id,
            "decision": action,
            "reason": decision["reason"]
        })

        # 1. 任务成功
        if action == "continue":
            if not result["success"]:
                step.status = "failed"
                step.error = "Reflection 判断与执行结果不一致"
            continue

        # 2. 重试
        elif action == "retry":
            if step.attempts >= self.max_retries:
                step.status = "failed"
                step.error = "超过最大重试次数"
                continue

            new_arguments = decision.get("new_arguments", {})

            if not new_arguments:
                step.status = "failed"
                step.error = "Reflection 没有提供有效重试参数"
                continue

            # 校验新参数
            tool = self.registry.get_tool(step.tool_name)

            try:
                Draft202012Validator(tool["parameters"]).validate(new_arguments)
            except Exception as e:
                step.status = "failed"
                step.error = f"重试参数不合法：{e}"
                continue

            step.arguments = new_arguments
            step.status = "pending"
            continue

        # 3. 重新规划
        elif action == "replan":
            if replan_count >= self.max_replans:
                state.status = "failed"
                state.final_answer = "超过最大重新规划次数，任务停止。"
                return state

            replan_count += 1
            state.plan = self.build_plan(task, decision.get("reason", ""))
            continue

        # 4. 完成任务
        elif action == "finish":
            all_completed = all(s.status == "completed" for s in state.plan)

            if not all_completed:
                state.status = "failed"
                state.final_answer = "Reflection 提前判断任务完成，但仍存在未完成的计划任务。"
                return state

            break

        else:
            state.status = "failed"
            state.final_answer = f"未知 Reflection 决策：{action}"
            return state

    # 检查执行上限
    if total_steps >= self.max_steps and any(
        s.status in ("pending", "running") for s in state.plan
    ):
        state.status = "stopped"
        state.final_answer = "达到最大执行步数，任务未全部完成。"
        return state

    # 检查所有计划任务是否成功
    if not all(s.status == "completed" for s in state.plan):
        state.status = "failed"
        state.final_answer = "部分子任务执行失败，无法确认整体任务完成。"
        return state

    # 生成最终答案
    summary = [
        {"task": s.description, "result": s.result}
        for s in state.plan
    ]

    response = self.agent.client.responses.create(
        model=self.agent.model,
        instructions="你是一个 AI Agent 报告生成器……",
        input=[{
            "role": "user",
            "content": (
                f"原始任务：{task}\n"
                f"执行结果：{json.dumps(summary, ensure_ascii=False)}\n"
                "请整理最终答案。"
            )
        }]
    )

    state.final_answer = response.output_text
    state.status = "completed"

    return state`,

  planner_v2: String.raw`# planning/planner.py（支持失败反馈后的重新规划）
import json


class Planner:

    def __init__(self, client, model):
        self.client = client
        self.model = model

    def create_plan(self, task, tool_schemas, feedback=""):
        tool_descriptions = []

        for tool in tool_schemas:
            tool_descriptions.append({
                "name": tool["name"],
                "description": tool["description"],
                "parameters": tool["parameters"]
            })

        prompt = f"""
        用户原始任务：
        {task}

        可用工具：
        {json.dumps(tool_descriptions, ensure_ascii=False)}

        上一次执行失败的反馈：
        {feedback}

        请制定一份新的执行计划。

        要求：
        1. 只使用已经注册的工具。
        2. 每个任务对应一个真实工具调用。
        3. 参数必须符合工具 Schema。
        4. 通过 dependencies 设置任务依赖。
        5. 不要重复已经成功完成且仍然有效的工作。
        6. 如果不需要工具，返回空 steps。
        7. 不要编造执行结果。

        返回格式：
        {{
            "steps": [
                {{
                    "id": 1,
                    "description": "搜索 Python",
                    "tool_name": "search",
                    "arguments": {{"query": "Python"}},
                    "dependencies": []
                }}
            ]
        }}
        """

        response = self.client.responses.create(
            model=self.model,
            instructions=(
                "你是专业的任务规划器。"
                "只负责生成任务计划，不执行工具。"
                "严格按照 JSON 格式返回。"
            ),
            input=prompt,
            text={
                "format": {
                    "type": "json_object"
                }
            }
        )

        data = json.loads(response.output_text)

        if not isinstance(data.get("steps"), list):
            raise ValueError("Planner 返回的 steps 格式错误")

        return data["steps"]`,

  plan_call: String.raw`# harness.py：把 feedback 真正传给 Planner
plan_data = self.planner.create_plan(
    task,
    self.registry.list_tools(),
    feedback=feedback
)`,

  main: String.raw`# main.py
from tools import registry
from llm.openai_agent import OpenAIAgent
from harness import AgentHarness


def main():

    # 1. 初始化真实 LLM
    agent = OpenAIAgent()

    # 2. 创建 Agent Harness
    harness = AgentHarness(
        agent=agent,
        registry=registry,
        max_steps=10,
        max_retries=2,
        max_replans=1
    )

    # 3. 接收用户任务
    task = input("\n请输入任务：")

    # 4. 执行完整 Agent 工作流
    state = harness.run(task)

    # 5. 输出执行报告
    print("\n========== Agent 执行报告 ==========")
    print("任务状态：", state.status)
    print("执行次数：", state.step)
    print("工具调用次数：", len(state.tool_results))
    print("反思次数：", len(state.reflection_history))

    print("\n========== 任务计划 ==========")

    for step in state.plan:
        print({
            "id": step.id,
            "description": step.description,
            "tool": step.tool_name,
            "status": step.status,
            "attempts": step.attempts
        })

    print("\n========== 最终答案 ==========")
    print(state.final_answer)


if __name__ == "__main__":
    main()`,

  reqs: String.raw`# requirements.txt
openai>=2.0.0
python-dotenv>=1.0.0
jsonschema>=4.20.0

# 安装
pip install -r requirements.txt`,

  validate_args: String.raw`# harness.py：导入区
from jsonschema import Draft202012Validator

# build_plan() 里，完成工具名称检查后
tool = self.registry.get_tool(tool_name)

Draft202012Validator(
    tool["parameters"]
).validate(item["arguments"])`,

  toposort: String.raw`# harness.py：依赖检查后，用拓扑排序检查循环依赖
remaining = {
    step.id: set(step.dependencies)
    for step in steps
}

while remaining:
    ready = [
        task_id
        for task_id, dependencies in remaining.items()
        if not dependencies
    ]

    if not ready:
        raise ValueError("任务计划存在循环依赖")

    for task_id in ready:
        del remaining[task_id]

    for dependencies in remaining.values():
        dependencies.difference_update(ready)`,

  search_fail: String.raw`# tools/search.py（临时制造异常，用于测试四）
def search(query):
    if "Python" in query:
        raise RuntimeError("模拟搜索接口异常")

    return {
        "query": query,
        "results": [f"{query} 的搜索结果"]
    }`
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

/* ================= 03：任务分解演示 ================= */
(function(){
  const TASKS = [
    {
      label: '研究 Python / ML / DL 区别',
      task: '请搜索 Python、机器学习和深度学习的相关资料，比较三者的区别，并计算三者的学习时间占比。',
      steps: [
        { id: 1, description: '搜索 Python 资料', tool_name: 'search', arguments: { query: 'Python' }, dependencies: [] },
        { id: 2, description: '搜索机器学习资料', tool_name: 'search', arguments: { query: '机器学习' }, dependencies: [] },
        { id: 3, description: '搜索深度学习资料', tool_name: 'search', arguments: { query: '深度学习' }, dependencies: [] },
        { id: 4, description: '比较三者区别', tool_name: 'search', arguments: { query: 'Python 机器学习 深度学习 区别' }, dependencies: [1, 2, 3] },
        { id: 5, description: '计算学习时间占比', tool_name: 'calculator', arguments: { a: 30, b: 70, operation: 'add' }, dependencies: [4] },
        { id: 6, description: '生成学习报告', tool_name: 'search', arguments: { query: '学习知识点报告' }, dependencies: [5] }
      ],
      note: '拆成 6 个子任务。<b>1、2、3 互不依赖</b>（理论上可并行），4 要等它们三个全部完成，5 等 4，6 等 5 —— 正好对应原文那张依赖图。'
    },
    {
      label: '链式依赖',
      task: '先搜索 Python，再搜索机器学习，最后搜索深度学习。',
      steps: [
        { id: 1, description: '搜索 Python', tool_name: 'search', arguments: { query: 'Python' }, dependencies: [] },
        { id: 2, description: '搜索机器学习', tool_name: 'search', arguments: { query: '机器学习' }, dependencies: [1] },
        { id: 3, description: '搜索深度学习', tool_name: 'search', arguments: { query: '深度学习' }, dependencies: [2] }
      ],
      note: '「先…再…最后」被翻译成一条链：每个任务都依赖前一个。Executor 每轮只会给出一个 ready 任务，顺序天然被锁死。'
    },
    {
      label: '计算 100 ÷ 0',
      task: '请计算 100 除以 0。',
      steps: [
        { id: 1, description: '计算 100 除以 0', tool_name: 'calculator', arguments: { a: 100, b: 0, operation: 'divide' }, dependencies: [] }
      ],
      note: '只拆出 1 个子任务。注意参数 <code class="inline">b = 0</code> —— 工具会返回失败，这就是<b>测试二</b>要观察的场景：Reflection 该怎么判？'
    },
    {
      label: '不需要工具',
      task: '你好，介绍一下你自己。',
      steps: [],
      note: 'Planner 返回<b>空 steps</b>（要求 6）。此时 <code class="inline">get_ready_steps()</code> 为空、也没有 pending 任务 → 直接 break，最后由报告生成环节回答。'
    }
  ];

  const btns = document.getElementById('plBtns');
  const taskEl = document.getElementById('plTask');
  const jsonEl = document.getElementById('plJson');
  const noteEl = document.getElementById('plNote');
  let cur = 0;

  function render(){
    const t = TASKS[cur];
    btns.querySelectorAll('button').forEach(function(b, i){ b.classList.toggle('on', i === cur); });
    taskEl.textContent = t.task;
    jsonEl.textContent = JSON.stringify(t.steps, null, 2);
    const noDep = t.steps.filter(function(s){ return !s.dependencies.length; }).length;
    noteEl.innerHTML = '<p style="margin-top:0"><b>共 ' + t.steps.length + ' 步</b>' +
      (t.steps.length ? '，其中无依赖（可并行）的有 ' + noDep + ' 个。' : '。') + '</p>' + t.note;
  }

  TASKS.forEach(function(t, i){
    const b = document.createElement('button');
    b.className = 'btn';
    b.textContent = t.label;
    b.onclick = function(){ cur = i; render(); };
    btns.appendChild(b);
  });
  render();
})();

/* ================= 04：依赖调度模拟器 ================= */
(function(){
  const PLAN = [
    { id: 1, description: '搜索 Python 资料', tool: 'search', deps: [] },
    { id: 2, description: '搜索机器学习资料', tool: 'search', deps: [] },
    { id: 3, description: '搜索深度学习资料', tool: 'search', deps: [] },
    { id: 4, description: '比较三者区别', tool: 'search', deps: [1, 2, 3] },
    { id: 5, description: '计算学习时间占比', tool: 'calculator', deps: [4] },
    { id: 6, description: '生成学习报告', tool: 'search', deps: [5] }
  ];

  const stepsEl = document.getElementById('exSteps');
  const logEl = document.getElementById('exLog');
  const failBox = document.getElementById('exFail');
  let steps, round, logs, done, lastReady;

  function reset(){
    steps = PLAN.map(function(p){
      return { id: p.id, description: p.description, tool: p.tool, deps: p.deps.slice(), status: 'pending', attempts: 0 };
    });
    round = 0; logs = []; done = false; lastReady = [];
    render();
  }

  function getReady(){
    const completed = steps.filter(function(s){ return s.status === 'completed'; }).map(function(s){ return s.id; });
    return steps.filter(function(s){
      return s.status === 'pending' && s.deps.every(function(d){ return completed.indexOf(d) >= 0; });
    });
  }

  function next(){
    if (done) { logs.push('（已结束，点「重置」重新开始）'); render(); return; }
    round += 1;
    const ready = getReady();
    lastReady = ready.map(function(s){ return s.id; });
    logs.push('── 第 ' + round + ' 轮 ──');
    logs.push('get_ready_steps() → [' + lastReady.join(', ') + ']');

    if (!ready.length) {
      const pending = steps.filter(function(s){ return s.status === 'pending'; });
      if (pending.length) {
        logs.push('⚠️ 没有可执行任务，但任务 ' + pending.map(function(s){ return s.id; }).join(', ') + ' 仍是 pending');
        logs.push('   → status = "failed"：计划存在循环依赖或无法满足的任务依赖。');
      } else {
        logs.push('没有 pending 任务 → break，循环结束。');
      }
      done = true;
      render();
      return;
    }

    const s = ready[0];
    logs.push('串行取 ready_steps[0] → 任务 ' + s.id + '：' + s.description);
    s.status = 'running';
    s.attempts += 1;

    if (failBox.checked && s.id === 2) {
      s.status = 'failed';
      logs.push('执行结果： {"success": false, "error": "模拟搜索接口异常"} → failed');
    } else {
      s.status = 'completed';
      logs.push('执行结果： {"success": true, ...} → completed');
    }
    render();
  }

  function render(){
    stepsEl.innerHTML = steps.map(function(s){
      const rdy = lastReady.indexOf(s.id) >= 0;
      return '<div class="stepcard' + (rdy ? ' rdy' : '') + '">' +
        '<div class="hd"><span class="id">任务 ' + s.id + '</span>' +
        '<span class="badge ' + s.status + '">' + s.status + '</span>' +
        '<span class="dep">tool=' + s.tool + ' · deps=[' + s.deps.join(',') + '] · attempts=' + s.attempts + '</span></div>' +
        '<div class="ds">' + esc(s.description) + '</div></div>';
    }).join('');
    logEl.textContent = logs.length ? logs.join('\n') : '（点「推进一轮」开始）';
    logEl.scrollTop = logEl.scrollHeight;
  }

  document.getElementById('exNext').onclick = next;
  document.getElementById('exReset').onclick = reset;
  failBox.onchange = reset;
  reset();
})();

/* ================= 05：Reflection 决策演练 ================= */
(function(){
  const DECISIONS = ['continue', 'retry', 'replan', 'finish'];
  const CASES = [
    {
      label: '搜索成功',
      step: { id: 1, description: '搜索 Python 资料', tool_name: 'search', arguments: { query: 'Python' } },
      result: { success: true, result: { query: 'Python', results: ['关于 Python 的搜索结果 1', '关于 Python 的搜索结果 2'] } },
      left: '还有 5 个子任务未执行',
      ans: 'continue',
      why: '工具成功 → continue。注意不能选 finish：Harness 会检查 <code class="inline">all_completed</code>，还有未完成任务就 finish 会直接判 failed。',
      act: 'Harness：进入下一轮 <code class="inline">get_ready_steps()</code>。'
    },
    {
      label: 'query 为空',
      step: { id: 2, description: '搜索机器学习资料', tool_name: 'search', arguments: { query: '' } },
      result: { success: false, error: 'query 不能为空' },
      left: '还有 4 个子任务未执行',
      ans: 'retry',
      why: '失败原因是参数不合法，而且改参数<b>不违背用户原意</b>（用户本来就要搜机器学习）→ retry，并给出 <code class="inline">new_arguments</code>。',
      act: 'Harness：校验 attempts &lt; max_retries、new_arguments 非空、通过工具 Schema → 换参数，status 回到 pending 重跑。'
    },
    {
      label: '100 ÷ 0',
      step: { id: 1, description: '计算 100 除以 0', tool_name: 'calculator', arguments: { a: 100, b: 0, operation: 'divide' } },
      result: { success: false, error: '除数不能为零' },
      left: '这是唯一的子任务',
      ans: 'replan',
      why: '把 b 改成 10 就不是用户要算的题了 —— retry 会<b>篡改用户原意</b>；现有工具也解决不了 → 只能 replan。（本版本没有「直接放弃」这个决策，最后靠 max_replans 兜底。）',
      act: 'Harness：replan_count + 1，把失败原因当 feedback 重新规划；超过 max_replans 就 failed。'
    },
    {
      label: '搜索接口异常',
      step: { id: 1, description: '搜索 Python 教程', tool_name: 'search', arguments: { query: 'Python 教程' } },
      result: { success: false, error: '模拟搜索接口异常' },
      left: '还有 2 个子任务未执行',
      ans: 'replan',
      why: '工具本身坏了，改参数没用 → replan。原文测试四就是人为制造这个异常来观察重新规划。',
      act: 'Harness：重新规划；如果新计划还用同一个坏工具，会再次失败，max_replans 耗尽后停止（不会无限循环）。'
    },
    {
      label: '最后一步成功',
      step: { id: 6, description: '生成学习报告', tool_name: 'search', arguments: { query: '学习知识点报告' } },
      result: { success: true, result: { query: '学习知识点报告', results: ['…'] } },
      left: '所有 6 个子任务都已 completed',
      ans: 'finish',
      why: '全部任务完成、用户目标达成 → finish。',
      act: 'Harness：再校验一次 <code class="inline">all_completed</code>，通过才 break，然后汇总各步结果生成最终报告。'
    },
    {
      label: '想提前收尾',
      step: { id: 2, description: '搜索机器学习资料', tool_name: 'search', arguments: { query: '机器学习' } },
      result: { success: true, result: { query: '机器学习', results: ['…'] } },
      left: '还有 4 个子任务未执行（其中 3 个已经 ready）',
      ans: 'continue',
      why: '模型有时会「觉得够了」就返回 finish，但任务没跑完。Harness 的 <code class="inline">all_completed</code> 校验会把它拦下并判 failed —— 所以这里必须选 continue。',
      act: 'Harness：继续执行剩余任务。'
    }
  ];

  const btns = document.getElementById('rfBtns');
  const caseEl = document.getElementById('rfCase');
  const optsEl = document.getElementById('rfOpts');
  const fbEl = document.getElementById('rfFb');
  let cur = 0;

  function render(){
    const c = CASES[cur];
    btns.querySelectorAll('button').forEach(function(b, i){ b.classList.toggle('on', i === cur); });
    caseEl.innerHTML =
      '<div class="kv" style="margin-bottom:6px">' +
      '<span class="k">子任务</span><span>任务 ' + c.step.id + '：' + esc(c.step.description) + '</span>' +
      '<span class="k">工具</span><span>' + c.step.tool_name + '</span>' +
      '<span class="k">参数</span><span>' + esc(JSON.stringify(c.step.arguments)) + '</span>' +
      '<span class="k">执行结果</span><span>' + esc(JSON.stringify(c.result)) + '</span>' +
      '<span class="k">计划进度</span><span>' + esc(c.left) + '</span></div>';
    optsEl.innerHTML = '';
    fbEl.innerHTML = '';
    DECISIONS.forEach(function(d){
      const b = document.createElement('button');
      b.className = 'btn';
      b.innerHTML = '<span class="dec ' + d + '">' + d + '</span>';
      b.style.marginRight = '6px';
      b.onclick = function(){
        optsEl.querySelectorAll('button').forEach(function(x){ x.classList.remove('on'); });
        const right = d === c.ans;
        b.classList.add('on');
        fbEl.innerHTML = '<div class="chk ' + (right ? 'ok' : 'bad') + '">' +
          '<div class="t">' + (right ? '✓ 选对了：' : '✗ 更合适的是 ' + c.ans + '：') + '</div>' +
          '<div style="margin-top:4px">' + c.why + '</div>' +
          '<div style="margin-top:6px;color:var(--fg3)">' + c.act + '</div></div>';
      };
      optsEl.appendChild(b);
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

/* ================= 07：run() 单步执行 ================= */
(function(){
  const LOOP_LINES = [
    'def run(self, task):',
    '    state = AgentState(task=task)',
    '    state.status = "planning"',
    '    state.plan = self.build_plan(task)',
    '    state.status = "running"',
    '    while total_steps < self.max_steps:',
    '        ready_steps = self.executor.get_ready_steps(state.plan)',
    '        if not ready_steps: break / failed',
    '        step = ready_steps[0]',
    '        total_steps += 1',
    '        result = self.executor.execute_step(step)',
    '        state.tool_results.append({...})',
    '        decision = self.reflector.reflect(...)',
    '        action = decision["decision"]',
    '        if action == "continue": continue',
    '        elif action == "retry": 校验参数 → status = "pending"',
    '        elif action == "replan": state.plan = self.build_plan(task, feedback)',
    '        elif action == "finish": break',
    '    if total_steps >= max_steps 且有未完成: status = "stopped"',
    '    if not all completed: status = "failed"',
    '    state.final_answer = 生成最终报告(...)',
    '    state.status = "completed"',
    '    return state'
  ];

  const SCEN = {
    ok: {
      task: '请搜索 Python 与机器学习的资料，并计算两者学习时间占比。',
      defaultMax: 10,
      plan: function(){
        return [
          { id: 1, description: '搜索 Python 资料', tool_name: 'search', arguments: { query: 'Python' }, dependencies: [] },
          { id: 2, description: '搜索机器学习资料', tool_name: 'search', arguments: { query: '机器学习' }, dependencies: [1] },
          { id: 3, description: '计算学习时间占比', tool_name: 'calculator', arguments: { a: 40, b: 60, operation: 'add' }, dependencies: [2] }
        ];
      },
      reflect: function(step, res, ctx){
        const allDone = ctx.plan.every(function(s){ return s.status === 'completed'; });
        return allDone
          ? { decision: 'finish', reason: '全部子任务已完成，可以生成最终报告' }
          : { decision: 'continue', reason: '任务执行成功' };
      },
      report: 'Python 40% + 机器学习 60%：学习时间占比已按搜索结果整理成报告。'
    },
    retry: {
      task: '请搜索 Python 的相关资料。',
      defaultMax: 10,
      plan: function(){
        return [
          { id: 1, description: '搜索 Python 资料', tool_name: 'search', arguments: { query: '' }, dependencies: [] }
        ];
      },
      reflect: function(step, res){
        return res.success
          ? { decision: 'continue', reason: '任务执行成功' }
          : { decision: 'retry', reason: 'query 为空导致搜索失败，改用更具体的关键词重试', new_arguments: { query: 'Python' } };
      },
      report: '已根据搜索结果整理出 Python 的核心知识点。'
    },
    div0: {
      task: '请计算 100 除以 0。',
      defaultMax: 10,
      plan: function(){
        return [
          { id: 1, description: '计算 100 除以 0', tool_name: 'calculator', arguments: { a: 100, b: 0, operation: 'divide' }, dependencies: [] }
        ];
      },
      reflect: function(){
        return { decision: 'replan', reason: '除数为零；不能改动用户原始算式，现有工具无法完成，需要重新规划' };
      },
      report: ''
    },
    stopped: {
      task: '请依次搜索 Python、机器学习、深度学习，并计算学习时间占比。',
      defaultMax: 2,
      plan: function(){
        return [
          { id: 1, description: '搜索 Python 资料', tool_name: 'search', arguments: { query: 'Python' }, dependencies: [] },
          { id: 2, description: '搜索机器学习资料', tool_name: 'search', arguments: { query: '机器学习' }, dependencies: [1] },
          { id: 3, description: '搜索深度学习资料', tool_name: 'search', arguments: { query: '深度学习' }, dependencies: [2] },
          { id: 4, description: '计算学习时间占比', tool_name: 'calculator', arguments: { a: 30, b: 70, operation: 'add' }, dependencies: [3] }
        ];
      },
      reflect: function(){ return { decision: 'continue', reason: '任务执行成功' }; },
      report: '四项子任务全部完成。'
    },
    cycle: {
      task: '请搜索 Python、机器学习、深度学习的区别。',
      defaultMax: 10,
      planError: '任务计划存在循环依赖',
      plan: function(){ return []; },
      reflect: function(){ return { decision: 'continue', reason: '' }; },
      report: ''
    }
  };

  function execTool(step){
    const a = step.arguments;
    if (step.tool_name === 'search') {
      if (!a.query) return { success: false, error: 'query 不能为空' };
      return { success: true, result: { query: a.query, results: ['关于 ' + a.query + ' 的搜索结果 1', '关于 ' + a.query + ' 的搜索结果 2'] } };
    }
    if (step.tool_name === 'calculator') {
      if (a.operation === 'divide' && a.b === 0) return { success: false, error: '除数不能为零' };
      const v = a.operation === 'add' ? a.a + a.b
              : a.operation === 'subtract' ? a.a - a.b
              : a.operation === 'multiply' ? a.a * a.b : a.a / a.b;
      return { success: true, result: v };
    }
    return { success: false, error: '工具不存在: ' + step.tool_name };
  }

  function cloneStep(s){
    return { id: s.id, description: s.description, tool_name: s.tool_name,
             arguments: JSON.parse(JSON.stringify(s.arguments)), dependencies: s.dependencies.slice(),
             status: 'pending', result: null, attempts: 0, error: null };
  }

  function simulate(key, maxSteps){
    const sc = SCEN[key];
    const st = { task: sc.task, status: 'initialized', step: 0, plan: [], tool_results: [], reflection_history: [], final_answer: '' };
    const trace = [];
    function snap(line, note, log){
      trace.push({ line: line, note: note, log: log || '', state: JSON.parse(JSON.stringify(st)) });
    }

    snap(2, '建档：AgentState(task=task)，plan 与 reflection_history 都是空列表。');
    st.status = 'planning';
    snap(3, 'status = "planning"：先规划，后执行。', '\n========== 开始任务规划 ==========');

    if (sc.planError) {
      snap(4, 'build_plan() 抛异常：' + sc.planError + '（拓扑排序发现没有任务可以先跑）。');
      st.status = 'failed';
      st.final_answer = '任务规划失败：' + sc.planError;
      snap(4, 'except 分支：status = "failed"，final_answer 写入规划失败原因，直接 return。', st.final_answer);
      return trace;
    }

    st.plan = sc.plan().map(cloneStep);
    snap(4, 'build_plan()：Planner 生成计划 → 校验工具名 / 参数 Schema / ID 唯一 / 依赖存在 / 无环 → 得到 ' + st.plan.length + ' 个 PlanStep。',
         '\n========== 生成执行计划 ==========\n' + st.plan.map(function(s){ return '任务 ' + s.id + ': ' + s.description; }).join('\n'));

    st.status = 'running';
    snap(5, 'status = "running"：进入执行循环。');

    let total = 0, replans = 0;

    while (total < maxSteps) {
      snap(6, 'while total_steps(' + total + ') < max_steps(' + maxSteps + ')：进入下一轮。');

      const completedIds = st.plan.filter(function(s){ return s.status === 'completed'; }).map(function(s){ return s.id; });
      const ready = st.plan.filter(function(s){
        return s.status === 'pending' && s.dependencies.every(function(d){ return completedIds.indexOf(d) >= 0; });
      });
      snap(7, 'get_ready_steps()：pending 且依赖全部 completed 的任务 → [' + ready.map(function(s){ return s.id; }).join(', ') + ']' + (ready.length ? '' : '（空）'));

      if (!ready.length) {
        const pending = st.plan.filter(function(s){ return s.status === 'pending'; });
        if (pending.length) {
          st.status = 'failed';
          st.final_answer = '计划存在循环依赖或无法满足的任务依赖。';
          snap(8, '没有可执行任务，但任务 ' + pending.map(function(s){ return s.id; }).join(', ') + ' 仍是 pending → 判定依赖无法满足。', st.final_answer);
          return trace;
        }
        snap(8, '没有 pending 任务了 → break，跳出循环。');
        break;
      }

      const step = ready[0];
      snap(9, '串行执行：取 ready_steps[0] → 任务 ' + step.id + '（本版本不并行）。');

      total += 1;
      st.step = total;
      snap(10, 'total_steps += 1；state.step = ' + total,
           '\n========== 执行任务 ' + step.id + ' ==========\n任务： ' + step.description);

      step.status = 'running';
      step.attempts += 1;
      const res = execTool(step);
      step.result = res;
      if (res.success) { step.status = 'completed'; step.error = null; }
      else { step.status = 'failed'; step.error = res.error; }
      st.tool_results.push({ step_id: step.id, tool: step.tool_name, result: res });
      snap(11, 'execute_step()：attempts = ' + step.attempts + '，工具返回 ' + JSON.stringify(res) + ' → status = "' + step.status + '"。',
           '执行结果： ' + JSON.stringify(res));
      snap(12, 'state.tool_results.append({step_id, tool, result})：共 ' + st.tool_results.length + ' 条。');

      const d = sc.reflect(step, res, { total: total, replans: replans, plan: st.plan });
      snap(13, 'reflector.reflect(task, step, result, history)：把子任务、参数、结果、历史反思一起交给 LLM。');
      st.reflection_history.push({ step_id: step.id, decision: d.decision, reason: d.reason });
      snap(14, 'action = decision["decision"] → "' + d.decision + '"；原因：' + d.reason,
           '\n========== Reflection ==========\n决策： ' + d.decision + '\n原因： ' + d.reason);

      if (d.decision === 'continue') {
        const warn = res.success ? '' : '（但工具其实失败了 → 强制标 failed，依赖它的任务会永远 pending）';
        snap(15, 'continue：任务成功，进入下一轮。' + warn);
        continue;
      }

      if (d.decision === 'retry') {
        if (step.attempts >= 2) {
          step.status = 'failed';
          step.error = '超过最大重试次数';
          snap(16, 'retry 但 attempts(' + step.attempts + ') >= max_retries(2) → 标 failed，不再重试。');
          continue;
        }
        const na = d.new_arguments || {};
        if (!Object.keys(na).length) {
          step.status = 'failed';
          step.error = 'Reflection 没有提供有效重试参数';
          snap(16, 'retry 但 new_arguments 为空 → 标 failed。');
          continue;
        }
        step.arguments = na;
        step.status = 'pending';
        step.error = null;
        snap(16, 'retry：新参数 ' + JSON.stringify(na) + ' 通过 Schema 校验 → 换参数，status 回到 "pending"，下一轮重新执行。');
        continue;
      }

      if (d.decision === 'replan') {
        if (replans >= 1) {
          st.status = 'failed';
          st.final_answer = '超过最大重新规划次数，任务停止。';
          snap(17, 'replan 但 replan_count(' + replans + ') >= max_replans(1) → 停止，status = "failed"。', st.final_answer);
          return trace;
        }
        replans += 1;
        st.plan = sc.plan().map(cloneStep);
        snap(17, 'replan：把失败原因作为 feedback 传给 Planner → 重新生成计划（' + st.plan.length + ' 步）。注意已完成任务的结果不会带过去。',
             '\n========== 重新规划 ==========');
        continue;
      }

      if (d.decision === 'finish') {
        const allDone = st.plan.every(function(s){ return s.status === 'completed'; });
        if (!allDone) {
          st.status = 'failed';
          st.final_answer = 'Reflection 提前判断任务完成，但仍存在未完成的计划任务。';
          snap(18, 'finish 但仍有未完成任务 → 硬校验拦下，status = "failed"。', st.final_answer);
          return trace;
        }
        snap(18, 'finish：所有任务 completed → break。');
        break;
      }

      st.status = 'failed';
      st.final_answer = '未知 Reflection 决策：' + d.decision;
      snap(18, st.final_answer);
      return trace;
    }

    if (total >= maxSteps && st.plan.some(function(s){ return s.status === 'pending' || s.status === 'running'; })) {
      st.status = 'stopped';
      st.final_answer = '达到最大执行步数，任务未全部完成。';
      snap(19, 'total_steps(' + total + ') >= max_steps(' + maxSteps + ') 且还有未完成任务 → status = "stopped"。', st.final_answer);
      return trace;
    }

    if (!st.plan.every(function(s){ return s.status === 'completed'; })) {
      st.status = 'failed';
      st.final_answer = '部分子任务执行失败，无法确认整体任务完成。';
      snap(20, '循环结束但并非全部 completed → status = "failed"。', st.final_answer);
      return trace;
    }

    st.final_answer = sc.report;
    snap(21, '把每个子任务的 description + result 汇总，交给 LLM 生成最终报告。');
    st.status = 'completed';
    snap(22, 'status = "completed"', '\n========== Agent 执行完成 ==========\n' + st.final_answer);
    snap(23, 'return state');
    return trace;
  }

  const codeEl = document.getElementById('lpCode');
  const noteEl = document.getElementById('lpNote');
  const stateEl = document.getElementById('lpState');
  const planEl = document.getElementById('lpPlan');
  const logEl = document.getElementById('lpLog');
  const posEl = document.getElementById('lpPos');
  const maxEl = document.getElementById('lpMax');
  const taskEl = document.getElementById('lpTask');
  const playBtn = document.getElementById('lpPlay');

  let trace = simulate('ok', 10), i = 0, timer = null;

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
      '<span class="k">status</span><span>"' + s.status + '"</span>' +
      '<span class="k">step</span><span>' + s.step + '</span>' +
      '<span class="k">plan</span><span>' + s.plan.length + ' 步</span>' +
      '<span class="k">tool_results</span><span>' + s.tool_results.length + ' 条</span>' +
      '<span class="k">reflection_history</span><span>' + s.reflection_history.length + ' 条</span>' +
      '<span class="k">final_answer</span><span>' + (s.final_answer === '' ? '""' : esc(s.final_answer)) + '</span>';

    planEl.innerHTML = s.plan.length
      ? s.plan.map(function(p){
          return '<div class="stepcard"><div class="hd"><span class="id">任务 ' + p.id + '</span>' +
            '<span class="badge ' + p.status + '">' + p.status + '</span>' +
            '<span class="dep">tool=' + p.tool_name + ' · deps=[' + p.dependencies.join(',') + '] · attempts=' + p.attempts + '</span></div>' +
            '<div class="ds">' + esc(p.description) + (p.error ? ' <span style="color:var(--err)">（' + esc(p.error) + '）</span>' : '') + '</div></div>';
        }).join('')
      : '<div class="mini">（空）</div>';

    let logs = '';
    for (let k = 0; k <= i; k++) logs += trace[k].log;
    logEl.textContent = logs.trim() || '（暂无输出）';
    logEl.scrollTop = logEl.scrollHeight;
    posEl.textContent = '第 ' + (i + 1) + ' / ' + trace.length + ' 步';
  }

  function stop(){ if (timer) { clearInterval(timer); timer = null; } playBtn.textContent = '自动播放'; }
  function rebuild(){ stop(); trace = simulate(taskEl.value, parseInt(maxEl.value, 10)); i = 0; render(); }

  document.getElementById('lpNext').onclick = function(){ stop(); if (i < trace.length - 1) i++; render(); };
  document.getElementById('lpPrev').onclick = function(){ stop(); if (i > 0) i--; render(); };
  document.getElementById('lpReset').onclick = function(){ stop(); i = 0; render(); };
  playBtn.onclick = function(){
    if (timer) { stop(); return; }
    if (i >= trace.length - 1) i = 0;
    playBtn.textContent = '暂停';
    timer = setInterval(function(){
      if (i < trace.length - 1) { i++; render(); } else { stop(); }
    }, 1000);
    render();
  };
  maxEl.onchange = rebuild;
  taskEl.onchange = function(){
    maxEl.value = String(SCEN[taskEl.value].defaultMax);
    rebuild();
  };

  render();
})();

/* ================= 10：计划校验器 ================= */
(function(){
  const TOOLS = {
    calculator: {
      required: ['a', 'b', 'operation'],
      properties: {
        a: { type: 'number' },
        b: { type: 'number' },
        operation: { type: 'string', enum: ['add', 'subtract', 'multiply', 'divide'] }
      }
    },
    search: {
      required: ['query'],
      properties: { query: { type: 'string' } }
    }
  };

  const PLANS = [
    {
      label: '✓ 合法计划',
      steps: [
        { id: 1, description: '搜索 Python', tool_name: 'search', arguments: { query: 'Python' }, dependencies: [] },
        { id: 2, description: '搜索机器学习', tool_name: 'search', arguments: { query: '机器学习' }, dependencies: [] },
        { id: 3, description: '计算占比', tool_name: 'calculator', arguments: { a: 40, b: 60, operation: 'add' }, dependencies: [1, 2] }
      ]
    },
    {
      label: '工具不存在',
      steps: [
        { id: 1, description: '打开网页', tool_name: 'browser', arguments: { url: 'https://example.com' }, dependencies: [] }
      ]
    },
    {
      label: '参数不合 Schema',
      steps: [
        { id: 1, description: '计算 100 mod 7', tool_name: 'calculator', arguments: { a: 100, b: 7, operation: 'mod' }, dependencies: [] }
      ]
    },
    {
      label: '重复 ID',
      steps: [
        { id: 1, description: '搜索 Python', tool_name: 'search', arguments: { query: 'Python' }, dependencies: [] },
        { id: 1, description: '搜索机器学习', tool_name: 'search', arguments: { query: '机器学习' }, dependencies: [] }
      ]
    },
    {
      label: '依赖不存在的任务',
      steps: [
        { id: 1, description: '搜索 Python', tool_name: 'search', arguments: { query: 'Python' }, dependencies: [] },
        { id: 2, description: '计算占比', tool_name: 'calculator', arguments: { a: 1, b: 2, operation: 'add' }, dependencies: [9] }
      ]
    },
    {
      label: '自依赖',
      steps: [
        { id: 1, description: '搜索 Python', tool_name: 'search', arguments: { query: 'Python' }, dependencies: [] },
        { id: 2, description: '搜索机器学习', tool_name: 'search', arguments: { query: '机器学习' }, dependencies: [2] }
      ]
    },
    {
      label: '循环依赖',
      steps: [
        { id: 1, description: '搜索 Python', tool_name: 'search', arguments: { query: 'Python' }, dependencies: [3] },
        { id: 2, description: '搜索机器学习', tool_name: 'search', arguments: { query: '机器学习' }, dependencies: [1] },
        { id: 3, description: '搜索深度学习', tool_name: 'search', arguments: { query: '深度学习' }, dependencies: [2] }
      ]
    }
  ];

  function checkArgs(toolName, args){
    const sch = TOOLS[toolName];
    const errs = [];
    sch.required.forEach(function(k){ if (!(k in args)) errs.push('缺少必填参数 ' + k); });
    Object.keys(args).forEach(function(k){ if (!sch.properties[k]) errs.push('多余参数 ' + k); });
    Object.keys(sch.properties).forEach(function(k){
      if (!(k in args)) return;
      const p = sch.properties[k], v = args[k];
      if (p.type === 'number' && typeof v !== 'number') errs.push(k + ' 应为 number');
      if (p.type === 'string' && typeof v !== 'string') errs.push(k + ' 应为 string');
      if (p.enum && p.enum.indexOf(v) < 0) errs.push(k + ' = "' + v + '" 不在 enum ' + JSON.stringify(p.enum) + ' 中');
    });
    return errs;
  }

  function validate(steps){
    const checks = [];
    let error = null;

    // 1 工具是否存在
    const badTool = steps.filter(function(s){ return !TOOLS[s.tool_name]; });
    checks.push({ name: '工具是否已注册', ok: !badTool.length,
      msg: badTool.length ? '计划包含不存在的工具：' + badTool.map(function(s){ return s.tool_name; }).join(', ') : '全部工具都在 registry 里' });
    if (badTool.length) error = 'ValueError: 计划包含不存在的工具：' + badTool[0].tool_name;

    // 2 参数 Schema
    let argErr = null;
    if (!error) {
      steps.forEach(function(s){
        const e = checkArgs(s.tool_name, s.arguments || {});
        if (e.length && !argErr) argErr = '任务 ' + s.id + '：' + e.join('；');
      });
    }
    checks.push({ name: '参数是否符合 Schema', ok: !argErr && !error,
      msg: argErr || (error ? '（上一步已失败，未执行）' : 'Draft202012Validator 校验通过') });
    if (argErr && !error) error = 'jsonschema.ValidationError: ' + argErr;

    // 3 ID 唯一
    const ids = steps.map(function(s){ return s.id; });
    const dup = ids.length !== new Set(ids).size;
    checks.push({ name: '任务 ID 是否唯一', ok: !dup && !error,
      msg: dup ? '存在重复 ID：' + ids.join(', ') : (error ? '（上一步已失败，未执行）' : '共 ' + ids.length + ' 个 ID，无重复') });
    if (dup && !error) error = 'ValueError: 计划中存在重复任务 ID';

    // 4 依赖存在
    let depErr = null;
    if (!error) {
      steps.forEach(function(s){
        (s.dependencies || []).forEach(function(d){
          if (ids.indexOf(d) < 0 && !depErr) depErr = '任务 ' + s.id + ' 依赖不存在的任务 ' + d;
        });
      });
    }
    checks.push({ name: '依赖的任务是否存在', ok: !depErr && !error,
      msg: depErr || (error ? '（上一步已失败，未执行）' : '所有依赖都能找到对应任务') });
    if (depErr && !error) error = 'ValueError: ' + depErr;

    // 5 自依赖
    let selfErr = null;
    if (!error) {
      steps.forEach(function(s){
        if ((s.dependencies || []).indexOf(s.id) >= 0 && !selfErr) selfErr = '任务 ' + s.id + ' 依赖自身';
      });
    }
    checks.push({ name: '是否依赖自身', ok: !selfErr && !error,
      msg: selfErr || (error ? '（上一步已失败，未执行）' : '没有任务依赖自己') });
    if (selfErr && !error) error = 'ValueError: 任务不能依赖自身';

    // 6 循环依赖（拓扑排序）
    let layers = [], cyc = false;
    if (!error) {
      const remaining = {};
      steps.forEach(function(s){
        remaining[String(s.id)] = new Set((s.dependencies || []).map(String));
      });
      while (Object.keys(remaining).length) {
        const ready = Object.keys(remaining).filter(function(id){ return remaining[id].size === 0; });
        if (!ready.length) { cyc = true; break; }
        layers.push(ready.map(Number));
        ready.forEach(function(id){ delete remaining[id]; });
        Object.keys(remaining).forEach(function(id){
          ready.forEach(function(r){ remaining[id].delete(r); });
        });
      }
    }
    checks.push({ name: '是否存在循环依赖', ok: !cyc && !error,
      msg: cyc ? '拓扑排序找不到任何可以先执行的任务' : (error ? '（上一步已失败，未执行）' : '拓扑排序通过') });
    if (cyc && !error) error = 'ValueError: 任务计划存在循环依赖';

    return { checks: checks, error: error, layers: layers };
  }

  const btns = document.getElementById('pvBtns');
  const jsonEl = document.getElementById('pvJson');
  const checksEl = document.getElementById('pvChecks');
  const resEl = document.getElementById('pvResult');
  let cur = 0;

  function render(){
    const p = PLANS[cur];
    btns.querySelectorAll('button').forEach(function(b, i){ b.classList.toggle('on', i === cur); });
    jsonEl.textContent = JSON.stringify(p.steps, null, 2);

    const r = validate(p.steps);
    checksEl.innerHTML = r.checks.map(function(c){
      return '<div class="chk ' + (c.ok ? 'ok' : 'bad') + '"><div class="t">' + (c.ok ? '✓ ' : '✗ ') + c.name + '</div>' +
        '<div style="margin-top:2px;font-size:12px">' + esc(c.msg) + '</div></div>';
    }).join('');

    if (r.error) {
      resEl.innerHTML = '<div class="note err" style="margin:0"><b>build_plan() 抛出异常</b><br><span class="mono" style="font-size:12.5px">' + esc(r.error) + '</span><br>' +
        '<span style="font-size:13px">run() 捕获后：status = "failed"，final_answer = "任务规划失败：…"，直接返回。</span></div>';
    } else {
      resEl.innerHTML = '<div class="note ok" style="margin:0"><b>校验通过，返回 ' + p.steps.length + ' 个 PlanStep</b><br>' +
        '<span style="font-size:13px">拓扑分层：' + r.layers.map(function(l){ return '[' + l.join(', ') + ']'; }).join(' → ') +
        '（同一层互不依赖，本版本仍串行执行）</span></div>';
    }
  }

  PLANS.forEach(function(p, i){
    const b = document.createElement('button');
    b.className = 'btn';
    b.textContent = p.label;
    b.onclick = function(){ cur = i; render(); };
    btns.appendChild(b);
  });
  render();
})();

/* ================= 自测 ================= */
(function(){
  const QS = [
    {
      q: '1. 第三节相对第二节最本质的变化是什么？',
      opts: ['换了一个更强的模型', 'LLM 先制定计划，Harness 按依赖执行，并用 Reflection 检查和调整计划', '把工具数量翻倍', '把 while 循环改成递归'],
      ans: 1,
      exp: '第二节是「LLM 决定下一次调哪个工具」；第三节是「LLM 先出计划 → Harness 管执行 → Reflection 管纠错」。'
    },
    {
      q: '2. Planner 请求里的 tool_choice="none" 是干什么的？',
      opts: ['禁止模型发起工具调用，只让它输出计划 JSON', '表示这次不需要工具列表', '让模型跳过 system 提示', '关闭流式输出'],
      ans: 0,
      exp: 'Planner 只负责生成计划、不执行工具，所以这次请求不允许模型发起工具调用，同时用 json_object 要求结构化输出。'
    },
    {
      q: '3. get_ready_steps() 挑出任务的条件是？',
      opts: ['所有任务里 id 最小的那个', 'status == "pending" 且它的所有 dependencies 都已 completed', 'status == "running" 的任务', 'description 里带「搜索」的任务'],
      ans: 1,
      exp: '两个条件同时满足才算 ready；因此前置任务失败时，依赖它的任务会永远停在 pending。'
    },
    {
      q: '4. Reflection 返回 retry 时，Harness 会做哪些校验？',
      opts: ['什么都不验，直接重跑', 'attempts 是否已到 max_retries、new_arguments 是否为空、是否通过工具的 JSON Schema 校验', '只检查任务 id 是否存在', '只检查工具名是否拼写正确'],
      ans: 1,
      exp: '三道校验任何一道不过就把任务标成 failed，避免模型用非法参数反复重试。'
    },
    {
      q: '5. max_steps 和 max_retries 的区别是？',
      opts: ['没有区别，都是限制总轮数', 'max_steps 限制工具执行总次数，max_retries 限制单个子任务的重试次数', 'max_steps 管规划，max_retries 管报告', 'max_retries 只在 replan 时生效'],
      ans: 1,
      exp: '两者同时存在才能避免无限重试；再加上 max_replans 限制重新规划次数，一共三个上限。'
    },
    {
      q: '6. build_plan() 里为什么要做拓扑排序？',
      opts: ['为了给任务排序好看', '为了检测循环依赖，防止模型生成永远无法执行的任务计划', '为了压缩 prompt 长度', '为了并行执行任务'],
      ans: 1,
      exp: '「1 依赖 2、2 依赖 3、3 依赖 1」这种计划永远没有 ready 任务，拓扑排序会在规划阶段就把它拦下。'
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
