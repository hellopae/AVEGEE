import { loadImage } from './asset-preload.js';

// Display-only crops: remove painted letterboxes without changing shared assets.
// Bounds were measured from the shipped images; keep the full content width.
const CONTENT_ROWS = {
  'lian-defeat.webp':[0,940], // Asia page 4 has artwork all the way to both edges.
  'story-cyberhell-01-v2.webp':[221,821], 'story-cyberhell-02-v3.webp':[104,640],
  'story-cyberhell-03-v4.webp':[88,632],
  'story-cyberhell-reinforcements-01.webp':[50,890],
  'story-cyberhell-reinforcements-02.webp':[52,892],
  'story-ending-01-v4.webp':[121,602], 'story-ending-02-v3.webp':[89,633],
  'intro-panel-01.webp':[0,617], 'intro-panel-02.webp':[0,708],
  'intro-panel-03.webp':[0,646], 'intro-panel-04.webp':[0,750], 'intro-panel-05.webp':[0,621],
  'intro-head-asia-v2.webp':[0,758], 'intro-head-west-v2.webp':[0,737],
  'intro-head-cyberhell-v2.webp':[0,774],
  'intro-zone2-asia.webp':[0,778], 'intro-zone4-cyberhell.webp':[0,640],
};

const filename = src => src.split(/[?#]/)[0].split('/').pop();

/** The image box extends outside the clipped frame; its content fills the frame. */
export function comicImageLayout(src, width, height) {
  const [top, bottom] = CONTENT_ROWS[filename(src)] || [0, height];
  const contentHeight = bottom - top;
  return { aspect:width / contentHeight, top:top ? -100 * top / contentHeight : 0,
    height:100 * height / contentHeight };
}

const MIN_FITTED_COMIC = 560;
/** C1226-FIX: a comic window taller than the screen (a long caption under a 16:9 painting on a 768 px tall screen) scrolled to its focused
 *  button and lost its own top edge, with the page badges and the close button. It is narrowed until all of it fits: the painting keeps its
 *  ratio and nothing is cropped. A window that fits is not touched. The class goes away with the next openDlg (it rewrites className). */
export function fitComicDialog(dialog) {
  if (!dialog?.classList || !dialog.style) return;
  dialog.classList.remove('comic-fitted');
  const frame = dialog.querySelector('.intro-comic-frame');
  if (!frame?.offsetHeight || !dialog.clientHeight) return;
  const full = dialog.offsetWidth;
  for (let i = 0; i < 4 && dialog.scrollHeight > dialog.clientHeight; i++) {
    const width = Math.floor(dialog.offsetWidth - (dialog.scrollHeight - dialog.clientHeight) * frame.offsetWidth / frame.offsetHeight) - 1;
    if (width < Math.min(full, MIN_FITTED_COMIC)) break;
    dialog.style.setProperty('--comic-fit', `${width}px`);
    dialog.classList.add('comic-fitted');
  }
  if (dialog.scrollHeight > dialog.clientHeight) dialog.classList.remove('comic-fitted');   // cannot fit (a phone held sideways): as before, it scrolls
  else dialog.scrollTop = 0;
}
const fitComicFrom = root => fitComicDialog(root.closest?.('dialog.intro-comic-dialog'));
if (typeof window !== 'undefined') window.addEventListener?.('resize', () => {
  for (const dialog of document.querySelectorAll('dialog.intro-comic-dialog[open]')) fitComicDialog(dialog);
});

/** Apply after each render and load, including fallback images and cached loads. */
export function prepareComicImages(root) {
  for (const image of root.querySelectorAll('.intro-comic-frame > img, .ending-thumbnail > img')) {
    const fit = () => {
      if (!image.naturalWidth || !image.naturalHeight) return;
      const layout = comicImageLayout(image.currentSrc || image.src, image.naturalWidth, image.naturalHeight);
      const frame = image.parentElement;
      if (frame.classList.contains('intro-comic-frame')) frame.style.aspectRatio = String(layout.aspect);
      image.style.top = `${layout.top}%`;
      image.style.height = `${layout.height}%`;
      fitComicFrom(root);
    };
    image.addEventListener('load', fit);
    if (image.complete) fit();
  }
  fitComicFrom(root);
  globalThis.requestAnimationFrame?.(() => fitComicFrom(root));
}

/** Zone 1 keeps its resolver; zones 2–4 explicitly use arrival scenes (no profile-closeup race). */
export function bossArrivalScene(zone) {
  return ({ asia:'img/Asia/Intro-Boss-Zone2-asia.webp', west:'img/West/Intro-Boss-Zone3-west.webp',
    cyberhell:'img/CyberHell/Intro-Boss-Zone4-cyberhell.webp' })[zone] || null;
}

// These two source files already face right. The default action animation mirrors them.
export const ACTION_CUTSCENE_PRESENTATION = {
  'img/West/crew-guard-west-cutscene.webp':{ flip:false },
  'img/CyberHell/crew-plerng-cyberhell-cutscene.webp':{ flip:false },
  // B1-BT3b (owner 3 Dec "the Guan Yu cutscene faces the wrong way, make it face right"): the zone 2 Guard's card is drawn facing RIGHT (the blade sweeps to the right), so the default mirror turned him to the left.
  // Only the picture is turned (it has no text inside; the name / move title are separate HTML and are never mirrored).
  'img/Asia/crew-guard-asia-cutscene.webp':{ flip:false },
};

/** Retain the decoded element actually mounted by the renderer (not just HTTP bytes).
 * Per-battle instances release old teams; failures resolve to null and can never block a turn. */
export function createCutsceneReadiness(loader = loadImage, now = () => performance.now()) {
  const records = new Map();
  function request(src) {
    if (!src) return null;
    if (records.has(src)) return records.get(src);
    const rec = { src, requestedAt:now(), loadedAt:null, decodedAt:null, error:null, image:null };
    records.set(src, rec);
    rec.promise = Promise.resolve().then(() => loader(src, 30000, () => { rec.loadedAt = now(); })).then(image => {
      rec.loadedAt ??= now();
      return Promise.resolve(image.decode?.()).then(() => {
        rec.image = image; rec.decodedAt = now(); return image;
      });
    }).catch(error => { rec.error = String(error?.message || error); return null; });
    return rec;
  }
  return {
    warm(sources) { return Promise.all([...new Set(sources.filter(Boolean))].map(src => request(src).promise)); },
    image(src) { return records.get(src)?.image || null; },
    async wait(src, ceiling = 300) {
      const rec = request(src);
      if (!rec || rec.image) return rec?.image || null;
      let timer;
      try { return await Promise.race([rec.promise, new Promise(resolve => { timer = setTimeout(() => resolve(null), Math.min(300, Math.max(0, ceiling))); })]); }
      finally { clearTimeout(timer); }
    },
    timings() { return [...records.values()].map(({promise,image,...timing}) => ({...timing, ready:!!image})); },
  };
}
