// PX2 (25 Dec 2569, owner): Yama's plain sword cut is a pixel ring round him (pixelfx melee/sword-slash, MIT - img/fx/pixelfx/LICENSE-pixelfx) in the colour of the
// sword in his hand.  Only the arc line is replaced: the burst on the foe at the hit moment is the game's own (R.slash in battle-fx.js).
// One sheet per colour, fetched as the arena opens and kept as an ImageBitmap = already decoded.  (With a plain <img> Chrome decoded the sheet inside the first
// painted frame of the blow, ~9 ms on an M-series Mac, and that frame was dropped.)
// Not loaded yet / a load error = play() returns false and the cut looks as before.  Sheets come from scripts/render-sword-ring.mjs: per frame a colour part
// (drawn normally) and a light part (drawn additively), both scaled nearest.
import { slashColorOf } from './battle-fx-map.js?v=m2';
import { LossMap } from './gpu-budget.js';

const DIR = new URL('../img/fx/pixelfx/', import.meta.url), V = '?v=px2';
const FX_HERO_H = 40;   // pixelfx's characters are about 40 px tall: the effect is scaled by attacker height / 40, in whole canvas pixels
const STILL = .2;       // reduced motion: this far through the sheet, one still picture

/** sheet colour for a weapon id (or none): the game's slash colour, gold where the game's is plain white */
export const ringColourOf = weapon => { const c = slashColorOf(weapon); return c === 'white' ? 'gold' : c; };

async function get(name) {
  const res = await fetch(new URL(name + V, DIR));
  if (!res.ok) throw new Error(`${name}: HTTP ${res.status}`);
  return res;
}

/** engine = { add, state } from battle-fx.js: add(item) schedules a layer, state is the engine state (dpr, reduce) */
export function createSwordRing(engine) {
  let manifest = null;
  const sheets = new LossMap();   // colour -> { im, rec } · null = loading or failed (a GPU loss forgets all of them: fetched again at the next repaint)
  const stats = { draws:0, played:[] };
  if (typeof window !== 'undefined') window.__swordRing = stats;   // test handle: which sheet was played, how many frames were drawn

  /** fetch and decode the sheet of this weapon's colour; safe to call on every repaint */
  async function prepare(weapon) {
    const colour = ringColourOf(weapon);
    if (sheets.has(colour)) return;
    sheets.set(colour, null);
    try {
      manifest ||= get('manifest.json').then(r => r.json());
      const m = await manifest, rec = m.colours[colour];
      if (!rec) throw new Error(`no ${colour} sheet in the manifest`);
      const im = await createImageBitmap(await (await get(`slash-${colour}.webp`)).blob());
      sheets.set(colour, { im, rec, m });
    } catch (e) { console.warn('sword ring not loaded, the plain cut plays', e); }
  }

  /** the ring of one cut, drawn round the attacker (from behind the head to low in front).  false = not ready, draw the old arc */
  function play(X) {
    const sheet = sheets.get(ringColourOf(X.opts.weapon));
    if (!sheet) { prepare(X.opts.weapon); return false; }
    const { im, rec, m } = sheet, K = m.grain, fps = m.fps, reduce = engine.state.reduce, total = rec.frames.length * 1000 / fps;
    const x = X.src.x, y = X.src.feet, height = X.src.h, flip = X.dir < 0;
    stats.played.push(ringColourOf(X.opts.weapon)); if (stats.played.length > 40) stats.played.shift();
    engine.add({ kind:'special', dur:total, draw:(c, ms) => {
      const dpr = engine.state.dpr;
      // one effect pixel = `base` canvas pixels (even, so the 2x-finer sheet lands on whole pixels too); one sheet pixel = base / grain
      const base = 2 * Math.max(1, Math.round(height / FX_HERO_H * dpr / 2)), cell = base / K;
      const i = reduce ? Math.round(STILL * (rec.frames.length - 1)) : Math.min(rec.frames.length - 1, Math.round(ms * fps / 1000));
      const [col, lit] = rec.frames[i], ox = m.origin[0] * K, oy = m.origin[1] * K;
      c.setTransform(flip ? -1 : 1, 0, 0, 1, Math.round(x * dpr), Math.round(y * dpr));
      c.imageSmoothingEnabled = false;
      c.globalAlpha = reduce ? .7 * Math.min(1, ms / 80, (total - ms) / 160) : 1;
      const put = (f, op) => {
        if (!f) return;
        c.globalCompositeOperation = op;
        c.drawImage(im, f[0], f[1], f[2], f[3], Math.round((f[4] - ox) * cell), Math.round((f[5] - oy) * cell), f[2] * cell, f[3] * cell);
      };
      put(col, 'source-over'); put(lit, 'lighter');
      stats.draws++;
    } });
    return true;
  }

  return { prepare, play };
}
