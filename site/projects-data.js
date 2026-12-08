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
        '面向求职与推免面试场景的录音结构化复盘平台，支持长录音可靠上传、多人语音转写与说话人分离、AI 初步校对与人工精校、结构化问答提取、音频 / 逐字稿 / 问答三向联动及 Markdown 导出。',
      highlights: [
        {
          label: '多场景适配与多人成稿校对',
          text: '支持技术求职与推免面试双场景，上传录音后自动完成多人语音转写、说话人分离与 AI 初步校对，并保留原始逐字稿，支持人工角色映射与逐字稿精校。',
        },
        {
          label: '场景化问答拆解与三向联动',
          text: '人工精校后按场景提取结构化问答，支持播放器、逐字稿与问答卡片三向联动回听，点击任意问题或段落即可精准跳转原声片段。',
        },
        {
          label: '高可靠链路与知识沉淀',
          text: '内置大文件分片直传、内容级去重与三级产物复用及阶段级断点恢复，复盘完成后一键导出 Markdown，并支持彻底清理隐私录音。',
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
