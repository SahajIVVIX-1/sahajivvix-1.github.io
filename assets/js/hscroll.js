// Carousels for the projects and products tracks ([data-hs]).
//
// One card sits in the middle; the cards before and after it peek in at the sides, blurred and dimmed, so it is clear
// there is more. Every 5 seconds it moves on to the next card (after the last, back to the first), smoothly.
// It waits while the pointer is over it, while something in it has focus, for a while after the visitor uses it
// (swipe, arrows, tabs, keys), while it is off screen or the tab is hidden, and always with reduced motion or in plain
// view. The pause button stops it for good (WCAG 2.2.2).
//
// Wide screens (.hs--on, the same query as main.css): cards keep their fixed-height two-column layout and the track is
// moved with a transform. Everywhere else (phones, reduced motion, no JavaScript) the track is a native swipeable row
// with scroll-snap; this module scrolls it and keeps the counter, tabs and the blur in step.
//
// Anything that jumps to a card (links, the rail, the palette, chat tools, the embedding map, #hash, Tab focus) goes
// through reveal(): the page scrolls to the carousel and the carousel turns to that card.
const WIDE = '(min-width: 1100px) and (min-height: 680px) and (prefers-reduced-motion: no-preference)';
const EVERY = 5000;      // ms a card stays before the next one comes in
const RESUME = 9000;     // ms of quiet after the visitor used the carousel before it moves on its own again
const SLIDE = 900;       // ms of one step on wide screens (a loop back to the first card takes a little longer)
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (t) => t * t * t * (t * (t * 6 - 15) + 10); // smootherstep: slow start, slow finish
const reducedMQ = matchMedia('(prefers-reduced-motion: reduce)');
const ICON = {
  prev: '<svg class="ico" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3.5 5.5 8l4.5 4.5"/></svg>',
  next: '<svg class="ico" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3.5 10.5 8 6 12.5"/></svg>',
  pause: '<svg class="ico" viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true"><rect x="4" y="3.5" width="2.6" height="9" rx="1"/><rect x="9.4" y="3.5" width="2.6" height="9" rx="1"/></svg>',
  play: '<svg class="ico" viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M5 3.3v9.4a.6.6 0 0 0 .9.5l7.3-4.7a.6.6 0 0 0 0-1L5.9 2.8a.6.6 0 0 0-.9.5Z"/></svg>',
};

const byTrack = new WeakMap();

