// Auto-generated from part5.html — scoped chapter bundle for unified SPA
(function(){
  window.CHAPTERS = window.CHAPTERS || {};
  window.CHAPTERS["part5"] = {
    id: "part5",
    prefix: "p5-",
    toc: [{"id": "s0", "num": "00", "label": "目标与架构"}, {"id": "s1", "num": "01", "label": "项目结构升级"}, {"id": "s2", "num": "02", "label": "环境与配置"}, {"id": "s3", "num": "03", "label": "写自己的 MCP Server"}, {"id": "s4", "num": "04", "label": "独立测试 Server"}, {"id": "s5", "num": "05", "label": "MCP Client"}, {"id": "s6", "num": "06", "label": "统一工具注册中心"}, {"id": "s7", "num": "07", "label": "Tool Adapter"}, {"id": "s8", "num": "08", "label": "接入 Harness"}, {"id": "s9", "num": "09", "label": "权限与错误处理"}, {"id": "s10", "num": "10", "label": "main.py 完整链路"}, {"id": "s11", "num": "11", "label": "三个测试"}, {"id": "s12", "num": "12", "label": "局限与注意事项"}, {"id": "s13", "num": "13", "label": "自测 6 题"}],
    html: "<!-- ============ 00 ============ -->\n  <section id=\"p5-s0\">\n    <h2><span class=\"num\">00</span>第五阶段的目标与架构</h2>\n    <p>第四节之后，Agent 已经会规划、会纠错、有长期记忆。但它的工具箱是<b>封闭</b>的——只有你在 <code class=\"inline\">tools/</code> 里手写的 Python 函数。想让它查天气、读文件、访问数据库？只能一个个自己写。</p>\n    <p>原文给出的解法是 <b>MCP（Model Context Protocol）</b>：一个连接 AI 应用与外部工具、数据源的开放协议。核心目标一句话——</p>\n    <div class=\"note\"><b>让 Agent 学会发现工具、理解工具、调用工具，并把不同 MCP Server 提供的能力统一接入现有 Harness。</b></div>\n\n    <h3>三个角色：host / client / server</h3>\n    <p>官方文档用这三个词贯穿始终，别混：</p>\n    <table>\n      <tr><th style=\"width:110px\">角色</th><th>是什么</th><th style=\"width:230px\">本项目里对应</th></tr>\n      <tr><td><b>host</b></td><td>LLM 应用本身，用户直接对话的那个程序</td><td>你的整个 Agent（main.py + harness.py）</td></tr>\n      <tr><td><b>client</b></td><td>活在 host 内部、说 MCP 协议的另一半。<b>一个 host 对每个 server 跑一个 client</b></td><td><code class=\"inline\">mcp_integration/</code></td></tr>\n      <tr><td><b>server</b></td><td>你写的东西，向 client 暴露工具。<b>它从不直接跟模型说话</b></td><td><code class=\"inline\">mcp_servers/utility_server.py</code></td></tr>\n    </table>\n    <div class=\"note warn\"><b>原文特别强调的一句话：</b>MCP Server 不直接控制 Agent 的规划过程。它只负责提供标准化工具能力；<b>什么时候调用、调用哪个工具、怎么处理结果，仍然由 Agent Harness 决定。</b>这跟第二节「Function Calling 只是让模型返回结构化请求，执行权在 Harness」是同一个道理。</div>\n\n    <h3>三种 primitive：区别在「谁决定用」</h3>\n    <table>\n      <tr><th style=\"width:110px\">类型</th><th style=\"width:120px\">由谁决定</th><th>是什么</th><th style=\"width:170px\">例子</th></tr>\n      <tr><td><b>Tools</b></td><td>模型</td><td>模型主动调用的动作，可能有副作用</td><td>调 API、写数据库</td></tr>\n      <tr><td><b>Resources</b></td><td>应用</td><td>host 决定要不要塞进模型上下文的只读数据</td><td>文件内容、API 响应</td></tr>\n      <tr><td><b>Prompts</b></td><td>用户</td><td>用户从菜单里挑的复用模板</td><td>斜杠命令</td></tr>\n    </table>\n    <div class=\"note\"><b>一句话类比：</b>tool 像 HTTP 的 <code class=\"inline\">POST</code>（做事、可能有副作用），resource 像 <code class=\"inline\">GET</code>（只读）。<b>本节只做 tools</b>，因为 Agent 要的是「能调用的能力」。<span class=\"src\">官方文档 · First steps</span></div>\n\n    <h3>架构：MCP 层插在哪里</h3>\n    <pre class=\"tree\">用户任务\n   ↓\nAgent Harness（第二~四节，一行不改）\n   ├── 检索记忆（第四节）\n   ├── Planner 制定计划        ← 只看「工具名 + JSON Schema」\n   ├── Executor 执行工具       ← 调 tools.ToolExecutor\n   └── Reflection 反思纠错\n          ↓\n   tools.ToolRegistry（第二节）\n          ↑                    ← 第五节在这里做加法\n   ┌──────┴──────────────────────────┐\n   │ 本地 Python 工具   MCP 工具      │\n   │ calculator        add_numbers    │\n   │ search            get_current_time\n   │                   search_knowledge\n   └─────────────────────────────────┘\n          ↓  mcp_integration/bridge.py\n   MCPSession（后台线程里的 async Client）\n          ↓  Streamable HTTP / stdio\n   MCP Server（mcp_servers/utility_server.py）</pre>\n    <div class=\"note ok\"><b>本节最重要的结论：</b>Planner 完全不用知道工具来自本地 Python 还是远程 MCP Server——这就是「统一注册中心」的意义。仓库里 <code class=\"inline\">ai-agent-harness-v5/harness.py</code> 与 v4 <b>逐字节相同</b>，可以自己 diff 验证。</div>\n  </section>\n\n  <!-- ============ 01 ============ -->\n  <section id=\"p5-s1\">\n    <h2><span class=\"num\">01</span>项目结构升级</h2>\n    <p>在第四节基础上加两个目录，<b>不推翻</b>已有的 Harness / Memory / RAG：</p>\n    <pre class=\"tree\">ai-agent-harness-v5/\n├── main.py                    # 入口：5 选项菜单（多了「查看可用工具」）\n├── harness.py                 # 与 v4 相同，一行未改\n├── state.py                   # 与 v4 相同\n├── config.py                  # 新增 MCP_ENABLED\n├── requirements.txt           # 新增 mcp[cli]\n├── llm/ planning/ execution/ reflection/ memory/ rag/ tools/   # 全部与 v4 相同\n│\n├── mcp_servers/\n│   └── utility_server.py      # 自己的 MCP Server（3 个工具）\n│\n└── mcp_integration/\n    ├── client.py              # 独立验证脚本：list_tools() + call_tool()\n    ├── registry.py            # ToolDefinition + ToolRegistry（异步 executor）\n    ├── adapter.py             # register_mcp_tools()：MCP Tool → ToolDefinition\n    ├── session.py             # MCPSession：把 async Client 搬进后台线程\n    ├── bridge.py              # MCP Schema → OpenAI Schema + 注册进 tools.ToolRegistry\n    └── config.py              # 连接配置与工具白名单</pre>\n\n    <h3>一个重要的目录命名修正</h3>\n    <p>原文的目录示例一开始写的是 <code class=\"inline\">mcp/</code>，写到一半自己发现问题了：</p>\n    <div class=\"note err\"><b>不要把自己的 Python 包命名为 <code class=\"inline\">mcp</code>。</b>官方 MCP SDK 本身就叫 <code class=\"inline\">mcp</code>，同名会发生模块导入冲突——你的 <code class=\"inline\">import mcp</code> 可能拿到自己的包而不是 SDK。</div>\n    <table>\n      <tr><th style=\"width:200px\">写法</th><th>结果</th></tr>\n      <tr><td><code class=\"inline\">from mcp.registry import ToolDefinition</code></td><td>❌ 冲突：<code class=\"inline\">mcp</code> 到底是 SDK 还是你的包</td></tr>\n      <tr><td><code class=\"inline\">from mcp_integration.registry import ToolDefinition</code></td><td>✅ 自己的包改名，SDK 不动</td></tr>\n      <tr><td><code class=\"inline\">from mcp import Client</code></td><td>✅ 仍然指向官方 SDK</td></tr>\n    </table>\n    <p>运行客户端脚本也要跟着改：<code class=\"inline\">python -m mcp_integration.client</code>。</p>\n    <div class=\"note\"><b>仓库里直接用的是修正后的 <code class=\"inline\">mcp_integration/</code>。</b>这个坑很典型：本地能跑、换个目录就 <code class=\"inline\">ImportError</code>，因为 Python 会优先在当前目录找同名包。</div>\n  </section>\n\n  <!-- ============ 02 ============ -->\n  <section id=\"p5-s2\">\n    <h2><span class=\"num\">02</span>环境与配置</h2>\n    <pre class=\"code\" data-code=\"install\"></pre>\n    <pre class=\"code\" data-code=\"reqs\"></pre>\n    <pre class=\"code\" data-code=\"env\"></pre>\n\n    <h3>版本：原文用的是 SDK v2</h3>\n    <p>这里有个必须讲清楚的点。官方 MCP Python SDK 在 v2 做了两件影响本节代码的事：</p>\n    <table>\n      <tr><th style=\"width:190px\">变化</th><th>v1</th><th>v2</th></tr>\n      <tr><td>服务端类名</td><td><code class=\"inline\">from mcp.server.fastmcp import FastMCP</code></td><td><code class=\"inline\">from mcp.server import MCPServer</code></td></tr>\n      <tr><td>字段命名</td><td>camelCase：<code class=\"inline\">inputSchema</code> / <code class=\"inline\">isError</code></td><td>snake_case：<code class=\"inline\">input_schema</code> / <code class=\"inline\">is_error</code></td></tr>\n    </table>\n    <div class=\"note warn\"><b>原文的 <code class=\"inline\">from mcp.server import MCPServer</code> 是 v2 的正确写法</b>，但它后面用的 <code class=\"inline\">tool.inputSchema</code> 和 <code class=\"inline\">result.isError</code> 是 v1 字段——在 v2 下会直接 <code class=\"inline\">AttributeError</code>。<b>仓库代码已按 v2 改好。</b><span class=\"src\">核对来源：官方 SDK 文档 The Client / Migration Guide</span></div>\n    <div class=\"note\"><b>为什么线格式和 Python 字段名不一样？</b>协议线上的 JSON 仍然叫 <code class=\"inline\">inputSchema</code>（这是 MCP 规范定的），只是 v2 的 Python 模型把它暴露成 <code class=\"inline\">input_schema</code>。所以你在文档里看到 <code class=\"inline\">tools/list</code> 响应写 <code class=\"inline\">inputSchema</code>、而 Python 代码要写 <code class=\"inline\">input_schema</code>，两件事不矛盾。</div>\n    <p>装 v1 也行，但要钉住版本：<code class=\"inline\">pip install \"mcp[cli]&lt;2\"</code>，然后把类名换回 <code class=\"inline\">FastMCP</code>、字段换回 camelCase。<b>本页与仓库统一按 v2 讲。</b></p>\n    <pre class=\"code\" data-code=\"mcpconfig\"></pre>\n  </section>\n\n  <!-- ============ 03 ============ -->\n  <section id=\"p5-s3\">\n    <h2><span class=\"num\">03</span>写自己的 MCP Server</h2>\n    <p>先实现一个本地 Server，提供三个工具：<code class=\"inline\">add_numbers</code>、<code class=\"inline\">get_current_time</code>、<code class=\"inline\">search_knowledge</code>。第三个先用硬编码字典模拟，原文说后续接第四节的 RAG。</p>\n    <pre class=\"code\" data-code=\"server\"></pre>\n\n    <h3>三个关键概念</h3>\n    <table>\n      <tr><th style=\"width:170px\">写法</th><th>作用</th></tr>\n      <tr><td><code class=\"inline\">MCPServer(\"名字\")</code></td><td>创建服务端。构造参数描述「你的 server 是什么」（name / version / instructions）</td></tr>\n      <tr><td><code class=\"inline\">@mcp.tool()</code></td><td>把普通 Python 函数注册为 MCP 工具。整个注册就这一个装饰器</td></tr>\n      <tr><td>类型注解 + docstring</td><td>SDK 据此生成参数 Schema 和工具描述，<b>不用手写 JSON Schema</b></td></tr>\n    </table>\n    <div class=\"note ok\"><b>「不需要手工编写每个工具的 JSON Schema」是 MCP 相对第二节最大的省事之处。</b>第二节里 <code class=\"inline\">tools/__init__.py</code> 每个工具都要手写一大段 <code class=\"inline\">parameters={...}</code>，还容易漏 <code class=\"inline\">additionalProperties: False</code>（strict 模式会报错）。这里 <code class=\"inline\">a: float, b: float</code> 就是 schema。<span class=\"src\">官方文档 · Tools</span></div>\n\n    <h3>SDK 从函数里读出三样东西</h3>\n    <div class=\"card\">\n      <ul style=\"margin:0;padding-left:20px\">\n        <li><b>工具名</b> = 函数名：<code class=\"inline\">add_numbers</code></li>\n        <li><b>description</b>（模型看到的说明）= docstring：<code class=\"inline\">计算两个数字之和。</code></li>\n        <li><b>参数</b> = 类型注解：<code class=\"inline\">a: float, b: float</code> → <code class=\"inline\">{\"type\":\"number\"}</code> × 2</li>\n      </ul>\n      <div class=\"mini\" style=\"margin-top:8px\">三者都可以在装饰器里覆盖：<code class=\"inline\">@mcp.tool(name=..., description=..., title=...)</code>，但多数时候不需要。</div>\n    </div>\n\n    <div class=\"demo\">\n      <div class=\"demo-h\"><span class=\"pill\">动手试试</span>Schema 生成器：改函数签名，看 SDK 自动生成的 inputSchema / outputSchema 怎么变</div>\n      <div class=\"btns\" id=\"p5-scBtns\"></div>\n      <div class=\"two\" style=\"grid-template-columns:minmax(0,1fr) minmax(0,1fr)\">\n        <div class=\"pane\">\n          <h4>你写的 Python 函数</h4>\n          <pre class=\"code\" id=\"p5-scCode\" style=\"margin:0;font-size:12px\"></pre>\n        </div>\n        <div class=\"pane\">\n          <h4>客户端 tools/list 收到的</h4>\n          <pre class=\"planjson\" id=\"p5-scJson\" style=\"max-height:340px\"></pre>\n        </div>\n      </div>\n      <div class=\"pane\" style=\"margin-top:10px\">\n        <h4>SDK 做了什么</h4>\n        <div id=\"p5-scNote\" style=\"font-size:13px\"></div>\n      </div>\n      <div class=\"mini\" style=\"margin-top:8px\">说明：schema 按官方 SDK 的生成规则手算得出（type hints → JSON Schema 2020-12，Pydantic 生成的 <code class=\"inline\">title</code> 会被 SDK 去掉），结构与真实 <code class=\"inline\">mcp dev</code> 里看到的一致。</div>\n    </div>\n\n    <h3>两个容易忽略的细节</h3>\n    <div class=\"note warn\"><b>① 类型注解不是文档，是契约。</b>客户端传 <code class=\"inline\">{\"a\": \"十\"}</code>，SDK 在<b>你的函数执行之前</b>就按 schema 拒掉了。所以不用自己再校验一遍类型——官方文档原话：「don't re-validate your own type hints」。</div>\n    <div class=\"note warn\"><b>② <code class=\"inline\">mcp.run()</code> 必须放在 <code class=\"inline\">if __name__ == \"__main__\":</code> 里。</b><code class=\"inline\">mcp dev</code> / <code class=\"inline\">mcp run</code> 都会<b>导入</b>你的 server 文件，缺了这个守卫，导入就等于启动服务器，进程会直接卡住。</div>\n    <div class=\"note err\"><b>③ 传输选项是 <code class=\"inline\">run()</code> 的参数，不是 <code class=\"inline\">MCPServer(...)</code> 的。</b>写成 <code class=\"inline\">MCPServer(\"X\", port=8000)</code> 会在 MCP 还没参与之前就被 Python 拒绝：<code class=\"inline\">TypeError: MCPServer.__init__() got an unexpected keyword argument 'port'</code>。构造器描述「server 是什么」，<code class=\"inline\">run()</code> 描述「怎么提供服务」。</div>\n  </section>\n\n  <!-- ============ 04 ============ -->\n  <section id=\"p5-s4\">\n    <h2><span class=\"num\">04</span>先独立测试 MCP Server</h2>\n    <p>原文建议先单独验证 Server，再接 Agent——这样出问题时能确定是 Server 的锅还是 Client 的锅。</p>\n    <pre class=\"code\" data-code=\"devtest\"></pre>\n    <p><code class=\"inline\">mcp dev</code> 会起 <b>MCP Inspector</b>（一个 Node.js 应用，所以需要 <code class=\"inline\">npx</code> 在 PATH 里），打开它打印的 URL，能看到工具列表并手动调用。预期：调 <code class=\"inline\">add_numbers(a=10, b=20)</code> 返回 <code class=\"inline\">30</code>。</p>\n\n    <h3>两种传输方式</h3>\n    <table>\n      <tr><th style=\"width:150px\">transport</th><th>是什么</th><th style=\"width:180px\">什么时候用</th></tr>\n      <tr><td><code class=\"inline\">stdio</code><br><span class=\"mini\">默认</span></td><td>host 把你的文件当子进程启动，通过它的 stdin / stdout 通信。<b>没有端口</b></td><td>本地 server</td></tr>\n      <tr><td><code class=\"inline\">streamable-http</code></td><td>真的起一个 HTTP 服务监听端口，默认 <code class=\"inline\">127.0.0.1:8000</code>，路径 <code class=\"inline\">/mcp</code></td><td>任何要部署的</td></tr>\n      <tr><td><code class=\"inline\">sse</code></td><td>更老的 HTTP 传输，已被 2025-03-26 协议修订取代</td><td>❌ 别用</td></tr>\n    </table>\n    <div class=\"note\"><b>stdio 的一个反直觉后果：</b>直接 <code class=\"inline\">python utility_server.py</code> 会看到「什么都不打印、也不返回」——它在等 host 先说话。而且 <b>stdout 就是线路</b>，所以服务期间 SDK 会把 wire 挪到私有描述符，<b>把 flush 到 stdout 的输出改道到 stderr</b>，免得 <code class=\"inline\">print()</code> 污染协议流。想打日志用 <code class=\"inline\">logging</code> 模块。<span class=\"src\">官方文档 · Running your server</span></div>\n\n    <div class=\"demo\">\n      <div class=\"demo-h\"><span class=\"pill\">动手试试</span>传输方式选择器：切换 stdio / streamable-http，看命令、端口、谁来启动 server</div>\n      <div class=\"btns\" id=\"p5-trBtns\"></div>\n      <div class=\"two\" style=\"grid-template-columns:minmax(0,1fr) minmax(0,1fr)\">\n        <div class=\"pane\">\n          <h4>怎么起</h4>\n          <pre class=\"code\" id=\"p5-trCmd\" style=\"margin:0;font-size:12px\"></pre>\n          <div id=\"p5-trNote\" style=\"font-size:13px;margin-top:10px\"></div>\n        </div>\n        <div class=\"pane\">\n          <h4>链路示意</h4>\n          <div id=\"p5-trDiagram\"></div>\n        </div>\n      </div>\n      <div class=\"pane\" style=\"margin-top:10px\">\n        <h4>关键差异</h4>\n        <div class=\"kv\" id=\"p5-trKv\"></div>\n      </div>\n    </div>\n  </section>\n  <!-- ============ 05 ============ -->\n  <section id=\"p5-s5\">\n    <h2><span class=\"num\">05</span>MCP Client：自动发现与调用</h2>\n    <p>接下来让 Agent 连接刚才的 Server，<b>自动发现</b>它提供的工具。原文这里先采用 Streamable HTTP，方便服务端和客户端各自独立运行。</p>\n    <div class=\"card\">\n      <div class=\"mini\" style=\"margin-bottom:6px\">终端 1 · 起 Server（保持运行）</div>\n      <pre class=\"code\" data-code=\"runserver\" style=\"margin:0\"></pre>\n    </div>\n    <pre class=\"code\" data-code=\"client\"></pre>\n    <p>运行 <code class=\"inline\">python -m mcp_integration.client</code>，预期看到工具列表、参数 Schema，以及加法结果 <code class=\"inline\">30</code> 和时间工具的返回值。</p>\n\n    <h3>两个核心 API</h3>\n    <table>\n      <tr><th style=\"width:230px\">API</th><th>做什么</th></tr>\n      <tr><td><code class=\"inline\">await client.list_tools()</code></td><td><b>动态发现</b> MCP Server 的工具。返回 <code class=\"inline\">ListToolsResult</code>，工具在 <code class=\"inline\">.tools</code> 里</td></tr>\n      <tr><td><code class=\"inline\">await client.call_tool(name, arguments)</code></td><td>按工具名 + 参数字典调用。返回 <code class=\"inline\">CallToolResult</code></td></tr>\n    </table>\n    <div class=\"note\"><b>这两个操作是后续动态工具注册的基础。</b>「发现」这件事很关键：Agent 不需要硬编码「有哪些工具」，Server 加一个工具，Client 下次 <code class=\"inline\">list_tools()</code> 就能看到。</div>\n\n    <h3>生命周期：<code class=\"inline\">async with</code> 就是全部</h3>\n    <div class=\"card\">\n      <ul style=\"margin:0;padding-left:20px\">\n        <li>进入 <code class=\"inline\">async with</code> 时<b>自动连接 + 协商协议版本</b>；离开时自动断开。</li>\n        <li><b>没有</b> <code class=\"inline\">connect()</code> / <code class=\"inline\">close()</code> 配对。</li>\n        <li><b>一个 <code class=\"inline\">Client</code> 在上下文结束后不能再次使用。</b>想连两个 server 就开两个 client。</li>\n      </ul>\n    </div>\n    <div class=\"note warn\"><b>这条限制决定了第五节的架构。</b>第四节的 <code class=\"inline\">ToolExecutor.execute()</code> 是同步的 <code class=\"inline\">tool[\"function\"](**arguments)</code>，而 MCP 的 <code class=\"inline\">Client</code> 只能活在 <code class=\"inline\">async with</code> 里、离开就不能复用——两边对不上。第 08 节会给出仓库的解法。</div>\n\n    <h3>连接后能直接读的四个只读属性</h3>\n    <table>\n      <tr><th style=\"width:190px\">属性</th><th>内容</th></tr>\n      <tr><td><code class=\"inline\">client.server_info</code></td><td>服务器身份（名字、版本）</td></tr>\n      <tr><td><code class=\"inline\">client.server_capabilities</code></td><td>服务器声明的能力，如 <code class=\"inline\">{'tools': {'list_changed': True}, ...}</code></td></tr>\n      <tr><td><code class=\"inline\">client.protocol_version</code></td><td>双方协商的协议版本</td></tr>\n      <tr><td><code class=\"inline\">client.instructions</code></td><td>服务器设置的指令，未设置时为 <code class=\"inline\">None</code></td></tr>\n    </table>\n    <div class=\"note\"><b>capabilities 是「客户端只问它声明了的」这套规矩的基础。</b>你注册了什么，什么能力就出现；没注册 <code class=\"inline\">@mcp.completion()</code>，capability 里就没有 <code class=\"inline\">completions</code>，守规矩的客户端根本不会来问。</div>\n\n    <h3>调用结果怎么读</h3>\n    <table>\n      <tr><th style=\"width:210px\">字段</th><th>给谁看</th><th>内容</th></tr>\n      <tr><td><code class=\"inline\">result.content</code></td><td><b>模型</b></td><td>content block 列表，元素是联合类型（见下方警告）</td></tr>\n      <tr><td><code class=\"inline\">result.structured_content</code></td><td><b>程序</b></td><td>与工具 <code class=\"inline\">output_schema</code> 匹配的结构化数据；失败时为 <code class=\"inline\">None</code></td></tr>\n      <tr><td><code class=\"inline\">result.is_error</code></td><td>两者</td><td>工具是否失败。<b>失败时 <code class=\"inline\">call_tool()</code> 通常不抛异常，只是这个标志为 True</b></td></tr>\n    </table>\n    <div class=\"note err\"><b>不能假定 <code class=\"inline\">content</code> 里每个元素都有 <code class=\"inline\">.text</code>。</b>元素类型是联合类型：<code class=\"inline\">TextContent</code> / <code class=\"inline\">ImageContent</code> / <code class=\"inline\">AudioContent</code> / <code class=\"inline\">ResourceLink</code> / <code class=\"inline\">EmbeddedResource</code>。要先做类型收窄：</div>\n    <pre class=\"code\" data-code=\"narrow\"></pre>\n    <div class=\"note\"><b>为什么 <code class=\"inline\">add_numbers</code> 会有 <code class=\"inline\">structured_content</code>？</b>因为你声明了返回类型 <code class=\"inline\">-&gt; float</code>。SDK 据此生成 <code class=\"inline\">outputSchema</code>，返回值就有了结构化表示。所以 <code class=\"inline\">content</code>（给模型读的文本）和 <code class=\"inline\">structured_content</code>（给程序用的数据）<b>表达的是同一个结果</b>，只是给不同读者。<span class=\"src\">官方文档 · The Client / Tools</span></div>\n  </section>\n\n  <!-- ============ 06 ============ -->\n  <section id=\"p5-s6\">\n    <h2><span class=\"num\">06</span>统一工具注册中心</h2>\n    <p>目前 Agent 已经能连 MCP Server，但工具还没接进原有 Harness。需要一个统一注册中心：</p>\n    <pre class=\"tree\">普通 Python Tool ─┐\n                 ├── Tool Registry ── Agent Harness\nMCP Tool ────────┘</pre>\n    <p>这样 Planner 不必关心工具来自本地 Python 还是远程 MCP Server。</p>\n    <pre class=\"code\" data-code=\"registry\"></pre>\n\n    <div class=\"note warn\"><b>注意这里有两个同名但不同的 <code class=\"inline\">ToolRegistry</code>，别混：</b></div>\n    <table>\n      <tr><th style=\"width:230px\">位置</th><th style=\"width:130px\">executor</th><th style=\"width:170px\">schema</th><th>给谁用</th></tr>\n      <tr><td><code class=\"inline\">tools/__init__.py</code><br><span class=\"mini\">第二节就有</span></td><td>同步函数</td><td>手写的 OpenAI Function Schema</td><td>Planner / ToolExecutor（<b>真正跑计划的那条路</b>）</td></tr>\n      <tr><td><code class=\"inline\">mcp_integration/registry.py</code><br><span class=\"mini\">本节新增</span></td><td><b>异步</b>协程函数</td><td>MCP Server 生成的原始 JSON Schema</td><td>MCP 侧的统一管理（原文的中间层）</td></tr>\n    </table>\n    <div class=\"note\"><b>原文只写了后者，没说前者怎么办。</b>仓库的做法：<code class=\"inline\">mcp_integration/registry.py</code> 保留原文设计（异步 executor），再由 <code class=\"inline\">bridge.py</code> 把 MCP 工具<b>包成同步函数</b>注册进第二节的 <code class=\"inline\">tools.ToolRegistry</code>。于是 <code class=\"inline\">harness.py</code> 一行都不用改。</div>\n\n    <h3>这个注册中心只做两件事</h3>\n    <div class=\"card\">\n      <ol style=\"margin:0;padding-left:20px\">\n        <li><b>统一管理</b>：<code class=\"inline\">register()</code> 遇到重名直接 <code class=\"inline\">raise ValueError</code>，<code class=\"inline\">get()</code> / <code class=\"inline\">list_tools()</code> 查和列。</li>\n        <li><b>统一执行</b>：<code class=\"inline\">async execute(name, arguments)</code>，工具不存在时抛 <code class=\"inline\">ValueError</code>（注意跟第二节 <code class=\"inline\">ToolExecutor</code> 的差别：<b>那个返回 <code class=\"inline\">{\"success\": False}</code>，这个抛异常</b>）。</li>\n      </ol>\n    </div>\n  </section>\n\n  <!-- ============ 07 ============ -->\n  <section id=\"p5-s7\">\n    <h2><span class=\"num\">07</span>Tool Adapter：把 MCP 工具变成 ToolDefinition</h2>\n    <p>下一步是把 MCP Client 拿到的工具描述和执行函数，包装成上一步的 <code class=\"inline\">ToolDefinition</code>。</p>\n    <pre class=\"code\" data-code=\"adapter\"></pre>\n\n    <h3>为什么 <code class=\"inline\">tool_name=tool.name</code> 是有意这样写的</h3>\n    <p>这是 Python <b>闭包延迟绑定</b>的经典坑。<code class=\"inline\">executor</code> 是在循环里定义的，它捕获的是变量 <code class=\"inline\">tool</code>——而循环结束后 <code class=\"inline\">tool</code> 停在<b>最后一个</b>元素上。于是三个工具的 executor 都会去调 <code class=\"inline\">search_knowledge</code>。</p>\n    <div class=\"demo\">\n      <div class=\"demo-h\"><span class=\"pill\">动手试试</span>闭包延迟绑定：切「写错」和「写对」，看三个工具实际调到了谁</div>\n      <div class=\"btns\" id=\"p5-clBtns\"></div>\n      <div class=\"two\" style=\"grid-template-columns:minmax(0,1fr) minmax(0,1fr)\">\n        <div class=\"pane\">\n          <h4>注册代码</h4>\n          <pre class=\"code\" id=\"p5-clCode\" style=\"margin:0;font-size:12px\"></pre>\n        </div>\n        <div class=\"pane\">\n          <h4>实际调用结果（点下面的工具名试试）</h4>\n          <div class=\"btns\" id=\"p5-clCallBtns\" style=\"margin-bottom:8px\"></div>\n          <div id=\"p5-clResult\"></div>\n        </div>\n      </div>\n      <div class=\"note\" id=\"p5-clNote\" style=\"margin-top:10px\"></div>\n    </div>\n    <div class=\"note ok\"><b>修法就一行：</b>把当前工具名<b>固定</b>在函数默认值里——<code class=\"inline\">async def executor(arguments, tool_name=tool.name)</code>。默认值在<b>定义函数那一刻</b>求值，之后不再变，所以每个 executor 记住的是自己那轮的工具名。</div>\n\n    <h3>仓库对原文的三处修正</h3>\n    <table>\n      <tr><th style=\"width:200px\">位置</th><th style=\"width:200px\">原文</th><th style=\"width:200px\">仓库（v2）</th><th>不改会怎样</th></tr>\n      <tr><td>读参数 Schema</td><td><code class=\"inline\">tool.inputSchema</code></td><td><code class=\"inline\">tool.input_schema</code></td><td><code class=\"inline\">AttributeError</code></td></tr>\n      <tr><td>判断是否失败</td><td><code class=\"inline\">result.isError</code></td><td><code class=\"inline\">result.is_error</code></td><td><code class=\"inline\">AttributeError</code></td></tr>\n      <tr><td>抽文本</td><td><code class=\"inline\">getattr(item, \"text\", str(item))</code></td><td><code class=\"inline\">isinstance(item, TextContent)</code></td><td>图片/资源块会被 <code class=\"inline\">str()</code> 成一段对象地址</td></tr>\n    </table>\n    <div class=\"note warn\"><b>第三处是原文自己埋的软 bug。</b><code class=\"inline\">getattr(item, \"text\", str(item))</code> 不会报错，但遇到 <code class=\"inline\">ImageContent</code> 时会静默返回 <code class=\"inline\">&lt;ImageContent object at 0x...&gt;</code>——模型看到一串内存地址，还以为那就是结果。仓库改成显式类型收窄，非文本块标注成 <code class=\"inline\">[ImageContent]</code>。</div>\n    <div class=\"note\"><b>还有一处改进：</b>原文失败时只抛一句「MCP 工具执行失败：工具名」，把 Server 端的具体报错丢了。仓库把 <code class=\"inline\">content</code> 里的文本一起带出去，Reflection 才有可能判断「该不该 retry」。</div>\n  </section>\n\n  <!-- ============ 08 ============ -->\n  <section id=\"p5-s8\">\n    <h2><span class=\"num\">08</span>接入 Agent Harness</h2>\n    <p>原文这里给了一段调用示意和一张链路图，然后说「真正接入你之前的 OpenAI Function Calling 时，还需要增加一个转换层」——<b>但没给转换层的代码</b>。</p>\n    <pre class=\"tree\">MCP Tool Schema\n      │\n      ▼\nOpenAI Function Schema        ← 原文缺这一层的代码\n      │\n      ▼\nLLM 选择工具并生成参数\n      │\n      ▼\nHarness 校验参数（jsonschema）\n      │\n      ▼\nTool Registry\n      │\n      ▼\nMCP Client.call_tool()\n      │\n      ▼\nMCP Server 执行\n      │\n      ▼\n结果返回 LLM</pre>\n    <p>仓库把这一层补上了，拆成两个文件。</p>\n\n    <h3>难点一：Schema 形状对不上</h3>\n    <p>MCP Server 生成的 schema 直接塞给 OpenAI 的 <code class=\"inline\">strict: True</code> 会挂。三处差异：</p>\n    <table>\n      <tr><th style=\"width:220px\">要求</th><th>MCP 生成的</th><th>strict 模式要求</th></tr>\n      <tr><td>额外属性</td><td>没有 <code class=\"inline\">additionalProperties</code> 这个键</td><td>必须是 <code class=\"inline\">false</code></td></tr>\n      <tr><td>required 覆盖</td><td>只列<b>必填</b>参数（有默认值的就不列）</td><td>必须覆盖 <code class=\"inline\">properties</code> 里<b>每一个</b>键</td></tr>\n      <tr><td>default 关键字</td><td>可选参数带 <code class=\"inline\">\"default\": 10</code></td><td><b>不接受</b> <code class=\"inline\">default</code></td></tr>\n    </table>\n    <div class=\"note\"><b>第二条和第三条会打架：</b>可选参数必须进 <code class=\"inline\">required</code>（第二条），但它又确实可以不传。解法是<b>把它的类型放宽成 nullable</b>——<code class=\"inline\">{\"anyOf\": [{\"type\":\"integer\"}, {\"type\":\"null\"}]}</code>。这样既满足 strict，模型也能合法地传 <code class=\"inline\">null</code>。</div>\n    <pre class=\"code\" data-code=\"schema\"></pre>\n\n    <div class=\"demo\">\n      <div class=\"demo-h\"><span class=\"pill\">动手试试</span>Schema 转换器：把 MCP 的 input_schema 规范化成 OpenAI strict 能接受的形状</div>\n      <div class=\"btns\" id=\"p5-cvBtns\"></div>\n      <div class=\"two\" style=\"grid-template-columns:minmax(0,1fr) minmax(0,1fr)\">\n        <div class=\"pane\">\n          <h4>MCP Server 生成的 input_schema</h4>\n          <pre class=\"planjson\" id=\"p5-cvBefore\" style=\"max-height:300px\"></pre>\n        </div>\n        <div class=\"pane\">\n          <h4>to_openai_schema() 的输出</h4>\n          <pre class=\"planjson\" id=\"p5-cvAfter\" style=\"max-height:300px\"></pre>\n        </div>\n      </div>\n      <div class=\"pane\" style=\"margin-top:10px\">\n        <h4>改了什么</h4>\n        <div id=\"p5-cvDiff\"></div>\n      </div>\n    </div>\n\n    <h3>难点二：同步 Harness 怎么用异步 MCP</h3>\n    <p>第二节到第四节的 <code class=\"inline\">ToolExecutor.execute()</code> 是<b>同步</b>的：</p>\n    <pre class=\"code\" data-code=\"syncexec\"></pre>\n    <p>而 MCP 的 <code class=\"inline\">Client</code> 只能活在 <code class=\"inline\">async with</code> 里、离开上下文就不能复用。两边对不上。</p>\n    <div class=\"note ok\"><b>仓库的解法：<code class=\"inline\">MCPSession</code> 把 async Client 搬进一个后台线程。</b>线程里跑一个专属事件循环，Client 的连接建立、工具调用、断开全在这个循环里完成；主线程用 <code class=\"inline\">asyncio.run_coroutine_threadsafe</code> 把协程投递进去并等结果——对外暴露的仍然是同步方法。</div>\n    <pre class=\"code\" data-code=\"session\"></pre>\n    <div class=\"card\">\n      <div class=\"mini\" style=\"margin-bottom:6px\">调用时序</div>\n      <pre class=\"tree\" style=\"margin:0\">主线程（同步 Harness）              后台线程（专属事件循环）\n      │                                    │\n      │ ToolExecutor.execute(\"add_numbers\")│\n      │   → run(**arguments)               │\n      │      → session.call_tool(...)      │\n      │         → run_coroutine_threadsafe ─┼─→ await client.call_tool(...)\n      │                                    │      HTTP 请求 → MCP Server\n      │         ← Future.result() 阻塞等 ──┼──  返回 CallToolResult\n      │   ← structured_content             │\n      │ {\"result\": 30}                     │</pre>\n    </div>\n    <div class=\"note warn\"><b>为什么不用 <code class=\"inline\">asyncio.run()</code>？</b>因为它每次都新建并关闭一个事件循环，而 <code class=\"inline\">Client</code> 在上下文结束后不能复用——每调一次工具就重连一次，开销大且容易踩到会话超时。专属线程 + 长连接才是能用的做法。</div>\n\n    <h3>bridge.py：把两件事接起来</h3>\n    <pre class=\"code\" data-code=\"bridge\"></pre>\n    <div class=\"note\"><b>注册进 <code class=\"inline\">tools.ToolRegistry</code> 之后，Planner 眼里它就是「一个工具名 + 一段 JSON Schema」。</b>它不知道、也不需要知道这个工具背后是本地函数还是一次 HTTP 往返。这就是本节的核心价值。</div>\n    <div class=\"note err\"><b>一个必须防的冲突：</b>如果 MCP Server 提供的工具名和本地已有工具重名（比如都叫 <code class=\"inline\">search</code>），<code class=\"inline\">register_all()</code> 会直接抛 <code class=\"inline\">ValueError</code>。要共存就得给某一侧加前缀。</div>\n  </section>\n  <!-- ============ 09 ============ -->\n  <section id=\"p5-s9\">\n    <h2><span class=\"num\">09</span>权限与错误处理</h2>\n\n    <h3>权限：被发现 ≠ 获得执行权</h3>\n    <div class=\"note err\"><b>原文特别提醒：</b>MCP 工具不能因为被发现就自动获得所有执行权限。文件写入、数据库修改、删除数据等操作，应该设置<b>权限白名单、参数校验和必要的用户确认</b>。</div>\n    <p>原文只提了原则，仓库给了实现——<code class=\"inline\">MCP_TOOL_ALLOWLIST</code>：</p>\n    <pre class=\"code\" data-code=\"allowlist\"></pre>\n    <table>\n      <tr><th style=\"width:230px\">配置</th><th>行为</th></tr>\n      <tr><td><code class=\"inline\">MCP_TOOL_ALLOWLIST=</code>（空）</td><td>不限制，Server 提供的工具全部注册。<b>只适合本地开发</b></td></tr>\n      <tr><td><code class=\"inline\">MCP_TOOL_ALLOWLIST=add_numbers,get_current_time</code></td><td>只注册名单内的；<code class=\"inline\">search_knowledge</code> 压根不会进 registry，Planner 也看不到它</td></tr>\n    </table>\n    <div class=\"note warn\"><b>白名单是「注册时过滤」，比「调用时拦截」更安全。</b>不在名单里的工具根本不会出现在 <code class=\"inline\">list_tools()</code> 给 LLM 的 schema 里，模型也就不会去尝试调用它。</div>\n\n    <h3>annotations 只是提示，不是安全机制</h3>\n    <p>工具可以声明行为提示，比如 <code class=\"inline\">read_only_hint=True</code>（不改任何东西）、<code class=\"inline\">destructive_hint=True</code>（可能删东西）、<code class=\"inline\">idempotent_hint</code>（调两次和调一次一样）。守规矩的客户端会用它决定「要不要先问用户」。</p>\n    <div class=\"note err\"><b>官方文档原话：</b>「They are hints, not security. Never rely on a client honouring them.」<b>别把 annotations 当权限控制用</b>——真正的把关还得靠白名单、参数校验和用户确认。</div>\n\n    <h3>三种失败，SDK 区别对待</h3>\n    <table>\n      <tr><th style=\"width:150px\">你 raise 什么</th><th style=\"width:200px\">客户端看到</th><th>该用在什么时候</th></tr>\n      <tr><td><code class=\"inline\">ToolError</code></td><td><code class=\"inline\">is_error=True</code>，<b>你的消息在 <code class=\"inline\">content</code> 里，模型能读到</b></td><td>执行失败但模型能改：书名拼错了、上游超时、行不存在</td></tr>\n      <tr><td><code class=\"inline\">MCPError</code></td><td><b>整个请求失败</b>，JSON-RPC error，模型什么都看不到</td><td>请求本身该被拒：客户端缺能力、server 状态不对、调用方跳了必要步骤</td></tr>\n      <tr><td>其他任何异常</td><td><code class=\"inline\">is_error=True</code>，但模型只看到 <code class=\"inline\">Error executing tool X</code></td><td>——这是崩溃，异常文本只进 server 日志</td></tr>\n    </table>\n    <div class=\"note ok\"><b>判断标准只有一问：<b>更聪明的模型能避开这个错吗？</b></b>能 → <code class=\"inline\">ToolError</code>（把消息交给模型，让它自己纠正）；不能 → <code class=\"inline\">MCPError</code>（给模型也没用，host 自己处理）。<span class=\"src\">官方文档 · Handling errors</span></div>\n    <div class=\"note err\"><b>千万别 <code class=\"inline\">return</code> 错误信息。</b>返回字符串时 <code class=\"inline\">is_error=False</code>，在模型和所有客户端 UI 眼里这都是「工具成功了，那段字符串就是答案」。要报错就 <code class=\"inline\">raise</code>——<b>标志位才是信号</b>。</div>\n    <div class=\"note warn\"><b>这一条直接影响本节的 <code class=\"inline\">search_knowledge</code>。</b>原文写的是 <code class=\"inline\">return \"没有找到相关知识。\"</code>——从协议角度这是<b>成功</b>，模型会当成「查过了，答案是没有」。如果想让模型知道「这是检索失败，可以换个词再试」，应该 <code class=\"inline\">raise ToolError(...)</code>。仓库保留了原文写法（教学示例），但生产环境要按用途区分。</div>\n\n    <h3>参数错误不用自己 raise</h3>\n    <p>客户端传错类型或违反约束（比如 <code class=\"inline\">Field(le=50)</code> 传了 999），SDK 在<b>你的函数执行之前</b>就按 schema 拒掉，返回的也是模型能读懂的 <code class=\"inline\">is_error=True</code> 结果。官方文档的总结：「这意味着有一整类 <code class=\"inline\">raise</code> 语句你根本不用写」。</p>\n\n    <h3>工具不存在时</h3>\n    <p>调一个不存在的工具<b>不会抛异常</b>，返回 <code class=\"inline\">is_error=True</code>、<code class=\"inline\">content</code> 里是 <code class=\"inline\">Unknown tool: xxx</code>。这跟第二节 <code class=\"inline\">ToolExecutor</code> 遇到未知工具返回 <code class=\"inline\">{\"success\": False}</code> 是一个思路——<b>把失败变成数据，而不是异常</b>。</p>\n  </section>\n\n  <!-- ============ 10 ============ -->\n  <section id=\"p5-s10\">\n    <h2><span class=\"num\">10</span>main.py：完整链路</h2>\n    <pre class=\"code\" data-code=\"main\"></pre>\n    <table>\n      <tr><th style=\"width:70px\">选项</th><th style=\"width:170px\">功能</th><th>背后做什么</th></tr>\n      <tr><td>1</td><td>执行智能任务</td><td><code class=\"inline\">harness.run(task)</code>——和第四节完全一样，只是 registry 里多了 MCP 工具</td></tr>\n      <tr><td>2</td><td>添加知识文档</td><td><code class=\"inline\">rag.add_document(text, source)</code></td></tr>\n      <tr><td>3</td><td>查询长期记忆</td><td><code class=\"inline\">memory_manager.recall(query, top_k=5)</code></td></tr>\n      <tr><td>4</td><td><b>查看可用工具</b></td><td>遍历 <code class=\"inline\">registry.list_tools()</code>，确认 MCP 工具真的注册进来了。<b>本节新增</b></td></tr>\n      <tr><td>5</td><td>退出</td><td>关 SQLite、<b>关 MCP 会话</b>（<code class=\"inline\">session.__exit__()</code>，让后台线程收尾）</td></tr>\n    </table>\n\n    <div class=\"demo\">\n      <div class=\"demo-h\"><span class=\"pill\">动手试试</span>完整链路走一遍：任务「现在几点，顺便算一下 100+200」，看请求怎么穿过六层</div>\n      <div class=\"ctrl\">\n        <button class=\"btn\" id=\"p5-flPrev\">上一步</button>\n        <button class=\"btn primary\" id=\"p5-flNext\">下一步</button>\n        <button class=\"btn\" id=\"p5-flPlay\">自动播放</button>\n        <button class=\"btn\" id=\"p5-flReset\">重置</button>\n        <span class=\"mini\" id=\"p5-flPos\"></span>\n      </div>\n      <div class=\"two\" style=\"grid-template-columns:minmax(0,1.1fr) minmax(0,1fr)\">\n        <div class=\"pane\">\n          <h4>链路图（当前所在层高亮）</h4>\n          <div id=\"p5-flChain\"></div>\n        </div>\n        <div>\n          <div class=\"pane\" style=\"margin-bottom:10px\">\n            <h4>本步发生了什么</h4>\n            <div id=\"p5-flNote\" style=\"font-size:13px\"></div>\n          </div>\n          <div class=\"pane\" style=\"margin-bottom:10px\">\n            <h4>关键数据</h4>\n            <div class=\"log\" id=\"p5-flData\"></div>\n          </div>\n          <div class=\"pane\">\n            <h4>谁在执行</h4>\n            <div id=\"p5-flWho\" style=\"font-size:13px\"></div>\n          </div>\n        </div>\n      </div>\n      <div class=\"mini\" style=\"margin-top:8px\">说明：数据按原文逻辑模拟，不真的调用 OpenAI 或起 MCP Server。<b>注意第 4 步和第 6 步——执行权始终在 Harness 手里，模型只负责「提出请求」。</b></div>\n    </div>\n  </section>\n\n  <!-- ============ 11 ============ -->\n  <section id=\"p5-s11\">\n    <h2><span class=\"num\">11</span>三个测试</h2>\n    <table>\n      <tr><th style=\"width:120px\">测试</th><th style=\"width:250px\">输入</th><th>看什么</th></tr>\n      <tr>\n        <td>一 · 工具发现</td>\n        <td>起 Server 后先跑 <code class=\"inline\">python -m mcp_integration.client</code></td>\n        <td>能否打印出 3 个工具名、docstring 和 <code class=\"inline\">input_schema</code>；<code class=\"inline\">add_numbers(10, 20)</code> 是否返回 30。<b>这一步挂了就不用往下走。</b></td>\n      </tr>\n      <tr>\n        <td>二 · 统一注册</td>\n        <td><code class=\"inline\">python main.py</code>，先选 4「查看可用工具」</td>\n        <td>列表里应该同时有本地的 <code class=\"inline\">calculator</code> / <code class=\"inline\">search</code> 和 MCP 的三个工具。<b>看不到说明 bridge 没接上。</b></td>\n      </tr>\n      <tr>\n        <td>三 · 端到端</td>\n        <td>选 1，输入：现在几点？顺便帮我算一下 100 加 200</td>\n        <td>Planner 生成的 plan 里应该出现 <code class=\"inline\">get_current_time</code> 和 <code class=\"inline\">add_numbers</code>；执行结果里有真实时间戳和 300。<b>如果 plan 里出现 <code class=\"inline\">calculator</code> 而不是 <code class=\"inline\">add_numbers</code>，说明 Planner 没被告知新工具。</b></td>\n      </tr>\n    </table>\n    <div class=\"note\"><b>测试三最能暴露问题。</b>如果 Planner 压根不选 MCP 工具，八成是 schema 没通过 strict 校验——回去看第 08 节的 <code class=\"inline\">to_openai_schema()</code>。</div>\n    <div class=\"note warn\"><b>MCP Server 没起会怎样？</b>仓库的 <code class=\"inline\">main.py</code> 里连接失败只打印警告并退回本地工具，Agent 照常能跑（只是没有 MCP 工具）。这是刻意的：<b>外部依赖挂了不该让整个 Agent 起不来</b>。想严格模式就自己把 <code class=\"inline\">except</code> 改成 <code class=\"inline\">raise</code>。</div>\n  </section>\n\n  <!-- ============ 12 ============ -->\n  <section id=\"p5-s12\">\n    <h2><span class=\"num\">12</span>局限与注意事项</h2>\n\n    <h3>原文列了目标但没实现的部分</h3>\n    <table>\n      <tr><th style=\"width:170px\">原文目标</th><th>实际状态</th></tr>\n      <tr><td>Multi-server（同时连多个 Server）</td><td>❌ 只连一个。<b>但 v2 客户端本身支持</b>：一个 <code class=\"inline\">Client</code> 对应一个 server，多 server 就开多个 client（固定数量用嵌套 <code class=\"inline\">async with</code>，动态数量用 <code class=\"inline\">AsyncExitStack</code>）</td></tr>\n      <tr><td>Error Handling（连接失败、超时、工具异常）</td><td>⚠️ 部分。<code class=\"inline\">main.py</code> 兜了连接失败；<code class=\"inline\">MCP_READ_TIMEOUT</code> 配了超时；工具异常靠 <code class=\"inline\">is_error</code> 转成 <code class=\"inline\">RuntimeError</code>，再被第二节的 <code class=\"inline\">ToolExecutor</code> 兜成 <code class=\"inline\">{\"success\": False}</code></td></tr>\n      <tr><td>SQLite 存工具调用日志</td><td>❌ 原文技术选型里写了「SQLite · 工具调用日志」，代码里没有</td></tr>\n      <tr><td>FastAPI Web 服务接口</td><td>❌ 标注为「可选」，未实现</td></tr>\n      <tr><td><code class=\"inline\">search_knowledge</code> 接真 RAG</td><td>❌ 还是硬编码字典。原文说「后续接入 Phase 4 的 RAG」</td></tr>\n    </table>\n\n    <h3>仓库补上、原文没写的部分</h3>\n    <div class=\"card\">\n      <ol style=\"margin:0;padding-left:20px\">\n        <li><b><code class=\"inline\">session.py</code>：同步 Harness 怎么用异步 MCP。</b>原文完全没提这个矛盾——第二节的 <code class=\"inline\">ToolExecutor</code> 是同步的，直接 <code class=\"inline\">await</code> 会报 <code class=\"inline\">SyntaxError</code> / 拿不到结果。</li>\n        <li><b><code class=\"inline\">bridge.py</code>：原文只画了链路图，没给转换代码。</b>三处 schema 差异（<code class=\"inline\">additionalProperties</code> / <code class=\"inline\">required</code> 覆盖 / <code class=\"inline\">default</code>）不处理，strict 模式直接拒。</li>\n        <li><b>权限白名单。</b>原文只提原则，没给实现。</li>\n        <li><b>三处 v2 字段名修正 + <code class=\"inline\">content</code> 类型收窄。</b>原文代码在 v2 下跑不通。</li>\n      </ol>\n    </div>\n\n    <h3>容易踩的坑</h3>\n    <table>\n      <tr><th style=\"width:220px\">坑</th><th>症状 / 后果</th></tr>\n      <tr><td>包名叫 <code class=\"inline\">mcp</code></td><td>和官方 SDK 导入冲突，本地能跑、换目录就 <code class=\"inline\">ImportError</code></td></tr>\n      <tr><td><code class=\"inline\">mcp.run()</code> 不在 <code class=\"inline\">__main__</code> 守卫里</td><td><code class=\"inline\">mcp dev</code> / <code class=\"inline\">mcp run</code> 一导入就启动服务器，进程卡死</td></tr>\n      <tr><td>传输选项写在 <code class=\"inline\">MCPServer(...)</code> 里</td><td><code class=\"inline\">TypeError: unexpected keyword argument 'port'</code></td></tr>\n      <tr><td>用 v1 字段名（<code class=\"inline\">inputSchema</code> / <code class=\"inline\">isError</code>）</td><td><code class=\"inline\">AttributeError</code>——v2 全线改成 snake_case</td></tr>\n      <tr><td>假定 <code class=\"inline\">content</code> 元素都有 <code class=\"inline\">.text</code></td><td>遇到图片/资源块时 <code class=\"inline\">str()</code> 出内存地址，模型把地址当结果</td></tr>\n      <tr><td>工具里 <code class=\"inline\">return</code> 错误信息</td><td><code class=\"inline\">is_error=False</code>，模型以为成功了</td></tr>\n      <tr><td>工具名和本地工具重名</td><td><code class=\"inline\">register_all()</code> 抛 <code class=\"inline\">ValueError</code>，整个注册失败</td></tr>\n      <tr><td>用 <code class=\"inline\">asyncio.run()</code> 每次调工具</td><td>每次重连（Client 不能复用），开销大且易踩会话超时</td></tr>\n      <tr><td>不设 <code class=\"inline\">read_timeout_seconds</code></td><td>Server 挂死时请求无限期阻塞，Agent 卡住</td></tr>\n      <tr><td>把 annotations 当权限控制</td><td>官方明确说「hints, not security」，客户端不一定遵守</td></tr>\n    </table>\n\n    <h3>生产化前必须补的</h3>\n    <div class=\"note warn\">\n      <b>① 多 server 支持。</b>固定数量用嵌套 <code class=\"inline\">async with</code>，动态数量用 <code class=\"inline\">AsyncExitStack</code>；注意工具名要加 server 前缀避免冲突。<br>\n      <b>② 真正的权限模型。</b>白名单只挡「注册」，挡不住「参数里带了危险路径」。写文件、删数据类工具还需要参数校验 + 用户确认。<br>\n      <b>③ 调用审计。</b>原文技术选型里写了 SQLite 存调用日志但没实现——出问题后没法回溯「模型当时调了什么、传了什么参数」。<br>\n      <b>④ 工具结果的可信度。</b>MCP Server 返回的 <code class=\"inline\">content</code> 会进模型上下文，<b>外部 server 的输出是不可信输入</b>，要做提示注入防护。\n    </div>\n    <div class=\"note\"><b>下一步（第六节）：</b>把单 Agent 升级成多 Agent 协作——Supervisor 分配任务、多个专业 Agent 并行执行、共享任务状态、汇总结果。MCP 工具生态会被多个 Agent 共享。<a href=\"#part6\">→ 看第六节</a></div>\n  </section>\n\n  <!-- ============ 13 ============ -->\n  <section id=\"p5-s13\">\n    <h2><span class=\"num\">13</span>自测 6 题</h2>\n    <div class=\"score\" id=\"p5-qzScore\"></div>\n    <div id=\"p5-qzList\"></div>\n  </section>",
    init: function(rootEl, document, onQuizUpdate, savedQuiz) {
/* ================= 代码片段（原文，缩进已规范化；v2 字段名已修正） ================= */
const CODES = {
  install: String.raw`pip install "mcp[cli]"

# 确认安装
python -c "import mcp; print('MCP SDK installed')"`,

  reqs: String.raw`# requirements.txt
openai>=2.0.0
python-dotenv>=1.0.0
jsonschema>=4.20.0
numpy>=1.26.0
faiss-cpu>=1.8.0
mcp[cli]>=2.0.0        # 第五节新增`,

  env: String.raw`# .env（第五节新增的部分）
# 是否启动时连接 MCP Server；设为 0 则只用本地工具
MCP_ENABLED=1

# Streamable HTTP 端点；mcp run 默认监听 127.0.0.1:8000，路径 /mcp
MCP_SERVER_URL=http://localhost:8000/mcp

# 单次 MCP 请求超时（秒）
MCP_READ_TIMEOUT=30

# 允许 Agent 调用的 MCP 工具白名单，逗号分隔；留空表示不限制
MCP_TOOL_ALLOWLIST=`,

  mcpconfig: String.raw`# mcp_integration/config.py
import os
from dotenv import load_dotenv

load_dotenv()

MCP_SERVER_URL = os.getenv(
    "MCP_SERVER_URL",
    "http://localhost:8000/mcp"
)

MCP_READ_TIMEOUT = float(
    os.getenv("MCP_READ_TIMEOUT", "30")
)

MCP_TOOL_ALLOWLIST = [
    item.strip()
    for item in os.getenv("MCP_TOOL_ALLOWLIST", "").split(",")
    if item.strip()
]`,

  server: String.raw`from datetime import datetime

from mcp.server import MCPServer

# 创建 MCP Server
mcp = MCPServer("AI Agent Utility Server")


@mcp.tool()
def add_numbers(a: float, b: float) -> float:
    """计算两个数字之和。"""
    return a + b


@mcp.tool()
def get_current_time() -> str:
    """获取当前系统时间。"""
    return datetime.now().astimezone().isoformat()


@mcp.tool()
def search_knowledge(keyword: str) -> str:
    """根据关键词搜索示例知识库。"""

    knowledge = {
        "MCP": "MCP 是一种用于连接 AI 应用与外部工具、数据源的开放协议。",
        "RAG": "RAG 通过检索外部知识，为大语言模型提供相关上下文。",
        "Agent": "AI Agent 可以规划任务、调用工具并根据执行结果调整策略。",
    }

    results = [
        f"{key}: {value}"
        for key, value in knowledge.items()
        if keyword.lower() in key.lower()
        or keyword.lower() in value.lower()
    ]

    return "\n".join(results) if results else "没有找到相关知识。"


if __name__ == "__main__":
    mcp.run(transport="stdio")`,

  devtest: String.raw`# 方式一：MCP Inspector（需要 Node.js / npx）
mcp dev mcp_servers/utility_server.py

# 方式二：直接起 HTTP 服务
mcp run mcp_servers/utility_server.py --transport streamable-http
# 默认监听 http://127.0.0.1:8000/mcp`,

  runserver: String.raw`mcp run mcp_servers/utility_server.py --transport streamable-http
# 保持这个终端运行`,

  client: String.raw`import asyncio

from mcp import Client

from mcp_integration.config import (
    MCP_READ_TIMEOUT,
    MCP_SERVER_URL
)


async def main():
    # 连接 MCP Server
    async with Client(
        MCP_SERVER_URL,
        read_timeout_seconds=MCP_READ_TIMEOUT
    ) as client:

        # 1. 自动发现工具
        result = await client.list_tools()

        print("\n发现 MCP 工具：")

        for tool in result.tools:
            print(f"\n工具名称：{tool.name}")
            print(f"工具描述：{tool.description}")
            # v2 起是 input_schema，不再是 inputSchema
            print(f"参数结构：{tool.input_schema}")

        # 2. 调用加法工具
        print("\n开始调用 add_numbers...")

        result = await client.call_tool(
            "add_numbers",
            {
                "a": 10,
                "b": 20
            }
        )

        print("\n工具执行结果：")
        print(result.structured_content)

        # 3. 调用时间工具
        result = await client.call_tool(
            "get_current_time",
            {}
        )

        print("\n当前时间：")
        print(result)


if __name__ == "__main__":
    asyncio.run(main())`,

  narrow: String.raw`from mcp.types import TextContent

for block in result.content:
    if isinstance(block, TextContent):
        print(block.text)
    else:
        # ImageContent 用 .data，ResourceLink 用 .uri，都不是 .text
        print(f"[{type(block).__name__}]")`,

  registry: String.raw`from dataclasses import dataclass
from typing import Any, Callable


@dataclass
class ToolDefinition:
    name: str
    description: str
    input_schema: dict
    executor: Callable


class ToolRegistry:

    def __init__(self):
        self.tools = {}

    def register(self, tool: ToolDefinition):
        if tool.name in self.tools:
            raise ValueError(f"工具已存在：{tool.name}")

        self.tools[tool.name] = tool

    def get(self, name: str):
        return self.tools.get(name)

    def list_tools(self):
        return list(self.tools.values())

    async def execute(self, name: str, arguments: dict):

        tool = self.get(name)

        if tool is None:
            raise ValueError(f"找不到工具：{name}")

        return await tool.executor(arguments)`,

  adapter: String.raw`from mcp.types import TextContent

from mcp_integration.registry import ToolDefinition


def _extract_text(result):
    """把 CallToolResult.content 里的文本块抽出来。"""
    texts = []

    for item in result.content:
        if isinstance(item, TextContent):
            texts.append(item.text)
        else:
            texts.append(f"[{type(item).__name__}]")

    return texts


def register_mcp_tools(registry, client, tools, allowlist=None):

    registered = []

    for tool in tools:

        if allowlist and tool.name not in allowlist:
            continue

        # 为每个 MCP 工具创建执行函数
        async def executor(arguments, tool_name=tool.name):
            result = await client.call_tool(
                tool_name,
                arguments
            )

            # v2 起是 is_error，不再是 isError
            if result.is_error:
                detail = " | ".join(_extract_text(result))
                raise RuntimeError(
                    f"MCP 工具执行失败：{tool_name}"
                    + (f"（{detail}）" if detail else "")
                )

            return {
                "structured_content": result.structured_content,
                "content": _extract_text(result)
            }

        definition = ToolDefinition(
            name=tool.name,
            description=tool.description or "",
            # v2 起是 input_schema，不再是 inputSchema
            input_schema=tool.input_schema,
            executor=executor
        )

        registry.register(definition)
        registered.append(tool.name)

    return registered`,

  schema: String.raw`def _normalize_object(node):
    """递归处理 object 节点，满足 OpenAI strict 模式的要求。"""
    if not isinstance(node, dict):
        return node

    if node.get("type") == "object" or "properties" in node:
        properties = node.get("properties", {})

        node["additionalProperties"] = False

        # strict 要求 required 覆盖 properties 里的每一个键
        node["required"] = sorted(properties.keys())

        for key, value in properties.items():
            properties[key] = _normalize_object(value)

    if "items" in node:
        node["items"] = _normalize_object(node["items"])

    if "$defs" in node:
        for key, value in node["$defs"].items():
            node["$defs"][key] = _normalize_object(value)

    for key in ("anyOf", "oneOf", "allOf"):
        if key in node:
            node[key] = [_normalize_object(item) for item in node[key]]

    return node


def _make_nullable(node):
    """可选参数必须进 required，所以把类型放宽成「原类型 或 null」。"""
    if not isinstance(node, dict) or "type" not in node:
        return node

    if isinstance(node["type"], list):
        if "null" not in node["type"]:
            node["type"] = node["type"] + ["null"]
        return node

    if node["type"] == "null":
        return node

    original = dict(node)
    original.pop("default", None)

    return {"anyOf": [original, {"type": "null"}]}


def to_openai_schema(input_schema):
    schema = copy.deepcopy(input_schema or {})

    schema.pop("$schema", None)

    required = set(schema.get("required", []))
    properties = schema.get("properties", {})

    for key, value in properties.items():
        if key not in required:
            properties[key] = _make_nullable(value)

    return _normalize_object(schema)`,

  syncexec: String.raw`# tools/__init__.py（第二节写的，v5 一行未改）
class ToolExecutor:

    def execute(self, name, arguments):
        tool = self.registry.get_tool(name)

        if tool is None:
            return {"success": False, "error": f"工具不存在: {name}"}

        try:
            result = tool["function"](**arguments)   # ← 同步调用
            return {"success": True, "result": result}
        except Exception as e:
            return {"success": False, "error": str(e)}`,

  session: String.raw`class MCPSession:
    """同步代码可用的 MCP 会话。"""

    def __init__(self, url=MCP_SERVER_URL, read_timeout=MCP_READ_TIMEOUT):
        self.url = url
        self.read_timeout = read_timeout
        self._loop = None
        self._thread = None
        self._stack = None
        self._client = None
        self._ready = threading.Event()
        self._error = None

    def __enter__(self):
        self._loop = asyncio.new_event_loop()
        self._thread = threading.Thread(
            target=self._run_loop,
            name="mcp-session",
            daemon=True
        )
        self._thread.start()

        self._ready.wait()          # 等后台线程把连接建好

        if self._error:
            self.__exit__(None, None, None)
            raise self._error

        return self

    def _run_loop(self):
        asyncio.set_event_loop(self._loop)

        async def setup():
            self._stack = AsyncExitStack()
            self._client = await self._stack.enter_async_context(
                Client(self.url, read_timeout_seconds=self.read_timeout)
            )

        try:
            self._loop.run_until_complete(setup())
        except Exception as e:
            self._error = e
            self._ready.set()
            return

        self._ready.set()
        self._loop.run_forever()

    def _submit(self, coro):
        future = asyncio.run_coroutine_threadsafe(coro, self._loop)
        return future.result()      # 主线程阻塞等结果

    def list_tools(self):
        client = self._require_client()
        return self._submit(client.list_tools()).tools

    def call_tool(self, name, arguments):
        client = self._require_client()
        return self._submit(client.call_tool(name, arguments))`,

  bridge: String.raw`class MCPToolBridge:
    """把 MCPSession 暴露的工具注册进第二节的 tools.ToolRegistry。"""

    def __init__(self, session, registry, allowlist=None):
        self.session = session
        self.registry = registry
        self.allowlist = allowlist
        self.registered = []

    def register_all(self):
        for tool in self.session.list_tools():

            if self.allowlist and tool.name not in self.allowlist:
                continue

            if self.registry.get_tool(tool.name) is not None:
                raise ValueError(f"工具名冲突：{tool.name}")

            self.registry.register(
                name=tool.name,
                func=self._make_sync_executor(tool.name),
                description=tool.description or "",
                parameters=to_openai_schema(tool.input_schema)
            )

            self.registered.append(tool.name)

        return self.registered

    def _make_sync_executor(self, tool_name):
        """包成 tools.ToolExecutor 期望的同步函数（接收 **arguments）。"""

        def run(**arguments):
            result = self.session.call_tool(tool_name, arguments)

            if result.is_error:
                detail = " | ".join(
                    item.text
                    for item in result.content
                    if isinstance(item, TextContent)
                )
                raise RuntimeError(
                    f"MCP 工具执行失败：{tool_name}"
                    + (f"（{detail}）" if detail else "")
                )

            if result.structured_content is not None:
                return result.structured_content

            return "\n".join(
                item.text
                for item in result.content
                if isinstance(item, TextContent)
            )

        run.__name__ = tool_name
        return run`,

  allowlist: String.raw`# main.py 里的用法
bridge = MCPToolBridge(
    session=session,
    registry=registry,
    allowlist=MCP_TOOL_ALLOWLIST or None   # 空列表 → None → 不限制
)

names = bridge.register_all()

# adapter.py 里也有同一道过滤
for tool in tools:
    if allowlist and tool.name not in allowlist:
        continue        # 不在名单里 → 根本不注册，Planner 也看不到`,

  main: String.raw`def main():

    # 1. 初始化真实 LLM
    agent = OpenAIAgent()

    # 2. 初始化长期记忆
    memory_manager = MemoryManager()

    # 3. 初始化 RAG
    rag = RAGRetriever(memory_manager)

    # 4. 连接 MCP Server，把它的工具注册进同一个 registry
    session = None

    if MCP_ENABLED:
        try:
            session = MCPSession().__enter__()

            bridge = MCPToolBridge(
                session=session,
                registry=registry,
                allowlist=MCP_TOOL_ALLOWLIST or None
            )

            names = bridge.register_all()

            print("\n========== MCP 工具已接入 ==========")
            print("Server：", session.server_info())
            print("新注册工具：", names)

        except Exception as e:
            # MCP 挂了不该让整个 Agent 起不来：退回只用本地工具
            print("\n[警告] MCP 连接失败，仅使用本地工具：", e)
            session = None

    # 5. 创建 Harness（与第四节完全一致，Planner 不知道工具来源）
    harness = AgentHarness(
        agent=agent,
        registry=registry,
        memory_manager=memory_manager,
        max_steps=10,
        max_retries=2,
        max_replans=1
    )

    print("\n========== AI Agent V5.0 ==========")
    print("1. 执行智能任务")
    print("2. 添加知识文档")
    print("3. 查询长期记忆")
    print("4. 查看可用工具")
    print("5. 退出")

    while True:

        choice = input("\n请选择功能：").strip()

        if choice == "1":

            task = input("\n请输入任务：")

            state = harness.run(task)

            print("\n========== 执行报告 ==========")
            print("状态：", state.status)
            print("最终答案：", state.final_answer)

        elif choice == "4":

            print("\n========== 当前可用工具 ==========")

            for tool in registry.list_tools():
                print(f"- {tool['name']}：{tool['description']}")

        elif choice == "5":

            memory_manager.store.close()

            if session is not None:
                session.__exit__(None, None, None)   # 关掉后台线程里的会话

            print("Agent 已退出。")
            break`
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

/* ================= 03：Schema 生成器 ================= */
(function(){
  const CASES = [
    {
      label: 'add_numbers（原文）',
      code: '@mcp.tool()\ndef add_numbers(a: float, b: float) -> float:\n    """计算两个数字之和。"""\n    return a + b',
      json: {
        name: 'add_numbers',
        description: '计算两个数字之和。',
        inputSchema: {
          type: 'object',
          properties: { a: { type: 'number' }, b: { type: 'number' } },
          required: ['a', 'b']
        },
        outputSchema: {
          properties: { result: { type: 'number' } },
          required: ['result'],
          type: 'object'
        }
      },
      note: '<b>两个参数都进 required</b>，因为都没有默认值。<b>没有 title 键</b>——SDK 会把 Pydantic 生成的 title 去掉，因为它们只是重复类名和字段名。<b>outputSchema 是自动的</b>：你声明了 <code class="inline">-&gt; float</code>，SDK 就知道返回值长什么样。'
    },
    {
      label: 'get_current_time（无参数）',
      code: '@mcp.tool()\ndef get_current_time() -> str:\n    """获取当前系统时间。"""\n    return datetime.now().astimezone().isoformat()',
      json: {
        name: 'get_current_time',
        description: '获取当前系统时间。',
        inputSchema: {
          type: 'object',
          properties: {},
          required: []
        },
        outputSchema: {
          properties: { result: { type: 'string' } },
          required: ['result'],
          type: 'object'
        }
      },
      note: '<b>没有参数就是空 properties + 空 required。</b>调用时传 <code class="inline">{}</code> 即可。这种「零参数工具」在第二节手写 schema 时容易漏掉 <code class="inline">properties: {}</code>，这里 SDK 直接给你生成好。'
    },
    {
      label: '加默认值 → 变可选',
      code: '@mcp.tool()\ndef search_books(query: str, limit: int = 10) -> str:\n    """Search the catalog."""\n    return f"Found 3 books matching {query!r}."',
      json: {
        name: 'search_books',
        description: 'Search the catalog.',
        inputSchema: {
          type: 'object',
          properties: {
            query: { type: 'string' },
            limit: { default: 10, type: 'integer' }
          },
          required: ['query']
        },
        outputSchema: {
          properties: { result: { type: 'string' } },
          required: ['result'],
          type: 'object'
        }
      },
      note: '<b>给参数加默认值，它就退出 required 并多一个 default 键。</b>客户端不传 <code class="inline">limit</code> 时拿到 10，跟 Python 行为完全一致。<b>但注意：</b>这个 <code class="inline">default</code> 键在第 08 节会变成麻烦——OpenAI strict 模式不接受它。'
    },
    {
      label: 'Field 加描述与约束',
      code: 'from typing import Annotated\nfrom pydantic import Field\n\n@mcp.tool()\ndef search_books(\n    query: Annotated[str, Field(description="Title or author.")],\n    limit: Annotated[int, Field(ge=1, le=50)] = 10,\n) -> str:\n    """Search the catalog."""',
      json: {
        name: 'search_books',
        description: 'Search the catalog.',
        inputSchema: {
          type: 'object',
          properties: {
            query: { description: 'Title or author.', type: 'string' },
            limit: {
              default: 10,
              description: 'Maximum number of results.',
              maximum: 50,
              minimum: 1,
              type: 'integer'
            }
          },
          required: ['query']
        },
        outputSchema: {
          properties: { result: { type: 'string' } },
          required: ['result'],
          type: 'object'
        }
      },
      note: '<b>用 <code class="inline">Annotated[..., Field(...)]</code> 给每个参数加描述和约束。</b><code class="inline">ge=1, le=50</code> 落到 schema 里就是 <code class="inline">minimum</code> / <code class="inline">maximum</code>。<b>约束不是装饰</b>：传 <code class="inline">limit=999</code> 会在你的函数执行前就被拒，错误文本模型能读懂并自己纠正——写一次 <code class="inline">le=50</code>，白得一个会自我纠错的 Agent。'
    },
    {
      label: 'Literal 加枚举',
      code: 'from typing import Literal\n\n@mcp.tool()\ndef search_books(\n    query: str,\n    genre: Literal["fiction", "non-fiction", "poetry"] | None = None,\n) -> str:\n    """Search the catalog."""',
      json: {
        name: 'search_books',
        description: 'Search the catalog.',
        inputSchema: {
          type: 'object',
          properties: {
            query: { type: 'string' },
            genre: {
              anyOf: [
                { enum: ['fiction', 'non-fiction', 'poetry'], type: 'string' },
                { type: 'null' }
              ],
              default: null
            }
          },
          required: ['query']
        },
        outputSchema: {
          properties: { result: { type: 'string' } },
          required: ['result'],
          type: 'object'
        }
      },
      note: '<b><code class="inline">Literal[...]</code> 变成 enum</b>，模型只能在那三个值里挑。<code class="inline">| None</code> 让它变成 <code class="inline">anyOf</code> 里的 null 分支。<b>这比在 docstring 里写「只能是 fiction / non-fiction / poetry」可靠得多</b>——后者模型可能不听，前者是 schema 硬约束。'
    },
    {
      label: 'Pydantic 模型当参数',
      code: 'from pydantic import BaseModel, Field\n\nclass Book(BaseModel):\n    title: str\n    author: str\n    year: int = Field(ge=1450)\n\n@mcp.tool()\ndef add_book(book: Book) -> str:\n    """Add a book to the catalog."""',
      json: {
        name: 'add_book',
        description: 'Add a book to the catalog.',
        inputSchema: {
          type: 'object',
          $defs: {
            Book: {
              properties: {
                title: { type: 'string' },
                author: { type: 'string' },
                year: { description: 'Year of first publication.', minimum: 1450, type: 'integer' }
              },
              required: ['title', 'author', 'year'],
              title: 'Book',
              type: 'object'
            }
          },
          properties: { book: { $ref: '#/$defs/Book' } },
          required: ['book']
        },
        outputSchema: {
          properties: { result: { type: 'string' } },
          required: ['result'],
          type: 'object'
        }
      },
      note: '<b>参数多就包成 Pydantic 模型。</b>模型嵌套成 <code class="inline">$defs</code> + <code class="inline">$ref</code>，模型填好 JSON 对象，你的函数收到的是<b>已经校验过的真实 Book 实例</b>，直接用 <code class="inline">.title</code> / <code class="inline">.author</code>。<b>注意这里 <code class="inline">title: "Book"</code> 保留下来了</b>——你用 <code class="inline">Field(title=...)</code> 自己设的 title 不会被去掉。'
    }
  ];

  const btns = document.getElementById('scBtns');
  const codeEl = document.getElementById('scCode');
  const jsonEl = document.getElementById('scJson');
  const noteEl = document.getElementById('scNote');
  let cur = 0;

  function render(){
    const c = CASES[cur];
    codeEl.innerHTML = hl(c.code);
    jsonEl.textContent = JSON.stringify(c.json, null, 2);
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

/* ================= 04：传输方式选择器 ================= */
(function(){
  const MODES = [
    {
      label: 'stdio（默认）',
      cmd: '# 方式一：让 mcp dev 帮你起（Inspector 用）\nmcp dev mcp_servers/utility_server.py\n\n# 方式二：直接跑（会卡住，等 host 说话）\npython mcp_servers/utility_server.py',
      note: '<b>host 把你的文件当子进程启动</b>，通过它的 stdin / stdout 通信。<b>没有端口</b>，所以不需要配 URL。直接 <code class="inline">python xxx.py</code> 会看到「什么都不打印也不返回」——它在等 host 先开口。',
      diagram: [
        ['host（你的 Agent）', '宿主进程'],
        ['↓ 启动子进程 + stdin/stdout 管道', '无网络'],
        ['utility_server.py', '子进程']
      ],
      kv: {
        '谁启动 server': 'host（自动）',
        '需要端口': '否',
        'server 生命周期': '随 host 连接建立/断开',
        '客户端怎么连': 'Client(StdioServerParameters(...))',
        '典型场景': '本地工具、Claude Desktop 这类 host'
      }
    },
    {
      label: 'streamable-http',
      cmd: '# 命令行\nmcp run mcp_servers/utility_server.py --transport streamable-http\n\n# 或在代码里\nmcp.run(transport="streamable-http", port=8000)\n\n# 默认监听\n# http://127.0.0.1:8000/mcp',
      note: '<b>真的起一个 HTTP 服务监听端口。</b>客户端用 URL 连：<code class="inline">Client("http://localhost:8000/mcp")</code>。<b>原文第五节选的就是这个</b>，因为服务端和客户端能各自独立运行、方便调试。',
      diagram: [
        ['host（你的 Agent）', '宿主进程'],
        ['↓ HTTP POST /mcp（JSON-RPC）', '走网络'],
        ['utility_server.py', '独立进程 · 监听 8000']
      ],
      kv: {
        '谁启动 server': '你自己（另一个终端）',
        '需要端口': '是，默认 127.0.0.1:8000，路径 /mcp',
        'server 生命周期': '独立，host 挂了它还在',
        '客户端怎么连': 'Client("http://localhost:8000/mcp")',
        '典型场景': '任何要部署的、需要多客户端的'
      }
    },
    {
      label: 'sse（别用）',
      cmd: '# 仍能用，但不要在新项目里用\nmcp.run(transport="sse")\n\n# 它有自己的 sse_path= 和 message_path= 选项',
      note: '<b>SSE 已被 2025-03-26 协议修订取代。</b>官方文档原话：「still works... but it exists for clients that haven\'t moved. Don\'t build anything new on it.」留着只是为了兼容老客户端。',
      diagram: [
        ['host（你的 Agent）', '宿主进程'],
        ['↓ Server-Sent Events（单向流）', '已被取代'],
        ['utility_server.py', '独立进程']
      ],
      kv: {
        '谁启动 server': '你自己',
        '需要端口': '是',
        'server 生命周期': '独立',
        '客户端怎么连': '老式 SSE 端点',
        '典型场景': '❌ 只为兼容老客户端，新项目不要用'
      }
    }
  ];

  const btns = document.getElementById('trBtns');
  const cmdEl = document.getElementById('trCmd');
  const noteEl = document.getElementById('trNote');
  const diaEl = document.getElementById('trDiagram');
  const kvEl = document.getElementById('trKv');
  let cur = 0;

  function render(){
    const m = MODES[cur];
    cmdEl.innerHTML = hl(m.cmd);
    noteEl.innerHTML = m.note;
    diaEl.innerHTML = m.diagram.map(function(row, i){
      const isArrow = row[0].indexOf('↓') === 0;
      const cls = isArrow ? 'msg new' : 'msg';
      return '<div class="' + cls + '"><span class="role">' + (isArrow ? '链路' : (i === 0 ? 'host' : 'server')) +
        '</span><span class="txt">' + esc(row[0]) + '<br><span class="mini">' + esc(row[1]) + '</span></span></div>';
    }).join('');
    kvEl.innerHTML = Object.keys(m.kv).map(function(k){
      return '<span class="k">' + esc(k) + '</span><span>' + esc(m.kv[k]) + '</span>';
    }).join('');
    btns.querySelectorAll('.btn').forEach(function(b, i){
      b.classList.toggle('on', i === cur);
    });
  }

  MODES.forEach(function(m, i){
    const b = document.createElement('button');
    b.className = 'btn';
    b.textContent = m.label;
    b.onclick = function(){ cur = i; render(); };
    btns.appendChild(b);
  });
  render();
})();

/* ================= 07：闭包延迟绑定 ================= */
(function(){
  const VERSIONS = [
    {
      label: '❌ 写错：直接捕获 tool',
      code: 'for tool in tools:\n\n    async def executor(arguments):\n        result = await client.call_tool(\n            tool.name,        # ← 捕获的是变量 tool\n            arguments\n        )\n        ...\n\n    registry.register(ToolDefinition(\n        name=tool.name,\n        executor=executor\n    ))',
      buggy: true,
      note: '<b>bug 在哪：</b><code class="inline">executor</code> 捕获的是<b>变量</b> <code class="inline">tool</code>，不是它的值。循环结束后 <code class="inline">tool</code> 停在最后一个元素上，所以<b>三个 executor 都会去调 <code class="inline">search_knowledge</code></b>。而且因为 <code class="inline">ToolDefinition.name</code> 是注册时求值的，工具<b>名字是对的、执行是错的</b>——最难查的那种。'
    },
    {
      label: '✅ 写对：默认值固定',
      code: 'for tool in tools:\n\n    async def executor(arguments, tool_name=tool.name):\n        result = await client.call_tool(\n            tool_name,        # ← 绑死当前这轮的名字\n            arguments\n        )\n        ...\n\n    registry.register(ToolDefinition(\n        name=tool.name,\n        executor=executor\n    ))',
      buggy: false,
      note: '<b>修法就一行：</b><code class="inline">tool_name=tool.name</code>。默认值在<b>定义函数那一刻</b>求值，之后不再变，所以每个 executor 记住的是自己那轮的工具名。原文注释里专门强调了「这是有意这样写的」。'
    }
  ];

  const TOOLS = [
    { name: 'add_numbers', real: '30' },
    { name: 'get_current_time', real: '2026-12-30T15:27:28+08:00' },
    { name: 'search_knowledge', real: 'MCP: MCP 是一种用于连接…' }
  ];

  const btns = document.getElementById('clBtns');
  const codeEl = document.getElementById('clCode');
  const callBtns = document.getElementById('clCallBtns');
  const resultEl = document.getElementById('clResult');
  const noteEl = document.getElementById('clNote');
  let cur = 0;
  let picked = 0;

  function render(){
    const v = VERSIONS[cur];
    codeEl.innerHTML = hl(v.code);
    noteEl.innerHTML = v.note;
    noteEl.className = 'note ' + (v.buggy ? 'err' : 'ok');

    callBtns.innerHTML = '';
    TOOLS.forEach(function(t, i){
      const b = document.createElement('button');
      b.className = 'btn' + (i === picked ? ' on' : '');
      b.textContent = t.name;
      b.onclick = function(){ picked = i; render(); };
      callBtns.appendChild(b);
    });

    const want = TOOLS[picked];
    const actualName = v.buggy ? TOOLS[TOOLS.length - 1].name : want.name;
    const actualVal = v.buggy ? TOOLS[TOOLS.length - 1].real : want.real;
    const wrong = v.buggy && picked !== TOOLS.length - 1;

    resultEl.innerHTML =
      '<div class="frow' + (wrong ? '' : ' chg') + '"><div class="fname">调用 registry.get("' + esc(want.name) + '").executor(...)</div>' +
      '<div class="fval">期望调用：' + esc(want.name) + '<br>实际调用：<b>' + esc(actualName) + '</b>' +
      (wrong ? ' <span class="tag">❌ 串了</span>' : ' <span class="tag">✓</span>') +
      '<br>返回：' + esc(actualVal) + '</div></div>';
  }

  VERSIONS.forEach(function(v, i){
    const b = document.createElement('button');
    b.className = 'btn';
    b.textContent = v.label;
    b.onclick = function(){ cur = i; render(); };
    btns.appendChild(b);
  });
  render();
})();

/* ================= 08：Schema 转换器 ================= */
(function(){
  const CASES = [
    {
      label: 'add_numbers（原文）',
      before: {
        type: 'object',
        properties: { a: { type: 'number' }, b: { type: 'number' } },
        required: ['a', 'b']
      },
      after: {
        type: 'object',
        properties: { a: { type: 'number' }, b: { type: 'number' } },
        required: ['a', 'b'],
        additionalProperties: false
      },
      diff: [
        { ok: true, t: '补上 additionalProperties: false', d: 'MCP 生成的 schema 里根本没这个键，strict 模式要求必须是 false。' },
        { ok: true, t: 'required 已经覆盖全部属性，不用动', d: '两个参数都必填，恰好满足。' },
        { ok: true, t: '没有 default，不用做 nullable 处理', d: '没有可选参数。' }
      ]
    },
    {
      label: '带默认值的可选参数',
      before: {
        type: 'object',
        properties: {
          query: { type: 'string' },
          limit: { default: 10, type: 'integer' }
        },
        required: ['query']
      },
      after: {
        type: 'object',
        properties: {
          query: { type: 'string' },
          limit: { anyOf: [{ type: 'integer' }, { type: 'null' }] }
        },
        required: ['limit', 'query'],
        additionalProperties: false
      },
      diff: [
        { ok: true, t: 'limit 被塞进 required', d: 'strict 要求 required 覆盖 properties 的每一个键。可选参数也必须列进去。' },
        { ok: true, t: 'limit 的类型放宽成 anyOf [integer, null]', d: '进了 required 又确实可以不传，所以让模型能合法传 null。' },
        { ok: true, t: '删掉 default: 10', d: 'strict 模式不接受 default 关键字。默认值语义由 nullable + 模型自己填来替代。' },
        { ok: true, t: 'required 排序成字母序', d: 'sorted() 的结果，纯粹为了输出稳定、便于 diff。' }
      ]
    },
    {
      label: '嵌套对象（$defs）',
      before: {
        type: 'object',
        $defs: {
          Book: {
            properties: {
              title: { type: 'string' },
              year: { minimum: 1450, type: 'integer' }
            },
            required: ['title'],
            title: 'Book',
            type: 'object'
          }
        },
        properties: { book: { $ref: '#/$defs/Book' } },
        required: ['book']
      },
      after: {
        type: 'object',
        $defs: {
          Book: {
            properties: {
              title: { type: 'string' },
              year: { anyOf: [{ minimum: 1450, type: 'integer' }, { type: 'null' }] }
            },
            required: ['title', 'year'],
            title: 'Book',
            type: 'object',
            additionalProperties: false
          }
        },
        properties: { book: { $ref: '#/$defs/Book' } },
        required: ['book'],
        additionalProperties: false
      },
      diff: [
        { ok: true, t: '递归进 $defs 里也做了一遍', d: '_normalize_object() 会递归处理 $defs / items / anyOf，嵌套对象同样要满足 strict。' },
        { ok: true, t: 'year 变 nullable 并进 required', d: '嵌套对象里的可选参数同样适用这套规则。' },
        { ok: true, t: 'title: "Book" 保留', d: '这是你自己用 Field(title=...) 设的，SDK 只去掉 Pydantic 自动生成的 title。' },
        { ok: true, t: 'minimum: 1450 约束保留', d: '约束不参与规范化，照原样传给 OpenAI。' }
      ]
    },
    {
      label: 'anyOf 已经含 null',
      before: {
        type: 'object',
        properties: {
          query: { type: 'string' },
          genre: {
            anyOf: [
              { enum: ['fiction', 'poetry'], type: 'string' },
              { type: 'null' }
            ],
            default: null
          }
        },
        required: ['query']
      },
      after: {
        type: 'object',
        properties: {
          query: { type: 'string' },
          genre: {
            anyOf: [
              { enum: ['fiction', 'poetry'], type: 'string' },
              { type: 'null' }
            ]
          }
        },
        required: ['genre', 'query'],
        additionalProperties: false
      },
      diff: [
        { ok: true, t: '没有再套一层 anyOf', d: '_make_nullable() 先检查 type 是不是 list、是不是已经是 null——已经含 null 分支就不再包装，避免 anyOf 里套 anyOf。' },
        { ok: true, t: '只删了 default: null', d: '其余原样保留。' },
        { ok: true, t: 'genre 进 required', d: '可选但必须列，模型不关心就传 null。' }
      ]
    }
  ];

  const btns = document.getElementById('cvBtns');
  const beforeEl = document.getElementById('cvBefore');
  const afterEl = document.getElementById('cvAfter');
  const diffEl = document.getElementById('cvDiff');
  let cur = 0;

  function render(){
    const c = CASES[cur];
    beforeEl.textContent = JSON.stringify(c.before, null, 2);
    afterEl.textContent = JSON.stringify(c.after, null, 2);
    diffEl.innerHTML = c.diff.map(function(d){
      return '<div class="chk ok"><div class="t">' + esc(d.t) + '</div><div class="mini" style="margin-top:3px">' + esc(d.d) + '</div></div>';
    }).join('');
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

/* ================= 10：完整链路 ================= */
(function(){
  const LAYERS = [
    { name: '用户', sub: '输入任务' },
    { name: 'Harness', sub: 'run(task)' },
    { name: 'Planner', sub: '制定计划' },
    { name: 'Executor', sub: '执行工具' },
    { name: 'tools.ToolRegistry', sub: '统一注册中心' },
    { name: 'MCPSession', sub: '后台线程 · async' },
    { name: 'MCP Server', sub: 'utility_server.py' }
  ];

  const FRAMES = [
    {
      layer: 0,
      note: '用户输入：<b>「现在几点，顺便算一下 100+200」</b>。这句话会进 <code class="inline">AgentState.messages</code>，成为对话历史的第一条。',
      data: 'task = "现在几点，顺便算一下 100+200"\nstate.status = "planning"',
      who: '<b>用户 → Harness。</b>此刻 Agent 还不知道有哪些工具可用。'
    },
    {
      layer: 1,
      note: 'Harness 先做第四节的功课：<b>检索长期记忆</b>。<code class="inline">memory_manager.build_context(task)</code> 把相关历史经验拼成一段文本，准备喂给 Planner。',
      data: 'memory_context = "没有检索到相关历史记忆。"\nstate.status = "planning"',
      who: '<b>Harness 自己在干活。</b>注意：Harness 不需要知道工具来自 MCP。'
    },
    {
      layer: 2,
      note: 'Planner 拿到 <code class="inline">registry.list_tools()</code>——<b>本地 2 个 + MCP 3 个，共 5 个工具的 schema</b>。它据此拆出两个步骤。',
      data: '可用工具：calculator, search,\n          add_numbers, get_current_time,\n          search_knowledge\n\nplan = [\n  {id:1, tool:"get_current_time", deps:[]},\n  {id:2, tool:"add_numbers",\n   arguments:{a:100,b:200}, deps:[]}\n]',
      who: '<b>LLM 只负责「提出请求」。</b>它输出的是结构化计划，不碰执行权。'
    },
    {
      layer: 3,
      note: 'Executor 按依赖找出可执行任务。两个任务都没有依赖，<b>本版本按顺序执行</b>（第四节明确说了不并行调工具）。先跑任务 1。',
      data: 'get_ready_steps() → [任务1, 任务2]\n执行：任务 1 get_current_time\nstep.attempts = 1',
      who: '<b>Executor → ToolExecutor。</b>它调的是 <code class="inline">tool["function"](**arguments)</code>，一个同步调用。'
    },
    {
      layer: 4,
      note: '<b>关键转折点。</b>registry 里 <code class="inline">get_current_time</code> 的 <code class="inline">function</code> 不是本地 Python 函数，而是 <code class="inline">bridge.py</code> 包的同步壳子。<b>Planner 和 Executor 到这里都以为自己在调普通函数。</b>',
      data: 'registry.get_tool("get_current_time")\n  → {\n      "function": <bridge 包的 run>,\n      "description": "获取当前系统时间。",\n      "parameters": {strict schema}\n    }',
      who: '<b>统一注册中心在这里兑现价值。</b>工具来源对上层完全透明。'
    },
    {
      layer: 5,
      note: '<code class="inline">MCPSession.call_tool()</code> 用 <code class="inline">run_coroutine_threadsafe</code> 把协程投递到<b>后台线程的事件循环</b>，主线程阻塞等结果。Client 是长连接，不用重连。',
      data: '主线程：run_coroutine_threadsafe(coro, loop)\n            ↓ 投递\n后台线程：await client.call_tool(\n  "get_current_time", {})\n            ↓ HTTP POST /mcp\n主线程：future.result()  ← 阻塞等待',
      who: '<b>同步世界与异步世界的桥。</b>这是仓库补的、原文没写的一层。'
    },
    {
      layer: 6,
      note: 'MCP Server 的 <code class="inline">@mcp.tool()</code> 函数真正执行，SDK 按 <code class="inline">output_schema</code> 打包结果返回。',
      data: 'Server 执行：\n  datetime.now().astimezone().isoformat()\n\n返回 CallToolResult：\n  is_error = False\n  content = [TextContent(text="2026-12-30T15:27:28+08:00")]\n  structured_content = {"result": "2026-12-30T15:27:28+08:00"}',
      who: '<b>MCP Server 执行。</b>它从不直接跟模型说话，只回答 client。'
    },
    {
      layer: 3,
      note: '结果原路返回：<code class="inline">structured_content</code> → <code class="inline">{"success": True, "result": ...}</code>。任务 1 标记 completed，Executor 接着跑任务 2（同样的链路走一遍）。',
      data: '任务 1 → completed\n  result: {"success": true, "result": "2026-12-30T15:27:28+08:00"}\n\n任务 2 → completed\n  result: {"success": true, "result": {"result": 300}}',
      who: '<b>Executor 收结果。</b>第四节的 Reflection 在这一步之后判断 continue / retry / replan / finish。'
    },
    {
      layer: 2,
      note: '两个任务都成功，Harness 让 LLM 基于<b>真实执行结果</b>生成最终答案，然后 Memory Writer 把这次经验写回长期记忆（第四节）。',
      data: 'state.status = "completed"\nfinal_answer = "现在是 2026-12-30 15:27，100+200 = 300。"\n\n长期记忆更新：\n  已保存：用户会问时间与算术的组合问题',
      who: '<b>LLM 整理答案，Harness 收尾。</b>整条链路里模型只做两件事：提计划、写答案。'
    }
  ];

  const chainEl = document.getElementById('flChain');
  const noteEl = document.getElementById('flNote');
  const dataEl = document.getElementById('flData');
  const whoEl = document.getElementById('flWho');
  const posEl = document.getElementById('flPos');
  let idx = 0;
  let timer = null;

  function render(){
    const f = FRAMES[idx];
    chainEl.innerHTML = LAYERS.map(function(l, i){
      const on = i === f.layer;
      return '<div class="msg' + (on ? ' new' : '') + '"><span class="role">' + (i + 1) + '</span>' +
        '<span class="txt"><b>' + esc(l.name) + '</b><br><span class="mini">' + esc(l.sub) + '</span></span></div>';
    }).join('');
    noteEl.innerHTML = f.note;
    dataEl.textContent = f.data;
    whoEl.innerHTML = f.who;
    posEl.textContent = '第 ' + (idx + 1) + ' / ' + FRAMES.length + ' 步';
  }

  function stop(){ if (timer){ clearInterval(timer); timer = null; } }
  function go(n){ idx = Math.max(0, Math.min(FRAMES.length - 1, n)); render(); }

  document.getElementById('flNext').onclick = function(){ stop(); go(idx + 1); };
  document.getElementById('flPrev').onclick = function(){ stop(); go(idx - 1); };
  document.getElementById('flReset').onclick = function(){ stop(); go(0); };
  document.getElementById('flPlay').onclick = function(){
    if (timer){ stop(); return; }
    if (idx >= FRAMES.length - 1) idx = 0;
    render();
    timer = setInterval(function(){
      if (idx >= FRAMES.length - 1){ stop(); return; }
      idx += 1;
      render();
    }, 1600);
  };

  render();
})();

/* ================= 自测 ================= */
(function(){
  const QS = [
    {
      q: '1. 第五节相对第四节最本质的变化是什么？',
      opts: ['把工具数量从 2 个加到 5 个', '让 Agent 能通过 MCP 协议连接外部工具和服务，且 Harness / Planner / Reflection 一行都不用改', '把同步代码改成异步', '换了一个更强的大模型'],
      ans: 1,
      exp: '重点不是「工具变多」，而是「工具来源可插拔」。MCP 工具被 bridge.py 包成同步函数注册进同一个 tools.ToolRegistry，Planner 只看到「工具名 + JSON Schema」。仓库里 v5 的 harness.py 与 v4 逐字节相同。'
    },
    {
      q: '2. 原文代码里的 tool.inputSchema 和 result.isError 有什么问题？',
      opts: ['没问题，MCP 一直这么写', '它们是 SDK v1 的 camelCase 字段，v2 已全面改成 input_schema / is_error，直接用会 AttributeError', '它们是 v2 才有的新字段', '只是拼写风格不同，Python 会自动转换'],
      ans: 1,
      exp: 'MCP Python SDK v2 把协议字段从 camelCase 改成 snake_case（线格式仍是 inputSchema，但 Python 模型暴露 input_schema）。原文的 from mcp.server import MCPServer 是 v2 写法，字段却是 v1 的——混用了。'
    },
    {
      q: '3. 为什么 adapter.py 里要写成 async def executor(arguments, tool_name=tool.name)？',
      opts: ['为了代码更规范', '因为 Python 闭包延迟绑定：不加默认值的话，三个 executor 捕获的都是循环结束后的最后一个 tool', '为了让函数能接收更多参数', '因为 MCP 要求这样写'],
      ans: 1,
      exp: 'executor 捕获的是变量 tool 而非它的值，循环结束后 tool 停在最后一个元素上，于是所有工具都会调 search_knowledge。而 ToolDefinition.name 是注册时求值的，所以「名字对、执行错」——最难查的那种 bug。默认值在定义函数那一刻求值，之后不再变。'
    },
    {
      q: '4. 为什么不能直接用 asyncio.run() 每次调 MCP 工具？',
      opts: ['asyncio.run 已被废弃', '它每次都新建并关闭一个事件循环，而 Client 在上下文结束后不能复用——等于每调一次工具就重连一次', '它不支持 HTTP', '它不能返回值'],
      ans: 1,
      exp: '官方文档明确说「一个 Client 在上下文结束后不能再次使用」。仓库的 MCPSession 起一个后台线程跑专属事件循环，Client 长连接，主线程用 run_coroutine_threadsafe 投递协程并等结果——对外仍是同步方法。'
    },
    {
      q: '5. 工具里「没找到结果」时，该 return 一句话还是 raise ToolError？',
      opts: ['return 一句话更友好', '看用途：return 会被当成成功（is_error=False），模型以为那就是答案；要让模型知道「这是失败，可以换词再试」就 raise ToolError', '必须 raise MCPError', '两者没区别'],
      ans: 1,
      exp: '官方文档原话：「Never return an error message from a tool.」返回字符串时 is_error=False，模型和所有客户端 UI 都以为工具成功了。要报错就 raise——标志位才是信号。ToolError 让模型读到消息并自我纠正；MCPError 则让整个请求失败，模型什么都看不到。'
    },
    {
      q: '6. to_openai_schema() 为什么要把可选参数改成 nullable？',
      opts: ['为了节省 token', '因为 strict 模式要求 required 覆盖 properties 的每一个键，而可选参数又确实可以不传——放宽成 anyOf [原类型, null] 才能两全', '因为 OpenAI 不支持整数类型', '为了兼容 v1'],
      ans: 1,
      exp: 'MCP 生成的 schema 里可选参数不进 required 且带 default；但 OpenAI strict 要求 required 全覆盖、且不接受 default 关键字。解法是把可选参数塞进 required，同时把类型放宽成 nullable，让模型能合法传 null。'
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
