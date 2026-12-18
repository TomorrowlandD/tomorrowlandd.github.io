(() => {
  'use strict';

  const summary = document.getElementById('publication-summary');
  const listContainer = document.getElementById('publications-list');
  const placeholder = document.getElementById('publications-placeholder');
  const data = window.PUBLICATIONS_DATA;
  const cleanText = value => (typeof value === 'string' ? value.trim() : '');

  const publications = Array.isArray(data?.publications)
    ? data.publications
        .filter(item => item && cleanText(item.title))
        .map(item => ({
          title: cleanText(item.title),
          authors: cleanText(item.authors),
          venue: cleanText(item.venue),
          year: cleanText(item.year),
          status: cleanText(item.status),
          links: Array.isArray(item.links)
            ? item.links
                .filter(link => link && cleanText(link.label) && /^https?:\/\//i.test(cleanText(link.url)))
                .map(link => ({ label: cleanText(link.label), url: cleanText(link.url) }))
            : [],
        }))
    : [];

  if (!publications.length) return;

  // 1. 首页学术记录条动态摘要
  if (summary) {
    const statusEl = summary.querySelector('.collection-status');
    if (statusEl) {
      const latestTitle = publications[0].title;
      statusEl.textContent =
        publications.length === 1
          ? `收录 1 篇 · ${latestTitle}`
          : `收录 ${publications.length} 篇 · ${latestTitle}`;
      summary.classList.add('has-items');
    }
  }

  // 2. Publications 独立页完整渲染
  if (listContainer) {
    if (placeholder) placeholder.hidden = true;
    listContainer.hidden = false;
    listContainer.replaceChildren();

    publications.forEach(pub => {
      const card = document.createElement('article');
      card.className = 'pub-card';

      const meta = document.createElement('div');
      meta.className = 'project-meta-row';
      if (pub.status) {
        const badge = document.createElement('span');
        badge.className = 'project-badge project-badge-type';
        badge.textContent = pub.status;
        meta.append(badge);
      }
      if (pub.venue) {
        const venue = document.createElement('span');
        venue.className = 'pub-venue mono';
        venue.textContent = pub.venue;
        meta.append(venue);
      }
      if (pub.year) {
        const year = document.createElement('span');
        year.className = 'project-period mono';
        year.textContent = pub.year;
        meta.append(year);
      }
      if (meta.childNodes.length) card.append(meta);

      const title = document.createElement('h2');
      title.className = 'pub-title';
      title.textContent = pub.title;
      card.append(title);

      if (pub.authors) {
        const authors = document.createElement('p');
        authors.className = 'pub-authors';
        authors.textContent = pub.authors;
        card.append(authors);
      }

      if (pub.links.length) {
        const actions = document.createElement('div');
        actions.className = 'project-actions';
        pub.links.forEach(link => {
          const a = document.createElement('a');
          a.className = 'project-btn';
          a.href = link.url;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          a.textContent = `${link.label} ↗`;
          actions.append(a);
        });
        card.append(actions);
      }

      listContainer.append(card);
    });
  }
})();
