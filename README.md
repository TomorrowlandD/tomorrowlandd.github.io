# xkgc__ 个人主页

本站使用静态 HTML、CSS 和 JavaScript，博客由 Python 从 Markdown 构建，无需数据库或常驻服务器。[线上主页](https://tomorrowlandd.github.io/)

## 从这里开始

| 想做什么 | 从哪里开始 |
| --- | --- |
| 改首页文字或按钮 | [pages/index.html](pages/index.html)（改完运行 `python scripts/build.py`） |
| 改全站统一导航栏或页脚 | [templates/partials/header.html](templates/partials/header.html)、[templates/partials/footer.html](templates/partials/footer.html) |
| 改首页配色、排版或交互 | [site/home.css](site/home.css)、[site/home.js](site/home.js) |
| 改全站基础排版、导航样式或深色配色 | [site/base.css](site/base.css)、[site/dark-theme.css](site/dark-theme.css) |
| 改全站快速检索、图片灯箱或邮箱复制 | [site/quick-search.js](site/quick-search.js)、[site/lightbox.js](site/lightbox.js)、[site/email-copy.js](site/email-copy.js) |
| 更新开源贡献（DeepTutor 等） | [开源数据](site/opensource-data.js)、[渲染与图解](site/opensource.js)、[样式](site/opensource.css) |
| 改个人经历或网页配图 | [pages/about.html](pages/about.html)、[site/figures/](site/figures/) |
| 更新项目或论文 | [项目数据](site/projects-data.js)、[论文数据](site/publications-data.js) |
| 写博客或修改分类 | 在 [content/posts/](content/posts/) 编辑 Markdown，见[博客维护说明](#博客维护说明) |
| 改博客列表或系列卡片 | [页面结构](pages/blog.html)、[样式](site/blog.css)、[筛选与分页](site/blog.js) |
| 改文章阅读页 | [文章模板](templates/article.html)、[阅读样式](site/article.css)、[目录与阅读进度](site/article.js) |
| 调整 Agent 系列顺序和路径短标题 | [构建脚本](scripts/build.py) 中的 `AGENT_READING_ORDER` |

## 正式站点与设计预览

| 目录 | 用途 |
| --- | --- |
| [pages/](pages/) & [templates/](templates/) | 顶层页面源码、公共页头/页脚/检索壳层（`templates/partials/`）与文章阅读模板。修改页面结构请在这里编辑，再运行构建脚本。 |
| [site/](site/) | 正式网站目录，也是 GitHub Pages 的发布内容。样式（`*.css`）、脚本与数据（`*.js`）及配图（`figures/`）在这里直接编辑；顶层 `site/*.html`、`site/posts/`、`site/blog-data.js` 与 `site/images/` 均由构建脚本生成，不要直接手改。 |
| `preview/ideas/` | 收集设计想法、参考图和草图（除说明文档外已由 Git 忽略）。可以按想法分文件夹，构建脚本不会读取这里的素材。 |
| `preview/posts/` | 放本地测试文章，格式与正式文章相同。预览构建会同时读取正式文章和测试文章。 |
| `preview/overrides/` | 放要试用的页面、样式或数据文件。按站点里的相对路径组织，例如 `preview/overrides/blog.css` 会覆盖预览版的 `blog.css`。 |
| `preview/output/` | 生成的预览网站，已被 Git 忽略。打开其中的 `index.html` 或 `blog.html` 看效果。需要保留的试改写在源文件里，重新构建会覆盖对应的生成文件。 |

测试分页时可额外生成“临时预览”分类的虚拟文章。预览构建命令、参数和本地访问方式见[独立预览说明](preview/README.md)。设计确认后，将选定的修改合入正式源码。正式发布使用 `site/`。

## 本地构建与预览

在项目根目录运行以下命令。使用与发布工作流一致的 Python 3.13 可复现其 Python 版本。

首次安装[构建依赖](requirements.txt)：

```bash
python -m pip install -r requirements.txt
```

首次预览，以及修改页面源码、模板、样式/脚本、文章或系列顺序后，运行正式构建：

```bash
python scripts/build.py
```

构建会从 `pages/*.html` 和 `templates/partials/` 渲染顶层 `site/*.html`，写入 `site/posts/` 和 `site/blog-data.js`，将 `content/images/` 复制到 `site/images/`，并为静态资源链接自动追加 `?v=<hash>` 缓存标记。其中 `site/posts/`、`site/blog-data.js` 和 `site/images/` 由 Git 忽略；删除原稿、更改 slug 或将文章转回草稿后，构建会清理失效的文章 HTML。

双击[首页](site/index.html)或[博客页](site/blog.html)即可浏览。要验证分页网址、刷新或浏览器前进后退，可启动静态服务器，再打开[本地首页](http://127.0.0.1:9000/)。结束时按 Ctrl+C 停止服务。

```bash
python -m http.server 9000 --bind 127.0.0.1 --directory site
```

需要检查全站导航时，在构建后运行[导航检查脚本](scripts/test-navigation.py)。它使用本机 Chrome 和额外的 Python 包 `websocket-client`，可用环境变量 `CHROME_PATH` 指定浏览器路径。

```bash
python -m pip install websocket-client
python scripts/test-navigation.py
```

## 博客维护说明

### 新增或修改文章

复制 [Markdown 文章模板](content/posts/_article-template.md) 到同一目录，例如另存为 `content/posts/agent-basics.md`。在文件开头填写 YAML 元信息，随后撰写正文。

```markdown
---
title: "我的 Agent 学习笔记"
date: "2026-10-19"
category: "Agent"
tags: ["Agent", "学习笔记"]
slug: "agent-basics"
draft: false
---

## 开始

这里写正文。
```

| 字段 | 填写规则 |
| --- | --- |
| `title`、`category` | 必填的非空文本。每篇文章属于一个分类。修改 `category` 后重新构建即可移动文章。分类从已发布文章汇总，`Agent` 作为默认分类保留。 |
| `date` | 必填，使用有效的 `YYYY-MM-DD` 日期。 |
| `slug` | 决定文章地址，例如 `/posts/agent-basics.html`。省略时使用不含扩展名的 Markdown 文件名。只能用小写英文字母、数字和分隔它们的单个连字符，在同一次构建的已发布文章中须唯一。发布后宜保持稳定，以免旧链接失效。 |
| `tags` | 可选的字符串列表，可省略或写为 `[]`。标签参与博客搜索。 |
| `draft` | 布尔值，省略时默认为 `false`。模板默认为 `true`，准备发布时改成 `false` 并重新构建。草稿不生成页面，也不进入索引。推送到公开仓库的 Markdown 原稿仍然公开。 |

文章图片放在 `content/images/`。例如原图是 `content/images/diagram.png`，正文中写 `![示意图](../images/diagram.png)`，生成的文章页即可按相对路径加载它。文章目录从正文的二级、三级标题生成，阅读页随滚动更新当前章节和阅读进度。

### 文章排序与系列导航

[构建脚本](scripts/build.py)先将已发布文章按日期从新到旧排列，再按以下规则生成索引和文末链接：

- **“全部文章”与首页。** 保留按日期排出的各分类位置，只把 `Agent` 分类所占的位置依次填入按系列顺序排好的 Agent 文章。其他分类的文章保留原位。首页“笔记与思考”取同一索引的前几篇。
- **Agent 阅读顺序。** `AGENT_READING_ORDER` 仅作用于 `category` 为 `Agent` 的文章。字典的键是 slug，键的排列顺序是推荐顺序，值是卡片上的短标题。未列入字典的 Agent 文章接在已配置文章之后，彼此按日期从新到旧排列，卡片使用文章完整标题。草稿和缺少对应已发布文章的条目不会出现在路径中。
- **系列卡片与文末导航。** 选中 Agent 分类且有已发布文章时，卡片展示该分类的完整阅读路径，“从第 1 篇开始阅读”指向路径首篇。文章底部的“上一篇”和“下一篇”都在同一分类内跳转。Agent 沿用推荐顺序，其他分类沿用日期倒序。首尾只显示可用方向，单篇分类只保留返回博客列表的入口。

### 搜索、分页与可分享的网址

博客列表一次加载文章元信息，打开文章时才加载正文。搜索匹配标题和标签，英文不区分大小写。用空格分隔多个关键词时，每个词都须匹配。可以将搜索与分类组合，也可以清空搜索或恢复“全部文章”。

筛选针对完整列表，筛选完再分页，修改搜索词或分类会回到第一页。每页容量由 [site/blog.js](site/blog.js) 的 `pageSize` 设置。跨页时可用页码、上一页和下一页。只有一页或无结果时隐藏分页控件，无匹配时显示空状态。重新构建后，列表、分类计数和页数会随文章自动更新。

网址用 `page`、`category`、`q` 保存页码、分类和搜索词，例如 `blog.html?page=2&category=Agent&q=工具`。刷新或分享链接可恢复筛选状态，浏览器前进、后退可恢复之前的分类和页码。输入搜索词只更新当前历史记录。无效页码回到第一页，超出范围则显示最后一页，未知分类回到“全部文章”。直接打开本地 HTML 时，部分浏览器会限制网址更新，页面内筛选和翻页仍可用。

## 发布与博客园同步

**GitHub Pages。** 仓库在 **Settings → Pages → Build and deployment → Source** 中使用 **GitHub Actions**。推送到 `main` 后，[发布工作流](.github/workflows/pages.yml)会安装依赖、执行正式构建并发布 `site/`。可在[仓库 Actions](https://github.com/TomorrowlandD/tomorrowlandd.github.io/actions) 查看构建与部署结果。

**博客园。** 手动复制同一份 Markdown 到博客园，检查排版后发表。使用本地相对路径的图片需在博客园上传并替换链接，或使用两个站点都能访问的绝对图片网址。本站构建和 Pages 发布无需博客园账号或令牌。
