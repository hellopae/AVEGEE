import {decodedArt} from './decoded-art.js';
import {getGraphicsMode,mapFrameDpr} from './graphics-setting.js';
import {revisedImageUrl} from './asset-preload.js';
import { talkStage, figureFor } from './talk-stage.js';   // FB9-T4: whoever talks over the gate court stands in it
import { drawFigure, roadPeople, roadLooks, standSign } from './talk-stage-view.js';
const CHALLENGE_TALKER = Object.freeze({ th:'tanthasura', asia:'akura', west:'valdric', cyberhell:'trojan' });
import {syncFrontierLayers,frontierSpriteBounds} from './frontier-layers.js';
import {characterScale} from './character-scale.js';
import {captainCaveForZone, challengeCampForZone} from './route-geometry.js';
import {bossGuideWaiting,HARBOR_ZONES} from './boss-guides.js';
import {drawBiomeWeather} from './map-ambient.js?v=mapfx-k1d';
import { followCamera, drawFrontierAtmosphere } from './scene-style.js';
import { drawFrontierPostWeather, drawFrontierBiome } from './frontier-ambient.js';
import { breachApproachActors, breachCrowdActors, swayPose } from './breach-approach.js';
import { actorStanding } from './actor-recovery.js';
import { exitStep, drawExitMarker } from './exit-marker.js';
import { frontierReturnTarget, openDungeonRoutes } from './zone-travel.js';
import { seizedActive, walkBackTarget } from './seized.js';
import { gateControlled, drawControlledMark } from './city-fire.js';
import { Z4T } from './z4d-trojan.js';
// src/frontier.js — แผนที่ชายแดน: เดินสำรวจ + เลือกศัตรูเข้าสู้เอง (ข้อ A ชุด 14 คุณเป้ 26 ก.ย. 2569)
//
// เดิม: กดเข้าชายแดน → จัดทีม → ตัดเข้าฉากสู้ทันที (สุ่มศัตรู) → ชนะ เก็บของ → กลับ "แผนที่โซน"
// ตอนนี้:  กดเข้าชายแดน → จัดทีม (หน้าเดิม ไม่แตะ) → เข้า "แผนที่ชายแดน" (ไฟล์นี้) →
//   ยมบาทน้อยเดินเอง (คลิก/แตะ/WASD เหมือนแผนที่หลัก) จากประตูบน → ศัตรูค่อย ๆ บุกจากประตูล่าง
//   จนถึงจุดในสนามแล้ว "หยุดยืนรอ" (ไม่ไล่ล่าเรา — ดูเหตุผลเลือกแบบนี้ในรายงาน Toby ข้อ A6) →
//   เดินเข้าไปใกล้ตัวไหน ปุ่ม "เริ่มต่อสู้" ลอยขึ้นเหนือหัวตัวนั้น → กดแล้วตัดเข้าฉากต่อสู้เดิมกับตัวนั้น
//   เป๊ะ (ไม่แตะฉากต่อสู้/ค่าพลัง/คูลดาวน์เลย) → ชนะ เก็บของที่ตก → กลับมา "แผนที่ชายแดน" ต่อ (ไฟล์นี้)
//   ตัวที่แพ้หายไปจากสนาม ตัวอื่นยังยืนรออยู่เหมือนเดิม
//
// เก็บ "เซสชันชายแดน" (ตำแหน่งยมบาทน้อย + รายชื่อศัตรูที่ยังยืนอยู่) ไว้ในตัวแปรโมดูลนี้เอง
// **ไม่ผ่าน g.snapshot()/restore()** — ตั้งใจ ใบงานอนุญาตให้ "ออกเกมกลางชายแดนแล้วกลับมา = เริ่ม
// ชายแดนใหม่ได้" (ข้อ A8) เพราะของที่ทิ้งไว้ในสนามไม่มีค่าอะไรต้องรักษา (ต่างจากสถานี/ยมทูตในโซน)
// อยู่ในหน่วยความจำ JS เฉย ๆ จึงอยู่รอดข้าม "เปิด/ปิดกล่องระหว่างไปสู้แล้วกลับมา" ได้ในหนึ่งเซสชันเล่น
// (ui.js เปิด/ปิด <dialog> ใบเดียวกันสลับกับฉากต่อสู้ ไม่ใช่โหลดหน้าใหม่) แต่หายไปเมื่อโหลดหน้าใหม่จริง ๆ

import { MOB, CHALLENGE_STAND, BOSS_NAMES, BOSS_NAMES_EN, guardName } from './data.js';
import { t as tr, getLang } from './i18n.js';
import { drawStandee, drawHeroWalk, drawActorWalk, mobStandFace, warmRoadWalks } from './art.js';
import { walkDirection } from './walk-direction.js';
import { walkStridePx, walkSlices, walkDrawDistance, WALK_GRACE_MS } from './walk-motion.js';
import { courtyardLight, lightActor, shadeActor } from './route-blockout/courtyard-light.js';
import { courtyardView, clearStand } from './route-blockout/courtyard-view.js';
import { prepareCourtyard, courtyardFor, frontierWalkable, frontierPath, frontierSegmentClear, frontierSnap, liveBlockers } from './frontier-navigation.js';
import { FRONTIER_COURTYARD_ART, FRONTIER_COURTYARD_SIZE } from './frontier-courtyard-art.js';
import { compareSceneryDepth, stripPiece, drawRouteTerrain } from './route-scenery.js';
import {gpuLossEpoch} from './gpu-budget.js';

