(() => {
  'use strict';

  const byId = id => document.getElementById(id);

  function textElement(tag, value, className) {
    const node = document.createElement(tag);
    node.textContent = value;
    if (className) node.className = className;
    return node;
  }

  const clock = byId('beijing-clock');
  const clockFormat = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Shanghai', hour: '2-digit', minute: '2-digit', second: '2-digit',
  });
  function tick() { clock.textContent = clockFormat.format(new Date()); }
  tick();
  setInterval(tick, 1000);

  const principle = document.querySelector('.principle-text');
  byId('principle-toggle').addEventListener('click', () => {
    principle.textContent = principle.textContent === '大水理论' ? '大睡理论' : '大水理论';
  });

  const posts = window.BLOG_DATA?.posts || [];
  const notes = byId('notes-list');
  for (const post of posts.slice(0, 5)) {
    const row = document.createElement('a');
    row.className = 'note-row';
    row.href = post.url;
    const date = textElement('time', post.date, 'note-date');
    date.dateTime = post.date;
    row.append(date, textElement('strong', post.title, 'note-title'), textElement('span', post.category, 'note-cat'));
    notes.append(row);
  }
})();
