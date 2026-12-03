// E3a (owner 3 Dec, MP7): the wind of the town trees - the SpriteCook "pixel art trees in the wind" recipe, ported as pure math (no canvas here, so it can be tested).
// Notes with every number: Output/Claudy/2026-12-03-avegee-feedback/ref/spritecook-tree-wind.md
//   - a travelling wave runs through the leaf clumps (phase `a`), its strength comes from gusts that cross the map and leave calm air behind them
//   - every clump moves by WHOLE tree-pixels (1 tree-pixel = 1/100 of the tree's height) and only 10 times a second: that is what makes it read as pixel art
//   - the whole tree leans on a spring (lean) when a gust pushes its root, the trunk itself stays still
// Coordinates: x / y here are WORLD map units; TP_WORLD is how many map units one tree-pixel of a reference tree (about 180 units tall) is.

/** Map units per tree-pixel (a tree drawn ~180 units tall = 100 tree-pixels, the size SpriteCook tuned its numbers on). */
export const TP_WORLD = 1.8;
/** The pose changes this often (ms): 10 Hz like the original. */
export const POSE_MS = 100;
/** Seconds of one gust pattern. The original loops every 20 s over one tree; the map is ~2500 tree-pixels across, so the pattern is stretched (the fronts enter 1.5x later and the loop is 30 s) and a front crosses the town once per loop. */
export const GUST_LOOP_S = 40;
const ENTER_STRETCH = GUST_LOOP_S / 20;
/** The wave: one period of the swing and its length in tree-pixels (original numbers). */
export const WAVE_PERIOD_S = 1.54;
export const WAVE_LENGTH = 69;

/** [enter s, speed tp/s, centre y, half height, length tp, strength] - the 6 gusts of the notes. y is the height in the original 320x180 test picture (tree top ~50, root ~150); see gustY(). */
export const GUSTS = Object.freeze([
  [18.6, 65, 0, 0, 44, 1.25], [19.8, 65, 0, 0, 26, 0.5], [1.5, 60, 95, 45, 30, 0.6],
  [6.0, 55, 150, 60, 34, 0.75], [7.3, 55, 145, 65, 30, 0.9], [8.5, 50, 50, 55, 30, 0.55],
].map(g => Object.freeze(g)));

/** Tuning per kind of tree (notes): lean push, spring period (s), damping. */
export const KINDS = Object.freeze({
  oak:  Object.freeze({ push:2.2, period:2.2, damping:.35 }),
  bush: Object.freeze({ push:1.4, period:1.0, damping:.35 }),
  pine: Object.freeze({ push:3.6, period:2.8, damping:.22 }),
  bamboo: Object.freeze({ push:1.7, period:3.8, damping:.3 }),   // E6: a grove bends from the root, softly and slowly
});

const TAU = Math.PI * 2;
const wrap = (d, path) => ((d + path / 2) % path + path) % path - path / 2;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** Position along the direction the fronts travel, in tree-pixels, of a point at (wx, wy) map units (+ a local offset in tree-pixels). */
export const alongOf = (wx, wy, lx = 0, ly = 0) => (wx + .25 * wy) / TP_WORLD + lx + .25 * ly;
/** Height of a clump on the original test picture's scale: tree top = 50, root = 150 (the gusts' centre_y / half_height were tuned there). */
export const gustY = (fromTopTp) => 50 + fromTopTp;

/** One gust-field value: the sum over the 6 gusts at time t (s) for a point `along` tree-pixels along the front direction and height gy. spread 1 = gust, 2.2 = the wider breeze. */
export function windField(tSec, along, gy, spread = 1) {
  let sum = 0;
  for (const [enter, speed, cy, hh, len, str] of GUSTS) {
    const path = speed * GUST_LOOP_S;
    const d = wrap(along - speed * (tSec - enter * ENTER_STRETCH), path);
    let a = str * Math.exp(-((d / (len * spread)) ** 2));
    if (hh > 0) a *= Math.exp(-(((gy - cy) / (hh * (spread > 1 ? 1.6 : 1))) ** 2));
    sum += a;
  }
  return sum;
}
/** Test / evidence hook: a number forces this gust strength on every tree (worst case for fps probes); null = the real wind. */
export const windDebug = { force:null };
/** { gust, breeze } at a point (see windField). */
export function windAt(tSec, along, gy) {
  if (windDebug.force !== null) return { gust:windDebug.force, breeze:Math.min(1, windDebug.force) };
  const gust = windField(tSec, along, gy, 1);
  return { gust, breeze:Math.min(1.6 * windField(tSec, along, gy, 2.2), 1) };
}

/** The phase of the travelling wave (radians) at a point `along` tree-pixels along the front direction. */
export const wavePhase = (tSec, along) => TAU * (tSec / WAVE_PERIOD_S - along / WAVE_LENGTH);

/** The offset of one clump in WHOLE tree-pixels. w = 0.35..1 (how free the clump is: outer = 1), h = 0..1 (height up the tree), lean = the tree's current lean (tree-pixels), kind 'oak' | 'bush' | 'pine'.
 *  amp scales the whole motion (a bare tree has no leaf masses to swing). */
export function clumpOffset(kind, w, h, lean, breeze, gust, phase, amp = 1, res = 1) {
  const swing = .5 - .5 * Math.cos(phase);
  const ride = kind === 'pine' || kind === 'bamboo' ? lean * lerp(w, h * h, .8) : lean * w;
  const dx = ride + w * (.9 * breeze + 1.3 * gust) * swing * amp;
  const dy = -w * (.75 * breeze + .5 * gust) * Math.max(Math.sin(phase), 0) * amp;
  // res = steps per tree-pixel (1 = whole tree-pixels like the original; a big sprite asks for 2 so that it moves in half-pixel steps and not in jumps)
  return { dx:Math.round(dx * res) / res + 0, dy:Math.round(dy * res) / res + 0 };   // + 0: never -0
}

/** The lean spring: one step of dt seconds. state = { lean, speed }; target = push * gust at the root. Semi-implicit Euler, split in sub-steps so a long frame cannot blow it up. */
export function stepLean(state, kind, gustAtRoot, dt) {
  const { push, period, damping } = KINDS[kind] || KINDS.oak, k = TAU / period, target = push * gustAtRoot;
  let left = clamp(dt, 0, .25);
  while (left > 1e-6) {
    const h = Math.min(left, 1 / 60);
    state.speed += (k * k * (target - state.lean) - 2 * damping * k * state.speed) * h;
    state.lean += state.speed * h;
    left -= h;
  }
  return state;
}
