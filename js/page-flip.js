/**
 * Interactive 3D Book Page Flip component for Case Studies & Projects.
 * Supports pointer/touch drag-to-flip with live lighting shadows, tap-to-turn corners,
 * keyboard navigation, chapter index jumps, and responsive single-page mobile flip.
 */
export function createPageFlipBook({
  container,
  items = [],
  onOpenDetail,
  onResetFilters,
}) {
  if (!container) return null;

  let currentSheet = 0; // Number of sheets currently flipped to the left (0 .. items.length)
  let sheets = [];
  let isSingleMode = window.innerWidth <= 820;

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function buildCoverLeftHtml() {
    const tocItems = items
      .map(
        (item, idx) => `
        <button class="flip-toc-item" type="button" data-jump-sheet="${idx}">
          <span class="flip-toc-num">${String(idx + 1).padStart(2, '0')}</span>
          <span class="flip-toc-title">${item.title}</span>
          <span class="flip-toc-badge">${item.category === 'production' ? 'PROD' : item.badge}</span>
        </button>`
      )
      .join('');

    return `
      <div class="flip-page-inner">
        <div class="flip-page-top">
          <span class="chip-cyan">ENGINEERING DOSSIER</span>
          <span class="flip-page-num">INDEX</span>
        </div>
        <h3 class="flip-cover-title">Case Studies &amp; Production Systems</h3>
        <p class="flip-cover-desc">
          Drag any page across the spine—or tap a project below—to flip through backend systems, training builds, and academic ML work.
        </p>
        <div class="flip-toc-list">${tocItems}</div>
        <div class="flip-cover-foot">
          <span>↔ Drag page edge to flip</span>
        </div>
      </div>`;
  }

  function buildBackCoverRightHtml() {
    return `
      <div class="flip-page-inner flip-end-page">
        <span class="chip-emerald">END OF DOSSIER</span>
        <h3 class="flip-cover-title">Want to discuss these systems?</h3>
        <p class="flip-cover-desc">
          Production Google-client tools remain under NDA, while engineering walkthroughs and technical design decisions are available for interviews.
        </p>
        <div class="flip-end-actions">
          <button class="btn-secondary flip-restart-btn" type="button">↺ Back to Cover</button>
          <a class="btn-primary" href="#contact">Contact Sai →</a>
        </div>
      </div>`;
  }

  function buildSheetFrontHtml(item, idx) {
    return `
      <div class="flip-page-inner">
        <div class="flip-page-top">
          <span class="${item.category === 'production' ? 'chip-emerald' : 'chip-cyan'}">${item.badge}</span>
          <span class="flip-page-num">${String(idx + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}</span>
        </div>
        <span class="flip-scope">${item.scope}</span>
        <h3 class="flip-title">${item.title}</h3>
        <div class="work-flow">${item.flow}</div>
        <p class="flip-summary">${item.summary}</p>
        <div class="tag-row">
          ${item.tags.map((t) => `<span class="tag">${t}</span>`).join('')}
        </div>
        <div class="flip-page-foot">
          <button class="detail-btn" type="button" data-work-id="${item.id}">Full Breakdown →</button>
          <span class="flip-drag-cue" aria-hidden="true">Drag to turn ↷</span>
        </div>
      </div>`;
  }

  function buildSheetBackHtml(item, idx) {
    return `
      <div class="flip-page-inner flip-page-back-inner">
        <div class="flip-page-top">
          <span class="chip-slate">CONTRIBUTIONS · ${String(idx + 1).padStart(2, '0')}</span>
          <span class="flip-page-num">${item.scope}</span>
        </div>
        <h4 class="flip-back-heading">${item.title}</h4>
        <ul class="flip-bullets">
          ${item.bullets.map((b) => `<li>${b}</li>`).join('')}
        </ul>
        <p class="flip-nda-note">${item.note}</p>
        <div class="flip-page-foot">
          <span class="flip-drag-cue" aria-hidden="true">↶ Drag right to turn back</span>
          <button class="detail-btn" type="button" data-work-id="${item.id}">Inspect Modal →</button>
        </div>
      </div>`;
  }

  if (!items.length) {
    container.innerHTML = `
      <div class="flip-empty">
        <h3>No matching projects</h3>
        <p>Try a different keyword or reset your filter.</p>
        <button class="btn-secondary flip-clear-btn" type="button">Reset Filter</button>
      </div>`;
    container.querySelector('.flip-clear-btn')?.addEventListener('click', () => onResetFilters?.());
    return { destroy() {} };
  }

  const totalSpreads = items.length + 1;
  container.innerHTML = `
    <div class="flip-stage">
      <div class="flip-book ${isSingleMode ? 'is-single' : ''}" role="region" aria-label="Interactive Case Studies Book">
        <div class="flip-cover-crease" aria-hidden="true"></div>
        <div class="flip-book-inner">
          <div class="flip-spine-shadow" aria-hidden="true"></div>
          <div class="flip-base flip-base-left">${buildCoverLeftHtml()}</div>
          <div class="flip-base flip-base-right">${buildBackCoverRightHtml()}</div>
          <div class="flip-sheets-layer"></div>
        </div>
      </div>
    </div>
    <div class="flip-controls">
      <button id="flip-prev-btn" class="util-btn" type="button" aria-label="Previous page">← Prev</button>
      <div class="flip-dots" role="tablist" aria-label="Case study pages"></div>
      <span id="flip-counter" class="flip-counter">Cover · 1 / ${items.length}</span>
      <button id="flip-next-btn" class="util-btn" type="button" aria-label="Next page">Next →</button>
    </div>
  `;

  const bookEl = container.querySelector('.flip-book');
  const sheetsLayer = container.querySelector('.flip-sheets-layer');
  const prevBtn = container.querySelector('#flip-prev-btn');
  const nextBtn = container.querySelector('#flip-next-btn');
  const counterEl = container.querySelector('#flip-counter');
  const dotsEl = container.querySelector('.flip-dots');

  // Render sheets
  sheets = items.map((item, idx) => {
    const el = document.createElement('article');
    el.className = `flip-sheet ${item.category === 'production' ? 'is-prod' : ''}`;
    el.dataset.sheetIdx = String(idx);
    el.innerHTML = `
      <div class="flip-face flip-front">
        ${buildSheetFrontHtml(item, idx)}
        <div class="flip-curl-shade" aria-hidden="true"></div>
      </div>
      <div class="flip-face flip-back">
        ${buildSheetBackHtml(item, idx)}
        <div class="flip-curl-shade" aria-hidden="true"></div>
      </div>
    `;
    sheetsLayer.appendChild(el);
    return { el, angle: 0, item, idx };
  });

  // Render pagination dots
  for (let s = 0; s < totalSpreads; s++) {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'flip-dot';
    dot.setAttribute('aria-label', s === items.length ? 'End cover' : `Jump to ${items[s].title}`);
    dot.addEventListener('click', () => goToSheet(s));
    dotsEl.appendChild(dot);
  }

  function applyLayout(animate = true, draggingIdx = -1) {
    const total = sheets.length;
    sheets.forEach((s, i) => {
      const flipped = i < currentSheet;
      if (i !== draggingIdx) {
        s.angle = flipped ? (isSingleMode ? -115 : -180) : 0;
      }

      s.el.style.transition =
        i === draggingIdx || !animate
          ? 'none'
          : 'transform 0.52s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.32s ease';

      if (i === draggingIdx) {
        s.el.style.zIndex = String(total + 20);
      } else if (flipped) {
        s.el.style.zIndex = String(i + 2);
      } else {
        s.el.style.zIndex = String(total - i + 2);
      }

      const norm = clamp(Math.abs(s.angle) / 180, 0, 1);
      const lift = Math.sin(norm * Math.PI);
      const shade = lift * 0.52;
      s.el.style.setProperty('--flip-shade', shade.toFixed(3));
      s.el.classList.toggle('is-turning', i === draggingIdx || (lift > 0.02));
      s.el.style.transform = `rotateY(${s.angle.toFixed(2)}deg) translateZ(${(lift * 14).toFixed(1)}px)`;

      if (isSingleMode) {
        const isCurrentVisible = i === currentSheet || i === draggingIdx;
        s.el.style.opacity = flipped && i !== draggingIdx ? '0' : isCurrentVisible || i > currentSheet ? '1' : '0';
        s.el.style.pointerEvents = i === currentSheet ? 'auto' : 'none';
      } else {
        s.el.style.opacity = '1';
        s.el.style.pointerEvents = i === currentSheet || i === currentSheet - 1 ? 'auto' : 'none';
      }
    });

    prevBtn.disabled = currentSheet <= 0;
    nextBtn.disabled = currentSheet >= items.length;
    if (currentSheet >= items.length) {
      counterEl.textContent = `Dossier End · ${items.length} / ${items.length}`;
    } else {
      counterEl.textContent = `Project ${currentSheet + 1} / ${items.length}`;
    }

    dotsEl.querySelectorAll('.flip-dot').forEach((d, i) => {
      d.classList.toggle('is-active', i === currentSheet);
    });
  }

  function goToSheet(target) {
    currentSheet = clamp(target, 0, items.length);
    applyLayout(true);
  }

  // Drag-to-flip gesture handling
  let dragState = null;

  const onPointerDown = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    if (e.target.closest('button, a, input')) return;

    const rect = bookEl.getBoundingClientRect();
    const relX = e.clientX - rect.left;
    const isRightHalf = isSingleMode ? true : relX >= rect.width * 0.5;

    let targetIdx = -1;
    let startAngle = 0;

    if (isSingleMode) {
      // Single page mode: swipe left turns forward, swipe right from left edge turns back
      if (relX < rect.width * 0.25 && currentSheet > 0) {
        targetIdx = currentSheet - 1;
        startAngle = -115;
      } else if (currentSheet < items.length) {
        targetIdx = currentSheet;
        startAngle = 0;
      } else if (currentSheet > 0) {
        targetIdx = currentSheet - 1;
        startAngle = -115;
      }
    } else if (isRightHalf && currentSheet < items.length) {
      targetIdx = currentSheet;
      startAngle = 0;
    } else if (!isRightHalf && currentSheet > 0) {
      targetIdx = currentSheet - 1;
      startAngle = -180;
    }

    if (targetIdx < 0) return;

    dragState = {
      idx: targetIdx,
      startX: e.clientX,
      lastX: e.clientX,
      lastTime: performance.now(),
      vx: 0,
      startAngle,
      dragSpan: isSingleMode ? rect.width * 0.8 : rect.width * 0.5,
      moved: false,
      pointerId: e.pointerId,
    };

    bookEl.classList.add('is-dragging');
    bookEl.setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e) => {
    if (!dragState) return;
    const dx = e.clientX - dragState.startX;
    if (Math.abs(dx) > 5) dragState.moved = true;

    const now = performance.now();
    const dt = Math.max(1, now - dragState.lastTime);
    dragState.vx = (e.clientX - dragState.lastX) / dt;
    dragState.lastX = e.clientX;
    dragState.lastTime = now;

    const maxSwing = isSingleMode ? 115 : 180;
    const deltaDeg = (dx / dragState.dragSpan) * maxSwing;
    const nextAngle = clamp(dragState.startAngle + deltaDeg, -maxSwing, 0);

    sheets[dragState.idx].angle = nextAngle;
    applyLayout(false, dragState.idx);
  };

  const endDrag = () => {
    if (!dragState) return;
    const { idx, startAngle, moved, vx } = dragState;
    const sheetAngle = sheets[idx].angle;
    const maxSwing = isSingleMode ? 115 : 180;
    dragState = null;
    bookEl.classList.remove('is-dragging');

    if (!moved) {
      // Tap on side flips cleanly in that direction
      if (startAngle === 0) {
        goToSheet(idx + 1);
      } else {
        goToSheet(idx);
      }
      return;
    }

    // Decide snap forward vs snap back based on angle threshold + flick velocity
    if (vx < -0.35) {
      goToSheet(idx + 1);
    } else if (vx > 0.35) {
      goToSheet(idx);
    } else if (sheetAngle < -maxSwing * 0.45) {
      goToSheet(idx + 1);
    } else {
      goToSheet(idx);
    }
  };

  bookEl.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);

  prevBtn.addEventListener('click', () => goToSheet(currentSheet - 1));
  nextBtn.addEventListener('click', () => goToSheet(currentSheet + 1));

  container.querySelectorAll('[data-jump-sheet]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = Number(btn.dataset.jumpSheet);
      if (!Number.isNaN(target)) goToSheet(target);
    });
  });

  container.querySelector('.flip-restart-btn')?.addEventListener('click', () => goToSheet(0));

  container.querySelectorAll('[data-work-id]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const item = items.find((w) => w.id === btn.dataset.workId);
      if (item) onOpenDetail?.(item);
    });
  });

  const onResize = () => {
    const nextSingle = window.innerWidth <= 820;
    if (nextSingle !== isSingleMode) {
      isSingleMode = nextSingle;
      bookEl.classList.toggle('is-single', isSingleMode);
      applyLayout(false);
    }
  };
  window.addEventListener('resize', onResize);

  applyLayout(false);

  return {
    destroy() {
      bookEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', endDrag);
      window.removeEventListener('pointercancel', endDrag);
      window.removeEventListener('resize', onResize);
    },
  };
}
