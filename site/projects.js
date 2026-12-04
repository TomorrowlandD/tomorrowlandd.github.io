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

  // 1. 首页入口卡底部一行动态摘要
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

    const lightbox = document.getElementById('project-lightbox');
    const lightboxImg = lightbox ? lightbox.querySelector('img') : null;
    const lightboxClose = lightbox ? lightbox.querySelector('.hobby-lightbox-close') : null;

    if (lightbox && lightboxClose) {
      lightboxClose.addEventListener('click', () => lightbox.close());
      lightbox.addEventListener('click', event => {
        if (event.target === lightbox) lightbox.close();
      });
    }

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

      // 可选视觉预览区（有图时才渲染，无图时不留空白占位）
      if (project.images.length) {
        const gallery = element('div', 'project-gallery');
        project.images.forEach(image => {
          const figure = element('figure', 'project-figure');
          const trigger = element('button', 'project-figure-btn');
          trigger.type = 'button';
          trigger.setAttribute('aria-label', '放大查看：' + image.alt);

          const img = element('img');
          img.src = image.src;
          img.alt = image.alt;
          img.loading = 'lazy';
          trigger.append(img);

          if (lightbox && lightboxImg) {
            trigger.addEventListener('click', () => {
              lightboxImg.src = image.src;
              lightboxImg.alt = image.alt;
              lightbox.showModal();
            });
          }

          figure.append(trigger);
          if (image.caption) {
            figure.append(element('figcaption', 'project-figure-caption', image.caption));
          }
          gallery.append(figure);
        });
        card.append(gallery);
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
