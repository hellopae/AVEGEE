// FB3-T10 / O3 (owner 21 and 26 Nov): the weather of the outside map, inside the rooms.
//   Zone 1 cloud shadows on the floor + leaves blown along the terrace + lava glints in the view · Zone 2 light shafts and shade on the floor (+ slim leaves) · Zone 3 snow · Zone 4 rain.
// It is the SAME engine as the dialog scenes and the map (map-ambient.js `drawMapWeather` / `drawBiomeWeather` / `drawSceneLava`, scene-atmosphere.js budgets), drawn once per frame into small
// off-screen canvases and laid onto the room picture through the polygons of room-open-areas.js.
// Rooms with a building silhouette project the same shadow onto their foreground cutouts. Leaves blow in the same gusts as the front trees.
// Budget: the off-screen canvases are at most ROOM_FX.maxPixels, redrawn at ROOM_FX.frameMs (the blits in between are cheap), the particle caps are the scenes' own (scene-atmosphere.js sceneWeatherCap)
// limited again per room; reduced motion and the weather switch turn it all off; a lost GPU context rebuilds the canvases (gpuLossEpoch). The room's frame loop stops when the room closes, and so does this.
import { drawMapWeather, drawBiomeWeather, drawSceneLava, weatherEnabled, stormStrike, MAP_FX } from './map-ambient.js';
import { SCENE_FX, createSceneFluid, loadSceneFxLayout, sceneFxKey, sceneFxPilot } from './scene-fluid-fx.js';
import { getGraphicsMode } from './graphics-setting.js';
import { drawAsiaSunRays } from './sun-shafts.js';
import { sceneWeatherCap, atmosphereBudget } from './scene-atmosphere.js';
import { roomWindAt } from './room-tree-wind.js';
import { gpuLossEpoch, LossMap } from './gpu-budget.js';
import { openAreasOf, roomPictureStem } from './room-open-areas.js';
import { findLights, lightLevel, lightSprite } from './room-lights.js';

export const ROOM_FX = Object.freeze({
  maxPixels:110000,            // each off-screen layer
  frameMs:55,                  // shortest weather update interval; the room still draws every frame
  shadowFrameMs:130,
  lavaFrameMs:190,
  fogFrameMs:140,              // E7: the low floor fog of zone 3 slides at ~7 Hz updates (140 ms keeps the software-raster worst case under 0.3 ms per 60 Hz frame) (it is one baked picture drawn twice; the room blits it every frame)
  fog:Object.freeze({ alpha:.34, speed:Object.freeze([.011, -.007]) }),   // peak opacity of the baked banks; drift in picture widths per second (two banks, opposite ways)
  glowFrameMs:70,              // E4: the lamps / torches / neon of the picture breathe at ~14 Hz updates (they are soft, it reads smooth)
  glow:Object.freeze({ warm:.62, cool:.58, violet:.58 }),   // peak opacity of one halo (room-lights.js sprites are already soft)
  glowMin:.018,                // smallest halo radius (a share of the picture width)
  maxParticles:Object.freeze({ west:200, cyberhell:220 }),
  leaves:Object.freeze({ count:14, fall:Object.freeze([14, 26]), size:Object.freeze([3, 5.5]) }),   // Zone 1 leaves (per room, before the area share)
  // Station clouds use the town renderer in all four zones.
  // E4: every zone's rooms also light their own lamps (room-lights.js reads them from the picture): warm torches and lanterns in 1-2, cold-blue lanterns too in 3, neon orbs and lamps in 4.
  effects:Object.freeze({ th:Object.freeze(['cloud', 'leaves', 'lava', 'lights']), asia:Object.freeze(['cloud', 'lights']), west:Object.freeze(['cloud', 'snow', 'fog', 'lights']), cyberhell:Object.freeze(['cloud', 'rain', 'lights']) }),
});
// E7 (owner 3 Dec): thin fog lying on the floor of the zone 3 rooms. ONE baked picture of soft banks (tiles sideways), slid across the floor mask - no particles, nothing per frame but two drawImage calls every fogFrameMs.
const fogTextures = new LossMap();   // T1c: baked again after a GPU loss
export function fogTexture() {
  if (fogTextures.has('t')) return fogTextures.get('t');
  let cv = null;
  try {
    cv = document.createElement('canvas'); cv.width = 512; cv.height = 128;
    const c = cv.getContext('2d'), n = k => { const f = Math.sin(k * 127.1 + 311.7) * 43758.5453; return f - Math.floor(f); };
    for (let i = 0; i < 15; i++) {
      const x = n(i + 1) * 512, y = 26 + n(i + 40) * 76, rx = 70 + n(i + 80) * 90, ry = 13 + n(i + 120) * 17, a = .45 + n(i + 160) * .45;
      for (const dx of [-512, 0, 512]) {   // the bank that leaves on the right comes back on the left: the picture tiles
        c.save(); c.translate(x + dx, y); c.scale(1, ry / rx);
        const g = c.createRadialGradient(0, 0, 0, 0, 0, rx);
        g.addColorStop(0, `rgba(214,230,244,${a})`); g.addColorStop(.55, `rgba(214,230,244,${a * .42})`); g.addColorStop(1, 'rgba(214,230,244,0)');
        c.fillStyle = g; c.fillRect(-rx, -rx, rx * 2, rx * 2); c.restore();
      }
    }
  } catch { cv = null; }
  fogTextures.set('t', cv); return cv;
}
/** Where the two banks are at `timeMs` (0..1 of the picture width, wrapped) - pure, for the test. */
export const fogOffsets = timeMs => ROOM_FX.fog.speed.map((v, i) => { const o = (timeMs / 1000 * v + i * .37) % 1; return o < 0 ? o + 1 : o; });
const noise = n => { const f = Math.sin(n * 127.1 + 311.7) * 43758.5453; return f - Math.floor(f); };
const mod = (n, d) => ((n % d) + d) % d;

