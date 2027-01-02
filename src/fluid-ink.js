// FPS56: a drawn fluid piece is a rectangle, but only a few percent of it ever shows (a bubble, an ember, a shore line).
// Filling, masking and blending the empty part every frame is work for nothing. Here: where the ink of a mask is, and the cells of
// a composing layer that can show any of it. Outside those cells the result is fully transparent, so leaving them out does not
// change the picture. (The same cut on the water shader's pieces kept 90-100 % of their area in real views: not worth its draws.)

const BLOCK = 8;   // mask texels per side of one block of the ink map

/** Where `image` has anything in `channel` (0..3), as a summed table over 8 x 8 texel blocks. null = unknown (draw everything). */
export function inkMap(image, channel) {
  try {
    const w = image.naturalWidth || image.width, h = image.naturalHeight || image.height;
    if (!(w > 0 && h > 0)) return null;
    const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h;
    const g = canvas.getContext('2d', { willReadFrequently: true });
    g.drawImage(image, 0, 0);
    const data = g.getImageData(0, 0, w, h).data;
    canvas.width = canvas.height = 1;
    return inkTable(data, w, h, channel);
  } catch { return null; }
}
export function inkTable(data, w, h, channel) {
  const cols = Math.ceil(w / BLOCK), rows = Math.ceil(h / BLOCK), ink = new Uint8Array(cols * rows);
  for (let y = 0; y < h; y++) {
    const row = (y / BLOCK | 0) * cols;
    for (let x = 0, i = y * w * 4 + channel; x < w; x++, i += 4) if (data[i]) ink[row + (x / BLOCK | 0)] = 1;
  }
  const W = cols + 1, sum = new Int32Array(W * (rows + 1));
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++)
    sum[(y + 1) * W + x + 1] = ink[y * cols + x] + sum[y * W + x + 1] + sum[(y + 1) * W + x] - sum[y * W + x];
  if (!sum[sum.length - 1]) return null;   // every mask has ink: an all-empty read is a failed one
  return { w, h, cols, rows, sum };
}
/** Is there ink anywhere in the texel rectangle (x0,y0)-(x1,y1)? Never says no for a texel that has some. */
export function inked(map, x0, y0, x1, y1) {
  if (x1 < 0 || y1 < 0 || x0 > map.w || y0 > map.h) return false;
  const a = Math.max(0, Math.floor(x0 / BLOCK)), b = Math.max(0, Math.floor(y0 / BLOCK));
  const c = Math.min(map.cols, Math.floor(x1 / BLOCK) + 1), d = Math.min(map.rows, Math.floor(y1 / BLOCK) + 1), W = map.cols + 1;
  return c > a && d > b && map.sum[d * W + c] - map.sum[b * W + c] - map.sum[d * W + a] + map.sum[b * W + a] > 0;
}
/** The cells of a w x h layer for which `test(x0,y0,x1,y1)` is true, as rectangles that never overlap: cells side by side are one
 *  run, equal runs one under the other are one rectangle. */
export function cellRuns(w, h, cell, test) {
  const out = [];
  let open = new Map();
  for (let y = 0; y < h; y += cell) {
    const y1 = Math.min(h, y + cell), next = new Map();
    let start = -1;
    for (let x = 0; x < w + cell; x += cell) {
      const on = x < w && test(x, y, Math.min(w, x + cell), y1);
      if (on) { if (start < 0) start = x; continue; }
      if (start < 0) continue;
      const end = Math.min(w, x), key = start + ':' + end;
      let run = open.get(key);
      if (run) run[3] = y1 - run[1]; else { run = [start, y, end - start, y1 - y]; out.push(run); }
      next.set(key, run);
      start = -1;
    }
    open = next;
  }
  return out;
}
/** `runs`, or the whole layer in one piece when hardly anything would be left out (fewer draws). */
export function worthCutting(runs, w, h, limit = .85) {
  let area = 0;
  for (const r of runs) area += r[2] * r[3];
  return area > w * h * limit ? [[0, 0, w, h]] : runs;
}
/** A layer of `full` px is drawn over `size` px from `at`: where the inner edge `u` falls. Neighbouring cells share the rounded
 *  edge (no gap, no double blend); the outer edges are left to the picture itself. */
export function cutEdge(u, full, at, size) {
  return u <= 0 ? Math.floor(at) - 1 : u >= full ? Math.ceil(at + size) + 1 : Math.round(at + u * size / full);
}
/** Call `draw()` once per run, clipped to the place that run of the lw x lh layer takes inside the destination rectangle. With one
 *  run that is the whole layer nothing is clipped. */
export function drawRuns(ctx, runs, lw, lh, dx, dy, dw, dh, draw) {
  if (!runs || (runs.length === 1 && runs[0][2] >= lw && runs[0][3] >= lh)) { draw(); return; }
  for (const [x, y, w, h] of runs) {
    const x0 = cutEdge(x, lw, dx, dw), y0 = cutEdge(y, lh, dy, dh), x1 = cutEdge(x + w, lw, dx, dw), y1 = cutEdge(y + h, lh, dy, dh);
    if (x1 <= x0 || y1 <= y0) continue;
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip();
    draw();
    ctx.restore();
  }
}
