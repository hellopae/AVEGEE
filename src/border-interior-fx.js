// E4 (owner 3 Dec): life inside the buildings of the border roads - the three rest pavilions (1-2 waterfall, 2-3 autumn valley, 3-4 snow) and the three boss caves (1, 2, 3).
// These rooms are a still picture in a dialog (dungeon-view.css `.pavilion-interior-scene`, ui.js `.cave-interior-scene`). This module lays two small canvases over the picture, UNDER the characters:
//   glow = the lamps / torches / crystals breathe (CSS mix-blend-mode: screen, so it only ever adds light) · air = what moves in the openings of the building (leaves, snow, spray) or in the cave (embers, sparks).
// The picture file is never touched. Every position is a share (0..1) of the picture, read from the picture: lamps, flames and crystals at their painted places, particles only inside the openings (never over a pillar, a roof, a wall or a bench).
// Reduced motion and the weather switch: nothing is mounted at all (the picture stays exactly as drawn). The loop stops when the dialog closes.
import { weatherEnabled } from './map-ambient.js';
import { gpuLossEpoch } from './gpu-budget.js';   // T1c: the halo sprites are baked canvases - bake them again after a GPU loss
import { createSceneFluid, loadSceneFxLayout, sceneFxKey, sceneFxFile } from './scene-fluid-fx.js';   // FX2: the painted falls and pools in the view flow
import { getGraphicsMode } from './graphics-setting.js';
import { createPictureBlend } from './blend-compose.js';

const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
/** The three pavilion pictures share one frame: pillars at the sides, lanterns hanging in front of the side openings, a view over the low wall between the middle pillars. */
const PAVILION_WINDOWS = Object.freeze([rect(.35, .235, .645, .515), rect(.71, .2, .826, .515), rect(.826, .375, .9, .515)]);
const PAVILION_LIGHTS_WARM = Object.freeze([[.152, .275, .042], [.857, .275, .042], [.224, .318, .03], [.212, .225, .02]]);
/** Where the spray of the waterfalls rises (u, v, width) - the foot of each fall in the view. */
const SPRAY_12 = Object.freeze([[.605, .47, .07], [.78, .48, .13]]);
const SPRAY_23 = Object.freeze([[.63, .47, .08], [.77, .46, .12]]);
const SPRAY_34 = Object.freeze([[.64, .46, .07], [.77, .45, .12]]);

/** key = the last two parts of the picture path without the extension. */
export const INTERIOR_FX = Object.freeze({
  'zone1-2-v8/rest-pavilion-interior-three': Object.freeze({ kind:'pavilion', windows:PAVILION_WINDOWS, glow:PAVILION_LIGHTS_WARM.map(l => [...l, 'warm']), air:{ leaves:12, spray:SPRAY_12 } }),
  'zone2-3-v5/rest-interior': Object.freeze({ kind:'pavilion', windows:PAVILION_WINDOWS, glow:PAVILION_LIGHTS_WARM.map(l => [...l, 'warm']), air:{ leaves:14, spray:SPRAY_23 } }),
  'zone3-4-v3/rest-interior': Object.freeze({ kind:'pavilion', windows:PAVILION_WINDOWS, glow:[[.152, .275, .042, 'warm'], [.85, .275, .042, 'warm'], [.225, .318, .03, 'warm']], air:{ snow:56, spray:SPRAY_34 } }),
  // the caves (the whole picture is the room: particles may be anywhere on the open floor and in the dark above it, never on a pillar)
  'z1-events/bg-cave-th': Object.freeze({ kind:'cave', windows:[rect(.1, .2, .9, .9)], glow:[[.204, .27, .05, 'warm'], [.798, .27, .05, 'warm'], [.288, .235, .02, 'warm'], [.713, .285, .02, 'warm']], air:{ embers:[[.204, .26], [.798, .26]] } }),
  'z1-events/bg-cave-asia': Object.freeze({ kind:'cave', windows:[rect(.06, .2, .94, .9)], glow:[[.295, .26, .05, 'warm'], [.705, .26, .05, 'warm'], [.058, .76, .045, 'warm'], [.94, .76, .045, 'warm'], [.119, .35, .03, 'cool'], [.92, .37, .03, 'cool'], [.43, .41, .025, 'cool'], [.573, .45, .025, 'cool']], air:{ spray:[[.11, .52, .06]] } }),
  'z1-events/bg-cave-west': Object.freeze({ kind:'cave', windows:[rect(.1, .1, .9, .9)], glow:[[.085, .35, .05, 'warm'], [.365, .21, .05, 'warm'], [.632, .21, .05, 'warm'], [.917, .35, .05, 'warm']], air:{ sparkle:[[.13, .08], [.16, .04], [.35, .05], [.63, .04], [.81, .06], [.87, .05], [.94, .12]] } }),
});
export const interiorKey = src => String(src || '').split('?')[0].split('/').slice(-2).join('/').replace(/\.\w+$/, '');
/** The effect table of a picture, or null. */
export const interiorFxOf = src => INTERIOR_FX[interiorKey(src)] || null;