/** Which effects a zone's rooms have. */
export const roomEffectsOf = zone => ROOM_FX.effects[zone] || [];

/** One leaf of Zone 1: where it is at `timeMs` inside a box (0..1 of the picture), pure so a test can pin the wind. The gust that pushes it is the front trees' own (roomWindAt). */
export function roomLeafAt(i, timeMs, box) {
  const [x0, y0, x1, y1] = box, t = timeMs / 1000, F = ROOM_FX.leaves;
  const span = y1 - y0, fall = F.fall[0] + noise(i + 3) * (F.fall[1] - F.fall[0]);
  const v = mod(noise(i + 11) * span + t * fall * .004, span);                           // falls slowly through the box and starts again at the top
  const base = x0 + noise(i + 7) * (x1 - x0);
  const wind = roomWindAt(timeMs, base);
  const push = wind.strength * (.05 + .02 * wind.wave);                                      // the gust carries it along the room's wind direction (positive = right)
  const x = base + Math.sin(t * .9 + i * 1.7) * .006 + push;
  return { x:Math.min(x1, Math.max(x0, x)), y:y0 + v, angle:t * .7 + i, size:F.size[0] + noise(i + 21) * (F.size[1] - F.size[0]), shade:i % 3 };
}
const LEAF_FILL = ['#c2452a', '#d8742c', '#b8532f'];   // the maple palette of the trees in the room (particles; the pictures are never touched)

const NOOP = Object.freeze({ draw() {}, drawTop() {}, drawShadow() {}, update() {}, surface:() => null, topSurface:() => null, active:false, effects:[], destroy() {} });

/** `edge` = the polygon this layer may show in (0..1 of the box); its soft-edged mask is baked once so the weather fades out at the border instead of being cut by a straight line. */
const layerFor = (w, h, edge, blurPx = 7, fillRule = 'nonzero') => {
  const s = Math.min(1, Math.sqrt(ROOM_FX.maxPixels / Math.max(1, w * h)));
  const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(w * s)); cv.height = Math.max(1, Math.round(h * s));
  if (!edge) return { cv, ctx:cv.getContext('2d'), scale:s, mask:null };
  const mask = document.createElement('canvas'); mask.width = cv.width; mask.height = cv.height;
  const m = mask.getContext('2d');
  m.fillStyle = '#fff'; m.beginPath();
  for (const poly of edge) { poly.forEach(([u, v], i) => (i ? m.lineTo : m.moveTo).call(m, u * mask.width, v * mask.height)); m.closePath(); }
  m.fill(fillRule);
  // Feather inward so the shadow reaches zero at the silhouette boundary.
  m.globalCompositeOperation = 'destination-out';
  const feather = Math.max(1, blurPx * s);
  if (typeof m.filter === 'string') m.filter = `blur(${(feather / 3).toFixed(1)}px)`;
  m.lineWidth = feather * 2;
  m.lineJoin = 'round';
  m.stroke();
  return { cv, ctx:cv.getContext('2d'), scale:s, mask };
};
/** Keep only what is inside the soft mask. */
const maskLayer = L => { const c = L.ctx; c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'destination-in'; c.drawImage(L.mask, 0, 0); c.globalCompositeOperation = 'source-over'; };

