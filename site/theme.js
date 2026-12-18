(() => {
  'use strict';

  const root = document.documentElement;
  const themeButton = document.getElementById('theme-toggle-btn');
  const themeColor = document.querySelector('meta[name="theme-color"]');

  function syncTheme(theme) {
    root.dataset.theme = theme;
    if (themeButton) themeButton.setAttribute('aria-pressed', String(theme === 'dark'));
    if (themeColor) {
      const bg = getComputedStyle(root).getPropertyValue('--bg-page').trim();
      if (bg) themeColor.content = bg;
    }
  }

  let initial = root.dataset.theme;
  if (initial !== 'dark' && initial !== 'light') {
    initial = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    try { initial = localStorage.getItem('homepage-theme') || initial; } catch {}
  }
  syncTheme(initial);

  if (themeButton) {
    themeButton.addEventListener('click', () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      syncTheme(next);
      try { localStorage.setItem('homepage-theme', next); } catch {}
    });
  }
})();
