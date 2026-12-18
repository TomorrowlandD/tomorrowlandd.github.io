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

  function resolveUrl(url) {
    if (!url) return '';
    if (/^(?:https?:\/\/|#|mailto:)/.test(url)) return url;
    if (url.startsWith('./') && root !== './') return root + url.slice(2);
    return url;
  }

  function buildEntries() {
    const entries = [];

    // 1. 顶栏主导航页
    document.querySelectorAll('header nav a[data-search-label]').forEach(link => {
      entries.push({
        type: '页面',
        title: `${link.dataset.searchLabel} · ${link.textContent.trim()}`,
        url: link.getAttribute('href'),
        keywords: `${link.dataset.searchLabel} ${link.textContent}`,
      });
    });

    // 2. 开源贡献（DeepTutor 仓库与 S 级 PR）
    const osData = window.OPENSOURCE_DATA;
    if (osData && Array.isArray(osData.repositories)) {
      osData.repositories.forEach(repo => {
        entries.push({
          type: '开源',
          title: `${repo.name} · 开源贡献总览`,
          url: `${root}opensource.html`,
          keywords: `${repo.name} ${repo.tagline || ''} 开源 PR`,
        });
        (repo.highlights || []).forEach(item => {
          entries.push({
            type: `PR #${item.prNumber}`,
            title: `${item.title}`,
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
          type: '项目',
          title: `${project.title}${project.subtitle ? ' · ' + project.subtitle : ''}`,
          url: `${root}projects.html`,
          keywords: `${project.title} ${project.subtitle || ''} ${project.summary || ''} ${(project.tags || []).join(' ')}`,
        });
      });
    }

    // 4. 博客文章
    const posts = window.BLOG_DATA?.posts || [];
    posts.forEach(post => {
      entries.push({
        type: post.category || '笔记',
        title: post.title,
        url: resolveUrl(post.url),
        keywords: `${post.title} ${post.category || ''} ${(post.tags || []).join(' ')}`,
      });
    });

    return entries;
  }

  let cachedEntries = null;

  function getEntries() {
    if (!cachedEntries) cachedEntries = buildEntries();
    return cachedEntries;
  }

  function renderResults() {
    const query = input.value.trim().toLowerCase();
    const terms = query ? query.split(/\s+/).filter(Boolean) : [];
    const matches = getEntries().filter(entry => {
      if (!terms.length) return true;
      const haystack = `${entry.type} ${entry.title} ${entry.keywords}`.toLowerCase();
      return terms.every(term => haystack.includes(term));
    });

    results.replaceChildren();
    matches.forEach(entry => {
      const link = document.createElement('a');
      link.href = entry.url;
      const badge = document.createElement('span');
      badge.className = 'search-result-type mono';
      badge.textContent = entry.type;
      const title = document.createElement('span');
      title.className = 'search-result-title';
      title.textContent = entry.title;
      link.append(badge, title);

      const item = document.createElement('li');
      item.append(link);
      results.append(item);
    });

    if (!matches.length) {
      const empty = document.createElement('li');
      empty.className = 'search-empty';
      empty.textContent = '没有找到匹配的页面、开源贡献、项目或笔记。';
      results.append(empty);
    }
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
  results.addEventListener('click', event => {
    if (event.target.closest('a')) dialog.close();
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
    if (event.key === 'Enter') results.querySelector('a')?.click();
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      results.querySelector('a')?.focus();
    }
  });
})();
