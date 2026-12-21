import { revisedImageUrl } from './asset-preload.js';

const captions = {
  punish: ['พิพากษา — ส่งลงทัณฑ์', 'Judged — to Punishment'],
  sawan: ['ประตูสวรรค์', "Heaven's Gate"],
  skip: ['พักคดี', 'Case on Hold'],
  hold: ['ขังตะรางไว้ก่อน', 'Held in Jail'],
};

export function prepareVerdictArt(zone) {
  const images = {};
  for (const pose of ['judge', 'hold']) {
    const img = new Image();
    img.src = revisedImageUrl(`img/verdict/${zone}-${pose}.webp`);
    images[pose] = img;
  }
  return images;
}

// Mount the preloaded element itself, even on a cold cache. A failed request
// leaves the caption and skip control available on the opaque backdrop.
export function runVerdictCut({ kind, images, lang, mount, speak, done }) {
  const img = images[kind === 'skip' || kind === 'hold' ? 'hold' : 'judge'];
  const controller = new AbortController();
  const { signal } = controller;
  let minimum, fallback, started = false, elapsed = false, quiet = false;
  function finish() {
    if (signal.aborted) return;
    controller.abort();
    clearTimeout(minimum);
    clearTimeout(fallback);
    done();
  }
  function start() {
    if (started || signal.aborted) return;
    started = true;
    clearTimeout(fallback);
    minimum = setTimeout(() => { elapsed = true; if (quiet) finish(); }, 1800);
    fallback = setTimeout(finish, 8000); // media stalled or missing ended event
    const onEnd = () => { quiet = true; if (elapsed) finish(); };
    if (!speak(kind, { signal, onEnd })) onEnd();
  }
  mount(img, captions[kind][lang === 'en' ? 1 : 0], finish, signal);
  if (img.complete) start();
  else {
    img.addEventListener('load', start, { signal });
    img.addEventListener('error', start, { signal });
    fallback = setTimeout(start, 2500);
  }
}
