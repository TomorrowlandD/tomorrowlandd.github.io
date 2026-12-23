(() => {
  'use strict';

  const byId = id => document.getElementById(id);
  const dialog = byId('quick-search');
  const input = byId('quick-search-input');
  const results = byId('quick-search-results');
  const trigger = byId('open-cmd-btn');
  const closeBtn = byId('close-search');
  if (!dialog || !input || !results || !trigger) return;

  const root = document.body.dataset.root || './';
  const EMAIL = 'tomorrowland_todo@163.com';

  // 注入命令面板增强样式（全站自动生效，明暗双主题适配）
  if (!byId('cmd-palette-style')) {
    const style = document.createElement('style');
    style.id = 'cmd-palette-style';
    style.textContent = `
      #quick-search {
        width: min(620px, calc(100% - 28px));
        padding: 0;
        overflow: hidden;
        border-radius: 18px;
        border: 1px solid var(--border-strong);
        box-shadow: 0 28px 70px -16px rgba(24, 24, 23, 0.34), 0 0 0 1px rgba(255, 255, 255, 0.06);
      }
      #quick-search[open] {
        animation: cmdPopIn 180ms cubic-bezier(0.22, 1.1, 0.36, 1);
      }
      @keyframes cmdPopIn {
        from { opacity: 0; transform: translateY(-8px) scale(0.975); }
        to   { opacity: 1; transform: translateY(0) scale(1); }
      }
      #quick-search::backdrop {
        background: rgba(18, 17, 16, 0.48);
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
      }
      #quick-search .search-heading {
        margin: 0;
        padding: 14px 18px 10px;
        border-bottom: 1px solid var(--border);
      }
      #quick-search .search-heading h2 {
        font-size: 13px;
        font-family: var(--font-mono);
        letter-spacing: 0.06em;
        color: var(--muted);
        text-transform: uppercase;
      }
      #quick-search .cmd-input-wrap {
        position: relative;
        padding: 12px 16px;
        border-bottom: 1px solid var(--border);
        background: var(--bg-card-soft);
      }
      #quick-search-input {
        padding: 10px 14px;
        border-radius: 11px;
        font-size: 14.5px;
        background: var(--bg-card);
        border: 1px solid var(--border);
        transition: border-color 160ms var(--ease), box-shadow 160ms var(--ease);
      }
      #quick-search-input:focus {
        outline: none;
        border-color: var(--accent);
        box-shadow: 0 0 0 3px var(--accent-soft);
      }
      #quick-search-results {
        max-height: min(50vh, 410px);
        margin: 0;
        padding: 8px 10px 10px;
      }
      .cmd-group-label {
        padding: 10px 10px 5px;
        font-family: var(--font-mono);
        font-size: 10.5px;
        font-weight: 700;
        letter-spacing: 0.08em;
        color: var(--muted-soft);
        text-transform: uppercase;
        user-select: none;
      }
      .cmd-group-label:first-child {
        padding-top: 4px;
      }
      .cmd-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        width: 100%;
        padding: 9px 11px;
        border: 0;
        border-bottom: 0 !important;
        border-radius: 10px !important;
        background: transparent;
        color: var(--ink);
        text-align: left;
        text-decoration: none;
        cursor: pointer;
        font: inherit;
        transition: background-color 110ms var(--ease), color 110ms var(--ease);
      }
      .cmd-row-main {
        display: flex;
        align-items: center;
        gap: 10px;
        min-width: 0;
        flex: 1;
      }
      .cmd-row-text {
        display: grid;
        gap: 1px;
        min-width: 0;
      }
      .cmd-row .search-result-title {
        font-size: 13.5px;
        font-weight: 600;
        color: inherit;
      }
      .cmd-row-sub {
        font-size: 11.5px;
        color: var(--muted);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .cmd-row-enter {
        flex-shrink: 0;
        font-size: 11px;
        color: var(--muted-soft);
        opacity: 0;
        transition: opacity 110ms var(--ease);
      }
      .cmd-row.is-selected,
      .cmd-row:hover {
        background: var(--bg-tint) !important;
        color: var(--ink) !important;
      }
      .cmd-row.is-selected {
        background: var(--accent-soft) !important;
        box-shadow: inset 0 0 0 1px var(--accent-border);
      }
      .cmd-row.is-selected .search-result-type {
        background: var(--accent);
        color: #FFFFFF;
      }
      .cmd-row.is-selected .cmd-row-enter {
        opacity: 1;
        color: var(--accent);
      }
      .cmd-row mark {
        background: rgba(217, 79, 42, 0.18);
        color: var(--accent);
        padding: 0 2px;
        border-radius: 3px;
        font-weight: 700;
      }
      [data-theme="dark"] .cmd-row mark {
        background: rgba(242, 117, 79, 0.24);
      }
      .cmd-footer {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 10px 16px;
        border-top: 1px solid var(--border);
        background: var(--bg-card-soft);
        font-family: var(--font-mono);
        font-size: 11px;
        color: var(--muted-soft);
      }
      .cmd-keys {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 10px;
      }
      .cmd-keys kbd {
        display: inline-block;
        padding: 1px 5px;
        margin-right: 3px;
        border-radius: 5px;
        border: 1px solid var(--border-strong);
        background: var(--bg-card);
        color: var(--ink-secondary);
        font-family: inherit;
        font-size: 10.5px;
      }
      .cmd-toast {
        position: fixed;
        left: 50%;
        bottom: 26px;
        z-index: 120;
        transform: translate(-50%, 14px);
        padding: 9px 16px;
        border-radius: 999px;
        background: var(--ink);
        color: var(--bg-page);
        font-size: 13px;
        font-weight: 600;
        box-shadow: var(--shadow-md);
        opacity: 0;
        pointer-events: none;
        transition: opacity 180ms var(--ease), transform 180ms var(--ease);
      }
      .cmd-toast.visible {
        opacity: 1;
        transform: translate(-50%, 0);
      }
      @media (prefers-reduced-motion: reduce) {
        #quick-search[open] { animation: none; }
      }
    `;
    document.head.appendChild(style);
  }

  // 把输入框包进柔和头部容器，并在底部加快捷键提示栏
  if (!input.parentElement.classList.contains('cmd-input-wrap')) {
    const wrap = document.createElement('div');
    wrap.className = 'cmd-input-wrap';
    input.parentNode.insertBefore(wrap, input);
    wrap.appendChild(input);
  }

  const headingTitle = byId('search-title');
  if (headingTitle) headingTitle.textContent = 'xk_ Command Palette';
  input.placeholder = '搜页面、DeepTutor PR、笔记，或输入 > 查看快捷指令…';

  let footerEl = dialog.querySelector('.cmd-footer');
  let countEl = null;
  if (!footerEl) {
    footerEl = document.createElement('div');
    footerEl.className = 'cmd-footer';
    const keys = document.createElement('div');
    keys.className = 'cmd-keys';
    const hints = [
      ['↑↓', '选择'],
      ['↵', '执行'],
      ['>', '快捷指令'],
      ['Esc', '关闭'],
    ];
    hints.forEach(([k, label]) => {
      const span = document.createElement('span');
      const kbd = document.createElement('kbd');
      kbd.textContent = k;
      span.append(kbd, document.createTextNode(label));
      keys.appendChild(span);
    });
    countEl = document.createElement('span');
    countEl.className = 'cmd-count';
    footerEl.append(keys, countEl);
    dialog.appendChild(footerEl);
  } else {
    countEl = footerEl.querySelector('.cmd-count');
  }

  // 轻提示反馈（复用首页 #copy-status，子页自动创建）
  let toastTimer = 0;
  function showToast(msg) {
    let toast = byId('copy-status') || byId('cmd-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'cmd-toast';
      toast.className = 'cmd-toast';
      toast.setAttribute('role', 'status');
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('visible'), 1800);
  }

  function resolveUrl(url) {
    if (!url) return '';
    if (/^(?:https?:\/\/|#|mailto:)/.test(url)) return url;
    if (url.startsWith('./') && root !== './') return root + url.slice(2);
    return url;
  }

  function buildActions() {
    const isDark = document.documentElement.dataset.theme === 'dark';
    const actions = [
      {
        group: '快捷指令',
        isAction: true,
        type: '主题',
        title: isDark ? '切换到浅色暖纸模式' : '切换到 Warm Obsidian 暗黑模式',
        subtitle: '带墨水涟漪过渡效果',
        keywords: 'theme dark light 主题 暗黑 浅色 夜间 白天 toggle',
        run: () => {
          const btn = byId('theme-toggle-btn');
          if (btn) btn.click();
        },
      },
      {
        group: '快捷指令',
        isAction: true,
        type: '邮箱',
        title: `复制联系邮箱 · ${EMAIL}`,
        subtitle: '一键写入剪贴板',
        keywords: 'email mail copy 复制 邮箱 联系 contact',
        run: () => {
          if (navigator.clipboard?.writeText) {
            navigator.clipboard.writeText(EMAIL)
              .then(() => showToast(`已复制邮箱：${EMAIL}`))
              .catch(() => showToast(`邮箱：${EMAIL}`));
          } else {
            showToast(`邮箱：${EMAIL}`);
          }
        },
      },
      {
        group: '快捷指令',
        isAction: true,
        type: 'Demo',
        title: '打开 InterviewReplay 在线体验 Demo ↗',
        subtitle: '内置静态版 · 无需登录即刻体验',
        keywords: 'demo interview replay 面试 复盘 在线 体验',
        url: `${root}demos/interview-replay/index.html`,
        external: true,
      },
      {
        group: '快捷指令',
        isAction: true,
        type: 'GitHub',
        title: '访问 GitHub 主页 (@TomorrowlandD) ↗',
        subtitle: 'github.com/TomorrowlandD',
        keywords: 'github git 开源 仓库 主页 tomorrowland',
        url: 'https://github.com/TomorrowlandD',
        external: true,
      },
    ];

    // 仅在首页实验台注入的桌面动作
    const soundBtn = document.querySelector('.lab-sound-btn');
    if (soundBtn) {
      const on = soundBtn.getAttribute('aria-pressed') === 'true';
      actions.splice(1, 0, {
        group: '快捷指令',
        isAction: true,
        type: '音效',
        title: on ? '关闭桌面触感音效' : '开启桌面触感音效',
        subtitle: '切换按键、翻牌与天窗的合成微音效',
        keywords: 'sound audio mute 音效 声音 静音 键盘',
        run: () => {
          soundBtn.click();
          showToast(soundBtn.getAttribute('aria-pressed') === 'true' ? '已开启桌面触感音效' : '已关闭桌面触感音效');
        },
      });
    }

    const shuffleBtn = [...document.querySelectorAll('.lab-subtle-btn')].find(b => b.textContent.includes('重排'));
    if (shuffleBtn) {
      actions.push({
        group: '快捷指令',
        isAction: true,
        type: '实验台',
        title: '随机重排首页 Bento 卡片',
        subtitle: '触发全页 FLIP 弹簧洗牌',
        keywords: 'shuffle layout bento 洗牌 重排 卡片',
        run: () => shuffleBtn.click(),
      });
    }

    const skyBtn = document.querySelector('.now-sky-window');
    if (skyBtn) {
      actions.push({
        group: '快捷指令',
        isAction: true,
        type: '天窗',
        title: '拨动 Now 昼夜微天窗',
        subtitle: '在晴昼 / 落日 / 星空 / 晨光之间切换',
        keywords: 'sky time 天窗 昼夜 星空 日落 时间',
        run: () => skyBtn.click(),
      });
    }

    return actions;
  }

  function buildStaticEntries() {
    const entries = [];

    // 1. 站内页面
    document.querySelectorAll('header nav a[data-search-label]').forEach(link => {
      entries.push({
        group: '站内页面',
        type: '页面',
        title: `${link.dataset.searchLabel} · ${link.textContent.trim()}`,
        url: link.getAttribute('href'),
        keywords: `${link.dataset.searchLabel} ${link.textContent}`,
      });
    });

    // 2. 开源贡献
    const osData = window.OPENSOURCE_DATA;
    if (osData && Array.isArray(osData.repositories)) {
      osData.repositories.forEach(repo => {
        entries.push({
          group: '开源与项目',
          type: '开源',
          title: `${repo.name} · 开源贡献总览`,
          subtitle: repo.role || '',
          url: `${root}opensource.html`,
          keywords: `${repo.name} ${repo.tagline || ''} 开源 PR`,
        });
        (repo.highlights || []).forEach(item => {
          entries.push({
            group: '开源与项目',
            type: `PR #${item.prNumber}`,
            title: item.title,
            subtitle: item.module || '',
            url: `${root}opensource.html#${item.id}`,
            keywords: `${repo.name} PR #${item.prNumber} ${item.prNumber} ${item.module || ''} ${(item.tags || []).join(' ')} ${item.summary || ''}`,
          });
        });
      });
    }

    // 3. 个人项目
    const projData = window.PROJECTS_DATA;
    if (projData && Array.isArray(projData.projects)) {
      projData.projects.forEach(project => {
        entries.push({
          group: '开源与项目',
          type: '项目',
          title: `${project.title}${project.subtitle ? ' · ' + project.subtitle : ''}`,
          subtitle: (project.tags || []).slice(0, 5).join(' · '),
          url: `${root}projects.html`,
          keywords: `${project.title} ${project.subtitle || ''} ${project.summary || ''} ${(project.tags || []).join(' ')}`,
        });
      });
    }

    // 4. 博客文章
    const posts = window.BLOG_DATA?.posts || [];
    posts.forEach(post => {
      entries.push({
        group: '技术笔记',
        type: post.category || '笔记',
        title: post.title,
        subtitle: post.date || '',
        url: resolveUrl(post.url),
        keywords: `${post.title} ${post.pathLabel || ''} ${post.category || ''} ${(post.tags || []).join(' ')}`,
      });
    });

    return entries;
  }

  let staticEntries = null;
  function getAllEntries() {
    if (!staticEntries) staticEntries = buildStaticEntries();
    return [...buildActions(), ...staticEntries];
  }

  // 安全 DOM 高亮（零 innerHTML，杜绝 XSS）
  function appendHighlighted(parent, text, terms) {
    if (!text) return;
    if (!terms.length) {
      parent.textContent = text;
      return;
    }
    const escaped = terms.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const re = new RegExp(`(${escaped.join('|')})`, 'gi');
    const parts = text.split(re);
    parts.forEach((part, idx) => {
      if (!part) return;
      if (idx % 2 === 1) {
        const mark = document.createElement('mark');
        mark.textContent = part;
        parent.appendChild(mark);
      } else {
        parent.appendChild(document.createTextNode(part));
      }
    });
  }

  let flatRows = [];
  let activeIndex = 0;

  function setActiveIndex(idx, scrollIntoView = true) {
    if (!flatRows.length) {
      activeIndex = -1;
      return;
    }
    activeIndex = ((idx % flatRows.length) + flatRows.length) % flatRows.length;
    flatRows.forEach((row, i) => {
      const selected = i === activeIndex;
      row.el.classList.toggle('is-selected', selected);
      row.el.setAttribute('aria-selected', selected ? 'true' : 'false');
    });
    if (scrollIntoView) {
      flatRows[activeIndex].el.scrollIntoView({ block: 'nearest' });
    }
  }

  function executeEntry(entry) {
    dialog.close();
    if (typeof entry.run === 'function') {
      entry.run();
      return;
    }
    if (entry.url) {
      if (entry.external) {
        window.open(entry.url, '_blank', 'noopener,noreferrer');
      } else {
        window.location.href = entry.url;
      }
    }
  }

  function renderResults() {
    const raw = input.value.trim();
    const actionOnly = raw.startsWith('>');
    const cleanQuery = (actionOnly ? raw.slice(1) : raw).trim().toLowerCase();
    const terms = cleanQuery ? cleanQuery.split(/\s+/).filter(Boolean) : [];

    const matches = getAllEntries().filter(entry => {
      if (actionOnly && !entry.isAction) return false;
      if (!terms.length) return true;
      const haystack = `${entry.group} ${entry.type} ${entry.title} ${entry.subtitle || ''} ${entry.keywords || ''}`.toLowerCase();
      return terms.every(term => haystack.includes(term));
    });

    results.replaceChildren();
    flatRows = [];

    if (!matches.length) {
      const empty = document.createElement('li');
      empty.className = 'search-empty';
      empty.textContent = actionOnly
        ? '没有匹配的快捷指令，试着输入 theme / email / demo / sound。'
        : '没有找到匹配的指令、页面、开源贡献或笔记。';
      results.appendChild(empty);
      if (countEl) countEl.textContent = '0 项';
      activeIndex = -1;
      return;
    }

    // 按分组聚合渲染
    const groups = new Map();
    matches.forEach(entry => {
      if (!groups.has(entry.group)) groups.set(entry.group, []);
      groups.get(entry.group).push(entry);
    });

    groups.forEach((items, groupName) => {
      const labelLi = document.createElement('li');
      labelLi.className = 'cmd-group-label';
      labelLi.setAttribute('role', 'presentation');
      labelLi.textContent = groupName;
      results.appendChild(labelLi);

      items.forEach(entry => {
        const idx = flatRows.length;
        const li = document.createElement('li');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cmd-row';

        const mainWrap = document.createElement('span');
        mainWrap.className = 'cmd-row-main';

        const badge = document.createElement('span');
        badge.className = 'search-result-type mono';
        badge.textContent = entry.type;

        const textWrap = document.createElement('span');
        textWrap.className = 'cmd-row-text';

        const titleEl = document.createElement('span');
        titleEl.className = 'search-result-title';
        appendHighlighted(titleEl, entry.title, terms);
        textWrap.appendChild(titleEl);

        if (entry.subtitle) {
          const subEl = document.createElement('span');
          subEl.className = 'cmd-row-sub';
          appendHighlighted(subEl, entry.subtitle, terms);
          textWrap.appendChild(subEl);
        }

        mainWrap.append(badge, textWrap);

        const enterHint = document.createElement('span');
        enterHint.className = 'cmd-row-enter mono';
        enterHint.textContent = entry.isAction ? '执行 ↵' : '打开 ↵';

        btn.append(mainWrap, enterHint);
        btn.addEventListener('mouseenter', () => setActiveIndex(idx, false));
        btn.addEventListener('click', () => executeEntry(entry));

        li.appendChild(btn);
        results.appendChild(li);
        flatRows.push({ el: btn, entry });
      });
    });

    if (countEl) countEl.textContent = `共 ${matches.length} 项`;
    setActiveIndex(0, false);
    results.scrollTop = 0;
  }

  function openSearch() {
    input.value = '';
    renderResults();
    dialog.showModal();
    input.focus();
  }

  const shortcut = byId('search-shortcut');
  if (shortcut && /Mac|iPhone|iPad/.test(navigator.platform)) {
    shortcut.textContent = '⌘ K';
  }

  trigger.addEventListener('click', openSearch);
  if (closeBtn) closeBtn.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });

  document.addEventListener('keydown', event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (dialog.open) dialog.close();
      else openSearch();
    }
  });

  input.addEventListener('input', renderResults);
  input.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown' || (event.ctrlKey && event.key.toLowerCase() === 'n')) {
      event.preventDefault();
      setActiveIndex(activeIndex + 1, true);
    } else if (event.key === 'ArrowUp' || (event.ctrlKey && event.key.toLowerCase() === 'p')) {
      event.preventDefault();
      setActiveIndex(activeIndex - 1, true);
    } else if (event.key === 'Enter') {
      if (activeIndex >= 0 && flatRows[activeIndex]) {
        event.preventDefault();
        executeEntry(flatRows[activeIndex].entry);
      }
    }
  });
})();