// ทางเดินและสิ่งกีดขวางแต่ละโซนอยู่ใน frontier-navigation.js
const ADULT_H = 0.085;
const HERO_H = ADULT_H * characterScale('yama');
const MOB_H = 0.088;
const BOSS_H = 0.1725; // authored/boss scale stays at the former 0.115 * 1.5
const REACH = 0.09;                 // ระยะเดินเข้าใกล้ศัตรูแล้วปุ่ม "เริ่มต่อสู้" โผล่เหนือหัวตัวนั้น
const GATE = [0.5, 0.19], NIRA = [0.575, 0.265], GUARD = [0.43, 0.265];
export const FRONTIER_EXIT = Object.freeze([.5,.90]);
export const nearFrontierExit = p => Math.hypot(p.x-FRONTIER_EXIT[0],p.y-FRONTIER_EXIT[1])<=REACH;
export const nearFrontierGate = p => Math.hypot(p.x - GATE[0], p.y - GATE[1]) <= REACH;
// P5: ปุ่มกลับเข้าโซน/ออกนอกชายแดนถูกตัดแล้ว — เดินถึงวงนี้ = ออกเลย · วงแคบกว่า REACH เดิม
// (REACH .09 ของประตูบนทับระยะคุยกับนิรา — ยืนคุยนิราแล้วโดนเตะออกไม่ได้) ยังเป็นจุดเดียวกับที่ปุ่มเคยอยู่
export const FRONTIER_EXIT_TRIGGER = 0.055;
export const atFrontierGate = p => Math.hypot(p.x - GATE[0], p.y - GATE[1]) <= FRONTIER_EXIT_TRIGGER;
export const atFrontierExit = p => Math.hypot(p.x - FRONTIER_EXIT[0], p.y - FRONTIER_EXIT[1]) <= FRONTIER_EXIT_TRIGGER;
const LEFT_EXIT = {asia:[.045,.51], west:[.045,.50]};
export function frontierExits(g, actions) {
  const left = LEFT_EXIT[g.zone];
  const back = () => {
    const seized = seizedActive(g);
    const to = seized ? walkBackTarget(g) : frontierReturnTarget(g);
    return {open:!!to, fire:to && actions.back ? () => actions.back(to,seized ? 'walk' : 'frontier-return') : null};
  };
  const forward = () => {
    if (seizedActive(g)) return {open:false};
    const to = openDungeonRoutes(g)[0]?.to;
    return {open:!!to, fire:actions.forward ? () => actions.forward(to) : null};
  };
  const exits = [{id:'gate', point:GATE, dir:[0,-1], status:() => ({open:true,fire:actions.gate})}];
  if (left) exits.push({id:'left', point:left, dir:[-1,0], status:back});
  exits.push({id:'bottom', point:FRONTIER_EXIT, dir:[0,1],
    status:() => g.zone === 'cyberhell' && seizedActive(g) ? back() : forward()});
  return exits;
}
/** FB7 GU5: where the road from the zone below comes out into this gate court - the path back on the left where the court has one (asia, west),
 *  else the lower steps (cyberhell has no side opening). A short way in from the exit, so arriving does not walk him straight out again.
 *  FB7 GU7: `back` = he walked back from the zone above, whose road leaves this court by the lower steps in every zone. */
export function frontierRoadMouth(zone, back = false) {
  const left = !back && LEFT_EXIT[zone];
  return left ? [left[0] + .065, left[1]] : [FRONTIER_EXIT[0], FRONTIER_EXIT[1] - .09];
}
/** FB7 GU5: no foe this close when he comes in from the road, and no new one for this long (ms) */
export const ARRIVAL_CLEAR = .22, ARRIVAL_QUIET = 6000;
export const frontierAnchors = zone => ({ GATE, NIRA:zone === 'cyberhell' ? [0.548,0.30] : NIRA, GUARD:zone === 'cyberhell' ? [0.46,0.30] : GUARD });
export const nearFrontierKeeper = (p, zone = 'th') => { const {GUARD} = frontierAnchors(zone); return Math.hypot(p.x - GUARD[0], p.y - GUARD[1]) <= REACH; };
export const nearFrontierNira = (p, zone = 'th') => { const {NIRA} = frontierAnchors(zone); return Math.hypot(p.x - NIRA[0], p.y - NIRA[1]) <= REACH; };
const SPAWN_EVERY = 2600;           // ลองสร้างศัตรูใหม่ทุกเท่านี้ (ms) ถ้ายังไม่เต็มจอ
const MOVE_SPEED = 0.00015;         // สัดส่วนพื้นที่เดินต่อ ms — ศัตรูเดินจากขอบเข้ามาจุดในสนาม
// BATTLE-FX: one demon more on the border map (every fight is now 1-3 demons, so the field should look busier) — still thin enough to walk through
export const maxOnScreen = wave => wave >= 4 ? 4 : 3;

// เซสชันเดียวต่อโซน — สลับโซนแล้วเริ่มใหม่ (ของเก่าทิ้ง ตรงกับกติกาเดิมที่แต่ละโซนมีชายแดนแยกกัน)
let session = null;   // { zone, player:{x,y,tx,ty,face}, enemies:[{id,kindIdx,x,y,tx,ty,arrived,level}], nextId }

/** ได้เซสชันของโซนนี้ — สร้างใหม่ถ้ายังไม่มีหรือเพิ่งย้ายโซน */
export function frontierSession(zone) {
  if (!session || session.zone !== zone) {
    session = { zone, player: { x: 0.485, y: 0.35, tx: null, ty: null, face: 1 },
                enemies: [], nextId: 1 };
  }
  return session;
}
/** ล้างเซสชันด้วยมือ — ปัจจุบัน ui.js ไม่เรียกจุดไหนแล้ว (กด "กลับแผนที่โซน" แค่ปิดกล่อง
 *  ไม่ล้างสนามรบ จะได้ออกไปทำธุระอื่นแล้วกลับมาสู้ต่อได้) เก็บฟังก์ชันนี้ไว้เผื่อใช้ debug/อนาคต
 *  เซสชันเปลี่ยนเองอัตโนมัติอยู่แล้วตอนย้ายโซน (ดู frontierSession ด้านบน) */
export function clearFrontierSession() { session = null; }

/** ชนะฉากต่อสู้แล้ว — ลบตัวที่แพ้ออกจากแผนที่ชายแดน (ui.js เรียกหลัง endBattle เพราะตอนนั้น
 *  makeFrontierWalk ตัวเก่าถูก destroy() ไปแล้ว ไม่มี instance ให้เรียก แต่ session ยังอยู่) */
export function removeSessionEnemy(zone, id) {
  if (!session || session.zone !== zone || id == null) return;
  const i = session.enemies.findIndex(e => e.id === id);
  if (i >= 0) session.enemies.splice(i, 1);
}

/** FB7 GU6 (owner 23 Dec): who stands guard in this gate court right now, or null. A standing figure only - hiring, the team and battle help are not touched.
 *  Zone 1: Kumphan, from the border invasion on, hired or not. Zone 2: Guan Yu, from his defeat at the gate. Zone 3: Cerberus, once he keeps the gate (Van Helsing does not take the spot).
 *  Zone 4: nobody until the Trojan-9 fight is won, then WATSON-03. A hired Guard who is down or resting is at the tea house, not here; one under the spell is the foe to be fought, not a keeper. */
export function courtKeeper(g) {
  if (g.zone === 'west') return g.cerberusGuarding?.() ? { art:'guard-cerberus-west', glyph:'🐕', tall:210/82, face:-1, wide:2.52, deep:1.68, controlled:gateControlled(g) } : null;   // size: 210 against the city's adult 82 (scene.js)
  if (gateControlled(g)) return null;
  const keeper = { art:'crew-guard', glyph:'🛡️', tall:characterScale('guard'), face:1, wide:1, deep:1 };
  const won = key => g.zoneEventStatus?.(key) === 'cleared';
  if (g.zone === 'cyberhell') return won(Z4T.eventKey) && actorStanding(g.guard) ? keeper : null;
  if (g.guard) return actorStanding(g.guard) ? keeper : null;
  const called = g.zone === 'th' ? ['pending', 'active', 'cleared'].includes(g.zoneEventStatus?.('frontierBreach')) || !!g.bossCleared?.th
    : g.zone === 'asia' && !!g.guanyuEarned;
  return called ? keeper : null;
}

