# AGENTS.md

纯静态个人主页与博客（HTML/CSS/JS + Python `scripts/build.py`），无后端/数据库，GitHub Actions（Python 3.13）自动构建并发布 `site/`。

## 目录边界与禁区

* **禁止直接编辑生成产物**（重新构建会被覆盖）：

  * `site/*.html`（由 `pages/*.html` + `templates/partials/` 生成）

  * `site/posts/`、`site/blog-data.js`、`site/images/`

  * `preview/output/`

* **正式站点源码**：

  * 页面源码与公共壳层：`pages/*.html`、`templates/partials/*.html`、`templates/article.html`

  * 样式、脚本与数据：`site/*.css`、`site/*.js`（含 `opensource-data.js`、`projects-data.js`、`publications-data.js`、`quick-search.js`、`lightbox.js`）及 `site/figures/`

  * 博客原稿与配图：`content/posts/*.md`、`content/images/`（正文中用 `../images/<name>` 引用）

* **设计试改隔离**：

  * 仅做试验性改动时，将覆盖文件按 `site/` 相对路径放入 `preview/overrides/`，测试文章放 `preview/posts/`，参考图放 `preview/ideas/`（构建脚本不读取）；确认后再合入正式源码。

* **隐私边界**：本仓库为公开仓库，不要在 `draft: true` 草稿或 `preview/` 中写入敏感/私人信息。

## 关键耦合与不变量

* **Agent 排序与导航（`scripts/build.py`）**：

  * `AGENT_READING_ORDER`（`slug -> 短标题`）仅作用于 `category: "Agent"` 的已发布文章，同时驱动：全部文章与首页（保留日期倒序的分类槽位，仅将 Agent 槽位按该顺序填入）、Agent 系列卡片与“从第 1 篇开始阅读”、文章底部同分类上下篇导航。

  * 未列入的 Agent 文章排在已配置项之后（按日期倒序，使用完整标题）；其他分类保持日期倒序。

* **Frontmatter 约束**：

  * `title`、`category` 非空；`date` 为 `YYYY-MM-DD`；`slug` 仅限小写字母、数字和单个连字符且同次构建内唯一（省略时取文件名，发布后勿随意改动）；`draft` 省略时默认 `false`。

  * 删稿、改 `slug` 或转草稿后，`build.py` 会自动清理失效 HTML。

* **数据驱动板块与公共壳层**：

  * **公共壳层**：所有顶层页面（`pages/*.html`）与文章模板（`templates/article.html`）共用 `templates/partials/{theme-init,header,footer,quick-search}.html`，由 `scripts/build.py` 拼装并追加 `?v=hash`（跳过 `site/demos/`）。全站统一 6 项导航（`Open Source`、`Projects`、`Blog`、`Publications`、`About`、`Contact`），左上角 `xk_ xkgc__` 回首页。修改任何页面、样式、脚本或数据后须运行 `python scripts/build.py`。

  * **Open Source（`site/opensource-data.js` + `site/opensource.js`）**：主力项目放 `repositories[]`（新增第 2+ 个项目时自动渲染顶部项目切换胶囊并更新首页汇总卡；PR 卡片省略 `visual` 即不显示图解区；`opensource.js` 支持带 6h `localStorage` 缓存的 GitHub Stars/Forks 实时同步并回退至静态值），零散社区 PR 放 `miscPrs[]`（自动渲染底部紧凑列表）。`status` 严格区分 `merged` / `approved` / `open`，对外文案不使用内部评级词（如“S 级”），不将 `approved` 表述为已合入。

  * **Projects / Publications**：分别由 `site/projects-data.js`、`site/publications-data.js` 驱动首页与独立页；图片放大统一使用 `site/lightbox.js`（触发按钮加 `data-lightbox-trigger`）；全局 `Ctrl K` 检索由 `site/quick-search.js` 驱动（使用 `#quick-search-input`，避免与 `blog.html` 的 `#search-input` 冲突）。

* **博客列表与详情交互**：

  * `site/blog.js`：控制 `pageSize`、标题+标签搜索（空格多词 AND、英文不区分大小写）、先筛选后分页，以及 `page`/`category`/`q` URL 状态同步与异常回退（无效页码→第 1 页、超界→末页、未知分类→全部文章），需保持 `file://` 下页面内筛选翻页可用。

  * `site/article.js`：基于正文 `h2`/`h3` 自动生成目录并更新阅读进度。

## 修改后验证

* **验证方式限制**：除非用户明确要求，每次修改后**不要**使用 OCR、截图识别，或自行逐页访问/抓取 HTML 等方式验证效果；仅通过代码检查与下方对应脚本完成验证即可。

* 修改文章、图片、模板或构建脚本后，必须运行正式构建：

  ```bash
  python scripts/build.py
  ```

* 修改 `preview/` 测试素材或覆盖文件后，运行预览构建（测试分页可追加 `--preview-posts 75`）：

  ```bash
  python scripts/build.py --preview
  ```

* 修改页面结构、链接或路由后，运行全站导航检查（需本机 Chrome 和 `websocket-client`，可用 `CHROME_PATH` 指定浏览器）：

  ```bash
  python scripts/test-navigation.py
  ```