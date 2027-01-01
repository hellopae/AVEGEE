import {drawBellChime,drawBellReach} from './yama-bell.js';
import {forgePose,drawForge,forgeSide} from './yama-forge.js';
import {awaitingWorkerHandoff} from './worker-meal-motion.js';
import {isTalkBoxOpen} from './talk-box.js';   // TK3b: no speech bubbles over the crew while the talk box is open
import {mapChat, teamFace} from './talk.js';   // TF1 (O2): the chat on the map - who looks at whom
import {drawSnowGround,TH_ATMOS_LAMPS,TH_LAMP_ART} from './scene-atmosphere.js';
import {registerGpuCache,LossWeakMap,registerGpuLossReset} from './gpu-budget.js';
import {updateSnowTracks,drawSnowTracks} from './snow-footprints.js';
import {cookProgress,canteenCookPose,MEAL_SEQ} from './canteen.js';
import {mapBodyDrawn} from './crew-presence.js';
import { questMarkers, merchantRunMotion, merchantAvailable } from './side-quests.js';
import {mapActorHeight,mapWorkerHeight,characterScale} from './character-scale.js';
import {drawCyberhellTerrain} from './cyberhell-terrain.js';
import {drawMapTravel} from './map-travel.js';
import {bossJusticeCase,bossJusticeActors} from './boss-justice.js';
import {zoneWorkers,drawWorker,workerCarryReady,drawDamCarry,damCarryReady,damSuperviseKey} from './workers.js';
import {foremanPhase} from './foreman.js';
import {bossGuideDismissed,bossPierRetired,bossGuideWaiting} from './boss-guides.js';
import { drawAnimatedSprite } from './combat-sprites.js?v=night-v1';
import { isPret, mapMobVisual } from './enemy-art.js';
import { drawContactShadow, drawLocalLight } from './scene-style.js';
import {townFor} from './route-blockout/town-floor.js';
import {townView} from './route-blockout/town-view.js';
import {townLighting,townLightEnabled} from './route-blockout/town-light.js';
import {housePlan,stationPlan,siteBox} from './route-blockout/town-bases.js';
import { activeTownZone } from './zone-skin.js';
import { TOWN_DAIS, TOWN_PROP_SITES } from './town-layout.js?v=k1d';
import { DAIS_GEOMETRY, daisWorldPoint, daisFloorAt } from './town-dais-geometry.js';
import { drawTownTerrain, townTerrainImage } from './town-terrain.js?v=k1d';
import { drawTownFlow } from './town-flow.js?v=n4';
import { drawTownFluidFx, townFluidFxClock } from './town-fluid-fx.js?v=v5fx';
import { boatLane, boatPatrolTarget, stepBoat, boatWake } from './ferry-geometry.js';   // E2: the closed-court boat drifts to and fro, with a wake
import { HARBOUR_BELLS, BELL_SCALE, BELL_CONTACT_MS } from './boatman.js';
import { mapFrameDpr } from './graphics-setting.js';
import { mapDprCap } from './graphics-setting.js';   // GFX-1110
import { addGroundSpriteLayers } from './town-ground-sprites.js';
import { addBridgeRailFrontLayers, setRailHero } from './town-bridge-rail-front.js';
import { drawConstruction as drawSheet } from './construction-sheets.js';
import { drawTownNightEffects, drawTownClouds } from './town-night-effects.js?v=night-v1';
import { drawCodexClouds, drawCodexPuffs, cloudsMode } from './town-clouds-codex.js';   // CLOUDS-MIX: Codex's drawn clouds + the cloud shader (?clouds=shader = the original, ?clouds=codex = laid over it)
import { drawTownGround, townSites, isTownZone, drawTownBackdrop, drawTownFloor, drawTownForeground, drawTownHouse, townHouseDepth, townHouseSites, townHouseKey } from './town-map.js?v=l1';
import { drawTownDistantScenery, drawTownSceneryShadows, addTownSceneryLayers, drawTownHouseLights, townPropArt } from './town-scenery.js?v=l1';
import { updateTownShade, drawTownShadows, drawContactAO, drawActorShadow, withTownShade, visibleBase } from './town-shade.js?v=l1';
import { westRescuePending, westRescueActors, westSpiritsFrozen } from './west-events.js';
import { actorStanding } from './actor-recovery.js';
import { devaMapActors, prisonEventBurning } from './deva-map.js';
import { finalEventActors, finalRestSpot } from './final-event.js';
import { drawMapAmbientGround, drawMapAmbientSky, drawMapAmbientOver, drawMapWeather, weatherEnabled, weatherViewport, viewMetrics } from './map-ambient.js?v=mapfx-k1d';
import { addZ3FogLayers } from './zone3-fog.js';
import { drawZoneClouds, zone234ShadowsOff } from './zone-clouds.js';
import { addZ4PoleLayers } from './z4-poles.js?v=z4-poles';
// Zone 1 uses tiled terrain and independent depth-sorted props; other realms retain paintings.
// ระบบพิกัดเดียวกับที่เป้วาดฉากมา (SCENE.w x SCENE.h) — โค้ดย่อให้พอดี canvas ตอนวาด

import { SCENE, STATIONS, SPOTS, QUEUE_LINE, ITEMS, MOB, GUARD, BUILD_TIME, REPAIR_TIME, FRONTIER, MERCHANT, ZONE_EVENTS, ZONE_ENTRY } from './data.js';
import { img, zoneImg, drawFallbackGround, drawStandee, drawHeroWalk, drawCrewWalk, drawActorWalk, mobStandFace, drawBuilding, drawSoul, drawBoat,
         drawVignette, drawScreenVignette, drawStationShadow, footOf, rr, topOf, depthOf, bodyBoxOf, soulKey, stationBox } from './art.js';
import { buildWalk,canWalk,walkVersion } from './walk.js?v=k1d';
import { walkDirection } from './walk-direction.js';
import { escortCrewPosition, soulWalkPosition, pathWalkPose } from './escort.js';
import { t as tr } from './i18n.js';
import { cityFireOn, gateControlled, drawCityFire, drawControlledMark } from './city-fire.js';   // FB3-L4 / L5
import { fireLevel, drawBuildingFire, drawFireGroundGlow } from './building-fire.js';   // FB7 GU2
import { drawWatsonScan, stopWatsonScan } from './watson-scan.js?v=scan-v1';
import { waitingEvents } from './npc-stand.js';
import { drawFigure } from './talk-stage-view.js';
import { figureFor } from './talk-stage.js';
import { townStage, drawStagePeople, drawDeparture } from './talk-stage-town.js';   // FB9-T4: the people of a talk scene stand on the dais
import { tx, txName, txf } from './story-en.js';

export const UI_SCALE_MAP = 1.2;
// FB3-MP7 (owner map10): the "press here to build" box is about 40 % smaller (name 9, price line 7, box 26 high - was 15 / 11 / 44); hitBuildPrompt uses the same numbers
export const BUILD_PROMPT_L1 = 9, BUILD_PROMPT_L2 = 7, BUILD_PROMPT_H = 26;
export const CONSTRUCTION_SCALE = .75, CONSTRUCTION_DROP = 22, BUILD_BAR_W = 72, BUILD_BAR_H = 7, BUILD_LABEL_SIZE = 7;   // FB3-MP1 / MP8
const MAP_NAME_SIZE = 8; // Character names and floating dialogue share the same map type size.
const CHAR_SCALE_BASE = 0.8;
// L1: on the Zone 1 painted map the actors read too big next to the buildings (owner, 15 Oct 2569):
// Yama stood ~42% of a tall small house (h = 1.46 w) and ~65% of a low one; target 1/3-2/5 -> -25%.
// Town zone only; other maps keep 0.8.
export const TOWN_CHAR_K = 0.75;
export let CHAR_SCALE_MAP = CHAR_SCALE_BASE;   // live binding: ui.js hit padding / pins read the current value
let CREW_H = 82 * CHAR_SCALE_MAP, HERO_H = mapActorHeight('yama') * CHAR_SCALE_MAP, SOUL_H = 64 * CHAR_SCALE_MAP;
// FB8 MP3 (owner 23 Dec, m3): the old ape is a broad figure, so at a spirit's usual box (1.12x at the head of the queue) it towered over the
// others.  Its box is fixed, wherever it stands, so that what is painted (94 % of the box) is as tall as a walking spirit (98 % of .82).
export const MAP_SOUL_FIT = Object.freeze({ 'soul-ape-elder-asia': .82 * .98 / .94 });
const soulHeight = (sp, usual) => MAP_SOUL_FIT[sp] ? SOUL_H * MAP_SOUL_FIT[sp] : usual;
/** Relative actor size of the zone being drawn (1 everywhere except the Zone 1 town). */
export const mapCharK = () => CHAR_SCALE_MAP / CHAR_SCALE_BASE;
export function setMapCharScale(zone) {
  CHAR_SCALE_MAP = CHAR_SCALE_BASE * (isTownZone(zone) ? TOWN_CHAR_K : 1);
  CREW_H = 82 * CHAR_SCALE_MAP; HERO_H = mapActorHeight('yama') * CHAR_SCALE_MAP; SOUL_H = 64 * CHAR_SCALE_MAP;
}
const CHAR_HIT_PAD_MAP = 12; // touch padding around the smaller standees
/** Meal indicator for characters without a drawn pose or while the pose is loading. */
function mealMark(ctx, x, y, m, t) {
  const slide = m.phase === 'receive' ? 1 - Math.min(1, m.ms / MEAL_SEQ.receiveMs) : 0, side = m.from && Math.abs(m.from[0] - x) > 1 ? Math.sign(m.from[0] - x) : 0;
  label(ctx, '🍙', x + side * 30 * slide, y - 8 + Math.sin(t / 170) * (m.phase === 'eat' ? 4 : 1.5), 16);
}
const mapStandee = (ctx, key, x, y, h, t, ...rest) =>
  drawStandee(ctx, key, x, y, h * CHAR_SCALE_MAP, t, ...rest);
let lastHeroX = NaN, lastHeroY = NaN, heroMovingUntil = 0, heroWalkDistance = 0, heroDirection = 'down';
let lastHeroActor = null, lastHeroZone = null;
const crewWalkTracks = new WeakMap();
const reducedMotion = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
let ambientTime = 0;
/** E2: the town boat's own motion (x, signed speed, which way its bow points), kept between frames so the wake and the bow follow what it really does. */
const boatMotion = { zone: null, x: NaN, v: 0, t: NaN, face: 1 };
const weatherLabels=[];
const mapViews = new WeakMap();
export const setMapViewport = (cv, view) => mapViews.set(cv, view);

/** One camera projection shared by canvas, pointer inversion and the DOM overlay. */
export function mapViewport(width, height, bw, bh, camera) {
  const z = camera.z;
  const axis = (view, size, center) => size <= view ? (view - size) / 2
    : Math.max(view - size, Math.min(0, view / 2 - center));
  return { width, height, sx:bw / SCENE.w * z, sy:bh / SCENE.h * z,
    tx:axis(width, bw * z, camera.x / SCENE.w * bw * z),
    ty:axis(height, bh * z, camera.y / SCENE.h * bh * z) };
}

/** Resize only when viewport or DPR changes, never once per animation frame. */
// Backing-store density of the map canvas comes from the Graphics setting (High = 2, Performance = 1.5); ?mapdpr=1..2 in the URL still wins (see graphics-setting.js).
// Measured on an Intel UHD 630 at a 1792x958 window: DPR 2 = 6.9 MP per full-screen pass, 1.5 = 3.9 MP.
export function prepareMapCanvas(ctx, t) {
  const cv = ctx.canvas, view = mapViews.get(cv);
  const dpr = mapFrameDpr(cv, t, Math.min(mapDprCap(), globalThis.devicePixelRatio || 1));
  const width = view ? Math.max(1, Math.round(view.width * dpr)) : SCENE.w;
  const height = view ? Math.max(1, Math.round(view.height * dpr)) : SCENE.h;
  if (cv.width !== width) cv.width = width;
  if (cv.height !== height) cv.height = height;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, width, height);
  const dx = view ? width / view.width : 1, dy = view ? height / view.height : 1;
  ctx.setTransform(view ? view.sx * dx : 1, 0, 0, view ? view.sy * dy : 1,
    view ? view.tx * dx : 0, view ? view.ty * dy : 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  if (typeof ctx.getTransform === 'function' && !Object.hasOwn(ctx, 'drawImage')) installSpriteCache(ctx);
}

/** Downscaled sprites (512px art drawn at ~90px) look dotted with plain bilinear, but 'high' quality
 *  resampling every frame costs ~4x frame time at DPR 2. Resample each (image, source rect, device size)
 *  once with 'high' quality, then blit the cached canvas ~1:1. Only plain scale/translate draws qualify. */
const SPRITE_CACHE_MAX = 900;
const SPRITE_PIXELS_MAX = 12 * 1024 * 1024;
let spriteCache = new WeakMap(), spritePixels = 0;
// Keep only the small copies, never strong references to source images.
// Evict cold entries individually so a new zone cannot invalidate every pose.
const recentSprites = new Map();
registerGpuLossReset('scene-sprite-cache', () => {
  spriteCache = new WeakMap(); recentSprites.clear(); spritePixels = 0;
});
export const spriteCacheStats = { built: 0, hits: 0 };
function installSpriteCache(ctx) {
  const raw = ctx.drawImage;
  // Upscaled / ~1:1 draws (map layers, masks, glows) gain nothing from 'high' quality and it is very slow at DPR 2.
  const plain = (self, im, a) => {
    const q = self.imageSmoothingQuality; self.imageSmoothingQuality = 'low';
    try { return raw.call(self, im, ...a); } finally { self.imageSmoothingQuality = q; }
  };
  ctx.drawImage = function (im, ...a) {
    if (a.length !== 4 && a.length !== 8) return raw.call(this, im, ...a);
    const m = this.getTransform();
    if (!m || m.b || m.c) return raw.call(this, im, ...a);
    const decoded = im instanceof HTMLImageElement ? im.complete && im.naturalWidth : im.width;
    if (!decoded) return raw.call(this, im, ...a);
    let sx = 0, sy = 0, sw = im.naturalWidth || im.width, sh = im.naturalHeight || im.height, dx, dy, dw, dh;
    if (a.length === 4) [dx, dy, dw, dh] = a; else [sx, sy, sw, sh, dx, dy, dw, dh] = a;
    // Reject off-screen sprites before allocating a downsampled copy. Shadows
    // and filters can extend beyond the image rectangle, so keep those draws.
    const x = dx*m.a+m.e, y = dy*m.d+m.f, right = x+dw*m.a, bottom = y+dh*m.d;
    if ((Math.max(x,right)<-2 || Math.min(x,right)>this.canvas.width+2 ||
         Math.max(y,bottom)<-2 || Math.min(y,bottom)>this.canvas.height+2) &&
        this.globalCompositeOperation==='source-over' && this.shadowColor==='rgba(0, 0, 0, 0)' &&
        (!this.filter || this.filter==='none')) return;
    const pw = Math.abs(dw * m.a), ph = Math.abs(dh * m.d);
    if (pw < 1 || ph < 1 || !(im instanceof HTMLImageElement || im.__sprite) || (sw <= pw * 1.4 && sh <= ph * 1.4)) return plain(this, im, a);
    const qw = Math.ceil(pw / 2) * 2, qh = Math.ceil(ph / 2) * 2, key = `${sx},${sy},${sw},${sh},${qw},${qh}`;
    let per = spriteCache.get(im);
    if (!per) { per = new Map(); spriteCache.set(im, per); }
    let c = per.get(key);
    if (!c) {
      if (qw * qh > SPRITE_PIXELS_MAX) return plain(this, im, a);
      while (recentSprites.size >= SPRITE_CACHE_MAX || spritePixels + qw * qh > SPRITE_PIXELS_MAX) {
        const old = recentSprites.keys().next().value;
        const entry = recentSprites.get(old);
        entry.per.delete(entry.key);
        recentSprites.delete(old);
        spritePixels -= entry.pixels;
      }
      c = document.createElement('canvas'); c.width = qw; c.height = qh;
      const g2 = c.getContext('2d');
      g2.imageSmoothingEnabled = true; g2.imageSmoothingQuality = 'high';
      g2.drawImage(im, sx, sy, sw, sh, 0, 0, qw, qh);
      per.set(key, c); spriteCacheStats.built++;
      recentSprites.set(c, {per,key,pixels:qw*qh});
      spritePixels += qw*qh;
    } else {
      const entry = recentSprites.get(c);
      recentSprites.delete(c); recentSprites.set(c, entry);
      spriteCacheStats.hits++;
    }
    return plain(this, c, [0, 0, qw, qh, dx, dy, dw, dh]);
  };
}
const groundCache = new LossWeakMap(), groundZoneBg = new Map();
// GPU-BUDGET: the full-map ground canvas of every zone visited used to stay for ever (one per zone, up to 4096 px wide) - the ones of the other zones are given back after a stay
registerGpuCache('scene-ground', keep => {
  let mb = 0;
  for (const [z, bg] of [...groundZoneBg]) { if (z === keep) continue; const c = groundCache.get(bg); if (c) { mb += c.width * c.height * 4 / 1048576; c.width = c.height = 0; groundCache.delete(bg); } groundZoneBg.delete(z); }
  return mb;
});
/** Map ground at the exact device size. Per-frame 'high' quality resampling of a 1678px image to a 2x
 *  display is ~7x slower than a 1:1 blit, so resample once per (bg, size) and copy pixels afterwards.
 *  Falls back to a direct draw when the transform is not a plain scale+translate. */
