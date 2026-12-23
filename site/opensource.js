(() => {
  'use strict';

  const data = window.OPENSOURCE_DATA;
  if (!data || !Array.isArray(data.repositories) || !data.repositories.length) return;

  const repos = data.repositories;
  const primaryRepo = repos[0];

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function createSvg(tag, attrs = {}) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, String(v)));
    return node;
  }

  function formatMetricCount(num) {
    if (!Number.isFinite(num) || num < 0) return '';
    if (num >= 1000) return `${(Math.floor(num / 100) / 10).toFixed(1)}k+`;
    return String(num);
  }

  // 静默拉取 GitHub 公开 API 实时 Stars/Forks（带 6 小时本地缓存，失败静默保持静态兜底值）
  const LIVE_CACHE_TTL_MS = 6 * 60 * 60 * 1000;
  function syncLiveRepoStats(repo, onUpdate) {
    if (!repo || !/^[^/\s]+\/[^/\s]+$/.test(repo.name)) return;
    const cacheKey = `os-live-stats:${repo.name}`;
    try {
      const raw = localStorage.getItem(cacheKey);
      if (raw) {
        const cached = JSON.parse(raw);
        if (cached && typeof cached.stars === 'number' && typeof cached.forks === 'number'
            && Date.now() - cached.ts < LIVE_CACHE_TTL_MS) {
          onUpdate(formatMetricCount(cached.stars), formatMetricCount(cached.forks));
          return;
        }
      }
    } catch {}

    if (typeof fetch !== 'function' || location.protocol === 'file:') return;
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 4500) : null;
    fetch(`https://api.github.com/repos/${repo.name}`, {
      headers: { Accept: 'application/vnd.github+json' },
      signal: controller ? controller.signal : undefined,
    })
      .then(res => (res.ok ? res.json() : null))
      .then(info => {
        if (!info || typeof info.stargazers_count !== 'number' || typeof info.forks_count !== 'number') return;
        try {
          localStorage.setItem(cacheKey, JSON.stringify({
            stars: info.stargazers_count,
            forks: info.forks_count,
            ts: Date.now(),
          }));
        } catch {}
        onUpdate(formatMetricCount(info.stargazers_count), formatMetricCount(info.forks_count));
      })
      .catch(() => {})
      .finally(() => { if (timer) clearTimeout(timer); });
  }

  // 1. 首页双核成果卡（Featured Work -> Open Source 卡片）动态填充
  const homeCard = document.getElementById('opensource-home-card');
  if (homeCard) {
    const titleEl = homeCard.querySelector('.featured-title');
    const statsEl = homeCard.querySelector('[data-os-stats]');
    const summaryEl = homeCard.querySelector('[data-os-summary]');
    const metricsEl = homeCard.querySelector('[data-os-metrics]');

    const totalPrs = repos.reduce((sum, r) => sum + (r.metrics?.totalPrs || 0), 0) + (data.miscPrs?.length || 0);
    const mergedPrs = repos.reduce((sum, r) => sum + (r.metrics?.mergedPrs || 0), 0)
      + (data.miscPrs || []).filter(p => p.status === 'merged').length;
    const approvedPrs = repos.reduce((sum, r) => sum + (r.metrics?.approvedPrs || 0), 0)
      + (data.miscPrs || []).filter(p => p.status === 'approved').length;

    if (titleEl && repos.length > 1) {
      titleEl.textContent = `${primaryRepo.name} 等 ${repos.length} 个开源项目`;
    }
    const renderHomeStats = starsText => {
      if (!statsEl) return;
      statsEl.textContent = repos.length === 1
        ? `${starsText} Stars · ${totalPrs} PRs (${mergedPrs} Merged · ${approvedPrs} Approved)`
        : `${repos.length} 个主力仓库 · 累计 ${totalPrs} PRs (${mergedPrs} Merged · ${approvedPrs} Approved)`;
    };
    renderHomeStats(primaryRepo.metrics.stars);
    if (repos.length === 1) {
      syncLiveRepoStats(primaryRepo, starsText => {
        if (starsText) renderHomeStats(starsText);
      });
    }
    if (summaryEl) {
      summaryEl.textContent = primaryRepo.homeSummary;
    }
    if (metricsEl && Array.isArray(primaryRepo.homeMetrics)) {
      metricsEl.replaceChildren();
      primaryRepo.homeMetrics.forEach(item => {
        const chip = el('div', 'featured-metric');
        chip.append(
          el('strong', 'featured-metric-val mono', item.value),
          el('span', 'featured-metric-label', item.label),
        );
        metricsEl.append(chip);
      });
    }
  }

  // 2. Open Source 独立页渲染
  const showcase = document.getElementById('opensource-showcase');
  if (!showcase) return;

  // 2.1 内联轻量可视化生成器（全部使用 CSS 变量，亮暗主题无缝适配）
  function buildVisual(kind) {
    const wrap = el('div', 'os-visual');

    if (kind === 'postprocess-flow') {
      const title = el('div', 'os-visual-title mono', 'VISUAL · 双通道分流与混合负载实测降幅');
      const grid = el('div', 'os-vis-split');

      const flow = el('div', 'os-flow-box');
      const beforeRow = el('div', 'os-flow-row os-flow-before');
      beforeRow.append(
        el('span', 'os-flow-tag mono', 'Before'),
        el('span', 'os-flow-text', '有效 + 报错 + 重复 → 全部调 LLM 摘要 → 写入正式 [CIT] 引用'),
      );
      const afterOk = el('div', 'os-flow-row os-flow-ok');
      afterOk.append(
        el('span', 'os-flow-tag mono', 'After · OK'),
        el('span', 'os-flow-text', '有效结果 → LLM 摘要 + 校验登记 [CIT] + UsageTracker 计费'),
      );
      const afterErr = el('div', 'os-flow-row os-flow-skip');
      afterErr.append(
        el('span', 'os-flow-tag mono', 'After · Skip'),
        el('span', 'os-flow-text', '报错 / 重复 / 跳过 → 零摘要、零引用，原始诊断直接还给模型纠错'),
      );
      flow.append(beforeRow, afterOk, afterErr);

      const bars = el('div', 'os-bars');
      [
        { label: 'LLM 调用量', before: '20 次', after: '10 次', pct: 50, delta: '-50.0%' },
        { label: '总 Token', before: '8,203', after: '4,419', pct: 53.9, delta: '-46.1%' },
        { label: '后处理均值', before: '4.60s', after: '2.34s', pct: 50.9, delta: '-49.1%' },
      ].forEach(row => {
        const item = el('div', 'os-bar-item');
        const head = el('div', 'os-bar-head');
        head.append(
          el('span', 'os-bar-label', row.label),
          el('span', 'os-bar-nums mono', `${row.before} → ${row.after} (${row.delta})`),
        );
        const track = el('div', 'os-bar-track');
        const fill = el('span', 'os-bar-fill');
        fill.style.width = `${row.pct}%`;
        track.append(fill);
        item.append(head, track);
        bars.append(item);
      });

      grid.append(flow, bars);
      wrap.append(title, grid);
      return wrap;
    }

    if (kind === 'gantt-scheduler') {
      const title = el('div', 'os-visual-title mono', 'VISUAL · 3 并发槽位调度对比（最小算例 [1, 1.2, 5, 1.1, 1.3]s）');
      const svg = createSvg('svg', { viewBox: '0 0 640 198', class: 'os-svg', role: 'img', 'aria-label': '固定批次屏障与动态滑动窗口甘特对比图' });

      const addText = (x, y, txt, cls = 'svg-label', anchor = 'start') => {
        const t = createSvg('text', { x, y, class: cls, 'text-anchor': anchor });
        t.textContent = txt;
        svg.append(t);
      };
      const addRect = (x, y, w, h, cls, rx = 4) => {
        svg.append(createSvg('rect', { x, y, width: w, height: h, rx, class: cls }));
      };

      // Scale: 0..6.5s -> x = 96..616 (80px per sec)
      const ox = 96;
      const sx = 80;

      // Before section
      addText(8, 22, 'Before · 整批屏障（总耗时 6.3s）', 'svg-heading');
      addText(8, 44, 'Slot 1', 'svg-muted');
      addText(8, 66, 'Slot 2', 'svg-muted');
      addText(8, 88, 'Slot 3', 'svg-muted');

      // Slot 1: B1(0..1), idle(1..5), B4(5..6.1)
      addRect(ox, 31, 1 * sx, 16, 'svg-bar-ok');
      addText(ox + 6, 43, 'B1', 'svg-bar-txt');
      addRect(ox + 1 * sx + 2, 31, 4 * sx - 4, 16, 'svg-bar-idle');
      addText(ox + 3 * sx, 43, '空等 4.0s', 'svg-idle-txt', 'middle');
      addRect(ox + 5 * sx, 31, 1.1 * sx, 16, 'svg-bar-accent');
      addText(ox + 5 * sx + 6, 43, 'B4', 'svg-bar-txt');

      // Slot 2: B2(0..1.2), idle(1.2..5), B5(5..6.3)
      addRect(ox, 53, 1.2 * sx, 16, 'svg-bar-ok');
      addText(ox + 6, 65, 'B2', 'svg-bar-txt');
      addRect(ox + 1.2 * sx + 2, 53, 3.8 * sx - 4, 16, 'svg-bar-idle');
      addText(ox + 3.1 * sx, 65, '空等 3.8s', 'svg-idle-txt', 'middle');
      addRect(ox + 5 * sx, 53, 1.3 * sx, 16, 'svg-bar-accent');
      addText(ox + 5 * sx + 6, 65, 'B5', 'svg-bar-txt');

      // Slot 3: B3(0..5)
      addRect(ox, 75, 5 * sx, 16, 'svg-bar-slow');
      addText(ox + 8, 87, 'B3（慢任务 5.0s）', 'svg-bar-txt');

      // Barrier line at 5.0s
      svg.append(createSvg('line', { x1: ox + 5 * sx, y1: 28, x2: ox + 5 * sx, y2: 96, class: 'svg-rule-dashed' }));

      // After section
      addText(8, 122, 'After · 动态滑动窗口（总耗时 5.0s，-20.6%）', 'svg-heading-sage');
      addText(8, 144, 'Slot 1', 'svg-muted');
      addText(8, 166, 'Slot 2', 'svg-muted');
      addText(8, 188, 'Slot 3', 'svg-muted');

      // Slot 1: B1(0..1), B4(1..2.1)
      addRect(ox, 131, 1 * sx, 16, 'svg-bar-ok');
      addText(ox + 6, 143, 'B1', 'svg-bar-txt');
      addRect(ox + 1 * sx + 2, 131, 1.1 * sx, 16, 'svg-bar-sage');
      addText(ox + 1 * sx + 8, 143, 'B4 补位', 'svg-bar-txt');

      // Slot 2: B2(0..1.2), B5(1.2..2.5)
      addRect(ox, 153, 1.2 * sx, 16, 'svg-bar-ok');
      addText(ox + 6, 165, 'B2', 'svg-bar-txt');
      addRect(ox + 1.2 * sx + 2, 153, 1.3 * sx, 16, 'svg-bar-sage');
      addText(ox + 1.2 * sx + 8, 165, 'B5 补位', 'svg-bar-txt');

      // Slot 3: B3(0..5)
      addRect(ox, 175, 5 * sx, 16, 'svg-bar-slow');
      addText(ox + 8, 187, 'B3（慢任务 5.0s）', 'svg-bar-txt');

      // Finish marker 5.0s vs 6.3s
      svg.append(createSvg('line', { x1: ox + 5 * sx, y1: 128, x2: ox + 5 * sx, y2: 194, class: 'svg-rule-sage' }));
      addText(ox + 5 * sx + 6, 144, '5.0s 结束', 'svg-heading-sage');

      wrap.append(title, svg);
      return wrap;
    }

    if (kind === 'subagent-lock') {
      const title = el('div', 'os-visual-title mono', 'VISUAL · 服务层分片锁协调三入口（不阻塞无关并行工具）');
      const svg = createSvg('svg', { viewBox: '0 0 640 162', class: 'os-svg', role: 'img', 'aria-label': 'SubAgent 三入口经分片异步锁进入临界区，无关工具保持并行' });

      const box = (x, y, w, h, titleTxt, subTxt, cls = 'svg-node') => {
        svg.append(createSvg('rect', { x, y, width: w, height: h, rx: 8, class: cls }));
        const t1 = createSvg('text', { x: x + w / 2, y: y + (subTxt ? 19 : h / 2 + 4), class: 'svg-node-title', 'text-anchor': 'middle' });
        t1.textContent = titleTxt;
        svg.append(t1);
        if (subTxt) {
          const t2 = createSvg('text', { x: x + w / 2, y: y + 34, class: 'svg-node-sub', 'text-anchor': 'middle' });
          t2.textContent = subTxt;
          svg.append(t2);
        }
      };
      const line = (x1, y1, x2, y2, cls = 'svg-edge') => {
        svg.append(createSvg('line', { x1, y1, x2, y2, class: cls }));
      };

      // Left 3 entries
      box(8, 10, 152, 34, 'Chat consult_subagent', '', 'svg-node');
      box(8, 52, 152, 34, 'Sidebar 直连接口', '', 'svg-node');
      box(8, 94, 152, 34, 'Handoff 交接链路', '', 'svg-node');

      // Middle sharded lock (two clean lines so text never overflows box)
      svg.append(createSvg('rect', { x: 192, y: 28, width: 196, height: 82, rx: 8, class: 'svg-node-accent' }));
      const lockTitle = createSvg('text', { x: 290, y: 51, class: 'svg-node-title', 'text-anchor': 'middle' });
      lockTitle.textContent = 'session_lock(key)';
      const lockSub1 = createSvg('text', { x: 290, y: 72, class: 'svg-node-sub', 'text-anchor': 'middle' });
      lockSub1.textContent = '(loop, path, session_key)';
      const lockSub2 = createSvg('text', { x: 290, y: 91, class: 'svg-node-sub', 'text-anchor': 'middle' });
      lockSub2.textContent = 'refs 引用计数确定性回收';
      svg.append(lockTitle, lockSub1, lockSub2);

      // Right critical section
      box(418, 22, 214, 94, '原子临界区（串行）', '1. 预算检查 & 读权威 session_id', 'svg-node-sage');
      const extra1 = createSvg('text', { x: 525, y: 74, class: 'svg-node-sub', 'text-anchor': 'middle' });
      extra1.textContent = '2. 执行 backend.consult()';
      const extra2 = createSvg('text', { x: 525, y: 92, class: 'svg-node-sub', 'text-anchor': 'middle' });
      extra2.textContent = '3. 写回注册表 & finally 清理';
      svg.append(extra1, extra2);

      // Edges
      line(160, 27, 192, 54);
      line(160, 69, 192, 69);
      line(160, 111, 192, 84);
      line(388, 69, 418, 69, 'svg-edge-strong');

      // Bottom parallel bypass lane
      svg.append(createSvg('rect', { x: 8, y: 136, width: 624, height: 22, rx: 6, class: 'svg-bypass' }));
      const bypassTxt = createSvg('text', { x: 320, y: 151, class: 'svg-bypass-txt', 'text-anchor': 'middle' });
      bypassTxt.textContent = '同轮无关工具（web_search / rag）与不同会话走独立旁路，继续全并发执行 →';
      svg.append(bypassTxt);

      wrap.append(title, svg);
      return wrap;
    }

    if (kind === 'memory-chart') {
      const title = el('div', 'os-visual-title mono', 'VISUAL · Runner 内存分配峰值随单流输出量变化（tracemalloc）');
      const svg = createSvg('svg', { viewBox: '0 0 640 168', class: 'os-svg', role: 'img', 'aria-label': '优化前内存随输出量线性暴涨至98.3MB，优化后恒定156KB' });

      const addTxt = (x, y, txt, cls = 'svg-muted', anchor = 'start') => {
        const t = createSvg('text', { x, y, class: cls, 'text-anchor': anchor });
        t.textContent = txt;
        svg.append(t);
      };

      // Plot area: x=70..560, y=24..136 (height 112 -> 0..100 MB)
      const xPts = [110, 310, 520];
      const labels = ['1 MiB', '8 MiB', '32 MiB'];
      const beforeMB = [3.08, 24.59, 98.35];
      const yForMB = mb => 136 - (mb / 105) * 110;

      // Grid lines
      [0, 50, 100].forEach(mb => {
        const y = yForMB(mb);
        svg.append(createSvg('line', { x1: 68, y1: y, x2: 560, y2: y, class: 'svg-grid' }));
        addTxt(60, y + 4, `${mb} MB`, 'svg-muted', 'end');
      });

      // X axis labels
      xPts.forEach((x, i) => addTxt(x, 156, labels[i], 'svg-muted', 'middle'));

      // Before polyline (accent)
      const beforePath = xPts.map((x, i) => `${x},${yForMB(beforeMB[i]).toFixed(1)}`).join(' ');
      svg.append(createSvg('polyline', { points: beforePath, fill: 'none', class: 'svg-line-before' }));
      xPts.forEach((x, i) => {
        const y = yForMB(beforeMB[i]);
        svg.append(createSvg('circle', { cx: x, cy: y, r: 4.5, class: 'svg-dot-before' }));
        addTxt(x, y - 10, `${beforeMB[i].toFixed(1)} MB`, 'svg-val-before', 'middle');
      });

      // After flat polyline (sage, 0.156 MB)
      const yAfter = yForMB(0.156);
      const afterPath = xPts.map(x => `${x},${yAfter.toFixed(1)}`).join(' ');
      svg.append(createSvg('polyline', { points: afterPath, fill: 'none', class: 'svg-line-after' }));
      xPts.forEach(x => {
        svg.append(createSvg('circle', { cx: x, cy: yAfter, r: 4, class: 'svg-dot-after' }));
      });
      addTxt(532, yAfter - 8, 'After 恒定 156 KB', 'svg-heading-sage', 'end');
      addTxt(112, 24, 'Before · O(N) 全量缓冲', 'svg-val-before', 'start');

      wrap.append(title, svg);
      return wrap;
    }

    return wrap;
  }

  // 2.2 渲染单个主力仓库完整区块
  function renderRepoSection(repo, multiMode) {
    const section = el('section', 'os-repo-section');
    section.dataset.repoId = repo.id;

    // 仓库总览头卡
    const overview = el('div', 'os-repo-card');
    const repoHead = el('div', 'os-repo-head');
    const repoInfo = el('div', 'os-repo-info');
    const repoMeta = el('div', 'project-meta-row');
    repoMeta.append(
      el('span', 'project-badge project-badge-type', repo.badge || 'FLAGSHIP OPEN SOURCE'),
      el('span', 'project-period mono', `${repo.period} · 数据截至 ${data.updatedAt}`),
    );
    repoInfo.append(
      repoMeta,
      el('h2', 'os-repo-title', repo.name),
      el('p', 'os-repo-role', repo.role),
    );

    const repoActions = el('div', 'project-actions');
    const repoBtn = el('a', 'project-btn project-btn-primary', 'GitHub 仓库 ↗');
    repoBtn.href = repo.url;
    repoBtn.target = '_blank';
    repoBtn.rel = 'noopener noreferrer';
    const prsBtn = el('a', 'project-btn', '全部 PR 记录 ↗');
    prsBtn.href = repo.prsUrl;
    prsBtn.target = '_blank';
    prsBtn.rel = 'noopener noreferrer';
    repoActions.append(repoBtn, prsBtn);

    repoHead.append(repoInfo, repoActions);
    overview.append(repoHead, el('p', 'os-repo-tagline', repo.tagline));

    // 仓库规模 + PR 状态统计条（待审查为 0 时自动省略，保持简洁）
    const m = repo.metrics;
    const statsGrid = el('div', 'os-stats-grid');
    const statItems = [
      { value: m.stars, label: 'GitHub Stars', tone: '', liveKey: 'stars' },
      { value: m.forks, label: 'GitHub Forks', tone: '', liveKey: 'forks' },
      { value: String(m.totalPrs), label: '累计提交 PR', tone: '' },
      { value: String(m.mergedPrs), label: '已合入 Merged', tone: 'is-merged' },
      { value: String(m.approvedPrs), label: '已批准待合入 Approved', tone: 'is-approved' },
    ];
    if (m.openPrs > 0) {
      statItems.push({ value: String(m.openPrs), label: '待审查 Open', tone: 'is-open' });
    }
    const liveNodes = {};
    statItems.forEach(stat => {
      const cell = el('div', `os-stat-cell ${stat.tone}`.trim());
      const valNode = el('strong', 'os-stat-val mono', stat.value);
      if (stat.liveKey) liveNodes[stat.liveKey] = valNode;
      cell.append(valNode, el('span', 'os-stat-label', stat.label));
      statsGrid.append(cell);
    });
    syncLiveRepoStats(repo, (starsText, forksText) => {
      if (starsText && liveNodes.stars) liveNodes.stars.textContent = starsText;
      if (forksText && liveNodes.forks) liveNodes.forks.textContent = forksText;
    });
    overview.append(statsGrid);
    section.append(overview);

    // 代表性工程贡献区标题
    const highlights = repo.highlights || [];
    if (highlights.length) {
      const secHead = el('div', 'os-section-head');
      secHead.append(
        el('span', 'eyebrow', 'SELECTED ENGINEERING HIGHLIGHTS'),
        el('h3', 'os-section-title', multiMode ? `${repo.name} · 代表性工程贡献` : '代表性工程贡献'),
        el('p', 'os-section-desc', `选取 ${highlights.length} 项触及核心链路、具备明确设计取舍与可验证收益的代表性 PR 展开介绍，并如实标注当前状态。`),
      );
      section.append(secHead);

      const cardsList = el('div', 'os-cards');
      highlights.forEach((item, index) => {
        const card = el('article', 'os-card');
        card.id = item.id;

        const head = el('header', 'os-card-head');
        const headLeft = el('div', 'os-card-heading');
        const metaRow = el('div', 'project-meta-row');

        const indexTag = el('span', 'os-index mono', String(index + 1).padStart(2, '0'));
        const statusBadge = el('span', `os-status-badge os-status-${item.status}`);
        const dot = el('span', 'project-status-dot');
        dot.setAttribute('aria-hidden', 'true');
        statusBadge.append(dot, document.createTextNode(item.statusLabel));
        const modTag = el('span', 'os-module mono', item.module);

        metaRow.append(indexTag, statusBadge, modTag);
        headLeft.append(metaRow, el('h4', 'os-card-title', item.title));

        const actions = el('div', 'project-actions');
        const prLink = el('a', 'project-btn project-btn-primary', `PR #${item.prNumber} ↗`);
        prLink.href = item.prUrl;
        prLink.target = '_blank';
        prLink.rel = 'noopener noreferrer';
        actions.append(prLink);
        if (item.issueNumber && item.issueUrl) {
          const issueLink = el('a', 'project-btn', `Issue #${item.issueNumber} ↗`);
          issueLink.href = item.issueUrl;
          issueLink.target = '_blank';
          issueLink.rel = 'noopener noreferrer';
          actions.append(issueLink);
        }

        head.append(headLeft, actions);
        card.append(head);
        card.append(el('p', 'os-card-summary', item.summary));

        if (Array.isArray(item.metrics) && item.metrics.length) {
          const mGrid = el('div', 'os-metrics-grid');
          item.metrics.forEach(metric => {
            const box = el('div', 'os-metric-box');
            box.append(
              el('strong', 'os-metric-val mono', metric.value),
              el('span', 'os-metric-label', metric.label),
            );
            mGrid.append(box);
          });
          card.append(mGrid);
        }

        if (item.visual) {
          card.append(buildVisual(item.visual));
        }

        const details = el('details', 'os-review-details');
        details.append(el('summary', 'os-review-summary', '展开技术细节与验证记录'));

        const drawerBody = el('div', 'os-drawer-body');
        const detailGrid = el('div', 'os-detail-grid');
        const probBox = el('div', 'os-detail-box');
        probBox.append(el('h5', 'os-detail-label mono', '痛点与根因'), el('p', '', item.problem));
        const solBox = el('div', 'os-detail-box');
        solBox.append(el('h5', 'os-detail-label mono', '方案与取舍'), el('p', '', item.solution));
        detailGrid.append(probBox, solBox);
        drawerBody.append(detailGrid);

        if (item.metricsNote) {
          drawerBody.append(el('p', 'os-drawer-meta', `实验口径：${item.metricsNote}`));
        }
        if (item.reviewNote) {
          drawerBody.append(el('p', 'os-drawer-meta', `审查与验证：${item.reviewNote}`));
        }
        details.append(drawerBody);
        card.append(details);

        cardsList.append(card);
      });
      section.append(cardsList);
    }

    // 其余贡献轻量折叠摘要
    if (repo.otherContributions) {
      const other = repo.otherContributions;
      const more = el('details', 'os-more-details');
      const sum = el('summary', 'os-more-summary');
      sum.append(
        el('span', 'os-more-title', `其余 ${other.count} 个常规工程 PR 摘要（不展开单列）`),
        el('span', 'os-more-hint mono', '展开查看 ↓'),
      );
      const body = el('div', 'os-more-body');
      body.append(el('p', 'os-more-intro', other.summary));
      const list = el('ul', 'os-more-list');
      (other.groups || []).forEach(group => {
        const li = el('li');
        li.append(el('strong', '', `${group.domain}：`), document.createTextNode(group.items));
        list.append(li);
      });
      body.append(list);
      more.append(sum, body);
      section.append(more);
    }

    return section;
  }

  // 2.3 多项目时自动渲染顶部筛选胶囊栏（单项目时隐藏，外观保持极简）
  const multiMode = repos.length > 1;
  const miscPrs = Array.isArray(data.miscPrs) ? data.miscPrs : [];
  const sectionNodes = [];
  let miscSection = null;

  if (multiMode || miscPrs.length) {
    const filterBar = el('div', 'os-filter-bar');
    filterBar.setAttribute('role', 'group');
    filterBar.setAttribute('aria-label', '按开源项目筛选');

    const buttons = [];
    function applyFilter(targetId) {
      buttons.forEach(({ id, btn }) => btn.setAttribute('aria-pressed', String(id === targetId)));
      sectionNodes.forEach(node => {
        node.hidden = targetId !== 'all' && node.dataset.repoId !== targetId;
      });
      if (miscSection) {
        miscSection.hidden = targetId !== 'all' && targetId !== 'misc';
      }
    }

    function addPill(id, label, count) {
      const btn = el('button', 'os-filter-pill');
      btn.type = 'button';
      btn.setAttribute('aria-pressed', String(id === 'all'));
      btn.append(el('span', '', label), el('span', 'os-filter-count mono', String(count)));
      btn.addEventListener('click', () => applyFilter(id));
      buttons.push({ id, btn });
      filterBar.append(btn);
    }

    const totalAll = repos.reduce((s, r) => s + (r.metrics?.totalPrs || 0), 0) + miscPrs.length;
    addPill('all', '全部贡献', totalAll);
    repos.forEach(r => addPill(r.id, r.name, r.metrics?.totalPrs || (r.highlights || []).length));
    if (miscPrs.length) {
      addPill('misc', '其他社区 PR', miscPrs.length);
    }
    showcase.append(filterBar);
  }

  // 2.4 渲染全部主力仓库区块
  repos.forEach(r => {
    const node = renderRepoSection(r, multiMode);
    sectionNodes.push(node);
    showcase.append(node);
  });

  // 2.5 可选：其他零散社区 PR 紧凑列表卡
  if (miscPrs.length) {
    miscSection = el('section', 'os-misc-card');
    const miscHead = el('div', 'os-misc-head');
    miscHead.append(
      el('span', 'eyebrow', 'COMMUNITY PRs'),
      el('h3', 'os-section-title', '其他社区 PR 记录'),
      el('p', 'os-section-desc', '日常使用中顺手向其他开源仓库提交的修复与改进，以紧凑列表归档。'),
    );
    const ul = el('ul', 'os-misc-list');
    miscPrs.forEach(pr => {
      const li = el('li', 'os-misc-item');
      const left = el('div', 'os-misc-main');
      left.append(
        el('span', 'os-misc-repo mono', pr.repo),
        el('span', 'os-misc-title', pr.title),
      );
      const right = el('div', 'os-misc-right');
      const badge = el('span', `os-status-badge os-status-${pr.status}`);
      const dot = el('span', 'project-status-dot');
      dot.setAttribute('aria-hidden', 'true');
      badge.append(dot, document.createTextNode(pr.statusLabel || pr.status));
      const link = el('a', 'os-misc-link mono', `#${pr.prNumber} ↗`);
      link.href = pr.prUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      right.append(badge, link);
      li.append(left, right);
      ul.append(li);
    });
    miscSection.append(miscHead, ul);
    showcase.append(miscSection);
  }
})();
