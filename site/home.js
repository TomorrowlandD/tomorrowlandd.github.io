(() => {
  'use strict';

  const byId = id => document.getElementById(id);
  const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  /* ========================================================================
     1. 定位原有首页节点，保留全部数据绑定与 live-sync 钩子
     ======================================================================== */
  const main = byId('main');
  const heroSection = document.querySelector('.hero-section');
  const heroHeader = document.querySelector('.hero-header');
  const osCard = byId('opensource-home-card');
  const projCard = byId('project-home-card');
  const featuredSection = byId('featured');
  const blogSection = byId('blog');
  const pubSection = byId('publications');
  const contactSection = byId('contact');

  if (!main || !heroSection || !heroHeader || !osCard || !projCard) return;

  document.body.classList.add('is-lab-bench');

  /* ========================================================================
     2. 卡片 1：Hello · xkgc__ 主角卡（2×2）+ 立体机械键帽小玩具（X K G C）
        支持鼠标按压 & 物理键盘 X/K/G/C 联动 + 纯 Web Audio 合成机械轴声
     ======================================================================== */
  const helloCard = el('section', 'bento-card lab-hello-card');
  helloCard.setAttribute('aria-label', '个人简介');
  while (heroHeader.firstChild) {
    helloCard.appendChild(heroHeader.firstChild);
  }

  // 纯浏览器 Web Audio API 全站触感音效引擎（默认静音，不打扰访客）
  const SOUND_STORAGE_KEY = 'xkgc_lab_sound_v1';
  let audioCtx = null;
  let soundEnabled = false;
  try {
    soundEnabled = localStorage.getItem(SOUND_STORAGE_KEY) === 'on';
  } catch { /* ignore */ }

  function ensureAudio() {
    if (!soundEnabled) return null;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function playFlipSound() {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = 0.11;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) {
      const t = i / ch.length;
      ch[i] = (Math.random() * 2 - 1) * Math.sin(t * Math.PI) * 0.5;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(2400, now + dur);
    filter.Q.value = 1.6;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start(now);
  }

  function playSkySound() {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(920, now);
    osc.frequency.exponentialRampToValueAtTime(480, now + 0.045);
    g.gain.setValueAtTime(0.09, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  function playWaterSound() {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(360, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.085);
    g.gain.setValueAtTime(0.09, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  function playSleepSound() {
    const ctx = ensureAudio();
    if (!ctx) return;
    [440, 659.25].forEach((freq, idx) => {
      const now = ctx.currentTime + idx * 0.07;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.055, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
      osc.connect(g).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.3);
    });
  }

  function playShuffleSound() {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(310, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.07);
    g.gain.setValueAtTime(0.1, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  function playKeySound(freq, isRelease = false) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 1) 极短白噪滤波：模拟机械轴触底/回弹的清脆“咔哒”声
    const dur = isRelease ? 0.014 : 0.022;
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ch.length * 0.28));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = isRelease ? 3400 : 1850;
    filter.Q.value = isRelease ? 2.2 : 1.3;

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(isRelease ? 0.055 : 0.14, now);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    noise.connect(filter).connect(nGain).connect(ctx.destination);
    noise.start(now);

    if (isRelease) return;

    // 2) PBT 键帽温润“Thock”腔体低频 + 极轻五声音阶泛音
    const body = ctx.createOscillator();
    const bGain = ctx.createGain();
    body.type = 'triangle';
    body.frequency.setValueAtTime(freq * 0.48, now);
    body.frequency.exponentialRampToValueAtTime(freq * 0.22, now + 0.055);
    bGain.gain.setValueAtTime(0.11, now);
    bGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
    body.connect(bGain).connect(ctx.destination);
    body.start(now);
    body.stop(now + 0.065);

    const chime = ctx.createOscillator();
    const cGain = ctx.createGain();
    chime.type = 'sine';
    chime.frequency.setValueAtTime(freq, now);
    cGain.gain.setValueAtTime(0.048, now);
    cGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    chime.connect(cGain).connect(ctx.destination);
    chime.start(now);
    chime.stop(now + 0.17);
  }

  function playComboChime() {
    const ctx = ensureAudio();
    if (!ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => {
      const now = ctx.currentTime + i * 0.055;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      g.gain.setValueAtTime(0.055, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
      osc.connect(g).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.3);
    });
  }

  const KEYCAPS = [
    { key: 'x', label: 'X', freq: 523.25, accent: false },
    { key: 'k', label: 'K', freq: 587.33, accent: false },
    { key: 'g', label: 'G', freq: 659.25, accent: false },
    { key: 'c', label: 'C', freq: 783.99, accent: true },
  ];

  const keyDeck = el('div', 'xkgc-keydeck');
  const keyTray = el('div', 'xkgc-keytray');
  keyTray.setAttribute('role', 'group');
  keyTray.setAttribute('aria-label', 'XKGC 机械键帽互动玩具');

  const keyMap = new Map();
  let comboProgress = 0;

  function spawnKeySpark(host) {
    if (prefersReducedMotion()) return;
    const colors = ['#D94F2A', '#2F7D57', '#E69A38', '#181817'];
    for (let i = 0; i < 10; i++) {
      const dot = el('span', 'keydeck-spark');
      const angle = (-Math.PI * 0.85) + Math.random() * (Math.PI * 0.7);
      const dist = 34 + Math.random() * 44;
      dot.style.setProperty('--tx', `${(Math.cos(angle) * dist).toFixed(1)}px`);
      dot.style.setProperty('--ty', `${(Math.sin(angle) * dist - 14).toFixed(1)}px`);
      dot.style.background = colors[i % colors.length];
      host.appendChild(dot);
      setTimeout(() => dot.remove(), 680);
    }
  }

  function triggerComboCelebration() {
    playComboChime();
    spawnKeySpark(keyTray);
    KEYCAPS.forEach((item, idx) => {
      const btn = keyMap.get(item.key);
      if (!btn) return;
      setTimeout(() => {
        btn.classList.remove('is-combo-lit');
        void btn.offsetWidth;
        btn.classList.add('is-combo-lit');
      }, idx * 55);
    });
  }

  function pressKeycap(keyChar, autoReleaseMs = 0) {
    const item = KEYCAPS.find(k => k.key === keyChar);
    const btn = keyMap.get(keyChar);
    if (!item || !btn) return;

    if (!btn.classList.contains('is-pressed')) {
      btn.classList.add('is-pressed');
      playKeySound(item.freq, false);

      // 连续敲出 X -> K -> G -> C 触发彩蛋和弦与粒子
      if (keyChar === KEYCAPS[comboProgress].key) {
        comboProgress += 1;
        if (comboProgress === KEYCAPS.length) {
          comboProgress = 0;
          setTimeout(triggerComboCelebration, 70);
        }
      } else {
        comboProgress = keyChar === KEYCAPS[0].key ? 1 : 0;
      }
    }

    if (autoReleaseMs > 0) {
      setTimeout(() => releaseKeycap(keyChar), autoReleaseMs);
    }
  }

  function releaseKeycap(keyChar) {
    const item = KEYCAPS.find(k => k.key === keyChar);
    const btn = keyMap.get(keyChar);
    if (!item || !btn || !btn.classList.contains('is-pressed')) return;
    btn.classList.remove('is-pressed');
    playKeySound(item.freq, true);
  }

  KEYCAPS.forEach(item => {
    const cap = document.createElement('button');
    cap.type = 'button';
    cap.className = `mech-keycap mono${item.accent ? ' is-accent' : ''}`;
    cap.dataset.key = item.key;
    cap.setAttribute('aria-label', `机械键帽 ${item.label}`);
    cap.append(
      el('span', 'mech-keycap-top', item.label),
      el('span', 'mech-keycap-led')
    );

    cap.addEventListener('pointerdown', event => {
      event.stopPropagation();
      pressKeycap(item.key);
    });
    cap.addEventListener('pointerup', () => releaseKeycap(item.key));
    cap.addEventListener('pointerleave', () => releaseKeycap(item.key));
    cap.addEventListener('pointercancel', () => releaseKeycap(item.key));

    keyTray.appendChild(cap);
    keyMap.set(item.key, cap);
  });

  const keyDeckMeta = el('div', 'xkgc-keydeck-meta');
  const keyDeckNote = el('span', 'xkgc-keydeck-note mono', '点按体验 · 点击后可敲键盘');
  const keyDeckBadge = el('span', 'xkgc-keydeck-status mono', '待命');

  keyDeckMeta.append(keyDeckNote, keyDeckBadge);
  keyDeck.append(keyTray, keyDeckMeta);

  const heroActions = helloCard.querySelector('.hero-actions');
  if (heroActions) helloCard.insertBefore(keyDeck, heroActions);
  else helloCard.appendChild(keyDeck);

  // 礼貌聚焦机制：仅当用户主动点击过键帽区（已激活）时才响应物理键盘 X/K/G/C
  let keyDeckArmed = false;

  function setKeyDeckArmed(armed) {
    if (keyDeckArmed === armed) return;
    keyDeckArmed = armed;
    keyDeck.classList.toggle('is-kbd-armed', armed);
    keyDeckNote.textContent = armed ? '键盘已连 · 敲 X K G C' : '点按体验 · 点击后可敲键盘';
    keyDeckBadge.textContent = armed ? '⌨ ACTIVE' : '待命';
  }

  keyDeck.addEventListener('pointerdown', () => setKeyDeckArmed(true));
  document.addEventListener('pointerdown', event => {
    if (keyDeckArmed && !keyDeck.contains(event.target)) {
      setKeyDeckArmed(false);
    }
  });

  function isTypingTarget(target) {
    if (!target) return false;
    if (document.querySelector('dialog[open]')) return true;
    return Boolean(target.closest('input, textarea, select, [contenteditable="true"]'));
  }

  document.addEventListener('keydown', event => {
    if (!keyDeckArmed) return;
    if (event.key === 'Escape') {
      setKeyDeckArmed(false);
      return;
    }
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    if (isTypingTarget(event.target)) return;
    const k = event.key.toLowerCase();
    if (keyMap.has(k)) pressKeycap(k);
  });

  document.addEventListener('keyup', event => {
    if (!keyDeckArmed) return;
    const k = event.key.toLowerCase();
    if (keyMap.has(k)) releaseKeycap(k);
  });

  /* ========================================================================
     3. 卡片 2：Now & 生活切片 · 双面 3D 翻转卡（2×1）
        正面：实时北京时间「昼夜微天窗（点击可拨动时间）」+「大水/大睡微粒子切换」
        背面：王者荣耀 S45 3 张截图交互叠牌
     ======================================================================== */
  const nowFlipCard = el('section', 'lab-flip-card');
  nowFlipCard.setAttribute('aria-label', '近况与生活切片双面卡片');

  const flipInner = el('div', 'lab-flip-inner');

  // --- 正面 ---
  const frontFace = el('div', 'bento-card lab-flip-face lab-flip-front');

  const frontTop = el('div', 'lab-face-head');
  const frontKicker = el('span', 'card-kicker mono', 'NOW · 北京时间 UTC+8');
  const flipToBackBtn = document.createElement('button');
  flipToBackBtn.type = 'button';
  flipToBackBtn.className = 'lab-flip-trigger mono';
  flipToBackBtn.textContent = '翻面 · S45 ↻';
  frontTop.append(frontKicker, flipToBackBtn);

  const frontBody = el('div', 'now-front-body');

  // 实时昼夜微天窗（Sky Window）：随真实北京时间自动匹配，点击可手动拨动昼夜
  const SKY_MODES = [
    { key: 'day',   label: '晴空写码', icon: '☀' },
    { key: 'dusk',  label: '傍晚落日', icon: '🌇' },
    { key: 'night', label: '深夜修 Bug', icon: '☾' },
    { key: 'dawn',  label: '清晨微光', icon: '🌅' },
  ];

  function detectBeijingSkyIndex() {
    const hourStr = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Shanghai', hour: '2-digit', hour12: false,
    }).format(new Date());
    const h = Number.parseInt(hourStr, 10);
    if (h >= 5 && h < 8) return 3;   // dawn
    if (h >= 8 && h < 17) return 0;  // day
    if (h >= 17 && h < 20) return 1; // dusk
    return 2;                        // night
  }

  let skyIdx = detectBeijingSkyIndex();

  const skyWindow = document.createElement('button');
  skyWindow.type = 'button';
  skyWindow.className = 'now-sky-window';
  skyWindow.dataset.sky = SKY_MODES[skyIdx].key;
  skyWindow.title = '点一下拨动天窗昼夜';
  skyWindow.setAttribute('aria-label', '北京时间昼夜微天窗，点击切换时段氛围');

  // 天体与云星图层（纯 CSS 驱动丝滑日落月升）
  const skyScene = el('span', 'sky-scene');
  skyScene.setAttribute('aria-hidden', 'true');
  skyScene.append(
    el('span', 'sky-sun'),
    el('span', 'sky-moon'),
    el('span', 'sky-cloud sky-cloud-a'),
    el('span', 'sky-cloud sky-cloud-b'),
    el('span', 'sky-star sky-star-1'),
    el('span', 'sky-star sky-star-2'),
    el('span', 'sky-star sky-star-3'),
    el('span', 'sky-star sky-star-4'),
    el('span', 'sky-star sky-star-5'),
    el('span', 'sky-shooting-star'),
    el('span', 'sky-horizon')
  );

  const skyOverlay = el('span', 'sky-overlay');
  const clockEl = el('span', 'now-clock-digits mono', '00:00:00');
  clockEl.id = 'beijing-clock';
  const skyMetaRow = el('span', 'sky-meta-row mono');
  const skyMood = el('span', 'sky-mood', `${SKY_MODES[skyIdx].icon} ${SKY_MODES[skyIdx].label}`);
  const skyHint = el('span', 'sky-hint', '拨动 ↻');
  skyMetaRow.append(skyMood, skyHint);
  skyOverlay.append(clockEl, skyMetaRow);

  skyWindow.append(skyScene, skyOverlay);

  skyWindow.addEventListener('click', () => {
    skyIdx = (skyIdx + 1) % SKY_MODES.length;
    const mode = SKY_MODES[skyIdx];
    skyWindow.dataset.sky = mode.key;
    skyMood.textContent = `${mode.icon} ${mode.label}`;
    playSkySound();
  });

  // 大水理论 / 大睡理论（带水滴抛物线 & Zzz 上浮微粒子）
  const PRINCIPLES = [
    { name: '大水理论', note: '先跑通，再打磨', tone: 'warm' },
    { name: '大睡理论', note: '睡醒再改 Bug', tone: 'sage' },
  ];
  let principleIdx = 0;

  const principlePill = document.createElement('button');
  principlePill.type = 'button';
  principlePill.className = 'now-principle-pill';
  principlePill.id = 'principle-toggle';
  principlePill.dataset.tone = 'warm';
  const pLeft = el('span', 'now-principle-left');
  const pTag = el('span', 'principle-tag mono', 'LIFE PRINCIPLE');
  const pName = el('strong', 'principle-text', PRINCIPLES[0].name);
  const pNote = el('span', 'now-principle-note', PRINCIPLES[0].note);
  pLeft.append(pTag, pName, pNote);
  const pHint = el('span', 'principle-switch-hint mono', '↻');
  principlePill.append(pLeft, pHint);

  function spawnPrincipleParticles(mode) {
    if (prefersReducedMotion()) return;
    if (mode === 'warm') {
      // 大水理论：几颗轻盈水滴向外抛散
      for (let i = 0; i < 7; i++) {
        const drop = el('span', 'fx-water-drop');
        const angle = (-Math.PI * 0.9) + Math.random() * (Math.PI * 0.8);
        const dist = 26 + Math.random() * 34;
        drop.style.setProperty('--wx', `${(Math.cos(angle) * dist).toFixed(1)}px`);
        drop.style.setProperty('--wy', `${(Math.sin(angle) * dist - 10).toFixed(1)}px`);
        principlePill.appendChild(drop);
        setTimeout(() => drop.remove(), 650);
      }
    } else {
      // 大睡理论：软绵绵飘起 4 颗 z / Z 气泡
      const glyphs = ['z', 'Z', 'z', 'Z'];
      glyphs.forEach((ch, idx) => {
        const z = el('span', 'fx-sleep-z mono', ch);
        z.style.left = `${30 + idx * 14}%`;
        z.style.animationDelay = `${idx * 70}ms`;
        principlePill.appendChild(z);
        setTimeout(() => z.remove(), 950);
      });
    }
  }

  principlePill.addEventListener('click', () => {
    principleIdx = (principleIdx + 1) % PRINCIPLES.length;
    const next = PRINCIPLES[principleIdx];
    pName.textContent = next.name;
    pNote.textContent = next.note;
    principlePill.dataset.tone = next.tone;
    spawnPrincipleParticles(next.tone);
    if (next.tone === 'warm') playWaterSound();
    else playSleepSound();
    if (!prefersReducedMotion()) {
      principlePill.classList.remove('is-popping');
      void principlePill.offsetWidth;
      principlePill.classList.add('is-popping');
    }
  });

  frontBody.append(skyWindow, principlePill);
  frontFace.append(frontTop, frontBody);

  // 实时时钟
  const clockFormat = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Shanghai', hour: '2-digit', minute: '2-digit', second: '2-digit',
  });
  function tickClock() {
    clockEl.textContent = clockFormat.format(new Date());
  }
  tickClock();
  setInterval(tickClock, 1000);

  // --- 背面：S45 交互叠牌 ---
  const backFace = el('div', 'bento-card lab-flip-face lab-flip-back');

  const backTop = el('div', 'lab-face-head');
  const backKicker = el('span', 'card-kicker mono', 'OFF-DUTY · 王者荣耀 S45');
  const flipToFrontBtn = document.createElement('button');
  flipToFrontBtn.type = 'button';
  flipToFrontBtn.className = 'lab-flip-trigger mono';
  flipToFrontBtn.textContent = '回到正面 ↻';
  backTop.append(backKicker, flipToFrontBtn);

  const backBody = el('div', 'now-back-body');
  const backCopy = el('div', 'now-back-copy');
  const backTitle = el('strong', 'now-back-title', '算力与梯度之外');
  const backCaption = el('p', 'now-back-caption', 'S45 赛季单排记录 · 点击右侧叠牌翻看下一张');
  const backFooter = el('div', 'now-back-meta');
  const stackCounter = el('span', 'mono now-stack-counter', '01 / 03');
  const aboutHobbyLink = document.createElement('a');
  aboutHobbyLink.href = './about.html#hobbies-heading';
  aboutHobbyLink.className = 'lab-inline-link mono';
  aboutHobbyLink.textContent = '更多切片 →';
  backFooter.append(stackCounter, aboutHobbyLink);
  backCopy.append(backTitle, backCaption, backFooter);

  const HOK_PHOTOS = [
    { src: './figures/hok-solo.jpg', label: 'S45 赛季单排记录' },
    { src: './figures/hok-peak.png', label: 'S45 赛季巅峰赛记录' },
    { src: './figures/hok-streak.jpg', label: 'S45 赛季连胜记录' },
  ];
  let hokOrder = [0, 1, 2];

  const photoStackBtn = document.createElement('button');
  photoStackBtn.type = 'button';
  photoStackBtn.className = 'hok-photo-stack';
  photoStackBtn.setAttribute('aria-label', '点击翻看下一张王者荣耀 S45 战绩截图');

  const hokNodes = HOK_PHOTOS.map((item, idx) => {
    const frame = el('span', 'hok-stack-card');
    const img = document.createElement('img');
    img.src = item.src;
    img.alt = item.label;
    img.loading = 'lazy';
    img.draggable = false;
    frame.appendChild(img);
    frame.dataset.idx = String(idx);
    photoStackBtn.appendChild(frame);
    return frame;
  });

  function syncHokStack() {
    hokOrder.forEach((photoIdx, depth) => {
      const node = hokNodes[photoIdx];
      node.dataset.depth = String(depth);
    });
    const topPhoto = HOK_PHOTOS[hokOrder[0]];
    backCaption.textContent = `${topPhoto.label} · 点击叠牌翻下一张`;
    stackCounter.textContent = `0${hokOrder[0] + 1} / 0${HOK_PHOTOS.length}`;
  }
  syncHokStack();

  photoStackBtn.addEventListener('click', () => {
    hokOrder.push(hokOrder.shift());
    syncHokStack();
    playFlipSound();
  });

  backBody.append(backCopy, photoStackBtn);
  backFace.append(backTop, backBody);

  flipInner.append(frontFace, backFace);
  nowFlipCard.appendChild(flipInner);

  flipToBackBtn.addEventListener('click', () => {
    nowFlipCard.classList.add('is-flipped');
    playFlipSound();
  });
  flipToFrontBtn.addEventListener('click', () => {
    nowFlipCard.classList.remove('is-flipped');
    playFlipSound();
  });

  /* ========================================================================
     4. 卡片 3：Agent 机制系列 · 12 站交互式知识路线图（2×1）
     ======================================================================== */
  const agentCard = el('section', 'bento-card lab-agent-card');
  agentCard.setAttribute('aria-label', 'Agent 核心机制系列 12 篇阅读路线');

  const agentPosts = (window.BLOG_DATA?.posts || []).filter(p => p.category === 'Agent');
  const displayPosts = agentPosts.length ? agentPosts : (window.BLOG_DATA?.posts || []).slice(0, 12);

  const agentHead = el('div', 'lab-card-head');
  agentHead.append(el('span', 'card-kicker mono', `AGENT SERIES · ${displayPosts.length} 站阅读路线`));
  const allBlogLink = document.createElement('a');
  allBlogLink.href = './blog.html?category=Agent';
  allBlogLink.className = 'lab-inline-link mono';
  allBlogLink.textContent = '完整目录 →';
  agentHead.appendChild(allBlogLink);

  const metroRail = el('div', 'agent-metro-rail');
  metroRail.setAttribute('role', 'list');

  const previewStrip = document.createElement('a');
  previewStrip.className = 'agent-preview-strip';
  const previewNum = el('span', 'agent-preview-num mono', '01');
  const previewBody = el('span', 'agent-preview-body');
  const previewTitle = el('strong', 'agent-preview-title', '');
  const previewExcerpt = el('span', 'agent-preview-excerpt', '');
  previewBody.append(previewTitle, previewExcerpt);
  const previewArrow = el('span', 'agent-preview-arrow mono', '阅读 →');
  previewStrip.append(previewNum, previewBody, previewArrow);

  const stationNodes = [];
  function selectStation(index) {
    const post = displayPosts[index];
    if (!post) return;
    stationNodes.forEach((btn, i) => btn.classList.toggle('is-active', i === index));
    previewStrip.href = post.url;
    previewNum.textContent = String(index + 1).padStart(2, '0');
    previewTitle.textContent = post.title;
    previewExcerpt.textContent = post.excerpt || '点击阅读本篇完整拆解';
  }

  displayPosts.forEach((post, index) => {
    const pill = document.createElement('a');
    pill.href = post.url;
    pill.className = 'agent-station-pill';
    pill.setAttribute('role', 'listitem');
    const num = el('span', 'station-idx mono', String(index + 1).padStart(2, '0'));
    const label = el('span', 'station-label', post.pathLabel || post.title);
    pill.append(num, label);
    pill.addEventListener('mouseenter', () => selectStation(index));
    pill.addEventListener('focus', () => selectStation(index));
    metroRail.appendChild(pill);
    stationNodes.push(pill);
  });

  if (displayPosts.length) selectStation(0);
  agentCard.append(agentHead, metroRail, previewStrip);

  /* ========================================================================
     5. 卡片 4：HKUDS/DeepTutor · 内嵌 PR #3589 并发调度微缩实验器（2×2）
        直接复用原有 #opensource-home-card，保留 6h 缓存实时同步 Stars/Forks
     ======================================================================== */
  osCard.classList.add('lab-os-card');

  const schedLab = el('div', 'scheduler-lab');
  schedLab.dataset.mode = 'window';

  const schedHead = el('div', 'scheduler-lab-head');
  const schedTitle = el('span', 'scheduler-lab-title mono', 'PR #3589 · 3-SLOT SCHEDULER LAB');
  const schedToggle = el('div', 'scheduler-mode-switch');
  schedToggle.setAttribute('role', 'group');
  schedToggle.setAttribute('aria-label', '并发调度模式对比');

  const btnBefore = document.createElement('button');
  btnBefore.type = 'button';
  btnBefore.className = 'sched-mode-btn mono';
  btnBefore.dataset.mode = 'batch';
  btnBefore.textContent = 'Before 固定批次';

  const btnAfter = document.createElement('button');
  btnAfter.type = 'button';
  btnAfter.className = 'sched-mode-btn mono is-active';
  btnAfter.dataset.mode = 'window';
  btnAfter.textContent = 'After 动态补位';

  schedToggle.append(btnBefore, btnAfter);
  schedHead.append(schedTitle, schedToggle);

  const schedStage = el('div', 'scheduler-tracks');

  const LANES = [
    {
      label: 'S1',
      tasks: [
        { id: 'T1', bLeft: 0, bWidth: 26, wLeft: 0, wWidth: 26, tone: 'accent' },
        { id: 'T4', bLeft: 58, bWidth: 28, wLeft: 27, wWidth: 28, tone: 'sage' },
      ],
      idle: { left: 27, width: 30 },
    },
    {
      label: 'S2',
      tasks: [
        { id: 'T2', bLeft: 0, bWidth: 34, wLeft: 0, wWidth: 34, tone: 'accent' },
        { id: 'T5', bLeft: 58, bWidth: 32, wLeft: 35, wWidth: 32, tone: 'sage' },
        { id: 'T6', bLeft: 91, bWidth: 9, wLeft: 68, wWidth: 10, tone: 'sage' },
      ],
      idle: { left: 35, width: 22 },
    },
    {
      label: 'S3',
      tasks: [
        { id: 'T3 慢任务', bLeft: 0, bWidth: 57, wLeft: 0, wWidth: 57, tone: 'slow' },
      ],
      idle: null,
    },
  ];

  const taskBarRefs = [];
  LANES.forEach(lane => {
    const row = el('div', 'sched-lane');
    const lbl = el('span', 'sched-lane-label mono', lane.label);
    const barTrack = el('div', 'sched-lane-track');

    if (lane.idle) {
      const idleBar = el('span', 'sched-idle-gap');
      idleBar.style.left = `${lane.idle.left}%`;
      idleBar.style.width = `${lane.idle.width}%`;
      idleBar.textContent = '空等';
      barTrack.appendChild(idleBar);
    }

    lane.tasks.forEach(t => {
      const block = el('span', `sched-task sched-task-${t.tone} mono`, t.id);
      block.style.left = `${t.wLeft}%`;
      block.style.width = `${t.wWidth}%`;
      barTrack.appendChild(block);
      taskBarRefs.push({ el: block, data: t });
    });

    row.append(lbl, barTrack);
    schedStage.appendChild(row);
  });

  const barrierLine = el('span', 'sched-barrier-line');
  const savedZone = el('span', 'sched-saved-zone mono', '-21.5%');
  schedStage.append(barrierLine, savedZone);

  const schedFoot = el('div', 'scheduler-lab-foot mono');
  schedFoot.textContent = '动态滑动窗口：槽位空闲即刻补位，研究耗时 -21.5% · 槽位利用率 +14.5pp';

  schedLab.append(schedHead, schedStage, schedFoot);

  function setSchedulerMode(mode) {
    schedLab.dataset.mode = mode;
    btnBefore.classList.toggle('is-active', mode === 'batch');
    btnAfter.classList.toggle('is-active', mode === 'window');
    taskBarRefs.forEach(({ el: node, data }) => {
      node.style.left = `${mode === 'batch' ? data.bLeft : data.wLeft}%`;
      node.style.width = `${mode === 'batch' ? data.bWidth : data.wWidth}%`;
    });
    schedFoot.textContent = mode === 'batch'
      ? '固定批次等待：T3 拖慢整批，S1 / S2 完成后只能干等屏障释放'
      : '动态滑动窗口：槽位空闲即刻补位，研究耗时 -21.5% · 槽位利用率 +14.5pp';
  }

  btnBefore.addEventListener('click', () => setSchedulerMode('batch'));
  btnAfter.addEventListener('click', () => setSchedulerMode('window'));

  const osActions = osCard.querySelector('.featured-actions');
  if (osActions) osCard.insertBefore(schedLab, osActions);
  else osCard.appendChild(schedLab);

  /* ========================================================================
     6. 卡片 5：InterviewReplay · 四图交互叠牌 + 迷你音文波形（2×2）
     ======================================================================== */
  projCard.classList.add('lab-project-card');

  const projTop = projCard.querySelector('.featured-card-top');
  const waveBadge = el('span', 'audio-wave-badge');
  waveBadge.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 5; i++) {
    waveBadge.appendChild(el('span', 'wave-bar'));
  }
  if (projTop) projTop.appendChild(waveBadge);

  const PROJ_SHOTS = [
    { src: './figures/interview-replay-summary.jpg', label: '01 智能摘要 · 章节时间轴与核心考点' },
    { src: './figures/interview-replay-detail.jpg', label: '02 问答复盘 · 音文三向锚点联动' },
    { src: './figures/interview-replay-list.jpg', label: '03 档案列表 · 求职与推免多场景管理' },
    { src: './figures/interview-replay-create.jpg', label: '04 快捷建档 · 求职 / 学院面 / 导师面模板' },
  ];
  let activeShot = 0;

  const deckWrap = el('div', 'project-deck-wrap');
  const deckStage = document.createElement('button');
  deckStage.type = 'button';
  deckStage.className = 'project-deck-stage';
  deckStage.setAttribute('aria-label', '点击切换 InterviewReplay 界面预览图');

  const deckFrames = PROJ_SHOTS.map((shot, idx) => {
    const stateClass = idx === 0 ? 'is-front' : idx === 1 ? 'is-back' : 'is-hidden';
    const frame = el('span', `project-deck-frame ${stateClass}`);
    const img = document.createElement('img');
    img.src = shot.src;
    img.alt = shot.label;
    img.loading = 'lazy';
    img.draggable = false;
    frame.appendChild(img);
    deckStage.appendChild(frame);
    return frame;
  });

  const deckMeta = el('div', 'project-deck-meta');
  const deckCaption = el('span', 'project-deck-caption mono', PROJ_SHOTS[0].label);
  const deckHint = el('span', 'project-deck-hint mono', `点击切图 1/${PROJ_SHOTS.length} ↻`);
  deckMeta.append(deckCaption, deckHint);

  deckWrap.append(deckStage, deckMeta);

  let wavePulseTimer = 0;
  function swapProjectShot() {
    activeShot = (activeShot + 1) % PROJ_SHOTS.length;
    const nextShot = (activeShot + 1) % PROJ_SHOTS.length;
    deckFrames.forEach((frame, idx) => {
      frame.classList.toggle('is-front', idx === activeShot);
      frame.classList.toggle('is-back', idx === nextShot);
      frame.classList.toggle('is-hidden', idx !== activeShot && idx !== nextShot);
    });
    deckCaption.textContent = PROJ_SHOTS[activeShot].label;
    deckHint.textContent = `点击切图 ${activeShot + 1}/${PROJ_SHOTS.length} ↻`;
    projCard.classList.add('is-wave-active');
    clearTimeout(wavePulseTimer);
    wavePulseTimer = setTimeout(() => projCard.classList.remove('is-wave-active'), 1100);
  }

  deckStage.addEventListener('click', swapProjectShot);

  const projTags = projCard.querySelector('.featured-tags');
  const projActions = projCard.querySelector('.featured-actions');
  if (projTags) projCard.insertBefore(deckWrap, projTags);
  else if (projActions) projCard.insertBefore(deckWrap, projActions);
  else projCard.appendChild(deckWrap);

  /* ========================================================================
     7. 卡片 6：Connect & Publications 收束底栏卡（4×1）
     ======================================================================== */
  const connectCard = el('section', 'bento-card lab-connect-card');
  connectCard.id = 'contact';
  connectCard.setAttribute('aria-label', '保持联系与学术成果');

  const connectStrip = el('div', 'lab-connect-strip');
  if (contactSection) {
    contactSection.id = 'contact-legacy';
    [...contactSection.querySelectorAll('.contact-card')].forEach(item => {
      item.classList.add('lab-connect-item');
      connectStrip.appendChild(item);
    });
  }

  const pubEntry = pubSection?.querySelector('.collection-entry');
  const pubItem = document.createElement('a');
  pubItem.href = './publications.html';
  pubItem.className = 'contact-card lab-connect-item lab-pub-item';
  const pubInfo = el('div', 'contact-info');
  const pubIcon = el('div', 'contact-icon-wrap lab-pub-icon');
  pubIcon.setAttribute('aria-hidden', 'true');
  pubIcon.textContent = '§';
  const pubTextWrap = el('div');
  pubTextWrap.append(
    el('span', 'contact-label', 'PUBLICATIONS'),
    el('span', 'contact-value', '论文与研究归档')
  );
  pubInfo.append(pubIcon, pubTextWrap);

  const existingPubSummary = byId('publication-summary');
  if (existingPubSummary) {
    existingPubSummary.classList.add('lab-pub-status');
    pubItem.append(pubInfo, existingPubSummary);
  } else {
    pubItem.append(pubInfo, el('span', 'mono lab-pub-fallback', '整理中 →'));
  }
  if (pubEntry) pubEntry.remove();
  connectStrip.appendChild(pubItem);
  connectCard.appendChild(connectStrip);

  [heroSection, featuredSection, blogSection, pubSection, contactSection].forEach(sec => {
    if (sec) sec.hidden = true;
  });

  /* ========================================================================
     8. 组装纸面一体化控制台 + 4 列实验台画布（FLIP 重排 + 静默拖拽换位）
     ======================================================================== */
  const stage = el('section', 'lab-bench-stage');
  stage.setAttribute('aria-label', 'xkgc__ 个人主页交互实验台');

  const bar = el('div', 'lab-bench-bar');
  const barLeft = el('div', 'lab-bench-bar-left');
  barLeft.append(el('span', 'lab-bench-kicker mono', 'LAB BENCH'));

  const tabsWrap = el('div', 'lab-view-tabs');
  tabsWrap.setAttribute('role', 'tablist');
  const tabThumb = el('span', 'lab-view-thumb');
  tabThumb.setAttribute('aria-hidden', 'true');
  tabsWrap.appendChild(tabThumb);

  const VIEWS = [
    { key: 'all', label: '全部' },
    { key: 'work', label: '工程' },
    { key: 'writing', label: '写作' },
    { key: 'life', label: '近况' },
  ];
  const tabBtns = new Map();
  VIEWS.forEach(({ key, label }) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'lab-view-tab';
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', key === 'all' ? 'true' : 'false');
    btn.dataset.view = key;
    btn.textContent = label;
    tabsWrap.appendChild(btn);
    tabBtns.set(key, btn);
  });
  barLeft.appendChild(tabsWrap);

  const barRight = el('div', 'lab-bench-bar-right');

  // 全站唯一触感音效总开关（默认静音，不打扰访客）
  const globalSoundBtn = document.createElement('button');
  globalSoundBtn.type = 'button';
  globalSoundBtn.className = 'lab-subtle-btn lab-sound-btn mono';
  globalSoundBtn.setAttribute('aria-pressed', soundEnabled ? 'true' : 'false');
  globalSoundBtn.title = '开启或关闭全页桌面触感音效（默认静音）';
  function syncSoundBtn() {
    globalSoundBtn.setAttribute('aria-pressed', soundEnabled ? 'true' : 'false');
    globalSoundBtn.classList.toggle('is-sound-on', soundEnabled);
    globalSoundBtn.textContent = soundEnabled ? '🔊 音效开' : '🔇 音效关';
  }
  syncSoundBtn();
  globalSoundBtn.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    try { localStorage.setItem(SOUND_STORAGE_KEY, soundEnabled ? 'on' : 'off'); } catch { /* ignore */ }
    syncSoundBtn();
    if (soundEnabled) playKeySound(659.25, false);
  });

  const shuffleBtn = document.createElement('button');
  shuffleBtn.type = 'button';
  shuffleBtn.className = 'lab-subtle-btn mono';
  shuffleBtn.textContent = '⇄ 重排';
  shuffleBtn.title = '随机打乱卡片顺序（也可以直接按住卡片拖拽）';

  const resetBtn = document.createElement('button');
  resetBtn.type = 'button';
  resetBtn.className = 'lab-subtle-btn mono';
  resetBtn.textContent = '↺ 复原';
  resetBtn.hidden = true;

  barRight.append(globalSoundBtn, shuffleBtn, resetBtn);
  bar.append(barLeft, barRight);

  const grid = el('div', 'lab-bench-grid');
  grid.id = 'lab-bench-grid';

  stage.append(bar, grid);
  main.insertBefore(stage, main.firstChild);

  const STORAGE_KEY = 'xkgc_lab_bench_order_v3';
  const DEFAULT_ORDER = ['hello', 'now', 'agent', 'opensource', 'project', 'connect'];

  const CARD_META = {
    hello:      { el: helloCard,   groups: ['life', 'writing'], size: 'span-2x2' },
    now:        { el: nowFlipCard, groups: ['life'],            size: 'span-2x1' },
    agent:      { el: agentCard,   groups: ['writing'],         size: 'span-2x1' },
    opensource: { el: osCard,      groups: ['work'],            size: 'span-2x2' },
    project:    { el: projCard,    groups: ['work'],            size: 'span-2x2' },
    connect:    { el: connectCard, groups: ['life'],            size: 'span-4x1' },
  };

  const cards = DEFAULT_ORDER.map(id => {
    const { el: cardEl, size } = CARD_META[id];
    cardEl.classList.add('lab-tile', size);
    cardEl.dataset.tileId = id;
    grid.appendChild(cardEl);
    return cardEl;
  });

  /* ========================================================================
     9. FLIP 动画引擎 + 视图切换 + 静默拖拽换位 + 柔光边框
     ======================================================================== */
  let currentView = 'all';
  let customOrder = loadOrder();
  const runningAnims = new WeakMap();

  function loadOrder() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || 'null');
      if (Array.isArray(saved) && saved.length === DEFAULT_ORDER.length &&
          DEFAULT_ORDER.every(id => saved.includes(id))) {
        return saved;
      }
    } catch { /* ignore */ }
    return [...DEFAULT_ORDER];
  }

  function saveOrder(order) {
    customOrder = [...order];
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(customOrder));
    } catch { /* ignore */ }
    syncResetBtn();
  }

  function syncResetBtn() {
    const isDefault = currentView === 'all' && customOrder.every((id, i) => id === DEFAULT_ORDER[i]);
    resetBtn.hidden = isDefault;
  }

  function moveThumb(key, animate = true) {
    const active = tabBtns.get(key);
    if (!active) return;
    const x = active.offsetLeft;
    const w = active.offsetWidth;
    if (!animate || prefersReducedMotion()) {
      tabThumb.style.transition = 'none';
      tabThumb.style.transform = `translateX(${x}px)`;
      tabThumb.style.width = `${w}px`;
      void tabThumb.offsetWidth;
      tabThumb.style.transition = '';
    } else {
      tabThumb.style.transform = `translateX(${x}px)`;
      tabThumb.style.width = `${w}px`;
    }
  }

  function animateFLIP(mutateDom, options = {}) {
    const { exclude = null, duration = 480 } = options;
    const items = [...grid.querySelectorAll('.lab-tile')];
    const firstRects = new Map();

    for (const item of items) {
      if (item === exclude) continue;
      const prev = runningAnims.get(item);
      if (prev) {
        prev.cancel();
        runningAnims.delete(item);
      }
      firstRects.set(item, item.getBoundingClientRect());
    }

    mutateDom();

    if (prefersReducedMotion()) return;

    for (const item of items) {
      if (item === exclude) continue;
      const first = firstRects.get(item);
      if (!first) continue;
      const last = item.getBoundingClientRect();
      const dx = first.left - last.left;
      const dy = first.top - last.top;
      const sx = first.width / Math.max(1, last.width);
      const sy = first.height / Math.max(1, last.height);

      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5 && Math.abs(sx - 1) < 0.01 && Math.abs(sy - 1) < 0.01) {
        continue;
      }

      const anim = item.animate(
        [
          { transformOrigin: 'top left', transform: `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})` },
          { transformOrigin: 'top left', transform: 'translate3d(0, 0, 0) scale(1, 1)' },
        ],
        { duration, easing: 'cubic-bezier(0.22, 1.08, 0.36, 1)' }
      );
      runningAnims.set(item, anim);
      anim.onfinish = () => {
        if (runningAnims.get(item) === anim) runningAnims.delete(item);
      };
    }
  }

  function applyLayout(viewKey, orderIds, useFlip = true) {
    currentView = viewKey;
    tabBtns.forEach((btn, key) => btn.setAttribute('aria-selected', key === viewKey ? 'true' : 'false'));
    moveThumb(viewKey, useFlip);

    const sorted = [...orderIds];
    if (viewKey !== 'all') {
      sorted.sort((a, b) => {
        const aHit = CARD_META[a].groups.includes(viewKey) ? 0 : 1;
        const bHit = CARD_META[b].groups.includes(viewKey) ? 0 : 1;
        return aHit - bHit;
      });
    }

    const mutate = () => {
      for (const id of sorted) {
        const node = CARD_META[id].el;
        const dimmed = viewKey !== 'all' && !CARD_META[id].groups.includes(viewKey);
        node.classList.toggle('is-dimmed', dimmed);
        grid.appendChild(node);
      }
    };

    if (useFlip) animateFLIP(mutate);
    else mutate();
    syncResetBtn();
  }

  applyLayout('all', customOrder, false);
  requestAnimationFrame(() => moveThumb('all', false));
  window.addEventListener('resize', () => moveThumb(currentView, false));

  tabsWrap.addEventListener('click', event => {
    const btn = event.target.closest('.lab-view-tab');
    if (!btn) return;
    const next = btn.dataset.view;
    if (next === currentView) return;
    applyLayout(next, customOrder, true);
  });

  shuffleBtn.addEventListener('click', () => {
    const head = customOrder.filter(id => id !== 'connect');
    let tries = 0;
    do {
      for (let i = head.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [head[i], head[j]] = [head[j], head[i]];
      }
      tries++;
    } while (head.every((id, i) => id === customOrder[i]) && tries < 6);
    const next = [...head, 'connect'];
    saveOrder(next);
    applyLayout('all', next, true);
    playShuffleSound();
  });

  resetBtn.addEventListener('click', () => {
    saveOrder(DEFAULT_ORDER);
    applyLayout('all', DEFAULT_ORDER, true);
  });

  const INTERACTIVE = 'a, button, input, textarea, select, summary, label, [role="button"]';
  let drag = null;

  function onDown(event) {
    if (event.button !== 0) return;
    if (event.target.closest(INTERACTIVE)) return;
    const card = event.currentTarget;
    drag = {
      card,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      dx: 0,
      dy: 0,
      tilt: 0,
      active: false,
      lastSwapAt: 0,
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  }

  function onMove(event) {
    if (!drag || event.pointerId !== drag.pointerId) return;
    const rawDx = event.clientX - drag.startX;
    const rawDy = event.clientY - drag.startY;
    if (!drag.active) {
      if (Math.hypot(rawDx, rawDy) < 7) return;
      drag.active = true;
      drag.card.classList.add('is-dragging');
      grid.classList.add('is-any-dragging');
      document.body.style.userSelect = 'none';
      try { drag.card.setPointerCapture(event.pointerId); } catch { /* ignore */ }
    }
    event.preventDefault();
    const vx = event.clientX - drag.lastX;
    drag.lastX = event.clientX;
    drag.tilt = Math.max(-2.6, Math.min(2.6, drag.tilt * 0.72 + vx * 0.2));
    drag.dx = event.clientX - drag.startX;
    drag.dy = event.clientY - drag.startY;

    const tiltStr = prefersReducedMotion() ? '' : ` rotate(${drag.tilt.toFixed(2)}deg)`;
    drag.card.style.transform = `translate3d(${drag.dx}px, ${drag.dy}px, 0) scale(1.018)${tiltStr}`;

    const now = performance.now();
    if (now - drag.lastSwapAt < 190) return;

    const siblings = [...grid.querySelectorAll('.lab-tile')];
    const target = siblings.find(other => {
      if (other === drag.card) return false;
      const r = other.getBoundingClientRect();
      return event.clientX >= r.left + 16 && event.clientX <= r.right - 16 &&
             event.clientY >= r.top + 16 && event.clientY <= r.bottom - 16;
    });
    if (!target) return;

    drag.lastSwapAt = now;
    const before = drag.card.getBoundingClientRect();
    animateFLIP(() => {
      const list = [...grid.querySelectorAll('.lab-tile')];
      const from = list.indexOf(drag.card);
      const to = list.indexOf(target);
      if (from < 0 || to < 0) return;
      if (from < to) grid.insertBefore(drag.card, target.nextSibling);
      else grid.insertBefore(drag.card, target);
    }, { exclude: drag.card, duration: 380 });

    const after = drag.card.getBoundingClientRect();
    drag.startX += (after.left - before.left);
    drag.startY += (after.top - before.top);
    drag.dx = event.clientX - drag.startX;
    drag.dy = event.clientY - drag.startY;
    drag.card.style.transform = `translate3d(${drag.dx}px, ${drag.dy}px, 0) scale(1.018)${tiltStr}`;

    saveOrder([...grid.querySelectorAll('.lab-tile')].map(n => n.dataset.tileId));
  }

  function onUp(event) {
    if (!drag || event.pointerId !== drag.pointerId) return;
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    const { card, active, dx, dy, tilt } = drag;
    drag = null;
    if (!active) return;

    document.body.style.userSelect = '';
    grid.classList.remove('is-any-dragging');
    card.classList.remove('is-dragging');
    card.style.transform = '';

    if (!prefersReducedMotion()) {
      const anim = card.animate(
        [
          { transform: `translate3d(${dx}px, ${dy}px, 0) scale(1.018) rotate(${tilt.toFixed(2)}deg)` },
          { transform: 'translate3d(0, 0, 0) scale(1) rotate(0deg)' },
        ],
        { duration: 340, easing: 'cubic-bezier(0.22, 1.12, 0.36, 1)' }
      );
      runningAnims.set(card, anim);
    }
  }

  cards.forEach(card => card.addEventListener('pointerdown', onDown));

  let rafId = 0;
  let lastPointer = null;
  const glowTargets = [helloCard, frontFace, backFace, agentCard, osCard, projCard, connectCard];

  grid.addEventListener('pointermove', event => {
    lastPointer = { x: event.clientX, y: event.clientY };
    if (rafId) return;
    rafId = requestAnimationFrame(() => {
      rafId = 0;
      if (!lastPointer) return;
      for (const target of glowTargets) {
        const r = target.getBoundingClientRect();
        target.style.setProperty('--mx', `${lastPointer.x - r.left}px`);
        target.style.setProperty('--my', `${lastPointer.y - r.top}px`);
      }
    });
  });

  /* ========================================================================
     10. 墨水涟漪主题切换联动音效 + 克制按钮微磁吸（仅桌面精确指针生效）
     ======================================================================== */
  window.addEventListener('xkgc:theme-toggled', () => {
    playSkySound();
  });

  const canMagnet = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (canMagnet) {
    const magneticTargets = [
      ...helloCard.querySelectorAll('.btn'),
      ...barRight.querySelectorAll('.lab-subtle-btn'),
      flipToBackBtn,
      flipToFrontBtn,
      byId('theme-toggle-btn'),
    ].filter(Boolean);

    magneticTargets.forEach(btn => {
      btn.classList.add('is-magnetic');
      btn.addEventListener('pointermove', event => {
        if (prefersReducedMotion()) return;
        const r = btn.getBoundingClientRect();
        const relX = (event.clientX - (r.left + r.width / 2)) / (r.width / 2);
        const relY = (event.clientY - (r.top + r.height / 2)) / (r.height / 2);
        const mx = Math.max(-1, Math.min(1, relX)) * 4;
        const my = Math.max(-1, Math.min(1, relY)) * 3;
        btn.style.setProperty('--mag-x', `${mx.toFixed(2)}px`);
        btn.style.setProperty('--mag-y', `${my.toFixed(2)}px`);
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.setProperty('--mag-x', '0px');
        btn.style.setProperty('--mag-y', '0px');
      });
    });
  }
})();
