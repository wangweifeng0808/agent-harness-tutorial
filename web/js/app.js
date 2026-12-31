(function () {
  'use strict';

  const STORAGE_KEY = 'agent_harness_tutorial_state_v1';
  const REF_ARTICLE_URL = 'https://mp.weixin.qq.com/s/R_BapRaXR3DivpmSxbbPSg';

  const SERIES = [
    {
      id: 'part1',
      num: '01',
      ver: 'v1',
      short: 'Harness 基础',
      shortTop: 'Harness',
      title: 'AI Agent（一）：Harness 基础实现',
      subtitle: '不用 LangChain / LangGraph，用原生 Python 从零写一个最小可运行的 Agent 执行框架：注册工具、调用工具、保存状态、循环推进任务。',
      date: '2026-12-07',
      articleUrl: REF_ARTICLE_URL,
      codeDir: 'examples/01-harness-basics/',
      quizTotal: 5,
      painFromPrev: '起点定位：很多人把 Agent 等同于「调一次大模型」，但真正让 Agent 动起来的是外层的执行框架（Harness）。本节先用 mock_agent 代替真实 LLM，把 Tool Registry、Tool Executor、State Manager 和 Execution Loop 四块骨架搭通。',
      diff: {
        added: ['ToolRegistry / ToolExecutor 工具注册与调用', 'AgentState 运行状态与历史记录', 'AgentHarness 主循环与 max_steps 兜底', 'calculator / search 两个示例工具'],
        upgraded: ['从零起步：建立整个系列贯穿六节的四模块核心骨架'],
        kept: ['纯原生 Python，零外部依赖，无需 API Key 即可本地跑通']
      },
      nextTeaser: '骨架已经能跑通，但决策函数还是写死的 if/else（mock_agent）。下一节把它换成真正的大模型，让 LLM 自己看懂工具 Schema、自主决定何时调工具。',
      matrix: {
        decision: '硬编码 mock_agent（规则匹配）',
        tools: '本地 Python 函数（无 Schema）',
        memory: '仅单次运行内存 state',
        execution: 'while 单步循环',
        guard: 'max_steps 上限'
      }
    },
    {
      id: 'part2',
      num: '02',
      ver: 'v2',
      short: '接入真实 LLM',
      shortTop: 'LLM',
      title: 'AI Agent（二）：接入真实 LLM',
      subtitle: '把第一节的 mock_agent 换成真正的大模型：让 LLM 自己决定何时调工具、调哪个工具、传什么参数，Harness 继续负责执行与记账。',
      date: '2026-12-09',
      articleUrl: REF_ARTICLE_URL,
      codeDir: 'examples/02-llm-integration/',
      quizTotal: 6,
      painFromPrev: '承接第一节：v1 的 mock_agent 只能按固定脚本走，换个问法就罢工。要让模型真正做决策，必须解决两个问题——怎么用 JSON Schema 让工具「会说话」，以及怎么把工具执行结果（function_call_output）正确回灌给模型。',
      diff: {
        added: ['llm/openai_agent.py（Responses API + Function Calling）', 'config.py + .env.example 密钥配置管理', '工具 JSON Schema（strict 严格模式）'],
        upgraded: ['AgentState 改用 dataclass，messages 完整回灌模型输出与工具结果', 'ToolExecutor 未知工具不再抛异常，统一返回结构化错误', 'Harness 循环改为 for step in range(max_steps)，超限记为 stopped'],
        kept: ['Registry / Executor / State / Harness 四模块职责边界不变', 'calculator / search 工具核心逻辑不变']
      },
      nextTeaser: 'Agent 现在会自主选工具了，但面对复杂多步任务时，它依然「走一步看一步」——没有全局计划，工具失败也没有重试或重规划的退路。下一节引入 Planning + Reflection。',
      matrix: {
        decision: 'OpenAI Responses API（每步 Function Calling）',
        tools: '本地函数 + OpenAI strict JSON Schema',
        memory: '单次会话 messages 上下文回灌',
        execution: 'for step 逐轮思考-调用循环',
        guard: 'max_steps + 结构化工具错误'
      }
    },
    {
      id: 'part3',
      num: '03',
      ver: 'v3',
      short: 'Planning + Reflection',
      shortTop: 'Planning',
      title: 'AI Agent（三）：Planning + Reflection',
      subtitle: '从「走一步看一步」升级为「先规划、再按依赖执行、边跑边反思纠错」：拆出 Planner / Executor / Reflector 三大组件，形成完整闭环。',
      date: '2026-12-21',
      articleUrl: REF_ARTICLE_URL,
      codeDir: 'examples/03-planning-reflection/',
      quizTotal: 6,
      painFromPrev: '承接第二节：v2 的 Agent 每次只决定下一步调什么工具，遇到「先搜资料、再对比、再计算、最后汇总」这类带依赖的多步任务容易乱序或陷入死循环。本节把思考拆成「规划 → 执行 → 观察 → 反思」四段闭环。',
      diff: {
        added: ['planning/planner.py（生成带 dependencies 的计划 + 失败反馈重规划）', 'execution/executor.py（按依赖关系调度可执行步骤）', 'reflection/reflector.py（continue / retry / replan / finish 四决策）', 'jsonschema 计划合法性校验'],
        upgraded: ['AgentState 新增 PlanStep、plan 与 reflection_history', 'Harness 兜底从 1 个上限扩展为 3 个（max_steps / max_retries / max_replans）', 'OpenAIAgent 改为统一客户端，供 Planner / Reflector / 总结共用'],
        kept: ['tools/ 工具注册表与 strict Schema 机制完全沿用', 'config.py 环境变量体系沿用']
      },
      nextTeaser: 'Agent 会规划也会纠错，但每次重新启动程序都会「失忆」——昨天聊过的项目背景、私有知识文档全都不记得。下一节给它装上长期记忆与 RAG 知识库。',
      matrix: {
        decision: 'Planner 出计划 + Reflector 四态决策',
        tools: '本地工具 + 计划参数 jsonschema 校验',
        memory: '单次任务 plan / reflection_history',
        execution: 'DAG 依赖调度 + 重试/重规划闭环',
        guard: 'max_steps / max_retries / max_replans'
      }
    },
    {
      id: 'part4',
      num: '04',
      ver: 'v4',
      short: 'Memory + RAG',
      shortTop: 'Memory',
      title: 'AI Agent（四）：Memory + RAG 长期记忆系统',
      subtitle: '用 SQLite + FAISS 搭建跨会话长期记忆与本地文档 RAG 检索：任务开始前自动回忆，任务成功后自动沉淀，不再每次重头自我介绍。',
      date: '2026-12-23',
      articleUrl: REF_ARTICLE_URL,
      codeDir: 'examples/04-memory-rag/',
      quizTotal: 6,
      painFromPrev: '承接第三节：v3 已经具备规划与纠错能力，但生命周期止步于单次运行——关闭程序后一切清零。本节在不推翻规划闭环的前提下，只在 Harness 首尾两端接入「读记忆 / 检知识」与「写回记忆」。',
      diff: {
        added: ['memory/（EmbeddingService / SQLite+FAISS 双存储 / MemoryManager / MemoryWriter 四道过滤）', 'rag/（TextChunker 重叠切块 / RAGRetriever 文档入库与检索）', 'data/ 持久化数据库与向量索引'],
        upgraded: ['Harness 首尾各加一段：开头检索记忆，仅在 completed 后写回长期记忆', 'Planner 与 Reflector 新增 memory_context 参数', 'main.py 从跑一次升级为 4 选项交互菜单；config.py 新增 5 项记忆配置'],
        kept: ['核心 Planning → Execution → Reflection 闭环逻辑不动', 'tools/ 工具体系与计划校验原样沿用']
      },
      nextTeaser: 'Agent 有了大脑、规划和记忆，但工具箱仍然是封闭的——每想接入一个新能力（查时间、读文件、查库）都得手写 Python 函数。下一节用 MCP 开放协议打通外部工具生态。',
      matrix: {
        decision: 'Planner + Reflector（注入 memory_context）',
        tools: '本地手写工具',
        memory: 'SQLite + FAISS 长期记忆 + RAG 知识库',
        execution: '读记忆 → 规划执行反思 → 成功写回',
        guard: '三重上限 + MemoryWriter 四道过滤'
      }
    },
    {
      id: 'part5',
      num: '05',
      ver: 'v5',
      short: 'MCP 工具生态',
      shortTop: 'MCP',
      title: 'AI Agent（五）：MCP 工具生态（Model Context Protocol）',
      subtitle: '用开放协议连接任意外部工具与数据源：手写 MCP Server、打通异步 Client 与同步 Harness 的桥接，做到「接入外部生态，Harness 一行代码不改」。',
      date: '2026-12-28',
      articleUrl: REF_ARTICLE_URL,
      codeDir: 'examples/05-mcp-tools/',
      quizTotal: 6,
      painFromPrev: '承接第四节：v4 的工具全部硬编码在 tools/ 里，无法复用社区现成工具。本节引入 MCP 协议，重点攻克工程落地的两道坎：同步 Harness 如何驱动异步 MCP Client（session.py），以及 MCP Schema 如何无损转成 OpenAI strict Schema（bridge.py）。',
      diff: {
        added: ['mcp_servers/utility_server.py（自建 MCP Server）', 'mcp_integration/（client / registry / adapter / session / bridge / config）', '工具白名单与 ToolError / MCPError 分层处理'],
        upgraded: ['main.py 启动时连接 MCP Server 并注册远程工具，新增「查看可用工具」菜单', '适配 MCP Python SDK v2 字段名（input_schema / is_error / TextContent 收窄）'],
        kept: ['harness.py 与 v4 逐字节完全相同！Planner 与 Reflector 零改动', 'memory/ 与 rag/ 长期记忆体系原样沿用']
      },
      nextTeaser: '单 Agent 的工具、规划、记忆、生态都已齐备，但它仍是单线程串行干活——面对「同时调研 + 算数据 + 写分析报告」的大型任务效率受限。最后一节升级为 Multi-Agent 多智能体协作。',
      matrix: {
        decision: 'Planner + Reflector（对工具来源无感）',
        tools: '本地工具 + MCP 开放生态（统一桥接）',
        memory: 'SQLite + FAISS + RAG（沿用 v4）',
        execution: '同步 Harness + 后台异步 MCP Session',
        guard: '三重上限 + MCP 工具白名单与错误分层'
      }
    },
    {
      id: 'part6',
      num: '06',
      ver: 'v6',
      short: 'Multi-Agent 协作',
      shortTop: 'Multi-Agent',
      title: 'AI Agent（六）：Multi-Agent 多智能体协作',
      subtitle: '从单线程全能助手进化为专业分工团队：统一 BaseAgent 契约、Supervisor 编排、asyncio 并行调度、消息总线、共享状态与声明式 DAG 工作流。',
      date: '2026-12-29',
      articleUrl: REF_ARTICLE_URL,
      codeDir: 'examples/06-multi-agent/',
      quizTotal: 6,
      painFromPrev: '承接第五节：v5 已经是一个功能完备的单体 Agent，但所有步骤仍只能串行执行、提示词和职责耦合在一个上下文里。最后一节拆出 Research / Data / Analysis / Writing 四个专业 Agent，并用编排层把它们组织成可并行、可容错的协作系统。',
      diff: {
        added: ['agents/（BaseAgent / Supervisor / Research / Data / Analysis / Writing）', 'orchestration/（Registry / Dispatcher / MessageBus / SharedState / Aggregator / Workflow）', 'pydantic 结构化 AgentTask / AgentResult 契约'],
        upgraded: ['main.py 全面改为 asyncio.run(main()) 异步入口，不配 API Key 也能跑演示模式', 'openai_agent.py 新增 async generate()（asyncio.to_thread 包装）', '四个专业 Agent 均做异常兜底，返回结构化 failed 而非击穿调度层'],
        kept: ['v1–v5 的 Harness / Memory / RAG / MCP 作为底层能力随时可供专业 Agent 调用']
      },
      nextTeaser: '恭喜完成全部六节！你已经从 150 行原生 Python 循环一路构建出了具备 LLM 决策、规划反思、长期记忆、MCP 生态与多智能体协作的完整系统。',
      matrix: {
        decision: 'Supervisor 编排 + 各专业 Agent 自治',
        tools: '本地工具 + MCP + 专业 Agent 能力封装',
        memory: '长期记忆 RAG + 跨 Agent SharedState（带锁）',
        execution: 'asyncio.gather 并行 + DAG 拓扑分层',
        guard: '结构化 AgentResult + 循环依赖检测 + 失败汇总'
      }
    }
  ];

  // Architecture Evolution Map data for Overview
  const EVO_LAYERS = [
    {
      title: 'L5 · 多智能体编排与协作层',
      mods: [
        { id: 'supervisor', name: 'Supervisor 主控' },
        { id: 'specialists', name: '4 专业 Agent' },
        { id: 'dispatcher', name: '并行调度 / Workflow DAG' },
        { id: 'bus_state', name: 'MessageBus & SharedState' }
      ]
    },
    {
      title: 'L4 · 规划与反思闭环层',
      mods: [
        { id: 'planner', name: 'Planner 任务规划' },
        { id: 'dep_exec', name: '依赖调度 Executor' },
        { id: 'reflector', name: 'Reflector 反思纠错' },
        { id: 'validator', name: '计划 Schema 校验' }
      ]
    },
    {
      title: 'L3 · 长期记忆与知识库层',
      mods: [
        { id: 'embedding', name: 'Embedding 向量化' },
        { id: 'mem_store', name: 'SQLite + FAISS 双存储' },
        { id: 'mem_writer', name: 'MemoryWriter 提炼过滤' },
        { id: 'rag', name: 'RAG 分块与检索' }
      ]
    },
    {
      title: 'L2 · 执行框架核心（Harness Core）',
      mods: [
        { id: 'harness', name: 'AgentHarness 循环' },
        { id: 'state', name: 'AgentState 状态机' },
        { id: 'llm', name: '决策大脑（Mock → LLM）' }
      ]
    },
    {
      title: 'L1 · 工具与外部协议层',
      mods: [
        { id: 'registry', name: 'ToolRegistry & Executor' },
        { id: 'schema', name: 'strict JSON Schema' },
        { id: 'mcp_bridge', name: 'MCP Session & Bridge' },
        { id: 'mcp_server', name: 'MCP Server 外部生态' }
      ]
    }
  ];

  // Status of each module at each version: 'added' | 'upgraded' | 'kept' | undefined (inactive)
  const EVO_MATRIX = {
    part1: {
      harness: 'added', state: 'added', llm: 'added', registry: 'added'
    },
    part2: {
      harness: 'upgraded', state: 'upgraded', llm: 'upgraded', registry: 'upgraded', schema: 'added'
    },
    part3: {
      harness: 'upgraded', state: 'upgraded', llm: 'upgraded', registry: 'kept', schema: 'kept',
      planner: 'added', dep_exec: 'added', reflector: 'added', validator: 'added'
    },
    part4: {
      harness: 'upgraded', state: 'kept', llm: 'kept', registry: 'kept', schema: 'kept',
      planner: 'upgraded', dep_exec: 'kept', reflector: 'upgraded', validator: 'kept',
      embedding: 'added', mem_store: 'added', mem_writer: 'added', rag: 'added'
    },
    part5: {
      harness: 'kept', state: 'kept', llm: 'kept', registry: 'kept', schema: 'kept',
      planner: 'kept', dep_exec: 'kept', reflector: 'kept', validator: 'kept',
      embedding: 'kept', mem_store: 'kept', mem_writer: 'kept', rag: 'kept',
      mcp_bridge: 'added', mcp_server: 'added'
    },
    part6: {
      harness: 'kept', state: 'kept', llm: 'upgraded', registry: 'kept', schema: 'kept',
      planner: 'kept', dep_exec: 'kept', reflector: 'kept', validator: 'kept',
      embedding: 'kept', mem_store: 'kept', mem_writer: 'kept', rag: 'kept',
      mcp_bridge: 'kept', mcp_server: 'kept',
      supervisor: 'added', specialists: 'added', dispatcher: 'added', bus_state: 'added'
    }
  };

  // ---------- Persistent State ----------
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return Object.assign({ quizzes: {}, completed: {}, lastView: 'overview', theme: 'auto' }, parsed);
      }
    } catch (e) {}
    return { quizzes: {}, completed: {}, lastView: 'overview', theme: 'auto' };
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  const state = loadState();
  const mountedChapters = {};
  let currentView = 'overview';
  let evoCurrent = 'part1';
  let evoTimer = null;

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  // ---------- Theme Management ----------
  function applyTheme() {
    const root = document.documentElement;
    if (state.theme === 'dark' || state.theme === 'light') {
      root.setAttribute('data-theme', state.theme);
    } else {
      root.removeAttribute('data-theme');
    }
    const btn = document.getElementById('themeToggle');
    if (btn) {
      const isDark = state.theme === 'dark' || (state.theme === 'auto' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
      btn.textContent = isDark ? '☀ 浅色' : '☾ 深色';
      btn.title = '切换浅色 / 深色主题';
    }
  }

  function toggleTheme() {
    const isDark = state.theme === 'dark' || (state.theme === 'auto' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    state.theme = isDark ? 'light' : 'dark';
    saveState();
    applyTheme();
  }

  // ---------- Progress Calculation ----------
  function getTotals() {
    let completedCount = 0;
    let totalQuizRight = 0;
    let totalQuizDone = 0;
    let totalQuizAll = 0;
    SERIES.forEach(function (s) {
      totalQuizAll += s.quizTotal;
      if (state.completed[s.id]) completedCount++;
      const q = state.quizzes[s.id];
      if (q) {
        totalQuizRight += q.right || 0;
        totalQuizDone += q.done || 0;
      }
    });
    return { completedCount, totalQuizRight, totalQuizDone, totalQuizAll };
  }

  function updateProgressUI() {
    const t = getTotals();
    const chip = document.getElementById('globalProgress');
    if (chip) {
      chip.innerHTML = '进度 <b>' + t.completedCount + '/6</b> · 自测 <b>' + t.totalQuizRight + '/' + t.totalQuizAll + '</b>';
    }

    // Update topbar step pills
    SERIES.forEach(function (s) {
      const pill = document.querySelector('.step-pill[data-view="' + s.id + '"]');
      if (pill) pill.classList.toggle('completed', !!state.completed[s.id]);
    });

    // Update sidebar course list
    SERIES.forEach(function (s) {
      const item = document.querySelector('.course-item[data-view="' + s.id + '"]');
      if (!item) return;
      item.classList.toggle('completed', !!state.completed[s.id]);
      const q = state.quizzes[s.id];
      const qEl = item.querySelector('.cqz');
      if (qEl) {
        if (state.completed[s.id]) {
          qEl.textContent = q && q.done ? ('✓ ' + q.right + '/' + s.quizTotal) : '✓';
        } else if (q && q.done) {
          qEl.textContent = q.right + '/' + s.quizTotal;
        } else {
          qEl.textContent = s.ver;
        }
      }
    });

    // Update Overview cards & continue button if present
    const ovStats = document.getElementById('overviewStats');
    if (ovStats) {
      ovStats.innerHTML =
        '<span>已完成章节：<b>' + t.completedCount + ' / 6</b></span>' +
        '<span>自测累计答对：<b>' + t.totalQuizRight + ' / ' + t.totalQuizAll + '</b> 题</span>' +
        '<span>交互演示：<b>30+</b> 个实时模拟器（离线可用）</span>';
    }

    const contBtn = document.getElementById('continueBtn');
    if (contBtn) {
      const target = (state.lastView && state.lastView !== 'overview') ? state.lastView : 'part1';
      const meta = SERIES.find(function (x) { return x.id === target; }) || SERIES[0];
      contBtn.href = '#' + meta.id;
      contBtn.textContent = (state.lastView && state.lastView !== 'overview')
        ? ('继续学习：第' + meta.num + '节 · ' + meta.short + ' →')
        : '从第一节开始学习 →';
    }

    SERIES.forEach(function (s) {
      const st = document.getElementById('ov-status-' + s.id);
      if (st) {
        const q = state.quizzes[s.id];
        if (state.completed[s.id]) {
          st.className = 'ch-status done';
          st.textContent = q && q.done ? ('✓ 已掌握（自测 ' + q.right + '/' + s.quizTotal + '）') : '✓ 已掌握';
        } else if (q && q.done) {
          st.className = 'ch-status';
          st.textContent = '进行中（自测 ' + q.right + '/' + s.quizTotal + '）';
        } else {
          st.className = 'ch-status';
          st.textContent = '未开始';
        }
      }
      // Also update chapter mastery bar if mounted
      const mBtn = document.getElementById('mastery-btn-' + s.id);
      const mTxt = document.getElementById('mastery-txt-' + s.id);
      if (mBtn && mTxt) {
        const q = state.quizzes[s.id];
        const done = !!state.completed[s.id];
        mBtn.className = done ? 'btn ok' : 'btn primary';
        mBtn.textContent = done ? '✓ 本节已掌握（点击取消）' : '标记本节已掌握';
        mTxt.innerHTML = '<b>第' + s.num + '节学习状态：</b>' +
          (done ? '已掌握' : '学习中') +
          (q && q.done ? (' · 自测已答 ' + q.done + '/' + s.quizTotal + ' 题，答对 ' + q.right + ' 题') : ' · 完成上方自测题后将自动记录成绩');
      }
    });
  }

  // ---------- Overview View Builder ----------
  function renderOverview() {
    const el = document.getElementById('view-overview');
    if (!el || el.dataset.built) return;
    el.dataset.built = '1';

    let cardsHtml = '';
    SERIES.forEach(function (s) {
      cardsHtml +=
        '<a class="ch-card" href="#' + s.id + '">' +
          '<div>' +
            '<div class="ch-card-top">' +
              '<span class="ch-ver">' + s.ver.toUpperCase() + ' · 第 ' + s.num + ' 节</span>' +
              '<span class="ch-status" id="ov-status-' + s.id + '">未开始</span>' +
            '</div>' +
            '<h3>' + esc(s.short) + '</h3>' +
            '<p>' + esc(s.subtitle) + '</p>' +
          '</div>' +
          '<div class="ch-card-foot">' +
            '<span class="mono">' + esc(s.codeDir) + '</span>' +
            '<span>进入学习 →</span>' +
          '</div>' +
        '</a>';
    });

    let matrixRows = '';
    SERIES.forEach(function (s) {
      matrixRows +=
        '<tr>' +
          '<td><a href="#' + s.id + '" style="font-weight:600;text-decoration:none">' + s.ver + ' · ' + esc(s.short) + '</a></td>' +
          '<td>' + esc(s.matrix.decision) + '</td>' +
          '<td>' + esc(s.matrix.tools) + '</td>' +
          '<td>' + esc(s.matrix.memory) + '</td>' +
          '<td>' + esc(s.matrix.execution) + '</td>' +
          '<td>' + esc(s.matrix.guard) + '</td>' +
        '</tr>';
    });

    el.innerHTML =
      '<div class="overview-hero">' +
        '<div class="hero-kicker">原生 Python · 六步增量演进 · 零跳转交互学习站</div>' +
        '<h1>AI Agent 从零实现：v1 → v6 全景路线</h1>' +
        '<p class="lead">六节教程不是六段孤立代码，而是<strong>同一个 Agent 系统按工程痛点一步步长出来的完整演进史</strong>：先搭最小执行骨架（v1），再换真 LLM（v2），再加规划反思（v3）、长期记忆（v4）、MCP 协议（v5），最后进化成多智能体团队（v6）。</p>' +
        '<div class="hero-actions">' +
          '<a class="btn primary" id="continueBtn" href="#part1">从第一节开始学习 →</a>' +
          '<button class="btn" id="evoPlayBtn" type="button">▶ 动画演示 v1→v6 架构演进</button>' +
          '<button class="btn" id="resetProgressBtn" type="button">重置学习进度</button>' +
        '</div>' +
        '<div class="hero-meta" id="overviewStats"></div>' +
      '</div>' +

      '<div class="evo-box" id="ov-evo">' +
        '<div class="evo-head">' +
          '<h2>交互式架构演进地图（v1 → v6）</h2>' +
          '<div class="evo-legend">' +
            '<span><i class="leg-dot leg-added"></i>本版新增</span>' +
            '<span><i class="leg-dot leg-upgraded"></i>本版升级</span>' +
            '<span><i class="leg-dot leg-kept"></i>原样沿用</span>' +
          '</div>' +
        '</div>' +
        '<div class="evo-tabs" id="evoTabs"></div>' +
        '<div class="evo-grid">' +
          '<div class="evo-arch" id="evoArch"></div>' +
          '<div class="evo-detail" id="evoDetail"></div>' +
        '</div>' +
      '</div>' +

      '<section id="ov-chapters">' +
        '<h2><span class="num">01–06</span>六节课程目录</h2>' +
        '<div class="chapter-cards">' + cardsHtml + '</div>' +
      '</section>' +

      '<section id="ov-matrix">' +
        '<h2><span class="num">对比</span>六节演进全景对照表</h2>' +
        '<p class="mini" style="margin-bottom:8px">沿着同一套维度横向对比，一眼看清每一版究竟补齐了哪一块拼图：</p>' +
        '<div style="overflow-x:auto">' +
          '<table>' +
            '<thead><tr><th>版本</th><th>决策方式</th><th>工具来源</th><th>记忆能力</th><th>执行形态</th><th>兜底机制</th></tr></thead>' +
            '<tbody>' + matrixRows + '</tbody>' +
          '</table>' +
        '</div>' +
      '</section>' +

      '<div class="site-footer">' +
        '参考文章来源：<a href="' + REF_ARTICLE_URL + '" target="_blank" rel="noopener">' + REF_ARTICLE_URL + ' ↗</a> · 本项目仅供学习使用 · 配套源码位于 <code class="inline">examples/01-harness-basics/</code> 至 <code class="inline">examples/06-multi-agent/</code>' +
      '</div>';

    // Build evo tabs
    const tabsEl = document.getElementById('evoTabs');
    SERIES.forEach(function (s) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'evo-tab';
      b.dataset.id = s.id;
      b.innerHTML = '<span class="vt">' + s.ver.toUpperCase() + ' · 第' + s.num + '节</span><span class="vn">' + esc(s.short) + '</span>';
      b.onclick = function () {
        stopEvoPlay();
        renderEvoStage(s.id);
      };
      tabsEl.appendChild(b);
    });

    document.getElementById('evoPlayBtn').onclick = function () {
      if (evoTimer) {
        stopEvoPlay();
        return;
      }
      let idx = 0;
      renderEvoStage(SERIES[0].id);
      this.textContent = '⏸ 停止演进演示';
      evoTimer = setInterval(function () {
        idx++;
        if (idx >= SERIES.length) {
          stopEvoPlay();
          return;
        }
        renderEvoStage(SERIES[idx].id);
      }, 1700);
    };

    document.getElementById('resetProgressBtn').onclick = function () {
      if (!confirm('确定要清空所有章节的阅读完成标记与自测记录吗？')) return;
      state.quizzes = {};
      state.completed = {};
      state.lastView = 'overview';
      saveState();
      // Reset mounted quiz UIs cleanly by reloading hash
      window.location.reload();
    };

    renderEvoStage('part1');
  }

  function stopEvoPlay() {
    if (evoTimer) {
      clearInterval(evoTimer);
      evoTimer = null;
    }
    const btn = document.getElementById('evoPlayBtn');
    if (btn) btn.textContent = '▶ 动画演示 v1→v6 架构演进';
  }

  function renderEvoStage(partId) {
    evoCurrent = partId;
    const meta = SERIES.find(function (s) { return s.id === partId; });
    const statusMap = EVO_MATRIX[partId] || {};

    document.querySelectorAll('#evoTabs .evo-tab').forEach(function (b) {
      b.classList.toggle('on', b.dataset.id === partId);
    });

    const archEl = document.getElementById('evoArch');
    let archHtml = '';
    EVO_LAYERS.forEach(function (layer) {
      let modsHtml = '';
      layer.mods.forEach(function (m) {
        const st = statusMap[m.id] || 'inactive';
        const tag = st === 'added' ? '+新增' : (st === 'upgraded' ? '↑升级' : (st === 'kept' ? '沿用' : ''));
        modsHtml += '<span class="evo-mod ' + st + '">' + esc(m.name) + (tag ? '<span class="mtag">' + tag + '</span>' : '') + '</span>';
      });
      archHtml += '<div class="evo-layer"><div class="evo-layer-title">' + esc(layer.title) + '</div><div class="evo-mods">' + modsHtml + '</div></div>';
    });
    archEl.innerHTML = archHtml;

    const detailEl = document.getElementById('evoDetail');
    const addedItems = meta.diff.added.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
    const upItems = meta.diff.upgraded.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
    detailEl.innerHTML =
      '<div>' +
        '<h3>' + meta.ver.toUpperCase() + ' · ' + esc(meta.short) + '</h3>' +
        '<div class="evo-pain">' + esc(meta.painFromPrev) + '</div>' +
        '<div class="mini" style="font-weight:600;color:var(--ok);margin-top:8px">本版新增</div>' +
        '<ul class="evo-bullets">' + addedItems + '</ul>' +
        '<div class="mini" style="font-weight:600;color:var(--accent);margin-top:6px">关键升级</div>' +
        '<ul class="evo-bullets">' + upItems + '</ul>' +
      '</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
        '<a class="btn primary" href="#' + meta.id + '">进入第 ' + meta.num + ' 节学习 →</a>' +
        '<span class="mini" style="align-self:center">目录：<code class="inline">' + esc(meta.codeDir) + '</code></span>' +
      '</div>';
  }

  // ---------- Chapter Mounting ----------
  function buildChapterHeaderHtml(meta) {
    const addedLi = meta.diff.added.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
    const upLi = meta.diff.upgraded.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
    const keptLi = meta.diff.kept.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
    return (
      '<div class="ch-header">' +
        '<div class="ch-breadcrumb">' +
          '<span><a href="#overview">← 返回全景演进图</a> / 第 ' + meta.num + ' 节（' + meta.ver.toUpperCase() + '）</span>' +
          '<span>示例代码：<code class="inline">' + esc(meta.codeDir) + '</code></span>' +
        '</div>' +
        '<h1>' + esc(meta.title) + '</h1>' +
        '<p class="sub">' + esc(meta.subtitle) + '</p>' +
        '<div class="meta">' +
          '<span>参考文章来源：<a href="' + REF_ARTICLE_URL + '" target="_blank" rel="noopener">查看原文 ↗</a></span>' +
          '<span>本项目为交互式学习整理版，仅供学习使用</span>' +
          '<span>蓝色「动手试试」区块与批注为交互补充内容</span>' +
        '</div>' +
        '<div class="pain-banner"><b>承上启下 · </b>' + esc(meta.painFromPrev) + '</div>' +
        '<div class="diff-grid">' +
          '<div class="diff-col added"><div class="dtitle">🟢 本节新增</div><ul>' + addedLi + '</ul></div>' +
          '<div class="diff-col upgraded"><div class="dtitle">🔵 相对上节升级</div><ul>' + upLi + '</ul></div>' +
          '<div class="diff-col kept"><div class="dtitle">⚪ 原样沿用</div><ul>' + keptLi + '</ul></div>' +
        '</div>' +
      '</div>'
    );
  }

  function buildChapterFooterHtml(meta, idx) {
    const prev = idx > 0 ? SERIES[idx - 1] : null;
    const next = idx < SERIES.length - 1 ? SERIES[idx + 1] : null;

    const prevCard = prev
      ? '<a class="nav-card prev" href="#' + prev.id + '">' +
          '<span class="nc-dir">← 回顾上一节</span>' +
          '<span class="nc-title">第 ' + prev.num + ' 节 · ' + esc(prev.short) + '</span>' +
          '<span class="nc-teaser">' + esc(prev.subtitle) + '</span>' +
        '</a>'
      : '<a class="nav-card prev" href="#overview">' +
          '<span class="nc-dir">← 返回课程总览</span>' +
          '<span class="nc-title">v1 → v6 全景架构演进图</span>' +
          '<span class="nc-teaser">从全局视角回顾六节之间的模块增减与能力演进。</span>' +
        '</a>';

    const nextCard = next
      ? '<a class="nav-card next" href="#' + next.id + '">' +
          '<span class="nc-dir">继续下一节 →</span>' +
          '<span class="nc-title">第 ' + next.num + ' 节 · ' + esc(next.short) + '</span>' +
          '<span class="nc-teaser">' + esc(meta.nextTeaser) + '</span>' +
        '</a>'
      : '<a class="nav-card next" href="#overview">' +
          '<span class="nc-dir">🎉 全系列完结 · 复盘全景</span>' +
          '<span class="nc-title">回到 v1 → v6 架构演进总览</span>' +
          '<span class="nc-teaser">' + esc(meta.nextTeaser) + '</span>' +
        '</a>';

    return (
      '<div class="ch-footer">' +
        '<div class="mastery-bar">' +
          '<div class="mastery-info" id="mastery-txt-' + meta.id + '"></div>' +
          '<button type="button" class="btn primary" id="mastery-btn-' + meta.id + '">标记本节已掌握</button>' +
        '</div>' +
        '<div class="nav-cards">' + prevCard + nextCard + '</div>' +
        '<div class="site-footer">' +
          '参考文章来源：<a href="' + REF_ARTICLE_URL + '" target="_blank" rel="noopener">' + REF_ARTICLE_URL + ' ↗</a> · 本项目仅供学习使用 · ' +
          '<a href="#overview">返回全景演进图</a>' +
        '</div>' +
      '</div>'
    );
  }

  function mountChapter(partId) {
    if (mountedChapters[partId]) return;
    const ch = window.CHAPTERS && window.CHAPTERS[partId];
    const idx = SERIES.findIndex(function (s) { return s.id === partId; });
    if (!ch || idx === -1) return;
    const meta = SERIES[idx];

    const stage = document.getElementById('chapterStage');
    const panel = document.createElement('div');
    panel.className = 'view-panel';
    panel.id = 'view-' + partId;
    panel.innerHTML =
      buildChapterHeaderHtml(meta) +
      '<div class="chapter-body">' + ch.html + '</div>' +
      buildChapterFooterHtml(meta, idx);
    stage.appendChild(panel);

    const bodyEl = panel.querySelector('.chapter-body');
    const prefix = ch.prefix;

    // Scoped document proxy so each chapter's original JS works cleanly without ID collision
    const scopedDoc = {
      createElement: function (tag) { return window.document.createElement(tag); },
      getElementById: function (id) {
        return bodyEl.querySelector('[id="' + prefix + id + '"]') || bodyEl.querySelector('[id="' + id + '"]');
      },
      querySelectorAll: function (sel) { return bodyEl.querySelectorAll(sel); },
      querySelector: function (sel) { return bodyEl.querySelector(sel); }
    };

    const savedQuiz = state.quizzes[partId] ? state.quizzes[partId].picked : null;
    const onQuizUpdate = function (picked, right, done, total) {
      state.quizzes[partId] = { picked: Object.assign({}, picked), right: right, done: done, total: total };
      if (done >= total) {
        state.completed[partId] = true;
      }
      saveState();
      updateProgressUI();
    };

    ch.init(bodyEl, scopedDoc, onQuizUpdate, savedQuiz);

    // Wire mastery toggle button
    const mBtn = panel.querySelector('#mastery-btn-' + partId);
    if (mBtn) {
      mBtn.onclick = function () {
        state.completed[partId] = !state.completed[partId];
        saveState();
        updateProgressUI();
      };
    }

    mountedChapters[partId] = panel;
    updateProgressUI();
  }

  // ---------- Sidebar TOC & Scroll Spy ----------
  function renderToc(viewId) {
    const tocCard = document.getElementById('tocCard');
    const tocList = document.getElementById('tocList');
    const tocHead = document.getElementById('tocTitle');
    if (!tocCard || !tocList) return;

    if (viewId === 'overview') {
      tocHead.textContent = '总览导航';
      tocList.innerHTML =
        '<a href="#overview/ov-evo" data-sec="ov-evo"><span class="dot">01</span>交互式演进地图</a>' +
        '<a href="#overview/ov-chapters" data-sec="ov-chapters"><span class="dot">02</span>六节课程目录</a>' +
        '<a href="#overview/ov-matrix" data-sec="ov-matrix"><span class="dot">03</span>六节演进对照表</a>';
      return;
    }

    const ch = window.CHAPTERS && window.CHAPTERS[viewId];
    const meta = SERIES.find(function (s) { return s.id === viewId; });
    if (!ch || !meta) return;

    tocHead.textContent = '第 ' + meta.num + ' 节目录';
    tocList.innerHTML = ch.toc.map(function (item) {
      return '<a href="#' + viewId + '/' + item.id + '" data-sec="' + ch.prefix + item.id + '">' +
        '<span class="dot">' + esc(item.num) + '</span><span>' + esc(item.label) + '</span></a>';
    }).join('');
  }

  function updateScrollUI() {
    // Reading progress bar
    const docEl = document.documentElement;
    const scrollTop = window.scrollY || docEl.scrollTop;
    const maxScroll = Math.max(1, docEl.scrollHeight - window.innerHeight);
    const pct = Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100));
    const bar = document.getElementById('readProgress');
    if (bar) bar.style.width = pct.toFixed(1) + '%';

    // Scroll spy for active TOC item
    const links = document.querySelectorAll('#tocList a[data-sec]');
    if (!links.length) return;
    let activeId = links[0].dataset.sec;
    const threshold = scrollTop + 110;
    links.forEach(function (a) {
      const sec = document.getElementById(a.dataset.sec);
      if (sec && sec.offsetTop <= threshold) {
        activeId = a.dataset.sec;
      }
    });
    links.forEach(function (a) {
      a.classList.toggle('active', a.dataset.sec === activeId);
    });
  }

  // ---------- Router ----------
  function parseHash() {
    const raw = (window.location.hash || '').replace(/^#/, '');
    if (!raw) return { view: 'overview', sec: null };
    const parts = raw.split('/');
    const v = parts[0];
    const sec = parts[1] || null;
    if (v === 'overview' || SERIES.some(function (s) { return s.id === v; })) {
      return { view: v, sec: sec };
    }
    return { view: 'overview', sec: null };
  }

  function closeMobileSidebar() {
    const sb = document.getElementById('sidebar');
    const bd = document.getElementById('sidebarBackdrop');
    if (sb) sb.classList.remove('open');
    if (bd) bd.classList.remove('open');
  }

  function navigateFromHash() {
    const route = parseHash();
    const viewId = route.view;
    const isChanged = viewId !== currentView;
    currentView = viewId;

    if (viewId !== 'overview') {
      stopEvoPlay();
      mountChapter(viewId);
      state.lastView = viewId;
      saveState();
    } else {
      renderOverview();
    }

    // Switch active view panel
    document.querySelectorAll('.view-panel').forEach(function (p) {
      p.classList.toggle('active', p.id === 'view-' + viewId);
    });

    // Update active state in topbar & sidebar
    document.querySelectorAll('.step-pill, .course-item').forEach(function (el) {
      el.classList.toggle('active', el.dataset.view === viewId);
    });

    // Update page title
    if (viewId === 'overview') {
      document.title = 'AI Agent 从零实现 · 六步演进交互学习站';
    } else {
      const meta = SERIES.find(function (s) { return s.id === viewId; });
      if (meta) document.title = meta.title + ' · 交互学习站';
    }

    renderToc(viewId);
    updateProgressUI();
    closeMobileSidebar();

    // Scroll to target section or top
    if (route.sec) {
      const prefix = viewId === 'overview' ? '' : (window.CHAPTERS[viewId] ? window.CHAPTERS[viewId].prefix : '');
      const target = document.getElementById(prefix + route.sec) || document.getElementById(route.sec);
      if (target) {
        setTimeout(function () {
          target.scrollIntoView({ behavior: isChanged ? 'auto' : 'smooth', block: 'start' });
          updateScrollUI();
        }, 20);
        return;
      }
    }
    if (isChanged) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    setTimeout(updateScrollUI, 30);
  }

  // ---------- Bootstrap Shell ----------
  function initShell() {
    applyTheme();

    // Build topbar stepper
    const stepNav = document.getElementById('stepNav');
    if (stepNav) {
      let html = '<a class="step-pill" data-view="overview" href="#overview"><span class="snum">★</span>总览</a>';
      SERIES.forEach(function (s) {
        html += '<span class="step-sep">›</span>' +
          '<a class="step-pill" data-view="' + s.id + '" href="#' + s.id + '" title="' + esc(s.title) + '">' +
            '<span class="snum">' + s.num + '</span>' + esc(s.shortTop || s.short) +
            '<span class="done-dot">✓</span>' +
          '</a>';
      });
      stepNav.innerHTML = html;
    }

    // Build sidebar course list
    const courseList = document.getElementById('courseList');
    if (courseList) {
      let html =
        '<a class="course-item" data-view="overview" href="#overview">' +
          '<span class="cidx">★</span>' +
          '<span class="ctext">总览 · v1→v6 演进图</span>' +
          '<span class="cqz">全景</span>' +
        '</a>';
      SERIES.forEach(function (s) {
        html +=
          '<a class="course-item" data-view="' + s.id + '" href="#' + s.id + '">' +
            '<span class="cidx">' + s.num + '</span>' +
            '<span class="ctext">' + esc(s.short) + '</span>' +
            '<span class="cqz">' + s.ver + '</span>' +
          '</a>';
      });
      courseList.innerHTML = html;
    }

    // Bind theme & mobile menu
    const themeBtn = document.getElementById('themeToggle');
    if (themeBtn) themeBtn.onclick = toggleTheme;

    const menuBtn = document.getElementById('menuToggle');
    const sb = document.getElementById('sidebar');
    const bd = document.getElementById('sidebarBackdrop');
    if (menuBtn && sb && bd) {
      menuBtn.onclick = function () {
        sb.classList.toggle('open');
        bd.classList.toggle('open');
      };
      bd.onclick = closeMobileSidebar;
    }

    window.addEventListener('hashchange', navigateFromHash);
    window.addEventListener('scroll', updateScrollUI, { passive: true });

    renderOverview();
    navigateFromHash();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initShell);
  } else {
    initShell();
  }
})();
