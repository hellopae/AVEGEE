// FB6 BA2: the sprite sheets of a fight (5120x640 sword, 1500x1831 rig, pose atlases) were decoded again on the main thread whenever the browser had dropped
// them from its picture cache - a 60-130 ms stop in the middle of an attack on the owner's Intel graphics. A fight keeps one decoded copy (ImageBitmap) of
// every sheet it draws and gives them all back when it ends.
import { registerGpuLossReset } from './gpu-budget.js';

const held = new Map();   // <img> -> ImageBitmap | null (being made)

/** what to hand to drawImage for this <img>: the held copy when there is one, else the element itself (and the copy is made for next time) */
export function heldPicture(image) {
  if (!image || typeof createImageBitmap !== 'function' || !image.complete || !(image.naturalWidth > 0)) return image;
  const copy = held.get(image);
  if (copy) return copy;
  if (copy === undefined) {
    held.set(image, null);
    // from the file's bytes, not from the element: the browser then decodes away from the main thread (from an <img> it decodes on the spot, ~26 ms a sheet)
    bytesOf(image).then(source => createImageBitmap(source))
      .then(made => { if (held.get(image) === null) held.set(image, made); else made.close?.(); }, () => held.delete(image));
  }
  return image;
}
const bytesOf = image => typeof fetch === 'function'
  ? fetch(image.currentSrc || image.src).then(response => response.ok ? response.blob() : image, () => image)
  : Promise.resolve(image);
export function releaseHeldPictures() {
  for (const copy of held.values()) copy?.close?.();
  held.clear();
}
registerGpuLossReset('battle-bitmaps', releaseHeldPictures);
