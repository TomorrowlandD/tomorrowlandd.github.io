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
      subtitle: '面向求职与推免面试的 AI 结构化复盘平台',
      type: '全栈项目',
      status: '开源维护中',
      period: '2026',
      summary:
        '将长面试录音整理为可检索的复盘文档：自动完成多人转写与角色区分，经人工校对后生成整场摘要与结构化问答，支持音文锚点跳转和 Markdown 导出。',
      highlights: [
        {
          label: '多人转写与人工精校',
          text: '适配技术求职与推免面试，上传后自动完成多人转写、说话人分离和初步校对，保留原始逐字稿，支持手动修正角色与文本。',
        },
        {
          label: '摘要与问答音文联动',
          text: '校对后并行生成整场摘要（章节时间轴、核心考点）与结构化问答，点击任意章节或问答可跳转到对应录音位置。',
        },
        {
          label: '可靠上传与数据清理',
          text: '支持大文件分片直传、异步任务去重与阶段级断点恢复，保护人工修订内容，支持导出 Markdown 及彻底删除录音。',
        },
      ],
      tags: ['Java 21', 'Spring Boot 3', 'Vue 3', 'MySQL 8', 'Redis / Redisson', 'RocketMQ', 'FFmpeg', 'ASR / LLM'],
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
          src: './figures/interview-replay-detail.jpg',
          alt: '面试复盘详情页（问答复盘与音文联动）',
          caption: '问答复盘 · 推免面试与音文三向联动',
        },
        {
          src: './figures/interview-replay-summary.jpg',
          alt: '面试复盘详情页（智能摘要）',
          caption: '智能摘要 · 动态章节、核心考点与复习线索',
        },
        {
          src: './figures/interview-replay-list.jpg',
          alt: '面试档案列表页（多场景筛选与分页管理）',
          caption: '档案列表 · 求职 / 推免多场景筛选与批量管理',
        },
        {
          src: './figures/interview-replay-create.jpg',
          alt: '三场景快捷新建面试弹窗',
          caption: '快捷建档 · 技术求职、推免学院面与导师面模板',
        },
      ],
      url: './projects.html',
      urlLabel: '项目详情',
    },
  ],
};
