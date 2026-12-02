// /resume/latex/: an in-site viewer for the two LaTeX-typeset resume PDFs (Icon and WIcon variants). The pages are
// drawn with pdf.js (vendored in assets/vendor/pdfjs/) so they show inline in every browser, phones included, in the
// site's own theme. Download, Share (copy link) and Open sit in the top bar. Share links look like
// /resume/latex/?v=icon or ?v=wicon, so whoever opens one lands straight on that PDF.
export const LATEX_PDFS = {
  icon: { label: 'Icon', file: 'Sahaj-Saliya-Resume-Icon.pdf', url: '/assets/resume/latex/Sahaj-Saliya-Resume-Icon.pdf' },
  wicon: { label: 'WIcon', file: 'Sahaj-Saliya-Resume-WIcon.pdf', url: '/assets/resume/latex/Sahaj-Saliya-Resume-WIcon.pdf' },
};
export const LATEX_VIEWER = '/resume/latex/';

export function renderLatexViewer(site) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Sahaj Saliya · Resume (LaTeX PDF)</title>
<meta name="description" content="Resume of Sahaj Saliya typeset in LaTeX. View, download or share the PDF.">
<link rel="canonical" href="${site}${LATEX_VIEWER}">
<link rel="icon" type="image/svg+xml" href="/assets/brand/logo-small.svg?v=4">
<link rel="icon" href="/favicon.ico?v=4" sizes="any">
<meta name="theme-color" media="(prefers-color-scheme: light)" content="#F6F2EA">
<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#0B1020">
<script>(function(){try{var t=localStorage.getItem('theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}})()</script>
<style>
@font-face { font-family: "Pagio"; src: url("/assets/fonts/pagio/pagio.woff") format("woff"); font-weight: 100 900; font-display: swap; }
@font-face { font-family: "Instrument Serif"; src: url("/assets/fonts/instrument-serif-latin-400-italic.woff2") format("woff2"); font-style: italic; font-display: swap; }
@font-face { font-family: "Botera Stencil"; src: url("/assets/fonts/botera/botera-regular-stencil.otf") format("opentype"); size-adjust: 128%; font-weight: 100 900; font-display: swap; }
:root { --serif: "Instrument Serif", Georgia, serif; --sans: "Pagio", "Iowan Old Style", Georgia, serif; --mono: "Botera Stencil", ui-monospace, Consolas, monospace;
  --paper: #F6F2EA; --paper-2: #EEE8DC; --ink: #16140F; --ink-2: #48443B; --ink-3: #6A6458; --rule: #D9D0BF; --rule-2: #C9BFAB; --accent: #B23E0E; --accent-ink: #FFF8F2; color-scheme: light; }
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { --paper: #0B1020; --paper-2: #10172C; --ink: #ECE8DE; --ink-2: #B9B5AA; --ink-3: #8F8C84; --rule: #1E2742; --rule-2: #2A3557; --accent: #FF8A5B; --accent-ink: #1A0B04; color-scheme: dark; } }
:root[data-theme="dark"] { --paper: #0B1020; --paper-2: #10172C; --ink: #ECE8DE; --ink-2: #B9B5AA; --ink-3: #8F8C84; --rule: #1E2742; --rule-2: #2A3557; --accent: #FF8A5B; --accent-ink: #1A0B04; color-scheme: dark; }
*, *::before, *::after { box-sizing: border-box; }
html { scrollbar-width: none; }
html::-webkit-scrollbar { display: none; }
body { margin: 0; min-height: 100vh; background: var(--paper); color: var(--ink); font: 400 16px/1.5 var(--sans); -webkit-font-smoothing: antialiased; transition: background-color .4s, color .4s; }
.mono { font-family: var(--mono); font-size: .8em; letter-spacing: -.01em; }
header { position: sticky; top: 0; z-index: 5; display: flex; flex-wrap: wrap; gap: 8px 14px; align-items: center; justify-content: space-between; padding: 10px clamp(12px, 3vw, 32px); background: color-mix(in srgb, var(--paper) 88%, transparent); backdrop-filter: blur(10px); border-bottom: 1px solid var(--rule); }
.home { font: italic 400 22px/1 var(--serif); color: var(--ink); text-decoration: none; }
.home:hover { color: var(--accent); }
.group { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.btn, .tab { display: inline-flex; align-items: center; gap: 6px; min-height: 36px; padding: 0 14px; border-radius: 999px; border: 1px solid var(--rule-2); background: none; color: var(--ink); font: inherit; font-size: 14px; text-decoration: none; cursor: pointer; transition: background .2s, color .2s, border-color .2s; }
.btn:hover, .tab:hover { border-color: var(--accent); color: var(--accent); }
.btn.primary, .tab[aria-current="page"] { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); }
.btn.primary:hover { color: var(--accent-ink); filter: brightness(1.06); }
.btn:focus-visible, .tab:focus-visible, #link:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
#sharebar { display: none; gap: 8px; align-items: center; flex-wrap: wrap; justify-content: center; padding: 10px clamp(12px, 3vw, 32px); background: var(--paper-2); border-bottom: 1px solid var(--rule); }
#sharebar.open { display: flex; }
#link { flex: 1 1 280px; max-width: 560px; min-height: 36px; padding: 0 12px; border-radius: 10px; border: 1px solid var(--rule-2); background: var(--paper); color: var(--ink); font: 13px var(--mono); }
#status { min-height: 1.2em; padding: 6px 16px 0; text-align: center; color: var(--ink-3); }
main { display: flex; flex-direction: column; align-items: center; gap: 16px; padding: 16px clamp(8px, 3vw, 32px) 56px; }
.page { width: min(100%, 920px); background: #fff; border-radius: 4px; border: 1px solid var(--rule); box-shadow: 0 18px 50px -28px rgba(0, 0, 0, .55); overflow: hidden; }
.page canvas { display: block; width: 100%; height: auto; }
.fallback { padding: 40px 16px; text-align: center; color: var(--ink-2); }
</style>
</head>
<body>
<header>
  <a class="home" href="/">Sahaj Saliya</a>
  <nav class="group" aria-label="Version"><a class="tab" data-v="icon" href="?v=icon">Icon</a><a class="tab" data-v="wicon" href="?v=wicon">WIcon</a></nav>
  <div class="group">
    <a class="btn primary" id="dl" href="${LATEX_PDFS.icon.url}" download>Download</a>
    <button class="btn" id="share" type="button" aria-expanded="false" aria-controls="sharebar">Share</button>
    <a class="btn" id="open" href="${LATEX_PDFS.icon.url}" target="_blank" rel="noopener">Open PDF</a>
    <button class="btn" id="theme" type="button" aria-label="Change theme">theme</button>
  </div>
</header>
<div id="sharebar" role="group" aria-label="Share this PDF">
  <input id="link" type="text" readonly aria-label="Link to this PDF">
  <button class="btn primary" id="copy" type="button">Copy link</button>
  <button class="btn" id="native" type="button" hidden>Share…</button>
</div>
<p id="status" class="mono" role="status" aria-live="polite">loading the PDF…</p>
<main id="pages"><noscript><p class="fallback">This viewer needs JavaScript. <a href="${LATEX_PDFS.icon.url}">Open the PDF directly</a>.</p></noscript></main>
<script type="module">
const FILES = ${JSON.stringify(LATEX_PDFS)};
const $ = (id) => document.getElementById(id);
const q = String(new URLSearchParams(location.search).get('v') || location.hash.slice(1)).toLowerCase();
const key = FILES[q] ? q : 'icon';
const f = FILES[key];
document.querySelectorAll('[data-v]').forEach((a) => { if (a.dataset.v === key) a.setAttribute('aria-current', 'page'); });
document.title = 'Sahaj Saliya · Resume (' + f.label + ')';
$('dl').href = f.url; $('dl').download = f.file; $('open').href = f.url;

// theme: same three states as the site (auto, light, dark), shared through localStorage
const root = document.documentElement, ORDER = ['auto', 'light', 'dark'];
let mode = 'auto'; try { mode = localStorage.getItem('theme') || 'auto'; } catch (e) {}
if (!ORDER.includes(mode)) mode = 'auto';
const paintTheme = () => { if (mode === 'auto') delete root.dataset.theme; else root.dataset.theme = mode; $('theme').textContent = mode === 'auto' ? 'theme: auto' : mode === 'light' ? 'theme: light' : 'theme: dark'; };
$('theme').addEventListener('click', () => { mode = ORDER[(ORDER.indexOf(mode) + 1) % 3]; try { mode === 'auto' ? localStorage.removeItem('theme') : localStorage.setItem('theme', mode); } catch (e) {} paintTheme(); });
paintTheme();

// share: the link is the viewer URL for this version
const link = location.origin + location.pathname + '?v=' + key;
$('link').value = link;
const say = (t) => { $('status').textContent = t; };
$('share').addEventListener('click', () => { const bar = $('sharebar'); const open = bar.classList.toggle('open'); $('share').setAttribute('aria-expanded', String(open)); if (open) { $('link').focus(); $('link').select(); } });
$('copy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(link); say('link copied'); }
  catch (e) { $('link').focus(); $('link').select(); try { document.execCommand('copy'); say('link copied'); } catch (e2) { say('press Ctrl+C to copy the link'); } }
  setTimeout(() => { if ($('status').textContent.startsWith('link')) say(''); }, 2500);
});
if (navigator.share) { $('native').hidden = false; $('native').addEventListener('click', () => navigator.share({ title: 'Sahaj Saliya, Resume (' + f.label + ')', url: link }).catch(() => {})); }

// the PDF: drawn page by page with pdf.js
try {
  const pdfjs = await import('/assets/vendor/pdfjs/pdf.min.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc = '/assets/vendor/pdfjs/pdf.worker.min.mjs';
  const doc = await pdfjs.getDocument(f.url).promise;
  const host = $('pages');
  const width = Math.min(host.clientWidth || 920, 920);
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  for (let n = 1; n <= doc.numPages; n++) {
    const page = await doc.getPage(n);
    const base = page.getViewport({ scale: 1 });
    const vp = page.getViewport({ scale: (width / base.width) * dpr * 1.5 });
    const wrap = document.createElement('div'); wrap.className = 'page';
    const canvas = document.createElement('canvas'); canvas.width = Math.floor(vp.width); canvas.height = Math.floor(vp.height);
    canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', 'Resume page ' + n + ' of ' + doc.numPages);
    wrap.append(canvas); host.append(wrap);
    await page.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise;
    if (n === 1) say('');
  }
  say(doc.numPages + (doc.numPages === 1 ? ' page' : ' pages') + ' · ' + f.label);
} catch (e) {
  say('');
  $('pages').innerHTML = '<p class="fallback">Could not draw the PDF here. <a class="btn primary" href="' + f.url + '">Open the PDF</a></p>';
}
</script>
</body>
</html>
`;
}
