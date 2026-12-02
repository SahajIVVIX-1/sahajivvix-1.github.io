// /resume/latex/: draws the chosen resume PDF (Icon or WIcon) inline with pdf.js, and wires Download, Share and the
// version tabs. The page is drawn at a pixel budget so a big phone screen never exceeds the browser's canvas limit.
const FILES = {
  icon: { label: 'Icon', file: 'Sahaj-Saliya-Resume-Icon.pdf', url: '/assets/resume/latex/Sahaj-Saliya-Resume-Icon.pdf' },
  wicon: { label: 'WIcon', file: 'Sahaj-Saliya-Resume-WIcon.pdf', url: '/assets/resume/latex/Sahaj-Saliya-Resume-WIcon.pdf' },
};
const MAX_PIXELS = 6_000_000; // per page canvas: well under the ~16.7M limit of iOS Safari and old Android
const $ = (s) => document.querySelector(s);

let pdfjs, run = 0;
const status = $('[data-lx-status]');
const say = (t) => { status.textContent = t; };
const keyFromUrl = () => {
  const q = String(new URLSearchParams(location.search).get('v') || location.hash.slice(1)).toLowerCase();
  return FILES[q] ? q : 'icon';
};

async function draw(key) {
  const me = ++run, f = FILES[key], host = $('[data-lx-pages]');
  document.querySelectorAll('.lx-tab').forEach((a) => { const on = a.dataset.v === key; on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); a.setAttribute('aria-selected', String(on)); });
  document.title = `Resume (${f.label}) · LaTeX PDF · Sahaj Saliya`;
  const dl = $('[data-lx-dl]'); dl.href = f.url; dl.download = f.file;
  $('[data-lx-open]').href = f.url;
  const link = `${location.origin}${location.pathname}?v=${key}`;
  $('[data-lx-link]').value = link;
  host.replaceChildren();
  say(`loading ${f.label}…`);
  try {
    pdfjs ||= await import('/assets/vendor/pdfjs/pdf.min.mjs');
    pdfjs.GlobalWorkerOptions.workerSrc = '/assets/vendor/pdfjs/pdf.worker.min.mjs';
    const doc = await pdfjs.getDocument(f.url).promise;
    for (let n = 1; n <= doc.numPages; n++) {
      if (me !== run) return;
      const page = await doc.getPage(n);
      const base = page.getViewport({ scale: 1 });
      const cssW = Math.min(host.clientWidth || 920, 920);
      const want = (cssW / base.width) * Math.min(window.devicePixelRatio || 1, 2) * 1.25;
      const cap = Math.sqrt(MAX_PIXELS / (base.width * base.height));
      const vp = page.getViewport({ scale: Math.max(Math.min(want, cap), cssW / base.width) });
      const wrap = document.createElement('div'); wrap.className = 'lx-page';
      const canvas = document.createElement('canvas');
      canvas.width = Math.floor(vp.width); canvas.height = Math.floor(vp.height);
      canvas.style.aspectRatio = `${base.width} / ${base.height}`;
      canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', `Resume (${f.label}), page ${n} of ${doc.numPages}`);
      wrap.append(canvas); host.append(wrap);
      await page.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise;
    }
    if (me === run) say(`${doc.numPages} ${doc.numPages === 1 ? 'page' : 'pages'} · ${f.label}`);
  } catch (e) {
    if (me !== run) return;
    say('');
    const p = document.createElement('p'); p.className = 'solo-lede';
    p.innerHTML = `Could not draw the PDF here. <a class="btn shimmer" href="${f.url}">Open the PDF</a>`;
    host.replaceChildren(p);
  }
}

export function initLatexViewer() {
  document.querySelectorAll('.lx-tab').forEach((a) => a.addEventListener('click', (e) => {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    history.replaceState(null, '', `?v=${a.dataset.v}`);
    draw(a.dataset.v);
  }));
  const bar = $('#lx-share'), btn = $('[data-lx-share]'), input = $('[data-lx-link]');
  btn.addEventListener('click', () => {
    bar.hidden = !bar.hidden; btn.setAttribute('aria-expanded', String(!bar.hidden));
    if (!bar.hidden) { input.focus(); input.select(); }
  });
  $('[data-lx-copy]').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(input.value); say('link copied'); }
    catch { input.focus(); input.select(); try { document.execCommand('copy'); say('link copied'); } catch { say('press Ctrl+C to copy the link'); } }
  });
  if (navigator.share) {
    const n = $('[data-lx-native]'); n.hidden = false;
    n.addEventListener('click', () => navigator.share({ title: `Sahaj Saliya, Resume (${FILES[keyFromUrl()].label})`, url: input.value }).catch(() => {}));
  }
  draw(keyFromUrl());
}
