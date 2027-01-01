// Keep one decoded rig per role. IMG.decode() alone can leave the first
// canvas draw paying to decode the entire atlas a second time.
import { decodedArt } from './decoded-art.js';
import { revisedImageUrl } from './asset-preload.js?v=yama-live-20261015';

const slots = new Map();
export function warmRig(role, path) {
  if (!path || typeof createImageBitmap !== 'function') return;
  const previous = slots.get(role);
  if (previous?.path === path) return previous.pending;
  releaseRig(role);
  const entry = {path};
  slots.set(role,entry);
  entry.pending = decodedArt(revisedImageUrl(path)).then(image => {
    if (slots.get(role) === entry) entry.image = image;
    else image.close?.();
  }, () => {
    if (slots.get(role) === entry) slots.delete(role);
  });
  return entry.pending;
}
export function decodedRig(role,path) {
  const entry = slots.get(role);
  return entry?.path === path ? entry.image : null;
}
export function releaseRig(role) {
  slots.get(role)?.image?.close?.();
  slots.delete(role);
}