function drawMapGround(ctx, bg, zone) {
  if (zone === 'cyberhell') {
    if (!drawCyberhellTerrain(ctx)) ctx.drawImage(bg, 0, 0, SCENE.w, SCENE.h);
    return; // Keep loading fallback viewport-clipped; no full-world cache canvas.
  }
  const m = ctx.getTransform ? ctx.getTransform() : null;
  if (!m || m.b || m.c || m.a <= 0 || m.d <= 0) { ctx.drawImage(bg, 0, 0, SCENE.w, SCENE.h); return; }
  const w = Math.max(1, Math.round(SCENE.w * m.a)), h = Math.max(1, Math.round(SCENE.h * m.d));
  // Close town zoom can project a 20k-pixel map; do not allocate an offscreen canvas
  // for that whole world. Let the viewport clip a decoded-image draw instead.
  if(w>4096||h>4096) {ctx.drawImage(bg,0,0,SCENE.w,SCENE.h);return;}
  let c = groundCache.get(bg);
  if (!c || c.width !== w || c.height !== h) {
    c = document.createElement('canvas'); c.width = w; c.height = h;
    const g2 = c.getContext('2d');
    g2.imageSmoothingEnabled = true; g2.imageSmoothingQuality = 'high';
    g2.drawImage(bg, 0, 0, w, h);
    groundCache.set(bg, c); groundZoneBg.set(zone, bg);
  }
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, Math.round(m.e), Math.round(m.f));
  ctx.drawImage(c, 0, 0);
  ctx.restore();
}
/** Movement is sampled from coordinates, never from a pending path or idle time. */
export function actorWalkMotion(actor, time, zone = 'th', position = null) {
  const [x, y] = position || [actor.x, actor.y];
  let state = crewWalkTracks.get(actor);
  if (!state || state.zone !== zone || !Number.isFinite(x) || !Number.isFinite(y)) {
    state = { x, y, zone, distance:0, movingUntil:0, face:actor.face || 1, direction:actor.face < 0 ? 'left' : 'right' };
    crewWalkTracks.set(actor, state);
    return { ...state, moving:false };
  }
  const dx = x - state.x, dy = y - state.y, moved = Math.hypot(dx, dy);
  if (moved > 0.15 && moved < 30) {
    state.distance += moved; state.movingUntil = time + 120;
    state.direction = walkDirection(dx, dy, state.direction);
    if (Math.abs(dx) > 0.15) state.face = dx < 0 ? -1 : 1;
  } else if (moved >= 30) {
    // Teleports, rescue placement and branch changes are not a walking step.
    state.distance = 0; state.movingUntil = 0;
  }
  state.x = x; state.y = y;
  return { ...state, moving:time < state.movingUntil };
}


/** ใช้รูปท่าพิเศษถ้ามีไฟล์จริง ไม่มีก็ใช้ท่ายืนปกติ
 *  => ดรอป img/hero-yama-atk.webp หรือ img/crew-<k>-work.png ลงไปแล้วเห็นผลทันที ไม่ต้องแก้โค้ด */
const poseOr = (alt, base) => img(alt) ? alt : base;

/** ย่อฉากให้พอดีความกว้าง canvas — คืนอัตราส่วนไว้ใช้แปลงพิกัดเมาส์ */
export const scaleFor = cv => cv.width / SCENE.w;

/** วงแหวนใต้เท้าตัวที่เลือกอยู่ในแผงข้อมูล */
/** ป้ายลอยเหนือหัว — พื้นทึบ + ขอบสี อ่านออกบนฉากมืด ๆ ได้ทุกจุด
 *  ใช้กับเปรตเป็นหลัก แต่เขียนให้ทั่วไปไว้ เผื่อของอย่างอื่นต้องบอกว่า "กดได้" */
