// /resume/latex/: an in-site viewer for the two LaTeX-typeset resume PDFs (Icon and WIcon variants). The viewer embeds
// the file with the browser's own PDF reader, and offers Download, Copy link and Open. Share links look like
// /resume/latex/?v=icon or ?v=wicon, so whoever opens one lands straight on the PDF.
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
<link rel="icon" type="image/svg+xml" href="../../assets/brand/logo-small.svg?v=4">
<link rel="icon" href="../../favicon.ico?v=4" sizes="any">
<meta name="theme-color" content="#171715">
<style>
@font-face { font-family: "Pagio"; font-weight: 100 900; src: url("../../assets/fonts/pagio/pagio.woff") format("woff"); }
:root { color-scheme: light dark; --bg: #EEE8DC; --ink: #16140F; --ink-2: #48443B; --rule: #C9BFAB; --accent: #B23E0E; --accent-ink: #FFF8F2; }
@media (prefers-color-scheme: dark) { :root { --bg: #171715; --ink: #ECE8DE; --ink-2: #B9B5AA; --rule: #2A3557; --accent: #FF8A5B; --accent-ink: #1A0B04; } }
* { box-sizing: border-box; }
html, body { height: 100%; margin: 0; }
body { display: flex; flex-direction: column; background: var(--bg); color: var(--ink); font: 400 15px/1.4 "Pagio", Georgia, serif; }
header { display: flex; flex-wrap: wrap; gap: 10px 16px; align-items: center; justify-content: space-between; padding: 10px 16px; border-bottom: 1px solid var(--rule); }
header a.home { color: var(--ink); text-decoration: none; font-weight: 600; }
.group { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.btn, .tab { display: inline-flex; align-items: center; min-height: 36px; padding: 0 14px; border-radius: 999px; border: 1px solid var(--rule); background: none; color: var(--ink); font: inherit; text-decoration: none; cursor: pointer; }
.btn:hover, .tab:hover { border-color: var(--accent); color: var(--accent); }
.btn.primary, .tab[aria-current="page"] { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); }
.btn:focus-visible, .tab:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
main { flex: 1; min-height: 0; }
object { display: block; width: 100%; height: 100%; border: 0; }
.fallback { padding: 32px 16px; text-align: center; }
#note { color: var(--ink-2); font-size: 13px; }
</style>
</head>
<body>
<header>
  <a class="home" href="/">Sahaj Saliya</a>
  <nav class="group" aria-label="Version">
    <a class="tab" data-v="icon" href="?v=icon">Icon</a>
    <a class="tab" data-v="wicon" href="?v=wicon">WIcon</a>
  </nav>
  <div class="group">
    <span id="note" role="status" aria-live="polite"></span>
    <a class="btn primary" id="dl" href="${LATEX_PDFS.icon.url}" download>Download PDF</a>
    <button class="btn" id="share" type="button">Copy link</button>
    <a class="btn" id="open" href="${LATEX_PDFS.icon.url}" target="_blank" rel="noopener">Open in new tab</a>
  </div>
</header>
<main id="view">
  <div class="fallback"><p><a class="btn primary" href="${LATEX_PDFS.icon.url}">Open the PDF</a></p></div>
</main>
<script>
const FILES = ${JSON.stringify(LATEX_PDFS)};
const q = String(new URLSearchParams(location.search).get('v') || location.hash.slice(1)).toLowerCase();
const key = FILES[q] ? q : 'icon';
const f = FILES[key];
document.querySelectorAll('[data-v]').forEach((a) => { if (a.dataset.v === key) a.setAttribute('aria-current', 'page'); });
document.title = 'Sahaj Saliya · Resume (' + f.label + ')';
const dl = document.getElementById('dl'); dl.href = f.url; dl.download = f.file;
document.getElementById('open').href = f.url;
const obj = document.createElement('object');
obj.data = f.url + '#view=FitH'; obj.type = 'application/pdf'; obj.setAttribute('aria-label', 'Resume PDF (' + f.label + ')');
obj.innerHTML = '<div class="fallback"><p>Your browser cannot show the PDF inline.</p><p><a class="btn primary" href="' + f.url + '">Open the PDF</a></p></div>';
document.getElementById('view').replaceChildren(obj);
const link = location.origin + location.pathname + '?v=' + key;
document.getElementById('share').addEventListener('click', async () => {
  const note = document.getElementById('note');
  try {
    if (navigator.share && matchMedia('(pointer: coarse)').matches) await navigator.share({ title: 'Sahaj Saliya, Resume', url: link });
    else { await navigator.clipboard.writeText(link); note.textContent = 'Link copied'; setTimeout(() => { note.textContent = ''; }, 2500); }
  } catch (e) { if (e.name !== 'AbortError') note.textContent = link; }
});
</script>
</body>
</html>
`;
}
