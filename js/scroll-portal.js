/**
 * Nested 3D Scroll Portal for Delivery Workflow, Experience Timeline, Track Record & Education.
 * Renders stacked concentric frames nested one inside the next that fly toward the viewer on scroll.
 */
export function initScrollPortal({
  trackEl,
  stickyEl,
  viewportEl,
  navEl,
  progressFillEl,
  counterEl,
} = {}) {
  if (!trackEl || !stickyEl || !viewportEl) return null;

  const frames = Array.from(viewportEl.querySelectorAll('.portal-frame'));
  const navButtons = navEl ? Array.from(navEl.querySelectorAll('[data-portal-idx]')) : [];
  const total = frames.length;
  if (!total) return null;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stickyTopOffset = 68;
  let activeIdx = 0;
  let rafId = 0;

  function isCompactMode() {
    return prefersReducedMotion || window.innerWidth <= 780;
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function update() {
    rafId = 0;
    if (isCompactMode()) {
      frames.forEach((frame) => {
        frame.style.zIndex = '';
        frame.style.opacity = '';
        frame.style.transform = '';
        frame.style.filter = '';
        frame.style.pointerEvents = '';
        frame.classList.remove('is-front', 'is-nested-preview');
      });
      return;
    }

    const trackRect = trackEl.getBoundingClientRect();
    const travel = Math.max(1, trackEl.offsetHeight - stickyEl.offsetHeight);
    const scrolled = clamp(stickyTopOffset - trackRect.top, 0, travel);
    const ratio = scrolled / travel;
    const progress = ratio * (total - 1);

    const nearest = Math.round(progress);
    if (nearest !== activeIdx) {
      activeIdx = nearest;
      navButtons.forEach((btn, i) => btn.classList.toggle('is-active', i === activeIdx));
      if (counterEl) {
        counterEl.textContent = `${String(activeIdx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
      }
    }

    if (progressFillEl) {
      progressFillEl.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }

    frames.forEach((frame, i) => {
      const d = i - progress; // d=0 active center; d>0 nested deeper inside; d<0 passed camera

      let scale;
      let opacity;
      let zPx;
      let blurPx = 0;
      let pointer = 'none';

      if (d >= 0) {
        // Nested deeper one inside the next
        scale = Math.pow(0.82, d);
        zPx = -d * 180;
        opacity = d > 3.2 ? 0 : Math.max(0.14, 1 - d * 0.24);
        blurPx = d > 0.35 ? Math.min(3.5, (d - 0.35) * 1.1) : 0;
        if (Math.abs(d) < 0.45) pointer = 'auto';
      } else {
        // Fly past camera smoothly
        const past = -d;
        scale = 1 + past * 0.55;
        zPx = past * 210;
        opacity = Math.max(0, 1 - past * 1.45);
        blurPx = past * 3.5;
      }

      const zIndex = Math.round(100 - Math.abs(d) * 10);
      frame.style.zIndex = String(zIndex);
      frame.style.opacity = opacity.toFixed(3);
      frame.style.transform = `translate3d(-50%, -50%, ${zPx.toFixed(1)}px) scale(${scale.toFixed(4)})`;
      frame.style.filter = blurPx > 0.15 ? `blur(${blurPx.toFixed(2)}px)` : 'none';
      frame.style.pointerEvents = pointer;
      frame.classList.toggle('is-front', Math.abs(d) < 0.38);
      frame.classList.toggle('is-nested-preview', d >= 0.38 && d <= 2.6);
    });
  }

  function scheduleUpdate() {
    if (!rafId) rafId = requestAnimationFrame(update);
  }

  function scrollToFrame(idx) {
    const targetIdx = clamp(idx, 0, total - 1);
    if (isCompactMode()) {
      navButtons.forEach((btn, i) => btn.classList.toggle('is-active', i === targetIdx));
      if (counterEl) {
        counterEl.textContent = `${String(targetIdx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
      }
      frames[targetIdx]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    const trackTopDoc = trackEl.getBoundingClientRect().top + window.scrollY;
    const travel = Math.max(1, trackEl.offsetHeight - stickyEl.offsetHeight);
    const targetScroll = trackTopDoc - stickyTopOffset + (targetIdx / Math.max(1, total - 1)) * travel;
    window.scrollTo({ top: Math.max(0, targetScroll), behavior: 'smooth' });
  }

  navButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.portalIdx);
      if (!Number.isNaN(idx)) scrollToFrame(idx);
    });
  });

  // Clicking a visibly nested deeper frame jumps directly into it
  frames.forEach((frame, idx) => {
    frame.addEventListener('click', (e) => {
      if (idx !== activeIdx && !e.target.closest('a, button')) {
        scrollToFrame(idx);
      }
    });
  });

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  update();

  return {
    destroy() {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    },
  };
}
