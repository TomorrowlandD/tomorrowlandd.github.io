(() => {
  'use strict';

  const summary = document.getElementById('publication-summary');
  const data = window.PUBLICATIONS_DATA;
  const cleanText = value => (typeof value === 'string' ? value.trim() : '');

  if (!summary) return;

  const publications = Array.isArray(data?.publications)
    ? data.publications.filter(item => item && cleanText(item.title))
    : [];

  if (!publications.length) return;

  const statusEl = summary.querySelector('.collection-status');
  if (!statusEl) return;

  const latestTitle = cleanText(publications[0].title);
  statusEl.textContent =
    publications.length === 1
      ? `收录 1 篇 · ${latestTitle}`
      : `收录 ${publications.length} 篇 · ${latestTitle}`;
  summary.classList.add('has-items');
})();