function setup(hs) {
  const pin = hs.querySelector('.hs-pin');
  const track = hs.querySelector('[data-hs-track]');
  if (!pin || !track) return null;
  const bar = hs.querySelector('.hs-bar');
  const nEl = hs.querySelector('[data-hs-n]');
  const tabsEl = hs.querySelector('[data-hs-tabs]');
  const fill = hs.querySelector('[data-hs-fill]');
  const cards = () => [...track.children].filter((c) => c.classList.contains('card'));
  hs.classList.add('hs--js');
  const st = { hs, track, on: false, index: 0, pos: 0, offsets: [0], shift: 0, visible: false, near: false };

  // ---- controls: previous, next, pause/play ----
  const ctr = document.createElement('span');
  ctr.className = 'hs-ctl';
  ctr.innerHTML = `<button type="button" class="hs-btn" data-hs-prev aria-label="Previous card">${ICON.prev}</button><button type="button" class="hs-btn" data-hs-play aria-label="Pause the carousel" aria-pressed="false">${ICON.pause}</button><button type="button" class="hs-btn" data-hs-next aria-label="Next card">${ICON.next}</button>`;
  bar?.append(ctr);
  const playBtn = ctr.querySelector('[data-hs-play]');
  track.setAttribute('aria-roledescription', 'carousel');

  // One small tab per card: jump straight to it. The current one is marked, and so is its card.
  let tabs = [];
  const buildTabs = () => {
    if (!tabsEl) return;
    tabsEl.replaceChildren(...cards().map((c, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'hs-tab';
      b.textContent = c.querySelector('.card-title')?.textContent || String(i + 1);
      b.title = b.textContent;
      b.addEventListener('click', () => go(cards().indexOf(c), { user: true }));
      return b;
    }));
    tabs = [...tabsEl.children];
  };
  let lastMark = -1;
  const mark = (i) => {
    const cs = cards();
    if (tabs.length !== cs.length) { buildTabs(); lastMark = -1; }
    if (i === lastMark) return;
    lastMark = i;
    tabs.forEach((t, k) => { t.classList.toggle('is-on', k === i); if (k === i) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current'); });
    // the cards at the sides are seen (blurred) but not used: inert keeps Tab and screen readers on the current one;
    // the tabs, arrows and keys switch cards
    cs.forEach((c, k) => { c.classList.toggle('is-active', k === i); c.inert = k !== i; });
    const on = tabs[i];
    if (on && tabsEl.scrollWidth > tabsEl.clientWidth) tabsEl.scrollTo({ left: on.offsetLeft - tabsEl.clientWidth / 2 + on.offsetWidth / 2, behavior: 'auto' });
    if (st.visible) document.dispatchEvent(new CustomEvent('hs:active', { detail: { card: cs[i], index: i, track } }));
  };
  const label = (i, frac) => {
    const cs = cards();
    const k = clamp(i, 0, cs.length - 1);
    mark(k);
    const num = String(k + 1).padStart(2, '0');
    if (nEl && nEl.textContent !== num) nEl.textContent = num;
    if (fill) fill.style.transform = `scaleX(${clamp(frac, 0, 1).toFixed(3)})`;
  };

  // Cards on wide screens have a fixed height, so text is scaled (--fs) per card: as large as it can be while nothing
  // is cut off, so a short card is filled rather than left with empty space, and a long one shrinks (never below .76).
  const fitCard = (c) => {
    const body = c.querySelector('.card-body'), side = c.querySelector('.card-side');
    if (!body || !side) return;
    const fits = () => body.scrollHeight <= body.clientHeight + 1 && side.scrollHeight <= side.clientHeight + 1;
    let lo = 0.76, hi = Math.min(1.9, Math.max(1.4, innerWidth / 1100)), best = lo;
    c.style.setProperty('--fs', String(hi));
    if (fits()) best = hi;
    else {
      for (let k = 0; k < 7; k++) {
        const mid = (lo + hi) / 2;
        c.style.setProperty('--fs', mid.toFixed(3));
        if (fits()) { best = mid; lo = mid; } else hi = mid;
      }
    }
    c.style.setProperty('--fs', (Math.floor(best * 100) / 100).toFixed(2));
    // still too long at the smallest size: the column scrolls, so the keyboard must be able to reach it
    for (const el of [body, side]) { if (el.scrollHeight > el.clientHeight + 1) el.tabIndex = 0; else el.removeAttribute('tabindex'); }
  };
  // Each try forces a layout, so cards are fitted only once the track is near the screen, one per idle moment; a card
  // about to be shown is fitted at once.
  const dirty = new Set();
  let fitJob = 0;
  const idle = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 250 }) : (f) => setTimeout(f, 30);
  const pump = () => {
    fitJob = 0;
    if (!st.on || !st.near) return;
    const c = dirty.values().next().value;
    if (!c) return;
    dirty.delete(c);
    fitCard(c);
    if (dirty.size) fitJob = idle(pump);
  };
  const fitLater = (list) => {
    for (const c of list) dirty.add(c);
    if (!fitJob && st.on && st.near && dirty.size) fitJob = idle(pump);
  };
  const fitNow = (c) => { if (c && dirty.delete(c)) fitCard(c); };

  // ---- wide screens: the track moved with a transform, the current card in the middle ----
  const measure = () => {
    const cs = cards();
    if (!st.on || !cs.length) return;
    fitLater(cs);
    st.offsets = cs.map((c) => c.offsetLeft - cs[0].offsetLeft);
    st.shift = (track.clientWidth - cs[0].offsetWidth) / 2;
  };
  const render = (pos) => {
    const cs = cards();
    if (!cs.length) return;
    st.pos = pos;
    const i = clamp(Math.floor(pos), 0, cs.length - 1), t = pos - i;
    const a = st.offsets[i] || 0, b = st.offsets[i + 1] ?? a;
    track.style.transform = `translate3d(${(st.shift - (a + (b - a) * t)).toFixed(2)}px,0,0)`;
    for (let k = 0; k < cs.length; k++) {
      const c = cs[k], d = Math.min(1, Math.abs(pos - k));
      c.style.opacity = (1 - d * 0.5).toFixed(3);
      c.style.transform = `scale(${(1 - d * 0.06).toFixed(4)})`;
      c.style.filter = d > 0.02 ? `blur(${(d * 3.5).toFixed(2)}px) saturate(${(1 - d * 0.35).toFixed(2)})` : '';
    }
    const idx = Math.round(pos);
    label(idx, cs.length > 1 ? pos / (cs.length - 1) : 1);
  };
  let raf = 0;
  const animate = (to, ms) => {
    cancelAnimationFrame(raf);
    const from = st.pos, d = to - from;
    if (!d) return render(to);
    const t0 = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - t0) / ms);
      render(from + d * smooth(t));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  };

  // ---- phones and reduced motion: a native row; the card nearest the middle is the current one ----
  const rowIndex = () => {
    const cs = cards();
    const mid = track.scrollLeft + track.clientWidth / 2;
    let best = 0, bd = Infinity;
    cs.forEach((c, k) => { const dd = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (dd < bd) { bd = dd; best = k; } });
    return best;
  };
  const rowLeft = (c) => c.offsetLeft - (track.clientWidth - c.offsetWidth) / 2;
  const rowUpdate = () => {
    if (st.on || !st.near) return;
    const cs = cards();
    if (!cs.length) return;
    const idx = rowIndex();
    st.index = idx;
    const max = track.scrollWidth - track.clientWidth;
    label(idx, max > 0 ? track.scrollLeft / max : 1);
    // the row is only as tall as the card in view, so shorter cards do not leave empty space under them
    const h = Math.ceil(cs[idx].offsetHeight + 18);
    if (h > 60 && Math.abs((parseFloat(track.style.height) || 0) - h) > 1) track.style.height = `${h}px`;
  };

  // ---- moving: one function for both layouts ----
  let quietUntil = 0, paused = false, hover = false, focusIn = false, timer = 0, due = 0;
  const reduced = () => reducedMQ.matches || document.documentElement.classList.contains('plain');
  function go(i, { user = false, instant = false } = {}) {
    const cs = cards();
    if (!cs.length) return;
    const n = cs.length;
    const wrapped = i >= n ? 0 : i < 0 ? n - 1 : i;
    const looped = Math.abs(wrapped - st.index) > 1;
    st.index = wrapped;
    if (user) quietUntil = performance.now() + RESUME;
    if (st.on) {
      fitNow(cs[wrapped]);
      if (instant || reduced()) { cancelAnimationFrame(raf); render(wrapped); } else animate(wrapped, looped ? SLIDE * 1.5 : SLIDE);
    } else {
      track.scrollTo({ left: rowLeft(cs[wrapped]), behavior: instant || reduced() ? 'auto' : 'smooth' });
    }
    schedule();
  }
  st.go = go;

  // ---- autoplay ----
  const canRun = () => !paused && !hover && !focusIn && st.visible && !document.hidden && !reduced() && cards().length > 1;
  function schedule() {
    clearTimeout(timer);
    if (!canRun()) { hs.classList.remove('hs--playing'); return; }
    const now = performance.now();
    due = Math.max(now + EVERY, quietUntil);
    hs.classList.add('hs--playing');
    hs.style.setProperty('--hs-every', `${Math.round(due - now)}ms`);
    // restart the little progress line under the counter
    hs.classList.remove('hs--tick'); void hs.offsetWidth; hs.classList.add('hs--tick');
    timer = setTimeout(() => { if (canRun()) go(st.index + 1); else schedule(); }, due - now);
  }
  st.schedule = schedule;
  const setPaused = (v) => {
    paused = v;
    playBtn.innerHTML = v ? ICON.play : ICON.pause;
    playBtn.setAttribute('aria-label', v ? 'Play the carousel' : 'Pause the carousel');
    playBtn.setAttribute('aria-pressed', String(v));
    hs.classList.toggle('hs--paused', v);
    schedule();
  };
  playBtn.addEventListener('click', () => setPaused(!paused));
  ctr.querySelector('[data-hs-prev]').addEventListener('click', () => go(st.index - 1, { user: true }));
  ctr.querySelector('[data-hs-next]').addEventListener('click', () => go(st.index + 1, { user: true }));
  hs.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { hover = true; schedule(); } });
  hs.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { hover = false; schedule(); } });
  // keyboard focus waits (someone reading with Tab); a mouse click on a button does not
  hs.addEventListener('focusin', (e) => { let kb = true; try { kb = e.target.matches(':focus-visible'); } catch { /* old browser */ } if (kb) { focusIn = true; schedule(); } });
  hs.addEventListener('focusout', (e) => { if (!hs.contains(e.relatedTarget)) { focusIn = false; schedule(); } });
  // a touch, a drag or a sideways wheel on the row counts as using it
  const used = () => { quietUntil = performance.now() + RESUME; schedule(); };
  track.addEventListener('pointerdown', used, { passive: true });
  track.addEventListener('touchstart', used, { passive: true });
  hs.addEventListener('keydown', (e) => {
    if (e.target.closest('input, textarea')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); go(st.index + 1, { user: true }); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(st.index - 1, { user: true }); }
  });

  // wide screens: a sideways trackpad swipe or a drag steps one card; a click on a blurred side card brings it in
  let wheelLock = 0;
  track.addEventListener('wheel', (e) => {
    if (!st.on || Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 6) return;
    e.preventDefault();
    const now = performance.now();
    if (now < wheelLock) return;
    wheelLock = now + 650;
    go(st.index + (e.deltaX > 0 ? 1 : -1), { user: true });
  }, { passive: false });
  let down = null;
  track.addEventListener('pointerdown', (e) => { if (st.on && e.pointerType !== 'mouse') down = { x: e.clientX, y: e.clientY }; });
  track.addEventListener('pointerup', (e) => {
    if (!down) return;
    const dx = e.clientX - down.x, dy = e.clientY - down.y;
    down = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(st.index + (dx < 0 ? 1 : -1), { user: true });
  });
  hs.addEventListener('click', (e) => {
    // side cards are inert, so their clicks land on whatever is behind them: find the card under the pointer
    const card = e.target.closest('.card') || cards().find((c) => { const r = c.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; });
    if (!card || card.classList.contains('is-active')) return;
    e.preventDefault(); e.stopPropagation();
    go(cards().indexOf(card), { user: true });
  }, true);

  // phones: follow the visitor's own swipes
  let rowT = 0;
  track.addEventListener('scroll', () => {
    if (st.on) { track.scrollLeft = 0; return; }
    rowUpdate();
    clearTimeout(rowT);
    rowT = setTimeout(() => schedule(), 200);
  }, { passive: true });

  // Tab into a card that is off to the side: bring it to the middle instead of leaving focus on something unseen.
  track.addEventListener('focusin', (e) => {
    const card = e.target.closest('.card');
    const i = cards().indexOf(card);
    if (card && i !== st.index) go(i, { user: true, instant: !st.on });
  });

  // Brings the carousel into view and turns it to a card.
  st.reveal = (card, opts) => {
    const i = cards().indexOf(card);
    if (i < 0) return false;
    document.documentElement.classList.add('cv-off'); // lay the whole page out first so the position is exact
    const smoothly = opts && typeof opts === 'object' && opts.behavior === 'smooth' && !reduced();
    st.near = true;
    if (st.on) measure();
    go(i, { user: true, instant: !smoothly });
    const r = hs.getBoundingClientRect();
    if (r.top < 60 || r.bottom > innerHeight) HTMLElement.prototype.__hsScroll.call(hs, { behavior: smoothly ? 'smooth' : 'auto', block: 'start' });
    return true;
  };

  st.setOn = (on) => {
    if (on === st.on) { if (on) { measure(); render(st.index); } return; }
    st.on = on;
    hs.classList.toggle('hs--on', on);
    cancelAnimationFrame(raf);
    if (on) {
      track.scrollLeft = 0; track.style.height = '';
      measure(); render(st.index);
    } else {
      dirty.clear();
      track.style.transform = '';
      cards().forEach((c) => { c.style.removeProperty('--fs'); c.style.opacity = ''; c.style.transform = ''; c.style.filter = ''; c.querySelectorAll('.card-body, .card-side').forEach((el) => el.removeAttribute('tabindex')); });
      requestAnimationFrame(() => { const c = cards()[st.index]; if (c) track.scrollLeft = rowLeft(c); rowUpdate(); });
    }
  };
  st.refresh = () => { if (st.on) { measure(); render(st.index); } else rowUpdate(); };
  st.fitLater = fitLater;

  if (window.IntersectionObserver) {
    // near: lay the cards out ahead of time; visible: at least a third of it on screen, so autoplay may run
    new IntersectionObserver((es) => {
      const was = st.near;
      st.near = es[es.length - 1].isIntersecting;
      if (st.near && !was) { st.refresh(); fitLater([]); }
    }, { rootMargin: '150% 0px' }).observe(hs);
    new IntersectionObserver((es) => {
      // on screen enough: a third of it, or half the screen for a card taller than the screen (phones)
      const e = es[es.length - 1];
      st.visible = e.isIntersecting && e.intersectionRect.height >= Math.min(e.boundingClientRect.height * 0.35, innerHeight * 0.5);
      const c = cards()[st.index];
      if (st.visible && c) document.dispatchEvent(new CustomEvent('hs:active', { detail: { card: c, index: st.index, track } }));
      schedule();
    }, { threshold: [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.5] }).observe(pin);
  } else { st.near = true; st.visible = true; }
  document.addEventListener('visibilitychange', schedule);
  reducedMQ.addEventListener?.('change', schedule);
  // a card changes height when its text finishes loading or the screen turns: keep the row's height in step
  if (window.ResizeObserver) { const ro = new ResizeObserver(() => { if (!st.on) rowUpdate(); }); cards().forEach((c) => ro.observe(c)); }
  byTrack.set(track, st);
  return st;
}

