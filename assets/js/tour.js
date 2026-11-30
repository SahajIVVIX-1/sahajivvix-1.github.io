// A 30-second guided tour, opt in. First-time visitors get one small offer after the loading screen; it can always be
// started from the search palette ("Take the tour"). Each step lights up one part of the page (a ring, the rest dimmed)
// and explains it in a card; Neuron, when awake, says the same line. Next / Back / Skip, arrow keys and Esc work;
// focus moves into the card and back where it was at the end.
import { reduced } from './motion.js';

const KEY = 'tour'; // localStorage: 'offered' or 'done', so the offer is made once
const STEPS = [
  { sel: '[data-rsa]', title: 'Real AI, in your browser', text: 'This console runs small models on your device. Type to rank his projects (reads), drop an image (sees), or watch it act on the page.' },
  { sel: '#work [data-hs]', title: 'Projects, one at a time', text: 'Each card is a project with its results and limits. It moves on every 5 seconds; hover to hold it, use the arrows to step, or open the case study.' },
  { sel: '#map', title: 'The embedding map', text: 'Every project and skill, embedded by MiniLM and laid out by meaning. Search it, or show it an image.' },
  { sel: '#fit', title: 'Hiring? Paste the job', text: 'Recruiter mode matches each requirement of a job description against his work, states the gaps plainly and makes a one-page PDF.' },
  { sel: '.kbd-btn', title: 'Search everything', text: 'Ctrl K (or /) finds any word on the site, jumps to sections and runs commands.' },
  { sel: '.ask-fab', title: 'Or just ask', text: 'The chatbot answers from his own data, on your device. Nothing you type is sent anywhere.' },
];
const store = { get: () => { try { return localStorage.getItem(KEY); } catch { return 'blocked'; } }, set: (v) => { try { localStorage.setItem(KEY, v); } catch { /* storage blocked */ } } };

let running = null;

