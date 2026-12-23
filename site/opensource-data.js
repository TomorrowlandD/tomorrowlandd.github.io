// 「Open Source」板块的数据入口。首页双核成果卡与 Open Source 独立页共用此数据。
// 后续新增开源项目、更新 PR 状态（merged / approved / open）或 Stars 数据，只需编辑此文件。
window.OPENSOURCE_DATA = {
  updatedAt: '2026-12-23',
  repositories: [
    {
      id: 'deeptutor',
      name: 'HKUDS/DeepTutor',
      role: '外部开源贡献者 · Agent 核心模块 / 后端基础设施',
      tagline: '香港大学数据智能实验室（HKUDS）开源的 Agent-Native 终身个性化学习智能体平台（Apache-2.0）。',
      url: 'https://github.com/HKUDS/DeepTutor',
      prsUrl: 'https://github.com/HKUDS/DeepTutor/pulls?q=is%3Apr+author%3ATomorrowlandD',
      period: '2026.12',
      metrics: {
        stars: '68.7k+',
        forks: '8.3k+',
        totalPrs: 18,
        mergedPrs: 15,
        approvedPrs: 3,
        openPrs: 0,
      },
      homeMetrics: [
        { value: '-50.0%', label: '混合负载后处理调用量 (#3542)' },
        { value: '156 KB', label: '32 MiB 沙箱恒定内存 (#3690)' },
        { value: '-21.5%', label: '固定集研究阶段耗时 (#3589)' },
      ],
      homeSummary:
        '围绕 Agent 运行时可靠性、异步并发调度与生产沙箱基础设施持续贡献，涵盖工具后处理引用隔离、多入口 SubAgent 会话并发锁、流式有界沙箱执行器与动态滑动窗口调度。',
      highlights: [
        {
          id: 'pr-3542',
          prNumber: 3542,
          prUrl: 'https://github.com/HKUDS/DeepTutor/pull/3542',
          status: 'merged',
          statusLabel: 'Merged',
          module: 'Agent Runtime · Deep Research',
          title: 'Deep Research 工具结果后处理与引用隔离',
          summary:
            '把“给模型重试看的原始报错”和“写入报告的正式引用”拆开，失败、重复与空结果不再触发 LLM 摘要或污染参考文献，同时补齐搜索软失败与 Token 计费。',
          problem:
            '原有流程仅凭返回文本非空一刀切触发 Note Agent 摘要并分配 [CIT-X-XX] 引用号，导致 503 报错、重复调用等无效结果既浪费 LLM 调用又混入最终研报，且摘要调用漏计 UsageTracker 费用。',
          solution:
            '在公共分发层仅追加向后兼容的状态字段，在 CitationManager 内收敛单一只读来源提取器；异常与重复结果跳过摘要并原样回传给模型下一轮纠错，校验引用写入成功后再落盘并补齐计费。',
          metricsNote: '真实 DeepSeek API（deepseek-chat）ABBA 配对实验 · 正常与异常混合负载（N=5，60 次调用；全有效对照组零误伤）',
          metrics: [
            { value: '-50.0%', label: '后处理 LLM 调用量' },
            { value: '-46.1%', label: '总 Token 消耗' },
            { value: '-49.1%', label: '后处理平均耗时' },
          ],
          visual: 'postprocess-flow',
          reviewNote:
            '维护者 @zszz3 深度 Review 后采纳 4 条收敛建议（生产代码净减 120 行）获 APPROVED 并于 2026-12-14 合入主分支；486 项跨模块回归与 25/25 CI 全绿。',
          tags: ['Agent Runtime', 'Citation Isolation', 'Usage Accounting'],
        },
        {
          id: 'pr-3617',
          prNumber: 3617,
          prUrl: 'https://github.com/HKUDS/DeepTutor/pull/3617',
          status: 'merged',
          statusLabel: 'Merged',
          module: 'SubAgent · 并发一致性',
          title: '多入口共享 SubAgent 会话的细粒度并发串行化',
          summary:
            '在服务层引入按 (事件循环, 用户目录, 会话键) 分片的引用计数异步锁，统一协调主对话、侧边栏与 Handoff 三入口，消除并发建连覆写且不阻塞无关工具。',
          problem:
            'Python/TS 双引擎并行派发叠加三条入口无锁读写同一会话注册表，并发请求各自创建新外部会话并 last-writer-wins 覆盖记录导致上下文断档；取消或首帧关闭时还可能泄漏排队任务与临时图片目录。',
          solution:
            '否决会阻塞同轮 web_search/rag 的调度层粗粒度屏障，下沉服务层实现引用计数锁 session_lock()，将预算检查、权威读取、后端执行、持久化写回与 finally 清理收束进同一临界区。',
          metricsNote: '基于 _SignalingLock 的零 sleep 确定性并发验证（Red 13 failed → Green 168 passed）· GitHub CI 26/26 全绿',
          metrics: [
            { value: '3 入口统一', label: 'Chat / Sidebar / Handoff 协调' },
            { value: '13 → 0', label: '确定性并发竞态失败用例' },
            { value: '零阻塞', label: '无关工具与跨会话保持并行' },
          ],
          visual: 'subagent-lock',
          reviewNote:
            '维护者 @zszz3 逐项核验并在 dev 基线独立复现 13 项失败与 416 项回归测试后给出 APPROVED，随后获 @ZQR1101 二次批准并于 2026-12-22 合入主分支。',
          tags: ['Concurrency', 'Sharded Async Lock', 'Python & TS'],
        },
        {
          id: 'pr-3690',
          prNumber: 3690,
          prUrl: 'https://github.com/HKUDS/DeepTutor/pull/3690',
          issueNumber: 1150,
          issueUrl: 'https://github.com/HKUDS/DeepTutor/issues/1150',
          status: 'merged',
          statusLabel: 'Merged',
          module: 'Sandbox Runner · 基础设施',
          title: 'Sandbox Runner 流式有界输出采集与超时进程组清理',
          summary:
            '用纯标准库增量采集器与 POSIX selectors 进程组执行器替换全量缓冲的 subprocess.run，解决生产沙箱高输出 OOM 与超时后代残留，零 HTTP 协议变更。',
          problem:
            'Docker 生产部署的 sandbox-runner 使用 subprocess.run(capture_output=True) 以 O(N) 全量缓冲输出，高输出直接冲击容器 1 GiB 内存上限；超时仅杀直接子进程导致同组后代存活，且容器缺 PID 1 init 孤儿回收。',
          solution:
            '组合增量 UTF-8/换行解码与 deque O(1) 滚动尾窗将内存压至 O(limit + chunk)；POSIX 路径用单线程 selectors 非阻塞读取并禁止排空期提前 poll() 防 PGID 重用竞态；docker-compose.yml 启用 init: true。',
          metricsNote: 'Linux 独立进程 Before/After 实测（max_output_chars=10,000，1–32 MiB 单流）· 239 项沙箱测试与 25 项核心 CI 全绿',
          metrics: [
            { value: '98.3 MB → 156 KB', label: '32 MiB 下 Runner 内存峰值' },
            { value: '-99.84%', label: '高输出内存分配峰值降幅' },
            { value: '3/3 → 0/3', label: '超时后代进程存活抽样' },
          ],
          visual: 'memory-chart',
          reviewNote:
            '关联历史沙箱议题 #1150 / #185；完成 150 项参数化截断等价性验证与全量沙箱回归，获维护者 @ZQR1101 审查批准并于 2026-12-22 合入主分支。',
          tags: ['Sandbox Infra', 'POSIX selectors', 'Process Group'],
        },
        {
          id: 'pr-3589',
          prNumber: 3589,
          prUrl: 'https://github.com/HKUDS/DeepTutor/pull/3589',
          issueNumber: 3538,
          issueUrl: 'https://github.com/HKUDS/DeepTutor/issues/3538',
          status: 'approved',
          statusLabel: 'Approved · 待合入',
          module: 'Deep Research · 并发调度',
          title: 'Deep Research 动态滑动窗口并发调度器',
          summary:
            '以净增 29 行代码将整批等待（asyncio.gather）升级为任务完成即补位的动态滑动窗口，消除慢任务拖死空闲并发槽位的长尾阻塞。',
          problem:
            '原有 _drive_queue() 每次取 3 个子课题整批等待，同批内只要有 1 个慢任务，其余 2 个已完成槽位就只能空等，队列里待研究或动态 APPEND 的子课题也无法启动。',
          solution:
            '通过 Issue #3538 与社区对齐边界，用单协程 asyncio.wait(FIRST_COMPLETED) 替换整批屏障；重定义防死循环派发预算，单任务失败即时释槽，外层取消显式排空全部在途任务，最终仍按原队列顺序组装报告。',
          metricsNote: '真实 DeepSeek API（deepseek-flash）固定任务集 12 次 ABBA 对照（同 3 并发上限、同 80 次调用）；另有 180 次合成基准与 11/11 变异测试全杀',
          metrics: [
            { value: '-21.5%', label: '研究阶段中位耗时' },
            { value: '-13.2%', label: '端到端中位耗时' },
            { value: '+14.5pp', label: '并发槽位利用率' },
          ],
          visual: 'gantt-scheduler',
          reviewNote:
            '社区贡献者 @MohammadHijjawi97 在 Issue #3538 独立复现 6.3s 屏障瓶颈；维护者 @ZQR1101 审查通过并给出 APPROVED（197 项回归与 Exact-head 测试全绿）。',
          tags: ['asyncio', 'Dynamic Scheduling', 'Mutation Testing'],
        },
      ],
      otherContributions: {
        count: 14,
        summary: '其余 14 个 PR 聚焦 LLM Infra 协议容错、流式重试安全与 MCP 运行时边界修复（其中 12 个已 Merged、2 个已 Approved、0 个待审查）：',
        groups: [
          {
            domain: 'LLM 协议适配与截断保护',
            items: '原生 Provider 截断工具调用 finish_reason 保护 (#3608 · Merged)、OpenAI Responses 流式工具参数防覆写 (#3516 · Merged)、GLM-5.3/5.4 多网关思考参数映射 (#3473 · Merged)、非流式 failed 错误详情透传 (#3609 · Approved)、断流恢复引用补全 (#3611 · Approved)',
          },
          {
            domain: '流式重试安全与计费准确',
            items: '流式部分输出后禁止重放重试 (#3613 · Merged)、OpenAI 兼容层 HTTP 状态码重试分类 (#3614 · Merged)、Failover 候选模型 response_format 过滤 (#3515 · Merged)、独立调用重试预算保护 (#3514 · Merged)、失败调用排除错误文本 Token 误估 (#3610 · Merged)',
          },
          {
            domain: 'MCP 与工具链运行时治理',
            items: 'MCP 工具错误语义与 structuredContent 跨 Python/TS 双引擎传播 (#3691 · Merged)、延迟加载工具发现不完整状态保护 (#3785 · Merged)、MCP HTTP 读超时对齐 (#3784 · Merged)、Question 探索非 ok 工具结果跳过冗余摘要 (#3783 · Merged)',
          },
        ],
      },
    },
  ],
};
