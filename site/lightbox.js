(() => {
  'use strict';

  function initLightbox(dialogId = 'media-lightbox') {
    const dialog = document.getElementById(dialogId);
    if (!dialog) return null;

    const preview = dialog.querySelector('img');
    const caption = dialog.querySelector('.media-lightbox-caption');
    const counter = dialog.querySelector('.media-lightbox-counter');
    const prevBtn = dialog.querySelector('.media-lightbox-prev');
    const nextBtn = dialog.querySelector('.media-lightbox-next');
    const zoomOutBtn = dialog.querySelector('.media-lightbox-zoom-out');
    const zoomResetBtn = dialog.querySelector('.media-lightbox-zoom-reset');
    const zoomInBtn = dialog.querySelector('.media-lightbox-zoom-in');
    const closeBtn = dialog.querySelector('.media-lightbox-close');
    if (!preview || !closeBtn) return null;

    preview.draggable = false;

    const MIN_SCALE = 1;
    const MAX_SCALE = 3.5;
    let items = [];
    let currentIndex = 0;
    let scale = 1;
    let panX = 0;
    let panY = 0;
    let dragging = false;
    let dragged = false;
    let startX = 0;
    let startY = 0;

    function applyTransform() {
      preview.style.transform = `translate3d(${panX}px, ${panY}px, 0) scale(${scale})`;
      preview.classList.toggle('is-zoomed', scale > 1);
      preview.classList.toggle('is-dragging', dragging);
      if (zoomResetBtn) zoomResetBtn.textContent = `${Math.round(scale * 100)}%`;
      if (zoomOutBtn) zoomOutBtn.disabled = scale <= MIN_SCALE;
      if (zoomInBtn) zoomInBtn.disabled = scale >= MAX_SCALE;
    }

    function resetZoom() {
      scale = 1;
      panX = 0;
      panY = 0;
      dragging = false;
      applyTransform();
    }

    function setScale(nextScale) {
      const clamped = Math.min(MAX_SCALE, Math.max(MIN_SCALE, Math.round(nextScale * 100) / 100));
      scale = clamped;
      if (scale <= 1) {
        panX = 0;
        panY = 0;
      }
      applyTransform();
    }

    function render() {
      const current = items[currentIndex];
      if (!current) return;
      resetZoom();
      preview.src = current.src;
      preview.alt = current.alt;
      if (caption) {
        caption.textContent = current.caption;
        caption.hidden = !current.caption;
      }
      const multi = items.length > 1;
      if (counter) {
        counter.textContent = multi ? `${currentIndex + 1} / ${items.length}` : '';
        counter.hidden = !multi;
      }
      if (prevBtn) prevBtn.hidden = !multi;
      if (nextBtn) nextBtn.hidden = !multi;
    }

    function step(delta) {
      if (items.length <= 1) return;
      currentIndex = (currentIndex + delta + items.length) % items.length;
      render();
    }

    function openGroup(groupItems, startIndex = 0) {
      if (!groupItems.length) return;
      items = groupItems;
      currentIndex = Math.max(0, Math.min(startIndex, items.length - 1));
      render();
      if (!dialog.open) dialog.showModal();
    }

    closeBtn.addEventListener('click', () => dialog.close());
    if (prevBtn) prevBtn.addEventListener('click', () => step(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => step(1));
    if (zoomOutBtn) zoomOutBtn.addEventListener('click', () => setScale(scale - 0.5));
    if (zoomInBtn) zoomInBtn.addEventListener('click', () => setScale(scale + 0.5));
    if (zoomResetBtn) zoomResetBtn.addEventListener('click', resetZoom);

    dialog.addEventListener('close', resetZoom);

    dialog.addEventListener('click', event => {
      if (dragged) {
        dragged = false;
        return;
      }
      if (event.target === dialog) dialog.close();
    });

    // 滚轮缩放
    dialog.addEventListener('wheel', event => {
      if (!dialog.open) return;
      event.preventDefault();
      const delta = event.deltaY < 0 ? 0.25 : -0.25;
      setScale(scale + delta);
    }, { passive: false });

    // 双击切换 100% <-> 200%
    preview.addEventListener('dblclick', event => {
      event.preventDefault();
      if (scale > 1) resetZoom();
      else setScale(2);
    });

    // 放大后按住拖拽平移
    preview.addEventListener('pointerdown', event => {
      if (scale <= 1 || event.button !== 0) return;
      dragging = true;
      dragged = false;
      startX = event.clientX - panX;
      startY = event.clientY - panY;
      preview.setPointerCapture(event.pointerId);
      applyTransform();
    });

    preview.addEventListener('pointermove', event => {
      if (!dragging) return;
      const nextX = event.clientX - startX;
      const nextY = event.clientY - startY;
      if (Math.abs(nextX - panX) > 2 || Math.abs(nextY - panY) > 2) {
        dragged = true;
      }
      panX = nextX;
      panY = nextY;
      applyTransform();
    });

    function endDrag(event) {
      if (!dragging) return;
      dragging = false;
      try { preview.releasePointerCapture(event.pointerId); } catch {}
      applyTransform();
    }

    preview.addEventListener('pointerup', endDrag);
    preview.addEventListener('pointercancel', endDrag);

    // 键盘快捷键：左右切图、+/- 缩放、0 重置
    dialog.addEventListener('keydown', event => {
      if (!dialog.open) return;
      if (event.key === 'ArrowLeft' && items.length > 1) {
        event.preventDefault();
        step(-1);
      } else if (event.key === 'ArrowRight' && items.length > 1) {
        event.preventDefault();
        step(1);
      } else if (event.key === '+' || event.key === '=') {
        event.preventDefault();
        setScale(scale + 0.5);
      } else if (event.key === '-') {
        event.preventDefault();
        setScale(scale - 0.5);
      } else if (event.key === '0') {
        event.preventDefault();
        resetZoom();
      }
    });

    document.addEventListener('click', event => {
      const trigger = event.target.closest('[data-lightbox-trigger]');
      if (!trigger) return;
      const img = trigger.querySelector('img');
      if (!img) return;

      const scope = trigger.closest('[data-lightbox-group]') || trigger.parentElement;
      const triggers = scope ? [...scope.querySelectorAll('[data-lightbox-trigger]')] : [trigger];
      const groupItems = triggers
        .map(node => {
          const nodeImg = node.querySelector('img');
          if (!nodeImg) return null;
          return {
            src: nodeImg.currentSrc || nodeImg.src,
            alt: nodeImg.alt || '',
            caption: node.dataset.lightboxCaption || '',
          };
        })
        .filter(Boolean);
      const startIndex = Math.max(0, triggers.indexOf(trigger));
      openGroup(groupItems, startIndex);
    });

    return { openGroup, resetZoom, close: () => dialog.close() };
  }

  window.MediaLightbox = { init: initLightbox };
  initLightbox();
})();