const noise = n => { const f = Math.sin(n * 127.1 + 311.7) * 43758.5453; return f - Math.floor(f); };
const mod = (n, d) => ((n % d) + d) % d;
const bboxOf = polys => { const pts = polys.flat(); return [Math.min(...pts.map(p => p[0])), Math.min(...pts.map(p => p[1])), Math.max(...pts.map(p => p[0])), Math.max(...pts.map(p => p[1]))]; };

/** One falling thing of a window (leaf or flake) at `timeMs`: pure, so a test can pin that it never leaves the opening's box. fall = box heights per second. */
export function dropAt(i, timeMs, box, { fall = .06, sway = .012, drift = .02 } = {}) {
  const [x0, y0, x1, y1] = box, t = timeMs / 1000, w = x1 - x0, h = y1 - y0;
  const speed = fall * (.6 + noise(i + 3) * .8), v = mod(noise(i + 11) + t * speed / Math.max(.05, h), 1);
  const x = x0 + mod(noise(i + 7) * w + t * drift * (.4 + noise(i + 5)) + Math.sin(t * (.7 + noise(i + 2)) + i * 1.7) * sway, w);
  return { x, y:y0 + v * h, phase:v, angle:t * (.5 + noise(i + 4)) + i, size:.6 + noise(i + 21) * .8 };
}
/** Breathing of one lamp, 0.55..1 (flames flicker, crystals / neon breathe slowly). Pure. */
export function glowLevel(kind, i, timeMs) {
  const t = timeMs / 1000, ph = noise(i + 5) * 6.28;
  return kind === 'warm' ? .78 + .12 * Math.sin(t * 5.1 + ph) + .07 * Math.sin(t * 11.3 + ph * 2.1) + .05 * Math.sin(t * 2.3 + ph * .7) : .7 + .3 * Math.sin(t * (.9 + noise(i + 9) * .9) + ph);
}

