# 本地虚拟预览

`preview/` 目录用于在不影响线上站点的前提下，本地测试文章排版、分页效果或页面样式。

- **`preview/`**：存放可长期保留的测试素材（虚拟文章、覆盖文件等）。
- **`preview/output/`**：存放生成的预览站点（已被 Git 忽略）。**请勿直接修改此目录下的生成文件**，所有改动都应在素材目录中进行。

## 快速开始

1. **生成预览站点**

   在项目根目录运行：

   ```bash
   python scripts/build.py --preview --preview-posts 75
   ```

   - `--preview-posts <N>`：在“临时预览”分类下自动生成 `N` 篇测试文章（用于测试分页，支持任意非负整数）。
   - 如果只需测试自己准备的素材，直接运行 `python scripts/build.py --preview` 即可。

2. **查看预览效果**

   - **直接打开**：在文件管理器中双击 `preview/output/blog.html`。
   - **本地服务（推荐）**：启动静态服务器检查页面与路径状态：

     ```bash
     python -m http.server 9001 --bind 127.0.0.1 --directory preview/output
     ```

     随后在浏览器访问 `http://127.0.0.1:9001/blog.html`。

   > 修改、重命名或删除测试素材后，重新执行预览构建命令并刷新页面，文章索引与对应页面会自动同步更新。

## 添加自定义测试素材

- **虚拟文章（`preview/posts/`）**
  - 按 `content/posts/` 的格式添加 Markdown 文件，且需设置 `draft: false` 才会出现在预览列表中。
  - `slug` 不能与正式文章或自动生成的分页测试文章重复。
  - 此目录下的文章仅用于本地预览，不会进入正式构建。
- **页面、样式或数据覆盖（`preview/overrides/`）**
  - 按站点输出路径放入同名文件即可覆盖预览结果，仅对 `preview/output/` 生效。
  - 示例：放入 `preview/overrides/projects-data.js` 可替换预览版的项目数据；放入 `preview/overrides/blog.html` 可试验新的博客布局。

## 注意事项

- **与正式环境隔离**：正式构建仍使用 `python scripts/build.py`（输出至 `site/`）。GitHub Pages 工作流只执行正式构建，完全不会读取 `preview/`。
- **隐私安全**：`preview/` 中的测试素材如果提交到公开的 GitHub 仓库，同样会对外可见，请勿在其中存放任何私人或敏感信息。
