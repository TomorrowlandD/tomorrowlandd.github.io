(() => {
  'use strict';

  const root = document.documentElement;
  const themeButton = document.getElementById('theme-toggle-btn');
  const themeColor = document.querySelector('meta[name="theme-color"]');

  // 注入 View Transitions 圆形涟漪所需的极简样式（全站生效，禁用默认交叉淡入以免打架）
  if (!document.getElementById('theme-ripple-style')) {
    const style = document.createElement('style');
    style.id = 'theme-ripple-style';
    style.textContent = [
      '::view-transition-old(root), ::view-transition-new(root) {',
      '  animation: none;',
      '  mix-blend-mode: normal;',
      '}',
      '::view-transition-old(root) { z-index: 1; }',
      '::view-transition-new(root) { z-index: 9999; }',
    ].join('\n');
    document.head.appendChild(style);
  }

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
    themeButton.addEventListener('click', event => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      const apply = () => {
        syncTheme(next);
        try { localStorage.setItem('homepage-theme', next); } catch {}
      };

      window.dispatchEvent(new CustomEvent('xkgc:theme-toggled', { detail: { theme: next } }));

      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced || typeof document.startViewTransition !== 'function') {
        apply();
        return;
      }

      const rect = themeButton.getBoundingClientRect();
      const x = event.clientX || (rect.left + rect.width / 2);
      const y = event.clientY || (rect.top + rect.height / 2);
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      const transition = document.startViewTransition(apply);
      transition.ready.then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 560,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            pseudoElement: '::view-transition-new(root)',
          }
        );
      }).catch(() => {});
    });
  }
})();
