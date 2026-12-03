// E4 (owner 3 Dec): the lamps, torches and neon of a room picture breathe a little.
// Nothing is hand-placed and nothing is painted over the art: the places are READ from the picture itself, the way map-ambient.js reads its lava / water / electric masks from the pixels -
// a small compact blob of very bright, glowing colour (a flame core, a lantern, a neon orb) is a light; a soft halo is breathed over it, so a glow can never be anywhere the picture has no light.
// Big bright areas (lava fields, ice blocks, sun on snow, a lit window) and thin streaks are not lights: the area / shape filters throw them out.
// Pure functions (findLightsIn) are separate from the canvas reading (findLights) so a test can feed pixels.
import { LossMap } from './gpu-budget.js';
export const LIGHT_SCAN = Object.freeze({
  width:480,            // the picture is read at this width (once per picture, cached)
  minArea:4, maxArea:230, maxNeonArea:110, maxAspect:4.5, minFill:.42, maxSize:17,   // in pixels of the scan
  ringBright:.3,        // a light sits on something darker: if more than this share of the ring around it is bright too (lava, ice, blossom, sunlit snow) it is not a lamp
  cap:{ th:14, asia:14, west:16, cyberhell:18 },        // strongest lights kept per picture
  kinds:{ th:['warm'], asia:['warm'], west:['warm'], cyberhell:['cool', 'violet'] },   // what a zone's rooms light up (west: warm only - its cool colours are ice, sky and waterfalls; cyberhell: neon only - its lava is not a lamp)
});
/** Pictures whose lamps are not the zone's usual kind: the closed tea hall of zone 3 has blue lanterns (elsewhere in zone 3 'cool' is only ice, sky and waterfall). */
export const LIGHT_KINDS_OF = Object.freeze({ 'tea-west-recovery':['warm', 'cool'] });
/** Reviewed by eye on contact sheets (scripts/e4-lights-sheet.py): bright things that are not lamps - gold finials, dumplings, glints on the floor, a lit banner, sky beams. [u, v, radius] as shares of the picture. */
export const LIGHT_EXCLUDE = Object.freeze({
  'tea-th-recovery-v2':[[.283, .686, .03], [.844, .70, .03]],
  'interior-th':[[.506, .366, .03], [.617, .419, .04]],
  'interior':[[.717, .425, .03]],
  'th-sawan':[[.955, .254, .06], [.869, .74, .03]],
  'asia-krata':[[.633, .46, .035], [.70, .736, .035]],
  'asia-sawan':[[.872, .33, .09], [.444, .087, .05], [.444, .139, .05]],
  'west-sala':[[.117, .694, .05], [.894, .684, .04], [.787, .46, .03], [.41, .84, .05], [.575, .84, .05]],
  'west-tarang':[[.411, .954, .06], [.583, .944, .06], [.144, .57, .05]],
});
export const LIGHT_RGB = Object.freeze({ warm:[255, 178, 78], cool:[112, 228, 255], violet:[208, 130, 255] });

/** 'warm' | 'cool' | 'violet' | null for one pixel (0..255 channels). Cores are near white-hot but still tinted. */
export function lightKindOf(r, g, b) {
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  if (mx < 237) return null;
  const d = mx - mn, s = d / mx;
  if (s < .08 || s > .65 || d === 0) return null;
  let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h *= 60; if (h < 0) h += 360;
  if (mx >= 246 && s >= .14 && s <= .62 && h >= 14 && h <= 64) return 'warm';   // s >= .14: pure white (snow, glints) is not a flame
  if (h >= 165 && h <= 210) return 'cool';
  if (h >= 250 && h <= 330) return 'violet';
  return null;
}