function tag(ctx, x, y, t, [text, color], small=false) {
  text = tx(text);
  const bob = Math.sin(t / 420) * 2;
  ctx.save();
  const fontSize=MAP_NAME_SIZE * UI_SCALE_MAP * (small ? .9 : 1);
  ctx.font = `600 ${fontSize}px "IBM Plex Sans Thai", system-ui, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width + 10 * UI_SCALE_MAP, h = fontSize * 1.6, yy = y + bob;
  weatherLabels.push([x-w/2-3,yy-h/2-3,w+6,h+6]);
  ctx.fillStyle = 'rgba(20,10,14,.88)';
  rr(ctx, x - w / 2, yy - h / 2, w, h, 7 * UI_SCALE_MAP); ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = color; ctx.fillText(text, x, yy + 0.5);
  ctx.restore();
}

function ring(ctx, x, y, t, w = 30) {
  w *= mapCharK();
  const q = 0.5 + 0.5 * Math.sin(t / 260);
  ctx.strokeStyle = `rgba(255,210,140,${0.5 + q * 0.4})`; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.34, 0, 0, 7); ctx.stroke();
}

/** Where the elder brother is on the town map while g.bossWalk plays (case 15: along the real path from the lower border gate; older walks: straight line).
 *  Shared by the painter and the map camera so the camera can follow him. */
export function bossWalkPosition(walk, now = Date.now()) {
  const {x, y} = bossWalkMotion(walk, now);
  return [x, y];
}

// An arrival continues during the dialog pause. Sample the scripted path
// directly so a slow camera frame cannot reset the stride as a teleport.
export function bossWalkMotion(walk, now) {
  const path = walk.path || [walk.from, walk.to];
  const progress = (now - walk.started) / walk.duration;
  return pathWalkPose(path, progress);
}

export function drawEventTraveler(ctx, key, pose, h, t, zone, reduced, glyph) {
  const { x, y, moving, distance, face = 1, direction } = pose;
  if (moving && !reduced && drawActorWalk(ctx, key, x, y, h, distance, face, direction, zone)) return;
  drawStandee(ctx, key, x, y, h, t, glyph, face, false, zone);
}

export function drawBossArrival(ctx, x, y, h, t, zone, motion, reduced) {
  if (motion?.moving && !reduced &&
      drawActorWalk(ctx, 'zone-boss', x, y, h, motion.distance, motion.face, motion.direction, zone)) return;
  drawStandee(ctx, zone === 'asia' ? 'lian-standing' : 'zone-boss', x, y, h, t, '👑', motion?.face ?? 1, false, zone);
}

/** FB3-MP10: the small "making rice balls" bar over a cook's head (progress 0..1 of the batch) - same look as the construction bar, smaller */
export const COOK_BAR_W = 34, COOK_BAR_H = 5;
export function cookBar(ctx, x, y, p) {
  const W = COOK_BAR_W, H = COOK_BAR_H;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,.72)'; rr(ctx, x - W / 2, y - H, W, H, H / 2); ctx.fill();
  ctx.fillStyle = '#e8b45a'; rr(ctx, x - W / 2, y - H, W * Math.max(.05, p), H, H / 2); ctx.fill();
  ctx.restore();
}

/** FB3-MP2 (owner map3): where a queued soul really stands on the map right now - waiting on the pier after the ferry (docked), walking from the pier to the dais (arrival walk), or in its place of the queue.
 *  The speech pin over the soul follows this point every frame (ui.js followMarks) instead of staying at the first place of the queue. Same rules as the queue drawing in render(). */
export function soulMapPosition(g, soul) {
  if (!soul) return null;
  const docked = (g.courtArrivals || []).filter(a => a.zone === g.zone && a.phase === 'dock');
  if (g.courtArrivals?.some(a => a.zone === g.zone && a.phase === 'ferry' && a.soulId === soul.id)) return null;
  const di = docked.findIndex(a => a.soulId === soul.id);
  if (di >= 0) return [SPOTS.ferry.from[0] + (di % 3 - 1) * 24, SPOTS.ferry.from[1] - Math.floor(di / 3) * 22];
  const walk = (g.afterlifeWalks || []).find(w => w.destination === 'arrival' && w.soul?.id === soul.id);
  if (walk) return afterlifeWalkPosition(walk);
  const i = (g.queue || []).findIndex(q => q.id === soul.id);
  return QUEUE_LINE[i] || null;
}

export function afterlifeWalkPosition(walk) {
  return soulWalkPosition(walk);          // ชุด 29C: หักช่วงที่วิญญาณยืนรอยมทูตมารับ (walk.delay) ออกให้แล้ว
}

export function drawMapMob(ctx, m, key, h, t, zone, reduced) {
  if (!reduced) {
    const {moving, distance, direction, face} = actorWalkMotion(m, t, zone);
    if (moving && drawActorWalk(ctx, key, m.x, m.y, h, distance, face, direction)) return;
    if (!isPret(key)) return drawStandee(ctx, key, m.x, m.y, h, t, '👹', distance ? mobStandFace(key, face, zone) : 1);
    // The idle atlas faces left. Walk strips face right.
    drawContactShadow(ctx, m.x, m.y, h);
    if (!drawAnimatedSprite(ctx, 'foe:' + key, 'idle', m.x, m.y, h, t, -face))
      drawStandee(ctx, key, m.x, m.y, h, t, '👹', face, false, zone, false);
    return;
  }
  drawStandee(ctx, key, m.x, m.y, h, t, '👹');
}

export function render(ctx, g, t, hover, sel, cameraView = null) {
  prepareMapCanvas(ctx, t);
  setMapCharScale(g.zone);

  // ฉากใหม่ของโซนมาก่อนภาพในโฟลเดอร์รุ่นเก่า
  const zk = g.zoneDef ? g.zoneDef().scene : 'scene';
  const legacyBg = (g.zone === 'west' ? img('scene-west-dusk-v3') : null) || img(zk) || zoneImg('scene') || img('scene');
  const bg = img('theme-map-' + g.zone) || legacyBg;
  if (isTownZone(g.zone)) {
    drawTownTerrain(ctx,img,t,!!reducedMotion?.matches);
  } else if (bg) {
    // Resample the original decoded map once per output size (high quality), then blit 1:1 each frame.
    drawMapGround(ctx, bg, g.zone);
    // โซนปัจฉิมเป็นธารน้ำแข็งสีฟ้า ผังเดียวกับโซน 1: ใช้ mask ลาวาโซน 1 กันข้ามธาร
    // Painted gold and glowing details are decorative; navigation uses the original terrain mask.
    const maskBg = g.zone === 'west' ? img('scene-v2-opt') : legacyBg;
    if (buildWalk(bg, maskBg)) g.syncBlocks(true);
  }
  else drawFallbackGround(ctx, SCENE.w, SCENE.h, STATIONS, g);

  weatherLabels.length=0;
  if(!g.paused)ambientTime = t;
  if (bg && !isTownZone(g.zone)) drawMapAmbientGround(ctx, bg, g.zone, ambientTime, SCENE.w, SCENE.h, !!reducedMotion?.matches);
  const town = isTownZone(g.zone), reduced = !!reducedMotion?.matches;
  const layout=town&&townFor(g.zone);
  const cyberLit=g.zone==='cyberhell'&&layout&&townLightEnabled;
  const snowActive=g.zone==='west'&&weatherEnabled()&&!reduced;
  const snow=updateSnowTracks(g,[{id:'you',...g.player},...g.crew.map(c=>({id:c.id||c.k,x:c.x,y:c.y})),...(g.guard?[{id:'guard',x:g.guard.x,y:g.guard.y}]:[])],t,{active:snowActive,paused:g.paused,validAt:canWalk});
  const sceneryHouse = town ? img('town-house-th') : null;
  const sceneryTree = town ? img('town-tree-th') : null;
  const sceneryWaterfall = town ? img('town-waterfall-th') : null;
  if(town) {
    if(!cyberLit)drawTownClouds(ctx,t,reduced);
    drawTownDistantScenery(ctx,sceneryHouse,sceneryTree,cameraView,reduced,img);
    // L1: one sun for the whole town. Casters = props + houses + built stations + gate + dais (baked once).
    updateTownShade(img, townHouseKey, [...g.stations.filter(st=>!st.build).map(st=>st.def), FRONTIER],
      p=>townPropArt(p,sceneryTree,sceneryWaterfall,img));
    drawTownShadows(ctx);
    drawTownSceneryShadows(ctx,sceneryHouse,sceneryTree,sceneryWaterfall,cameraView,reduced,img);
  }
  drawMapAmbientSky(ctx, g.zone, ambientTime, SCENE.w, SCENE.h, !!reducedMotion?.matches || !!g.paused, town && (g.zone === 'west' || g.zone === 'cyberhell'));   // zone 3 / 4 town: nothing here; the snow / rain are laid over the sprites below, the fog banks are depth-sorted into the actor list
  const cloudMs=townFluidFxClock();   // CLOUDS-MIX: one clock (stops with pause) for the direct Codex layer, the shader's paint and the puffs
  if(town&&townTerrainImage()&&cloudsMode()==='mix')drawCodexClouds(ctx,cloudMs,{reduced});   // Codex's layers under the shader: it paints opaque over them inside its own mask, so nothing is doubled
  if(town&&townTerrainImage())drawTownFluidFx(ctx,t,{reduced,paused:!!g.paused});   // Z1-V5-FX: painted lava / river / fall / cloud-sea frames
  if(town&&townTerrainImage()&&cloudsMode()==='overlay')drawCodexClouds(ctx,t,{reduced});   // ?clouds=codex: the 13 Nov comparison (over the shader clouds)
  if(town&&townTerrainImage())drawCodexPuffs(ctx,cloudMs,{reduced});
  if(town&&townTerrainImage()&&g.zone!=='th')drawZoneClouds(ctx,cloudMs,g.zone,{reduced,enabled:weatherEnabled(),cutMist:layout?.cutMist,adaptive:cyberLit});   // FLUID-Z234: floating clouds of zones 2-4 on the ground layer (under every sprite)
  if(town&&townTerrainImage())drawTownFlow(ctx,t,reduced || !!g.paused);   // N4: lava / rivers / falls flow over the painted ground (off while the painted frames own them)
  // Defer plot markers with the labels, except beneath Yama. The opening
  // around his feet already lights the marker and keeps it behind him.
  const replaceLocalLights=cyberLit||(g.zone==='west'&&layout&&townLightEnabled);
  const latePlots=[];
  if(replaceLocalLights){
    const under=[];
    for(const site of townSites(g)){
      if(site.state!=='plot')continue;
      const {x,y,bx,by}=site.def,p=g.player;
      const near=Math.abs(p.x-x)<HERO_H&&Math.abs(p.y-y)<HERO_H ||
        Math.abs(p.x-bx)<86&&Math.abs(p.y-by)<54;
      (near?under:latePlots).push(site);
    }
    if(under.length)drawTownGround(ctx,g,t,under);
  }else drawTownGround(ctx, g, t);
  if(g.zone==='west'&&weatherEnabled()){
    const floor=layout?.snowFootprint(layout,walkVersion(),canWalk);
    drawSnowGround(ctx,SCENE.w,SCENE.h,{validAt:canWalk,fits:floor?.patch});
    if(!reduced)drawSnowTracks(ctx,floor?{...snow,points:snow.points.filter(floor.track)}:snow);
  }
  let drawDais=null;   // FB-UI 5: the dais joins the y-sorted layer (see below) instead of lying under every actor
  if (isTownZone(g.zone)) {
    const newDais=img('town-judgment-th');
    const dais=newDais||img('prop-throne-platform-v1');
    if(dais) drawDais=()=>{
      ctx.save();ctx.imageSmoothingEnabled=true;
      if(newDais){
        // K1d: the dais is placed by the owner's drawing (foot centre + width), not by the old throne spot.
        const w=TOWN_DAIS.w,h=w*dais.naturalHeight/dais.naturalWidth,top=TOWN_DAIS.y-h;
        { const b=visibleBase(dais,TOWN_DAIS.x,TOWN_DAIS.y,w,h); drawContactAO(ctx,b.x+6,b.y-4,b.w*.56,26); }
        ctx.drawImage(dais,TOWN_DAIS.x-w/2,top,w,h);
        if(!replaceLocalLights&&g.zone!=='asia')for(const side of [-1,1]){   // zone 2: these lights sat on the ends of the old roof
          const x=TOWN_DAIS.x+side*w*.207,y=top+h*.112;
          drawLocalLight(ctx,activeTownZone(),x,y,w*.065,t,reduced);
          if(!reduced){
            ctx.fillStyle='rgba(255,197,86,.6)';
            for(let i=0;i<3;i++){
              const phase=(t/1700+i/3+(side+1)*.13)%1;
              ctx.globalAlpha=(1-phase)*.6;ctx.beginPath();
              ctx.ellipse(x+Math.sin(i*9+t/900)*4,y-phase*22,1.1,1.8,0,0,Math.PI*2);ctx.fill();
            }
            ctx.globalAlpha=1;
          }
        }
      }else{
        const size=440;ctx.drawImage(dais,SPOTS.throne.x-size*.508,SPOTS.throne.y-size*.20,size,size);
      }
      ctx.restore();
      ctx.imageSmoothingEnabled=false;
    }
  }

  // Ground shadows and pools of light are painted before the depth-sorted objects.
  const view = town && viewMetrics(ctx, SCENE.w, SCENE.h);
  const visibleStations=layout?.visibleStations?.(g.stations,view)??g.stations;
  for (const st of visibleStations) {
    if (st.build) continue;
    if (town) drawStationAO(ctx, st.def); else drawStationShadow(ctx, st.def);
    if (!replaceLocalLights && ['sala','sawan','krajok'].includes(st.def.k))
      drawLocalLight(ctx,g.zone,st.def.bx,st.def.by,st.def.bw*.24,t,!!reducedMotion?.matches);
  }
  if (town) drawStationAO(ctx, FRONTIER); else drawStationShadow(ctx, FRONTIER);
  if(!replaceLocalLights)drawLocalLight(ctx,g.zone,FRONTIER.bx,FRONTIER.by,FRONTIER.bw*.3,t,!!reducedMotion?.matches);

  const rescue = westRescuePending(g), frozen = westSpiritsFrozen(g);
  const soulTime = frozen ? (g.westFreezeAt || 0) : t;
  // Ferry sits in the river; the painted bridge/island occludes it.
  // FB9-T4: while a talk scene is up over the town, its people are drawn standing (display only) and their ordinary bodies are not drawn a second time
  const onStage = town && !rescue && !g.mapTravel ? townStage(g, canWalk) : null;
  const chat = mapChat(g);   // TF1 (O2): the chat box open on the map
  // Draw before characters and buildings so the gate and bridge retain their foreground.
  {
    const f = SPOTS.ferry;
    const ferry=(g.courtArrivals||[]).find(a=>a.zone===g.zone&&a.phase==='ferry');
    const progress=ferry?Math.max(0,Math.min(1,ferry.elapsed/ferry.duration)):0;
    const eased=progress*progress*(3-2*progress);
    const fx=f.to[0]+(f.from[0]-f.to[0])*eased;
    const riders=ferry&&!rescue?Math.min(2,(g.courtArrivals||[]).filter(a=>a.zone===g.zone&&a.phase==='ferry').length):0;
    if(!g.mapTravel){
      // E2 (owner 29 Nov): with the court closed the boat drifts along the river instead of rowing on the spot; it glides back to its ferry track when the court reopens.
      // Reduced motion: no drift, no wake. The wake follows the real speed, so it fades as the boat slows at the end of its drift.
      if(boatMotion.zone!==g.zone){boatMotion.zone=g.zone;boatMotion.x=NaN;boatMotion.v=0;boatMotion.t=NaN;boatMotion.face=1;}
      const closed=!!g.courtClosed&&!reduced;
      const called=!ferry && (g.harbourBellAt || 0) > 0 && performance.now() - g.harbourBellAt < 4000;
      const target=called?f.from[0]:closed?boatPatrolTarget(boatLane(f),soulTime):fx;
      const dtMs=Number.isFinite(boatMotion.t)?soulTime-boatMotion.t:0;boatMotion.t=soulTime;
      if(reduced)boatMotion.x=NaN;
      // FB9-T4: while the ferryman talks at the pier his boat (with him painted in it) glides in and waits there
      stepBoat(boatMotion,onStage?.boatman&&!ferry?f.from[0]:target,dtMs>=0&&dtMs<1000?dtMs:0);
      if(Math.abs(boatMotion.v)>2)boatMotion.face=boatMotion.v>0?1:-1;
      const wake=reduced?-1:boatWake(boatMotion.v);
      g.lastFerryPose={zone:g.zone,x:boatMotion.x,y:f.from[1]+120};
      drawBoat(ctx,boatMotion.x,f.from[1]+120,soulTime,riders,boatMotion.face>0,wake>.1||(riders>0&&!g.courtClosed),wake);
    }
    if (bg && !isTownZone(g.zone)) {
      ctx.save(); ctx.beginPath();
      const bridge = [[770,620],[904,620],[904,757],[943,790],[943,880],
        [988,937],[676,937],[704,872],[704,790],[770,755]];
      bridge.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
      ctx.closePath(); ctx.clip(); drawMapGround(ctx, bg, g.zone); ctx.restore();
    }
  }

  // ---- จุดที่สร้างสถานีได้ ----
  // เดิมเป็นกรอบประ + ป้ายชื่อ-ราคา ลอยค้างเต็มแผนที่ตลอดเวลา เจ้าของบอกว่ารก (6 ก.ย. 2569)
  // ตอนนี้เงียบสนิทจนกว่ายมบาทจะเดินเข้าไปในเขตนั้น แล้วป้าย "กดเพื่อสร้าง" ค่อยโผล่
  const spot = nearBuild(g, g.player.x, g.player.y);

  // ---- ชั้นของที่ "ยืนอยู่บนพื้น" ----
  // อาคารกับตัวละครอยู่ชั้นเดียวกัน เรียงตามพิกัด y ของฐาน แล้ววาดจากหลังมาหน้า
  // (เจ้าของสั่ง 9 ก.ย. 2569: เดินไปหลังอาคารแล้วอาคารต้องบังตัวเรา ไม่ใช่เดินทับ)
  const projection=layout?townView(ctx,g.zone):null;
  const depth=(x,y,legacy=y)=>projection?projection.depth(x,y,legacy):legacy;
  const layer = [];
  const lateTags = [];   // F19: labels that must stay readable above everything in the actor layer (drawn right after it)
  const at = (y, fn, afterLight=false) => afterLight ? lateTags.push(fn) : layer.push({ y, fn });
  // FB-UI 5 (owner 10 Nov): the judgement dais is sorted by its BACK edge (top of the back rail) - anyone walking on the ring road
  // behind the platform is drawn first and is covered by the dais; anyone on the platform, the stairs or in front is drawn after it.
  if(drawDais)at(daisDepthY(g.zone),drawDais);
  if(projection){
    const {x,y,w}=TOWN_DAIS,h=w*2/3;
    projection.sprite({x:x-w/2,y:y-h,w,h},daisDepthY(g.zone),img('town-judgment-th'),layout.daisPlan?.(TOWN_DAIS));
    for(const {def,build} of visibleStations){
      const plan=!build&&stationPlan(def,layout);
      if(plan)projection.sprite(plan.box,depthOf(def),img('st-'+def.k),plan);
    }
    projection.sprite(siteBox(FRONTIER,layout),depthOf(FRONTIER),img('st-frontier'),layout.traces?.frontier?stationPlan(FRONTIER,layout):null);
    if(!g.mapTravel)projection.watch(g.player.x,g.player.y,HERO_H,t);   // R1: trees over Yama fade when they are drawn
  }
  const bell=town && g.harbourBellAvailable?.() ? HARBOUR_BELLS[g.zone] : null;
  const ringing = bell && g.bellCall?.elapsed != null;
  const sinceStrike = ringing ? g.bellCall.elapsed - BELL_CONTACT_MS : Infinity;
  const swing = !reduced && sinceStrike >= 0 && sinceStrike < 900
    ? Math.sin(sinceStrike/72) * .27 * (1 - sinceStrike/900) : 0;
  if (bell) at(bell.y, () => {
    const post = img(`bell-post-${g.zone}`), chime = img(`bell-${g.zone}`);
    const scale = BELL_SCALE, left = bell.x - 256*scale, top = bell.y - 768*scale;
    if (post) ctx.drawImage(post,left,top,512*scale,768*scale);
    if (!chime) return;
    drawBellChime(ctx,chime,bell,swing,ringing ? g.player : null,sinceStrike,reduced);
  });
  if(town&&g.zone==='th'){
    const lamp=img('town-prop-lamp-gold');
    if(lamp?.naturalWidth)for(const site of TH_ATMOS_LAMPS)at(site.y,()=>{
      const h=site.w*lamp.naturalHeight/lamp.naturalWidth;ctx.save();ctx.fillStyle='rgba(22,10,14,.2)';ctx.beginPath();ctx.ellipse(site.x,site.y-2,site.w*.24,4,0,0,Math.PI*2);ctx.fill();ctx.drawImage(lamp,site.x-site.w/2,site.y-h,site.w,h);ctx.restore();drawLocalLight(ctx,'th',site.x,site.y-h*.73,site.w*.55,t,reduced||g.paused);
    });
  }
  // L1: actors on the Zone 1 map get a cast shadow on the ground and go darker inside building / tree shadows.
  const justice=bossJusticeCase(g);
  const actorSpots = [];
  const light = projection && (g.zone==='th'||g.zone==='asia'||g.zone==='west'||g.zone==='cyberhell') && townLightEnabled && view
    ? townLighting(ctx,view,g,t,reduced,townPropArt({kind:'torch'}),img('town-prop-lamp-gold'),mapViews.get(ctx.canvas)) : null;
  // Foreground flames are effects, independent of the solid sprites. Paint them
  // over the player and silhouette, before the interaction overlays.
  const flames=replaceLocalLights&&light?[]:null;
  const overlay = light ? fn => lateTags.push(fn) : fn => fn();
  const inView = (left, top, right, bottom) => !view ||
    (right >= view.x && left <= view.x + view.w && bottom >= view.y && top <= view.y + view.h);
  // Allow for weapons, head motion, contact shadows and the shade mask.
  const actorInView = (x, y, h) => !Number.isFinite(x + y + h) || inView(x - 2*h, y - 2*h, x + 2*h, y + h);
  // Event travellers use their own lighting. Apply the same foreground
  // cut as other actors, leaving interaction rings and labels alone.
  let beforeActor;
  const clipActor = (x,y,h,fn) => {
    beforeActor?.(x,y,h);
    return projection ? projection.clip(x,y,h,fn) : fn(ctx);
  };
  const shade = (x, y, h, fn) => {
    if (!town) return fn(ctx);
    if (actorInView(x, y, h)) return clipActor(x,y,h,c=>withTownShade(c,x,y,h,fn));
  };
  const spot_ = (x, y, h) => { if (town && actorInView(x, y, h)) actorSpots.push([x, y, h]); };
  const archiveHouse = town ? img('town-house-th') : null;
  if (archiveHouse) for (const [index,site] of townHouseSites().entries()) {
    if (index === 3) continue;
    const art = img(townHouseKey(index)) || archiveHouse;
    const height = site.w * art.naturalHeight / art.naturalWidth;
    const pad = site.w * .25;
    if(layout?.covers(site.x,site.y)){
      const plan=housePlan(site,index,layout);
      projection.sprite(plan.box,townHouseDepth(site),art,plan);
    }
    if (inView(site.x - site.w/2 - pad, site.y - height - pad, site.x + site.w/2 + pad, site.y + pad))
      at(townHouseDepth(site), () => drawTownHouse(ctx, art, site));
  }
  if(projection)addTownSceneryLayers(at,ctx,archiveHouse,sceneryTree,sceneryWaterfall,g,t,cameraView,reduced,img,projection,flames);
  else if(town)addTownSceneryLayers(at,ctx,archiveHouse,sceneryTree,sceneryWaterfall,g,t,cameraView,reduced,img);
  // Preserve the painted bridge pass, but keep it below all actors in
  // the west preview. Subtract a constant so overlapping slice edges
  // still composite in the original order. The mesh cuts the body.
  setRailHero(g.player?{x:g.player.x,y:g.player.y,h:HERO_H}:null);   // FB8 MP2: the rail in front of Yama thins
  if(layout?.bridgePass)beforeActor=layout.bridgePass(at,ctx,t);
  else if(projection&&g.zone==='west')addBridgeRailFrontLayers((depth,draw)=>at(depth-SCENE.h,draw),ctx,g.zone,t);
  else if(town)addBridgeRailFrontLayers(at,ctx,g.zone,t);   // T3/5: the near rail of every bridge is drawn again over the legs of whoever stands on the deck
  if(projection&&g.zone==='th')addGroundSpriteLayers(at,ctx,projection);
  else if(town&&g.zone==='th')addGroundSpriteLayers(at,ctx);   // Z1-V5-FX2: trees / beds / rocks / bridge rails painted out of the HD chunks, drawn again as sprites
  if(town&&g.zone==='west'&&weatherEnabled()&&!reduced&&!g.paused)addZ3FogLayers(at,ctx,view,ambientTime,SCENE,light?.fog);   // Z3-FOG: banks sorted with the sprites, so they veil whatever stands behind them
  if(town&&g.zone==='cyberhell')addZ4PoleLayers(at,ctx,ambientTime,{reduced,enabled:weatherEnabled(),viewport:weatherViewport(ctx),projection});   // Z4-POLES
  // ความลึกของอาคารใช้ depthOf (ขอบหลังของแถบฐานที่วัดจากพิกเซลจริง) ไม่ใช่ def.by
  // เหตุผลเต็มอยู่ที่ depthOf ใน art.js — โดยย่อ: by คือขอบหน้าสุดของสไปรท์
  // ใช้เรียงแล้วคนที่ยืนบนลานหน้าอาคารจะถูกวาดก่อนอาคารเสมอ = หายไปทั้งตัว
  // The west and cyberhell scaffold sheets end on the lowered foot row. The
  // plot is open until construction finishes, including behind the crane.
  const scaffoldView=(g.zone==='west'||g.zone==='cyberhell')&&projection;
  const construction=scaffoldView?projectConstruction(scaffoldView):drawSheet;
  for (const st of visibleStations) at(st.build&&scaffoldView&&layout.covers(st.def.bx,st.def.by)
    ? st.def.by+CONSTRUCTION_DROP : depthOf(st.def), () =>
    drawStation(ctx, g, st, t, reduced, hover === st.def.k, overlay, scaffoldView, construction,
      cyberLit && !g.mapTravel && depthOf(st.def)>depth(g.player.x,g.player.y) ? flames : null));
  at(depthOf(FRONTIER), () => drawMapBuilding(ctx, FRONTIER, t, false, hover === FRONTIER.k));

  // ---- คิววิญญาณ ยืนเรียงขึ้นสะพานมาที่แท่นพิพากษา ----
  const arriving=new Set([
    ...(g.courtArrivals||[]).filter(a=>a.zone===g.zone).map(a=>a.soulId),
    ...(g.afterlifeWalks||[]).filter(w=>w.destination==='arrival').map(w=>w.soul.id),
  ]);
  const docked=(g.courtArrivals||[]).filter(a=>a.zone===g.zone&&a.phase==='dock');
  docked.forEach((arrival,i)=>{
    const s=g.queue.find(q=>q.id===arrival.soulId);if(!s)return;
    const x=SPOTS.ferry.from[0]+(i%3-1)*24,y=SPOTS.ferry.from[1]-Math.floor(i/3)*22;
    const qh=soulHeight(s.sp,SOUL_H*.9);spot_(x,y,qh);
    shade(x,y,qh,c=>drawSoul(c,x,y,qh,soulTime+s.id*300,'#d9eaff',s.sp||7));
    overlay(() => tag(ctx,x,y-SOUL_H-10,t,[zoneWorkers(g).length?'⛵ รอคนงานที่ท่าเรือ':'⛵ รอนิราที่ท่าเรือ','#f7c371']));
  });
  (rescue ? [] : g.queue).forEach((s, i) => {
    if(arriving.has(s.id) || onStage?.hidesSoul(s.id))return;
    const p = QUEUE_LINE[i];
    if (!p) return;
    const qh = soulHeight(s.sp, i === 0 ? SOUL_H * 1.12 : SOUL_H);
    spot_(p[0], p[1], qh);
    // F19 (owner 15 Nov): the queue stands in the actor layer (sorted by its feet) and its labels are drawn after the whole layer -
    // before, souls and their "waiting" tag were painted under the judgement dais, which cut the tag at the lowest step.
    at(p[1], () => {
      if (sel && sel.kind === 'soul' && sel.key === s.id) overlay(() => ring(ctx, p[0], p[1], t, 24));
      shade(p[0], p[1], qh, c => drawSoul(c, p[0], p[1], qh, soulTime + s.id * 300,
             '#bfe9ff', s.sp || 7));
    });
    if(s.waited > 40) lateTags.push(() => tag(ctx,p[0],p[1]-qh-10,t,['⏳ รอสอบสวน','#f7c371']));
    if (frozen) lateTags.push(() => tag(ctx, p[0], p[1]-SOUL_H-16, 0, ['!!!','#ff9a7a']));
  });

  // วิญญาณที่เพิ่งออกหมายเดินไปสถานีตามเส้นทางที่หาไว้ใน game.js
  const clock = frozen ? (g.westFreezeAt || Date.now()) : Date.now();
  g.transits = (g.transits || []).filter(v => clock < (v.arriveAt || v.started + v.duration));
  for (const v of (rescue ? [] : g.transits)) {
    const escorted = !!v.pickup;
    const waiting = escorted && clock < v.departAt;
    const crewProgress = escorted ? (clock - v.pickupAt) / (v.departAt - v.pickupAt - 650) : 1;
    const travelProgress = escorted ? (clock - v.departAt) / (v.arriveAt - v.departAt)
                                    : (clock - v.started) / v.duration;
    const motion = waiting ? pathWalkPose(v.pickup, crewProgress)
                           : pathWalkPose(v.outbound || v.path, travelProgress);
    const [x,y] = waiting ? QUEUE_LINE[0] : [motion.x,motion.y];
    spot_(x, y, SOUL_H * .82);
    at(depth(x,y), () => {
      const vh = soulHeight(v.sp, SOUL_H * .82);
      shade(x, y, vh, c => drawSoul(c, x, y, vh, soulTime + v.id * 300, '#d9eaff', v.sp || 7));
      overlay(() => {
        if (frozen) tag(ctx, x, y-SOUL_H-16, 0, ['!!!','#ff9a7a']);
        else if (waiting && v.crew) tag(ctx, x, y - SOUL_H - 12, t,
          [clock < v.departAt - 650 ? txf('รอ {name} มารับ',{name:txName(v.crewName)}) : txf('{name}มารับแล้ว',{name:txName(v.crewName)}), '#f7c371'], true);
        else if (travelProgress < .25) tag(ctx, x, y - SOUL_H - 12, t, [`→ ${tx(v.name)}`, '#f7c371'], true);
      });
    });
    if (escorted && actorStanding(g.crewOf(v.crew))) {
      const position = [motion.x - (waiting ? 0 : 24), motion.y];
      spot_(position[0], position[1], CREW_H);
      at(depth(position[0],motion.y,motion.y+1), () => {
        const key = `crew-${v.crew}`;
        shade(position[0], position[1], CREW_H, c => {
          if (motion.moving && drawCrewWalk(c, key, position[0], position[1], CREW_H*characterScale(key), motion.distance, motion.face, motion.direction)) return;
          drawStandee(c, motion.moving ? key : poseOr(`${key}-work`, key), position[0], position[1], CREW_H*characterScale(key), t,
            v.crewGlyph || '👹', motion.face, motion.moving);
        });
      });
    }
  }

  // Hired assistants share actor depth and ground collision, but never enter combat parties.
  for(const actor of bossJusticeActors(g)) {
    if(onStage?.hidesArt(actor.art, actor.sourceZone))continue;
    const justiceMotion = actor.motion;
    const h=actor.id==='justice-boss'?CREW_H*1.2:CREW_H;
    spot_(actor.x,actor.y,h);
    at(depth(actor.x,actor.y,actor.y+2),()=>shade(actor.x,actor.y,h,cx=>{
      const key = actor.art === 'zone-boss-' + actor.sourceZone ? 'zone-boss' : actor.art;
      const walked = justiceMotion?.moving && !reduced &&
        drawActorWalk(cx, key, actor.x, actor.y, h, justiceMotion.distance, justiceMotion.face, justiceMotion.direction, actor.sourceZone);
      if (!walked) drawStandee(cx,actor.art,actor.x,actor.y,h,t,'⚖️',actor.art==='crew-nira'?-1:justiceMotion?.face ?? 1,false,actor.sourceZone);
      if(actor.bound && actor.art === justice.art){
        cx.save();cx.strokeStyle='#dfbf78';cx.lineWidth=3.5;cx.setLineDash([5,2]);
        for(const slope of [-1,1]){cx.beginPath();cx.moveTo(actor.x-h*.2,actor.y-h*(slope<0?.48:.62));cx.lineTo(actor.x+h*.2,actor.y-h*(slope<0?.62:.48));cx.stroke();}
        cx.restore();
      }
      overlay(() => mapName(light ? ctx : cx,actor.name,actor.x,actor.y+12,'#ffe2a8'));
      if(actor.id==='justice-boss'&&justice?.phase==='punishment'){
        cx.save();cx.strokeStyle='#ffd279';cx.globalAlpha=.5+.4*Math.sin(t/110);cx.lineWidth=2;
        cx.beginPath();cx.ellipse(actor.x,actor.y-h*.45,h*.45,h*.6,0,0,Math.PI*2);cx.stroke();cx.restore();
      }
    }));
  }
  for (const worker of (rescue ? [] : zoneWorkers(g))) {
    if(worker.teaRest&&worker.teaRest.phase!=='travel')continue;   // FB3-MP10: a cook at work is drawn on the map too (inside the stall) - his progress bar is over his head
    const h=mapWorkerHeight()*CHAR_SCALE_MAP;
    spot_(worker.x,worker.y,h);
    at(depth(worker.x,worker.y,worker.y+1),()=>{
      shade(worker.x,worker.y,h,c=>{
        if(!worker.moving&&worker.meal&&worker.homeZone==='th'&&!workerCarryReady('th')&&img('worker-rice'))
          drawStandee(c,'worker-rice',worker.x,worker.y,h,t,'🍙',worker.face||1,true);
        else drawWorker(c,worker,t,h);
      });
      overlay(() => {
        if(worker.supplyRest||(worker.hunger??100)<=0)hungerMark(ctx,worker.x,worker.y-h-6);
        const cp=cookProgress(g,worker);
        if(cp!=null)cookBar(ctx,worker.x,worker.y-h-8,cp);
      });
    });
  }

  // The destination roster is filled only after the walk completes in game.js.
  for (const walk of (rescue ? [] : g.afterlifeWalks || []).slice(0, 24)) {
    if (walk.zone !== g.zone) continue;
    const [x, y] = afterlifeWalkPosition(walk);
    spot_(x, y, SOUL_H * .82);
    at(depth(x,y), () => {
      const exit = walk.destination === 'exit';
      const progress = Math.min(1, walk.elapsed / walk.duration);
      ctx.save();
      if (exit) {
        ctx.globalAlpha = 1 - progress;
        const glow = ctx.createRadialGradient(x, y - 26, 3, x, y - 26, 44);
        glow.addColorStop(0, walk.exitKind === 'ascended' ? 'rgba(255,244,181,.45)' : 'rgba(190,228,255,.35)');
        glow.addColorStop(1, 'rgba(255,244,181,0)');
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(x, y - 26, 44, 0, Math.PI * 2); ctx.fill();
      }
      if (sel?.kind === 'soul' && sel.key === walk.soul.id) overlay(() => ring(ctx, x, y, t, 24));
      const wh = soulHeight(walk.soul.sp, SOUL_H * .82);
      shade(x, y, wh, c => drawSoul(c, x, y - (exit ? progress * 20 : 0), wh,
        soulTime + walk.soul.id * 300, '#d9eaff', walk.soul.sp || 7));
      overlay(() => {
        if (frozen) tag(ctx, x, y-SOUL_H-16, 0, ['!!!','#ff9a7a']);
        else if (!exit) tag(ctx, x, y - SOUL_H - 10, t,
          [walk.destination === 'prison' ? '⛓️ ไปตะราง'
            : walk.destination === 'gate' ? '🕊️ ไปสวรรค์' : walk.destination === 'arrival' ? '⛵ จากท่าเรือไปแท่นตัดสิน' : walk.destination === 'station' ? txf('⚖️ ไป{station}',{station:tx(walk.entry?.name||'สถานที่ลงทัณฑ์')}) : '↩️ กลับคิว', '#f7c371']);
      });
      ctx.restore();
    });
    // ชุด 29C — ยมทูตนำวิญญาณไปตะราง: มารับ → เดินนำหน้า วิญญาณตามติด (ตำแหน่งจริงอยู่ที่ escort.js ที่เดียว)
    if (walk.courier || (walk.escort && actorStanding(g.crewOf(walk.escort.k)))) {
      const pos = escortCrewPosition(walk.courier ? {...walk, escort:{k:walk.courier}} : walk);
      const crew = walk.courier ? {k:walk.courier,glyph:'🦇'} : g.crewOf(walk.escort.k);
      if (pos && crew) {
        spot_(pos.x, pos.y, (CREW_H*characterScale(crew.k)));
        at(depth(pos.x,pos.y,pos.y+1), () => {
          const key = `crew-${crew.k}`;
          shade(pos.x, pos.y, (CREW_H*characterScale(crew.k)), c => {
            if (pos.moving && drawCrewWalk(c, key, pos.x, pos.y, (CREW_H*characterScale(crew.k)), pos.distance, pos.face, pos.direction)) return;
            drawStandee(c, pos.moving ? key : poseOr(`${key}-work`, key), pos.x, pos.y, (CREW_H*characterScale(crew.k)), t,
              crew.glyph || '👹', pos.face, pos.moving);
          });
        });
      }
    }
  }

  // ---- ของที่ตกอยู่บนพื้น ----
  for (const it of g.items.filter(x => !x.from)) at(it.y, () => {
    const def = ITEMS[it.k];
    const p = 0.5 + 0.5 * Math.sin(t / 480 + it.x);
    ctx.fillStyle = `rgba(255,210,120,${0.10 + p * 0.14})`;
    ctx.beginPath(); ctx.arc(it.x, it.y - def.h * 0.35, def.h * 0.75, 0, 7); ctx.fill();
    drawStandee(ctx, def.img, it.x, it.y + Math.sin(t / 480 + it.x) * 3, def.h, t, def.glyph || '🎁');
  });

  // ---- เปรตที่มาก่อกวน ----
  // ปีศาจบนแผนที่เข้าฉากต่อสู้เสมอ; ลูกไฟใช้ได้เฉพาะในฉากต่อสู้
  // ผีวาดทับอาคารเสมอ (แต่ยังอยู่ใต้ตัวเรา) — เจ้าของเจอ 10 ก.ย. 2569 ว่ามันไปยืนหลังอาคาร
  // แล้วหายไปทั้งตัว ทั้งที่เป็นสิ่งเดียวที่ต้องรีบหาให้เจอ
  (rescue ? [] : g.mobs).forEach((m, i) => {
    const visual = mapMobVisual(m), h = visual.h * CHAR_SCALE_MAP;
    spot_(m.x, m.y, h);
    at(depth(m.x,m.y,1e6+m.y), () => {
      if (sel && sel.kind === 'mob' && sel.key === i) overlay(() => ring(ctx, m.x, m.y, t, 28));
      const d = Math.hypot(m.x - g.player.x, m.y - g.player.y);
      const near = d <= MOB.fabReach;
      if (near) {                                       // วงแดงเต้น ๆ บอกว่าเอื้อมถึงแล้ว
        overlay(() => {
          const q = 0.5 + 0.5 * Math.sin(t / 170);
          ctx.strokeStyle = `rgba(224,74,47,${0.55 + q * 0.45})`; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.ellipse(m.x, m.y, 34, 12, 0, 0, 7); ctx.stroke();
        });
      }
      shade(m.x, m.y, h, c => drawMapMob(c, m, visual.key, h, t, g.zone, reduced));
      // เข้าระยะปุ่มสู้แล้ว ui.js วางปุ่มจริงไว้ตรงนี้ทับอยู่ — วาดป้ายซ้ำจะได้ข้อความซ้อนกันสองชั้น
      // จ้างยักษ์ทวารบาลแล้ว ปีศาจเป็นงานของยักษ์ ไม่มีป้ายชวนให้ผู้เล่นเข้าสู้
      if (d <= MOB.fabReach || actorStanding(g.guard)) return;
      overlay(() => tag(ctx, m.x, m.y - h - 8, t,
          [m.eventKey ? '⚔️ กดเพื่อเข้าสู้' : '⚔️ เข้าใกล้เพื่อสู้', '#c8b0a8']));
    });
  });

  // บอสเดินมาท้าสู้; แพ้แล้วเฝ้าสะพาน ชนะแล้วไปยืนที่ท่าเรือให้รีแมตช์/เปลี่ยนโซน
  if (!onStage?.hides('yomathat') && !onStage?.hides('liangang') && g.bossWalk?.kind !== 'final' && !(g.zone==='th'&&g.bossCleared?.th&&!bossGuideWaiting(g)) && !bossGuideDismissed(g) && !bossPierRetired(g) && !(justice?.art?.startsWith('zone-boss')) && (g.bossWalk || g.bossGuarding?.[g.zone] || g.bossCleared?.[g.zone])) {
    const walk = g.bossWalk;
    const motion = walk && bossWalkMotion(walk, Date.now());
    const cleared = !walk && g.bossCleared?.[g.zone];
    const {x, y} = motion || SPOTS.bossPier;
    spot_(x, y, 92 * CHAR_SCALE_MAP * 1.12);
    at(depth(x,y,1e5+y), () => {
      overlay(() => ring(ctx, x, y, t, 32));
      const h = 92 * CHAR_SCALE_MAP * 1.12;
      if(cleared && g.zone==='asia')drawBossArrival(ctx,x,y,h*1.08,t,g.zone,null,reduced);
      else shade(x, y, h, c => drawBossArrival(c, x, y, h, t, g.zone, motion, reduced));
      // N1 (คุณเป้ 16 ต.ค.): ชนะแล้ว = ไม่มีป้ายดำ "คุยกับ…" บนหัว — ปุ่มเหลือง 💬 (ui.js updateBossFab) วางบนหัวแทนตอนเดินเข้าใกล้
      overlay(() => {
        if (!cleared) tag(ctx, x, y - 92 * CHAR_SCALE_MAP * 1.12 - 15, t,
            [walk ? `${g.zoneDef().bossName}เดินมาท้าสู้` : `${g.zoneDef().bossName}เฝ้าสะพาน`, '#f7c371']);
      });
    });
  }

  // T7b-2/5 (Rae 5.5): HOME-67 waits on the pier of Zone 3 (Severin's ship has left) - placeholder drawing until Codex draws char-home67
  if (!onStage?.hides('home67') && ((g.zone === 'west' && g.home67?.phase === 'waiting') || (g.zone === 'cyberhell' && g.home67?.phase === 'harbor' && !g.finalUnderway?.()))) {   // T8a/3: and on the pier of Zone 4 after he has left the team
    const hx = SPOTS.bossPier.x, hy = SPOTS.bossPier.y, hh = 92 * CHAR_SCALE_MAP * 1.12;
    spot_(hx, hy, hh);
    at(depth(hx,hy,1e5+hy), () => { overlay(() => ring(ctx, hx, hy, t, 32)); shade(hx, hy, hh, c => drawStandee(c, 'char-home67', hx, hy, hh, t, '🕵️', 1, false, 'west')); });
  }
  // T8b/6 (Rae R2 D 9.1): the strange worker (Lupin in disguise) stands idle beside the canteen of Zone 4 until he is caught - placeholder drawing until Codex draws char-worker-lupin
  if (g.lupinWorkerOn?.() && !onStage?.hides('lupin')) {
    const { x:lx, y:ly } = g.lupinWorkerPoint(), lh = 92 * CHAR_SCALE_MAP * 1.12;
    spot_(lx, ly, lh);
    at(depth(lx,ly,1e5+ly), () => { overlay(() => ring(ctx, lx, ly, t, 28)); shade(lx, ly, lh, c => drawStandee(c, 'char-worker-lupin', lx, ly, lh, t, '🧢', -1, false, 'cyberhell')); });
  }
  // T6/6 (Rae R2 B 6.6): Cerberus stands by the western gate once he has bowed - no talk (he does not speak), he is not the Guard
  if (g.zone === 'west' && g.cerberusGuarding?.() && !onStage?.hides('cerberus')) {
    const gx = ZONE_ENTRY.gate[0] + 120, gy = ZONE_ENTRY.gate[1] - 96, gh = 150 * CHAR_SCALE_MAP;   // T7/2: bigger and higher - he was a small dot hidden behind the buttons at 390px (T6 note)
    at(depth(gx,gy,1e5+gy), () => { shade(gx, gy, gh, c => { drawStandee(c, 'guard-cerberus-west', gx, gy, gh, t, '🐕', -1, false, 'west'); if (gateControlled(g)) drawControlledMark(c, gx, gy, gh, t, reduced); }); });   // FB3-L4: Cerberus is controlled too
  }

  for (const ev of waitingEvents(g)) if (!onStage?.hidesArt(ev.art)) at(depth(ev.x,ev.y,1e5+ev.y), () => {
    overlay(() => ring(ctx, ev.x, ev.y, t, 28));
    // BL2: PHANTOM-404 stays a black shape on the map until his mask comes off (the same rule as the talk scenes)
    const veiled = ev.art === 'boss-phantom404-cyberhell' && !g.storySeen?.['z4-reveal'] && g.zoneEvents?.cyberhell?.cyberSala !== 'cleared';
    clipActor(ev.x,ev.y,90*CHAR_SCALE_MAP,c=>veiled
      ? drawFigure(c, figureFor('phantom404'), ev.x, ev.y, 66 * CHAR_SCALE_MAP, { veiled, breathe:false })
      : mapStandee(c, ev.art, ev.x, ev.y, 90, t, '⚠️'));
    overlay(() => tag(ctx, ev.x, ev.y - 90 * mapCharK(), t, ['⚠️', '#f7c371']));
  });

  // ชุด 29C ข้อ 9 — event ปีศาจชายแดนบุก (รับทราบแล้ว รอให้ยมบาทเดินไป): เครื่องหมายเรืองแสงที่ประตูชายแดน
  // ลูกศรชี้ลงเด้งอยู่เหนือซุ้มประตู + วงแหวนแดงที่พื้น · หายไปเมื่อสู้เริ่มหรือ event จบ
  if (g.breachMarch?.()) {
    const gx = FRONTIER.x, gy = FRONTIER.y;
    at(1e5 + gy, () => overlay(() => {
      const q = 0.5 + 0.5 * Math.sin(t / 240);
      ctx.save();
      ctx.strokeStyle = `rgba(255,96,72,${0.55 + q * 0.4})`; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(gx, gy, 70 + q * 8, 24 + q * 3, 0, 0, 7); ctx.stroke();
      const bob = Math.sin(t / 200) * 8, ay = gy - 150 + bob;
      ctx.fillStyle = '#ff6a4a'; ctx.strokeStyle = '#2a0c08'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(gx - 11, ay - 13.2); ctx.lineTo(gx + 11, ay - 13.2); ctx.lineTo(gx, ay + 5.5); ctx.closePath();
      ctx.stroke(); ctx.fill();
      ctx.restore();
    }));
  }

  for (const a of westRescueActors(g)) at(depth(a.x,a.y), () => {
    clipActor(a.x,a.y,72*CHAR_SCALE_MAP,c=>mapStandee(c, a.art, a.x, a.y, 72, t, '⚔️'));
    if (a.id === 'rescue:taan') overlay(() => tag(ctx, a.x, a.y-90, t, [tr('west.rescue.approach'),'#f7c371']));
  });

  // ในโซน 4 ทัณฑ์กับพ่อค้ารออยู่หน้าตะรางจนกว่าจะชนะเทวดาผู้คุม
  const runningMerchant = merchantRunMotion(g);
  if (!g.zoneCaptivesFree()) {
    if(layout?.captives){
      const [[ax,ay],[bx,by]]=layout.captives;
      for(const [x,y,key] of [[ax,ay,'crew-taan'],[bx,by,MERCHANT.img]])
        at(depth(x,y),()=>clipActor(x,y,72*CHAR_SCALE_MAP,c=>mapStandee(c,key,x,y,72,t,'🔒')));
      at(depth(ax,ay),()=>{
        ctx.save();ctx.translate((ax+bx)/2-1002,ay-350);
        drawCaptiveLightning(ctx,t);
        if(cyberLit)lateTags.push(()=>tag(ctx,(ax+bx)/2,ay-94,t,['🔒 ช่วยทัณฑ์และพ่อค้า','#f7c371']));
        else tag(ctx,1002,256,t,['🔒 ช่วยทัณฑ์และพ่อค้า','#f7c371']);
        ctx.restore();
      });
    }else at(350, () => {
      mapStandee(ctx, 'crew-taan', 966, 350, 72, t, '🔒');
      mapStandee(ctx, MERCHANT.img, 1038, 350, 72, t, '🔒');
      drawCaptiveLightning(ctx, t);
      tag(ctx, 1002, 256, t, ['🔒 ช่วยทัณฑ์และพ่อค้า', '#f7c371']);
    });
  } else if (!rescue && merchantAvailable(g) && !runningMerchant) {
    spot_(MERCHANT.x, MERCHANT.y, MERCHANT.h * CHAR_SCALE_MAP);
    if (!onStage?.hides('merchant')) at(depth(MERCHANT.x,MERCHANT.y,1e5+MERCHANT.y), () => {
      shade(MERCHANT.x, MERCHANT.y, MERCHANT.h * CHAR_SCALE_MAP, c => mapStandee(c, MERCHANT.img, MERCHANT.x, MERCHANT.y, MERCHANT.h, t, MERCHANT.glyph));
    });
  }

  // N3-MP8: the purple trapezoid that used to stand here ("closed stall" placeholder, drawn by code - no picture) is gone: the owner saw a purple box where the merchant will stand.
  // Only the small tag stays, so the spot is still explained until the merchant arrives; once he has arrived the standee above takes its place (merchantAvailable).
  if(g.zone==='asia'&&!merchantAvailable(g))at(MERCHANT.y,()=>{
    tag(ctx,MERCHANT.x,MERCHANT.y-65,t,['แผงปิด · รอพ่อค้าควันทอง','#d8c9b8']);
  },!!light);
  if (runningMerchant) at(depth(runningMerchant.x,runningMerchant.y), () =>
    clipActor(runningMerchant.x,runningMerchant.y,MERCHANT.h*CHAR_SCALE_MAP,c=>
      drawEventTraveler(c, MERCHANT.img, runningMerchant, MERCHANT.h * CHAR_SCALE_MAP, t, g.zone, reduced, MERCHANT.glyph)));
  const questNpcs=new Map(questMarkers(g).map(p=>[p.npc,p]));
  for(const p of questNpcs.values())if(p.npc==='pit')at(depth(p.x,p.y),()=>{
    // QUEST-DAM-B: the ash pit by the frontier (the feather quest's step 3). A plain dark hollow with a ring of ash - drawn with canvas paths only (no picture exists for it yet).
    ctx.save();ctx.translate(p.x,p.y);
    ctx.fillStyle='rgba(22,18,28,.72)';ctx.beginPath();ctx.ellipse(0,0,64,26,0,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='rgba(188,176,168,.55)';ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(0,0,66,28,0,0,Math.PI*2);ctx.stroke();
    ctx.fillStyle='rgba(120,108,120,.35)';ctx.beginPath();ctx.ellipse(0,-6,38,14,0,0,Math.PI*2);ctx.fill();
    ctx.restore();
    overlay(() => label(ctx,p.name,p.x,p.y+44,11,'#d9cdbf'));
  });
  else if(!['nira','merchant'].includes(p.npc)&&!(p.npc==='guard'?g.guard:g.crew.some(c=>c.k===p.npc)))at(depth(p.x,p.y),()=>{
    clipActor(p.x,p.y,72*CHAR_SCALE_MAP,c=>mapStandee(c,'crew-'+p.npc,p.x,p.y,72,t,'💬'));
  });

  // ---- ยักษ์ทวารบาล (ถ้าจ้างไว้) ----
  // ชุดที่ 10 (ข้อ C1) — ตัดฟีเจอร์ "พายักษ์มาเดินตาม" ออก (คุณเป้สั่ง 25 ก.ย. 2569) ยักษ์ยืน/เดิน
  // ไล่ปราบเปรตแถวหัวสะพานเองเสมอ (g.guard.x/y จาก stepWorld) ไม่มีโหมดตามผู้เล่นอีกต่อไปแล้ว
  if (!rescue && !onStage?.hides('guard') && (actorStanding(g.guard) || g.guard?.teaRest?.phase === 'travel')) {
    const guard = g.guard;
    const motion = actorWalkMotion(guard, t, g.zone);
    const look = chat?.kind === 'guard' && !motion.moving ? chat.other : 0;   // TF1: standing and spoken to - he faces Yama
    const facing = pose => look ? teamFace(look, g.zone, 'guard', pose) : motion.face;
    const h = mapActorHeight('guard');
    const meal = !awaitingWorkerHandoff(guard) && guard.mealSeq;
    const scanAllowed = g.zone === 'cyberhell' && !reduced && !motion.moving && !meal && !guard.teaRest;
    if (!scanAllowed) stopWatsonScan(guard);
    spot_(guard.x, guard.y, h * CHAR_SCALE_MAP);
    at(depth(guard.x,guard.y), () => {
      const mealKey = meal && `crew-guard-${meal.phase}`;
      const hasMealPose = mealKey && img(mealKey, g.zone);
      if (meal && !hasMealPose) overlay(() => mealMark(ctx, guard.x, guard.y - h * CHAR_SCALE_MAP, meal, t));
      if (sel && sel.kind === 'guard') overlay(() => ring(ctx, guard.x, guard.y, t, 34));
      shade(guard.x, guard.y, h * CHAR_SCALE_MAP, c => {
        if (scanAllowed && drawWatsonScan(c, guard, h * CHAR_SCALE_MAP, facing(), t)) return;
        if (meal) {
          mapStandee(c, hasMealPose ? mealKey : GUARD.img, guard.x, guard.y, h, t, '🛡️', look ? facing('eat') : guard.face || motion.face, false, g.zone);
          return;
        }
        if (motion.moving && drawCrewWalk(c, GUARD.img, guard.x, guard.y,
            h * CHAR_SCALE_MAP, motion.distance, motion.face, motion.direction)) return;
        mapStandee(c, GUARD.img, guard.x, guard.y, h, t, '🛡️', facing(), motion.moving);
        if (gateControlled(g)) drawControlledMark(c, guard.x, guard.y, h * CHAR_SCALE_MAP, t, reduced);   // FB3-L4: under the spell until Nira frees him
      });
    });
  }

  // ---- ยมทูตในสังกัด — ยืนประจำจุด/เดินเตร็ดเตร่ (เพิ่ม 6 ก.ย. 2569)
  // เดิมโค้ดขยับ c.x/c.y อยู่ใน stepWorld แต่ไม่มีใครวาด ทีมเลยหายไปทั้งโซน
  const now0 = Date.now();
  for (const c of (rescue ? [] : g.crew)) {
    // T3/1 (G6): one shared rule (crew-presence.js) decides whether this reaper's map body is drawn - cooking / travelling / court / tea rest (G4: the walk to the tea
    // pavilion stays visible) / escorting or fetching a soul / a courier walk all hide the standing body, so a reaper is never drawn twice
    if(!mapBodyDrawn(g,c,{justice}) || onStage?.hides(c.k))continue;
    const crewHeight=CREW_H*characterScale(c.k);
    const motion = actorWalkMotion(c, t, g.zone);
    const look = chat?.kind === 'crew' && chat.key === c.k && !motion.moving ? chat.other : 0;   // TF1: standing and spoken to - he faces Yama
    const facing = pose => look ? teamFace(look, g.zone, c.k, pose) : motion.face;
    spot_(c.x, c.y, crewHeight);
    at(depth(c.x,c.y), () => {
      const base = 'crew-' + c.k;
      const meal = !awaitingWorkerHandoff(c) && c.mealSeq;
      const mealKey = meal && `${base}-${meal.phase}`;
      const hasMealPose = mealKey && img(mealKey,g.zone);
      if (sel && sel.kind === 'crew' && sel.key === c.k) overlay(() => ring(ctx, c.x, c.y, t));
      // ข้อ D คุณเป้เจอ 25 ก.ย. 2569 — ถึงไซต์ก่อสร้างแล้ว (buildK ตั้งอยู่ + สถานีนั้นพ้น buildWait
      // แล้ว คือเลิกเดินและเริ่มลงมือจริง) ยืนสลับท่า work ↔ ยืนเฉย ๆ เป็นจังหวะ ไม่ใช่ยืนนิ่งเป็นหุ่น
      // (ก่อนถึงไซต์ยังเดินอยู่ ไม่เข้าเงื่อนไขนี้ เพราะ st จะยังเป็น buildWait:true)
      const buildingHere = c.buildK && g.stations.some(st => st.def.k === c.buildK &&
        (st.build && !st.buildWait || st.repair && !st.repairWait));
      const working = c.at || c.cook || c.fmWork || (buildingHere && Math.floor(t / 500) % 2 === 0);   // FOREMAN: c.fmWork = Dam cutting thorns / digging shards / selling
      // QUEST-DAM-B: Dam's own drawn carry walks (TH) replace the 🔥💎🍙 marker; he stands with folded arms at the kitchen. Other zones keep the marker and the old poses.
      const damCarry = c.k === 'dam' && c.fmCarry ? (c.fmCarry === 'rice' ? 'rice' : 'walk') : null;   // FB3-O1: every zone (the strips of Zones 2-4 are bound by name; missing = the old marker)
      const damDrawn = !!damCarry && damCarryReady(g.zone, damCarry);
      const damDesk = c.k === 'dam' && !motion.moving && !damCarry && foremanPhase(g) === 'canteen' && img(damSuperviseKey(g.zone));
      shade(c.x, c.y, crewHeight, cx => {
        if (meal) {
          drawStandee(cx, hasMealPose ? mealKey : base, c.x, c.y, crewHeight, t, c.glyph, look ? facing('eat') : c.face || motion.face);
          return;
        }
        if (damDrawn && drawDamCarry(cx, c, g.zone, damCarry, t, crewHeight, motion.moving)) return;
        if (damDesk) { drawStandee(cx, damSuperviseKey(g.zone), c.x, c.y, crewHeight, t, c.glyph, facing('supervise')); return; }
        const cookingPose = c.cook && !motion.moving && g.zone==='th' && img(base+'-cook');
        if (cookingPose) { drawStandee(cx, base+'-cook', c.x, c.y, crewHeight, t, c.glyph, facing('work')); return; }
        const animated = !buildingHere && motion.moving &&
          drawCrewWalk(cx, base, c.x, c.y, crewHeight, motion.distance, motion.face, motion.direction);
        const idle=c.k==='nira'&&!working&&!motion.moving;
        if(idle)drawContactShadow(cx,c.x,c.y,crewHeight);
        const idleNira=idle&&drawAnimatedSprite(cx,'nira:'+g.zone,'idle',c.x,c.y,crewHeight,t,-motion.face);   // E8: the idle pictures face left natively (face > 0 = looks right, like her walk)
        const standKey = working && !motion.moving ? poseOr(base + (buildingHere ? '-build-work' : '-work'), base) : base;
        if (!animated&&!idleNira) drawStandee(cx, standKey,
          c.x, c.y, crewHeight, t, c.glyph, facing(standKey === base ? '' : 'work'), motion.moving && !buildingHere,null,!idle);
      });
      overlay(() => {
        if(c.cook && (g.zone!=='th'||motion.moving))label(ctx,'🍙',c.x,c.y-crewHeight-8,14);
        if(c.fmCarry&&!damDrawn)label(ctx,{rice:'🍙',wood:'🔥',shards:'💎'}[c.fmCarry]||'📦',c.x,c.y-crewHeight-8,14);   // FOREMAN: what Dam is carrying (the drawn carry walk shows it itself)
        const restCount = Number.isFinite(g.niraRest?.remaining) ? ' ' + g.niraRest.remaining : '';
        mapName(ctx, c.k === 'nira' && g.niraRest ? `${txName(c.name)} · 💊 ${tx('พักฟื้น')}` + restCount : c.name, c.x, c.y + 10, 'rgba(255,225,195,.72)');
        if (meal && !hasMealPose) mealMark(ctx, c.x, c.y - crewHeight, meal, t);
        if (c.morale < 35) label(ctx, '💤', c.x + crewHeight * 0.32, c.y - crewHeight + 6, 16);
        if (!c.self && (c.hunger ?? 100) <= 0) hungerMark(ctx, c.x, c.y - crewHeight - 6);   // FB2-6: small hunger icon over the head (no banner)
      });
    });
  }
  const camp = finalRestSpot(g);
  if (camp) at(camp.y, () => {
    mapStandee(ctx, ITEMS.tea.img, camp.x, camp.y, 50, t, '🍵');
    label(ctx, 'ค่ายพัก · นอนฟื้นบารมี', camp.x, camp.y + 15, 11, '#f7c371');
  });
  // ผู้ท้าชิงยืนห่างกันแค่ 80px (และไล่ลงทีละ 20px) แต่ป้ายชื่อยาวกว่านั้น → ตัวคี่วางป้ายไว้เหนือหัว ตัวคู่ไว้ใต้เท้า
  // ตัดสินจากตำแหน่ง x (คงที่แม้ตัวก่อนหน้าถูกปราบไปแล้ว) · ตัดคำว่า "รอ" ออก (ป้ายสีเทา = ยังไม่ถึงคิว)
  for (const a of finalEventActors(g)) {
    if (onStage?.hidesArt(a.art, a.sourceZone)) continue;
    const walk = a.id === 'boss' && g.bossWalk?.kind === 'final' ? g.bossWalk : null;
    const motion = walk && bossWalkMotion(walk, Date.now());
    const {x, y} = motion || a;
    at(depth(x,y), () => {
      const arrival = g.finalEventState();
      if (arrival.presentation === 'warp') {
        ctx.save(); drawArrivalWarp(ctx, a, arrival.warpElapsed || 0);
        ctx.globalAlpha = Math.min(1, (arrival.warpElapsed || 0) / 900);
      }
      const h = 78 * CHAR_SCALE_MAP;
      shade(x, y, h, c => motion
        ? drawBossArrival(c, x, y, h, t, g.zone, motion, reduced)
        : drawStandee(c, a.art, x, y, h, t, a.reinforcement ? '🛡️' : '⚔️', 1, false, a.sourceZone));
      const above = !a.reinforcement && Math.round((x - 1110) / 80) % 2 === 1;
      overlay(() => mapName(ctx, `${txName(a.name)}${a.reinforcement || !a.enabled ? '' : ' · '+tx('พร้อมสู้')}`, x, above ? y - 78 * CHAR_SCALE_MAP - 6 : y + 10, a.enabled ? '#f7c371' : '#ddd'));
      if (arrival.presentation === 'warp') ctx.restore();
    });
  }
  for (const a of devaMapActors(g)) if (!onStage?.hidesArt(a.art, a.sourceZone)) at(depth(a.x,a.y), () => {
    shade(a.x, a.y, 100 * CHAR_SCALE_MAP, c => drawEventTraveler(c, a.art, a, 100 * CHAR_SCALE_MAP, t, a.sourceZone, reduced, '🕊️'));
    overlay(() => { if (a.enabled) label(ctx, a.label, a.x, a.y + 18, 12, '#f7c371'); });
  });
  // ---- ตัวเรา — เดินไปไหนก็ได้ ----
  const P = g.player;
  if (lastHeroActor !== P || lastHeroZone !== g.zone) {
    lastHeroActor = P; lastHeroZone = g.zone;
    lastHeroX = NaN; lastHeroY = NaN; heroMovingUntil = 0; heroWalkDistance = 0; heroDirection = 'down';
  }
  if (Number.isFinite(lastHeroX)) {
    const moved = Math.hypot(P.x - lastHeroX, P.y - lastHeroY);
    if (moved > 0.15) {
      if (moved < 30) {
        heroWalkDistance += moved;
        heroDirection = walkDirection(P.x - lastHeroX, P.y - lastHeroY, heroDirection);
      }
      heroMovingUntil = t + 120;
    }
  }
  lastHeroX = P.x; lastHeroY = P.y;
  if (chat && t >= heroMovingUntil) { P.face = chat.hero; heroDirection = chat.hero < 0 ? 'left' : 'right'; }   // TF1: he turns to whom he speaks, and stays turned
  if (P.tx != null) {                          // จุดหมายที่คลิกไว้
    overlay(() => {
      const q = 0.5 + 0.5 * Math.sin(t / 200);
      ctx.strokeStyle = `rgba(255,210,140,${0.35 + q * 0.35})`; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(P.tx, P.ty, 10 + q * 5, 0, 7); ctx.stroke();
    });
  }
  // ตัวเราวาดท้ายสุดเสมอ — เจ้าของสั่ง 10 ก.ย. 2569 ว่าเดินไปตรงไหนก็ต้องเห็นตัวเอง
  // (บันไดกับพญานาคของหอทะเบียนกินพื้นที่ลงมาเยอะ ยืนตรงนั้นแล้วหายไปทั้งตัว)
  // ตัวละครอื่นกับอาคารยังเรียงตามพิกัด y กันเองเหมือนเดิม
  const paintHero=(c,shadow=true)=>{
    if(shadow)light?.underHero?.(c,P.x,P.y,HERO_H);
    if (ringing) {
      heroDirection = 'right';
      const reach = Math.max(0,Math.min(1,g.bellCall.elapsed/BELL_CONTACT_MS,(720-sinceStrike)/260));
      const blend = reach*reach*(3-2*reach);
      drawBellReach(c,P,bell,sinceStrike,swing,reduced,blend,g.outfit || g.zone);
      c.save();
      c.translate(P.x,P.y); c.rotate(reduced ? 0 : .045*blend); c.translate(-P.x,-P.y);
      // Frame zero leaves the far hand free. The live arm above follows the
      // clapper every repaint, including between the recorded pull poses.
      const book = blend>0 && forgePose(g.outfit||g.zone,'ring','right',0);
      if (book) {
        if (shadow) drawContactShadow(c,P.x,P.y,HERO_H);
        drawForge(c,book,P.x,P.y,HERO_H);
      } else drawHeroWalk(c,P.x,P.y,HERO_H,0,1,heroDirection,false,t,shadow);
      c.restore();
      return;
    }
    const swinging = g.swingUntil && Date.now() < g.swingUntil;
    const walking = t < heroMovingUntil;
    if (swinging && !reduced) {
      const pose=forgePose(g.outfit||g.zone,'slash',forgeSide(P.face),580-(g.swingUntil-Date.now()),g.weapons?.equipped);
      if (pose) {
        if(shadow)drawContactShadow(c,P.x,P.y,HERO_H);
        drawForge(c,pose,P.x,P.y,HERO_H);
        return;
      }
    }
    const gait=walking && P.tx!=null && !reduced?'run':walking;
    if (!swinging && drawHeroWalk(c, P.x, P.y, HERO_H, walking ? heroWalkDistance : 0, P.face, heroDirection,gait,undefined,shadow)) return;
    drawStandee(c, swinging ? poseOr('hero-yama-atk', 'hero-yama') : 'hero-yama',
                P.x, P.y, HERO_H, t, '👑', P.face, walking && !swinging,null,shadow);
  };
  // The pier is in front of the roots. Keep the raised hand and cord visible.
  if (ringing && !g.mapTravel && !onStage) at(Infinity, () => paintHero(ctx));
  else if(!g.mapTravel && !onStage)at(isTownZone(g.zone) ? depth(P.x,P.y) : Infinity, () => {
    if (light && !cyberLit && actorInView(P.x,P.y,HERO_H)) clipActor(P.x,P.y,HERO_H,paintHero);
    else shade(P.x, P.y, HERO_H, paintHero);
  });
  if (onStage) drawStagePeople(onStage, { g, ctx, t, at, depth, shade, spot_, overlay, HERO_H, CREW_H, reduced, mapName, drawDais:!!drawDais });
  else { drawDeparture(ctx, t, at); spot_(P.x, P.y, HERO_H); }

  if(g.mapTravel)at(g.mapTravel.waterY+20,()=>drawMapTravel(ctx,g,t,CREW_H));
  // วาดทั้งชั้นเรียงจากหลังมาหน้า — ฐานอยู่สูงกว่า (y น้อยกว่า) คืออยู่ไกลกว่า วาดก่อน
  const cast=(x,y,h)=>light?light.shadow(x,y,h,drawActorShadow):drawActorShadow(ctx,x,y,h);
  for (const [ax, ay, ah] of actorSpots) {
    if(drawDais && daisFloorAt(ax,ay,g.zone,TOWN_DAIS)){
      // Equal sort keys keep this after the floor and before its occupants.
      at(daisDepthY(g.zone),()=>cast(ax,ay,ah));
    }else cast(ax,ay,ah);
  }
  // Stable sort: the last world pass follows all scenery and actors, just
  // before the occlusion hint and the late UI.
  if (light) at(Infinity, () => light.finish(HERO_H));
  if(projection&&!g.mapTravel&&!onStage&&actorInView(P.x,P.y,HERO_H))at(Infinity,()=>{
    const alpha=ringing ? 0 : projection.silhouette(P.x,P.y,HERO_H,t);
    if(alpha){
      ctx.save();ctx.globalAlpha=alpha;
      light?.underSilhouette(P.x,P.y,HERO_H);
      paintHero(ctx,false);ctx.restore();
    }
  });
  if(flames)at(Infinity,()=>{
    flames.forEach(fn=>fn());
    if(latePlots.length)drawTownGround(ctx,g,t,latePlots);
  });
  for (const st of g.stations) { const b = stationFire(g, st); if (b) drawFireGroundGlow(ctx, b.box, b.level, reduced || g.paused ? 0 : t, b.seed); }   // FB7 GU2: the fire lights the ground round the building
  layer.sort((a, b) => a.y - b.y).forEach(o => o.fn());
  lateTags.forEach(fn => fn());
  if(town&&archiveHouse&&!light)drawTownHouseLights(ctx,t,reduced);
  if(town)drawTownNightEffects(ctx,t,reduced,!light);
  if(town&&cityFireOn(g))drawCityFire(ctx,g,t,reduced||!!g.paused,SCENE.w,SCENE.h);   // FB3-L5: the seized city burns (code effect, gone when the lord is freed)

  // ---- พญายมมาปรากฏบนบัลลังก์ตอนออกความเห็น ----
  if (!rescue && g.bossUntil && t < g.bossUntil) {
    if (g.zone === 'west' && town) {
      const ruler = img('hero-boss-seated'), dais = img('town-judgment-th');
      if (ruler && dais) {
        // Seat at 39% of the dais canvas; sprite hips at 70% of its canvas.
        // Keep a seated ruler fixed to the stone seat (no standee bob or floor shadow).
        const h = TOWN_DAIS.w * .2085;
        const daisH = TOWN_DAIS.w * dais.naturalHeight / dais.naturalWidth;
        const seatY = TOWN_DAIS.y - daisH * .61;
        ctx.drawImage(ruler, TOWN_DAIS.x - h / 2, seatY - h * .70, h, h);
      }
    } else drawStandee(ctx, 'hero-boss', SPOTS.throne.x, SPOTS.throne.y, 92 * CHAR_SCALE_MAP * 1.2, t, '👹');
  }

  if(town&&(g.zone==='cyberhell'||g.zone==='west'))drawMapAmbientOver(ctx,g.zone,ambientTime,SCENE.w,SCENE.h,reduced||!!g.paused);   // Z4-RAIN / E7 zone 3 snow: over every sprite (buildings, trees, people), under the cloud shadows
  drawMapWeather(ctx,{zone:g.zone,time:ambientTime,paused:g.paused,W:SCENE.w,H:SCENE.h,reduced,townShadows:town&&g.zone!=='th'&&!zone234ShadowsOff(),
    labels:weatherLabels,sources:town&&g.zone==='th' ? [
      ...g.stations.filter(st=>st.def.k==='krata'&&!st.build).map(st=>
        [st.def.bx,st.def.by-st.def.bw*.45]),
      ...TOWN_PROP_SITES.filter(p=>p.kind==='torch').map(p=>{
        const art=townPropArt(p,sceneryTree,sceneryWaterfall,img);
        const h=art?p.w*art.naturalHeight/art.naturalWidth:(p.h||p.w);
        return [p.x,p.y-h*.85+9];
      }),
    ]:[]});

  // บทพูดวาดทีหลังทั้งหมด จะได้ไม่โดนตัวละครตัวอื่นทับ
  // ยกสูงกว่าหัวพอสมควร เพราะช่วง y-CH-8 เป็นที่ของหมุด 📜 (ชั้น HTML ใน ui.js)
  const placedBubbles = [];
  // TK3b: กล่องคุยเปิด = ไม่วางบทพูดบนหัว · bark ที่ค้างอยู่ถูกล้างทิ้ง (ปิดกล่องแล้วไม่โผล่ย้อนหลัง)
  const talking = isTalkBoxOpen();
  for (const c of (rescue ? [] : g.crew)) {
    if (talking) { if (c.say) { c.say = null; c.sayUntil = 0; } continue; }
    if (c.x != null && c.say && now0 < c.sayUntil) bubble(ctx, `${txName(c.name)}: ${tx(c.say)}`, c.x, c.y - CREW_H * characterScale(c.k) - 18, BUBBLE_SCALE, placedBubbles);
  }


  // ---- ลูกไฟที่เพิ่งฟาด ----
  const now = Date.now();
  g.fxHits = g.fxHits.filter(f => now - f.t < 620);
  for (const f of g.fxHits) {
    const k = (now - f.t) / 620;
    ctx.save(); ctx.globalAlpha = 1 - k;
    drawStandee(ctx, 'fx-fireball', f.x, f.y - 30 - k * 26, 54 + k * 40, t, '🔥');
    ctx.restore();
  }

  // ---- ป้ายวงกลมบอกว่าสถานีไหนมีวิญญาณอยู่กี่ดวง ----
  // เจ้าของสั่ง 9 ก.ย. 2569: บนแผนที่ไม่ต้องเห็นตัววิญญาณแล้ว เห็นแค่ไอคอนกับจำนวน
  // อยากดูของจริงให้กดเข้าไปในสถานี (ป๊อปอัปมีฉากของหลังนั้นเอง)
  for (const st of g.stations) {
    if (st.build || !st.slots.length) continue;
    if (!rescue) soulBadge(ctx, g, st, frozen ? soulTime : t, sel);
    if (!rescue && frozen) { const [x,y] = badgePos(st.def); tag(ctx,x,y-BADGE_R-18,0,['!!!','#ff9a7a']); }
  }

  if (spot) buildPrompt(ctx, spot, t, g);

  if (bg && isTownZone(g.zone)) drawTownForeground(ctx,bg,!!archiveHouse);
  // FB-UI 7: the town vignette is pinned to the screen (a CSS gradient over the canvas; canvas blit only when that element is absent), not a rectangle in the world's corner
  if (isTownZone(g.zone)) { if (!vignetteOverlay(ctx.canvas)) drawScreenVignette(ctx); }
  else drawVignette(ctx, SCENE.w, SCENE.h);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

/** L1: soft contact shade under a building's measured ground band (town map only). */
function drawStationAO(ctx, def) {
  if (def.bx == null) return;
  const f = footOf(def) || [def.bx - def.bw * .32, def.by - def.bw * .05, def.bx + def.bw * .32, def.by];
  const rx = (f[2] - f[0]) / 2 * 1.08;
  drawContactAO(ctx, (f[0] + f[2]) / 2 + 4, f[3] - 2, rx, Math.max(10, rx * .22));
}

// Town vignette: a CSS overlay (#map-vignette in index.html, geometry kept in sync by ui.js) owns it in the browser; the canvas blit is only the fallback
// when that element does not exist (tests / other hosts).
const vignetteOverlay = cv => !!cv?.parentElement?.querySelector?.(':scope > #map-vignette');

/** Depth (world y) at which the judgement dais is drawn in the actor layer: the back rail line of its traced geometry. */
export function daisDepthY(zone) {
  const rail=DAIS_GEOMETRY[zone]?.rail;
  return daisWorldPoint([768,rail?Math.min(...rail.map(p=>p[1])):245],TOWN_DAIS)[1];
}

/** อาคารหนึ่งหลังบนแผนที่ — รวมนั่งร้านตอนกำลังสร้าง และไฟไหม้ตอนผีมาเผา */
/** N3b: a station drawn mirrored in the zone 2 city carries its scaffold and its flames to the mirrored side (other zones keep theirs as they were). */
const mirrored = (g, d) => !!d.flip && g.zone === 'asia';
// Apply the light only to the building sprite, at its normal depth (including cached rasters).
function drawMapBuilding(ctx, def, t, cacheRaster, hovered) {
  if (!hovered) return drawBuilding(ctx, def, t, UI_SCALE_MAP, cacheRaster);
  ctx.save();
  ctx.filter = 'brightness(1.24) saturate(1.12) drop-shadow(0 0 4px #ffe492)';
  ctx.shadowColor = '#ffb52c';
  ctx.shadowBlur = 16;
  drawBuilding(ctx, def, t, UI_SCALE_MAP, cacheRaster);
  ctx.restore();
}
// Register only the frames actually drawn. A crane can hide Yama
// even though the plot stays walkable during construction.
function projectConstruction(view) {
  return (ctx, d, p, t, zone) => drawSheet(ctx, d, p, t, zone, (image, box) => {
    const {x,y,w,h}=box, k=CONSTRUCTION_SCALE, foot=d.by+CONSTRUCTION_DROP;
    view.sprite({...box,x:d.bx+(x-d.bx)*k,y:foot+(y-d.by)*k,w:w*k,h:h*k},foot,image);
  });
}

/** FB7 GU2: what burns on this station right now (the damage of the demons, or the prison-break event), and on which picture */
function stationFire(g, st) {
  if (st.build) return null;
  const prison = st.def.k === 'tarang' && prisonEventBurning(g);
  const level = prison ? { flame:1, smoke:1, damage:1 } : fireLevel(st);
  if (!(level.flame > 0 || level.smoke > 0)) return null;
  const box = stationBox(st.def);
  return box && { box, level, seed:(st.def.bx + st.def.by) % 97 };
}

function drawStation(ctx, g, st, t, reduced, hovered, overlay, scaffoldView, drawConstruction, frontFire) {
  const d = st.def;
  if (st.build) {                                   // กำลังก่อสร้าง — นั่งร้าน + แถบเวลา
    const left = st.workerWork?st.workerWork.remaining:Math.max(0, st.build - Date.now());
    const p = 1 - left / BUILD_TIME;
    const bw = d.bw || 200, im = img('st-building');
    // FB3-MP8 (owner map11): the animation was bigger than the building and stood up on the cliff wall - draw it CONSTRUCTION_SCALE of its size around the foot point and CONSTRUCTION_DROP world units lower (a transform: the sheet geometry in construction-sheets.js is unchanged)
    ctx.save(); ctx.translate(d.bx, d.by + CONSTRUCTION_DROP); ctx.scale(CONSTRUCTION_SCALE, CONSTRUCTION_SCALE); ctx.translate(-d.bx, -d.by);
    if (mirrored(g, d)) { ctx.translate(d.bx, 0); ctx.scale(-1, 1); ctx.translate(-d.bx, 0); }   // N3b: a mirrored zone 2 plot is built mirrored too (crane on the other side), about the same foot
    const drewConstruction = drawConstruction(ctx, d, p, t, g.zone);
    ctx.restore();
    if (drewConstruction) { /* Z1-V5-FX3: animated crane + posts + scaffold sheets (img/construction/<zone>/) */ }
    else if (im) {
      const bh = bw * im.naturalHeight / im.naturalWidth;
      ctx.drawImage(im, d.bx - bw / 2, d.by - bh, bw, bh);
      if(scaffoldView)scaffoldView.sprite({x:d.bx-bw/2,y:d.by-bh,w:bw,h:bh},d.by+CONSTRUCTION_DROP,im);
    }
    else drawBuilding(ctx, d, t, UI_SCALE_MAP);
    // FB3-MP1 / MP8 (owner map2 map9 map11): the bar and its sign are about 40 % smaller (bar 72 x 7, sign 7) and sit just under the (lowered) scaffold
    overlay(() => {
      const W = BUILD_BAR_W * UI_SCALE_MAP, BH = BUILD_BAR_H * UI_SCALE_MAP, bx = d.bx - W / 2, by = d.by + CONSTRUCTION_DROP + 6;
      ctx.fillStyle = 'rgba(0,0,0,.74)'; rr(ctx, bx, by, W, BH, BH / 2); ctx.fill();
      ctx.fillStyle = '#d4a355';        rr(ctx, bx, by, W * Math.max(0.02, p), BH, BH / 2); ctx.fill();
      // FB-UI 2 (owner 10 Nov): small sign, and while nobody has reached the site yet it just says "กำลังก่อสร้าง" (no waiting-for-name text)
      label(ctx, st.workerWork ? `${tx('🏗️ กำลังก่อสร้าง')} ${Math.round(p*100)}%` : st.buildWait ? '🏗️ กำลังก่อสร้าง' : `${tx('🏗️ กำลังก่อสร้าง')} ${Math.round(Math.max(0, p) * 100)}%`, d.bx, by - 8, BUILD_LABEL_SIZE, '#ffe7c4', 3);
    });
    return;
  }
  drawMapBuilding(ctx, d, t, isTownZone(g.zone), hovered);
  // FX5 (owner 23:40): the canteen carries no map label (the painted building says what it is); its button / interaction are unchanged
  const prisonFire = d.k === 'tarang' && prisonEventBurning(g);
  const fireTime = reduced || g.paused ? 0 : t;
  // FB7 GU2: drawn with the building, at its depth - whoever stands in front of the building stays in front of its flames
  const burning = stationFire(g, st);
  if (burning) {
    const draw=()=>drawBuildingFire(ctx, burning.box, burning.level, fireTime, burning.seed);
    if(frontFire)frontFire.push(draw);
    else draw();
  }
  if (st.repair) {
    overlay(() => {
      const builder = g.crew.find(c => c.buildK === d.k);
      label(ctx, st.workerWork?`${tx('🔧 คนงานกำลังซ่อม')} ${Math.round((1-st.workerWork.remaining/REPAIR_TIME)*100)}%`:st.repairWait ? txf('🔧 รอ{name}เดินมาซ่อม',{name:txName(builder?.name || 'ทัณฑ์')})
        : `${tx('🔧 กำลังซ่อม')} ${Math.round(Math.max(0, 1 - (st.repair - Date.now()) / REPAIR_TIME) * 100)}%`,
        d.bx, d.by + (st.fire > 0 ? 46 : 34), MAP_NAME_SIZE, '#ffe7c4', 3);   // under the damage bar while there is one
    });
  }
  if (st.fire > 0) {
    overlay(() => {
      const q = 0.5 + 0.5 * Math.sin(fireTime / 150);
      ctx.save(); ctx.globalAlpha = 0.55 + q * 0.45;
      label(ctx, '⚠️', d.bx, (topOf(d) ?? d.by - (d.bw || 180)) - 18, 34, '#ff6a4a');
      ctx.restore();
      const W = 110 * UI_SCALE_MAP, bx = d.bx - W / 2, by = d.by + 24;
      ctx.fillStyle = 'rgba(0,0,0,.7)'; rr(ctx, bx, by, W, 8 * UI_SCALE_MAP, 4); ctx.fill();
      ctx.fillStyle = '#ff6a4a';        rr(ctx, bx, by, W * (st.fire / 100), 8 * UI_SCALE_MAP, 4); ctx.fill();
    });
  }
}

/** ป้ายวงกลม "มีวิญญาณอยู่กี่ดวง" เหนือสถานี — กดแล้วเปิดป๊อปอัปของสถานีนั้น
 *  วงแหวนรอบนอกคือความคืบหน้าของดวงที่ใกล้ครบวาระที่สุด */
export const BADGE_R = 27 * UI_SCALE_MAP;
/** จุดที่ป้ายวงกลมลอยอยู่ — ทั้งตอนวาดและตอนเช็คคลิกต้องใช้ตัวนี้ตัวเดียวกัน */
export function badgePos(def) {
  const top = topOf(def);
  const y = top != null ? top - BADGE_R - 6 : (def.by ?? def.y) - (def.bw || 180) * 0.5 - 30;
  return [def.bx ?? def.x, Math.max(BADGE_R + 4, y)];
}
function soulBadge(ctx, g, st, t, sel) {
  const d = st.def;
  const [x, y] = badgePos(d);
  const front = st.slots.reduce((a, b) => (a && a.progress / a.need > b.progress / b.need ? a : b), null);
  const p = front ? Math.min(1, front.progress / front.need) : 0;
  const im = img(soulKey(st.slots[0].soul.sp || 7)) || img('spirit7');
  const bob = Math.sin(t / 620) * 2.5;
  const cy = y + bob;

  ctx.save();
  ctx.beginPath(); ctx.arc(x, cy, BADGE_R, 0, 7);
  ctx.fillStyle = 'rgba(18,8,13,.92)'; ctx.fill();
  ctx.save(); ctx.clip();
  if (im) ctx.drawImage(im, x - BADGE_R, cy - BADGE_R - 4, BADGE_R * 2, BADGE_R * 2 + 8);
  else { ctx.fillStyle = '#bfe9ff'; ctx.font = '26px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('👻', x, cy + 9); }
  ctx.restore();
  ctx.strokeStyle = 'rgba(212,163,85,.9)'; ctx.lineWidth = 2.5; ctx.stroke();

  // วงแหวนคืบหน้า
  ctx.beginPath(); ctx.arc(x, cy, BADGE_R + 4, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2);
  ctx.strokeStyle = d.fx === 'fx-ice' ? '#8fd8ff' : '#ff9d3a'; ctx.lineWidth = 4; ctx.stroke();

  // จำนวนดวง
  const n = st.slots.length;
  ctx.beginPath(); ctx.arc(x + BADGE_R - 2, cy + BADGE_R - 6, 13 * UI_SCALE_MAP, 0, 7);
  ctx.fillStyle = '#7d2f2a'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,225,195,.85)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.restore();
  label(ctx, `${n}`, x + BADGE_R - 2, cy + BADGE_R - 5, 15, '#ffe7c4');
  if (sel && sel.kind === 'station' && sel.key === d.k) ring(ctx, x, cy + BADGE_R + 8, t, 30);
}

/** สถานีที่ยังไม่ได้สร้าง ซึ่งยมบาทยืนอยู่ใกล้พอจะสร้างได้
 *  วัดจาก "จุดยืนของผู้คุม" (def.x,def.y) ไม่ใช่กรอบ hit — เพราะบางกรอบ (ลานตรากตรำ)
 *  พื้นข้างในเป็นหลุมลาวาที่เหยียบไม่ได้ ถ้าใช้กรอบจะเข้าไปยืนสร้างไม่ได้เลย
 *  ใกล้หลายอันพร้อมกันก็เอาอันที่ใกล้ที่สุด */
export const BUILD_REACH = 150;
export function nearBuild(g, x, y) {
  let best = null, bd = BUILD_REACH;
  for (const d of STATIONS) {
    if (g.stations.some(s => s.def.k === d.k)) continue;
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist < bd) { bd = dist; best = d; }
  }
  return best;
}

/** กรอบจริงของป้าย "กดเพื่อสร้าง" ที่ลอยเหนือหัวตัวละคร — แยกออกมาให้ buildPrompt() (วาด)
 *  กับ hitBuildPrompt() (เช็คคลิก ใน ui.js) ใช้สูตรเดียวกันเป๊ะ ไม่มีทางเพี้ยนจากกัน
 *  (ชุดที่ 10 คุณเป้ 25 ก.ย. 2569 ข้อ E3 — เดิมกรอบคลิกจริงคือ def.hit ที่ระดับพื้น แต่ป้ายลอยอยู่
 *  เหนือหัวตัวละคร cy = def.y-122 ซึ่งบางหลัง (โดยเฉพาะหลังเตี้ย/แคบ) ป้ายลอยพ้นกรอบ def.hit ไปเลย
 *  ผู้เล่นเห็นป้าย "กดตรงนี้" แล้วกดตรงป้ายจริง ๆ แต่กรอบคลิกจริงอยู่คนละที่ กดเท่าไหร่ก็ไม่ติด) */
/** P1: ข้อความป้ายสร้าง — ล็อกอยู่ / แนะนำถัดไป / ปกติ · ใช้ร่วมกันทั้งวาดและเช็คคลิก */
function promptInfo(g, def, afford) {
  const locked = !!g?.buildLocked?.(def.k), rec = !locked && g?.recommendedBuild?.() === def.k;
  const l1 = `${rec ? '★ ' : ''}${def.glyph} ${tx(def.name)}`;
  const l2 = locked ? '🔒'
    : afford ? txf('⚒ กดตรงนี้เพื่อสร้าง — {cost} เบี้ยกรรม',{cost:def.cost}) : txf('🔒 ต้องมี {cost} เบี้ยกรรม',{cost:def.cost});
  return { l1, l2, locked, rec, afford };
}

function buildPromptRect(ctx, def, info) {
  const cx = def.x, cy = Math.max(46, (topOf(def) ?? def.by - def.bw) - 40 * UI_SCALE_MAP);
  const { l1, l2 } = info;
  ctx.font = `700 ${BUILD_PROMPT_L1 * UI_SCALE_MAP}px "IBM Plex Sans Thai","Apple Color Emoji",sans-serif`;
  const w1 = ctx.measureText(l1).width;
  ctx.font = `600 ${BUILD_PROMPT_L2 * UI_SCALE_MAP}px "IBM Plex Sans Thai","Apple Color Emoji",sans-serif`;
  const w2 = ctx.measureText(l2).width;
  const w = Math.max(w1, w2) + 14 * UI_SCALE_MAP, h = BUILD_PROMPT_H * UI_SCALE_MAP;
  const bx = Math.max(6, Math.min(SCENE.w - w - 6, cx - w / 2)), by = cy - h / 2;
  return { bx, by, w, h };
}

/** ป้าย "กดเพื่อสร้าง" ที่โผล่เฉพาะตอนยมบาทยืนอยู่ในเขตนั้น */
function buildPrompt(ctx, def, t, g) {
  // MP2: outline only the ground band. def.hit still governs proximity and clicks.
  const [x1, y1, x2, y2] = footOf(def) || [def.bx - def.bw * .32, def.by - def.bw * .16, def.bx + def.bw * .32, def.by];
  const q = 0.5 + 0.5 * Math.sin(t / 420);
  const info = promptInfo(g, def, g.coin >= def.cost);
  const { locked, rec, afford } = info;

  // เส้นประวิ่งรอบเขต บอกว่าอาคารจะลงตรงไหน — ล็อกอยู่ = หรี่ลง ไม่วิ่ง · แนะนำ = สว่างกว่าปกติ
  ctx.save();
  ctx.strokeStyle = locked || !afford ? 'rgba(255,105,88,.86)' : `rgba(255,205,120,${(rec ? 0.45 : 0.28) + q * (rec ? 0.45 : 0.30)})`;
  ctx.lineWidth = rec ? 3.5 : 2.5; ctx.setLineDash([11, 9]); ctx.lineDashOffset = locked ? 0 : -t / 55;
  rr(ctx, x1, y1, x2 - x1, y2 - y1, Math.min(10, (y2 - y1) / 2)); ctx.stroke();
  ctx.restore();

  // FB2-7: a locked site shows one padlock on the ground (town-map.js) - no name/lock box over it
  if (locked) return;
  const { bx, by, w, h } = buildPromptRect(ctx, def, info);
  ctx.fillStyle = locked ? 'rgba(18,8,13,.8)' : 'rgba(18,8,13,.93)'; rr(ctx, bx, by, w, h, 10); ctx.fill();
  ctx.strokeStyle = locked ? 'rgba(120,100,92,.6)' : afford ? `rgba(212,163,85,${0.60 + q * 0.40})` : 'rgba(150,116,96,.65)';
  ctx.lineWidth = 2; ctx.stroke();
  label(ctx, info.l1, bx + w / 2, by + BUILD_PROMPT_H * .32 * UI_SCALE_MAP, BUILD_PROMPT_L1, locked ? '#b09a92' : '#ffe7c4', 4);
  label(ctx, info.l2, bx + w / 2, by + BUILD_PROMPT_H * .72 * UI_SCALE_MAP, BUILD_PROMPT_L2, locked ? '#b09a92' : afford ? '#d4a355' : '#b09a92');
}

/** คลิกโดนป้าย "กดเพื่อสร้าง" ของ def ไหม — ใช้กรอบเดียวกับที่วาดจริงเป๊ะ (buildPromptRect ข้างบน)
 *  afford ไม่ผลต่อขนาดกรอบจริง (ข้อความสองแบบยาวใกล้กัน) ใส่ true ไปตรง ๆ ได้เสมอ · g ทำให้ล็อก/แนะนำนับด้วย */
export function hitBuildPrompt(ctx, def, sx, sy, g) {
  if (g?.buildLocked?.(def.k)) return false;   // FB2-7: a locked site draws no prompt box, so it has nothing to click
  const { bx, by, w, h } = buildPromptRect(ctx, def, promptInfo(g, def, g?.coin >= def.cost));
  return sx >= bx && sx <= bx + w && sy >= by && sy <= by + h;
}

/** บทพูดสั้น ๆ ลอยเหนือหัว — FB2-4: ทุกตัวขนาดเดียวกัน (BUBBLE_SCALE) กึ่งกลางเหนือหัว หางชี้หัว ไม่ล้นขอบฉาก
 *  และไม่ทับกัน: ถ้าชนกล่องที่วาดไปแล้วในเฟรมนี้ ยกขึ้นทีละชั้น (placed = กล่องที่วาดแล้ว) */
const BUBBLE_SCALE = .74;
function bubble(ctx, text, x, y, scale = .74, placed = []) {   // .74 = BUBBLE_SCALE
  ctx.save();
  ctx.font = `600 ${MAP_NAME_SIZE * UI_SCALE_MAP}px "IBM Plex Sans Thai",sans-serif`;
  const w = Math.min(190 * UI_SCALE_MAP, ctx.measureText(text).width + 10 * UI_SCALE_MAP), h = 16 * UI_SCALE_MAP;
  const W = w * scale, H = h * scale, tail = 7 * scale;
  const bx = Math.max(6, Math.min(SCENE.w - 6 - W, x - W / 2));
  let top = y - H;
  for (let i = 0; i < 4 && placed.some(r => bx < r.x + r.w + 3 && bx + W + 3 > r.x && top < r.y + r.h + 3 && top + H + 3 > r.y); i++) top -= H + tail + 3;
  top = Math.max(6, top);
  placed.push({ x: bx, y: top, w: W, h: H });
  ctx.translate(bx, top); ctx.scale(scale, scale);
  rr(ctx, 0, 0, w, h, 8); ctx.fillStyle = 'rgba(20,9,14,.92)'; ctx.fill();
  ctx.strokeStyle = 'rgba(212,163,85,.55)'; ctx.lineWidth = 1.5; ctx.stroke();
  const tx = Math.max(10, Math.min(w - 10, (x - bx) / scale));   // the tail points at the head even when the box was pushed in from an edge
  ctx.beginPath(); ctx.moveTo(tx - 5, h - .5); ctx.lineTo(tx + 5, h - .5); ctx.lineTo(tx, h + 7);
  ctx.fillStyle = 'rgba(20,9,14,.92)'; ctx.fill();
  ctx.fillStyle = '#f2e6dd'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, h / 2 + 1, w - 10 * UI_SCALE_MAP);
  ctx.restore();
}

/** the hunger sign over a head: Codex's half-eaten rice ball (img/ui/icon-hungry.webp, 15 Nov) - the old 🍙 only while the picture is not loaded */
function hungerMark(ctx, x, y) {
  const icon = img('ui/icon-hungry');
  if (!icon) { label(ctx, '🍙', x, y, 11, '#ffb4a0'); return; }
  const size = 11 * UI_SCALE_MAP * 1.55;
  ctx.drawImage(icon, x - size / 2, y - size / 2, size, size);
}

function mapName(ctx, text, x, y, color) {
  label(ctx, text, x, y, MAP_NAME_SIZE, color, MAP_NAME_SIZE * UI_SCALE_MAP / 3);
}

function label(ctx, text, x, y, size, color = '#fff', outline = 6) {
  text = txName(text);   // EN1-D: names under feet and on the map, display only
  ctx.font = `600 ${size * UI_SCALE_MAP}px "IBM Plex Sans Thai","Apple Color Emoji",sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const tw=ctx.measureText(text).width+outline*2+4,th=size*UI_SCALE_MAP*1.8+outline*2;
  weatherLabels.push([x-tw/2,y-th/2,tw,th]);
  ctx.lineWidth = outline; ctx.strokeStyle = 'rgba(0,0,0,.75)';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color; ctx.fillText(text, x, y);
}

