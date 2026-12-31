// Auto-generated from part2.html — scoped chapter bundle for unified SPA
(function(){
  window.CHAPTERS = window.CHAPTERS || {};
  window.CHAPTERS["part2"] = {
    id: "part2",
    prefix: "p2-",
    toc: [{"id": "s0", "num": "00", "label": "目标与流程"}, {"id": "s1", "num": "01", "label": "技术选型"}, {"id": "s2", "num": "02", "label": "项目结构"}, {"id": "s3", "num": "03", "label": "依赖与配置"}, {"id": "s4", "num": "04", "label": "工具注册升级"}, {"id": "s5", "num": "05", "label": "参数 Schema"}, {"id": "s6", "num": "06", "label": "OpenAIAgent.think()"}, {"id": "s7", "num": "07", "label": "AgentState 改造"}, {"id": "s8", "num": "08", "label": "Harness 升级"}, {"id": "s9", "num": "09", "label": "main.py"}, {"id": "s10", "num": "10", "label": "三个测试任务"}, {"id": "s11", "num": "11", "label": "三个注意事项"}, {"id": "s12", "num": "12", "label": "能力变化"}, {"id": "s13", "num": "13", "label": "自测 6 题"}],
    html: "<!-- ============ 00 ============ -->\n  <section id=\"p2-s0\">\n    <h2><span class=\"num\">00</span>第二阶段的目标与流程</h2>\n    <p>第一阶段的核心是 <b>Harness</b>（框架能跑通），第二阶段的核心是 <b>LLM 驱动的决策能力</b>。要解决的核心问题只有一句：</p>\n    <div class=\"note\"><b>如何让 LLM 自己决定什么时候调用工具、调用什么工具，以及传递什么参数？</b></div>\n\n    <div class=\"card\">\n      <svg viewBox=\"0 0 680 190\" width=\"100%\" role=\"img\" aria-label=\"接入真实 LLM 后的执行流程\">\n        <title>接入真实 LLM 后的执行流程</title>\n        <desc>用户任务交给 LLM，LLM 判断是否需要工具，需要则发出 Function Calling 请求，由 Harness 执行工具并把 Observation 回灌，LLM 再次推理直到给出最终回答</desc>\n        <defs>\n          <marker id=\"p2-ah1\" viewBox=\"0 0 10 10\" refX=\"8\" refY=\"5\" markerWidth=\"6\" markerHeight=\"6\" orient=\"auto-start-reverse\">\n            <path d=\"M2 1L8 5L2 9\" fill=\"none\" stroke=\"context-stroke\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>\n          </marker>\n        </defs>\n        <g font-size=\"13\" font-weight=\"500\" fill=\"var(--fg)\">\n          <rect x=\"24\" y=\"30\" width=\"104\" height=\"44\" rx=\"8\" fill=\"var(--card)\" stroke=\"var(--border)\"/>\n          <text x=\"76\" y=\"52\" text-anchor=\"middle\" dominant-baseline=\"central\">用户任务</text>\n\n          <rect x=\"160\" y=\"30\" width=\"112\" height=\"44\" rx=\"8\" fill=\"var(--accent-soft)\" stroke=\"var(--accent-border)\"/>\n          <text x=\"216\" y=\"52\" text-anchor=\"middle\" dominant-baseline=\"central\" fill=\"var(--accent)\">LLM 推理</text>\n\n          <rect x=\"304\" y=\"30\" width=\"132\" height=\"44\" rx=\"8\" fill=\"var(--card)\" stroke=\"var(--border)\"/>\n          <text x=\"370\" y=\"52\" text-anchor=\"middle\" dominant-baseline=\"central\">需要工具吗？</text>\n\n          <rect x=\"468\" y=\"30\" width=\"124\" height=\"44\" rx=\"8\" fill=\"var(--card)\" stroke=\"var(--border)\"/>\n          <text x=\"530\" y=\"52\" text-anchor=\"middle\" dominant-baseline=\"central\">Function Calling</text>\n\n          <rect x=\"468\" y=\"118\" width=\"124\" height=\"44\" rx=\"8\" fill=\"var(--card)\" stroke=\"var(--border)\"/>\n          <text x=\"530\" y=\"140\" text-anchor=\"middle\" dominant-baseline=\"central\">Harness 执行工具</text>\n\n          <rect x=\"304\" y=\"118\" width=\"132\" height=\"44\" rx=\"8\" fill=\"var(--card)\" stroke=\"var(--border)\"/>\n          <text x=\"370\" y=\"140\" text-anchor=\"middle\" dominant-baseline=\"central\">Observation</text>\n\n          <rect x=\"160\" y=\"118\" width=\"112\" height=\"44\" rx=\"8\" fill=\"var(--card)\" stroke=\"var(--border)\"/>\n          <text x=\"216\" y=\"140\" text-anchor=\"middle\" dominant-baseline=\"central\">最终回答</text>\n        </g>\n        <g stroke=\"var(--fg2)\" stroke-width=\"1.2\" fill=\"none\">\n          <path d=\"M128 52 H156\" marker-end=\"url(#p2-ah1)\"/>\n          <path d=\"M272 52 H300\" marker-end=\"url(#p2-ah1)\"/>\n          <path d=\"M436 52 H464\" marker-end=\"url(#p2-ah1)\"/>\n          <path d=\"M530 74 V114\" marker-end=\"url(#p2-ah1)\"/>\n          <path d=\"M468 140 H440\" marker-end=\"url(#p2-ah1)\"/>\n          <path d=\"M304 140 H276\" marker-end=\"url(#p2-ah1)\"/>\n          <path d=\"M216 118 V78\" marker-end=\"url(#p2-ah1)\"/>\n        </g>\n        <g font-size=\"11\" fill=\"var(--fg3)\">\n          <text x=\"530\" y=\"96\" text-anchor=\"middle\">是：只返回调用请求</text>\n          <text x=\"500\" y=\"128\" text-anchor=\"end\">工具结果</text>\n          <text x=\"226\" y=\"96\">否</text>\n          <text x=\"386\" y=\"140\" text-anchor=\"middle\" font-size=\"11\" fill=\"var(--fg3)\">回灌后再推理</text>\n        </g>\n      </svg>\n    </div>\n\n    <div class=\"note warn\"><b>最关键的一句：</b>Function Calling <b>不是</b>让 OpenAI 直接执行你的 Python 函数，而是让模型<b>返回结构化的工具调用请求</b>；真正执行仍然由第一节写的 Harness 完成。执行权始终在 Harness 手里。</div>\n  </section>\n\n  <!-- ============ 01 ============ -->\n  <section id=\"p2-s1\">\n    <h2><span class=\"num\">01</span>技术选型</h2>\n    <p>继续用原生 Python，不引入 LangChain / LangGraph，把底层机制摸透。</p>\n    <table>\n      <tr><th>模块</th><th>技术</th><th>作用</th></tr>\n      <tr><td>LLM</td><td>OpenAI API</td><td>理解任务、规划决策</td></tr>\n      <tr><td>API 接口</td><td>Responses API</td><td>与模型交互（OpenAI 当前推荐的新接口，支持多轮工具调用）</td></tr>\n      <tr><td>Function Calling</td><td>JSON Schema</td><td>定义可调用工具</td></tr>\n      <tr><td>Tool Registry</td><td>Python</td><td>管理工具</td></tr>\n      <tr><td>Tool Executor</td><td>Python</td><td>执行模型选择的工具</td></tr>\n      <tr><td>State</td><td>Python dataclass</td><td>保存执行上下文</td></tr>\n      <tr><td>Harness</td><td>Python</td><td>管理完整执行循环</td></tr>\n    </table>\n  </section>\n\n  <!-- ============ 02 ============ -->\n  <section id=\"p2-s2\">\n    <h2><span class=\"num\">02</span>升级后的项目结构</h2>\n    <pre class=\"tree\">ai-agent-harness/\n├── main.py                 # 程序入口\n├── harness.py              # 控制模型决策、工具执行、结果反馈\n├── state.py                # 维护多轮执行状态（dataclass）\n├── config.py               # 读取模型名称和 API 配置\n├── requirements.txt\n├── .env                    # API Key（绝不提交）\n├── .gitignore\n├── llm/\n│   ├── __init__.py\n│   └── openai_agent.py     # 请求真实 LLM，解析 Function Calling\n└── tools/\n    ├── __init__.py         # ToolRegistry + ToolExecutor + registry 实例\n    ├── calculator.py\n    └── search.py</pre>\n    <p class=\"mini\">相比第一节新增：<code class=\"inline\">config.py</code>、<code class=\"inline\">llm/openai_agent.py</code>、<code class=\"inline\">requirements.txt</code>、<code class=\"inline\">.env</code>、<code class=\"inline\">.gitignore</code>；<code class=\"inline\">tools/__init__.py</code> 从空文件变成放 Registry / Executor 的地方。</p>\n  </section>\n\n  <!-- ============ 03 ============ -->\n  <section id=\"p2-s3\">\n    <h2><span class=\"num\">03</span>依赖与配置</h2>\n    <pre class=\"code\" data-code=\"deps\"></pre>\n    <pre class=\"code\" data-code=\"env\"></pre>\n    <pre class=\"code\" data-code=\"config\"></pre>\n    <pre class=\"code\" data-code=\"gitignore\"></pre>\n    <div class=\"note warn\">API Key 只能放在 <code class=\"inline\">.env</code>，并且 <code class=\"inline\">.gitignore</code> 必须包含 <code class=\"inline\">.env</code>——一旦提交到 GitHub，密钥就等于公开泄露，只能立刻吊销重发。</div>\n\n    <div class=\"demo\">\n      <div class=\"demo-h\"><span class=\"pill\">动手试试</span>模拟 <code class=\"inline\">git status</code>：看 <code class=\"inline\">.gitignore</code> 有没有把 <code class=\"inline\">.env</code> 挡住</div>\n      <div class=\"btns\" id=\"p2-giBtns\"></div>\n      <div class=\"two\">\n        <div class=\"pane\">\n          <h4>.gitignore 内容</h4>\n          <div class=\"log\" id=\"p2-giFile\"></div>\n        </div>\n        <div class=\"pane\">\n          <h4>git status 输出</h4>\n          <div class=\"log\" id=\"p2-giOut\"></div>\n        </div>\n      </div>\n    </div>\n  </section>\n\n  <!-- ============ 04 ============ -->\n  <section id=\"p2-s4\">\n    <h2><span class=\"num\">04</span>工具注册升级：让工具「会说话」</h2>\n    <p>第一节的 <code class=\"inline\">ToolRegistry</code> 只存 Python 函数。现在每个工具要同时拥有<b>可执行的函数</b>和<b>LLM 能读懂的参数描述</b>。</p>\n    <pre class=\"code\" data-code=\"registry\"></pre>\n\n    <table>\n      <tr><th>字段</th><th>用途</th></tr>\n      <tr><td><code class=\"inline\">function</code></td><td>Python 真正执行的函数</td></tr>\n      <tr><td><code class=\"inline\">description</code></td><td>告诉 LLM 这个工具能做什么</td></tr>\n      <tr><td><code class=\"inline\">parameters</code></td><td>告诉 LLM 需要传入哪些参数（JSON Schema）</td></tr>\n      <tr><td><code class=\"inline\">strict</code></td><td>尽可能保证模型输出符合参数 Schema</td></tr>\n    </table>\n\n    <div class=\"demo\">\n      <div class=\"demo-h\"><span class=\"pill\">动手试试</span>注册工具 → 看 <code class=\"inline\">list_tools()</code> 生成的 schema，以及严格模式自检</div>\n      <div class=\"btns\" id=\"p2-rgBtns\"></div>\n      <div class=\"two\">\n        <div class=\"pane\">\n          <h4>registry.tools</h4>\n          <div id=\"p2-rgTools\"></div>\n          <h4 style=\"margin-top:12px\">严格模式自检（strict: True）</h4>\n          <div id=\"p2-rgCheck\"></div>\n        </div>\n        <div class=\"pane\">\n          <h4>list_tools() 返回值（发给模型的 tools 参数）</h4>\n          <div class=\"log\" id=\"p2-rgSchema\"></div>\n        </div>\n      </div>\n    </div>\n\n    <div class=\"note\"><b>执行器也变了：</b>工具不存在时不再 <code class=\"inline\">raise ValueError</code>，而是返回 <code class=\"inline\">{\"success\": False, \"error\": \"工具不存在: xxx\"}</code>——因为工具名现在由 LLM 生成，幻觉出一个不存在的名字是常态，不能让它把循环打断。</div>\n  </section>\n\n  <!-- ============ 05 ============ -->\n  <section id=\"p2-s5\">\n    <h2><span class=\"num\">05</span>定义工具参数 Schema</h2>\n    <pre class=\"code\" data-code=\"calculator\"></pre>\n    <pre class=\"code\" data-code=\"search\"></pre>\n    <pre class=\"code\" data-code=\"register_calls\"></pre>\n    <div class=\"note warn\"><b>strict 模式的硬性要求：</b>因为用了 <code class=\"inline\">strict=True</code>，Schema 里的对象必须设 <code class=\"inline\">\"additionalProperties\": False</code>，并且<b>把所有属性都列进 <code class=\"inline\">required</code></code></b>。否则接口会直接报错——上面自检演示里的 <code class=\"inline\">read_file</code> 就是故意写错的样子。</div>\n    <p class=\"mini\"><code class=\"inline\">search</code> 仍是模拟数据，但决策已经是真实 LLM 驱动，不再是 <code class=\"inline\">mock_agent</code>。</p>\n  </section>\n\n  <!-- ============ 06 ============ -->\n  <section id=\"p2-s6\">\n    <h2><span class=\"num\">06</span>实现真实 LLM Agent：<code class=\"inline\">think()</code></h2>\n    <p>这是第二阶段最核心的代码：把 <code class=\"inline\">messages</code> 和 <code class=\"inline\">tools</code> 交给 Responses API，模型可以<b>直接回答</b>、<b>请求调一个工具</b>，或<b>一次请求调多个工具</b>。</p>\n    <pre class=\"code\" data-code=\"agent\"></pre>\n\n    <div class=\"card\">\n      <table style=\"margin:0;border:none\">\n        <tr><th>以前（mock_agent）</th><th>现在（OpenAIAgent）</th></tr>\n        <tr>\n          <td><code class=\"inline\">if \"计算\" in state.task:</code> 硬编码判断，参数写死</td>\n          <td><code class=\"inline\">result = agent.think(state, registry.list_tools())</code>，模型根据任务与工具描述自行生成调用请求</td>\n        </tr>\n      </table>\n    </div>\n\n    <div class=\"demo\">\n      <div class=\"demo-h\"><span class=\"pill\">动手试试</span>三个测试任务的决策流：点步骤看 messages 怎么长、工具结果怎么回灌</div>\n      <div class=\"btns\" id=\"p2-scTabs\"></div>\n      <div class=\"btns\" id=\"p2-stBtns\"></div>\n      <div class=\"two\">\n        <div class=\"pane\">\n          <h4 id=\"p2-stTitle\"></h4>\n          <p id=\"p2-stStory\" style=\"font-size:13.5px;margin:0 0 10px\"></p>\n          <pre class=\"code\" id=\"p2-stCode\" style=\"font-size:12px\"></pre>\n          <div id=\"p2-stWarn\"></div>\n        </div>\n        <div class=\"pane\">\n          <h4>state.messages（蓝底 = 本步新增）</h4>\n          <div id=\"p2-stMsgs\"></div>\n          <h4 style=\"margin-top:12px\">其余字段</h4>\n          <div id=\"p2-stFields\"></div>\n        </div>\n      </div>\n    </div>\n  </section>\n\n  <!-- ============ 07 ============ -->\n  <section id=\"p2-s7\">\n    <h2><span class=\"num\">07</span>改造 AgentState</h2>\n    <pre class=\"code\" data-code=\"state\"></pre>\n    <table>\n      <tr><th>变化</th><th>第一节</th><th>第二节</th></tr>\n      <tr><td>定义方式</td><td>手写 <code class=\"inline\">__init__</code></td><td><code class=\"inline\">@dataclass</code> + <code class=\"inline\">field(default_factory=list)</code></td></tr>\n      <tr><td>初始状态</td><td><code class=\"inline\">status = \"running\"</code></td><td><code class=\"inline\">status = \"initialized\"</code>，由 Harness 改成 <code class=\"inline\">running</code></td></tr>\n      <tr><td>最终答案</td><td><code class=\"inline\">final_answer = None</code></td><td><code class=\"inline\">final_answer = \"\"</code></td></tr>\n      <tr><td>消息内容</td><td>只存 <code class=\"inline\">{role, content}</code></td><td>还要存 Responses API 的输出项：模型的 <code class=\"inline\">function_call</code>、工具的 <code class=\"inline\">function_call_output</code></td></tr>\n    </table>\n    <div class=\"note\"><b>为什么必须存这些：</b>下一轮请求模型时，模型要能看到「自己刚才调了什么工具、传了什么参数、结果是什么」，才能决定下一步。<code class=\"inline\">state.messages.extend(response.output)</code> 就是干这件事的。</div>\n  </section>\n\n  <!-- ============ 08 ============ -->\n  <section id=\"p2-s8\">\n    <h2><span class=\"num\">08</span>升级 Harness 执行循环</h2>\n    <pre class=\"code\" data-code=\"harness\"></pre>\n\n    <div class=\"demo\">\n      <div class=\"demo-h\"><span class=\"pill\">动手试试</span>单步执行 <code class=\"inline\">run()</code>：换任务、换 <code class=\"inline\">max_steps</code>，看循环怎么收场</div>\n      <div class=\"ctrl\">\n        <button class=\"btn\" id=\"p2-lpPrev\">← 上一步</button>\n        <button class=\"btn primary\" id=\"p2-lpNext\">下一步 →</button>\n        <button class=\"btn\" id=\"p2-lpPlay\">自动播放</button>\n        <button class=\"btn\" id=\"p2-lpReset\">重置</button>\n        <label class=\"mini\">任务\n          <select id=\"p2-lpTask\">\n            <option value=\"calc\">① 计算 125 × 36</option>\n            <option value=\"search\">② 搜索 + 总结</option>\n            <option value=\"loop\">③ 模型反复调工具（会超限）</option>\n          </select>\n        </label>\n        <label class=\"mini\">max_steps\n          <select id=\"p2-lpMax\">\n            <option value=\"10\">10</option>\n            <option value=\"3\">3</option>\n            <option value=\"2\">2</option>\n            <option value=\"1\">1</option>\n          </select>\n        </label>\n        <span class=\"mini\" id=\"p2-lpPos\"></span>\n      </div>\n      <div class=\"two\">\n        <div class=\"pane\">\n          <h4>run() 精简版（行号对应高亮）</h4>\n          <div class=\"loopcode\" id=\"p2-lpCode\"></div>\n        </div>\n        <div class=\"pane\">\n          <h4>这一步在做什么</h4>\n          <p id=\"p2-lpNote\" style=\"font-size:13.5px;margin:0 0 10px\"></p>\n          <h4>关键状态</h4>\n          <div class=\"kv\" id=\"p2-lpState\" style=\"margin-bottom:10px\"></div>\n          <h4>控制台输出</h4>\n          <div class=\"log\" id=\"p2-lpLog\"></div>\n        </div>\n      </div>\n    </div>\n\n    <div class=\"note ok\"><b>架构上没变的一点：</b>LLM 只负责<b>提出调用请求</b>，Harness 负责<b>验证、执行和记录</b>。第一节的核心职责全部保留，只是决策来源从 <code class=\"inline\">if</code> 判断换成了模型。</div>\n  </section>\n\n  <!-- ============ 09 ============ -->\n  <section id=\"p2-s9\">\n    <h2><span class=\"num\">09</span>main.py</h2>\n    <pre class=\"code\" data-code=\"main\"></pre>\n    <p class=\"mini\">运行时需要 <code class=\"inline\">.env</code> 里有可用的 <code class=\"inline\">OPENAI_API_KEY</code> 和有额度的模型名；模型名按你账号实际可用的填。</p>\n  </section>\n\n  <!-- ============ 10 ============ -->\n  <section id=\"p2-s10\">\n    <h2><span class=\"num\">10</span>三个测试任务</h2>\n    <table>\n      <tr><th>任务</th><th>预期行为</th><th>验证了什么</th></tr>\n      <tr><td>请帮我计算 125 乘以 36。</td><td>LLM 选 <code class=\"inline\">calculator</code>，自动生成 <code class=\"inline\">a=125, b=36, operation=multiply</code>，Harness 执行得 4500，LLM 生成最终答案</td><td>自主选工具 + 自动生成参数</td></tr>\n      <tr><td>请搜索 Python 面向对象编程的核心概念，并总结三个重要知识点。</td><td>LLM 识别需要搜索 → 调 <code class=\"inline\">search</code> → 自动生成 <code class=\"inline\">query</code> → 根据（模拟）结果总结</td><td>多轮：工具结果 → 继续推理</td></tr>\n      <tr><td>请解释什么是人工智能 Agent，以及 Agent 和普通聊天机器人的区别。</td><td>LLM 判断不需要工具，不调用任何 Python 函数，直接回答</td><td><b>真正的 Agent 不应该每次都调用工具</b></td></tr>\n    </table>\n    <p class=\"mini\">第二节的 <code class=\"inline\">search</code> 仍是模拟数据，别把它的输出当成真实联网搜索结果。</p>\n  </section>\n\n  <!-- ============ 11 ============ -->\n  <section id=\"p2-s11\">\n    <h2><span class=\"num\">11</span>三个必须注意的问题</h2>\n    <div class=\"card\">\n      <h3 style=\"margin-top:0\">1. API Key 安全</h3>\n      <p>不要把 API Key 写在 Python 源代码里，也不要提交到 GitHub。放进 <code class=\"inline\">.env</code> 并加入 <code class=\"inline\">.gitignore</code>。</p>\n      <h3>2. 工具安全</h3>\n      <p>LLM 生成的参数<b>不能直接视为可信输入</b>。实际开发要加参数校验、工具白名单、超时控制；对删除文件、发送邮件、修改数据库这类有副作用的工具，还要加用户确认机制。</p>\n      <h3>3. 最大执行轮数</h3>\n      <p><code class=\"inline\">max_steps=10</code> 是防止 Agent 无限循环的兜底。后续可再加 Token 限制、超时和 API 异常重试。</p>\n    </div>\n  </section>\n\n  <!-- ============ 12 ============ -->\n  <section id=\"p2-s12\">\n    <h2><span class=\"num\">12</span>第二阶段完成后的能力变化</h2>\n    <table>\n      <tr><th>能力</th><th>第一阶段</th><th>第二阶段</th></tr>\n      <tr><td>工具注册 / 工具执行 / 状态管理</td><td>支持</td><td>支持</td></tr>\n      <tr><td>真实 LLM</td><td>不支持</td><td>支持</td></tr>\n      <tr><td>自主选择工具</td><td>不支持</td><td>支持</td></tr>\n      <tr><td>自动生成参数</td><td>不支持</td><td>支持</td></tr>\n      <tr><td>多轮工具调用</td><td>不支持</td><td>支持</td></tr>\n      <tr><td>自主任务规划</td><td>有限</td><td>基础能力</td></tr>\n    </table>\n    <div class=\"note warn\"><b>别高估它：</b>这里的「自主任务规划」只依赖 LLM 在工具调用循环里的逐步决策，<b>还没有</b>独立的 Planner、任务分解和 Reflection 模块。复杂任务仍会绕路或重复调用。</div>\n  </section>\n\n  <!-- ============ 13 ============ -->\n  <section id=\"p2-s13\">\n    <h2><span class=\"num\">13</span>自测 6 题</h2>\n    <p class=\"mini\">点选项立即判分，答错会显示解析。</p>\n    <div class=\"score\" id=\"p2-qzScore\"></div>\n    <div id=\"p2-qzList\"></div>\n  </section>",
    init: function(rootEl, document, onQuizUpdate, savedQuiz) {
/* ================= 代码片段（原文，缩进与空格已修正） ================= */
const CODES = {
  deps: String.raw`# 终端
pip install openai python-dotenv

# requirements.txt
openai>=2.0.0
python-dotenv>=1.0.0`,

  env: String.raw`# .env（不要提交到 GitHub）
OPENAI_API_KEY=你的_OpenAI_API_Key
OPENAI_MODEL=gpt-6.2-astra`,

  config: String.raw`# config.py
import os
from dotenv import load_dotenv

load_dotenv()

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")

OPENAI_MODEL = os.getenv("OPENAI_MODEL", "gpt-6.2-astra")

if not OPENAI_API_KEY:
    raise ValueError("请在 .env 中配置 OPENAI_API_KEY")`,

  gitignore: String.raw`# .gitignore
.env
__pycache__/
*.pyc
.venv/`,

  registry: String.raw`# tools/__init__.py（前半部分）
from tools.calculator import calculator
from tools.search import search


class ToolRegistry:
    """工具注册中心：函数 + 描述 + 参数 Schema"""

    def __init__(self):
        self.tools = {}

    def register(self, name, func, description, parameters):
        self.tools[name] = {
            "function": func,
            "description": description,
            "parameters": parameters
        }

    def get_tool(self, name):
        return self.tools.get(name)

    def list_tools(self):
        """生成 OpenAI Function Calling 工具列表"""
        schemas = []
        for name, tool in self.tools.items():
            schemas.append({
                "type": "function",
                "name": name,
                "description": tool["description"],
                "parameters": tool["parameters"],
                "strict": True
            })
        return schemas


class ToolExecutor:
    """工具执行器：工具不存在时返回失败结果，而不是抛异常"""

    def __init__(self, registry):
        self.registry = registry

    def execute(self, name, arguments):
        tool = self.registry.get_tool(name)

        if tool is None:
            return {"success": False, "error": f"工具不存在: {name}"}

        try:
            result = tool["function"](**arguments)
            return {"success": True, "result": result}
        except Exception as e:
            return {"success": False, "error": str(e)}`,

  calculator: String.raw`# tools/calculator.py
def calculator(a, b, operation):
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
        raise ValueError("不支持的运算")`,

  search: String.raw`# tools/search.py
def search(query):
    # 当前先使用模拟搜索结果，后续阶段接入真正的搜索 API
    return {
        "query": query,
        "results": [
            f"关于 {query} 的搜索结果 1",
            f"关于 {query} 的搜索结果 2"
        ]
    }`,

  register_calls: String.raw`# tools/__init__.py（末尾：创建并填充 registry 实例）
registry = ToolRegistry()

registry.register(
    name="calculator",
    func=calculator,
    description="执行数学运算，支持加减乘除",
    parameters={
        "type": "object",
        "properties": {
            "a": {"type": "number", "description": "第一个数字"},
            "b": {"type": "number", "description": "第二个数字"},
            "operation": {
                "type": "string",
                "enum": ["add", "subtract", "multiply", "divide"],
                "description": "运算类型"
            }
        },
        "required": ["a", "b", "operation"],
        "additionalProperties": False
    }
)

registry.register(
    name="search",
    func=search,
    description="搜索指定主题的信息",
    parameters={
        "type": "object",
        "properties": {
            "query": {"type": "string", "description": "需要搜索的主题"}
        },
        "required": ["query"],
        "additionalProperties": False
    }
)`,

  agent: String.raw`# llm/openai_agent.py
from openai import OpenAI

from config import OPENAI_API_KEY, OPENAI_MODEL


class OpenAIAgent:

    def __init__(self):
        self.client = OpenAI(api_key=OPENAI_API_KEY)
        self.model = OPENAI_MODEL

    def think(self, state, tool_schemas):
        """
        调用真实 LLM 进行推理。

        模型可以：
        1. 直接回答用户
        2. 请求调用一个工具
        3. 请求调用多个工具
        """
        response = self.client.responses.create(
            model=self.model,
            instructions="""
            你是一个智能 AI Agent。
            你的任务是理解用户需求，并合理使用提供的工具。

            执行规则：
            1. 首先理解用户的任务。
            2. 如果需要数学计算，使用 calculator 工具。
            3. 如果需要搜索信息，使用 search 工具。
            4. 如果不需要工具，可以直接回答。
            5. 工具执行后，根据工具结果继续分析。
            6. 不要编造工具执行结果。
            7. 最终给出清晰、完整的答案。
            """,
            input=state.messages,
            tools=tool_schemas,
            tool_choice="auto"
        )

        # 保存模型本次输出，供下一轮推理使用
        state.messages.extend(response.output)

        # 提取模型产生的工具调用
        tool_calls = [
            item for item in response.output
            if item.type == "function_call"
        ]

        if tool_calls:
            return {"type": "tool_calls", "calls": tool_calls}

        # 没有工具调用，说明模型已经可以直接回答
        return {"type": "final", "content": response.output_text}`,

  state: String.raw`# state.py
from dataclasses import dataclass, field


@dataclass
class AgentState:

    task: str

    messages: list = field(default_factory=list)

    tool_results: list = field(default_factory=list)

    step: int = 0

    status: str = "initialized"

    final_answer: str = ""

    def __post_init__(self):
        if not self.messages:
            self.messages.append({
                "role": "user",
                "content": self.task
            })`,

  harness: String.raw`# harness.py
import json

from state import AgentState
from tools import ToolExecutor


class AgentHarness:

    def __init__(self, agent, registry, max_steps=10):
        self.agent = agent
        self.registry = registry
        self.executor = ToolExecutor(registry)
        self.max_steps = max_steps

    def run(self, task):
        state = AgentState(task=task)
        state.status = "running"

        print("\n========== Agent 开始执行 ==========")
        print("用户任务：", task)

        for step in range(self.max_steps):
            state.step = step + 1
            print(f"\n========== 第 {state.step} 轮推理 ==========")

            # 1. 调用真实 LLM
            decision = self.agent.think(state, self.registry.list_tools())

            # 2. 判断是否已经得到最终答案
            if decision["type"] == "final":
                state.final_answer = decision["content"]
                state.status = "completed"
                print("\n========== Agent 执行完成 ==========")
                print(state.final_answer)
                return state

            # 3. 处理模型产生的工具调用
            if decision["type"] == "tool_calls":
                for call in decision["calls"]:
                    tool_name = call.name
                    arguments = json.loads(call.arguments)

                    print("\n调用工具：", tool_name)
                    print("工具参数：", arguments)

                    # 4. Harness 执行 Python 工具
                    result = self.executor.execute(tool_name, arguments)
                    print("执行结果：", result)

                    state.tool_results.append({
                        "tool": tool_name,
                        "arguments": arguments,
                        "result": result
                    })

                    # 5. 将工具执行结果反馈给 LLM
                    state.messages.append({
                        "type": "function_call_output",
                        "call_id": call.call_id,
                        "output": json.dumps(result, ensure_ascii=False)
                    })

        # 超过最大执行轮数
        state.status = "stopped"
        state.final_answer = "Agent 达到最大执行轮数，任务未能完成。"
        print(state.final_answer)
        return state`,

  main: String.raw`# main.py
from tools import registry
from llm.openai_agent import OpenAIAgent
from harness import AgentHarness


def main():

    # 1. 创建真实 LLM Agent
    agent = OpenAIAgent()

    # 2. 创建 Harness
    harness = AgentHarness(
        agent=agent,
        registry=registry,
        max_steps=10
    )

    # 3. 用户输入任务
    task = input("\n请输入任务：")

    # 4. 执行任务
    state = harness.run(task)

    # 5. 输出执行状态
    print("\n========== 执行报告 ==========")
    print("状态：", state.status)
    print("执行轮数：", state.step)
    print("工具调用次数：", len(state.tool_results))
    print("最终答案：", state.final_answer)


if __name__ == "__main__":
    main()`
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

/* ================= 03：.gitignore 自检 ================= */
(function(){
  const FILES = ['.env', 'config.py', 'harness.py', 'state.py', 'main.py', 'llm/openai_agent.py', 'tools/__init__.py'];
  const MODES = [
    { label: '没有 .gitignore', ignore: [] },
    { label: '.gitignore 只写 __pycache__/', ignore: ['__pycache__/'] },
    { label: '.gitignore 含 .env（正确）', ignore: ['.env', '__pycache__/', '*.pyc', '.venv/'] }
  ];
  const btns = document.getElementById('giBtns');
  const fileEl = document.getElementById('giFile');
  const outEl = document.getElementById('giOut');
  let mode = 2;

  function ignored(f, patterns){
    return patterns.some(function(p){
      if (p === '.env') return f === '.env';
      if (p === '__pycache__/') return f.indexOf('__pycache__') === 0;
      if (p === '*.pyc') return /\.pyc$/.test(f);
      if (p === '.venv/') return f.indexOf('.venv') === 0;
      return false;
    });
  }
  function render(){
    const m = MODES[mode];
    fileEl.textContent = m.ignore.length ? m.ignore.join('\n') : '（文件不存在）';
    const shown = FILES.filter(function(f){ return !ignored(f, m.ignore); });
    const leaked = shown.indexOf('.env') >= 0;
    outEl.textContent = 'Untracked files:\n' + shown.map(function(f){ return '  ' + f; }).join('\n') +
      (leaked ? '\n\n⚠️ .env 出现在待提交列表里 —— 一旦 git add -A && git commit，API Key 就进了仓库历史。'
              : '\n\n✓ .env 已被忽略，不会被提交。');
    outEl.style.borderColor = leaked ? 'var(--err)' : 'var(--ok)';
  }
  MODES.forEach(function(m, i){
    const b = document.createElement('button');
    b.className = 'btn';
    b.textContent = m.label;
    b.onclick = function(){
      mode = i;
      btns.querySelectorAll('button').forEach(function(x, k){ x.classList.toggle('on', k === i); });
      render();
    };
    btns.appendChild(b);
  });
  btns.querySelectorAll('button')[mode].classList.add('on');
  render();
})();

/* ================= 04：Registry + schema + 严格模式自检 ================= */
(function(){
  const TOOLS = {
    calculator: {
      fn: 'calculator',
      desc: '执行数学运算，支持加减乘除',
      params: {
        type: 'object',
        properties: {
          a: { type: 'number', description: '第一个数字' },
          b: { type: 'number', description: '第二个数字' },
          operation: { type: 'string', enum: ['add', 'subtract', 'multiply', 'divide'], description: '运算类型' }
        },
        required: ['a', 'b', 'operation'],
        additionalProperties: false
      }
    },
    search: {
      fn: 'search',
      desc: '搜索指定主题的信息',
      params: {
        type: 'object',
        properties: { query: { type: 'string', description: '需要搜索的主题' } },
        required: ['query'],
        additionalProperties: false
      }
    },
    read_file: {
      fn: 'read_file',
      desc: '读取本地文件内容',
      params: {
        type: 'object',
        properties: {
          path: { type: 'string', description: '文件路径' },
          encoding: { type: 'string', description: '编码' }
        },
        required: ['path'],
        additionalProperties: true
      }
    }
  };
  const reg = {};
  const actions = [
    { label: 'register("calculator", …)', run: function(){ reg.calculator = TOOLS.calculator; return '已注册 calculator'; } },
    { label: 'register("search", …)', run: function(){ reg.search = TOOLS.search; return '已注册 search'; } },
    { label: 'register("read_file", …)（故意写错）', run: function(){ reg.read_file = TOOLS.read_file; return '已注册 read_file（Schema 不满足 strict）'; } },
    { label: '修复 read_file 的 Schema', run: function(){
        if (!reg.read_file) return '先注册 read_file';
        reg.read_file.params = {
          type: 'object',
          properties: {
            path: { type: 'string', description: '文件路径' },
            encoding: { type: 'string', description: '编码' }
          },
          required: ['path', 'encoding'],
          additionalProperties: false
        };
        return '已把 encoding 补进 required，并把 additionalProperties 改为 false';
      } },
    { label: '清空', run: function(){ Object.keys(reg).forEach(function(k){ delete reg[k]; }); return '已清空 registry.tools'; } }
  ];

  const btns = document.getElementById('rgBtns');
  const toolsEl = document.getElementById('rgTools');
  const checkEl = document.getElementById('rgCheck');
  const schemaEl = document.getElementById('rgSchema');
  let lastMsg = '';

  function checkStrict(p){
    const issues = [];
    if (!p || p.type !== 'object') issues.push('parameters.type 必须是 "object"');
    const props = Object.keys((p && p.properties) || {});
    const req = (p && p.required) || [];
    const missing = props.filter(function(k){ return req.indexOf(k) < 0; });
    if (missing.length) issues.push('strict 要求所有属性都写进 required，缺少：' + missing.join(', '));
    if (!p || p.additionalProperties !== false) issues.push('strict 要求 "additionalProperties": false');
    return issues;
  }

  function render(){
    const names = Object.keys(reg);
    toolsEl.innerHTML = names.length ? names.map(function(n){
      const t = reg[n];
      return '<div class="frow"><div class="fname">' + n + '</div>' +
        '<div class="fval">function: &lt;' + esc(t.fn) + '&gt;<br>description: "' + esc(t.desc) + '"<br>parameters: ' +
        esc(JSON.stringify(t.params)) + '</div></div>';
    }).join('') : '<div class="mini">（空字典 {}）</div>';

    checkEl.innerHTML = names.length ? names.map(function(n){
      const issues = checkStrict(reg[n].params);
      return '<div class="chk ' + (issues.length ? 'bad' : 'ok') + '">' +
        '<div class="t">' + n + ' → ' + (issues.length ? '✗ 不满足 strict' : '✓ 满足 strict') + '</div>' +
        (issues.length ? '<ul>' + issues.map(function(i){ return '<li>' + esc(i) + '</li>'; }).join('') + '</ul>' : '') +
        '</div>';
    }).join('') : '<div class="mini">（注册工具后显示自检结果）</div>';

    const schemas = names.map(function(n){
      const t = reg[n];
      return { type: 'function', name: n, description: t.desc, parameters: t.params, strict: true };
    });
    schemaEl.textContent = names.length
      ? JSON.stringify(schemas, null, 2)
      : '[]  ← 还没有工具，模型就无从选择';
  }

  actions.forEach(function(a){
    const b = document.createElement('button');
    b.className = 'btn';
    b.textContent = a.label;
    b.onclick = function(){
      lastMsg = a.run();
      render();
      schemaEl.textContent = '# ' + lastMsg + '\n\n' + schemaEl.textContent;
    };
    btns.appendChild(b);
  });
  reg.calculator = TOOLS.calculator;
  reg.search = TOOLS.search;
  render();
})();

/* ================= 06：LLM 决策流 stepper ================= */
(function(){
  const SCENES = {
    calc: {
      name: '测试一 · 计算 125 × 36',
      steps: [
        {
          title: '建档：AgentState(task=task)',
          story: 'dataclass 生成状态，__post_init__ 把用户任务塞成第一条 user 消息；Harness 随后把 status 从 initialized 改成 running。',
          code: ['state = AgentState(task=task)', 'state.status = "running"'].join('\n'),
          changed: ['messages', 'status'],
          newFrom: 0,
          msgs: [{ r: 'user', t: '请帮我计算 125 乘以 36。' }],
          fields: { step: '0', status: '"running"', final_answer: '""', tool_results: '0 条' }
        },
        {
          title: '第 1 轮 think()：模型返回 function_call',
          story: 'messages + tools(=list_tools()) 一起发给 Responses API。模型决定调 calculator，并自己生成参数。注意：此刻函数还没被执行，只是「请求」。',
          code: ['decision = self.agent.think(state, self.registry.list_tools())',
                 '# response.output → [function_call(name="calculator",',
                 '#   arguments=\'{"a":125,"b":36,"operation":"multiply"}\', call_id="call_1")]',
                 'state.messages.extend(response.output)'].join('\n'),
          changed: ['messages', 'step'],
          warn: '关键：模型只提出请求，Python 函数一行都还没跑。执行权在 Harness。',
          newFrom: 1,
          msgs: [
            { r: 'user', t: '请帮我计算 125 乘以 36。' },
            { r: 'function_call', t: 'calculator({"a":125,"b":36,"operation":"multiply"})  call_id=call_1' }
          ],
          fields: { step: '1', status: '"running"', final_answer: '""', tool_results: '0 条' }
        },
        {
          title: 'Harness 执行工具',
          story: 'Harness 用 json.loads 把模型给的参数字符串变成字典，交给执行器真正调用 calculator，得到 4500，并记进 tool_results。',
          code: ['arguments = json.loads(call.arguments)', 'result = self.executor.execute("calculator", arguments)',
                 'state.tool_results.append({"tool": ..., "arguments": ..., "result": ...})'].join('\n'),
          changed: ['tool_results'],
          newFrom: 2,
          msgs: [
            { r: 'user', t: '请帮我计算 125 乘以 36。' },
            { r: 'function_call', t: 'calculator({"a":125,"b":36,"operation":"multiply"})  call_id=call_1' }
          ],
          fields: { step: '1', status: '"running"', final_answer: '""', tool_results: '1 条 · {"success": true, "result": 4500}' }
        },
        {
          title: '结果回灌：function_call_output',
          story: '工具结果以 function_call_output 形式追加进 messages，call_id 必须与模型那次调用配对——模型靠它把「结果」和「请求」对上号。',
          code: ['state.messages.append({', '    "type": "function_call_output",', '    "call_id": call.call_id,',
                 '    "output": json.dumps(result, ensure_ascii=False)', '})'].join('\n'),
          changed: ['messages'],
          newFrom: 2,
          msgs: [
            { r: 'user', t: '请帮我计算 125 乘以 36。' },
            { r: 'function_call', t: 'calculator({"a":125,"b":36,"operation":"multiply"})  call_id=call_1' },
            { r: 'function_call_output', t: 'call_id=call_1 → {"success": true, "result": 4500}' }
          ],
          fields: { step: '1', status: '"running"', final_answer: '""', tool_results: '1 条' }
        },
        {
          title: '第 2 轮 think()：模型给出最终答案',
          story: '模型看到工具结果，不再要求调工具，直接输出文本 → decision["type"] == "final"。',
          code: ['decision = self.agent.think(state, self.registry.list_tools())',
                 '# 本轮 output 里没有 function_call',
                 '# → {"type": "final", "content": "125 × 36 = 4500。"}'].join('\n'),
          changed: ['messages', 'step'],
          newFrom: 3,
          msgs: [
            { r: 'user', t: '请帮我计算 125 乘以 36。' },
            { r: 'function_call', t: 'calculator({"a":125,"b":36,"operation":"multiply"})  call_id=call_1' },
            { r: 'function_call_output', t: 'call_id=call_1 → {"success": true, "result": 4500}' },
            { r: 'assistant', t: '125 × 36 = 4500。' }
          ],
          fields: { step: '2', status: '"running"', final_answer: '""', tool_results: '1 条' }
        },
        {
          title: '收尾 + 执行报告',
          story: 'Harness 写 final_answer、把 status 改成 completed 并 return。报告：状态 completed、轮数 2、工具调用 1 次。',
          code: ['state.final_answer = decision["content"]', 'state.status = "completed"', 'return state',
                 '# 状态: completed / 执行轮数: 2 / 工具调用次数: 1'].join('\n'),
          changed: ['status', 'final_answer'],
          newFrom: 4,
          msgs: [
            { r: 'user', t: '请帮我计算 125 乘以 36。' },
            { r: 'function_call', t: 'calculator({"a":125,"b":36,"operation":"multiply"})  call_id=call_1' },
            { r: 'function_call_output', t: 'call_id=call_1 → {"success": true, "result": 4500}' },
            { r: 'assistant', t: '125 × 36 = 4500。' }
          ],
          fields: { step: '2', status: '"completed"', final_answer: '"125 × 36 = 4500。"', tool_results: '1 条' }
        }
      ]
    },
    search: {
      name: '测试二 · 搜索并总结',
      steps: [
        {
          title: '建档',
          story: '同样是 user 消息打底，status 改 running。',
          code: ['state = AgentState(task=task)', 'state.status = "running"'].join('\n'),
          changed: ['messages', 'status'],
          newFrom: 0,
          msgs: [{ r: 'user', t: '请搜索 Python 面向对象编程的核心概念，并总结三个重要知识点。' }],
          fields: { step: '0', status: '"running"', final_answer: '""', tool_results: '0 条' }
        },
        {
          title: '第 1 轮 think()：模型自己生成 query',
          story: '模型识别出需要搜索，选 search 工具，并自动把「Python 面向对象编程的核心概念」提炼成 query 参数——这一步没有任何硬编码。',
          code: ['decision = self.agent.think(state, self.registry.list_tools())',
                 '# → function_call(name="search", arguments=\'{"query":"Python 面向对象编程的核心概念"}\', call_id="call_s1")'].join('\n'),
          changed: ['messages', 'step'],
          newFrom: 1,
          msgs: [
            { r: 'user', t: '请搜索 Python 面向对象编程的核心概念，并总结三个重要知识点。' },
            { r: 'function_call', t: 'search({"query":"Python 面向对象编程的核心概念"})  call_id=call_s1' }
          ],
          fields: { step: '1', status: '"running"', final_answer: '""', tool_results: '0 条' }
        },
        {
          title: 'Harness 执行 + 回灌',
          story: '执行器调用 search，拿到（模拟的）两条结果，写进 tool_results 与 messages。',
          code: ['result = self.executor.execute("search", arguments)',
                 'state.tool_results.append({...})',
                 'state.messages.append({"type": "function_call_output", "call_id": call.call_id, "output": json.dumps(result, ensure_ascii=False)})'].join('\n'),
          changed: ['messages', 'tool_results'],
          warn: '注意：search 目前是模拟数据，不能当成真实联网搜索结果。',
          newFrom: 2,
          msgs: [
            { r: 'user', t: '请搜索 Python 面向对象编程的核心概念，并总结三个重要知识点。' },
            { r: 'function_call', t: 'search({"query":"Python 面向对象编程的核心概念"})  call_id=call_s1' },
            { r: 'function_call_output', t: 'call_id=call_s1 → {"success": true, "result": {"query": "Python 面向对象编程的核心概念", "results": ["关于 … 的搜索结果 1", "关于 … 的搜索结果 2"]}}' }
          ],
          fields: { step: '1', status: '"running"', final_answer: '""', tool_results: '1 条' }
        },
        {
          title: '第 2 轮 think()：模型基于结果总结',
          story: '模型读到工具结果，生成总结文本 → final。这一轮就是「多轮工具调用」的价值：工具结果参与后续推理。',
          code: ['decision = self.agent.think(state, self.registry.list_tools())',
                 '# → {"type": "final", "content": "三个核心概念：封装、继承、多态……"}'].join('\n'),
          changed: ['messages', 'step'],
          newFrom: 3,
          msgs: [
            { r: 'user', t: '请搜索 Python 面向对象编程的核心概念，并总结三个重要知识点。' },
            { r: 'function_call', t: 'search({"query":"Python 面向对象编程的核心概念"})  call_id=call_s1' },
            { r: 'function_call_output', t: 'call_id=call_s1 → {"success": true, "result": {...}}' },
            { r: 'assistant', t: '三个重要知识点：1) 封装 2) 继承 3) 多态（依据搜索结果整理）' }
          ],
          fields: { step: '2', status: '"running"', final_answer: '""', tool_results: '1 条' }
        },
        {
          title: '收尾 + 执行报告',
          story: '状态 completed、轮数 2、工具调用 1 次。',
          code: ['state.final_answer = decision["content"]', 'state.status = "completed"', 'return state'].join('\n'),
          changed: ['status', 'final_answer'],
          newFrom: 4,
          msgs: [
            { r: 'user', t: '请搜索 Python 面向对象编程的核心概念，并总结三个重要知识点。' },
            { r: 'function_call', t: 'search({"query":"Python 面向对象编程的核心概念"})  call_id=call_s1' },
            { r: 'function_call_output', t: 'call_id=call_s1 → {"success": true, "result": {...}}' },
            { r: 'assistant', t: '三个重要知识点：1) 封装 2) 继承 3) 多态（依据搜索结果整理）' }
          ],
          fields: { step: '2', status: '"completed"', final_answer: '"三个重要知识点：封装、继承、多态……"', tool_results: '1 条' }
        }
      ]
    },
    notool: {
      name: '测试三 · 不需要工具',
      steps: [
        {
          title: '建档',
          story: '同样的开场。',
          code: ['state = AgentState(task=task)', 'state.status = "running"'].join('\n'),
          changed: ['messages', 'status'],
          newFrom: 0,
          msgs: [{ r: 'user', t: '请解释什么是人工智能 Agent，以及 Agent 和普通聊天机器人的区别。' }],
          fields: { step: '0', status: '"running"', final_answer: '""', tool_results: '0 条' }
        },
        {
          title: '第 1 轮 think()：模型判断不需要工具',
          story: '这是纯概念问题，模型本轮输出里没有 function_call，直接给文本 → decision["type"] == "final"。一轮就结束。',
          code: ['decision = self.agent.think(state, self.registry.list_tools())',
                 '# response.output 里没有 function_call',
                 '# → {"type": "final", "content": "Agent 与聊天机器人的区别在于……"}'].join('\n'),
          changed: ['messages', 'step'],
          warn: '这个测试最重要：真正的 Agent 不应该每次都调用工具。tool_choice="auto" 的意义就在这里。',
          newFrom: 1,
          msgs: [
            { r: 'user', t: '请解释什么是人工智能 Agent，以及 Agent 和普通聊天机器人的区别。' },
            { r: 'assistant', t: 'Agent 与聊天机器人的区别在于：Agent 能自主规划步骤、调用外部工具并根据结果继续推理……' }
          ],
          fields: { step: '1', status: '"running"', final_answer: '""', tool_results: '0 条' }
        },
        {
          title: '收尾 + 执行报告',
          story: '状态 completed、轮数 1、工具调用 0 次——没有任何 Python 函数被执行。',
          code: ['state.final_answer = decision["content"]', 'state.status = "completed"', 'return state',
                 '# 状态: completed / 执行轮数: 1 / 工具调用次数: 0'].join('\n'),
          changed: ['status', 'final_answer'],
          newFrom: 2,
          msgs: [
            { r: 'user', t: '请解释什么是人工智能 Agent，以及 Agent 和普通聊天机器人的区别。' },
            { r: 'assistant', t: 'Agent 与聊天机器人的区别在于：Agent 能自主规划步骤、调用外部工具并根据结果继续推理……' }
          ],
          fields: { step: '1', status: '"completed"', final_answer: '"Agent 与聊天机器人的区别在于……"', tool_results: '0 条' }
        }
      ]
    }
  };

  const FIELD_KEYS = ['step', 'status', 'final_answer', 'tool_results'];
  let sceneKey = 'calc', idx = 0;

  const tabsEl = document.getElementById('scTabs');
  const btnsEl = document.getElementById('stBtns');
  const titleEl = document.getElementById('stTitle');
  const storyEl = document.getElementById('stStory');
  const codeEl = document.getElementById('stCode');
  const warnEl = document.getElementById('stWarn');
  const msgsEl = document.getElementById('stMsgs');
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

    msgsEl.innerHTML = s.msgs.map(function(m, i){
      const isNew = i >= s.newFrom;
      return '<div class="msg' + (isNew ? ' new' : '') + '"><span class="role">' + esc(m.r) + '</span>' +
        '<span class="txt">' + esc(m.t) + '</span></div>';
    }).join('');

    fieldsEl.innerHTML = FIELD_KEYS.map(function(k){
      const chg = s.changed.indexOf(k) >= 0;
      return '<div class="frow' + (chg ? ' chg' : '') + '"><div><span class="fname">' + k + '</span>' +
        (chg ? '<span class="tag">本步改动</span>' : '') + '</div>' +
        '<div class="fval">' + esc(String(s.fields[k])) + '</div></div>';
    }).join('');
  }
  render();
})();

/* ================= 08：run() 单步执行 ================= */
(function(){
  const LOOP_LINES = [
    'def run(self, task):',
    '    state = AgentState(task=task)',
    '    state.status = "running"',
    '    for step in range(self.max_steps):',
    '        state.step = step + 1',
    '        decision = self.agent.think(state, self.registry.list_tools())',
    '        if decision["type"] == "final":',
    '            state.final_answer = decision["content"]',
    '            state.status = "completed"',
    '            return state',
    '        if decision["type"] == "tool_calls":',
    '            for call in decision["calls"]:',
    '                arguments = json.loads(call.arguments)',
    '                result = self.executor.execute(call.name, arguments)',
    '                state.tool_results.append({...})',
    '                state.messages.append({"type": "function_call_output", ...})',
    '    state.status = "stopped"',
    '    state.final_answer = "Agent 达到最大执行轮数，任务未能完成。"',
    '    return state'
  ];

  const SCEN = {
    calc: {
      task: '请帮我计算 125 乘以 36。',
      decide: function(round){
        if (round === 1) {
          return { type: 'tool_calls', calls: [{ name: 'calculator', arguments: { a: 125, b: 36, operation: 'multiply' }, call_id: 'call_1' }] };
        }
        return { type: 'final', content: '125 × 36 = 4500。' };
      }
    },
    search: {
      task: '请搜索 Python 面向对象编程的核心概念，并总结三个重要知识点。',
      decide: function(round){
        if (round === 1) {
          return { type: 'tool_calls', calls: [{ name: 'search', arguments: { query: 'Python 面向对象编程的核心概念' }, call_id: 'call_s1' }] };
        }
        return { type: 'final', content: '三个重要知识点：封装、继承、多态（依据搜索结果整理）。' };
      }
    },
    loop: {
      task: '帮我查清某个问题（模型一直要求继续搜索）',
      decide: function(round){
        return { type: 'tool_calls', calls: [{ name: 'search', arguments: { query: '第 ' + round + ' 次追加搜索' }, call_id: 'call_l' + round }] };
      }
    }
  };

  function execTool(name, args){
    if (name === 'calculator') {
      if (args.operation === 'divide' && args.b === 0) return { success: false, error: '除数不能为零' };
      const v = args.operation === 'add' ? args.a + args.b
              : args.operation === 'subtract' ? args.a - args.b
              : args.operation === 'multiply' ? args.a * args.b : args.a / args.b;
      return { success: true, result: v };
    }
    if (name === 'search') {
      return { success: true, result: { query: args.query, results: ['关于 ' + args.query + ' 的搜索结果 1', '关于 ' + args.query + ' 的搜索结果 2'] } };
    }
    return { success: false, error: '工具不存在: ' + name };
  }

  function buildTrace(scenKey, maxSteps){
    const sc = SCEN[scenKey];
    const st = { task: sc.task, messages: [{ role: 'user', content: sc.task }], tool_results: [], step: 0, status: 'initialized', final_answer: '' };
    const trace = [];
    function snap(line, note, log){
      trace.push({ line: line, note: note, log: log || '', state: JSON.parse(JSON.stringify(st)) });
    }

    snap(2, '建档：dataclass 生成 state，__post_init__ 把任务塞成首条 user 消息。');
    st.status = 'running';
    snap(3, 'status 从 initialized 改成 running，任务正式开始。',
         '========== Agent 开始执行 ==========\n用户任务： ' + sc.task);

    for (let i = 0; i < maxSteps; i++) {
      snap(4, 'for step in range(max_steps)：进入第 ' + (i + 1) + ' 轮（上限 ' + maxSteps + ' 轮）。');
      st.step = i + 1;
      snap(5, 'state.step = step + 1 → ' + st.step, '\n========== 第 ' + st.step + ' 轮推理 ==========');

      const d = sc.decide(st.step);
      if (d.type === 'tool_calls') {
        const c = d.calls[0];
        st.messages.push({ type: 'function_call', name: c.name, arguments: JSON.stringify(c.arguments), call_id: c.call_id });
        snap(6, 'think()：messages + tools 发给模型；模型返回 function_call，已 extend 进 messages → decision["type"] == "tool_calls"。');
      } else {
        st.messages.push({ role: 'assistant', content: d.content });
        snap(6, 'think()：本轮输出没有 function_call，模型直接给文本 → decision["type"] == "final"。');
      }

      if (d.type === 'final') {
        snap(7, '判断 decision["type"] == "final" → 成立，准备收尾。');
        st.final_answer = d.content;
        snap(8, 'state.final_answer = decision["content"]');
        st.status = 'completed';
        snap(9, 'state.status = "completed"', '\n========== Agent 执行完成 ==========\n' + st.final_answer);
        snap(10, 'return state：直接返回，后面的轮数不再执行。');
        return trace;
      }

      snap(11, '判断 decision["type"] == "tool_calls" → 成立，进入工具调用分支。');
      d.calls.forEach(function(call, k){
        snap(12, 'for call in decision["calls"]：处理第 ' + (k + 1) + ' 个调用 ' + call.name + '。');
        snap(13, 'arguments = json.loads(call.arguments) → ' + JSON.stringify(call.arguments),
             '\n调用工具： ' + call.name + '\n工具参数： ' + JSON.stringify(call.arguments));
        const res = execTool(call.name, call.arguments);
        snap(14, 'executor.execute(...) → ' + JSON.stringify(res), '执行结果： ' + JSON.stringify(res));
        st.tool_results.push({ tool: call.name, arguments: call.arguments, result: res });
        snap(15, 'state.tool_results.append({tool, arguments, result})：共 ' + st.tool_results.length + ' 条。');
        st.messages.push({ type: 'function_call_output', call_id: call.call_id, output: JSON.stringify(res) });
        snap(16, '结果以 function_call_output 追加进 messages，call_id 与模型那次调用配对。');
      });
    }

    snap(17, 'for 循环自然结束：' + maxSteps + ' 轮用完仍未拿到 final。');
    st.status = 'stopped';
    snap(18, 'state.status = "stopped"');
    st.final_answer = 'Agent 达到最大执行轮数，任务未能完成。';
    snap(19, 'state.final_answer 写入提示并 return —— max_steps 兜底生效，Agent 没有无限循环。', st.final_answer);
    return trace;
  }

  const codeEl = document.getElementById('lpCode');
  const noteEl = document.getElementById('lpNote');
  const stateEl = document.getElementById('lpState');
  const logEl = document.getElementById('lpLog');
  const posEl = document.getElementById('lpPos');
  const maxEl = document.getElementById('lpMax');
  const taskEl = document.getElementById('lpTask');
  const playBtn = document.getElementById('lpPlay');

  let trace = buildTrace('calc', 10), i = 0, timer = null;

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
      '<span class="k">final_answer</span><span>' + (s.final_answer === '' ? '""' : esc(s.final_answer)) + '</span>';

    let logs = '';
    for (let k = 0; k <= i; k++) logs += trace[k].log;
    logEl.textContent = logs.trim() || '（暂无输出）';
    logEl.scrollTop = logEl.scrollHeight;
    posEl.textContent = '第 ' + (i + 1) + ' / ' + trace.length + ' 步';
  }

  function stop(){ if (timer) { clearInterval(timer); timer = null; } playBtn.textContent = '自动播放'; }
  function rebuild(){ stop(); trace = buildTrace(taskEl.value, parseInt(maxEl.value, 10)); i = 0; render(); }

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
  maxEl.onchange = rebuild;
  taskEl.onchange = rebuild;

  render();
})();

/* ================= 自测 ================= */
(function(){
  const QS = [
    {
      q: '1. Function Calling 到底做了什么？',
      opts: ['让 OpenAI 在云端直接执行你的 Python 函数', '让模型返回结构化的工具调用请求，真正执行仍由 Harness 完成', '让模型自动安装依赖', '把 Python 函数编译成提示词'],
      ans: 1,
      exp: '模型只「提出请求」（工具名 + JSON 参数），执行权始终在 Harness 手里——这是整个架构的要点。'
    },
    {
      q: '2. list_tools() 里 strict: True 对参数 Schema 有什么硬性要求？',
      opts: ['必须用 YAML 写 Schema', '对象必须设 "additionalProperties": False，且所有属性都列进 required', '参数数量不能超过 3 个', '必须提供 example 字段'],
      ans: 1,
      exp: 'OpenAI 严格模式要求：对象类型 + additionalProperties: false + required 覆盖全部属性，否则接口报错。'
    },
    {
      q: '3. think() 里 state.messages.extend(response.output) 的作用是？',
      opts: ['清空历史消息节省 Token', '把模型本轮输出（含 function_call）存进历史，让下一轮模型知道自己调过什么', '把工具结果转成字符串', '覆盖旧的 system 提示'],
      ans: 1,
      exp: '不存的话，下一轮模型看不到自己刚才的调用请求，就会重复调用或跑偏。'
    },
    {
      q: '4. 工具执行结果是以什么形式回灌给模型的？',
      opts: ['再发一条 role="user" 的消息', '{"type": "function_call_output", "call_id": …, "output": json.dumps(result)}', '直接修改 system 提示词', '写进 tool_results 就够了'],
      ans: 1,
      exp: 'call_id 必须与模型那次 function_call 配对，模型靠它把结果和请求对上号；tool_results 只是本地账本，模型看不到。'
    },
    {
      q: '5. 第二节里工具不存在时，ToolExecutor 怎么处理？',
      opts: ['raise ValueError，直接打断循环', '返回 {"success": False, "error": "工具不存在: xxx"}', '自动去网上搜索同名工具', '忽略这次调用'],
      ans: 1,
      exp: '工具名现在由 LLM 生成，幻觉出不存在的名字是常态，所以改成返回失败结果而不是抛异常（第一节是 raise）。'
    },
    {
      q: '6. 用完 max_steps 轮仍未拿到 final，Harness 会怎样？',
      opts: ['抛出异常终止程序', 'status = "stopped"，final_answer 写入「达到最大执行轮数」并返回', '自动把 max_steps 加倍继续跑', '把 status 改成 completed 假装完成'],
      ans: 1,
      exp: 'stopped 与 completed 是两种不同结局：前者表示任务没完成，报告里要能看出来。'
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