/** FB12C-Y4 (owner 25 Dec): may Yama stop and talk with the keeper of this court? Zone 2 only, with Guan Yu really standing there (courtKeeper:
 *  beaten, not down, resting or under the spell) and nothing waiting to happen - no fight, no seized or invaded gate, no story or reward due. */
export function keeperTalkReady(g) {
  return g.zone === 'asia' && !!courtKeeper(g) && !g.battle && !g.pendingReward && !g.storyQueue?.length && !g.breachPending?.() && !g.breachMarch?.();
}

/** Put Yama at the road's mouth before the gate court opens (same session key the walk will use, invasion or not). */
export function standAtRoadMouth(zone, invasionKey, back = false) {
  const sess = frontierSession(breachApproachActors(zone, invasionKey).length ? `${zone}:${invasionKey}` : zone);
  const [x, y] = frontierRoadMouth(zone, back);
  Object.assign(sess.player, { x, y, tx:null, ty:null, face:1 });
  sess.facing = back ? 'up' : null;   // GU7: up the lower steps he looks into the court (until his first step)
  // foes climb in from the lower edge, right where he lands in zone 4: clear the spot (not an invasion's army) and hold the next one back while he gets his bearings
  if (!invasionKey) sess.enemies = sess.enemies.filter(e => Math.hypot(e.x - x, e.y - y) > ARRIVAL_CLEAR);
  sess.arrived = true;
}

const rand = (a, b) => a + Math.random() * (b - a);
function edgePoint() {
  return [rand(0.47, 0.53), 0.955];
}
function insidePoint() {
  return [rand(0.20, 0.80), rand(0.47, 0.70)];
}

// FB6-T1 (EV3a): one record per picture of the gate on show, so the loading page and the walk that follows share the same decoded images
const pictures = new Map();
function loadImg(src) {
  const kept = pictures.get(src);
  if (kept) return kept;
  const rec = { src, el:null, ok:false };
  rec.done = decodedArt(src).then(image => {
    rec.el = image;
    rec.ok = true;
  }, error => {
    if (pictures.get(src) === rec) pictures.delete(src);
    throw error;
  });
  rec.done.catch(() => {});
  pictures.set(src, rec);
  return rec;
}
/** What the zone gate needs before it may be shown: its ground and every occluder. `null` when all of it is decoded already, else a loader for the loading page. */
export function frontierSceneLoad(zone, bg, kinds) {
  const art = FRONTIER_COURTYARD_ART[zone];
  const sources = () => {
    const file = courtyardFor(zone)?.baked?.atlas;
    const atlas = file && revisedImageUrl(file);
    return [art?.background || bg, ...(art?.foreground || []).map(piece => piece.src), ...(atlas ? [atlas] : [])];
  };
  for (const src of pictures.keys()) if (!sources().includes(src)) pictures.delete(src);   // only the gate on show is kept
  const pending = prepareCourtyard(zone);
  if (!pending && sources().every(src => pictures.get(src)?.ok)) return null;
  return async progress => {
    const walkers = kinds && zone && getGraphicsMode()==='performance'
      ? warmRoadWalks(kinds.map(k=>MOB.kinds[k]?.img).filter(Boolean)) : null;
    await prepareCourtyard(zone);
    const list = sources();
    let done = 0;
    await Promise.all([walkers,...list.map(src => loadImg(src).done.then(() => progress(++done, list.length)))]);
  };
}