/** แปลงพิกัดเมาส์ -> พิกัดฉาก */
export function toScene(cv, e) {
  const r = cv.getBoundingClientRect();
  const view = mapViews.get(cv);
  if (!view) return [(e.clientX - r.left) / r.width * SCENE.w, (e.clientY - r.top) / r.height * SCENE.h];
  const x = (e.clientX - r.left) / r.width * view.width;
  const y = (e.clientY - r.top) / r.height * view.height;
  return [(x - view.tx) / view.sx, (y - view.ty) / view.sy];
}

/** คลิกโดนสถานีไหน (คืน def — จะสร้างแล้วหรือยังไม่สร้างก็ได้) */
const stationHitBox = def => typeof document === 'undefined' ? def.hit : (bodyBoxOf(def) || def.hit);
export function hitStation(sx, sy) {
  // ไล่จากกรอบเล็กไปใหญ่ เผื่อกรอบซ้อนกัน จะได้เลือกอันที่เจาะจงกว่า
  return [...STATIONS]
    .sort((a, b) => area(stationHitBox(a)) - area(stationHitBox(b)))
    .find(d => {
      const h = stationHitBox(d);
      return sx >= h[0] && sx <= h[2] && sy >= h[1] && sy <= h[3];
    }) || null;
}

/** คลิกโดนซุ้มประตูชายแดนหรือไม่ */
export function hitFrontier(g, sx, sy) {
  const h = FRONTIER.hit;
  return sx >= h[0] && sx <= h[2] && sy >= h[1] && sy <= h[3];
}
const area = h => (h[2] - h[0]) * (h[3] - h[1]);