const LEAF_FILL = ['#c2452a', '#d8742c', '#c99a2e'];
const GLOW_RGB = { warm:[255, 178, 78], cool:[120, 232, 255] };
const sprite = (rgb, soft) => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, `rgba(${rgb},${soft ? .5 : .75})`); g.addColorStop(soft ? .5 : .3, `rgba(${rgb},${soft ? .22 : .3})`); g.addColorStop(1, `rgba(${rgb},0)`);
  c.fillStyle = g; c.fillRect(0, 0, 64, 64); return cv;
};
const prefersReduced = () => { try { return !!matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };

/** FX2: the drawn water frames over the view of a pavilion, straight above the picture and under the lamp glow and the people.
 *  Same player and masks as the rooms; each piece is one small canvas placed in percent, so a resized dialog keeps it on its water. */
function interiorWater(scene, bg, src) {
  const file = sceneFxFile(src), key = sceneFxKey(src);
  if (!file) return null;
  let player = null, layout = null, pending = false, dead = false, last = -Infinity;
  const layers = new Set();
  const clear = () => { for (const c of layers) c.remove(); layers.clear(); player?.destroy(); player = null; };
  return {
    update(now) {
      if (dead) return;
      if (!layout) {
        if (!pending) { pending = true; loadSceneFxLayout(file).then(v => { layout = v; pending = false; }); }
        return;
      }
      const spec = layout.scenes?.[key];
      if (!spec || bg.naturalWidth !== spec.size[0] || bg.naturalHeight !== spec.size[1]) return;
      const low = getGraphicsMode() === 'performance';
      if (now - last < (low ? 95 : 45)) return;
      const r = scene.getBoundingClientRect(); if (!(r.width > 8 && r.height > 8)) return;
      last = now;
      const box = { x:0, y:0, w:r.width, h:r.width * spec.size[1] / spec.size[0] };
      player ||= createSceneFluid(spec, layout, bg);
      const dprF = Math.min(2, globalThis.devicePixelRatio || 1, spec.size[0] / box.w) * (low ? .65 : 1);
      player.draw(null, now / 1000, box, { dprF, W:r.width, H:r.height, present:(piece, x, y, w, h) => {
        const cv = piece.out || piece.layer;
        if (layers.has(cv)) return;
        cv.setAttribute('aria-hidden', 'true'); cv.dataset.interiorFluid = piece.spec.id;
        cv.dataset.blendSource = piece.out ? 'normal' : piece.spec.blend;
        Object.assign(cv.style, { position:'absolute', pointerEvents:'none', mixBlendMode:piece.out ? 'normal' : piece.spec.blend, opacity:String(piece.out ? 1 : piece.spec.opacity),
          left:x / r.width * 100 + '%', top:y / r.height * 100 + '%', width:w / r.width * 100 + '%', height:h / r.height * 100 + '%' });
        bg.after(cv); layers.add(cv);
      } });
    },
    destroy() { dead = true; clear(); },
    get layers() { return layers.size; },
  };
}

const NOOP = Object.freeze({ destroy() {}, active:false });
/** Lay the effects over a building picture. `scene` = the positioned box that holds the picture; `bg` = the picture's <img>; `src` = its path. Returns { destroy, active }. */
export function mountInteriorFx(scene, bg, src, { reduced = prefersReduced, enabled = weatherEnabled, maxPixels = 230000, frameMs = 45 } = {}) {
  const spec = interiorFxOf(src);
  if (!spec || !scene || !bg || reduced() || !enabled() || typeof document?.createElement !== 'function') return NOOP;
  const mk = blend => { const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); cv.className = 'interior-fx'; Object.assign(cv.style, { position:'absolute', left:'0', top:'0', width:'100%', height:'100%', pointerEvents:'none', mixBlendMode:blend }); return cv; };
  const glowCv = mk('screen'), airCv = mk('normal');
  bg.after(glowCv);
  scene.append(airCv);   // E7 (owner 3 Dec): snow / leaves / spray fall over the standing figures, the glow stays behind them
  const glowC = glowCv.getContext('2d'), airC = airCv.getContext('2d');
  glowCv.setAttribute('data-blend-source', 'screen');
  // FPS54: the screen glow and the water are composed over a copy of the picture on the graphics card (a CSS blend mode made every frame of the page expensive)
  const blend = createPictureBlend(scene, bg, () => [...scene.querySelectorAll('[data-blend-source]')]);
  let halos, spray, bakedAt = -1;
  const bake = () => { bakedAt = gpuLossEpoch(); halos = { warm:sprite(GLOW_RGB.warm.join(','), false), cool:sprite(GLOW_RGB.cool.join(','), true) }; spray = sprite('255,255,255', true); };
  bake();
  const winBox = bboxOf(spec.windows), airSpec = spec.air || {};
  const water = spec.kind === 'pavilion' ? interiorWater(scene, bg, src) : null;
  let W = 0, H = 0, raf = 0, dead = false, last = -1e9, t0 = performance.now();
  const size = () => {
    const r = scene.getBoundingClientRect(); if (!(r.width > 8 && r.height > 8)) return false;
    const s = Math.min(1, Math.sqrt(maxPixels / (r.width * r.height))), w = Math.round(r.width * s), h = Math.round(r.height * s);
    if (w !== W || h !== H) { W = glowCv.width = airCv.width = w; H = glowCv.height = airCv.height = h; }
    return true;
  };
  const clipWindows = c => { c.beginPath(); for (const poly of spec.windows) poly.forEach(([u, v], k) => (k ? c.lineTo : c.moveTo).call(c, u * W, v * H)); c.clip(); };
  const draw = now => {
    if (dead) return;
    if (!scene.isConnected) { api.destroy(); return; }
    raf = requestAnimationFrame(draw);
    if (!document.hidden) water?.update(now);
    if (document.hidden || now - last < frameMs || !size()) return;
    if (bakedAt !== gpuLossEpoch()) bake();
    last = now; const t = now - t0;
    glowC.clearRect(0, 0, W, H);
    spec.glow.forEach(([u, v, r, kind], i) => {
      const rad = r * 2.4 * W, a = Math.min(1, .85 * glowLevel(kind, i, t));
      glowC.globalAlpha = a; glowC.drawImage(halos[kind] || halos.warm, u * W - rad, v * H - rad, rad * 2, rad * 2);
    });
    glowC.globalAlpha = 1;
    glowCv.revision = (glowCv.revision || 0) + 1;
    blend?.update();
    airC.clearRect(0, 0, W, H); airC.save(); clipWindows(airC);
    if (airSpec.leaves) for (let i = 0; i < airSpec.leaves; i++) {
      const L = dropAt(i, t, winBox, { fall:.05, sway:.014, drift:.03 }), s = (4.2 + L.size * 3.4) * (W / 900);
      airC.save(); airC.translate(L.x * W, L.y * H); airC.rotate(L.angle); airC.globalAlpha = .9 * Math.min(1, Math.sin(Math.PI * L.phase) * 3); airC.fillStyle = LEAF_FILL[i % 3];
      airC.beginPath(); airC.moveTo(-s, 0); airC.quadraticCurveTo(0, -s * .85, s, 0); airC.quadraticCurveTo(0, s * .85, -s, 0); airC.fill(); airC.restore();
    }
    if (airSpec.snow) for (let i = 0; i < airSpec.snow; i++) {
      const F = dropAt(i + 40, t, winBox, { fall:.09, sway:.01, drift:.015 });
      airC.globalAlpha = .85 * Math.min(1, Math.sin(Math.PI * F.phase) * 3); airC.fillStyle = '#ffffff'; airC.beginPath(); airC.arc(F.x * W, F.y * H, (1.5 + F.size * 1.4) * (W / 900), 0, 6.283); airC.fill();
    }
    if (airSpec.spray) for (const [u, v, w] of airSpec.spray) for (let k = 0; k < 5; k++) {
      const age = mod(t / 1000 * .13 + k / 5 + noise(u * 100 + k) * .2, 1), x = u + (noise(k + u * 50) - .5) * w, y = v - age * .13, rad = (.02 + age * .03) * W;
      airC.globalAlpha = .34 * Math.sin(Math.PI * age); airC.drawImage(spray, x * W - rad, y * H - rad, rad * 2, rad * 2);
    }
    airC.restore();
    airC.globalAlpha = 1;
    if (airSpec.embers) for (const [u, v] of airSpec.embers) for (let k = 0; k < 7; k++) {   // sparks climb out of a brazier: drawn unclipped (they leave the bowl into the cave air)
      const age = mod(t / 1000 * (.28 + noise(k + u * 9) * .2) + noise(k * 3 + u * 5), 1), x = u + (noise(k + 70) - .5) * .02 + Math.sin(age * 6 + k) * .006, y = v - age * .16;
      airC.globalAlpha = .9 * (1 - age) * Math.min(1, age * 8); airC.fillStyle = k % 2 ? '#ffd27a' : '#ff8a3c'; airC.beginPath(); airC.arc(x * W, y * H, (1 + noise(k + 40)) * (W / 900), 0, 6.283); airC.fill();
    }
    if (airSpec.sparkle) airSpec.sparkle.forEach(([u, v], k) => {   // glints on the icicles
      const tw = Math.max(0, Math.sin(t / 1000 * (1.1 + noise(k + 3)) + k * 2.1)) ** 6; if (tw < .05) return;
      const rad = (.012 + .01 * tw) * W; airC.globalAlpha = .9 * tw; airC.drawImage(halos.cool, u * W - rad, v * H - rad, rad * 2, rad * 2);
    });
    airC.globalAlpha = 1;
  };
  const api = {
    active:true, effects:Object.keys(airSpec), canvases:[glowCv, airCv],
    water,
    destroy() { dead = true; cancelAnimationFrame(raf); blend?.destroy(); glowCv.remove(); airCv.remove(); water?.destroy(); },
  };
  raf = requestAnimationFrame(draw);
  return api;
}
