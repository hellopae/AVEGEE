// PX3 (25 Dec 2569, owner): a faint soul light lifts out of a beaten enemy and the body fades with it - ONLY the border demons that have no part in the story.
// A resisting spirit is taken on to its punishment, and bosses / devas / demons with a part speak afterwards, so their souls do not drift away.
// Rules and timing live here (pure); the drawing is playSoulRise() in battle-fx.js, the body fade is `.soul-out` in battle-turns.css.
import { MOB } from './data.js';
import { LossMap } from './gpu-budget.js';

/** the standing pictures of the nameless demons (the wandering kinds the border is filled from) */
const NAMELESS = new Set(MOB.kinds.map(k => k.img));
/** a foe that carries any of these has something to say or a part to play once it is beaten */
const PART_AFTER = ['lose', 'defeat', 'defeatLine', 'after', 'yield', 'surrender', 'story', 'talk', 'say', 'lines'];

/** Does the soul of this beaten foe drift away?  Allow list, everything else is "no" - a battle kind added later shows nothing.
 *  'frontier' = the demons walking the border gate yard · 'mob' WITH a dungeonToken = a demon on the border road (a ghost in town has no token). */
export function soulRises(battle, foe) {
  const border = battle?.kind === 'frontier' || (battle?.kind === 'mob' && !!battle.dungeonToken);
  if (!border || !foe) return false;
  if (foe.boss || foe.summoned || foe.hypno || PART_AFTER.some(k => foe[k])) return false;
  return NAMELESS.has(foe.sp);
}

/** hold = lying still before the soul stirs · ms = the soul's whole rise · stagger = between foes that fell together, so each one reads ·
 *  bodyAt / bodyMs = the body starts to fade after the soul has left it · late = a scene opened on an old body plays no soul */
export const RISE = Object.freeze({ hold:80, ms:1100, stagger:130, bodyAt:220, bodyMs:650, late:600 });

/** deaths = [{ id, since (when the fall began), restMs (fall -> lying frame) }] -> [{ id, wait (ms from now until the soul may stir, may be negative), gap (its own stagger, kept when the blow holds everyone back), launch }] */
export function risePlan(deaths, now) {
  const order = [...deaths].sort((a, b) => a.since - b.since);
  let group = -Infinity, n = 0;
  return order.map(d => {
    if (d.since - group > 60) { group = d.since; n = 0; } else n++;
    const gap = n * RISE.stagger, wait = Math.round(d.since + d.restMs + RISE.hold + gap - now);
    return { id:d.id, wait, gap, launch:wait > -RISE.late };
  });
}

const ghosts = new LossMap();   // picture url -> Promise of the ghost canvas (a baked canvas: forgotten on a GPU loss, cut again when next wanted)
const HALO = 12;   // px of the ghost canvas given to its halo
const MAX_H = 320, PALE = 'rgba(190,228,255,.46)';

/** The soul of one enemy: its own standing picture, cut to the figure, washed with pale light and fading out towards the feet (the picture file is not touched).
 *  Resolves null when it cannot be built - the light and the motes still play. */
export function buildGhost(img) {
  const src = img?.currentSrc || img?.src;
  if (!src) return Promise.resolve(null);
  if (!ghosts.has(src)) ghosts.set(src, cut(img).catch(() => { ghosts.delete(src); return null; }));
  return ghosts.get(src);
}
async function cut(img) {
  const bmp = await createImageBitmap(img);   // decoded off the paint, not inside the first frame of the rise
  const k = Math.min(1, MAX_H / bmp.height), w = Math.max(1, Math.round(bmp.width * k)), h = Math.max(1, Math.round(bmp.height * k));
  const sheet = (cw, ch) => { const c = document.createElement('canvas'); c.width = cw; c.height = ch; return c; };
  const full = sheet(w, h), f = full.getContext('2d', { willReadFrequently:true });
  f.drawImage(bmp, 0, 0, w, h); bmp.close?.();
  const a = f.getImageData(0, 0, w, h).data;
  let l = w, t = h, r = -1, b = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (a[(y * w + x) * 4 + 3] > 24) { if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; b = y; }
  if (r < l) return null;
  const out = sheet(r - l + 1, b - t + 1), c = out.getContext('2d');
  c.drawImage(full, l, t, out.width, out.height, 0, 0, out.width, out.height);
  c.globalCompositeOperation = 'source-atop'; c.fillStyle = PALE; c.fillRect(0, 0, out.width, out.height);
  const fade = c.createLinearGradient(0, 0, 0, out.height);
  fade.addColorStop(0, '#000'); fade.addColorStop(.55, 'rgba(0,0,0,.9)'); fade.addColorStop(1, 'rgba(0,0,0,.05)');
  c.globalCompositeOperation = 'destination-in'; c.fillStyle = fade; c.fillRect(0, 0, out.width, out.height);
  // a soft deep-blue halo round the pale figure, baked once: without it the soul vanishes against a waterfall or mist
  const rim = sheet(out.width + HALO * 2, out.height + HALO * 2), m = rim.getContext('2d');
  m.shadowColor = 'rgba(24,78,176,.95)'; m.shadowBlur = HALO;
  m.drawImage(out, HALO, HALO); m.drawImage(out, HALO, HALO);
  rim.pad = HALO;   // the margin, so the drawing keeps the figure at its own size
  return rim;
}