/** The room's weather. `room.crop` / `mirror` as the room draws its picture; returns { draw(ctx, box, t, { bg }), active, effects, destroy }. */
export function makeRoomFx({ zone, bgSrc, room = {}, mirror = false, reduced = () => false, enabled = () => weatherEnabled() }) {
  const areas = openAreasOf(bgSrc);
  const station = !!areas?.station;
  const fullSun = station && zone === 'asia';
  // Keep the tea houses and canteens on their original weather layers.
  const zoneEffects = roomEffectsOf(zone);
  const effects = !station && (zone === 'west' || zone === 'cyberhell')
    ? zoneEffects.filter(e => e !== 'cloud') : zoneEffects;
  if (!areas || !effects.length || typeof globalThis.document?.createElement !== 'function') return NOOP;
  const fluid = sceneFxPilot() && !room.crop && !mirror ? roomFluid(bgSrc) : null;
  const crop = room.crop || [0, 0, 1, 1];
  // full-picture u,v -> 0..1 of the drawn box (cropped / mirrored)
  const toBox = ([u, v]) => [((mirror ? 1 - u : u) - (mirror ? 1 - crop[0] - crop[2] : crop[0])) / crop[2], (v - crop[1]) / crop[3]];
  const polyBox = poly => poly.map(toBox);
  const floor = areas.floor ? [polyBox(areas.floor)] : [];
  const cloud = areas.cloud?.map(polyBox);
  const cloudAreas = cloud || floor;
  const airAreas = [...floor, ...areas.outside.map(polyBox)];
  const lavaAreas = (areas.lava || areas.outside).map(polyBox);
  const hasAir = effects.some(e => ['leaves', 'snow', 'rain'].includes(e));
  const points = [
    ...(effects.includes('cloud') ? cloudAreas : []),
    ...(effects.includes('fog') ? floor : []),
    ...(hasAir ? airAreas : []),
    ...(effects.includes('lava') ? lavaAreas : []),
  ].flat();
  if (!points.length) return NOOP;
  const clamp = n => Math.max(0, Math.min(1, n));
  const bounds = [0, 1].map(axis => {
    const values = points.map(point => point[axis]);
    return [clamp(Math.min(...values)), clamp(Math.max(...values))];
  });
  const hasLights = effects.includes('lights');
  const topAir = effects.includes('snow') || effects.includes('rain');
  const hasFog = effects.includes('fog') && floor.length > 0;
  const [[left, right], [top, bottom]] = hasLights ? [[0, 1], [0, 1]] : bounds;   // a lamp can hang anywhere in the picture: the layer then covers the whole box
  if (right <= left || bottom <= top) return NOOP;

  const leafBoxes = areas.leaves.map(([a, b, c, d]) => { const p = toBox([a, b]), q = toBox([c, d]); return [Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[0], q[0]), Math.max(p[1], q[1])]; });
  let sky = null, air = null, lava = null, glow = null, fog = null, composed = null, composeCtx = null, epoch = -1, sizeKey = '', drawnAt = -1e9, clock = 0, last = null;
  let unmaskedSky = null, movingShadow = null, quietUntil = 0;
  const cutoutShadows = new Map();
  let nextShadows = 0, nextLava = 0, nextGlow = 0, nextFog = 0, visible = false, still = false, stillDone = false, lamps = null, lampsFor = null;
  const shadowCanvas = () => {
    const cv = document.createElement('canvas');
    cv.width = sky.cv.width;
    cv.height = sky.cv.height;
    return cv;
  };
  const rebuild = box => {
    const key = `${Math.round(box.w)}x${Math.round(box.h)}`;
    if (epoch === gpuLossEpoch() && key === sizeKey && composed) return;
    epoch = gpuLossEpoch(); sizeKey = key; drawnAt = -1e9;
    nextShadows = nextLava = nextGlow = nextFog = clock; stillDone = false;
    sky = effects.includes('cloud') && cloudAreas.length
      ? layerFor(box.w, box.h, cloudAreas, cloud ? 5 : 34, cloud ? 'evenodd' : 'nonzero') : null;
    unmaskedSky = sky && cloud ? shadowCanvas() : null;
    movingShadow = null;
    cutoutShadows.clear();
    air = hasAir ? layerFor(box.w, box.h, station && topAir ? null : airAreas, 14) : null;
    lava = !fluid && effects.includes('lava') ? layerFor(box.w, box.h, lavaAreas, 8) : null;
    glow = hasLights && !room.suppressLampGlow ? layerFor(box.w, box.h, null) : null;
    fog = hasFog ? layerFor(box.w, box.h, floor, 26) : null;
    // E7 (owner 3 Dec): the snow / rain is its own surface, laid OVER the people and the front trees by the room; everything else stays behind them
    const layers = [sky, topAir ? null : air, lava, fog, glow].filter(Boolean);
    composed = layers[0]?.cv || null;
    composeCtx = null;
    if (layers.length > 1) {
      // Compose at the layer resolution and upscale only once when drawing to the room.
      const target = document.createElement('canvas');
      target.width = composed.width;
      target.height = composed.height;
      composed = target;
      composeCtx = target.getContext('2d');
    }
  };
  /** Reapply the current shadow only on a cutout's opaque pixels, in the cutout's draw pass.
   *  Static cutouts use the building mask. Moving sprites use their own silhouette. */
  const drawShadow = (ctx, box, drawCutout, staticCutout) => {
    if (!visible || !unmaskedSky) return;
    const cached = staticCutout && cutoutShadows.get(staticCutout);
    const cv = cached?.cv || (staticCutout ? shadowCanvas() : (movingShadow ||= shadowCanvas()));
    if (cached?.at !== nextShadows) {
      const c = cv.getContext('2d');
      c.clearRect(0, 0, cv.width, cv.height);
      c.save();
      c.scale(cv.width / box.w, cv.height / box.h);
      c.translate(-box.ox, -box.oy);
      drawCutout(c);
      c.restore();
      c.globalCompositeOperation = 'source-in';
      c.drawImage(staticCutout ? sky.cv : unmaskedSky, 0, 0);
      c.globalCompositeOperation = 'source-over';
      if (staticCutout) cutoutShadows.set(staticCutout, { cv, at:nextShadows });
    }
    blit(ctx, cv, box);
  };
  /** the fog layer at `timeMs`: the baked banks slid across the floor mask - two strips at different heights, drifting opposite ways, then the soft floor edge */
  const paintFog = timeMs => {
    const tex = fogTexture(); if (!fog || !tex) return;
    const { ctx: c, cv } = fog; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height);
    const offs = fogOffsets(timeMs), stripH = cv.height * .5, W = cv.width;
    c.globalAlpha = ROOM_FX.fog.alpha * (room.fogScale ?? 1);
    [[.56, offs[0], 1], [.8, offs[1], 1.25]].forEach(([yy, o, k]) => {   // the lower bank is a little bigger / nearer
      const w = W * k, x = -o * w;
      c.drawImage(tex, x, cv.height * yy - stripH * k * .5, w, stripH * k); c.drawImage(tex, x + w, cv.height * yy - stripH * k * .5, w, stripH * k);
      if (x + 2 * w < W) c.drawImage(tex, x + 2 * w, cv.height * yy - stripH * k * .5, w, stripH * k);
    });
    c.globalAlpha = 1;
    maskLayer(fog);
  };
  const paintLayers = (box, t, bg) => {
    const dt = last === null ? 0 : Math.max(0, Math.min(100, t - last)); last = t; clock += dt;   // a long stall does not make the weather jump
    const repaintSky = sky && clock >= nextShadows;
    const repaintLava = lava && bg && clock >= nextLava;
    const repaintGlow = glow && bg?.naturalWidth && clock >= nextGlow;
    const repaintFog = fog && clock >= nextFog;
    if (!repaintSky && !air && !repaintLava && !repaintGlow && !repaintFog) return;
    if (repaintFog) { nextFog = clock + ROOM_FX.fogFrameMs; paintFog(clock); }
    if (repaintSky) {
      nextShadows = clock + ROOM_FX.shadowFrameMs;
      const { ctx: c, cv } = sky; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height);
      drawMapWeather(c, { zone, time:clock, W:cv.width, H:cv.height, reduced:false, paused:false, enabled:true, clouds:true, sceneClouds:true, sunRays:!fullSun, townShadows:zone !== 'th', viewport:{ width:cv.width, height:cv.height, dpr:1 } });
      if (unmaskedSky) {
        const raw = unmaskedSky.getContext('2d');
        raw.clearRect(0, 0, cv.width, cv.height);
        raw.drawImage(cv, 0, 0);
      }
      maskLayer(sky);
    }
    if (air) {
      const { ctx: c, cv, scale } = air; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height);
      if (topAir) {
        const cap = Math.min(ROOM_FX.maxParticles[zone] || 160, sceneWeatherCap(zone, cv.width, cv.height, 1) ?? atmosphereBudget(cv.width, cv.height, 1));
        drawBiomeWeather(c, zone, clock, cv.width, cv.height, false, [0, 0, 1, 1], cap, { quiet:!station || clock < quietUntil, layer:'top' });
      }
      if (effects.includes('leaves')) {
        c.save();
        leafBoxes.forEach((lb, b) => {
          const share = Math.max(2, Math.round(ROOM_FX.leaves.count * ((lb[2] - lb[0]) * (lb[3] - lb[1])) / 0.35));
          for (let i = 0; i < Math.min(share, 8); i++) {
            const L = roomLeafAt(b * 31 + i, clock, lb), x = L.x * cv.width, y = L.y * cv.height, s = L.size * scale * (cv.width / 520 > 1 ? 1.3 : 1);
            c.save(); c.translate(x, y); c.rotate(L.angle); c.globalAlpha = .62; c.fillStyle = LEAF_FILL[L.shade];
            c.beginPath(); c.moveTo(-s, 0); c.quadraticCurveTo(0, -s * .7, s, 0); c.quadraticCurveTo(0, s * .5, -s, 0); c.fill(); c.restore();
          }
        });
        c.restore();
      }
      if (air.mask) maskLayer(air);
    }
    if (repaintLava) {
      nextLava = clock + ROOM_FX.lavaFrameMs;
      const { ctx: c, cv } = lava; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height);
      // the lava mask belongs to the FULL picture: lay the picture's frame over the layer the way the room does (crop, mirror) and let the scene's own lava painter work in it
      const fw = cv.width / crop[2], fh = cv.height / crop[3];
      c.save(); if (mirror) { c.translate(cv.width, 0); c.scale(-1, 1); }
      c.translate(-crop[0] * fw, -crop[1] * fh);
      drawSceneLava(c, bg, zone, clock, fw, fh, false, { asyncRoom:true });
      c.restore();
      maskLayer(lava);
    }
    if (repaintGlow) {
      nextGlow = clock + ROOM_FX.glowFrameMs;
      const { ctx: c, cv } = glow; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height);
      if (lampsFor !== bg) {   // read the picture once (room-lights.js caches per picture), then put every light into the drawn box (crop, mirror)
        lampsFor = bg;
        const lights = fluid ? fluid.lights : findLights(bg, zone, roomPictureStem(bgSrc));
        lamps = lights.map((L, i) => { const [x, y] = toBox([L.u, L.v]); return { ...L, i, x, y, rad:Math.max(ROOM_FX.glowMin, L.r * 2.4) / crop[2] }; });
      }
      for (const L of lamps) {
        if (L.x < -.02 || L.x > 1.02 || L.y < -.02 || L.y > 1.02) continue;                  // outside the cropped view of this room
        const img = lightSprite(L.kind); if (!img) continue;
        const rad = L.rad * cv.width, level = lightLevel(L.kind, L.i, clock);
        c.globalAlpha = Math.min(1, ROOM_FX.glow[L.kind] * level);
        c.drawImage(img, L.x * cv.width - rad, L.y * cv.height - rad, rad * 2, rad * 2);
      }
      c.globalAlpha = 1;
    }
    // Rain and snow have a separate top canvas. Their updates need no backdrop blit.
    if (composeCtx && (repaintSky || repaintLava || repaintFog || repaintGlow || !topAir)) {
      composeCtx.clearRect(0, 0, composed.width, composed.height);
      for (const layer of [sky, topAir ? null : air, lava, fog, glow]) if (layer) composeCtx.drawImage(layer.cv, 0, 0);
      // Keep shafts out of both the silhouette and the shadow copied to cutouts.
      if (fullSun) drawAsiaSunRays(composeCtx, { x:0, y:0, w:composed.width, h:composed.height }, clock);
    }
  };
  const update = (box, t, { bg, backdrop, paused = false, gamePaused = false } = {}) => {
    // E7 still fog remains in sheltered rooms. Stations switch off completely.
    const calm = !station && reduced() && hasFog && enabled() && box && box.w > 8 && box.h > 8;
    if (calm) {
      still = true; visible = true; last = null; rebuild(box);
      if (!stillDone) { stillDone = true; paintFog(0); if (composeCtx) { composeCtx.clearRect(0, 0, composed.width, composed.height); composeCtx.drawImage(fog.cv, 0, 0); } }
      return;
    }
    still = false;
    if (reduced() || !enabled() || paused || (station && gamePaused) || !box || !(box.w > 8 && box.h > 8)) {
      fluid?.clear();
      // Drop both DOM surfaces even between weather ticks. Don't reuse a cached flash.
      if (visible && station && zone === 'cyberhell') {
        const strike = stormStrike(clock);
        if (strike) quietUntil = strike.start + MAP_FX.storm.boltMs;
      }
      visible = false; last = null; drawnAt = -1e9;
      return;
    }
    visible = true;
    if (fluid && backdrop) fluid.update(backdrop,bg,box,t);
    rebuild(box);
    if (t - drawnAt >= ROOM_FX.frameMs) { drawnAt = t; paintLayers(box, t, bg); }
    else if (last === null) last = t;
  };
  const blit = (ctx, cv, box) => {
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    const w = right - left, h = bottom - top;
    ctx.drawImage(cv, left * cv.width, top * cv.height, w * cv.width, h * cv.height,
      box.ox + left * box.w, box.oy + top * box.h, w * box.w, h * box.h);
    ctx.restore();
  };
  const paint = (ctx, box) => { if (visible && composed) blit(ctx, composed, box); };
  const paintTop = (ctx, box) => { if (visible && !still && topAir && air) blit(ctx, air.cv, box); };
  return {
    active:true, effects, fluid,
    layers: () => ({ sky, air, lava, glow, fog }),   // (tests, evidence)
    lamps: () => lamps,                          // the lights found in the picture, in 0..1 of the drawn box (tests, evidence)
    destroy() {
      fluid?.destroy();
      visible = false;
      sky = air = lava = glow = fog = composed = composeCtx = lamps = lampsFor = unmaskedSky = movingShadow = null;
      cutoutShadows.clear();
    },
    update, surface:() => visible ? composed : null,
    topSurface:() => visible && !still && topAir && air ? air.cv : null,   // E7: the snow / rain layer, to be laid over the people (same crop box as surface())
    draw(ctx, box, t, options) {
      update(box, t, options);
      paint(ctx, box);
    },
    drawTop(ctx, box) { paintTop(ctx, box); },                    // E7: for a room without a DOM backdrop - call after the people / front layers are drawn
    drawShadow,
  };
}