/** [{ u, v, r, kind, power }] u,v = 0..1 of the picture, r = size as a share of the picture width, from RGBA pixels of a w x h scan. */
export function findLightsIn(data, w, h, kinds, cap = 16) {
  const code = new Uint8Array(w * h), order = ['warm', 'cool', 'violet'];
  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    if (data[i + 3] < 200) continue;
    const k = lightKindOf(data[i], data[i + 1], data[i + 2]);
    if (k && kinds.includes(k)) code[p] = order.indexOf(k) + 1;
  }
  const lum = new Uint8Array(w * h);
  for (let i = 0, p = 0; i < data.length; i += 4, p++) lum[p] = (data[i] * 77 + data[i + 1] * 150 + data[i + 2] * 29) >> 8;
  const out = [], seen = new Uint8Array(w * h), stack = [];
  for (let start = 0; start < code.length; start++) {
    if (!code[start] || seen[start]) continue;
    const c = code[start]; let area = 0, x0 = w, y0 = h, x1 = 0, y1 = 0;
    stack.length = 0; stack.push(start); seen[start] = 1;
    while (stack.length) {
      const p = stack.pop(), x = p % w, y = (p / w) | 0; area++;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const q = ny * w + nx; if (seen[q] || code[q] !== c) continue; seen[q] = 1; stack.push(q);
      }
    }
    const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
    if (area < LIGHT_SCAN.minArea || area > (c === 1 ? LIGHT_SCAN.maxArea : LIGHT_SCAN.maxNeonArea)) continue;
    if (Math.max(bw, bh) > LIGHT_SCAN.maxSize || Math.max(bw, bh) / Math.min(bw, bh) > LIGHT_SCAN.maxAspect || area / (bw * bh) < LIGHT_SCAN.minFill) continue;
    const size = Math.max(bw, bh), cxm = (x0 + x1) / 2, cym = (y0 + y1) / 2, r1 = size * .7 + 1, r2 = size * 1.7 + 3;
    let ring = 0, bright = 0;
    for (let y = Math.max(0, Math.floor(cym - r2)); y <= Math.min(h - 1, Math.ceil(cym + r2)); y++) for (let x = Math.max(0, Math.floor(cxm - r2)); x <= Math.min(w - 1, Math.ceil(cxm + r2)); x++) {
      const dd = Math.hypot(x - cxm, y - cym); if (dd < r1 || dd > r2) continue; ring++; if (lum[y * w + x] >= 150) bright++;
    }
    if (ring && bright / ring > LIGHT_SCAN.ringBright) continue;
    out.push({ u:+((x0 + x1 + 1) / 2 / w).toFixed(4), v:+((y0 + y1 + 1) / 2 / h).toFixed(4), r:+(Math.max(bw, bh) / w).toFixed(4), kind:order[c - 1], power:area });
  }
  return out.sort((a, b) => b.power - a.power).slice(0, cap);
}

const cache = new WeakMap();
/** The lights of a loaded room picture for a zone (cached per picture and zone); [] when the pixels cannot be read. */
export function findLights(bg, zone, stem = '') {
  if (!bg?.naturalWidth || typeof globalThis.document?.createElement !== 'function') return [];
  let byZone = cache.get(bg); if (!byZone) cache.set(bg, byZone = new Map());
  const cacheKey = zone + '/' + stem;
  if (byZone.has(cacheKey)) return byZone.get(cacheKey);
  let lights = [];
  try {
    const w = LIGHT_SCAN.width, h = Math.max(1, Math.round(w * bg.naturalHeight / bg.naturalWidth));
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const cx = cv.getContext('2d', { willReadFrequently:true }); cx.drawImage(bg, 0, 0, w, h);
    lights = findLightsIn(cx.getImageData(0, 0, w, h).data, w, h, LIGHT_KINDS_OF[stem] || LIGHT_SCAN.kinds[zone] || [], LIGHT_SCAN.cap[zone] || 12)
      .filter(L => !(LIGHT_EXCLUDE[stem] || []).some(([u, v, r]) => Math.hypot(L.u - u, (L.v - v) * h / w) <= r));
  } catch { lights = []; }
  byZone.set(cacheKey, lights); return lights;
}

const noise = n => { const f = Math.sin(n * 127.1 + 311.7) * 43758.5453; return f - Math.floor(f); };
/** How bright light `i` of a picture is at `timeMs` (0.55..1): flames flicker, neon breathes slowly. Pure. */
export function lightLevel(kind, i, timeMs) {
  const t = timeMs / 1000, ph = noise(i + 5) * 6.28;
  if (kind === 'warm') return .78 + .12 * Math.sin(t * 5.1 + ph) + .07 * Math.sin(t * 11.3 + ph * 2.1) + .05 * Math.sin(t * 2.3 + ph * .7);
  return .74 + .26 * Math.sin(t * (1.1 + noise(i + 9) * .8) + ph) * Math.sin(t * .37 + ph * .5 + 1) ** 2;
}

const sprites = new LossMap();   // T1c: forgotten on a GPU loss, so the halos are baked again
/** One shared soft halo per kind (a 64 px radial gradient); null when there is no canvas. */
export function lightSprite(kind) {
  if (sprites.has(kind)) return sprites.get(kind);
  let cv = null;
  try {
    cv = document.createElement('canvas'); cv.width = cv.height = 64;
    const c = cv.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32), [r, gg, b] = LIGHT_RGB[kind];
    g.addColorStop(0, `rgba(${r},${gg},${b},.62)`); g.addColorStop(.28, `rgba(${r},${gg},${b},.26)`); g.addColorStop(1, `rgba(${r},${gg},${b},0)`);
    c.fillStyle = g; c.fillRect(0, 0, 64, 64);
  } catch { cv = null; }
  sprites.set(kind, cv); return cv;
}
export function resetLightSprites() { sprites.clear(); }
