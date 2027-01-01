import { ROOM_CUTOUT_BOUNDS } from './room-cutout-bounds.js';
// PF6: Zone 1 rooms drew every painted cutout over the whole 2812 x 1505 canvas with a brightness filter, every frame
// (about twenty full-screen passes in the canteen: the GPU could not keep 60). Bake each cutout once - cropped to its
// painted pixels, brightness applied - and draw only that rectangle. Same pixels, a fraction of the work.
import { gpuLossEpoch } from './gpu-budget.js';

/** [left, top, right, bottom] (right / bottom exclusive) of the pixels with any alpha in RGBA data, padded; null when empty. */
export function paintedBounds(data, width, height, pad = 2) {
  let left = width, top = height, right = 0, bottom = 0;
  for (let y = 0; y < height; y++) {
    const row = y * width * 4 + 3;
    let a = 0;
    while (a < width && !data[row + a * 4]) a++;
    if (a === width) continue;
    let b = width - 1;
    while (!data[row + b * 4]) b--;
    if (a < left) left = a;
    if (b >= right) right = b + 1;
    if (y < top) top = y;
    bottom = y + 1;
  }
  if (!right) return null;
  return [Math.max(0, left - pad), Math.max(0, top - pad), Math.min(width, right + pad), Math.min(height, bottom + pad)];
}

const bounds = new WeakMap();
function imageBounds(image, src) {
  const known = ROOM_CUTOUT_BOUNDS[src];
  if (known && known[0] === (image.naturalWidth || image.width) && known[1] === (image.naturalHeight || image.height))
    return known.slice(2);
  if (!bounds.has(image)) {
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth || image.width;
    canvas.height = image.naturalHeight || image.height;
    const c = canvas.getContext('2d', { willReadFrequently:true });
    c.drawImage(image, 0, 0);
    bounds.set(image, paintedBounds(c.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height));
  }
  return bounds.get(image);
}

/** `source` is a loaded picture, or a canvas already cropped to its paint (its place in the picture is left, top). */
export function bakeCutout(source, left, top, brightness, src) {
  const rect = source.naturalWidth || (typeof ImageBitmap !== 'undefined' && source instanceof ImageBitmap) ? imageBounds(source, src) : [0, 0, source.width, source.height];
  const [l, t, r, b] = rect || [0, 0, 1, 1];
  const canvas = document.createElement('canvas');
  canvas.width = r - l;
  canvas.height = b - t;
  const c = canvas.getContext('2d');
  if (brightness !== 1) c.filter = `brightness(${brightness.toFixed(2)})`;
  c.drawImage(source, -l, -t);
  return { canvas, left:left + l, top:top + t, epoch:gpuLossEpoch() };
}

/** Where a baked cutout lands for the room's crop [sx, sy, sw, sh] drawn into `box`; null when it is cropped away. */
export function stampRects(stamp, [sx, sy, sw, sh], box) {
  const l = Math.max(stamp.left, sx), t = Math.max(stamp.top, sy);
  const r = Math.min(stamp.left + stamp.canvas.width, sx + sw), b = Math.min(stamp.top + stamp.canvas.height, sy + sh);
  if (r <= l || b <= t) return null;
  const kx = box.w / sw, ky = box.h / sh;
  return { from:[l - stamp.left, t - stamp.top, r - l, b - t], to:[box.ox + (l - sx) * kx, box.oy + (t - sy) * ky, (r - l) * kx, (b - t) * ky] };
}
