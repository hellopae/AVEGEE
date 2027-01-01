// FB6 BA2: the sprite sheets of a fight (5120x640 sword, 1500x1831 rig, pose atlases) were decoded again on the main thread whenever the browser had dropped
// them from its picture cache - a 60-130 ms stop in the middle of an attack on the owner's Intel graphics. A fight keeps one decoded copy (ImageBitmap) of
// every sheet it draws and gives them all back when it ends.
import { registerGpuLossReset } from './gpu-budget.js';
import { imageBytes } from './asset-preload.js';

// A phase repaint replaces DOM nodes but keeps the same pictures. Key by
// resolved source so old elements cannot retain a detached arena.
const held = new Map();
const pictureKey = image => image.srcset && previews.get(image.src)?.url === image.currentSrc
  ? image.src : image.currentSrc || image.src || image;

export function heldPicture(image) {
  if (!image || typeof createImageBitmap !== 'function' || !image.complete || !(image.naturalWidth > 0)) return image;
  const key = pictureKey(image);
  const cached = held.get(key);
  if (cached) return cached.bitmap || image;
  const entry = {};
  held.set(key,entry);
  entry.pending = imageBytes(image).then(bytes => createImageBitmap(bytes || image)).then(bitmap => {
    if (held.get(key) === entry) entry.bitmap = bitmap;
    else bitmap.close?.();
  }, () => { if (held.get(key) === entry) held.delete(key); });
  return image;
}

// A requested pose can still draw immediately. Speculative warm-up waits
// for a usable sheet before it starts another large decode.
export function warmHeldPicture(image) {
  heldPicture(image);
  return image && held.get(pictureKey(image))?.pending;
}
export function releaseHeldPictures() {
  for (const entry of held.values()) entry.bitmap?.close?.();
  held.clear();
  for (const entry of previews.values()) if (entry.url) URL.revokeObjectURL(entry.url);
  previews.clear();
}
registerGpuLossReset('battle-bitmaps', releaseHeldPictures);

// A large enemy can appear repeatedly in the initiative bar as well as on
// the floor. Keep its original src for identity and a single smaller srcset
// for the compositor. The pose and the edge use the same decoded image.
const previews = new Map();
export function prepareFighter(src) {
  if (!src || typeof OffscreenCanvas !== 'function' || typeof createImageBitmap !== 'function' ||
      !globalThis.URL?.createObjectURL || typeof Image !== 'function') return;
  const key = new URL(src,document.baseURI).href;
  if (previews.has(key)) return previews.get(key).ready;
  const entry = {};
  previews.set(key,entry);
  entry.ready = (async () => {
    const img = new Image();
    await new Promise((resolve,reject) => {
      img.onload = resolve; img.onerror = reject; img.src = src;
    });
    if (previews.get(key) !== entry) return;
    await warmHeldPicture(img);
    if (previews.get(key) !== entry) return;
    const source = held.get(key)?.bitmap;
    if (!source) return;
    const size = Math.max(source.width,source.height);
    if (size <= 640) return;
    const canvas = new OffscreenCanvas(Math.max(1,Math.round(source.width*448/size)),
                                       Math.max(1,Math.round(source.height*448/size)));
    const c = canvas.getContext('2d',{willReadFrequently:true});
    c.imageSmoothingQuality = 'high';
    c.drawImage(source,0,0,canvas.width,canvas.height);
    const file = await canvas.convertToBlob();
    if (previews.get(key) === entry) entry.url = URL.createObjectURL(file);
  })().catch(()=>{}); // Keep the normal image on platforms without canvas encoding.
  return entry.ready;
}
export function fighterPicture(src) {
  if (!previews.size || !src) return '';
  const url = previews.get(new URL(src,document.baseURI).href)?.url;
  return url ? ' srcset="'+url+'"' : '';
}