/** คลิกโดนตัวไหนบนฉาก — คืน {kind,key} ที่แผงข้อมูลเอาไปแสดงต่อ
 *  ไล่จากตัวที่ผู้เล่นตั้งใจกดมากที่สุดไปหาน้อยที่สุด (เปรต > วิญญาณ > ยมทูต > ตัวเรา) */
export function hitActor(g, sx, sy) {
  const radius = base => base * CHAR_SCALE_MAP + CHAR_HIT_PAD_MAP;
  const near = (x, y, r = radius(44)) => Math.hypot(x - sx, y - sy) < r && sy < y + 16 * CHAR_SCALE_MAP;
  const rest = finalRestSpot(g);
  if (rest && near(rest.x,rest.y,radius(40))) return { kind:'finalRest', ...rest };
  for (const a of devaMapActors(g)) if (a.enabled && near(a.x,a.y,radius(45))) return { ...a, kind:'devaEncounter' };
  for (const a of finalEventActors(g)) if (!a.reinforcement && !a.bound && near(a.x,a.y,radius(45))) return { kind:'finalEncounter', key:a.id, x:a.x,y:a.y, enabled:a.enabled };
  for (const ev of waitingEvents(g)) if (near(ev.x, ev.y, radius(70))) return { kind:'zoneEvent', key:ev.key };
  if (g.bossGuarding?.[g.zone] && near(SPOTS.bossPier.x, SPOTS.bossPier.y, radius(75)))
    return { kind:'bossPending', key:g.zone };
  if (!westRescuePending(g) && g.zoneCaptivesFree() && merchantAvailable(g) && near(MERCHANT.x, MERCHANT.y, radius(54))) return { kind:'merchant', key:0 };
  if (westRescueActors(g).some(a => near(a.x,a.y,radius(60))))
    return { kind:'zoneEvent', key:'westHypnotized' };
  if ((g.zone!=='th'||bossGuideWaiting(g)) && g.bossCleared?.[g.zone] && !bossGuideDismissed(g) && !bossPierRetired(g) && near(SPOTS.bossPier.x, SPOTS.bossPier.y, radius(54))) return { kind:'boss', key:g.zone };
  if (westRescuePending(g)) return null;
  for (let i = 0; i < g.mobs.length; i++)
    if (near(g.mobs[i].x, g.mobs[i].y)) return g.mobs[i].eventKey
      ? { kind:'eventRaider', key:g.mobs[i].eventKey } : { kind: 'mob', key: i };
  // ป้ายวงกลมเหนือสถานี — กดแล้วเปิดหน้าสถานีนั้น
  for (const st of g.stations) {
    if (st.build || !st.slots.length) continue;
    const [bx, by] = badgePos(st.def);
    if (Math.hypot(bx - sx, by - sy) < BADGE_R + 8) return { kind: 'station', key: st.def.k };
  }
  // P4: ตัวละครที่ซ้อนกัน (วิญญาณในคิว · วิญญาณที่กำลังเดิน · ยมทูต · ยักษ์ · คนงาน) → เลือกตัวที่ "ใกล้จุดแตะที่สุด"
  // แทนลำดับตายตัว (เดิมวิญญาณชนะยมทูตเสมอ) · เปรต/เป้าต่อสู้/พ่อค้า/บอสด้านบนยังมาก่อนเหมือนเดิม · คนงานคลิกได้แล้ว (kind 'worker')
  const cand = [];
  const consider = (hit, x, y, r) => { if (near(x, y, r)) cand.push({ hit, d: Math.hypot(x - sx, y - sy) }); };
  for (let i = 0; i < g.queue.length; i++) {
    const p = QUEUE_LINE[i];
    if (p) consider({ kind: 'soul', key: g.queue[i].id }, p[0], p[1], radius(34));
  }
  for (const walk of g.afterlifeWalks || []) {
    if (walk.zone !== g.zone) continue;
    const [x, y] = afterlifeWalkPosition(walk);
    consider({ kind:'soul', key:walk.soul.id }, x, y, radius(34));
  }
  for (const c of g.crew)
    if (actorStanding(c) && !canteenCookPose(g,c) && c.x != null) consider({ kind: 'crew', key: c.k }, c.x, c.y, radius(44));
  if (actorStanding(g.guard)) consider({ kind: 'guard', key: 0 }, g.guard.x, g.guard.y, radius(44));
  for (const w of zoneWorkers(g).filter(w=>!w.teaRest||w.teaRest.phase==='travel')) consider({ kind: 'worker', key: w.id }, w.x, w.y, radius(34));
  if (cand.length) return cand.reduce((best, c) => c.d < best.d ? c : best).hit;
  if (near(g.player.x, g.player.y)) return { kind: 'me', key: 0 };
  return null;
}

