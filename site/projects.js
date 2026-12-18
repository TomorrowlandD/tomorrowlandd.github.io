(() => {
  'use strict';

  const homeSummary = document.getElementById('project-summary');
  const showcase = document.getElementById('projects-showcase');
  const placeholder = document.getElementById('projects-placeholder');
  const data = window.PROJECTS_DATA;

  const cleanText = value => (typeof value === 'string' ? value.trim() : '');

  if (!data || !Array.isArray(data.projects)) return;

  function resolveLink(value) {
    const raw = cleanText(value);
    if (!raw) return null;
    try {
      const url = new URL(raw, window.location.href);
      const isHttp = url.protocol === 'https:' || url.protocol === 'http:';
      const isFile = url.protocol === 'file:';
      if (!isHttp && !isFile) return null;
      const isExternal = isHttp && url.origin !== window.location.origin;
      return { href: raw, external: isExternal };
    } catch {
      return null;
    }
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  const projects = data.projects
    .filter(project => project && cleanText(project.title))
    .map(project => {
      const links = Array.isArray(project.links)
        ? project.links
            .filter(item => item && cleanText(item.label))
            .map(item => ({
              label: cleanText(item.label),
              url: cleanText(item.url),
              primary: Boolean(item.primary),
              newTab: Boolean(item.newTab),
              note: cleanText(item.note),
            }))
        : [];

      if (!links.length && cleanText(project.url)) {
        links.push({
          label: cleanText(project.urlLabel) || '查看',
          url: cleanText(project.url),
          primary: true,
          note: '',
        });
      }

      const highlights = Array.isArray(project.highlights)
        ? project.highlights
            .filter(item => item && (cleanText(item.label) || cleanText(item.text)))
            .map(item => ({
              label: cleanText(item.label),
              text: cleanText(item.text),
            }))
        : [];

      const images = Array.isArray(project.images)
        ? project.images
            .filter(item => item && cleanText(item.src))
            .map(item => ({
              src: cleanText(item.src),
              alt: cleanText(item.alt) || cleanText(project.title),
              caption: cleanText(item.caption),
            }))
        : [];

      return {
        title: cleanText(project.title),
        subtitle: cleanText(project.subtitle),
        type: cleanText(project.type),
        status: cleanText(project.status),
        period: cleanText(project.period),
        summary: cleanText(project.summary),
        highlights,
        tags: Array.isArray(project.tags) ? project.tags.map(cleanText).filter(Boolean) : [],
        links,
        images,
        url: cleanText(project.url),
        urlLabel: cleanText(project.urlLabel),
      };
    });

  if (!projects.length) return;

  // 1. 首页 Featured Work 项目卡动态填充
  const homeCard = document.getElementById('project-home-card');
  if (homeCard) {
    const primary = projects[0];
    const statusEl = homeCard.querySelector('[data-project-status]');
    const titleEl = homeCard.querySelector('[data-project-title]');
    const summaryEl = homeCard.querySelector('[data-project-summary]');
    const tagsEl = homeCard.querySelector('[data-project-tags]');

    if (statusEl) {
      statusEl.textContent = projects.length === 1
        ? [primary.status, primary.period].filter(Boolean).join(' · ')
        : `共 ${projects.length} 个项目 · 最新 ${primary.period || primary.status}`;
    }
    if (titleEl) titleEl.textContent = primary.title;
    if (summaryEl && primary.summary) summaryEl.textContent = primary.summary;
    if (tagsEl && primary.tags.length) {
      tagsEl.replaceChildren();
      primary.tags.slice(0, 6).forEach(tag => {
        tagsEl.append(element('span', 'featured-tag mono', tag));
      });
    }
  }

  // 兼容旧版首页摘要槽位
  if (homeSummary) {
    const statusEl = homeSummary.querySelector('.collection-status');
    if (statusEl) {
      const latestTitle = projects[0].title;
      statusEl.textContent =
        projects.length === 1
          ? `收录 1 项 · ${latestTitle}`
          : `收录 ${projects.length} 项 · 最新 ${latestTitle}`;
      homeSummary.classList.add('has-items');
    }
  }

  // 2. Projects 独立页精选案例渲染
  if (showcase) {
    if (placeholder) placeholder.hidden = true;
    showcase.hidden = false;

    projects.forEach(project => {
      const card = element('article', 'project-showcase-card');

      // 头部：元信息 + 标题 + 操作按钮
      const header = element('header', 'project-showcase-head');
      const titleGroup = element('div', 'project-showcase-heading');

      const meta = element('div', 'project-meta-row');
      if (project.type) meta.append(element('span', 'project-badge project-badge-type', project.type));
      if (project.status) {
        const statusBadge = element('span', 'project-badge project-badge-status');
        const dot = element('span', 'project-status-dot');
        dot.setAttribute('aria-hidden', 'true');
        statusBadge.append(dot, document.createTextNode(project.status));
        meta.append(statusBadge);
      }
      if (project.period) meta.append(element('span', 'project-period mono', project.period));
      if (meta.childNodes.length) titleGroup.append(meta);

      titleGroup.append(element('h2', 'project-showcase-title', project.title));
      if (project.subtitle) {
        titleGroup.append(element('p', 'project-showcase-subtitle', project.subtitle));
      }
      header.append(titleGroup);

      if (project.links.length) {
        const actions = element('div', 'project-actions');
        project.links.forEach(item => {
          const resolved = resolveLink(item.url);
          if (resolved) {
            const btnClass = item.primary ? 'project-btn project-btn-primary' : 'project-btn';
            const openNewTab = resolved.external || item.newTab;
            const suffix = openNewTab ? ' ↗' : ' →';
            const anchor = element('a', btnClass, item.label + suffix);
            anchor.href = resolved.href;
            if (openNewTab) {
              anchor.target = '_blank';
              anchor.rel = 'noopener noreferrer';
            }
            actions.append(anchor);
          } else if (item.note) {
            actions.append(element('span', 'project-btn project-btn-muted', item.label + ' · ' + item.note));
          }
        });
        if (actions.childNodes.length) header.append(actions);
      }

      card.append(header);

      // 一句话/精炼简介
      if (project.summary) {
        card.append(element('p', 'project-showcase-summary', project.summary));
      }

      // 可选视觉预览区（1-2 张双列大图；3+ 张自动切为单行横向胶片条，不撑高卡片）
      if (project.images.length) {
        const isStrip = project.images.length >= 3;
        const galleryWrap = element('div', isStrip ? 'project-gallery-wrap is-strip' : 'project-gallery-wrap');
        const gallery = element('div', isStrip ? 'project-gallery project-gallery-strip' : 'project-gallery');
        gallery.setAttribute('data-lightbox-group', '');

        if (isStrip) {
          const bar = element('div', 'project-gallery-bar');
          bar.append(element('span', 'project-gallery-hint mono', `共 ${project.images.length} 张截图 · 左右滑动或点击放大连看`));
          const nav = element('div', 'project-gallery-nav');
          const prev = element('button', 'project-gallery-arrow', '‹');
          prev.type = 'button';
          prev.setAttribute('aria-label', '向左滚动截图');
          const next = element('button', 'project-gallery-arrow', '›');
          next.type = 'button';
          next.setAttribute('aria-label', '向右滚动截图');
          prev.addEventListener('click', () => gallery.scrollBy({ left: -360, behavior: 'smooth' }));
          next.addEventListener('click', () => gallery.scrollBy({ left: 360, behavior: 'smooth' }));
          nav.append(prev, next);
          bar.append(nav);
          galleryWrap.append(bar);
        }

        project.images.forEach(image => {
          const figure = element('figure', 'project-figure');
          const trigger = element('button', 'project-figure-btn');
          trigger.type = 'button';
          trigger.setAttribute('data-lightbox-trigger', '');
          if (image.caption) trigger.setAttribute('data-lightbox-caption', image.caption);
          trigger.setAttribute('aria-haspopup', 'dialog');
          trigger.setAttribute('aria-label', '放大查看：' + image.alt);

          const img = element('img');
          img.src = image.src;
          img.alt = image.alt;
          img.loading = 'lazy';
          trigger.append(img);

          figure.append(trigger);
          if (image.caption) {
            figure.append(element('figcaption', 'project-figure-caption', image.caption));
          }
          gallery.append(figure);
        });
        galleryWrap.append(gallery);
        card.append(galleryWrap);
      }

      // 核心亮点网格
      if (project.highlights.length) {
        const list = element('ul', 'project-highlights');
        project.highlights.forEach((item, index) => {
          const li = element('li', 'project-highlight-item');
          const indexLabel = String(index + 1).padStart(2, '0');
          const head = element('div', 'project-highlight-head');
          head.append(element('span', 'project-highlight-num mono', indexLabel));
          if (item.label) head.append(element('strong', 'project-highlight-label', item.label));
          li.append(head);
          if (item.text) li.append(element('p', 'project-highlight-text', item.text));
          list.append(li);
        });
        card.append(list);
      }

      // 技术栈底栏
      if (project.tags.length) {
        const footer = element('footer', 'project-showcase-foot');
        footer.append(element('span', 'project-stack-label mono', 'STACK'));
        const tagList = element('div', 'project-stack-list');
        project.tags.forEach(tag => tagList.append(element('span', 'project-stack-chip mono', tag)));
        footer.append(tagList);
        card.append(footer);
      }

      showcase.append(card);
    });
  }
})();
