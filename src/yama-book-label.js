// C1226-FIX: at the desk Yama is turned to face the spirit by CSS (.hud .fig.you img{scaleX(-1)}), so the two characters on the cover
// of the Zone 2 outfit's book (知識) read backwards. He stays turned; only the characters are turned round inside each picture while it is
// composed, so that the CSS flip reads them the right way. No new drawing: the gilt pixels of the cover are moved to their mirror place
// (their difference from the cover around them, so the cover's own shading does not move), hands, sleeves and outlines are never written.

/** Where the lettering of each picture lies. `box` = [x0, y0, x1, y1] (y measured along the slanted lines of the cover at the box's middle),
 *  `slant` = drop of the lettering's own lines per pixel to the right
 *  (much flatter than the book's top edge), `rect` = the part of the picture that is read and written back. */
export const BOOK_LABELS = Object.freeze({
  asia: Object.freeze({
    frame: Object.freeze({ rect:[116, 300, 52, 68], box:[127, 314, 154, 355], slant:0.06 }),     // every 320x480 frame of book-idle and trial-*
    painting: Object.freeze({ rect:[196, 270, 70, 104], box:[209, 291, 247, 362], slant:0.06 }), // img/Asia/hero-yama-asia.webp (512x512)
    paintingFile: /hero-yama-asia\.webp/,
  }),
});
const MIN_INK = 40, MAX_INK_SHARE = 0.6;   // fewer / more gilt pixels than this = not the drawing this was measured on: leave it alone

const isInk = (d, i) => { const r = d[i], g = d[i + 1], b = d[i + 2];
  return d[i + 3] > 200 && r >= 112 && g >= 66 && r - b >= 25 && g >= r * 0.54 && g <= r * 0.87; };
const isCover = (d, i) => { const r = d[i], g = d[i + 1], b = d[i + 2];
  return d[i + 3] > 200 && r >= 55 && r <= 125 && g >= 26 && g <= 85 && b >= 24 && b <= 80 && g >= r * 0.38; };
const round = v => Math.sign(v) * Math.round(Math.abs(v));   // symmetric, so turning twice gives the same picture back

/** Turn the lettering round in place. `data` = RGBA of a `width` x `height` crop whose top left corner is (ox, oy) of the picture;
 *  `label` = {box, slant} in picture coordinates. Edits `data`; returns the number of pixels changed (0 = left as it was). Pure. */
export function mirrorBookLabel(data, width, height, { box, slant }, ox = 0, oy = 0) {
  const [x0, y0, x1, y1] = [box[0] - ox, box[1] - oy, box[2] - ox, box[3] - oy];
  const src = Uint8ClampedArray.from(data), ink = new Uint8Array(width * height), mid = (x0 + x1 - 1) / 2;
  const inside = (x, y) => x >= 0 && y >= 0 && x < width && y < height;
  let count = 0, left = width, right = -1, seen = 0;
  for (let x = x0; x < x1; x++) for (let y = y0 + round(slant * (x - mid)), end = y1 + round(slant * (x - mid)); y < end; y++) {
    if (!inside(x, y)) continue;
    seen++;
    if (!isInk(src, (y * width + x) * 4)) continue;
    ink[y * width + x] = 1; count++; if (x < left) left = x; if (x > right) right = x;
  }
  if (count < MIN_INK || count > seen * MAX_INK_SHARE) return 0;
  // the soft rim of each stroke goes with it
  const mask = Uint8Array.from(ink);
  for (let y = 1; y < height - 1; y++) for (let x = 1; x < width - 1; x++) if (ink[y * width + x])
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const n = (y + dy) * width + x + dx;
      if (!mask[n] && isCover(src, n * 4)) mask[n] = 1;
    }
  // dark specks of the cover itself (the painting is grainy) would punch holes in a stroke moved onto them: written over, never moved
  for (let y = 1; y < height - 1; y++) for (let x = 1; x < width - 1; x++) {
    const at = y * width + x;
    if (mask[at] || isCover(src, at * 4) || x < left - 2 || x > right + 2 || y < y0 - 1 || y > y1 + 1) continue;
    let around = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const n = at + dy * width + dx;
      if (n !== at && (ink[n] || isCover(src, n * 4))) around++; }
    if (around >= 7) mask[at] = 2;
  }
  // the bare cover under a stroke: blended from the nearest bare cover on both sides along the same slanted line
  const bare = new Map();
  const bareAt = (x, y) => {
    const at = y * width + x;
    if (!mask[at]) return [src[at * 4], src[at * 4 + 1], src[at * 4 + 2]];
    if (bare.has(at)) return bare.get(at);
    const side = dir => { for (let k = 1; k <= right - left + 8; k++) {
      const px = x + dir * k, py = y + round(slant * dir * k);
      if (!inside(px, py)) return null;
      const n = py * width + px;
      if (!mask[n] && isCover(src, n * 4)) return { k, c:[src[n * 4], src[n * 4 + 1], src[n * 4 + 2]] };
    } return null; };
    const a = side(-1), b = side(1);
    const out = a && b ? a.c.map((v, i) => (v * b.k + b.c[i] * a.k) / (a.k + b.k)) : (a || b)?.c || null;
    bare.set(at, out); return out;
  };
  const centre = (left + right) / 2, mirror = (x, y) => [left + right - x, y - round(2 * slant * (x - centre))];
  const targets = new Set();
  for (let at = 0; at < mask.length; at++) if (mask[at] === 1) {
    targets.add(at);
    const [mx, my] = mirror(at % width, Math.floor(at / width));
    if (inside(mx, my) && (mask[my * width + mx] || isCover(src, (my * width + mx) * 4))) targets.add(my * width + mx);   // never onto a hand or an edge
  }
  let changed = 0;
  for (const at of targets) {
    const x = at % width, y = Math.floor(at / width), base = bareAt(x, y);
    if (!base) continue;
    const [mx, my] = mirror(x, y), from = inside(mx, my) && mask[my * width + mx] === 1 ? my * width + mx : -1;
    const under = from >= 0 ? bareAt(mx, my) : null;
    let moved = false;
    for (let c = 0; c < 3; c++) {
      data[at * 4 + c] = base[c] + (under ? src[from * 4 + c] - under[c] : 0);
      if (data[at * 4 + c] !== src[at * 4 + c]) moved = true;
    }
    if (moved) changed++;
  }
  return changed;
}