// Thin perimeter bolts and ground rings keep the building and main figures visible.
function drawCaptiveLightning(ctx, time) {
  ctx.save(); ctx.strokeStyle = '#e2c1ff'; ctx.lineWidth = 2;
  ctx.shadowColor = '#9755ff'; ctx.shadowBlur = 5;
  for (const x of [926, 1078]) {
    ctx.beginPath(); ctx.moveTo(x, 272);
    for (let i=1;i<=6;i++) ctx.lineTo(x + Math.sin(time/90+i*2)*7,272+i*13);
    ctx.stroke();
  }
  ctx.beginPath(); ctx.ellipse(1002,354,84,13,0,0,Math.PI*2);ctx.stroke();
  ctx.restore();
}
function drawArrivalWarp(ctx, actor, elapsed) {
  ctx.save(); ctx.strokeStyle = `rgba(194,129,255,${.45+.4*Math.sin(elapsed/160)**2})`;
  ctx.lineWidth = 2; ctx.shadowColor = '#a566ff';ctx.shadowBlur = 8;
  for (let i=0;i<2;i++) {
    ctx.beginPath();ctx.ellipse(actor.x,actor.y+4,27+i*10+elapsed/180,8+i*3,0,0,Math.PI*2);ctx.stroke();
  }
  ctx.restore();
}
