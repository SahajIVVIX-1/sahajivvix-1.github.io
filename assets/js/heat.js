// The attention heat-maps on the project and product cards. The page ships each one empty (<svg data-heat="id">) to
// stay small; the cells are drawn here from data/heatmaps.json (computed when the site builds) as the cards come near
// the screen. Same drawing as before: one cell per token pair, opacity from the attention weight, faint ones left out.
const NS = 'http://www.w3.org/2000/svg';
let data = null;
const load = () => (data ||= fetch('/data/heatmaps.json').then((r) => r.json()).catch(() => { data = null; return {}; }));

async function fill(svg) {
  const h = (await load())[svg.dataset.heat];
  const g = svg.querySelector('.heat-cells');
  if (!h || !g || g.childElementCount) return;
  const n = h.tokens.length, cell = 10, frag = document.createDocumentFragment();
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const w = h.matrix[i][j];
    if (w < 0.02) continue;
    const r = document.createElementNS(NS, 'rect');
    r.setAttribute('x', j * cell); r.setAttribute('y', i * cell);
    r.setAttribute('width', cell - 1); r.setAttribute('height', cell - 1);
    r.setAttribute('fill-opacity', Math.min(1, w * 1.6).toFixed(2));
    frag.append(r);
  }
  g.append(frag);
}

export function initHeat() {
  const all = [...document.querySelectorAll('svg[data-heat]')];
  if (!all.length) return;
  if (!window.IntersectionObserver) { all.forEach(fill); return; }
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); fill(e.target); } }), { rootMargin: '800px 800px' });
  all.forEach((s) => io.observe(s));
}