export function initHScroll() {
  // the browser's own scrollIntoView, kept for reveal() (it is replaced below for cards)
  if (!HTMLElement.prototype.__hsScroll) HTMLElement.prototype.__hsScroll = Element.prototype.scrollIntoView;
  const all = [...document.querySelectorAll('[data-hs]')].map(setup).filter(Boolean);
  if (!all.length) return;
  const mq = matchMedia(WIDE);
  const root = document.documentElement;
  const wanted = () => mq.matches && !root.classList.contains('plain');
  const apply = () => all.forEach((s) => { s.setOn(wanted()); s.schedule(); });
  apply();
  mq.addEventListener('change', apply);
  new MutationObserver(apply).observe(root, { attributes: true, attributeFilter: ['class'] });

  let rt = 0;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => all.forEach((s) => { if (s.on) s.fitLater([...s.track.children]); s.refresh(); }), 120); });
  // fonts and the order of the cards both change the offsets
  document.fonts?.ready.then(() => all.forEach((s) => s.refresh()));
  document.addEventListener('hs:reorder', () => all.forEach((s) => s.refresh()));
  document.addEventListener('persona:change', () => all.forEach((s) => s.refresh()));

  // The text of a card is sampled in token by token (generate.js) and can wrap differently once it has settled.
  const refit = new Map();
  document.addEventListener('gen:text-done', (e) => {
    const card = e.detail?.el?.closest?.('[data-hs-track] > .card');
    const st = card && byTrack.get(card.parentElement);
    if (!st?.on) return;
    clearTimeout(refit.get(card));
    refit.set(card, setTimeout(() => st.fitLater([card]), 120));
  });

  // Every jump to an element inside a carousel goes through here (links, rail, palette, chat tools, map).
  const orig = HTMLElement.prototype.__hsScroll;
  Element.prototype.scrollIntoView = function (...args) {
    const card = this.closest?.('[data-hs-track] > .card');
    const st = card && byTrack.get(card.parentElement);
    if (st && st.reveal(card, args[0])) return;
    return orig.apply(this, args);
  };

  // #p-<id> set while the page is open (the site itself starts every visit at the top, without a #hash).
  const fromHash = () => {
    if (location.hash.length < 2) return;
    let el = null;
    try { el = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch { /* bad escape */ }
    const card = el?.closest?.('[data-hs-track] > .card');
    const st = card && byTrack.get(card.parentElement);
    if (st) requestAnimationFrame(() => st.reveal(card, 'auto'));
  };
  addEventListener('hashchange', fromHash);
}