export function startTour() {
  if (running) return;
  const steps = STEPS.filter((s) => { const el = document.querySelector(s.sel); return el && el.getClientRects().length; });
  if (!steps.length) return;
  document.querySelector('.tour-offer')?.remove();
  store.set('done');
  const back = document.activeElement;
  const ring = document.createElement('div');
  ring.className = 'tour-ring';
  ring.setAttribute('aria-hidden', 'true');
  const card = document.createElement('div');
  card.className = 'tour-card';
  card.setAttribute('role', 'dialog');
  card.setAttribute('aria-modal', 'false');
  card.setAttribute('aria-labelledby', 'tour-h');
  card.setAttribute('aria-describedby', 'tour-p');
  card.tabIndex = -1;
  card.innerHTML = `<p class="tour-n mono" aria-live="polite"></p><h2 class="tour-h" id="tour-h"></h2><p class="tour-p" id="tour-p"></p>
    <p class="tour-row"><button type="button" class="tour-skip" data-t="skip">Skip tour</button><span class="tour-nav"><button type="button" class="btn btn-ghost" data-t="back">Back</button><button type="button" class="btn" data-t="next">Next</button></span></p>`;
  document.body.append(ring, card);
  document.documentElement.classList.add('touring');
  let i = 0, target = null, raf = 0;

  const place = () => {
    raf = requestAnimationFrame(place);
    if (!target) return;
    const r = target.getBoundingClientRect(), pad = 8;
    ring.style.transform = `translate(${Math.round(r.left - pad)}px, ${Math.round(r.top - pad)}px)`;
    ring.style.width = `${Math.round(r.width + pad * 2)}px`;
    ring.style.height = `${Math.round(Math.min(r.height, innerHeight * 1.5) + pad * 2)}px`;
    if (innerWidth < 700) { card.style.transform = ''; return; } // a bottom sheet on phones (CSS)
    const cw = card.offsetWidth, ch = card.offsetHeight;
    const below = r.bottom + pad + 14, above = r.top - pad - 14 - ch;
    let y = below + ch < innerHeight - 12 ? below : above > 70 ? above : innerHeight - ch - 18;
    const x = Math.min(Math.max(12, r.left + r.width / 2 - cw / 2), innerWidth - cw - 12);
    card.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  };

  const show = (k) => {
    i = k;
    const s = steps[i];
    target = document.querySelector(s.sel);
    card.querySelector('.tour-n').textContent = `${i + 1} / ${steps.length} · Neuron's tour`;
    card.querySelector('.tour-h').textContent = s.title;
    card.querySelector('.tour-p').textContent = s.text;
    card.querySelector('[data-t="back"]').disabled = i === 0;
    card.querySelector('[data-t="next"]').textContent = i === steps.length - 1 ? 'Done' : 'Next';
    const fixed = getComputedStyle(target.closest('header, .ask-fab') || target).position === 'fixed' || !!target.closest('.site-head');
    if (!fixed) {
      // sections far off screen are only estimated (content-visibility): lay the page out first so the target is where
      // it says it is, then check once the scroll has settled
      document.documentElement.classList.add('cv-off');
      const want = () => { const r = target.getBoundingClientRect(); return Math.max(0, r.top + scrollY - Math.max(90, (innerHeight - Math.min(r.height, innerHeight * 0.6)) / 2 - (innerWidth < 700 ? 90 : 0))); };
      scrollTo({ top: want(), behavior: reduced() ? 'auto' : 'smooth' });
      const me = i;
      setTimeout(() => { if (i === me && running && Math.abs(want() - scrollY) > 40) scrollTo({ top: want(), behavior: 'auto' }); }, 900);
    }
    if (window.__neuron?.alive) window.__neuron.say?.(s.title);
    card.focus({ preventScroll: true });
  };

  const end = () => {
    cancelAnimationFrame(raf);
    ring.remove(); card.remove();
    document.documentElement.classList.remove('touring');
    removeEventListener('keydown', onKey, true);
    running = null;
    if (back && back.isConnected) back.focus?.({ preventScroll: true });
  };
  const onKey = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); end(); }
    else if (e.key === 'ArrowRight' && !e.target.closest('input, textarea')) { e.preventDefault(); i < steps.length - 1 ? show(i + 1) : end(); }
    else if (e.key === 'ArrowLeft' && !e.target.closest('input, textarea')) { e.preventDefault(); if (i) show(i - 1); }
  };
  card.addEventListener('click', (e) => {
    const t = e.target.closest('[data-t]')?.dataset.t;
    if (t === 'skip') end();
    else if (t === 'back' && i) show(i - 1);
    else if (t === 'next') { if (i < steps.length - 1) show(i + 1); else end(); }
  });
  addEventListener('keydown', onKey, true);
  running = { end };
  show(0);
  place();
}

// The one-time offer, a few seconds after the loading screen, on the home page only.
export function offerTour() {
  if (store.get() || window.__plain || document.querySelector('.tour-offer')) return;
  const go = () => {
    if (store.get() || document.documentElement.classList.contains('ask-open')) return;
    store.set('offered');
    const o = document.createElement('div');
    o.className = 'tour-offer';
    o.setAttribute('role', 'status');
    o.innerHTML = '<p><b>New here?</b> A 30-second tour of what this site can do.</p><p class="tour-row"><button type="button" class="tour-skip" data-o="no">No thanks</button><button type="button" class="btn" data-o="yes">Show me</button></p>';
    o.addEventListener('click', (e) => {
      const v = e.target.closest('[data-o]')?.dataset.o;
      if (!v) return;
      o.remove();
      if (v === 'yes') startTour();
    });
    document.body.append(o);
    setTimeout(() => o.isConnected && o.classList.add('is-out'), 14000);
    setTimeout(() => o.remove(), 14600);
  };
  const later = () => setTimeout(go, 5000);
  if (document.documentElement.classList.contains('booting')) document.addEventListener('boot:done', later, { once: true });
  else later();
}
