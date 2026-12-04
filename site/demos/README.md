# 静态在线 Demo 产物目录（`site/demos/`）

本目录存放各项目的**纯前端静态可交互 Demo** 构建产物，由个人主页现有的 GitHub Pages 工作流（`.github/workflows/pages.yml`）随 `site/` 一并发布。

- 本目录**不是** `scripts/build.py` 生成的产物，不会被 `build.py` 清理或覆盖。
- 严禁向本目录放入任何真实密钥、后端配置或未脱敏的真实个人数据。

---

## InterviewReplay（`site/demos/interview-replay/`）

- **源码仓库**：`/home/tomorrowland/projects/InterviewReplay`（私有仓库，仅导出前端静态 Demo 产物）
- **访问入口**：`./demos/interview-replay/index.html`（在 `site/projects-data.js` 中挂载为「在线 Demo ↗」）
- **构建原理**：通过 `npm run build:demo` 注入 `VITE_USE_MOCK=true` 与 `VITE_BASE_URL=./`，开启内存态脱敏 Mock 数据、浏览器端合成测试音频、Hash 路由（防止子路径刷新 404），并锁定为只读「在线 Demo 模式」。

### 后续如何快速更新（给用户与后续 Agent）

当 `InterviewReplay/frontend` 的界面、交互或 `src/api/mockStore.ts` 样例数据有更新时，执行以下**一条命令**即可完成重建与全量替换（会先清空旧的带 hash 的 `assets/`，避免历史产物堆积）：

```bash
cd /home/tomorrowland/projects/InterviewReplay/frontend \
  && npm run build:demo \
  && rm -rf /home/tomorrowland/projects/Personal_Hompage/site/demos/interview-replay \
  && mkdir -p /home/tomorrowland/projects/Personal_Hompage/site/demos/interview-replay \
  && cp -r dist/* /home/tomorrowland/projects/Personal_Hompage/site/demos/interview-replay/
```

更新完成后，回到个人主页仓库执行正式构建并检查变更：

```bash
cd /home/tomorrowland/projects/Personal_Hompage \
  && python3 scripts/build.py \
  && git status --short
```

### 更新前核对清单
1. 确认 `site/demos/interview-replay/index.html` 中的资源路径为相对路径 `./assets/...`（而不是 `/assets/...`）。
2. 如 `InterviewReplay` 界面有较大视觉改版，可同步更新 `site/figures/interview-replay-detail.png` 与 `site/figures/interview-replay-list.png`。
3. 如未来 `InterviewReplay` 转为公开仓库并启用独立 GitHub Pages，可将 `site/projects-data.js` 中的 `在线 Demo` 链接改回外链并删除 `site/demos/interview-replay/` 目录。