function label(ctx, text, x, y, size, color) {
  ctx.font = `600 ${Math.round(Math.max(10, size))}px "IBM Plex Sans Thai", system-ui, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.8)';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color; ctx.fillText(text, x, y);
}

/** แผนที่ชายแดนหนึ่งโซน — เรียก destroy() ทุกครั้งที่ปิดหน้า/จะไปสู้ ไม่งั้นลูปเฟรมค้าง
 *  cv = canvas · g = instance เกม · opts = { bg, kinds (MOB.kinds ที่กรองแล้วของโซนนี้),
 *  wave, alive, fab (ปุ่ม DOM "เริ่มต่อสู้" ที่ ui.js สร้างไว้ให้ — ไฟล์นี้แค่โชว์/ซ่อน/จัดตำแหน่ง) } */
/** A sentenced frontier captain returns as a friendly post NPC, never as another spawned foe. */
export function releasedFrontierBoss(g, { guide = false, invasion = false } = {}) {
  if(invasion || g.bossJustice?.active)return null;
  const cases=Object.values(g.bossJustice?.ledger||{});
  const c=cases.reverse().find(c=>c.zone===g.zone&&c.phase==='released'&&!c.final&&
    (c.frontierBoss || /^boss-frontier(?:-|$)/.test(c.art||'')));
  if(!c)return null;
  const post=guide?{x:.64,y:.60}:CHALLENGE_STAND[g.zone];
  if(!post)return null;
  return {id:`released:${c.id}`,docket:c.id,art:c.art,name:c.name,sourceZone:c.zone,...post};
}

export const COURTYARD_ZOOM=Object.freeze([1.25,1.55]);

export function makeFrontierWalk(cv, g, opts) {
  const pending=prepareCourtyard(g.zone);
  if(pending){
    // Preserve the synchronous UI handle while loading. Closing a dialog
    // during import must never attach a late animation loop or listeners.
    const zone=g.zone;
    let closed=false;
    const handle={
      nearId:()=>null,canTalkGuide:()=>false,canTalkChallenge:()=>false,
      releasedBoss:()=>null,enemyCount:()=>0,getEnemy:()=>undefined,removeEnemy(){},
      destroy(){closed=true;},
      async start(){
        await pending;
        if(closed||g.zone!==zone||!opts.alive())return;
        Object.assign(handle,makeFrontierWalk(cv,g,opts));
        handle.start();
      }
    };
    return handle;
  }
  const {NIRA,GUARD} = frontierAnchors(g.zone);
  // kinds = ดัชนีของ MOB.kinds ที่ใช้ได้ในโซนนี้ (g.zoneDef().mobs — ui.js กรองมาให้แล้ว)
  const { bg, kinds, wave, alive, fab, nira, challenge, guide, guardTalk } = opts;
  const court=courtyardFor(g.zone),blockout=court?.baked;
  const view=blockout?courtyardView(loadImg(revisedImageUrl(blockout.atlas)),court):null;
  const lighting=blockout&&new URLSearchParams(globalThis.location?.search).get('light')!=='0'?courtyardLight(blockout):null;   // ?light=0 = plain daylight
  const invasion = breachApproachActors(g.zone, opts.invasionKey);
  const sess = frontierSession(invasion.length ? `${g.zone}:${opts.invasionKey}` : g.zone);
  if (invasion.length) sess.enemies = invasion;
  // FB3-T5 (owner EV17): the rest of the army - drawn and in the way like the others, but not a fight target and not in the enemy count
  const crowd = invasion.length ? breachCrowdActors(g.zone, opts.invasionKey, (x, y) => frontierWalkable(g.zone, x, y) && (!view || clearStand(x, y, blockout))) : [];
  // Replay boss is an NPC: keep spawned enemy counts, drops and waves unchanged.
  const guideBoss=!invasion.length&&!HARBOR_ZONES.includes(g.zone)&&bossGuideWaiting(g)?CHALLENGE_STAND[g.zone]:null;   // T5'/2: in Zone 1 he waits at the harbor, not at the frontier gate
  // Zone 1's captain stays at the cave after the invasion, including after the guide farewell.
  const challengeBoss = !guideBoss&&!challengeCampForZone(g.zone)&&!captainCaveForZone(g.zone) && !invasion.length && g.challengeUnlocked?.() ? CHALLENGE_STAND[g.zone] : null;
  const releasedBoss=challengeCampForZone(g.zone)||captainCaveForZone(g.zone)?null:releasedFrontierBoss(g,{guide:!!guideBoss,invasion:!!invasion.length});
  const P = sess.player;
  if (!frontierWalkable(g.zone, P.x, P.y)) {
    [P.x,P.y] = frontierSnap(g.zone,[P.x,P.y]) || [.485,.35];
    P.tx = P.ty = null;
  }
  let route = P.tx == null ? [] : frontierPath(g.zone,[P.x,P.y],[P.tx,P.ty]);
  const routes = new Map();
  const enemySteps = new WeakMap();
  const KEY = {};
  let raf = 0, last = performance.now(), dead = false, nextSpawn = 500;
  let box = { ox: 0, oy: 0, w: cv.width || 1, h: cv.height || 1 };
  let nearId = null;
  let camera=null,cameraTime=performance.now(),inputWidth=cv.width,inputHeight=cv.height;
  const reducedMotion = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  let heldAt = 0;
  let born = 0, walkDistance = 0, direction = sess.facing || 'down', simClock = 0, movedSim = -1e9;   // F1: นาฬิกาของการเดินเอง ไม่ผูกกับเฟรมวาด
  let bgCache = null;   // F1: ฉากที่ย่อ/ขยายตามจอแล้ว วาดทีเดียว (ดู draw)

  const courtyard = FRONTIER_COURTYARD_ART[g.zone];
  let layers=null;
  const bgRec = loadImg(courtyard?.background || bg);
  // Keep the authored image and cache its visible sections at backing resolution.
  const courtyardTerrain=courtyard&&Array.from({length:6},(_,i)=>{
    const x=(i%3)/3,y=Math.floor(i/3)/2,w=1/3,h=1/2;
    return {get image(){return bgRec.el;},x,y,w,h,source:[x,y,w,h]};
  });
  const [artWidth, artHeight] = FRONTIER_COURTYARD_SIZE;
  const foreground = (courtyard?.foreground || []).flatMap(piece => {
    const whole = {
      image:loadImg(piece.src), x:piece.x/artWidth, y:piece.y/artHeight,
      w:piece.w/artWidth, depth:piece.sortY ?? piece.depth/artHeight,
    };
    return piece.stripDepth ? stripPiece(whole,piece.stripDepth,piece.w,artHeight) : whole;
  });

  let litGround=false;
  function exposeGround(ctx,map){
    const exposure=lighting&&blockout.lighting?.exposure;
    if(!exposure)return;
    // The original paving is very dark. Dodging with a flat grey multiplies the
    // cached ground by `exposure`, so blacks stay black and colours keep their depth.
    ctx.save();
    ctx.globalCompositeOperation='color-dodge';
    const grey=Math.round(255*(1-1/exposure));
    ctx.fillStyle='rgb('+grey+','+grey+','+grey+')';
    ctx.fillRect(map.x,map.y,map.w,map.h);
    ctx.restore();
  }
  const paintCutouts=(c,map)=>{
    c.save();
    c.imageSmoothingEnabled=false;
    for(const {image,x,y,w,crop} of [...foreground].sort((a,b)=>a.depth-b.depth)){
      const im=image.el,sx=map.w/artWidth,sy=map.h/artHeight;
      const iw=im.naturalWidth || im.width, ih=im.naturalHeight || im.height;
      const from=crop?crop.a*iw:0,span=crop?(crop.b-crop.a)*iw:iw;
      c.drawImage(im,from,0,span,ih,map.x+x*map.w,map.y+y*map.h,crop?w*map.w:span*sx,ih*sy);
    }
    c.restore();
  };

  const px = u => box.ox + u * box.w, py = v => box.oy + v * box.h;
  const unit = () => Math.min(box.w, box.h);
  // 30D — ยมบาทเดินทับศัตรู/นิรา/ยักษ์ที่ยืนอยู่ไม่ได้: วงรีรอบเท้าแต่ละตัว (พิกัด 0–1 · ขนาดตามตัวละครที่วาด)
  const blockers = () => {
    const rx = unit() * 0.045 / box.w, ry = unit() * 0.022 / box.h;
    const list = [...sess.enemies, ...crowd].map(en => [en.x, en.y, rx, ry]);
    if (challengeBoss) list.push([challengeBoss.x, challengeBoss.y, rx, ry]);
    list.push([NIRA[0], NIRA[1], rx, ry]);
    const keeper = courtKeeper(g);
    if (keeper) list.push([GUARD[0], GUARD[1], rx * keeper.wide, ry * keeper.deep]);
    return list;
  };
  let replanAt = 0;
  // P5: เปิดหน้ามายืนที่จุดออกอยู่แล้ว (เพิ่งกลับจากเส้นทาง/ศึก) ไม่เด้งออก — ต้องเดินออกจากวงก่อน
  const exits = frontierExits(g, opts.exits || {}).filter(e => e.id === 'gate' || !invasion.length);
  const exitLatches = new Map(exits.map(e => [e.id,true]));
  let exitQueued = false;

  function spawnOne() {
    if (invasion.length) return;
    if (sess.enemies.length >= maxOnScreen(wave) || !kinds.length) return;
    const kindIdx = kinds[Math.floor(Math.random() * kinds.length)];
    const [ex, ey] = edgePoint();
    let [tx, ty] = insidePoint();
    // keep spawned enemies from stopping on top of the replay boss NPC
    const free = (x,y) => frontierWalkable(g.zone,x,y) && (!view||clearStand(x,y,blockout)) && (!challengeBoss || Math.hypot((x-challengeBoss.x)/.09,(y-challengeBoss.y)/.07) > 1);
    for (let tries=0; tries<50 && !free(tx,ty); tries++) [tx,ty]=insidePoint();
    if (!free(tx,ty)) return;
    sess.enemies.push({ id: sess.nextId++, kindIdx, x: ex, y: ey, tx, ty, arrived: false, level: wave });
  }

  const onKey = e => {
    if (/input|textarea/i.test(e.target.tagName)) return;
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(k)) {
      e.preventDefault();
      KEY[k] = e.type === 'keydown';
      if (e.type === 'keydown') { P.tx = null; P.ty = null; route = []; }
    }
  };
  addEventListener('keydown', onKey);
  addEventListener('keyup', onKey);

  const onDown = e => {
    const r = cv.getBoundingClientRect();
    // An input can arrive between opening the dialog and its first frame.
    if (!camera && bgRec.ok) draw(performance.now());
    const cx = (e.clientX - r.left) / r.width * inputWidth;
    const cy = (e.clientY - r.top) / r.height * inputHeight;
    route = frontierPath(g.zone, [P.x,P.y], [(cx-box.ox)/box.w,(cy-box.oy)/box.h], blockers());
    const target=route.at(-1);
    P.tx=target?.[0] ?? null; P.ty=target?.[1] ?? null;
  };
  cv.addEventListener('pointerdown', onDown);

  function step(dt) {
    const beforeX = P.x, beforeY = P.y;
    simClock += dt;
    // Keep the pre-R3 adult stride reference; visual height does not change walking speed.
    const sp = walkStridePx(unit() * ADULT_H, dt) / box.h;
    let dx = 0, dy = 0;
    if (KEY.a || KEY.arrowleft) dx -= 1;
    if (KEY.d || KEY.arrowright) dx += 1;
    if (KEY.w || KEY.arrowup) dy -= 1;
    if (KEY.s || KEY.arrowdown) dy += 1;
    if (!dx && !dy && P.tx != null) {
      const target=route[0] || [P.tx,P.ty];
      dx = target[0] - P.x; dy = target[1] - P.y;
      if (Math.hypot(dx,dy)<.000001) { route.shift(); if(!route.length) P.tx=null; dx=dy=0; }
    }
    const d = Math.hypot(dx * box.w / box.h, dy);
    if (d > 0) {
      const stride=Math.min(sp,d), nx=P.x+dx/d*stride, ny=P.y+dy/d*stride;
      const blk = liveBlockers(blockers(), [P.x, P.y]);
      if(frontierSegmentClear(g.zone,[P.x,P.y],[nx,ny],blk)) {P.x=nx;P.y=ny;}
      else if(frontierSegmentClear(g.zone,[P.x,P.y],[nx,P.y],blk)) P.x=nx;
      else if(frontierSegmentClear(g.zone,[P.x,P.y],[P.x,ny],blk)) P.y=ny;
      else if(P.tx != null && performance.now() >= replanAt) {
        // ติดเพราะมีศัตรูเดินมายืนขวาง — วางเส้นทางอ้อมใหม่ (ไม่ถี่เกิน 4 ครั้ง/วินาที)
        replanAt = performance.now() + 250;
        route = frontierPath(g.zone, [P.x,P.y], [P.tx,P.ty], blockers());
      }
      if (P.tx != null && Math.hypot(P.x - (route[0]?.[0] ?? P.tx), P.y - (route[0]?.[1] ?? P.ty)) < .000001) { route.shift(); if (!route.length) P.tx = null; }
      if (Math.abs(dx) > 0.001) P.face = dx < 0 ? -1 : 1;
    }
    const actualX = (P.x - beforeX) * box.w, actualY = (P.y - beforeY) * box.h;
    if (Math.hypot(actualX, actualY) > .15) {
      walkDistance += Math.hypot(actualX, actualY);   // พิกเซล — แปลงเป็นเฟรมตอนวาด (walkDrawDistance)
      direction = walkDirection(actualX, actualY, direction);
      sess.facing = null;
      movedSim = simClock;
    }
    // ศัตรูเดินจากขอบเข้ามาจุดในสนามทีละก้าว ถึงแล้วหยุดยืนรอ (ไม่ไล่ล่ายมบาทน้อย — ดูข้อ A6 ในรายงาน)
    for (const en of sess.enemies) {
      if (en.arrived) continue;
      if(!routes.has(en.id)) routes.set(en.id,frontierPath(g.zone,[en.x,en.y],[en.tx,en.ty]));
      const path=routes.get(en.id), target=path[0];
      if(!target) { en.arrived=true; continue; }
      const ex = target[0] - en.x, ey = target[1] - en.y, ed = Math.hypot(ex, ey);
      if (ed < 0.006) {
        // Finish the checked segment before turning at a tight corner.
        if(view)[en.x,en.y]=target;
        path.shift();
        if(!path.length)en.arrived=true;
        continue;
      }
      const step = Math.min(ed, MOVE_SPEED * dt);
      en.x += ex / ed * step;
      en.y += ey / ed * step;
      const dx = ex * box.w, dy = ey * box.h;
      const last = enemySteps.get(en);
      enemySteps.set(en, {
        face: dx < 0 ? -1 : dx > 0 ? 1 : last?.face,
        direction: walkDirection(dx, dy, last?.direction),
        distance: (last?.distance || 0) + walkDrawDistance(Math.hypot(dx, dy) * step / ed, unit() * MOB_H),
      });
    }
    // ศัตรูใกล้ที่สุดในระยะเอื้อม — ปุ่ม "เริ่มต่อสู้" โผล่เหนือหัวตัวนั้นตัวเดียว
    let bestId = null, bestD = Infinity;
    for (const en of sess.enemies) {
      if (invasion.length && !en.boss) continue;
      const dd = Math.hypot(en.x - P.x, en.y - P.y);
      if (dd <= REACH && dd < bestD) { bestD = dd; bestId = en.id; }
    }
    nearId = bestId;
    for (const {id, point, status} of exits) {
      const at = Math.hypot(P.x-point[0],P.y-point[1]) <= FRONTIER_EXIT_TRIGGER;
      const {fire} = at ? status() : {};
      const blocked = exitQueued || dead || g.over || !!g.battle || !!g.pendingRecovery || !fire;
      const result = exitStep({ at, latched:exitLatches.get(id), blocked });
      exitLatches.set(id,result.latched);
      if (!result.fire) continue;
      if (id === 'gate') { P.x = .485; P.y = .35; }
      P.tx = null; P.ty = null; route = [];
      for (const k of Object.keys(KEY)) KEY[k] = false;
      exitQueued = true;
      queueMicrotask(() => {
        exitQueued = false;
        if (!dead && !g.over && !g.battle && !g.pendingRecovery) fire();
        else exitLatches.set(id,false);
      });
    }
  }

  function draw(t) {
    const dpr = mapFrameDpr(cv,t);
    const rect = cv.getBoundingClientRect();
    const bw = Math.max(64, Math.round((rect.width || cv.clientWidth || 640) * dpr));
    const bh = Math.max(64, Math.round((rect.height || cv.clientHeight || 420) * dpr));
    inputWidth=bw;inputHeight=bh;
    if(courtyard&&cv.parentElement)layers=syncFrontierLayers(cv,dpr,layers,!!lighting || devicePixelRatio>1);
    if(layers){
      if(cv.width!==1)cv.width=1;
      if(cv.height!==1)cv.height=1;
    }else if(cv.width!==bw||cv.height!==bh){cv.width=bw;cv.height=bh;}
    const W = bw, H = bh;
    const ctx = layers ? null : cv.getContext('2d');
    let base=ctx;
    if(layers){
      layers.begin(W,H,dpr,dpr);
      base=layers.base();
    }else{
      ctx.setTransform(1,0,0,1,0,0);
      ctx.clearRect(0,0,W,H);
      ctx.imageSmoothingEnabled=false;
    }
    const loadingText=tr('road.load'),loadingColor='rgba(240,225,215,.6)';
    const loaded=bgRec.ok && (bgRec.el.naturalWidth || bgRec.el.width);
    layers?.caption('loading',loaded?null:loadingText,W/2,H/2,16,1,c=>label(c,loadingText,W/2,H/2,16,loadingColor));

    if (loaded) {
      const im = bgRec.el, sw = (im.naturalWidth || im.width), sh = (im.naturalHeight || im.height);
      // Fill the viewport without stretching the map. Narrow screens follow Yama;
      // pointer coordinates still map back to the same navigation polygons.
      const s = Math.max(W / sw, H / sh) * (courtyard && cv.parentElement ? COURTYARD_ZOOM[0] : 1), w = sw * s, h = sh * s;
      camera = followCamera(camera,{w:W,h:H},{w,h},P,t-cameraTime,!!reducedMotion?.matches);
      box = camera;
      if(ctx){ctx.fillStyle='#0d0710';ctx.fillRect(0,0,W,H);}
      const terrain={x:box.ox,y:box.oy,w,h};
      const bw2=Math.max(1,Math.round(w)),bh2=Math.max(1,Math.round(h));
      if(layers){
        // Under the light the separate cutouts belong to the floor: bake them in, so dusk,
        // glow and mist cover every painted object alike. The key changes once they have loaded.
        litGround=!!lighting&&foreground.every(p=>p.image.ok);
        layers.ground(terrain,litGround?foreground[0].image.el:im,(c,bounds,size,density)=>{
          c.fillStyle='#0d0710';c.fillRect(0,0,size.width,size.height);
          drawRouteTerrain(c,courtyardTerrain,bounds,size,density,true);
          if(litGround)paintCutouts(c,bounds);
          exposeGround(c,bounds);
        });
      }else if(courtyardTerrain){
        ctx.imageSmoothingEnabled=true;
        drawRouteTerrain(ctx,courtyardTerrain,terrain,{width:W,height:H},1,true);
        exposeGround(ctx,terrain);
      } else if (bw2 > 4096 || bh2 > 4096) {
        bgCache = null;
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(im, box.ox, box.oy, box.w, box.h);
      } else {
        const key = `${bw2}x${bh2}:${bgRec.src}:${gpuLossEpoch()}`;
        if (!bgCache || bgCache.key !== key) {
          const c = document.createElement('canvas'); c.width = bw2; c.height = bh2;
          const cc = c.getContext('2d');
          cc.imageSmoothingEnabled = true; cc.imageSmoothingQuality = 'high';
          cc.drawImage(im, 0, 0, sw, sh, 0, 0, bw2, bh2);
          bgCache = { key, c };
        }
        ctx.drawImage(bgCache.c, 0, 0, bw2, bh2, box.ox, box.oy, box.w, box.h);
      }
      if(ctx)ctx.imageSmoothingEnabled=false;
    } else {
      box = { ox: 0, oy: 0, w: W, h: H };
      if(layers)layers.ground({x:0,y:0,w:W,h:H},null,c=>{c.fillStyle='#1c0f16';c.fillRect(0,0,W,H);});
      else{
        ctx.fillStyle='#1c0f16';ctx.fillRect(0,0,W,H);
        label(ctx,loadingText,W/2,H/2,16,loadingColor);
      }
    }

    cameraTime = t;
    if (bgRec.ok && !courtyard) drawFrontierAtmosphere(ctx,g.zone,box,t,!!reducedMotion?.matches);
    const weather = { zone: g.zone, time: t, reduced: !!reducedMotion?.matches, x: box.ox, y: box.oy, w: box.w, h: box.h };
    const U = unit();
    const reduced = !!reducedMotion?.matches, r = FRONTIER_EXIT_TRIGGER;
    const light=loaded&&lighting;
    if(light)light.draw(base,box,t,reduced,false,layers?.veil,P);
    const markerScale=layers?Math.min(1,dpr)/dpr:1;
    base.setTransform(1,0,0,1,0,0);
    for (const {point:[x,y], dir, status} of exits) {
      drawExitMarker(base, px(x)*markerScale, py(y)*markerScale, {rx:r*box.w*markerScale, ry:r*box.h*markerScale, dir, u:U*markerScale, t, alpha:status().open ? .9 : .45, reduced});
    }
    const acts = [];
    // Keep selection rings and hypnosis lines out of the sprite tint.
    const actor=(x,y,h,paint,{overlay=false,details}={})=>{
      const fire=light&&!overlay&&light.at(x,y);
      const shade=light&&!overlay&&light.shade?.(x,y);   // FB13-EV1b
      const sprite=fire||shade||details?c=>{
        paint(c);
        if(shade)shadeActor(c,px(x),py(y),h,shade);
        if(fire)lightActor(c,px(x),py(y),h,fire,t,reduced);
        if(details)details(c);
      }:paint;
      const draw=view?view.clip(x,y,h,sprite,box,!!layers,!!(fire||shade),overlay):sprite;
      acts.push({y,bounds:layers?frontierSpriteBounds(px(x),py(y),h):null,
        smoothing:false,isolated:draw!==sprite,paint:draw});
    };
    if (bgRec.ok) {
      const scaleX = box.w / artWidth, scaleY = box.h / artHeight;
      for (const piece of foreground) {
        const {x,y,w,depth,image,crop}=piece;
        if (litGround || !image.ok) continue;
        const im = image.el;
        const iw=im.naturalWidth || im.width, ih=im.naturalHeight || im.height;
        const dw=crop?w*box.w:iw*scaleX,dh=ih*scaleY;
        // Keep the legacy paint in its original order behind all actors.
        acts.push({ y:view?depth-1:depth, isForeground:true, still:piece,smoothing:false,
          bounds:layers?[px(x)-2,py(y)-2,px(x)+dw+2,py(y)+dh+2]:null,paint:ctx=>{
          if (crop) {
            ctx.drawImage(im, crop.a * iw, 0, (crop.b-crop.a)*iw, ih,
              px(x), py(y), w*box.w, ih*scaleY);
          } else ctx.drawImage(im, px(x), py(y), iw*scaleX, ih*scaleY);
        } });
      }
    }
    for (const en of [...sess.enemies, ...crowd]) {
      const pose = swayPose(en, t, reduced);   // FB3-T5 (owner EV17): the border-boss army paces a short beat instead of standing still
      const h=U*(en.boss?BOSS_H:MOB_H);
      actor(pose.x,pose.y,h,ctx=>{
        const x = px(pose.x), y = py(pose.y);
        const kd = MOB.kinds[en.kindIdx] || MOB;
        const key = en.art || kd.img, stride = enemySteps.get(en);
        const face = pose.face ?? stride?.face ?? (en.x < P.x ? 1 : -1);
        const moving = !reduced && (pose.face ? pose.moving : !en.arrived);
        // The pacing crowd has no navigation route. Its beat pauses at each turn.
        const distance = pose.face ? t * .05 : stride?.distance || 0;
        if (!(moving && drawActorWalk(ctx, key, x, y, h, distance, face, stride?.direction)))
          drawStandee(ctx, key, x, y, h, t, '👹', mobStandFace(key, face, g.zone), moving);
      },{details:ctx=>{
        const x=px(pose.x),y=py(pose.y);
        if(en.hypno){
          ctx.save();ctx.strokeStyle='#a1ffe1';ctx.globalAlpha=.7;ctx.lineWidth=2;
          {const hh=U*(en.boss?BOSS_H:MOB_H);for(let k=0;k<7;k++){const sy=y-hh+(k/7+(t%700)/4900)*hh;ctx.beginPath();ctx.moveTo(x-U*(en.boss?.035:.024),sy);ctx.lineTo(x+U*(en.boss?.035:.024),sy);ctx.stroke();}}   // FB3-L4: the controlled reapers of a signal event get the lines at their own height
          ctx.restore();
        }
        if (en.id === nearId) {
          ctx.strokeStyle = `rgba(255,205,120,${0.55 + 0.35 * Math.sin(t / 260)})`;
          ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.ellipse(x, y, U * 0.05, U * 0.02, 0, 0, 7); ctx.stroke();
        }
      }});
    }
    if(guideBoss)actor(guideBoss.x,guideBoss.y,U*BOSS_H,ctx=>drawStandee(ctx,'zone-boss',px(guideBoss.x),py(guideBoss.y),U*BOSS_H,t,'👑',standSign(looks?.get('yomathat'),'R'),false,g.zone));
    if(releasedBoss)actor(releasedBoss.x,releasedBoss.y,U*BOSS_H,ctx=>{
      drawStandee(ctx,releasedBoss.art,px(releasedBoss.x),py(releasedBoss.y),U*BOSS_H,t,'👹',standSign(looks?.get('yomathat'),'R'),false,releasedBoss.sourceZone);
    });
    if(challengeBoss&&!releasedBoss)actor(challengeBoss.x,challengeBoss.y,U*BOSS_H,ctx=>{
      drawStandee(ctx,g.zone==='th'?'boss-frontier-th':'boss-frontier',px(challengeBoss.x),py(challengeBoss.y),U*BOSS_H,t,'👹',standSign(looks?.get(talker),g.zone==='cyberhell'?'R':'L'));
    });
    let looks=null,heroLook=0;   // FB10: while somebody talks everybody looks at them (read when the picture is painted, below)
    const talker=CHALLENGE_TALKER[g.zone];
    const paintHero=(ctx,shadow=true)=>{
      const moving = simClock - movedSim < WALK_GRACE_MS;
      if (!drawHeroWalk(ctx, px(P.x), py(P.y), U * HERO_H, moving ? walkDrawDistance(walkDistance, U * HERO_H) : 0, heroLook||P.face, heroLook?(heroLook<0?'left':'right'):direction, undefined, view?t:undefined, shadow))
        drawStandee(ctx, 'hero-yama', px(P.x), py(P.y), U * HERO_H, t, '👑', heroLook||P.face, moving, null, shadow);
    };
    actor(P.x,P.y,U*HERO_H,paintHero);
    const keeper=courtKeeper(g);
    const keeperId=g.zone==='west'?'cerberus':`guard-${g.zone}`;
    const staged=talkStage('road');   // FB9-T4: display only - the people of the scene who the court does not already draw
    if(staged){
      const unitPx=U*ADULT_H;
      const invader=invasion.find(e=>e.boss);   // FB13-EV2: the invading lord is already standing on the court - no second drawing of him for his lines
      const already=id=>id==='nira'||(keeper&&id===keeperId)||(challengeBoss&&!releasedBoss&&id===talker)||(invader&&id===talker)||((guideBoss||releasedBoss)&&id==='yomathat');
      const added=roadPeople(staged,id=>figureFor(id,{zone:g.zone,soulArt:staged.soulArt}),already);
      const away=x=>(x-P.x)*box.w/unitPx,boss=releasedBoss||guideBoss;
      looks=roadLooks(staged,added,{nira:away(NIRA[0]),...(keeper&&{[keeperId]:away(GUARD[0])}),...(boss&&{yomathat:away(boss.x)}),...(challengeBoss&&!releasedBoss&&{[talker]:away(challengeBoss.x)}),...(invader&&{[talker]:away(invader.x)})});
      heroLook=looks.get('yama')==='L'?-1:1;
      for(const p of added)p.face=looks.get(p.id);
      for(const p of added){
        const x=P.x+p.dx*unitPx/box.w, y=P.y+p.dy*unitPx/box.h;
        actor(x,y,unitPx*p.fig.unit,ctx=>drawFigure(ctx,p.fig,px(x),py(y),unitPx*.95,{t,speaking:staged.speaker===p.id,face:p.face,breathe:!reduced,
          veiled:p.id==='phantom404'&&!!staged.veiled}));
      }
    }
    if(keeper){
      const kh=U*ADULT_H*keeper.tall;
      actor(...GUARD,kh,ctx=>{
        drawStandee(ctx,keeper.art,px(GUARD[0]),py(GUARD[1]),kh,t,keeper.glyph,standSign(looks?.get(keeperId),'R',keeper.face),false,g.zone);
        if(keeper.controlled)drawControlledMark(ctx,px(GUARD[0]),py(GUARD[1]),kh,t,reduced);
      });
    }
    actor(...NIRA,U*ADULT_H*characterScale('nira'),ctx=>drawStandee(ctx,'crew-nira',px(NIRA[0]),py(NIRA[1]),U*ADULT_H*characterScale('nira'), t, '📋', standSign(looks?.get('nira'),'R',-1))); // E8: standing Nira faces left
    acts.sort((a,b)=>compareSceneryDepth(a.y,b.y,a.isForeground,b.isForeground));
    const alpha=view?.silhouette([P.x,P.y],t);
    if(alpha)actor(P.x,P.y,U*HERO_H,ctx=>{
      ctx.save();
      ctx.globalAlpha=alpha;
      paintHero(ctx,false);
      ctx.restore();
    },{overlay:true});
    if(layers)layers.depth(acts,{x:box.ox,y:box.oy,w:box.w,h:box.h});
    else acts.forEach(o=>o.paint(ctx));
    // Q5 / E7: atmosphere and weather cover the actors, under the captions and HUD.
    {
      const ctx=layers?layers.weather():base;
      if(light)light.draw(ctx,box,t,reduced,true);
      if(light&&g.zone==='west'){
        // The lit court has local banks over the ice. Keep the existing
        // snowfall above the actors without the two full-field fog passes.
        ctx.save();
        ctx.translate(box.ox,box.oy);
        drawBiomeWeather(ctx,g.zone,t,box.w,box.h,reduced,undefined,null,{layer:'top'});
        ctx.restore();
      }else{
        if(bgRec.ok&&courtyard)drawFrontierAtmosphere(ctx,g.zone,box,t,reduced);
        if(bgRec.ok)drawFrontierBiome(ctx, weather);
      }
      if(bgRec.ok)drawFrontierPostWeather(ctx, weather);
    }

    // ปุ่ม "เริ่มต่อสู้" ลอย — DOM element ที่ ui.js ส่งเข้ามา ไฟล์นี้แค่โชว์/ซ่อน/จัดตำแหน่งเป็น %
    // (ใช้ % แทนพิกเซลจริง กันปัญหาขนาด canvas จริง (backing store) กับขนาด CSS ไม่ตรงกันตอน dpr>1)
    if (fab) {
      if (nearId == null) { fab.hidden = true; }
      else {
        const en = sess.enemies.find(e => e.id === nearId);
        if (!en) { fab.hidden = true; }
        else {
          fab.textContent = invasion.length ? tr('challenge.fab', {name:getLang()==='en'&&en.boss?BOSS_NAMES_EN[g.zone]:en.name}) : tr('road.fight');
          fab.hidden = false;
          fab.style.left = `${(px(en.x)) / W * 100}%`;
          // Keep the fight prompt above the bottom HUD even at the lower corners.
          fab.style.top = `min(${(py(en.y) - U * (en.boss ? BOSS_H : MOB_H)) / H * 100}%, 98% - 186px)`;
          fab.dataset.enemyId = String(en.id);
        }
      }
    }
    if(guide){guide.hidden=!guideBoss||Math.hypot(P.x-guideBoss.x,P.y-guideBoss.y)>.09;if(!guide.hidden){guide.style.left=`${px(guideBoss.x)/W*100}%`;guide.style.top=`${(py(guideBoss.y)-U*BOSS_H)/H*100}%`;}}
    if (challenge) {
      challenge.hidden = !challengeBoss || !g.challengeCanTalk(P);
      if (!challenge.hidden) {
        challenge.textContent = tr('challenge.fab', {name:getLang()==='en'?BOSS_NAMES_EN[g.zone]:BOSS_NAMES[g.zone].frontier});
        challenge.style.left = `${px(challengeBoss.x) / W * 100}%`;
        challenge.style.top = `${(py(challengeBoss.y) - U * BOSS_H) / H * 100}%`;
      }
    }
    // FB12C-Y4: the keeper's talk button, like Nira's. The fight / boss / guide prompt always comes first - never two of them on each other.
    if (guardTalk) {
      const shown = nearFrontierKeeper(P, g.zone) && !invasion.length && (!fab || fab.hidden) && (!challenge || challenge.hidden) && (!guide || guide.hidden) && keeperTalkReady(g);
      guardTalk.hidden = !shown;
      if (shown) {
        const text = tr('challenge.fab', {name:guardName(g.zone, getLang())});
        if (guardTalk.textContent !== text) guardTalk.textContent = text;
        guardTalk.style.left = `${px(GUARD[0]) / W * 100}%`;
        guardTalk.style.top = `${(py(GUARD[1]) - U * ADULT_H * courtKeeper(g).tall) / H * 100}%`;
      }
    }
    if (nira) {
      const shown = nearFrontierNira(P, g.zone);
      nira.hidden = !shown;
      if (shown) {
        nira.style.left = `${px(NIRA[0]) / W * 100}%`;
        nira.style.top = `${(py(NIRA[1]) - U * ADULT_H * characterScale('nira')) / H * 100}%`;
      }
    }

    const emptyText=tr('road.empty'),emptyY=py(.22)-U*.02;
    const emptyLabel=c=>label(c,emptyText,W/2,emptyY,13,'rgba(240,225,215,.72)');
    const empty=!sess.enemies.length&&!opts.still;   // FB6 BA7: behind a reward window the field is only a picture - no waiting note on it
    if(layers)layers.caption('empty',empty?emptyText:null,W/2,emptyY,13,10001,emptyLabel);
    else if(empty)emptyLabel(ctx);
  }

  function frame(now) {
    if (dead) return;
    if (!alive()) { api.destroy(); return; }
    // Avoid building the full stack of light and actor layers for an empty
    // courtyard. Wait only while the initial load is actually covered.
    if (!opts.still && g.sceneLoading && !bgRec.ok && getGraphicsMode()==='performance') {
      last=now; raf=requestAnimationFrame(frame); return;
    }
    if (opts.isPaused?.()) { last=now; if (opts.still && (now - born < 3000 || talkStage('road') && now - heldAt > 100)) { heldAt = now; draw(born); } raf=requestAnimationFrame(frame); return; }   // a held picture repaints the same moment while late art (the keeper) arrives
    // F1 — ไล่เวลาจริงให้ครบ หั่นเป็นก้อนเล็ก (เดิมตัดที่ 50ms: เฟรมช้าแล้วเดินช้าลงอีก)
    const dt = Math.min(250, now - last); last = now;
    for (const s of walkSlices(dt)) { step(s); if (dead) return; }
    if (sess.arrived) { sess.arrived = false; nextSpawn = now + ARRIVAL_QUIET; }   // counted from the first moment he can walk, not while the welcome pages are open
    if (now >= nextSpawn) { spawnOne(); nextSpawn = now + SPAWN_EVERY; }
    draw(now);
    raf = requestAnimationFrame(frame);
  }

  const api = {
    nearId: () => nearId,
    canTalkGuide:()=>!!guideBoss&&Math.hypot(P.x-guideBoss.x,P.y-guideBoss.y)<=.09,
    canTalkChallenge: () => !!challengeBoss && g.challengeCanTalk(P),
    releasedBoss:()=>releasedBoss,
    enemyCount: () => sess.enemies.length,
    getEnemy: id => sess.enemies.find(e => e.id === id),
    removeEnemy: id => { const i = sess.enemies.findIndex(e => e.id === id); if (i >= 0) sess.enemies.splice(i, 1); },
    start() { born = last = performance.now(); if (opts.still) draw(born); raf = requestAnimationFrame(frame); },
    destroy() {
      dead = true;
      cancelAnimationFrame(raf);
      layers?.destroy();
      removeEventListener('keydown', onKey);
      removeEventListener('keyup', onKey);
      cv.removeEventListener('pointerdown', onDown);
      if (fab) fab.hidden = true;
      if (nira) nira.hidden = true;
      if (challenge) challenge.hidden = true;
      if (guide) guide.hidden=true;
    },
  };
  return api;
}
