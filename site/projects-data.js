// 「Projects」板块的数据入口。首页（紧凑卡片）与 Projects 独立页（精选展示）共用此数据。
// 新项目添加到 projects 数组即可，无需改动 HTML。
// 字段说明：
//   title      必填，项目名称
//   subtitle   选填，副标题 / 一句话定位（独立页显示在标题下方）
//   type       选填，类型徽标：全栈项目 / 工具 / 开源 / 研究
//   status     选填，状态：进行中 / 已完成 / 规划中
//   period     选填，年份或时间段，如 '2026'
//   summary    选填，核心简介（首页与独立页共用）
//   highlights 选填，亮点列表 [{ label, text }]（独立页重点展示）
//   tags       选填，技术栈标签数组
//   links      选填，链接数组 [{ label, url, primary?, note? }]（独立页显示在右上角）
//   images     选填，界面截图数组 [{ src, alt, caption? }]（有图时自动在独立页展示，支持点击放大）
//   url        选填，兼容旧版单链接字段
//   urlLabel   选填，兼容旧版单链接文字
window.PROJECTS_DATA = {
  projects: [
    {
      title: 'InterviewReplay',
      subtitle: '面试录音结构化复盘与个人知识沉淀工具',
      type: '全栈项目',
      status: '进行中 · 准备开源',
      period: '2026',
      summary:
        '面向技术岗求职者的面试录音复盘工具，将几十分钟的面试录音转化为可精准回听、可人工校对、可结构化复盘并一键导出 Markdown 的个人面试档案。',
      highlights: [
        {
          label: '自动成稿与校对',
          text: '上传面试录音后自动区分面试官与候选人，并对口语和专业术语做初步纠偏；同时保留原始逐字稿，支持随时人工修订而不改乱原记录。',
        },
        {
          label: '问答拆解与精准回听',
          text: '自动从冗长对话中提炼出结构化问答，点击任意问题或逐字稿即可跳回对应原声片段，重点复盘追问与卡壳点，告别反复拖进度条。',
        },
        {
          label: '档案管理与知识沉淀',
          text: '按场次统一管理面试记录与复盘状态，支持彻底清理隐私录音，复盘完成后一键导出 Markdown，直接沉淀进个人笔记库。',
        },
      ],
      tags: ['Java 21', 'Spring Boot 3', 'Vue 3', 'TypeScript', 'MySQL 8', 'FFmpeg', 'ASR / LLM'],
      links: [
        {
          label: 'GitHub',
          url: 'https://github.com/TomorrowlandD/InterviewReplay',
          primary: true,
        },
        {
          label: '在线 Demo',
          url: './demos/interview-replay/index.html',
          primary: false,
          newTab: true,
        },
        // { label: '架构笔记', url: './posts/xxx.html', primary: false },
      ],
      images: [
        {
          src: './figures/interview-replay-detail.png',
          alt: '面试复盘详情页（音文三向联动）',
          caption: '复盘详情页 · 音文三向联动与双模式校对',
        },
        {
          src: './figures/interview-replay-list.png',
          alt: '面试档案列表页',
          caption: '面试档案列表与异步任务状态追踪',
        },
      ],
      url: './projects.html',
      urlLabel: '项目详情',
    },
  ],
};