// FX1. These rooms use the complete unmirrored painting. Intersect each
// piece with the visible part of a cover box before loading or baking it.
function visiblePieces(scene, box, W, H) {
  const s = box.w / scene.size[0], pieces = [];
  for (const p of scene.pieces) {
    const [x,y,w,h] = p.rect;
    const left = Math.max(x,-box.x/s), top = Math.max(y,-box.y/s);
    const width = Math.min(x+w,(W-box.x)/s)-left, height = Math.min(y+h,(H-box.y)/s)-top;
    if (width <= 0 || height <= 0) continue;
    pieces.push({...p, rect:[left,top,width,height], crop:[(left-x)/w,(top-y)/h,width/w,height/h]});
  }
  return {...scene,pieces};
}

/** Present the scene player's clipped rectangles immediately after the static
 * backdrop. The room clock, weather, light maps and actor depth queue stay in charge. */
function roomFluid(bgSrc) {
  const key = sceneFxKey(bgSrc);
  // Same warm halos as findLights(bg, zone, stem), sampled once offline
  // at LIGHT_SCAN.width. Avoid its initial canvas read in the pilot rooms.
  const warm = {
    'img/tea-asia-recovery.webp': [
      [0.7844,0.3093,0.0104],[0.9052,0.3519,0.0125],[0.4073,0.15,0.0104],[0.6542,0.9204,0.0104],
      [0.3396,0.9204,0.0104],[0.3479,0.9204,0.0104],[0.5469,0.2759,0.0063],[0.0365,0.8074,0.0063],
      [0.5563,0.2759,0.0063],[0.0396,0.1574,0.0063],
    ],
    'img/rooms-wide/th-krata-v2.webp': [
      [0.6375,0.3535,0.0208],[0.2375,0.7734,0.0083],[0.1615,0.6953,0.0125],[0.3583,0.3535,0.0125],
      [0.0115,0.3926,0.0063],[0.3688,0.8574,0.0083],[0.5667,0.2207,0.0063],[0.7208,0.2207,0.0063],
      [0.1146,0.3457,0.0063],[0.2792,0.2207,0.0063],[0.4354,0.2207,0.0063],[0.05,0.3789,0.0083],
    ],
    'img/rooms-wide/th-krata.webp': [
      [0.6354,0.3535,0.0167],[0.3667,0.3535,0.0125],[0.7615,0.7695,0.0125],[0.2365,0.7715,0.0104],
      [0.3688,0.8555,0.0083],[0.2792,0.2207,0.0063],[0.1146,0.3438,0.0083],[0.5052,0.3555,0.0063],
      [0.0531,0.377,0.0063],[0.0115,0.3926,0.0063],
    ],
  }[key];
  if (!warm) return null;
  let player, layout, box, W, H, backdrop, pending = false, dead = false, last = -Infinity;
  let epoch, mode;
  const layers = new Set();
  function clear() {
    for (const c of layers) c.remove();
    layers.clear();
    player?.destroy();
    player = null;
  }
  function present({spec,layer}, x, y, w, h) {
    if (layers.has(layer)) return;
    layer.setAttribute('aria-hidden','true');
    layer.dataset.roomFluid = spec.id;
    Object.assign(layer.style, {position:'absolute', pointerEvents:'none', zIndex:'0', background:'transparent',
      borderRadius:'0', mixBlendMode:spec.blend, opacity:String(spec.opacity),
      left:x/W*100+'%', top:y/H*100+'%', width:w/W*100+'%', height:h/H*100+'%'});
    backdrop.after(layer);
    layers.add(layer);
  }
  function update(surface, bg, rect, t) {
    if (dead || document.hidden || !bg) return;
    if (!layout) {
      if (!pending) {
        pending = true;
        loadSceneFxLayout(SCENE_FX.pilot).then(value => { if (!dead) layout = value; });
      }
      return;
    }
    const scene = layout.scenes?.[key];
    if (!scene || bg.naturalWidth !== scene.size[0] || bg.naturalHeight !== scene.size[1]) {
      if (player) clear();
      return;
    }
    const quality = getGraphicsMode();
    if (player && (W !== surface.width || H !== surface.height || mode !== quality || epoch !== gpuLossEpoch())) clear();
    if (t-last < (quality === 'performance' ? ROOM_FX.frameMs : 1000/30)) return;
    last = t;
    if (!player) {
      backdrop = surface; W = surface.width; H = surface.height;
      epoch = gpuLossEpoch(); mode = quality;
      box = {x:rect.ox, y:rect.oy, w:rect.w, h:rect.h};
      player = createSceneFluid(visiblePieces(scene,box,W,H),layout,bg);
    }
    const dprF = Math.min(1,scene.size[0]/box.w) * (mode === 'performance' ? .65 : 1);
    player.draw(null,t/1000,box,{dprF,W,H,present});
  }
  return {
    update, clear,
    lights:warm.map(([u,v,r])=>({u,v,r,kind:'warm'})),
    // after() inserts each new layer closest to the backdrop. The first
    // mounted one remains the last sibling before the weather and light maps.
    get tail(){return layers.values().next().value;},
    destroy(){dead=true; clear(); backdrop=layout=null;},
  };
}
