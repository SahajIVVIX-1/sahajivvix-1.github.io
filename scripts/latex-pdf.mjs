// /resume/latex/: the in-site viewer for the two LaTeX-typeset resume PDFs (Icon and WIcon). build.mjs wraps this body
// in the normal site shell (header, footer, theme, loading screen). assets/js/latex-viewer.js draws the pages with
// pdf.js (vendored in assets/vendor/pdfjs/) so they show inline everywhere, phones included. Share links look like
// /resume/latex/?v=icon or ?v=wicon, so whoever opens one lands straight on that PDF.
export const LATEX_PDFS = {
  icon: { label: 'Icon', file: 'Sahaj-Saliya-Resume-Icon.pdf', url: '/assets/resume/latex/Sahaj-Saliya-Resume-Icon.pdf' },
  wicon: { label: 'WIcon', file: 'Sahaj-Saliya-Resume-WIcon.pdf', url: '/assets/resume/latex/Sahaj-Saliya-Resume-WIcon.pdf' },
};
export const LATEX_VIEWER = '/resume/latex/';

export function latexBody() {
  const tabs = Object.entries(LATEX_PDFS).map(([k, v]) => `<a class="lx-tab" role="tab" data-v="${k}" href="?v=${k}">${v.label}</a>`).join('');
  return `<section class="layer lx" data-layer="0" data-layer-name="Resume · LaTeX PDF" aria-labelledby="lx-h">
    <p class="layer-tag mono">Resume · typeset in LaTeX</p>
    <h1 id="lx-h" class="lx-title">Resume, <em>as a PDF.</em></h1>
    <div class="lx-bar">
      <nav class="lx-tabs" role="tablist" aria-label="Which version">${tabs}</nav>
      <div class="lx-actions">
        <a class="btn shimmer" data-lx-dl href="${LATEX_PDFS.icon.url}" download>Download <span aria-hidden="true">↓</span></a>
        <button class="btn btn-ghost" type="button" data-lx-share aria-expanded="false" aria-controls="lx-share">Share <span aria-hidden="true">↗</span></button>
        <a class="btn btn-ghost" data-lx-open href="${LATEX_PDFS.icon.url}" target="_blank" rel="noopener">Open PDF</a>
      </div>
    </div>
    <div class="lx-share" id="lx-share" hidden role="group" aria-label="Share this PDF">
      <input class="lx-link mono" type="text" readonly data-lx-link aria-label="Link to this PDF">
      <button class="btn" type="button" data-lx-copy>Copy link</button>
      <button class="btn btn-ghost" type="button" data-lx-native hidden>Share…</button>
    </div>
    <p class="lx-status mono" role="status" aria-live="polite" data-lx-status>loading the PDF…</p>
    <div class="lx-pages" data-lx-pages><noscript><p class="solo-lede">This viewer needs JavaScript. <a href="${LATEX_PDFS.icon.url}">Open the PDF directly</a>.</p></noscript></div>
  </section>`;
}
