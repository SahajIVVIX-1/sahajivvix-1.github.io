// Transformers.js, served from this site only: the library (assets/vendor/transformers/), its ONNX runtime (same
// folder) and the models (assets/models/). Remote models are switched off, so nothing is fetched from a CDN or from
// Hugging Face. Used by the chat engine (MiniLM), the map's semantic search (MiniLM) and "show it an image" (CLIP).
let ready = null;
export function loadTF() {
  return (ready ||= import('/assets/vendor/transformers/transformers.min.js').then((tf) => {
    tf.env.allowRemoteModels = false;
    tf.env.allowLocalModels = true;
    tf.env.localModelPath = '/assets/models/';
    // the service worker (/sw.js) keeps the model files; Transformers.js's own cache would store them a second time
    if (navigator.serviceWorker?.controller) tf.env.useBrowserCache = false;
    tf.env.backends.onnx.wasm.wasmPaths = '/assets/vendor/transformers/';
    return tf;
  }).catch((e) => { ready = null; throw e; }));
}

// ---- big downloads: ask first on phones and slow or data-saving connections ----
export const MODEL_FILES = {
  minilm: { file: '/assets/models/Xenova/all-MiniLM-L6-v2/onnx/model_quantized.onnx', mb: 23, name: 'the MiniLM text model' },
  clip: { file: '/assets/models/Xenova/clip-vit-base-patch32/onnx/vision_model_quantized.onnx', mb: 89, name: 'the CLIP vision model' },
};
// Save-Data on, or a 2G/3G-class link (browsers that report it: Chrome, Edge, Android)
export function constrained() {
  const c = navigator.connection;
  return !!c && (c.saveData === true || /(^|-)(2g|3g)$/.test(c.effectiveType || ''));
}
const phone = () => matchMedia('(pointer: coarse) and (max-width: 900px)').matches || navigator.connection?.type === 'cellular';
// already on this device (kept by the service worker, or by Transformers.js's own cache)?
export async function saved(key) {
  try { return !!(await caches.match(MODEL_FILES[key].file, { ignoreSearch: true })) || !!(await (await caches.open('transformers-cache')).match(new URL(MODEL_FILES[key].file, location.href).href)); } catch { return false; }
}
const asked = {};
// Resolves true when the download may go ahead. Asks (once per model and visit) when it would cost the visitor:
// CLIP on any phone or slow link, MiniLM only on a slow or data-saving link.
export async function mayDownload(key) {
  const m = MODEL_FILES[key];
  if (asked[key]) return true;
  const ask = key === 'clip' ? phone() || constrained() : constrained();
  if (!ask || await saved(key)) return true;
  // a "not now" is not remembered: trying again asks again
  return (asked[key] = await confirmDownload(m));
}
function confirmDownload(m) {
  return new Promise((done) => {
    const d = document.createElement('dialog');
    d.className = 'dl-ask';
    d.innerHTML = `<form method="dialog"><p class="dl-h">Download ${m.name}?</p><p class="dl-p">It is about <b>${m.mb} MB</b>, downloaded once and kept on this device. It runs here; nothing you give it leaves your device.${constrained() ? ' Your connection looks slow or set to save data.' : ''}</p><p class="dl-row"><button value="no" class="btn btn-ghost">Not now</button><button value="yes" class="btn" autofocus>Download ${m.mb} MB</button></p></form>`;
    document.body.append(d);
    d.addEventListener('close', () => { done(d.returnValue === 'yes'); d.remove(); }, { once: true });
    if (d.showModal) d.showModal(); else { d.remove(); done(confirm(`Download ${m.name} (about ${m.mb} MB)?`)); }
  });
}
export class Declined extends Error { constructor() { super('download not started'); this.name = 'Declined'; } }
