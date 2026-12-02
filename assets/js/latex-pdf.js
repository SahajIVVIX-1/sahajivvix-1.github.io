// "Download LaTeX PDF" button ([data-latex]): a normal click opens the Icon PDF in the in-site viewer (/resume/latex/);
// pressing and holding for 5 seconds opens the WIcon PDF instead. While held, a fill bar shows the progress.
// Without JS the link still opens the Icon version.
const HOLD_MS = 5000;
const WICON = '/resume/latex/?v=wicon';

export function initLatexPdf() {
  document.querySelectorAll('[data-latex]').forEach((a) => {
    let timer = 0, held = false;
    const fill = a.querySelector('.latex-fill');
    const reset = () => {
      clearTimeout(timer);
      if (fill) { fill.style.transition = 'none'; fill.style.transform = 'scaleX(0)'; }
    };
    a.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      held = false;
      reset();
      if (fill) { void fill.offsetWidth; fill.style.transition = `transform ${HOLD_MS}ms linear`; fill.style.transform = 'scaleX(1)'; }
      timer = setTimeout(() => { held = true; reset(); location.assign(WICON); }, HOLD_MS);
    });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((t) => a.addEventListener(t, reset));
    a.addEventListener('click', (e) => { if (held) e.preventDefault(); });
    a.addEventListener('contextmenu', (e) => e.preventDefault()); // a long press on touch must not open the link menu
  });
}
