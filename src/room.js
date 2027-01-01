import {decodedArt} from './decoded-art.js';
import {YARD_MASKS} from './yard-masks.js';
import {ROOM_CUTOUT_BOUNDS} from './room-cutout-bounds.js';
import { getGraphicsMode, graphicsProfile } from './graphics-setting.js';
import {canteenRoomFrame,WAIT_SPOTS,ASIA_CANTEEN_ROOM,asiaCanteenMotion} from './canteen-room-motion.js';
export {canteenServerPoint,ASIA_CANTEEN_ROOM,asiaServerPoint,ASIA_CANTEEN_ROOM as WEST_CANTEEN_ROOM,westServerPoint} from './canteen-room-motion.js';
import {roomBlockout,roomFades} from './route-blockout/room-floor.js';
import {roomFlames,WEST_FRONT,flameSheet} from './route-blockout/room-flames.js';
import {bakeCutout,stampRects} from './cutout-stamp.js';
import {drawShackles,shackleSheet} from './route-blockout/room-shackles.js';
import {roomLighting} from './route-blockout/room-light.js';
import { MAGIC_MIRROR_URL } from './asset-preload.js';
import {residentRoom, residentBackdrop} from './zone-rooms.js';
import { LAN_LAYERS, TARANG_LAMPS, TH_TERRACES } from './room-art-assets.js?v=minigame-review-20261011-j4-n1';
import {advanceWorkerMealMotions,projectWorkerMealMotion} from './worker-meal-motion.js';
import {punishmentLevel} from './punishment.js';
import {KITCHEN,canteenCookPose,cookProgress,canteenPoint,canteenActive} from './canteen.js';
import {residentPresent,keeperPresent} from './crew-presence.js';
import {characterScale,mapWorkerHeight} from './character-scale.js';
import {TEA_ENTRY,teaSeatPoint,teaRoomStaff,teaRoomArrivals,teaRestSprite} from './tea-staff-rest.js';
import { drawSchoolProps } from './sword-school-props.js?v=minigame-review-20261011-j2-l4a';
import { mirrorObstacle, mirrorClearPosition, MIRROR_FOOT, MIRROR_SORT_Y, mirrorHeroSortY, LENS_HOLE, LENS_FOOT, drawTowerLens, towerLensImage, MIRROR_FOCUS_Y, MIRROR_ROOM_LAYOUT } from './mirror-charge.js?v=minigame-review-20261011';
import { gateArrivals, gateKarma, GATE_EFFECT_MS, gateEffectPose, drawGateEffect } from './h4-location-ui.js';
import { actorStanding } from './actor-recovery.js';
import { drawYamaSword, SWORD_DURATION_MS } from './yama-sword.js?v=20261009-f2-merge-f3-f4-sala-books-mirror-art-book-art-oriverse-25d-g1-g3b';
import { drawYamaTea, warmYamaTea, yamaTeaSleepOffset } from './yama-animation.js?v=20261015-live-v1';
import { warmForge, forgePose, drawForge } from './yama-forge.js';
import { fitSoulName, soulNameplateWidth } from './soul-nameplate.js';
import { drawAnimatedSprite } from './combat-sprites.js?v=night-v1';
import { potLayout, drawPotSoul } from './pot-souls.js';
import { TEA_SLEEP_MS, TEA_WAKE_MS, RECOVERY_LIE_MS, RECOVERY_SLEEP_MS, RECOVERY_TOTAL_MS, teaSleepPhase, teaRecoveredHp, recoveryPhase, NIRA_DOOR, niraRunPose, niraBedside, teaDeparturePose, roomImageBox, sleepSpriteWidth } from './tea-recovery.js';
import { regenMp } from './mp-regen.js';
// room.js — ฉากภายในของสถานีหนึ่งหลัง (10 ก.ย. 2569)
//
// ห้องสถานีแสดงวิญญาณ ผู้คุม และตัวละครที่ผู้เล่นบังคับเดินได้
//
// เดิมหน้าสถานีเป็นการ์ดนิ่ง ๆ วางรูปวิญญาณเรียงกันหน้าฉาก — ไม่มีอะไรให้ทำนอกจากกดปุ่ม
// ตอนนี้เป็นฉากจริง: ภาพที่เจ้าของวาดวางเต็มกรอบ (contain ไม่ครอป จุดยึดจะได้ตรงเสมอ)
// แล้วโค้ดวางคน "ตามจุดยึด" ที่วัดจากภาพนั้นเป็นสัดส่วน 0-1
//
// **จุดยึดอยู่ที่ ROOMS ใน data.js ที่เดียว** — วาดฉากใหม่/เปลี่ยนภาพ แก้ตัวเลขชุดเดียวจบ
// ไม่มีพิกัดพิกเซลฝังอยู่ในไฟล์นี้เลย

import { pathWalkPose } from './escort.js';
import { walkDirection } from './walk-direction.js';
import { walkStridePx, walkSlices, walkDrawDistance, WALK_GRACE_MS, WALK_MAX_CATCHUP_MS } from './walk-motion.js';
import { ITEMS, BAL } from './data.js';
import { drawStandee, drawCrewWalk, drawHeroWalk, drawSoul, drawFire, img, imgState, rr } from './art.js';
import {drawWorker,drawCounterPlate,workerCarryReady,assignWorkerEscort,releaseWorkerEscort,zoneWorkers} from './workers.js';
import { getLang } from './i18n.js';
import { drawContactShadow } from './scene-style.js';
import { drawExitMarker } from './exit-marker.js';
import { makeRoomTreeWind, roomWindAt } from './room-tree-wind.js';
import { gpuLossEpoch } from './gpu-budget.js';
import { makeRoomFx } from './room-fx.js';   // FB3-T10: the weather of the outside map, in the open parts of the room
import { frontTreeArt } from './front-tree-colour.js';   // FB3-T9: the colour of the front tree follows the building's place on the map
import { txName } from './story-en.js';

const HERO_H = 0.13 * characterScale('yama');      // ความสูงตัวละครเทียบกับด้านสั้นของกรอบภาพ
const CREW_H = 0.13;
const WORKER_H = mapWorkerHeight(CREW_H);   // beside Yama a worker is as tall as on the town map
const SIT_RISE_STAND_MS = 620;
// Match the face in the tea sprite to the newly seated frame before the body moves off the cushion.
const SIT_RISE_SEAT_OFFSET = {
  th: [-.10, -.11],
  asia: [-.17, -.10],
  west: [-.025, -.18],
  cyberhell: [-.125, -.085],
};
const riseEase = (elapsed, start, end) => {
  const p = Math.max(0, Math.min(1, (elapsed - start) / (end - start)));
  return p * p * (3 - 2 * p);
};
const SOUL_H = 0.085;     // วิญญาณเล็กกว่าคนเป็น — ต้องพอดีปากกระทะ ไม่ใช่ล้นออกมา
const MAGIC_MIRROR_W = 0.064;   // N1/N1b: กระจกวิเศษภาพจริงบนฐานดอกบัว (แยกจากฉากหลัง เพื่อให้ปรากฏหลังผู้เล่นวางกระจกเท่านั้น)
let magicMirror = null;
function magicMirrorImg() {
  if (!magicMirror) { magicMirror = { el:new Image(), ok:false }; magicMirror.el.onload = () => { magicMirror.ok = true; }; magicMirror.el.src = MAGIC_MIRROR_URL; }
  return magicMirror.ok ? magicMirror.el : null;
}
const MIRROR_W = 0.075;   // ความกว้างฐาน/แผ่นกระจกเทียบความกว้างภาพฉาก (เดิมกำหนดใน mirror-charge.js ผ่าน CSS)
const GATE_DOOR = [0.5, 0.25];   // ประตูกลางของประตูสวรรค์ (สัดส่วนภาพฉาก) — ปลายทางของดวงไฟตอนไปเกิดใหม่
let reducedQuery;   // P6: เรียกทุกเฟรมจากฉากกระทะ → เก็บ MediaQueryList ไว้ใช้ซ้ำ ไม่สร้างใหม่ทุกครั้ง
const prefersReducedMotion = () => { try { return !!(reducedQuery ||= matchMedia('(prefers-reduced-motion: reduce)')).matches; } catch { return false; } };
const poseCache = new Map();
/** โหลดภาพท่าตรง ๆ จาก path (ท่า atk ของชุด) — คืน null ถ้ายังไม่โหลดเสร็จ/ไม่มีไฟล์ */
function poseImg(src) {
  if (!src) return null;
  let r = poseCache.get(src);
  if (!r) { r = { el: new Image(), ok: false }; r.el.onload = () => { r.ok = true; }; r.el.src = src; poseCache.set(src, r); }
  return r.ok ? r.el : null;
}
const LYING_W_FALLBACK = 0.24;   // ความกว้างท่านอนเดิม (U) — ใช้เมื่อวัดพิกเซลไม่ได้เท่านั้น
const solidCache = new WeakMap();
/** สัดส่วนพิกเซลทึบ (alpha>200) ของภาพ 0-1 — วัดจากสำเนาย่อ ≤256px; คืน null ถ้าอ่านพิกเซลไม่ได้ */
function solidFraction(el) {
  if (solidCache.has(el)) return solidCache.get(el);
  let out = null;
  try {
    const k = Math.min(1, 256 / Math.max(el.naturalWidth, el.naturalHeight)), w = Math.max(1, Math.round(el.naturalWidth * k)), h = Math.max(1, Math.round(el.naturalHeight * k));
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(el, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h).data; let n = 0;
    for (let i = 3; i < d.length; i += 4) if (d[i] > 200) n++;
    out = n / (w * h);
  } catch { out = null; }
  solidCache.set(el, out); return out;
}
/** ความกว้างท่านอน (หน่วย U) ให้ตัวเท่าท่ายืน */
function lyingWidth(down, stand) {
  if (!down?.naturalWidth || !stand?.naturalWidth) return LYING_W_FALLBACK;
  return sleepSpriteWidth(solidFraction(stand), solidFraction(down), down.naturalHeight / down.naturalWidth, HERO_H) ?? LYING_W_FALLBACK;
}
// Same alpha > 200 measurement as lyingWidth, baked once per outfit so an
// emergency recovery never reads the canvas. Multipliers of HERO_H, nap / defeat.
const teaWidths = {
  th:[.940542,1.176203], asia:[.953207,1.323253],
  west:[1.031364,1.143603], cyberhell:[1.056954,1.227989],
};
const REACH  = 0.17;      // ระยะเอื้อมถึงจุดลงมือ — ยืนใกล้ ๆ ก็พอ ไม่ต้องเดินจ่อ

// The two front lamps narrow the tea pavilion entrance. Turn in the aisle
// before fanning out to the outer seats. Use the two free spots on the left
// to keep seat 0 clear of Yama's cushion and seat 12 off the lamp base.
export function cyberhellTeaPoint(seat, progress=1) {
  const [x,y] = seat===0 ? [.27,.57] : seat===12 ? [.27,.68] : teaSeatPoint(seat);
  if (progress===1) return [x,y];
  const [u,v] = TEA_ENTRY;
  const turn = .68;
  if (y > turn) return [u+(x-u)*progress, v+(y-v)*progress];
  const first = v-turn, last = Math.hypot(x-u,y-turn);
  const d = progress*(first+last);
  if (d < first) return [u,v-d];
  const t = (d-first)/last;
  return [u+(x-u)*t,turn+(y-turn)*t];
}

/** ตรวจตลอดทางในหนึ่งเฟรม ไม่ให้ก้าวข้ามช่องที่ห้ามเดินซึ่งแคบกว่าระยะก้าว */
/** FB3-MN5: where the idle workers stand in the canteen room (normalised room coordinates: the empty floor left of the door - owner m4 arrow) */
const ROOM_CANTEEN_SPOTS=[[.36,.56],[.44,.66],[.30,.68],[.38,.78],[.52,.72],[.26,.80]];
// CT1 coordinates traced at half the native 1664 × 936 resolution.
const terrace = points => points.map(([x,y])=>[x/832,y/468]);
export const TH_CANTEEN_ROOM = {
  cover:true, me:[.58,.81], act:[.5,.7], exit:{x:.865,y:.95,reach:.04},   // the 16:9 painting fills the wider room frame (owner 22 Dec: no black sides)
  // Behind the counter: left of the stove, at the steamer, by the big pot (owner 22 Dec).
  cooks:[[.537,.418,1],[.633,.44,-1],[.478,.4,-1]],
  spots:terrace(WAIT_SPOTS),
  walk:[{
    poly:terrace([[47,243],[111,222],[129,219],[241,183],[248,186],[267,190],[285,182],
      [309,184],[320,188],[644,241],[704,251],[714,264],[709,280],[723,291],
      [704,301],[702,336],[715,352],[791,467],[687,467],[609,363],[590,359],
      [575,391],[452,451],[435,446],[419,453],[296,387],[293,378],[271,366],
      [266,368],[153,297],[148,285],[129,274],[125,280]]),
    // The rear edges overlap the kitchen boundary so there is no path behind the counter.
    holes:[
      terrace([[317,168],[644,228],[645,263],[617,277],[578,267],[569,270],
        [547,264],[547,259],[370,213],[359,214],[335,208],[335,201],[317,197]]),
      terrace([[623,218],[717,235],[716,266],[699,265],[641,247]])
    ]
  }]
};
export function walkSegmentInside(x1, y1, x2, y2, inArea) {
  const steps = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 0.002));
  for (let i = 1; i <= steps; i++) {
    const f = i / steps;
    if (!inArea(x1 + (x2 - x1) * f, y1 + (y2 - y1) * f)) return false;
  }
  return true;
}

const bgCache = new Map();
const lumCache = new Map();

/** ปรับแสงฉากให้เท่ากันทุกห้อง — ภาพที่เจ้าของวาดมาสว่างไม่เท่ากัน
 *  หอทะเบียนกรรมมืดกว่าห้องอื่นราวหนึ่งในสาม เข้าไปแล้วแทบมองไม่เห็นอะไรเลย
 *  (เจ้าของเจอ 10 ก.ย. 2569) · วัดความสว่างเฉลี่ยจากภาพย่อครั้งเดียวแล้วจำไว้
 *  ห้องไหนอยากคุมเองก็ใส่ bright ใน ROOMS ทับได้ */
// เป้าความสว่างเฉลี่ยของฉากในห้อง (0-255)
// 74 ยังมืดเกินไปบนจอจริง เจ้าของบอกว่า "มืดทุกหน้าเลย" (10 ก.ย. 2569)
const LUM_TARGET = 86;

/** เบราว์เซอร์นี้ตั้ง ctx.filter ได้ไหม — เช็คครั้งเดียว
 *  (เช็คหลัง restore ไม่ได้ เพราะค่ามันถูกคืนกลับเป็น none เสมอ ไม่ว่าจะรองรับหรือไม่) */
let filterOk = null;
function canFilter() {
  if (filterOk !== null) return filterOk;
  try {
    const c = document.createElement('canvas').getContext('2d');
    c.filter = 'brightness(1.2)';
    filterOk = c.filter !== 'none' && c.filter !== '';
  } catch { filterOk = false; }
  return filterOk;
}
/** เบราว์เซอร์นี้ผสมสีแบบ color/multiply บน canvas ได้ไหม — เช็คครั้งเดียว
 *  ถ้าไม่ได้ ค่า globalCompositeOperation จะถูกเมินเงียบ ๆ แล้วสีทองกับไล่เงาจะถูกวาด "ทับ" ฉากทั้งใบ
 *  กรณีนั้นข้ามการย้อมแสงไปเลยดีกว่า (เห็นฉากสว่างเกิน ดีกว่าเห็นแผ่นสีทึบ) */
let blendOk = null;
function canBlend() {
  if (blendOk !== null) return blendOk;
  try {
    const c = document.createElement('canvas').getContext('2d');
    c.globalCompositeOperation = 'color';
    const a = c.globalCompositeOperation;
    c.globalCompositeOperation = 'multiply';
    blendOk = a === 'color' && c.globalCompositeOperation === 'multiply';
  } catch { blendOk = false; }
  return blendOk;
}

/** ลดแสงฉากที่ "สว่างเกิน" ลงมา — ค่าอยู่ที่ ROOMS[k].light ใน data.js (ตอนนี้มีแค่ประตูสวรรค์)
 *  brightOf() ข้างล่างยกแสงได้อย่างเดียว (Math.max(1, …)) ภาพที่สว่างเกินจึงหลุดผ่านไปทั้งใบ
 *  ประตูสวรรค์ความสว่างเฉลี่ย 195 ขาวจ้าเกือบครึ่งภาพ ขณะที่ห้องอื่นอยู่ราว 45-93 (เจ้าของเจอ 10 ก.ย. 2569)
 *  shade ไล่เงาเทากลางแบบ multiply เป็นวงรอบ at (ประตู) ตรงกลางมืดน้อย ขอบมืดมาก
 *              ประตูจึงยังเป็นจุดที่สว่างที่สุดในภาพ = ยังดูออกว่าแสงมาจากสวรรค์
 *  ไฟล์ภาพไม่ถูกแก้ — ถ้าวาดฉากใหม่ให้โทนถูกแล้ว ลบ light ออกจาก ROOMS ได้เลย */
function applyLight(ctx, L, box) {
  if (!L || !canBlend()) return;
  ctx.save();
  ctx.beginPath(); ctx.rect(box.ox, box.oy, box.w, box.h); ctx.clip();
  if (L.tint) {
    ctx.globalCompositeOperation = 'color';
    ctx.globalAlpha = L.mix ?? 0.5;
    ctx.fillStyle = L.tint;
    ctx.fillRect(box.ox, box.oy, box.w, box.h);
  }
  if (L.shade) {
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'multiply';
    const at = L.at || [0.5, 0.5];
    const cx = box.ox + at[0] * box.w, cy = box.oy + at[1] * box.h;
    const gr = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(box.w, box.h) * (L.r ?? 0.75));
    L.shade.forEach(([pos, col]) => gr.addColorStop(pos, col));
    ctx.fillStyle = gr;
    ctx.fillRect(box.ox, box.oy, box.w, box.h);
  }
  ctx.restore();
}

function brightOf(bg, src) {
  if (lumCache.has(src)) return lumCache.get(src);
  let f = 1;
  try {
    const c = document.createElement('canvas');
    c.width = c.height = 48;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(bg, 0, 0, 48, 48);
    const d = x.getImageData(0, 0, 48, 48).data;
    let sum = 0;
    for (let i = 0; i < d.length; i += 4) sum += (d[i] * 299 + d[i + 1] * 587 + d[i + 2] * 114) / 1000;
    const mean = sum / (d.length / 4);
    f = Math.max(1, Math.min(2.4, LUM_TARGET / Math.max(1, mean)));
  } catch { f = 1; }
  lumCache.set(src, f);
  return f;
}
/** โหลดภาพฉากของสถานี — ไม่มีไฟล์ก็ถอยไปเวทีกลาง */
function bgOf(src, fallback) {
  const decoded = residentRoom(src);
  if (decoded) return decoded;
  if (bgCache.has(src)) { const r = bgCache.get(src); return r.ok ? r.el : (fallback ? bgOf(fallback) : null); }
  const el = new Image();
  const rec = { el, ok: false };
  el.onload = () => { rec.ok = true; };
  el.onerror = () => { rec.ok = false; };
  el.src = src;
  bgCache.set(src, rec);
  return null;
}

// Transparent near-side rails and posts, registered to the exact room painting.
const TH_TEA_BG = 'img/tea-th-recovery-v2.webp';
const TH_TEA_TABLE = { src:'img/rooms-wide/th-tea-table-v2.webp', y:.512 };
const ASIA_CANTEEN_BG = 'img/food-art/interior-asia-v1.webp';
const PINE = 'img/frontier-route/tree-pine-v2.webp';
const TH_CANTEEN_BG = 'img/food-art/interior-th.webp';
const TH_LAN_BG = 'img/rooms-wide/th-lan-v2.webp';
const TH_TARANG_BG = 'img/rooms-wide/th-tarang-v2.webp';
const TH_KRATA_BG = 'img/rooms-wide/th-krata-v2.webp';
// Sort by the near edge of each footprint, not the top of the painted object.
const ROOM_DEPTH_LAYERS = {
  [TH_CANTEEN_BG]: [
    {src:'img/rooms-wide/th-canteen-kitchen-v1.webp', y:180/468},
    {src:'img/rooms-wide/th-canteen-shelf-v1.webp', y:246/468},
    ...[195,210,226,241,261].map((bottom,i)=>({
      src:`img/rooms-wide/th-canteen-counter-${i+1}-v1.webp`, y:bottom/468,
    })),
  ],
  [TH_LAN_BG]: LAN_LAYERS,
  [TH_TEA_BG]: [TH_TEA_TABLE],
  [TH_TARANG_BG]: TARANG_LAMPS.map(([, , y], i) => ({
    src:`img/rooms-wide/th-tarang-lamp-${i+1}-v1.webp`, y,
  })),
  [TH_KRATA_BG]: [
    { src:'img/rooms-wide/th-krata-jars-v1.webp', y:.630 },
    { src:'img/rooms-wide/th-krata-forge-v1.webp', y:.710 },
    { src:'img/rooms-wide/th-krata-shed-v1.webp', y:.755 },
  ],
};
const ROOM_FOREGROUNDS = {
  [TH_TEA_BG]: 'img/rooms-wide/th-tea-front-v2.webp',
  [TH_CANTEEN_BG]: 'img/rooms-wide/th-canteen-front-v2.webp',
  [TH_KRATA_BG]: 'img/rooms-wide/th-krata-front-v2.webp',
  [TH_LAN_BG]: 'img/rooms-wide/th-lan-front-v2.webp',
  [TH_TARANG_BG]: 'img/rooms-wide/th-tarang-front-v2.webp',
};

const FRONT_CACHE = { default:'?v=sl1-20261210', [TH_CANTEEN_BG]:'?v=ct1-20261217', [TH_LAN_BG]:'?v=sl5-20261216', [TH_KRATA_BG]:'?v=sl3-20261210', [TH_TARANG_BG]:'?v=sl4-20261212',
  ...Object.fromEntries(Object.keys(TH_TERRACES).map(src=>[src,'?v=cr2-20261218'])),
  'img/rooms-wide/th-ngiw.webp':'?v=fb5c7-20261220',
};
const RED_TREE = 'img/theme-v4/town-tree-red-th-v1.webp';
const CLIFF_TREE = 'img/map-zone1/v7r/sprites/pilot-red-tree-00.webp';

// Roots sit outside each terrace. Height is a fraction of the room image height.
const ROOM_FRONT_TREES = {
  [ASIA_CANTEEN_BG]: [
    {src:PINE, wind:'pine', x:.405, y:1.18, height:.62},
    {src:PINE, wind:'pine', x:1.066, y:1.165, height:.52},
  ],
  [TH_CANTEEN_BG]: [
    {src:RED_TREE, wind:'banyan', x:.405, y:1.18, height:.62, afterRail:true},
    {src:CLIFF_TREE, wind:'cliff', x:1.03, y:1.2, height:.52},   // rooted below the frame: only the crown shows
  ],
  [TH_TEA_BG]: [{src:CLIFF_TREE, wind:'cliff', x:.125, y:1.14, height:.49}],
  [TH_KRATA_BG]: [{src:RED_TREE, wind:'banyan', x:.105, y:1.13, height:.50}],
  [TH_LAN_BG]: [{src:CLIFF_TREE, wind:'cliff', x:.94, y:1.14, height:.53, canopyY:352/459}],
  [TH_TARANG_BG]: [{src:RED_TREE, wind:'banyan', x:.105, y:1.14, height:.49}],
};

export function roomFrontTrees(bgSrc,def,plan) {
  return (ROOM_FRONT_TREES[bgSrc] || []).map(tree => {
    // The old banyan has stray, detached 1/255 alpha specks above
    // the crown. Only the preview uses its cleaned silhouette.
    if (plan && tree.src===RED_TREE) return {...tree,src:'img/rooms-wide/th-canopy-v3.webp',opacity:1};
    if (bgSrc === ASIA_CANTEEN_BG || bgSrc === TH_LAN_BG || bgSrc === TH_TARANG_BG || bgSrc === TH_CANTEEN_BG) return {...tree, opacity:1};
    const art = frontTreeArt(def.k); return art ? {...tree, src:art, wind:'banyan', opacity:1} : {...tree, opacity:1};
  });
}

/** ฉากภายในหนึ่งห้อง — เรียก destroy() ทุกครั้งที่ปิดหน้า ไม่งั้นลูปเฟรมค้างอยู่ตลอดเกม */
export function makeRoom(cv, g, def, room, bgSrc, bgFallback, alive = () => true) {
  if(g.zone==='th'&&bgSrc===TH_CANTEEN_BG)workerCarryReady('th'); // decode the tray before the first serving
  const plan = roomBlockout(g.zone, def.k, bgSrc);
  const layered = plan?.zone === 'west' || plan?.zone === 'cyberhell';
  const bakedCuts = plan?.zone === 'asia' || layered;
  const terraceMotion = bakedCuts && def.k === 'canteen' ? asiaCanteenMotion(plan) : null;
  if (terraceMotion) room = {...room, ...ASIA_CANTEEN_ROOM};
  let terraceFrame;
  if (terraceMotion && plan.zone === 'west') room.fogScale = 0; // Keep the snow outside, the dark boards clear.
  const flames = plan && roomFlames(plan);
  const shackled = plan && def.k === 'tarang';
  let backdropSheet;
  // Keep sparse, full-frame source images out of the canvas command
  // buffer. Each stamped mask retains only its native painted bounds.
  // The long diagonal rails span almost the whole picture. Clip the decoded
  // texture directly here instead of copying two near-full-frame canvases.
  const stamps = bakedCuts && bgSrc !== ASIA_CANTEEN_BG ? new Map() : null;
  function roomStamp(src,image,[top,bottom,left,right]){
    const epoch=gpuLossEpoch();
    const old=stamps.get(src);
    if(old?.image===image && old.epoch===epoch)return old;
    const canvas=document.createElement('canvas');
    canvas.width=right-left;
    canvas.height=bottom-top;
    canvas.getContext('2d').drawImage(image,-left,-top);
    const stamp={image,epoch,canvas,left,top};
    stamps.set(src,stamp);
    return stamp;
  }
  // The cyber yard has 21 full-size layers, but on the backdrop path
  // only their binary coverage reaches the actor canvas. Expand a cut on
  // first use, not on entry. The colour path still uses the original art.
  function yardStamp(src, runs, [top,bottom,left,right]) {
    const epoch = gpuLossEpoch();
    const old = stamps.get(src);
    if (old?.epoch === epoch) return old.canvas;
    const canvas = document.createElement('canvas');
    canvas.width = right-left;
    canvas.height = bottom-top;
    const ctx = canvas.getContext('2d');
    const mask = ctx.createImageData(canvas.width,canvas.height);
    const pixels = new Uint32Array(mask.data.buffer);
    for (let i=0; i<runs.length; i+=2) pixels.fill(0xffffffff,runs[i],runs[i]+runs[i+1]);
    ctx.putImageData(mask,0,0);
    stamps.set(src,{epoch,canvas});
    return canvas;
  }
  // PF6: rooms that draw their cutouts onto the actor canvas (Zone 1) keep a cropped, already-brightened copy of each.
  const baked = new Map();
  const cutouts = new Map();
  function cutoutLayer(src) {
    const url = src + frontCache;
    if (!ROOM_CUTOUT_BOUNDS[src] || typeof createImageBitmap !== 'function') return bgOf(url);
    if (!cutouts.has(src)) {
      cutouts.set(src, null);
      decodedArt(url).then(image => {
        if (dead) image.close?.();
        else cutouts.set(src, image);
      }).catch(() => { /* keep the missing layer absent */ });
    }
    return cutouts.get(src);
  }
  let bakesLeft = 0;
  function litStamp(src,source,left,top,brightness){
    const epoch=gpuLossEpoch();
    const old=baked.get(src);
    if(old?.source===source && old.epoch===epoch && old.brightness===brightness)return old;
    if(!bakesLeft || !globalThis.document?.createElement)return null;   // one new copy a frame: opening a room must not stall
    bakesLeft--;
    const stamp={...bakeCutout(source,left,top,brightness,src),source,brightness};
    baked.set(src,stamp);
    return stamp;
  }
  const beginFades = plan && roomFades(plan);
  const lighting = plan?.lit ? roomLighting(plan) : null;
  if (plan) room = {...room, suppressLampGlow:true};
  const P = { x: room.me[0], y: room.me[1], tx: null, ty: null, face: 1, heroDepth:plan?.heroDepth };
  if (plan) [P.x,P.y] = plan.snap(P.x,P.y);
  const terrace = TH_TERRACES[bgSrc];
  const foregroundSrc = plan?.front || terrace?.front || ROOM_FOREGROUNDS[bgSrc];
  const layers = terrace?.layers || ROOM_DEPTH_LAYERS[bgSrc] || [];
  const depthLayers = plan?.layers ?? layers;
  // The lens foot overlaps the painted right crystal. Queue it just after
  // that post so an approaching actor's stencil cannot erase half its base.
  const lensDepth = plan?.zone === 'cyberhell' && def.k === 'krajok'
    ? depthLayers.find(layer=>layer.src.includes('-sides-v')).y : LENS_FOOT[1];
  const bakedTea = bakedCuts && def.k === 'tea';
  const cyberTea = bakedTea && plan.zone === 'cyberhell';
  const teaTable = bgSrc === TH_TEA_BG ? depthLayers[0]
    : bakedTea ? depthLayers.find(layer=>layer.src.includes('-tea-seat-v')) : null;
  const teaBed = bakedTea && depthLayers.find(layer=>layer.src.includes('-bed-v'));
  const frontCache = FRONT_CACHE[bgSrc] || FRONT_CACHE.default;
  const opaqueFrontTrees = bgSrc === TH_CANTEEN_BG || bgSrc === TH_LAN_BG || teaTable || bgSrc === TH_KRATA_BG || bgSrc === TH_TARANG_BG;
  // FB3-T9 (owner 22 Nov): left of the map = red, middle = green, right = white (the banyan of that colour, same place and height as before); (these room pictures are Zone 1's)
  const frontTrees = roomFrontTrees(bgSrc,def,plan);
  let treeFrameAt, windStartedAt;
  const roomFx = makeRoomFx({ zone:g.zone, bgSrc, room, mirror:!!room.mirror, reduced:prefersReducedMotion });   // FB3-T10 (O3): only the open air of this picture (src/room-open-areas.js)
  // Keep the static room art and the small weather canvas behind the actor canvas.
  const backdrop = roomFx.active && cv.parentElement?.classList?.contains('st-room')
    ? document.createElement('canvas') : null;
  const backdropCtx = backdrop?.getContext('2d');
  // Composite the two small light maps at their own resolution. The room
  // already scales its weather this way. Leave actors and labels above both.
  const lightLayer = backdropCtx && lighting && (layered ||
    (plan.zone === 'asia' && ['dab','lan','krajok','sawan','tea','canteen'].includes(def.k))) ? document.createElement('canvas') : null;
  if (lightLayer) {
    lightLayer.width = Math.ceil(plan.width / 6);
    lightLayer.height = Math.ceil(plan.height / 6);
    lightLayer.setAttribute('aria-hidden','true');
    Object.assign(lightLayer.style, { position:'absolute', pointerEvents:'none', zIndex:'0', background:'transparent', borderRadius:'0' });
  }
  let lightFrame;
  let backdropImage, backdropEpoch = -1, weatherLayer, topLayer;
  const previousCanvasStyle = backdropCtx ? { background:cv.style.background, zIndex:cv.style.zIndex, position:cv.style.position } : null;
  if (backdropCtx) {
    backdrop.setAttribute('aria-hidden','true');
    Object.assign(backdrop.style, { position:'absolute', inset:'0', pointerEvents:'none', zIndex:'0' });
    // On wide layouts the room is a block. Position the actor canvas so its
    // z-index still puts it above the absolutely positioned backdrop.
    if ((globalThis.getComputedStyle?.(cv)?.position ?? 'static') === 'static') cv.style.position='relative';
    cv.style.background = 'transparent';
    cv.style.zIndex = '1';
    cv.after(backdrop);
    if (lightLayer) backdrop.after(lightLayer);
  }
  const mirrorRoom = !!room.mirror;       // 29M: ภาพศาลาไทยใหม่ไม่ต้องกลับซ้ายขวาแล้ว (บันไดอยู่ล่างขวาในไฟล์)
  const KEY = {};
  const prisonScans = new Map(), gateEffects = new Map(), visibleGateSlots = new Map(), prisonEscorts = new Map(), waitSlots = new Map();   // waitSlots: id วิญญาณที่ยืนรอในตะราง/ประตู → ช่องที่วาด (ให้ปุ่มใบวินิจฉัยลอยเหนือหัว)
  let raf = 0, last = performance.now(), dead = false;
  let box = { ox: 0, oy: 0, w: 1, h: 1 };     // กรอบที่ภาพฉากถูกวางจริงบน canvas

  /** ข้อ A คุณเป้ 24 ก.ย. 2569 — จุดนั่งพักฟื้นบารมี มีเฉพาะศาลาน้ำชา (def.k === 'tea')
   *  ใช้จุด "act" เดิมของห้องเป็นที่นั่ง (ศาลาไม่เคยมีปุ่มลงมืออื่นอยู่แล้ว ไม่ชนกัน)
   *  sitting=true ระหว่างนั่ง: ล็อกไม่ให้เดิน เติม MP ด้วยเวลาจริง (ไม่ผ่าน g.step() ที่พักไปพร้อมกล่องโมดัล)
   *  ลุกเองอัตโนมัติเมื่อเต็ม · ผู้เล่นกด "ลุกขึ้น" เองก่อนเต็มก็ได้ (ui.js เรียก api.setSit(false)) */
  const canSit = def.k === 'tea';
  const roomOutfit = g.outfit || g.zone;
  warmForge(roomOutfit,'idle');
  warmForge(roomOutfit,'walk');
  if (def.k==='krata') warmForge(roomOutfit,'fire');
  if (canSit) {
    warmYamaTea(roomOutfit);
    warmForge(roomOutfit,'hop');
  }
  let sitting = false, sitRise = null;
  let lying = false, sleepElapsed = 0, recoverySleep = false, sleepStartHp = 0, sleepHoldMs = 0;
  // Keep the seated cast for drawing after releaseRecoveryTeam returns them to the map.
  let wakeTeam = null, departureMs = 0;
  // Retrace the entrance path until the actor reaches the threshold.
  function departure(from,elapsed,index,nira,seat) {
    if (cyberTea && seat != null) from = cyberhellTeaPoint(seat);
    const pose = teaDeparturePose(from,elapsed,index,nira);
    if (bakedTea) {
      const [x,y] = plan.snap(...from);
      const v = Math.max(y,pose.point[1]);
      const progress = Math.min(1,(v-y)/(TEA_ENTRY[1]-y));
      pose.point = cyberTea && seat != null && progress < 1
        ? cyberhellTeaPoint(seat,1-progress) : [x+(TEA_ENTRY[0]-x)*progress,v];
    }
    return pose;
  }
  const departures = () => (wakeTeam || []).map(({actor,point,seat}, i) => ({
    actor, ...departure(point, departureMs, i, actor.k === 'nira', seat),
  })).filter(p => p.phase !== 'gone');
  const sleepMs = () => recoverySleep ? RECOVERY_SLEEP_MS : TEA_SLEEP_MS;    // how long Yama stays lying before the wake beat (the defeat wake-up has Nira's run + line in it)
  const restTotalMs = () => sleepMs() + TEA_WAKE_MS;
  const sleepArt = () => recoverySleep ? 'hero-yama-unconscious' : 'hero-yama-sleep';
  const mpAcc = { frac:0 };   // เศษ MP ที่ยังไม่ครบหน่วย (ข้อ 5 ชุด 30B)
  // ข้อ 7 ใบงานชุดที่ 9 (มินิเกม "เร่งการทำงาน") — ระหว่างมินิเกมเปิดทับอยู่ ห้องนี้ต้อง
  // "เดินต่อได้ตามปกติแต่ไม่รับอินพุตซ้ำ" กันเว้นวรรค/ลูกศรของห้องไปชนกับปุ่มของมินิเกม
  // (คีย์บอร์ดผูกกับ window ทั้งคู่ ปิดจาก CSS อย่างเดียวไม่พอ) ui.js เรียก api.lock(true/false)
  let locked = false, nextCoveredPaint = 0;
  // The cushion lies beyond the walkable floor. Only the scripted last step may cross its edge.
  const cushion = ({th:[.854,.579],asia:[.841,.503],west:[.865,.5],cyberhell:[.855,.576]})[g.zone] || [.854,.579];
  const beside = [.78,.72];
  const meditationFrames = roomOutfit==='th' ? 12 : 1;
  const meditationArt = meditationFrames===1?'img/minigames/pray-'+roomOutfit+'.webp':'img/minigames/hero-yama-meditate-sd.webp';
  let meditation = null;
  function stepMeditation(dt) {
    const m = meditation;
    if (m.phase === 'seated') return;
    if (m.path.length) {
      const [x,y] = m.path[0], dx = x-P.x, dy = y-P.y;
      const distance = Math.hypot(dx*box.w,dy*box.h);
      const stride = Math.min(distance,walkStridePx(unit()*.15,dt));
      if (distance) {
        P.x += dx*stride/distance; P.y += dy*stride/distance;
        trackStep(dx*box.w,dy*box.h,stride,false);
      }
      if (stride >= distance) m.path.shift();
      if (!m.path.length && m.phase === 'rise') {
        meditation = null;
        direction = 'down';
        m.done();
      }
      return;
    }
    m.elapsed += dt;
    m.blend = riseEase(m.elapsed,0,680);
    if (m.phase === 'rise') m.blend = 1-m.blend;
    if (m.elapsed < 680) return;
    if (m.phase === 'rise') m.path.push(beside);
    else { m.phase = 'seated'; m.done(); }
  }
  let stokeFx = null, held = false;
  // แอนิเมชันเดิน — ใช้สไปรท์เดินชุดเดียวกับบนแผนที่ (art.js drawHeroWalk) เฟรมเปลี่ยนตามระยะที่เดินจริง
  let walkDist = 0, simClock = 0, movedSim = -1e9, direction = 'down';
  // Accumulate in body lengths so resizes and room art loading cannot change the step.
  function trackStep(dx,dy,stride,auto) {
    if (mirrorRoom) dx = -dx;
    walkDist += stride / (unit()*HERO_H);
    direction = walkDirection(dx,dy,direction);
    if (Math.abs(dx) > .15) P.face = dx < 0 ? -1 : 1;
    P.running = auto && !prefersReducedMotion();
  }
  // F1 — "กำลังเดิน" นับด้วยนาฬิกาของการเดินเอง (ไม่ใช่นาฬิกาเฟรม) เฟรมช้า/กระตุกจะได้ไม่สลับท่ายืน↔ท่าเดินมั่ว

  // ---- พิกัดสัดส่วน (0-1 ของภาพฉาก) → พิกเซลบน canvas ----
  const px = u => box.ox + (mirrorRoom ? 1 - u : u) * box.w;
  const py = v => box.oy + v * box.h;
  const unit = () => Math.min(box.w, box.h);     // ใช้คิดความสูงตัวละครให้คงที่ทุกอัตราส่วน

  // A walk area can be a rectangle or a polygon with optional obstacle holes.
  const walkAreas = Array.isArray(room.walk) && (Array.isArray(room.walk[0]) || room.walk[0]?.poly)
    ? room.walk : [room.walk];
  // The terrace polygons are shared between visits.
  const areas = def.k === 'krajok' ? walkAreas.map(a => a.poly
    ? {...a, holes:[...(a.holes || []), LENS_HOLE]} : a) : walkAreas;
  const insidePoly = (x, y, p) => {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  };
  const inArea = plan?.inside ?? ((x, y) => !(def.k === 'krajok' && mirrorObstacle(x,y)) && areas.some(a => a.poly
                                                   ? insidePoly(x, y, a.poly) && !a.holes?.some(hole => insidePoly(x, y, hole))
                                                   : x >= a[0] && y >= a[1] && x <= a[2] && y <= a[3]));
  /** จุดที่เดินได้ซึ่งใกล้ (x,y) ที่สุด — ใช้ตอนแตะนอกพื้นที่ */
  const snap = (x, y) => {
    if (plan) return plan.snap(x,y);
    if (def.k === 'krajok') [x,y]=mirrorClearPosition(x,y);   // N1: แท่นกระจกปรับองศาตั้งอยู่ในห้องเสมอ (ไม่ต้องรอกดวางกระจก)
    if (inArea(x, y)) return [x, y];
    let best = null, bd = Infinity;
    for (const a of areas) {
      if (!a.poly) {
        const cx = Math.max(a[0], Math.min(a[2], x)), cy = Math.max(a[1], Math.min(a[3], y));
        const d = Math.hypot(cx - x, cy - y);
        if (d < bd) { bd = d; best = [cx, cy]; }
        continue;
      }
      for (const ring of [a.poly, ...(a.holes || [])]) {
        for (let i = 0; i < ring.length; i++) {
          const p = ring[i], q = ring[(i + 1) % ring.length];
          const vx = q[0] - p[0], vy = q[1] - p[1];
          const u = Math.max(0, Math.min(1, ((x - p[0]) * vx + (y - p[1]) * vy) / (vx * vx + vy * vy || 1)));
          let cx = p[0] + u * vx, cy = p[1] + u * vy;
          const d = Math.hypot(cx - x, cy - y);
          if (d >= bd) continue;
          if (a.holes?.length) {
            // Probe the walkable side of a snapped edge, including a click exactly on it.
            const n = 1e-6 / (Math.hypot(vx, vy) || 1);
            const candidates = [[cx - vy * n, cy + vx * n], [cx + vy * n, cy - vx * n]];
            const point = candidates.find(([xx, yy]) => inArea(xx, yy));
            if (!point) continue;
            [cx, cy] = point;
          }
          bd = d; best = [cx, cy];
        }
      }
    }
    return best || [x, y];
  };

  /** ยืนถึงจุดลงมือหรือยัง — ผู้เรียกใช้ตัดสินว่าปุ่มกดได้ไหม */
  const inTrainingReach = () => {
    const at = room.training || room.act;
    return Math.hypot(P.x-at[0], (P.y-at[1])*.7) <= REACH;
  };
  const inReach = () => Math.hypot(P.x - room.act[0], (P.y - room.act[1]) * 0.7) <= REACH;

  // ---- คีย์บอร์ด: กล่องโมดัลกินคีย์ของเกมหลักไปหมด ห้องนี้จึงต้องดักเอง ----
  const onKey = e => {
    if (/input|textarea/i.test(e.target.tagName)) return;
    if (locked || lying || jump) return;         // มินิเกมกำลังเปิดอยู่ — ปล่อยให้มินิเกมจัดการคีย์เอง
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd', ' '].includes(k)) {
      if (k === ' ') { e.preventDefault(); if (api.onAct) api.onAct(); return; }
      e.preventDefault();
      KEY[k] = e.type === 'keydown';
      if (e.type === 'keydown') { P.tx = null; P.ty = null; }
    }
  };
  addEventListener('keydown', onKey);
  addEventListener('keyup', onKey);

  const clear = plan?.clear ?? walkSegmentInside;
  let bends=[];
  function targetFloor(x,y){
    if (!prefersReducedMotion()) warmForge(g.outfit || g.zone,'run');
    [P.tx,P.ty]=snap(x,y);
    if(plan)bends=plan.route([P.x,P.y],[P.tx,P.ty]);
  }

  // ---- แตะ/คลิกบนฉาก = เดินไปตรงนั้น ----
  const talkSpots=[];
  const onDown = e => {
    if (locked || sitting || lying || jump) return;              // มินิเกมกำลังเปิดอยู่ — แตะฉากไม่ให้ตัวละครเดิน
    if (sitRise) return;
    // box อยู่ในหน่วยพิกเซลของ canvas (backing store) — แปลงพิกัดเมาส์ให้เป็นหน่วยเดียวกัน
    const r = cv.getBoundingClientRect();
    const cx = (e.clientX - r.left) / r.width * cv.width;
    const cy = (e.clientY - r.top) / r.height * cv.height;
    const visualX = (cx - box.ox) / box.w;
    const x = mirrorRoom ? 1 - visualX : visualX;
    const y = (cy - box.oy) / box.h;
    const npc=talkSpots.find(([key,nx,ny])=>Math.abs(x-nx)<.031&&y>ny-.145&&y<ny+.01);
    if(npc&&api.onResident){api.onResident(...npc);return;}
    if (api.onPracticeProp && room.practice) {
      const [px,py] = room.practice.prop;
      if (Math.hypot(x-px,y-py) < .045) { api.onPracticeProp(); return; }
    }
    targetFloor(x,y);
  };
  cv.addEventListener('pointerdown', onDown);

  /** เริ่ม/เลิกนั่งพัก — ui.js ผูกกับปุ่ม "นั่งพัก"/"ลุกขึ้น" ในแผงขวา (เฉพาะศาลาน้ำชา)
   *  ต้องยืนถึงจุด (inReach) ถึงจะเริ่มนั่งได้ · ลุกได้ทุกเมื่อไม่มีเงื่อนไข */
  // FB3-MP5 (owner map6): pressing "sit" / "sleep" used to teleport Yama onto the cushion / the bed. Now he HOPS there - a short arc (JUMP_MS) from where he stands, with his own shadow left on the floor -
  // and only when he lands the sitting / lying state begins. The state of the room stays what it was while he is in the air (a second press is ignored).
  const JUMP_MS = 560;
  let jump = null;   // { from:[x,y], to:[x,y], start, then:'sit'|'sleep' }
  function startJump(to, then) {
    warmYamaTea(g.outfit || g.zone);
    movedSim=-Infinity;
    P.running=false;
    const dx=px(to[0])-px(P.x),dy=py(to[1])-py(P.y);
    jump = { from:[P.x, P.y], to:[...to], start:performance.now(), then, direction:walkDirection(dx,dy,direction) };
    warmForge(g.outfit || g.zone,then);
    P.tx = null; P.ty = null;
    if (Math.abs(dx) > .004*box.w) P.face = dx < 0 ? -1 : 1;
  }
  function land() {
    const j = jump; jump = null; if (!j) return;
    P.x = j.to[0]; P.y = j.to[1]; P.tx = null; P.ty = null;
    if (j.then === 'sit') { if (g.mp < g.mpMax && !lying) sitting = true; }
    else beginSleep(false);
  }
  function setSit(on) {
    if (sitRise) return false;
    if (on) {
      if (jump) return true;
      if (lying || !canSit || !inReach() || g.mp >= g.mpMax) return false;
      startJump(room.act, 'sit');
    } else {
      if (!sitting) return false;
      sitting = false;
      direction = 'down';
      const outfit = g.outfit || g.zone;
      if (!prefersReducedMotion()) {
        const rig = warmYamaTea(outfit);
        const poses = rig ? null : img('hero-yama-wake-poses', outfit);
        if (rig || poses && img('hero-yama-tea-clean', outfit)) {
          sitRise = { rig, poses, outfit, elapsed: 0, from: [P.x, P.y] };
        }
      }
      // The seat can be outside the walkable floor. Keep the snapped point as the logical destination.
      [P.x, P.y] = snap(P.x, P.y);
      P.tx = null; P.ty = null;
    }
    return true;
  }

  // I1-A: ตื่นแล้วยืนที่ "พื้น" หน้าเตียง (room.wake — เท้าพ้นขอบหน้าเตียง อยู่ในพื้นที่เดินได้) ไม่ใช่บนขอบเตียง
  // (เดิมใช้ bed.y+0.09 / ขอบบนของพื้นที่เดินได้ ซึ่งยังอยู่บนตัวเตียง) · ถ้าห้องไหนไม่มี wake ถอยกลับสูตรเดิม
  const wakePoint = () => room.wake || [room.bed[0], Math.max(room.bed[1] + 0.09, areas[0]?.[1] ?? 0)];

  function setSleep(emergency = false) {
    // P1: ไม่มีเตียงให้ซื้อแล้ว — ห้องนี้ (canSit) มีก็ต่อเมื่อศาลาน้ำชาสร้างเสร็จ จึงนอนได้เลยเมื่อยืนใกล้ที่นอนและบารมียังไม่เต็ม
    if (jump) return true;
    if (!canSit || lying || sitting || sitRise || (!emergency &&
        (Math.hypot(P.x-room.bed[0], (P.y-room.bed[1])*.7) > REACH || g.hp >= g.hpMax))) return false;
    if (!emergency) { startJump(room.bed, 'sleep'); return true; }   // FB3-MP5: he hops onto the bed; the defeat wake-up (emergency) still starts lying down at once
    beginSleep(emergency); return true;
  }
  function beginSleep(emergency) {
    movedSim=-Infinity;
    P.running=false;
    warmForge(g.outfit || g.zone,'wake');
    lying = true; recoverySleep = emergency;
    sleepElapsed = emergency && g.pendingRecovery?.stage === 'wake' ? RECOVERY_LIE_MS : 0;    // a save made while Nira was coming replays her arrival
    wakeTeam = null; departureMs = 0;
    sleepStartHp = g.hp; sleepHoldMs = 0;
    if (emergency || !warmYamaTea(g.outfit || g.zone)) img(sleepArt());
    P.x = room.bed[0]; P.y = room.bed[1]; P.tx = null; P.ty = null;
  }

  function finishSleep() {
    lying = false;
    direction = 'down';
    [P.x, P.y] = snap(...wakePoint()); P.tx = null; P.ty = null;
    if (recoverySleep) g.completeTeaRecovery();
    else { g.hp = g.hpMax; g.save(); g.onChange(); }
  }
  function skipRecovery() {
    if (!recoverySleep || (!lying && !wakeTeam)) return;
    wakeTeam = null;
    if (lying) finishSleep();
  }
  function step(dt) {
    if (meditation) return stepMeditation(dt);
    if (wakeTeam && !lying) {
      departureMs += dt;
      if (!departures().length) wakeTeam = null;
    }
    if(terraceMotion)terraceFrame=terraceMotion(g,zoneWorkers(g),dt);
    if(def.k==='canteen'&&g.paused)advanceWorkerMealMotions(zoneWorkers(g),dt);
    if (jump) { if (performance.now() - jump.start >= JUMP_MS) land(); return; }
    if (lying) {
      // FB2-13: the sleep clock waits (max 8 s) until the lying picture has loaded, so the player always sees Yama on the bed
      if ((recoverySleep || !warmYamaTea(g.outfit || g.zone)) && imgState(sleepArt()) === 'loading' && sleepHoldMs < 8000) { sleepHoldMs += dt; return; }
      sleepElapsed += dt;
      g.hp = teaRecoveredHp(sleepStartHp, g.hpMax, sleepElapsed, sleepMs());
      if (sleepElapsed >= RECOVERY_LIE_MS && recoverySleep && g.pendingRecovery?.stage !== 'wake') g.finishTeaSleep();     // Nira is on her way
      if (recoverySleep && sleepElapsed >= RECOVERY_SLEEP_MS && !wakeTeam) {
        const seats = teaRoomStaff(g).filter(r => r.actor.teaRest?.recovery && !r.actor.id.startsWith('worker:'));
        wakeTeam = seats.filter(r => r.actor.k !== 'nira');
        const guide = seats.find(r => r.actor.k === 'nira')?.actor || {k:'nira', id:'global:nira'};
        wakeTeam.push({actor:guide, point:niraBedside(room)});
        for (const {actor} of wakeTeam) img(`crew-${actor.k}-walk-vertical`);
        g.releaseRecoveryTeam();
      }
      if (sleepElapsed >= restTotalMs()) {
        departureMs = sleepElapsed - restTotalMs();
        finishSleep();
      }
      return;
    }
    if (sitting) {
      // นั่งนิ่ง ไม่รับอินพุตเดินเลย — เติม MP ด้วยเวลาจริง (ห้องนี้เดินต่อได้แม้กล่องโมดัลจะพัก g.step() ไว้)
      if (g.mp < g.mpMax) {
        regenMp(g, mpAcc, dt);   // ชุด 30B ข้อ 5 — MP เป็นจำนวนเต็มเสมอ (ดู mp-regen.js)
        if (g.mp >= g.mpMax) setSit(false);
      } else setSit(false);
      return;
    }
    if (sitRise) {
      sitRise.elapsed += dt;
      if (sitRise.elapsed >= SIT_RISE_STAND_MS) sitRise = null;
      return;
    }
    if (held) return;   // FB12C-Y3: a minigame is paused - Yama stops where he is and goes on from there
    for (const slice of walkSlices(dt, Infinity)) walkStep(slice);   // F1: เดินทีละก้อนเล็ก (เวลานั่ง/นอนด้านบนใช้ dt เต็มเหมือนเดิม)
  }

  function walkStep(dt) {
    simClock += dt;
    // Keep the pre-R3 stride reference so a visual scale change does not change walking speed.
    const sp = walkStridePx(unit() * .15, dt) / box.h;
    let dx = 0, dy = 0;
    if (KEY.a || KEY.arrowleft) dx -= 1;
    if (KEY.d || KEY.arrowright) dx += 1;
    if (mirrorRoom) dx = -dx;
    if (KEY.w || KEY.arrowup) dy -= 1;
    if (KEY.s || KEY.arrowdown) dy += 1;
    if (!dx && !dy && P.tx != null) {            // เดินไปจุดที่แตะไว้
      const landing = bends[0];
      dx = (landing?.[0] ?? P.tx) - P.x; dy = (landing?.[1] ?? P.ty) - P.y;
      if (landing && Math.hypot(dx,dy)<1e-7) {
        bends.shift();
        return;
      }
      if (!landing && Math.hypot(dx, dy) < 0.008) {
        // Finish the last few pixels on the sampled floor. Otherwise a
        // second tap along a narrow aisle may start one cell too far left.
        if (plan && clear(P.x,P.y,P.tx,P.ty,inArea)) {
          P.x=P.tx; P.y=P.ty;
        }
        P.tx = null; dx = dy = 0;
      }
    }
    const aspect = box.w / box.h;
    const d = Math.hypot(dx * aspect, dy);
    if (d > 0) {
      const stride = P.tx != null ? Math.min(sp, d) : sp;
      const nx = P.x + dx / d * stride, ny = P.y + dy / d * stride;
      // ชนขอบแล้วไถลไปตามแกนที่ยังไปได้ — เหมือน stepTo บนแผนที่ ไม่ติดหนึบที่มุม
      const bx = P.x, by = P.y;
      if (clear(bx, by, nx, ny, inArea)) { P.x = nx; P.y = ny; }
      else if (clear(bx, by, nx, by, inArea)) P.x = nx;
      else if (clear(bx, by, bx, ny, inArea)) P.y = ny;
      else P.tx = null;
      const stepPx = Math.hypot((P.x - bx) * box.w, (P.y - by) * box.h);
      if (stepPx > 0.05) {
        trackStep((P.x-bx)*box.w,(P.y-by)*box.h,stepPx,P.tx!=null);
        movedSim = simClock;
      }
    }
    const ii = g.items.findIndex(it => it.from === def.k);
    if (ii >= 0 && room.item && Math.hypot(P.x - room.item[0], (P.y - room.item[1]) * 0.75) < 0.055) {
      if (g.collectItem(ii) && api.onCollect) api.onCollect();
    }
  }

  const performanceYard = () => plan?.zone === 'cyberhell' && def.k === 'lan' && getGraphicsMode() === 'performance';
  let yardFrames = 0;
  function draw(t, st) {
    // ขนาดจริงของ canvas ต้องตามกรอบที่ CSS จัดให้ ไม่งั้นภาพถูกยืดผิดสัดส่วน
    // (ตั้ง width/height ไว้ตายตัวใน HTML แล้วปล่อยให้ CSS ยืด = ฉากบิดทั้งใบ)
    //
    // **วาดด้วยพิกเซลของ canvas ตรง ๆ ทั้งไฟล์** ไม่ตั้ง transform ตาม dpr
    // ทุกขนาด (ตัวละคร ตัวหนังสือ หลอด) คิดเป็นสัดส่วนของ U ซึ่งมาจากกรอบภาพจริง
    // จอ dpr เท่าไหร่ก็ได้สัดส่วนเดียวกัน — เคยตั้ง transform แล้วมีจุดที่ผสมหน่วยกัน
    // จนตัวละครใหญ่ผิดขนาดหลายเท่า (เจ้าของเจอ 10 ก.ย. 2569: วิญญาณล้นทั้งจอ)
    const cap = graphicsProfile().mapDprCap;
    // One backing pixel per CSS pixel for the Performance yard layers.
    const yard = performanceYard();
    const dpr = Math.min(yard ? 1 : cap, devicePixelRatio || 1);
    const rect = cv.getBoundingClientRect();
    const bw = Math.max(64, Math.round((rect.width || cv.clientWidth || 640) * dpr));
    const bh = Math.max(64, Math.round((rect.height || cv.clientHeight || 420) * dpr));
    if (cv.width !== bw || cv.height !== bh) { cv.width = bw; cv.height = bh; }
    const W = bw, H = bh;
    const ctx = cv.getContext('2d');
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.imageSmoothingEnabled = false;

    // ---- ฉาก: โซน 1 บนจอกว้างใช้พื้นที่เต็มกรอบ; จอเล็กยังคงสัดส่วนภาพเดิม ----
    // room.crop = [sx,sy,sw,sh] สัดส่วน 0-1 ของภาพต้นฉบับ — ถ้ามี ตัดเฉพาะส่วนนั้นมาขยายเต็มกรอบ
    // แทนที่จะยัดภาพทั้งใบ (ใช้ซูมเข้าไปในอาคารโดยไม่ต้องวาดภาพใหม่ — ข้อ D คุณเป้ 24 ก.ย. 2569)
    // จุดยึด (me/walk/act/item) ของห้องที่มี crop ต้องวัดใหม่เทียบกับกรอบที่ครอปแล้ว ไม่ใช่ภาพเต็มอีกต่อไป
    let drawForeground, fades;
    bakesLeft = 1;
    const silhouettes = bakedCuts ? [] : null;
    const actorDepth = (x,y) => {
      if (!plan) return y;
      const depth = def.k === 'krajok' ? mirrorHeroSortY(x,y) : plan.heroDepth(x,y);
      silhouettes?.push([x,y,depth]);
      return depth;
    };
    talkSpots.length=0;
    const acts = [];
    const nameplates = [];
    const prisonName = (name, x, y, index) => {
      const paint = () => soulNameplate(ctx, name, x, y, unit(), soulNameplateWidth(room.souls, index, box.w, unit()));
      if (bgSrc === TH_TARANG_BG) nameplates.push(paint);
      else paint();
    };
    const patches = flames?.patchSrc && bgOf(flames.patchSrc);
    const sheet = flames && (!flames.patchSrc || patches) && bgOf(flameSheet);
    const iron = shackled && bgOf(shackleSheet);
    const motionTime = prefersReducedMotion() ? 0 : t;
    const idleTime = bakedCuts ? motionTime : t;
    const bg = bgOf(bgSrc, bgFallback) || (bgFallback ? bgOf(bgFallback) : null);
    if (bg && bg.naturalWidth) {
      const crop = room.crop;
      const sx = crop ? crop[0] * bg.naturalWidth  : 0;
      const sy = crop ? crop[1] * bg.naturalHeight : 0;
      const sw = crop ? crop[2] * bg.naturalWidth  : bg.naturalWidth;
      const sh = crop ? crop[3] * bg.naturalHeight : bg.naturalHeight;
      // ภาพฉากวางแบบ contain ไม่ยืด/ไม่ครอปซ้ำ — โซน 1 ใช้ room.crop ตัดแถบกว้างตามแบบ UI4 มาแล้ว
      // กรอบหน้าสถานีบนจอกว้างมีสัดส่วนเท่ากับแถบนั้น จึงเต็มพอดี
      box = roomImageBox(W, H, sw, sh, canSit || room.cover);
      // ห้องศาลาโซนไทยใช้ภาพฉากเดิม แต่หันให้ตรงกับสไปรท์บนแผนที่;
      // จุดเดิน/จุดนั่งแปลงผ่าน px และ pointer เพื่อให้ยังตรงกับภาพที่กลับด้าน
      const drawRoomLayer = (layer, target = ctx) => {
        target.save();
        if (mirrorRoom) { target.translate(box.ox * 2 + box.w, 0); target.scale(-1, 1); }
        target.drawImage(layer === bg ? residentBackdrop(bgSrc) || bg : layer, sx, sy, sw, sh, box.ox, box.oy, box.w, box.h);
        target.restore();
      };
      const bf = room.bright || brightOf(bg, bgSrc);
      const paintBackdrop = target => {
        target.fillStyle = '#120810'; target.fillRect(0, 0, W, H);
        const filter = Math.abs(bf - 1) > 0.02 && canFilter();
        if (filter) {
          target.save();
          target.filter = `brightness(${bf.toFixed(2)})`;
          drawRoomLayer(bg, target);
          target.restore();
        } else {
          drawRoomLayer(bg, target);
          if (!plan && bf > 1.02) {
            target.save();
            target.globalCompositeOperation = 'lighter';
            target.globalAlpha = Math.min(0.5, (bf - 1) * 0.7);
            drawRoomLayer(bg, target);
            target.restore();
          }
        }
        if (sheet) flames.backdrop(target,box,sheet,patches);
        if (!plan) applyLight(target, room.light, box);
      };
      if (backdropCtx) {
        const resized = backdrop.width !== W || backdrop.height !== H;
        if (resized) { backdrop.width = W; backdrop.height = H; }
        const layoutChanged = resized || backdropImage !== bg;
        const epoch = gpuLossEpoch();
        if (layoutChanged || backdropEpoch !== epoch || sheet !== backdropSheet) {
          backdropSheet = sheet;
          backdropCtx.imageSmoothingEnabled = false;
          paintBackdrop(backdropCtx);
          backdropImage = bg;
          backdropEpoch = epoch;
        }
        // First present the room and the hero, then allocate the weather
        // surfaces. Input and actor simulation run on every frame.
        if (!yard || ++yardFrames > 2) roomFx.update(box, t, { bg, backdrop, actors:cv, paused:locked, gamePaused:g.paused });
        const weather = roomFx.surface();
        const layerChanged = weather !== weatherLayer;
        if (layerChanged) {
          weatherLayer?.remove();
          weatherLayer = weather;
          if (weather) {
            weather.setAttribute('aria-hidden','true');
            Object.assign(weather.style, { position:'absolute', pointerEvents:'none', zIndex:'0', background:'transparent', borderRadius:'0' });
            (roomFx.fluid?.tail || backdrop).after(weather);
          }
        }
        const { ox, oy, w, h } = box;
        const place = el => {
          const cut = [Math.max(0,-oy)/h, Math.max(0,ox+w-W)/w, Math.max(0,oy+h-H)/h, Math.max(0,-ox)/w].map(n => `${n*100}%`);
          Object.assign(el.style, { left:`${ox/W*100}%`, top:`${oy/H*100}%`, width:`${w/W*100}%`, height:`${h/H*100}%`, clipPath:`inset(${cut.join(' ')})` });
        };
        if (weatherLayer && (layerChanged || layoutChanged)) place(weatherLayer);
        if (lightLayer && layoutChanged) place(lightLayer);
        // E7 (owner 3 Dec): the snow / rain is its own canvas ABOVE the actor canvas (people, front trees); the page's buttons (z-index 2 and up, outside this room) stay above it
        const top = roomFx.topSurface();
        const topChanged = top !== topLayer;
        if (topChanged) {
          topLayer?.remove();
          topLayer = top;
          if (top) {
            top.setAttribute('aria-hidden','true');
            Object.assign(top.style, { position:'absolute', pointerEvents:'none', zIndex:'1', background:'transparent', borderRadius:'0' });
            cv.after(top);
          }
        }
        if (topLayer && (topChanged || layoutChanged)) place(topLayer);
      } else {
        paintBackdrop(ctx);
        roomFx.draw(ctx, box, t, { bg, paused:locked, gamePaused:g.paused });
      }
      const roomOccluder = (src,depth) => {
        if (!src) return;
        const rows = plan?.layerRows?.[src];
        const runs = stamps && backdropCtx && rows && sw === 1716 && sh === 917 && YARD_MASKS[src];
        const layer = runs ? null : cutoutLayer(src);
        if (!runs && (!layer || (layer.naturalWidth || layer.width) !== bg.naturalWidth || (layer.naturalHeight || layer.height) !== bg.naturalHeight)) return;
        const cut = runs ? {get canvas(){return yardStamp(src,runs,rows);},left:rows[2],top:rows[0]}
          : stamps && backdropCtx && (!terraceMotion || rows[3]-rows[2] < sw/2) ? roomStamp(src,layer,rows)
          : sheet && flames.cut(src,layer,sheet);
        // The painted pixels on the CPU: the occlusion test samples these (PF6: never hand it a GPU canvas).
        const painted = cut ? target => {
          const canvas = cut.canvas;
          target.drawImage(canvas,box.ox+cut.left*box.w/sw,box.oy+cut.top*box.h/sh,
            canvas.width*box.w/sw,canvas.height*box.h/sh);
        } : target => drawRoomLayer(layer,target);
        return () => {
          const filtered = Math.abs(bf - 1) > 0.02 && canFilter();
          const stamp = !bakedCuts ? litStamp(src,cut?.canvas || layer,cut?.left || 0,cut?.top || 0,filtered ? bf : 1) : null;
          const place = stamp && stampRects(stamp,[sx,sy,sw,sh],box);
          const paint = !stamp ? painted : target => {
            if (!place) return;
            target.save();
            if (mirrorRoom && !cut) { target.translate(box.ox * 2 + box.w, 0); target.scale(-1, 1); }
            target.drawImage(stamp.canvas, ...place.from, ...place.to);
            target.restore();
          };
          // The station already has the complete painted scene and its
          // clouds below this transparent canvas. Reveal those exact pixels
          // through the silhouette, including when a maple is fading.
          const faded = fades?.parts(src,painted);
          if (plan?.zone === 'cyberhell' && faded?.length)
            flames?.fade(src,faded[0].opacity,px(heroX),U*HERO_H);
          const reveal = bakedCuts && backdropCtx;
          if (reveal) {
            const [top,bottom,left,right]=rows;
            // Only actors can differ from the backdrop. Limit the stencil
            // to nearby sprites including hats, held props and shadows.
            let hit=false;
            for(const [u,v,actorY] of silhouettes){
              // At equal depth the actor is queued after the fixture.
              if((layered||terraceMotion) && actorY>=depth)continue;
              if(u+.065<left/sw || u-.065>right/sw || v+.05<top/sh || v-.22>bottom/sh)continue;
              if(!hit){ctx.save();ctx.beginPath();}
              ctx.rect(Math.floor(px(u-.065)),Math.floor(py(v-.22)),
                Math.ceil(.13*box.w)+2,Math.ceil(.27*box.h)+2);
              hit=true;
            }
            if(!hit)return;
            ctx.clip();
            ctx.globalCompositeOperation = 'destination-out';
          } else ctx.save();
          // Skip transparent rows of full-frame cutouts. Keep the full
          // scanline so nearest-neighbour sampling still aligns on narrow screens.
          if (rows && !terraceMotion) {
            const [top,bottom] = rows;
            ctx.beginPath();
            ctx.rect(0,box.oy+(top-sy)*box.h/sh-2,W,(bottom-top)*box.h/sh+4);
            ctx.clip();
          }
          if (!reveal && !stamp && filtered) ctx.filter = `brightness(${bf.toFixed(2)})`;
          // Split a shared cut only while a particular statue is fading.
          // Pixel-aligned, disjoint clips keep adjacent rails fully opaque.
          if (faded?.length && !faded[0].rect) {
            ctx.globalAlpha *= faded[0].opacity;
            paint(ctx);
          } else if (faded?.length) {
            ctx.save();
            ctx.beginPath(); ctx.rect(0,0,W,H);
            for (const part of faded) ctx.rect(...part.rect);
            ctx.clip('evenodd');
            paint(ctx);
            ctx.restore();
            for (const part of faded) {
              ctx.save();
              ctx.beginPath(); ctx.rect(...part.rect); ctx.clip();
              ctx.globalAlpha *= part.opacity;
              paint(ctx);
              ctx.restore();
            }
          } else paint(ctx);
          ctx.restore();
          let area = null;
          if (place) {
            const [x,y,w,h] = place.to;
            area = [mirrorRoom && !cut ? box.ox * 2 + box.w - x - w : x, y, w, h];
          }
          if (!reveal) roomFx.drawShadow(ctx, box, paint, stamp?.canvas || cut?.canvas || layer, area);
        };
      };
      if (silhouettes && def.k === 'ngiw') silhouettes.push(room.crew,...room.souls);
      drawForeground = roomOccluder(foregroundSrc);
      // Past the last stair post the actor is in front of the parapet.
      if (drawForeground && (plan?.frontDepth != null || layered)) {
        acts.push({ y:plan.frontDepth ?? WEST_FRONT, fn:drawForeground });
        drawForeground = null;
      }
      for (const {src, y} of depthLayers) {
        const fn = roomOccluder(src,y);
        if (fn) acts.push({ y, fn });
      }
      // Stable sort places the flame just over its cut and below a hero at the same foot line.
      if (sheet) flames.queue(acts,ctx,box,sheet,motionTime,patches,!!backdropCtx);
    } else {
      box = { ox: 0, oy: 0, w: W, h: H };
      ctx.fillStyle = '#221324'; ctx.fillRect(0, 0, W, H);
    }

    const U = unit();
    if (def.k === 'krajok' && mirrorObstacle(P.x,P.y)) { [P.x,P.y]=snap(P.x,P.y); P.tx=P.ty=null; }

    // Owner 22 Dec: no yellow rings on the floor. The buttons already mark each spot.
    // P5 — จุดออกบนพื้น: ไม่มีปุ่มแล้ว เดินถึงวงนี้ = ออกจากห้อง (ui.js ตั้ง api.exitSpot = {x,y,reach,label})
    if (api.exitSpot && !lying) {
      const e = api.exitSpot, r = e.reach ?? 0.10;
      drawExitMarker(ctx, px(e.x), py(e.y), { rx: r * box.w, ry: r * box.h, dir: terraceMotion ? [.62, 1] : [0, 1],
        u: terraceMotion ? U*1.2 : U, t, alpha: terraceMotion ? 1.3 : .9, reduced: prefersReducedMotion() });
      if (terraceMotion && e.label) {
        const x=px(e.x), y=py(e.y)+U*.028;
        ctx.save();
        ctx.font='bold '+Math.round(U*.023)+'px sans-serif';
        ctx.textAlign='center';
        ctx.textBaseline='middle';
        ctx.fillStyle='rgba(32,15,9,.84)';
        rr(ctx,x-U*.083,y-U*.017,U*.166,U*.034,U*.014);
        ctx.fill();
        ctx.fillStyle='#ffe4a1';
        ctx.fillText(getLang()==='en'?'Exit to map':e.label,x,y,U*.15);
        ctx.restore();
      }
    }
    const overlay = paint => lighting ? nameplates.push(paint) : paint();
    const behindSoul = (x,y) => {
      if (iron) drawShackles(ctx,iron,x,y,U*SOUL_H,motionTime,true);
    };
    const chains = (x,y) => {
      if (shackled) {
        if (iron) drawShackles(ctx,iron,x,y,U*SOUL_H,motionTime,false);
        return;
      }
      if(def.k !== 'tarang') return;
      ctx.save();ctx.strokeStyle='#a7a4a1';ctx.lineWidth=Math.max(1,U*.0018);
      for(const side of [-1,1]) {
        const ax=x+side*U*.025, ay=y-U*SOUL_H*.42;
        const bx=x+side*U*.065, by=y+U*.012;
        for(let i=0;i<10;i++) {
          const f=i/9, lx=ax+(bx-ax)*f, ly=ay+(by-ay)*f+Math.sin(f*Math.PI)*U*.012;
          ctx.beginPath();ctx.ellipse(lx,ly,U*.004,U*.0025,i%2?Math.PI/3:-Math.PI/3,0,Math.PI*2);ctx.stroke();
        }
        ctx.beginPath();ctx.ellipse(ax,ay,U*.008,U*.003,0,0,Math.PI*2);ctx.stroke();
      }
      ctx.restore();
    };
    if (['dab','ngiw'].includes(def.k) && room.crew) {
      const [x, y] = room.crew; // same foot anchor as the sword-training label
      // The first open scanline at the pedestal's base is already in front.
      acts.push({ y:plan ? Math.floor(y*plan.height)/plan.height : y, fn: () => {
        const pedestal = img('asipatta-f4c/training');
        if (!pedestal) return;
        const h = U * CREW_H, w = h * pedestal.naturalWidth / pedestal.naturalHeight;
        drawContactShadow(ctx, px(x), py(y) - h * .04, h * 1.45);
        ctx.drawImage(pedestal, px(x) - w / 2, py(y) - h, w, h);
      } });
    }
    // ---- คนทั้งห้อง เรียงจากหลังมาหน้า ----
    for (const a of room.souls || []) acts.push({y:a[1] + (def.k === 'ngiw' ? 0.001 : 0),fn:()=>drawSchoolProps(ctx,def.k,px(a[0]),py(a[1]),U,g.zone)});
    (st ? st.slots : []).forEach((sl, i) => {
      const a = room.souls[i] || room.souls[room.souls.length - 1];
      if (!a) return;
      acts.push({ y: actorDepth(...a), fn: () => {
        const x = px(a[0]), y = py(a[1]);
        // F2 ข้อ 5: กระทะทองแดง — วิญญาณยืนในกระทะ มีไฟลุกใต้ตัว (src/pot-souls.js) · แท่นเดิมเหลือไว้เป็นจุดวางชื่อ/หลอดความคืบหน้า
        if (def.k !== 'dab') drawSchoolProps(ctx,def.k,x,y,U,g.zone);
        const pot = def.k === 'krata' ? potLayout(bgSrc) : null;
        // These offsets are measured on the three Thai vessels and the freezer doors.
        const staged = g.zone === 'th' && (pot || def.k === 'lokan') && i < 3;
        let barX = x, barY;
        behindSoul(x,y);
        if (staged) {
          const mx = px(pot ? pot.cx[i] : [.376, .5, .624][i]), my = py(pot ? pot.frontY : .325);
          barX = mx;
          barY = my + U * .062; // just below the vessel nameplate (.013 + .042)
          const reduced = prefersReducedMotion(), time = reduced ? 0 : t + i * 530;
          const spirit = (c, sx, sy, h) => {
            const beat = time % 1250;
            if (!reduced && beat < 420 && drawAnimatedSprite(c, 'foe:' + sl.soul.sp + '-th', 'hurt', sx, sy, h, beat)) return;
            drawSoul(c, sx, sy, h, time, pot ? '#ffe0b4' : '#bfe9ff', sl.soul.sp || 7);
          };
          if (pot) drawPotSoul(ctx, pot, i, {px,py,U,t,reduced}, (sx,sy,c=ctx) => spirit(c,sx,sy,U*.112));
          else {
            ctx.save();
            ctx.translate(mx,my);
            ctx.beginPath();
            rr(ctx,-.044*U,-.133*U,.088*U,.139*U,U*.009);
            ctx.clip();
            spirit(ctx, reduced ? 0 : Math.sin(time/34)*U*.001, 0, U*.124);
            const ice = ctx.createLinearGradient(-.04*U,0,.04*U,0);
            [.56,.07,.2,.06,.48].forEach((v,j) => ice.addColorStop(j/4,'rgba(134,218,255,'+v+')'));
            ctx.fillStyle=ice;
            ctx.fillRect(-U*.05,-U*.14,U*.1,U*.15);
            ctx.fillStyle='#eaffffdb';
            for(let j=0;j<39;j++) {
              const x = Math.sin(j*23+Math.sin(time/520+j)*.14)*U*.041;
              const y = ((time/2200+j*.618)%1-1)*.136*U;
              ctx.beginPath();
              ctx.arc(x,y,U*(.0007+j%3*.00054),0,Math.PI*2);
              ctx.fill();
            }
            ctx.rotate(.4);
            ctx.fillStyle='#eaffff38';
            ctx.fillRect(-U*.051,-U*.16,U*.007,U*.2);
            ctx.fillRect(-U*.041,-U*.16,U*.002,U*.2);
            ctx.restore();
          }
          const paint = () => {
            ctx.save();
            ctx.font='bold '+Math.round(U*.023)+'px sans-serif';
            ctx.textAlign='center';
            ctx.textBaseline='middle';
            const name=txName(sl.soul.name || sl.soul.who);
            const w=Math.min(U*.183,ctx.measureText(name).width+U*.023);
            ctx.fillStyle='#170d18ef';
            ctx.strokeStyle=pot?'#e6b365':'#b4ecff';
            ctx.lineWidth=1.2;
            rr(ctx,mx-w/2,my+U*.013,w,U*.042,U*.012);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle=pot?'#fff0ca':'#e3f8ff';
            ctx.fillText(name,mx,my+U*.035,w-U*.015);
            ctx.restore();
          };
          if (terrace || lighting) nameplates.push(paint);
          else paint();
        } else if (pot) {
          const spirit = (sx, sy, c = ctx) => drawSoul(c, sx, sy, U * SOUL_H,
            idleTime + sl.soul.id * 200, punishmentLevel(sl.intensity).color, sl.soul.sp || 7);
          if (bakedCuts) {
            drawPotSoul(ctx, pot, i, { px, py, U, t:motionTime, reduced:prefersReducedMotion(), rawFire:layered ? 'west' : true }, spirit);
          } else drawPotSoul(ctx, pot, i, { px, py, U, t, reduced:prefersReducedMotion() }, spirit);
        } else drawSoul(ctx, x, y, U * SOUL_H, shackled ? motionTime : idleTime + sl.soul.id * 200, punishmentLevel(sl.intensity).color, sl.soul.sp || 7);
        chains(x,y);
        if (def.k === 'tarang') {
          prisonName(sl.soul.name || sl.soul.who, x, y, i);
          barY = y + U * .018 + Math.max(10, U * .018) * 1.65;
        } else if (!staged) {
          const role = txName(sl.soul.who);
          const nm = role.length > 9 ? role.slice(0, 8) + '…' : role;
          const labelY = y + U * .033 + (i % 2) * U * .024;
          const paint = () => soulLabel(ctx, nm, x, labelY, U);
          if (terrace || bgSrc === TH_LAN_BG) nameplates.push(paint);
          else paint();
          barY = labelY + Math.max(8, U * .014);
        }
        overlay(() => {
          const p = Math.min(1, sl.progress / sl.need);
          const bw = U * .09, bh = Math.max(4, U * .011);
          ctx.fillStyle = 'rgba(0,0,0,.72)';
          rr(ctx, barX - bw / 2, barY, bw, bh, bh / 2); ctx.fill();
          if (p > 0) {
            ctx.fillStyle = punishmentLevel(sl.intensity).color;
            rr(ctx, barX - bw / 2, barY, bw * p, bh, Math.min(bh, bw * p) / 2); ctx.fill();
          }
        });
      } });
    });

    if (def.k === 'tarang' || def.k === 'sawan') {
      for (const [id,start] of prisonScans) if (t-start >= GATE_EFFECT_MS.scan) prisonScans.delete(id);
      const stage = def.k === 'tarang' ? 'prison' : 'gate';
      const occupied = st?.slots.length || 0;
      const freeSlots=room.souls.slice(occupied).filter(at=>![...gateEffects.values()].some(fx=>(fx.kind==='reborn'||fx.kind==='sky') && !gateEffectPose(fx.kind,t-fx.start,fx.reduced).done && fx.at[0]===at[0] && fx.at[1]===at[1]));
      if(def.k === 'sawan')visibleGateSlots.clear();
      waitSlots.clear();
      const waiting = [
        ...(def.k === 'tarang' ? (g.held || []).map(soul => ({ soul })) : []),
        ...(g.sentences || []).filter(x => x.zone === g.zone && x.stage === stage),
      ].slice(0, freeSlots.length);
      waiting.forEach((entry, i) => {
        if(prisonEscorts.has(entry.soul.id)) return;
        const a = freeSlots[i];
        if(def.k === 'sawan')visibleGateSlots.set(entry.soul.id,a);
        waitSlots.set(entry.soul.id,a);
        acts.push({ y:actorDepth(...a), fn:() => {
          const x = px(a[0]), y = py(a[1]);
          // Resolve by id each frame so a departing neighbour cannot leave a scan on an empty slot.
          const start = prisonScans.get(entry.soul.id);
          const scan = start == null ? null : gateEffectPose('scan',t-start);
          behindSoul(x,y);
          if (scan) {
            ctx.save();
            ctx.shadowColor = '#ffcf58';
            ctx.shadowBlur = U * SOUL_H * (.12 + .16 * Math.sin(scan.p * Math.PI));
          }
          drawSoul(ctx, x, y, U * SOUL_H, shackled ? motionTime : t + entry.soul.id * 200,
                   entry.inspected || entry.checked ? '#d4f9cf' : '#ffd9c0', entry.soul.sp || 7);
          if (scan) {
            ctx.restore();
            drawGateEffect(ctx,x,y,U * SOUL_H,'scan',scan);
          }
          chains(x,y);
          if (def.k === 'tarang') prisonName(entry.soul.name || entry.soul.who, x, y, i + occupied);
          else {
            const paint = () => soulLabel(ctx, entry.soul.name || entry.soul.who, x, y + U * 0.036, U);
            if (terrace) nameplates.push(paint);
            else paint();
          }
        } });
      });
    }
    // (ชุด 27A: ตัดป้ายชื่อใต้ NPC/ผู้คุม/ของในฉากออก — แบบ UI4 ไม่มีตัวหนังสือบนฉาก)
    if (def.k === 'canteen') {
      const workers=zoneWorkers(g), positions=new Map(), visible=[];
      const thai=g.zone==='th'&&bgSrc===TH_CANTEEN_BG;
      const addWorker=(worker,[x,y],face,progress=null)=>{
        // drawWorker already places a contact shadow at the soles. A second,
        // lantern-projected ellipse detached from the feet of waiting staff.
        if(!(thai||terraceMotion)||worker.job?.kind==='cook')lighting?.shadow(ctx,box,x,y,WORKER_H);
        positions.set(worker.id,[px(x),py(y)]);
        visible.push({worker,face,progress,y:actorDepth(x,y)});
      };
      if(terraceMotion){
        terraceFrame??=terraceMotion(g,workers,0);
        // Keep a portion on the serving counter until the runner reaches it.
        const waiting=terraceFrame.filter(v=>v.actor.meal&&!v.meal&&v.actor.job?.kind==='food').length;
        const meals=(g.canteenState?.[g.zone]?.meals||0)+waiting;
        const counter=[[.55,.425],[.598,.451],[.50,.403],[.642,.47],[.454,.375]];
        for(const [x,y] of counter.slice(0,meals)){
          acts.push({y:.98,fn:()=>drawCounterPlate(ctx,px(x),py(y-.032),U*WORKER_H*1.28)});
        }
        for(const {actor,point:[x,y],face,heading,moving,distance,meal} of terraceFrame){
          const foot=actor.arrived&&actor.job?.kind==='cook'?y-.047:y;
          if(!moving)talkSpots.push([actor.k||'worker',x,foot]);
          if(actor.stamina!=null){
            addWorker({...actor,heading,moving,meal,mealMotion:actor.mealMotion,walkDistance:distance*U},[x,foot],face,cookProgress(g,actor));
            continue;
          }
          const key='crew-'+(actor.k||'guard'),h=U*CREW_H*characterScale(actor.k||'guard');
          const eating=actor.mealSeq?.phase==='eat'&&img(key+'-eat',g.zone);
          acts.push({y:actorDepth(x,y),fn:()=>{
            if(moving&&drawCrewWalk(ctx,key,px(x),py(y),h,walkDrawDistance(distance*U,h),face,heading))return;
            drawStandee(ctx,eating?key+'-eat':key,px(x),py(y),h,idleTime,'',face);
          }});
        }
      }else{
        let cooks=0;
        for(const worker of workers){
          const pose=canteenCookPose(g,worker);
          if(!pose)continue;
          const [x,y,face]=room.cooks?.[cooks++%room.cooks.length] || [...pose.point,pose.face];
          // Cooks stand on the kitchen side of the counter, outside the
          // public floor. Keep their feet behind its rim, above the tall pots.
          addWorker(worker,[x,plan && room.cooks ? Math.min(y,x>.6 ? 204/468 : 182/468) : y],face,cookProgress(g,worker));
        }
        // Idle workers use the clear floor by the door. Dam waits outside (owner 22 Dec).
        if(thai&&canteenActive(g)){
          const frame=canteenRoomFrame(g);
          for(const [x,y] of frame.plates){
            // Above the corresponding counter cutout, below the server.
            acts.push({y:(x<.5?226:x<.59?243:x<.69?267:273)/468,fn:()=>drawCounterPlate(ctx,px(x),py(y),U*WORKER_H)});
          }
          for(const {worker,point,face,heading,moving,meal,reaching,distance} of frame.actors){
            addWorker({...worker,heading,moving,meal,reaching,walkDistance:distance*U,
              mealMotion:worker.mealMotion?.event.paired?null:worker.mealMotion},point,face);
          }
        }else if(canteenActive(g)){
          const at=canteenPoint(g),near=w=>Math.hypot(w.x-at[0],w.y-at[1])<110&&!w.teaRest&&!w.eatOrder&&!w.cargo&&!positions.has(w.id);
          const spots=(room.spots ?? ROOM_CANTEEN_SPOTS).slice();
          for(const worker of workers)if(spots.length&&near(worker))addWorker(worker,spots.shift(),1);
        }
      }
      for(const {worker,face,progress,y} of visible)acts.push({y,fn:()=>{
        const h=U*WORKER_H,[atX,atY]=positions.get(worker.id);
        // The cook strip lowers the rice in cel 6 and releases it in cel 7.
        // Sync that release to the shelf timer, independently of pantry batches.
        const cook=worker.job?.kind==='cook';
        const clock=(thai||terraceMotion)&&cook ? 125*(7+8*(worker.job.ms||0)/KITCHEN.mealMs) : idleTime;
        drawWorker(ctx,{...worker,x:atX,y:atY,moving:(terraceMotion||thai&&!cook)&&!!worker.moving,
          sitting:false,face,mealMotion:projectWorkerMealMotion(worker,positions)},clock,h);
        if(!terraceMotion&&!worker.moving)talkSpots.push(['worker',(atX-box.ox)/box.w,(atY-box.oy)/box.h]);
        if(progress!=null)overlay(()=>{
          const w=U*.075,bh=U*.011,bx=atX-w/2,by=atY-h-U*.02;
          ctx.save();ctx.fillStyle='rgba(0,0,0,.72)';rr(ctx,bx,by,w,bh,bh/2);ctx.fill();
          ctx.fillStyle='#e8b45a';rr(ctx,bx,by,w*Math.max(.05,progress),bh,bh/2);ctx.fill();ctx.restore();
        });
      }});
    }
    if (def.k === 'tea') {
      const drawSeated = (c,x,y,alpha) => {
        const h=U*.105, sprite=poseImg(teaRestSprite(c,g.zone));
        ctx.save(); ctx.globalAlpha *= alpha;
        drawContactShadow(ctx,x,y,h);
        if (sprite) { const width=h*sprite.naturalWidth/sprite.naturalHeight; ctx.drawImage(sprite,x-width/2,y-h,width,h); }
        ctx.restore();
      };
      const drawDeparture = ({actor:c,point:[x,y],face,distance,rise,phase,alpha}) => acts.push({y:actorDepth(x,y),fn:()=>{
        const h=U*CREW_H*characterScale(c.k), atX=px(x), atY=py(y);
        if (rise < 1) drawSeated(c,atX,atY,1-rise);
        if (!rise) return;
        ctx.save(); ctx.globalAlpha *= rise*alpha;
        const key='crew-'+c.k;
        if (phase !== 'walking' || !drawCrewWalk(ctx,key,atX,atY,h,distance*box.h,face,'down'))
          drawStandee(ctx,key,atX,atY,h*(.78+.22*rise),t,'',phase === 'standing' ? 1 : face);
        ctx.restore();
      }});
      if (lying && recoverySleep && sleepElapsed >= RECOVERY_LIE_MS && !wakeTeam) {
        const pose = niraRunPose(sleepElapsed - RECOVERY_LIE_MS, room);
        acts.push({y:actorDepth(...pose.point),fn:()=>{
          const h=U*CREW_H*characterScale('nira'),atX=px(pose.point[0]),atY=py(pose.point[1]);
          const dx = atX - px(NIRA_DOOR[0]), dy = atY - py(NIRA_DOOR[1]);
          if (!(pose.running && drawCrewWalk(ctx,'crew-nira',atX,atY,h,pose.distance*U*2.4,dx < 0 ? -1 : 1,walkDirection(dx,dy,'up'))))
            drawStandee(ctx,'crew-nira',atX,atY,h,t,'',pose.face);
        }});
      }
      if (wakeTeam) departures().forEach(drawDeparture);
      for (const {actor:c,point,face,distance} of teaRoomArrivals(g)) {
        let [x,y] = point;
        if (bakedTea) {
          const seat = teaSeatPoint(c.teaRest.seat ?? 0);
          const progress = Math.min(1,distance/(Math.abs(seat[0]-TEA_ENTRY[0])+TEA_ENTRY[1]-seat[1]));
          if (cyberTea) [x,y] = cyberhellTeaPoint(c.teaRest.seat ?? 0,progress);
          else {
            const [u,v] = plan.snap(...seat);
            x = TEA_ENTRY[0]+(u-TEA_ENTRY[0])*progress;
            y = TEA_ENTRY[1]+(v-TEA_ENTRY[1])*progress;
          }
        }
        acts.push({y:actorDepth(x,y),fn:()=>{
          const h=U*(c.k?CREW_H*characterScale(c.k):WORKER_H),atX=px(x),atY=py(y);
          const travelled = Math.abs(px(x)-px(TEA_ENTRY[0])) + Math.abs(py(y)-py(TEA_ENTRY[1]));
          const heading = cyberTea && Math.abs(x-TEA_ENTRY[0])>.01 && Math.abs(y-.68)<.001
            ? 'side' : y < TEA_ENTRY[1] ? 'up' : 'side';
          if(c.id.startsWith('worker:'))drawWorker(ctx,{...c,x:atX,y:atY,sitting:false,moving:true,face,heading,walkDistance:travelled},t,h);
          else if(!drawCrewWalk(ctx,'crew-'+c.k,atX,atY,h,walkDrawDistance(travelled,h),face,heading))drawStandee(ctx,'crew-'+c.k,atX,atY,h,t,'',face);
        }});
      }
      for (const {actor:c,point,seat} of teaRoomStaff(g)) {
        const [x,y] = cyberTea ? cyberhellTeaPoint(seat ?? 0) : plan ? plan.snap(...point) : point;
        // If Nira herself fell, show her getting up first to fetch Yama, never a second Nira.
        if (lying && recoverySleep && c.k === 'nira' && c.teaRest.recovery) {
          if (sleepElapsed < RECOVERY_LIE_MS) {
            const pose = departure([x,y], sleepElapsed * 1.5 - 250, 0, false, seat);
            if (pose.phase !== 'gone') drawDeparture({actor:c,...pose});
          }
        } else acts.push({y:actorDepth(x,y),fn:()=>drawSeated(c,px(x),py(y),1)});
      }
    }
    // NPC ประจำห้อง — นิรา (ตะราง) / บุญ (ประตูสวรรค์) / กานต์ (หอส่องกรรม ข้อ A-2 คุณเป้ 24 ก.ย. 2569)
    // กานต์เป็นยมทูตตัวเดียวกับใน CREW (ใช้ภาพ crew-kan เดิม ไม่วาดใหม่ — ตามข้อห้ามใบงาน "ห้ามใช้ภาพอื่นแทน")
    // ข้อ I-2 คุณเป้เจอ 25 ก.ย. 2569 — ประตูสวรรค์ (sawan) มอบหมายผู้คุมได้จริงผ่านระบบเดียวกับ
    // สถานีลงทัณฑ์ทั่วไป (pow:6 > 0) ถ้าผู้เล่นสั่งให้ "บุญ" (ตัวเดียวกับ NPC ประจำห้องนี้) เข้าเวร
    // จะมีทั้ง NPC ประจำห้อง (บล็อกนี้) และผู้คุมเข้าเวร (บล็อกด้านล่าง room.crew+0.13) วาดพร้อมกัน
    // กลายเป็น "บุญ" สองตัวยืนคนละจุด — ตัวที่เข้าเวรจริงต้องมาแทนตัวประจำ ไม่ใช่ยืนคู่กัน
    // (ตะราง/หอส่องกรรมไม่เจอเคสนี้: นิราเป็น reader ห้ามมอบหมาย · กานต์ที่หอส่องกรรม pow:0 ไม่เคยมี crewK)
    // ซ้ำกับผู้คุมเข้าเวรด้านล่างเฉพาะตอน "ตัวเดียวกัน" เข้าเวรอยู่จริง (เช่น บุญเข้าเวรที่ sawan เอง)
    // ถ้าเข้าเวรเป็นคนอื่น (เช่น ดำมาคุมแทน) NPC ประจำห้องยังต้องยืนอยู่ตามปกติ ไม่ใช่หายไปด้วย
    // T3/1 (G6): the resident stands in his room only while he is free and home - never a second copy of a reaper who is away (see crew-presence.js)
    if (def.k === 'krata' && g.crew?.some(c=>c.k==='plerng') && st?.crewK !== 'plerng' && residentPresent(g, 'krata')) {
      lighting?.shadow(ctx,box,...room.crew,CREW_H);
      talkSpots.push(['plerng',...room.crew]);
      acts.push({y:actorDepth(...room.crew),fn:()=>drawStandee(ctx,'crew-plerng',px(room.crew[0]),py(room.crew[1]),U*CREW_H,idleTime,'')});
    }
    if (['tarang','sawan','krajok'].includes(def.k)) {
      const key = def.k === 'tarang' ? 'nira' : def.k === 'sawan' ? 'boon' : 'kan';
      const name = def.k === 'tarang' ? 'นิรา' : def.k === 'sawan' ? 'บุญ' : 'กานต์';
      if (!(st && st.crewK === key) && residentPresent(g, def.k)) {
        const a = room.crew || [0.30,0.80];
        acts.push({ y:actorDepth(...a), fn:() => {
          const x = px(a[0]), y = py(a[1]);
          talkSpots.push([key,...a]);
          drawStandee(ctx, 'crew-' + key, x, y, U * CREW_H * characterScale(key), idleTime, name);
        } });
      }
    }

    if (st && st.crewK && room.crew) {
      const c = g.crewOf(st.crewK);
      const anchor = g.zone === 'th' && def.k === 'krata' && c?.k === 'plerng' ? [.43,.49]
        : g.zone === 'th' && def.k === 'lokan' && c?.k === 'taan' ? [.432,.54]
        : def.k === 'krata' && c?.k !== 'plerng' ? [.42,.74] : room.guard || [room.crew[0] + (['sawan','tarang','ngiw','dab'].includes(def.k) ? 0.13 : 0), room.crew[1]];
      const guard = plan ? plan.snap(...anchor) : anchor;
      if (actorStanding(c) && !c.self && keeperPresent(g, st)) acts.push({ y: actorDepth(...guard), fn: () => {
        lighting?.shadow(ctx,box,...guard,CREW_H*characterScale(c.k));
        talkSpots.push([c.k,...guard]);
        const x = px(guard[0]), y = py(guard[1]);
        drawStandee(ctx, 'crew-' + c.k, x, y, U * CREW_H * characterScale(c.k), idleTime, c.glyph, room.crew[0] < room.act[0] ? 1 : -1);
      } });
    }

    const roomItem = g.items.find(it => it.from === def.k);
    if (roomItem && room.item) {
      const itemDef = ITEMS[roomItem.k];
      acts.push({ y: room.item[1], fn: () => {
        const x = px(room.item[0]), y = py(room.item[1]);
        const pulse = 0.5 + 0.5 * Math.sin(t / 420);
        ctx.fillStyle = `rgba(255,215,125,${0.12 + pulse * 0.18})`;
        ctx.beginPath(); ctx.arc(x, y - U * 0.035, U * 0.07, 0, 7); ctx.fill();
        drawStandee(ctx, itemDef.img, x, y, U * 0.085, t, itemDef.glyph || '🎁');
      } });
    }

    // ข้อ D คุณเป้ 25 ก.ย. 2569 — ถ้วยน้ำชาที่ศาลาเลิกเป็น "ของเก็บ" แล้ว (เดินเก็บแล้วบารมีไม่เพิ่มจริง
    // ตามที่คุณเป้เจอ — STATIONS.tea ไม่มี visit/drop อีกต่อไป ดู data.js) เหลือเป็นของประกอบฉากนิ่ง ๆ
    // วางอยู่ที่จุดเดิม (room.item) ตลอดเวลา "ยกเว้น" ตอนนั่งพัก — ตอนนั่ง ถ้วยไปอยู่ในมือยมบาทน้อยแทน
    // อยู่แล้วในภาพ hero-yama-sit(-sip).png ที่เจ้าของวาดมาให้ (ไม่ต้องวาดถ้วยซ้อนเพิ่ม) ลุกขึ้นแล้ว
    // ถ้วยที่วางในฉากก็กลับมาโผล่ที่เดิมทันที (ไม่มีอนิเมชันเคลื่อนที่ — แค่ซ่อน/โผล่ตามสถานะนั่ง)
    if (def.k === 'tea' && room.item && !room.noCup && !sitting) {
      acts.push({ y: room.item[1], fn: () => {
        const x = px(room.item[0]), y = py(room.item[1]);
        drawStandee(ctx, ITEMS.tea.img, x, y, U * 0.07, t, ITEMS.tea.glyph);
      } });
    }

    // I1-A: ฐาน+แผ่นกระจกวาดลง canvas นี้เอง เรียงลึกตามเส้นพื้นของฐานเทียบกับเท้ายมบาท
    // (เดิมเป็น <img> ซ้อนทับ canvas เสมอ — ยมบาทที่ยืนหน้าแท่นจึงถูกฐานบังทั้งตัว)
    // N1 (คุณเป้ 16 ต.ค. ภาพ 10): แท่น+แผ่นกระจกปรับองศาตั้งรออยู่ที่วงขวาเสมอ · "วางกระจก" = กระจกวิเศษมาวางบนฐานดอกบัวด้านบน + เปิดให้ปรับองศาได้
    if (def.k === 'krajok') {
      if(g.zone!=='th')acts.push({y:.218,fn:()=>{
        const [x,y]=MIRROR_ROOM_LAYOUT.target;
        ctx.save();ctx.translate(px(x),py(y+.06));ctx.scale(box.w,box.h);
        const gold=ctx.createLinearGradient(-.038,0,.038,0);
        ['#6b351e','#ffd479','#9a5322','#fff2ac','#733415'].forEach((c,i)=>gold.addColorStop(i/4,c));
        ctx.fillStyle=gold;ctx.strokeStyle='#562511';ctx.lineWidth=.0015;
        for(const [w,h] of [[.047,0],[.04,-.009],[.028,-.019],[.033,-.03],[.041,-.038]]){
          ctx.beginPath();ctx.ellipse(0,h,w,.012,0,0,Math.PI*2);ctx.fill();ctx.stroke();
        }
        ctx.fillStyle='#793b2b';ctx.beginPath();ctx.ellipse(0,-.04,.034,.008,0,0,Math.PI*2);ctx.fill();
        ctx.restore();
      }});
      acts.push({ y: MIRROR_SORT_Y, fn: () => {
        const base = img('mirror-charge-base'), pane = img('mirror-charge-pane');
        const dprK = cv.width / (cv.getBoundingClientRect().width || cv.width), w = MIRROR_W * box.w;
        ctx.save(); ctx.imageSmoothingEnabled = true;
        if (base) {
          const bh = w * base.naturalHeight / base.naturalWidth;
          ctx.shadowColor = 'rgba(33,22,36,.67)'; ctx.shadowBlur = 6 * dprK; ctx.shadowOffsetY = 3 * dprK;
          ctx.drawImage(base, px(MIRROR_FOOT[0]) - w / 2, py(MIRROR_FOOT[1]) - bh * 0.7, w, bh);
        }
        if (pane) {
          const ph = w * pane.naturalHeight / pane.naturalWidth;
          ctx.shadowColor = '#ffd16d'; ctx.shadowBlur = 6 * dprK; ctx.shadowOffsetY = 0;
          ctx.translate(px(MIRROR_ROOM_LAYOUT.pivot[0]), py(MIRROR_ROOM_LAYOUT.pivot[1]));
          ctx.rotate((api.mirrorState?.().angle || 0) * Math.PI / 180);
          ctx.drawImage(pane, -w / 2, -ph / 2, w, ph);
        }
        ctx.restore();
      } });
      acts.push({ y:lensDepth, fn:() => {
        const {door,source}=MIRROR_ROOM_LAYOUT;
        drawTowerLens(ctx,[px(door[0]),py(door[1])],[px(source[0]),py(source[1])],
          py(LENS_FOOT[1]),box.w*.022,api.mirrorState?.().placed,towerLensImage(g.zone));
      } });
    }

    if (def.k === 'krajok' && api.mirrorState?.().placed) {
      acts.push({ y: MIRROR_ROOM_LAYOUT.target[1], fn: () => {
        if (api.mirrorState().item !== 'mirror') return;
        const m = magicMirrorImg(); if (!m) return;
        const w = MAGIC_MIRROR_W * box.w, h = w * m.naturalHeight / m.naturalWidth, x = px(MIRROR_ROOM_LAYOUT.target[0]), y = py(MIRROR_ROOM_LAYOUT.target[1]);
        ctx.save(); ctx.imageSmoothingEnabled = true;
        ctx.shadowColor = '#ffd16d'; ctx.shadowBlur = 14; ctx.drawImage(m, x - w / 2, y - h * MIRROR_FOCUS_Y, w, h);
        ctx.restore();
      } });
    }

    const riseTravel = sitRise
      ? riseEase(sitRise.elapsed, 320, SIT_RISE_STAND_MS)
      : 1;
    const heroX = sitRise ? sitRise.from[0] + (P.x - sitRise.from[0]) * riseTravel : P.x;
    const heroY = sitRise ? sitRise.from[1] + (P.y - sitRise.from[1]) * riseTravel : P.y;
    // The tea pose sits on the cushion, so its hop, seat and rise draw over it.
    const onCushion = teaTable && (sitting || sitRise || jump?.then === 'sit');
    // The pavilion cutout includes the cushion. Keep the final step, sit and rise above it.
    const heroSortY = def.k === 'sawan' && meditation && heroX >= beside[0] ? Math.max(heroY,...depthLayers.map(layer=>layer.y))
      : (lying || jump?.then === 'sleep') && teaBed ? Math.max(heroY, teaBed.y)
      : onCushion ? Math.max(heroY, teaTable.y) : P.heroDepth?.(heroX,heroY) ?? heroY;
    const heroDepth = def.k === 'krajok' ? mirrorHeroSortY(heroX, heroY) : heroSortY;
    const paintHero = (ctx,shadow=true) => {
      if (def.k === 'sawan' && meditation) {
        const {blend,pose,path} = meditation;
        const sheet = poseImg(meditationArt);
        const x = px(P.x), y = py(P.y), h = U*HERO_H;
        const walking = path.length > 0;
        const seated = sheet ? blend : 0;
        if (seated < 1) {
          ctx.save();
          ctx.globalAlpha *= 1-seated;
          const height = h*(1-.22*blend);
          if (!drawHeroWalk(ctx,x,y,height,walking ? walkDrawDistance(walkDist,1) : 0,P.face,walking ? direction : 'down',walking,t,shadow))
            drawStandee(ctx,'hero-yama',x,y,height,t,'👑',P.face);
          ctx.restore();
        }
        if (seated > 0) {
          const cell = sheet.naturalWidth/meditationFrames, height = U*.117, width = height*cell/sheet.naturalHeight;
          ctx.save();
          ctx.globalAlpha *= seated;
          ctx.translate(x,y);ctx.scale(-1,1);
          // Regional sheets have a single pose. Keep the knees on the cushion
          // and lift the shoulders with the same breath cue as the Thai strip.
          if (meditationFrames===1) {
            const lift=prefersReducedMotion()?0:height*.028*pose/11;
            const top=-height*.98;
            const lower=Math.round(sheet.naturalHeight*.76);
            const seam=height*lower/sheet.naturalHeight;
            ctx.drawImage(sheet,0,0,cell,lower,-width/2,top-lift,width,seam+lift);
            ctx.drawImage(sheet,0,lower,cell,sheet.naturalHeight-lower,-width/2,top+seam,width,height-seam);
          } else ctx.drawImage(sheet,pose*cell,0,cell,sheet.naturalHeight,-width/2,-height*.98,width,height);
          ctx.restore();
        }
        return;
      }
      // A6: mirror adjustment uses the outfit's ordinary idle, facing the
      // apparatus. Combat art can contain a painted fireball and is not a room gesture.
      if (def.k === 'krajok' && api.mirrorState?.().adjusting && !(simClock - movedSim < WALK_GRACE_MS)) {
        const dx = px(MIRROR_ROOM_LAYOUT.pivot[0]) - px(P.x), dy = py(MIRROR_ROOM_LAYOUT.pivot[1]) - py(P.y);
        if (Math.abs(dx) > .15) P.face = dx < 0 ? -1 : 1;
        direction = walkDirection(dx, dy, direction);
      }
      // นั่งพักอยู่ — ใช้ภาพดื่มชาที่ตัดเสื่อออกแล้ว เพื่อวางบนเบาะจริงในฉาก
      // กำลังลงทัณฑ์อยู่ = สลับไปท่าฟาด (เจ้าของวาดมาให้ 10 ก.ย. 2569)
      if (jump) {   // FB3-MP5: the hop - the body rises on an arc, the shadow stays on the floor under the line he travels
        const p = Math.min(1, (performance.now() - jump.start) / JUMP_MS), x = jump.from[0] + (jump.to[0] - jump.from[0]) * p, y = jump.from[1] + (jump.to[1] - jump.from[1]) * p;
        const lift = Math.sin(Math.PI * p);
        ctx.save(); drawContactShadow(ctx, px(x), py(y), U * HERO_H * (1 - .3 * lift)); ctx.restore();
        const outfit = g.outfit || g.zone;
        if (!prefersReducedMotion() && drawYamaTea(ctx, outfit, 'hop', px(x), py(y), U * HERO_H, p * JUMP_MS, P.face, jump.direction)) return;
        const tucked = p >= .12 && p <= .88 && img('ferry-yama-jump', outfit);
        const height = U * HERO_H * (tucked ? .9 : 1) * (1 + .04 * lift);
        drawStandee(ctx, tucked ? 'ferry-yama-jump' : 'hero-yama', px(x), py(y) - lift * U * .075,
          height, tucked ? 0 : t, '👑', P.face, false, outfit, false);
        return;
      }
      if (sitRise) {
        const { rig, poses, outfit, elapsed } = sitRise;
        const x = px(heroX), y = py(heroY), heroH = U * HERO_H;
        const lean = riseEase(elapsed, 210, 320);
        const standing = riseEase(elapsed, 425, 570);
        const releaseCup = riseEase(elapsed, 0, 125);
        const [seatX] = SIT_RISE_SEAT_OFFSET[outfit] || SIT_RISE_SEAT_OFFSET.th;
        function drawRiseCell(cell, opacity, scale, dx = 0, dy = 0) {
          if (opacity <= 0) return;
          const atX = x + dx * heroH * P.face, atY = y + dy * heroH;
          const height = heroH * scale;
          ctx.save();
          ctx.globalAlpha *= opacity;
          if (rig) {
            drawYamaTea(ctx, outfit, 'wake', atX, atY, height / (cell ? .87 : .72), cell ? 400 : 120, P.face);
          } else {
            const cellWidth = poses.naturalWidth / 2, width = height * cellWidth / poses.naturalHeight;
            ctx.translate(atX, atY); ctx.scale(P.face, 1);
            ctx.drawImage(poses, cell * cellWidth, 0, cellWidth, poses.naturalHeight,
              -width / 2, -height, width, height);
          }
          ctx.restore();
        }
        if (releaseCup < 1) {
          const breath = (1 - Math.cos(t * Math.PI / 1400)) * .009;
          ctx.save(); ctx.globalAlpha *= 1 - releaseCup;
          if (!rig || !drawYamaTea(ctx, outfit, 'sit', x, y, heroH, t, P.face)) {
            drawStandee(ctx, 'hero-yama-tea-clean', x, y, heroH * (1 + breath), t, '👑', P.face, false, outfit, false);
          }
          ctx.restore();
        }
        drawRiseCell(0, releaseCup * (1 - lean), .9, seatX * (1 - lean), 0);
        drawRiseCell(1, lean * (1 - standing), .87 + .10 * standing);
        if (standing > 0) {
          ctx.save(); ctx.globalAlpha *= standing;
          if (!drawHeroWalk(ctx, x, y, heroH, 0, P.face, direction, false, t)) {
            drawStandee(ctx, 'hero-yama', x, y, heroH, t, '👑', P.face, false, outfit);
          }
          ctx.restore();
        }
        return;
      }
      if (lying && teaSleepPhase(sleepElapsed, sleepMs()) === 'wake') {
        const outfit = g.outfit || g.zone, heroH = U * HERO_H, elapsed = sleepElapsed - sleepMs();
        const time = recoverySleep ? 120 + elapsed * 740 / TEA_WAKE_MS : elapsed * 860 / TEA_WAKE_MS;
        const move = riseEase(time, 400, 860), [wx, wy] = snap(...wakePoint());
        const x = px(P.x + (wx - P.x) * move);
        const y = py(P.y + (wy - P.y) * move) + heroH * yamaTeaSleepOffset(outfit) * (1 - move);
        if (time >= 400 || prefersReducedMotion()) {
          const distance = Math.hypot(px(wx) - px(P.x), py(wy) - py(P.y)) * move;
          if (drawHeroWalk(ctx, x, y, heroH, walkDrawDistance(distance, heroH), P.face, 'down', move < .99 && !prefersReducedMotion(), t)) return;
        } else if (drawYamaTea(ctx, outfit, 'wake', x, y, heroH, time, P.face)) return;
        ctx.save();
        ctx.globalAlpha = Math.min(1,(sleepElapsed-sleepMs())/TEA_WAKE_MS);
        drawStandee(ctx,'hero-yama',x,y,heroH,t,'👑',P.face);
        ctx.restore(); return;
      }
      if (lying) {
        const outfit = g.outfit || g.zone, heroH = U * HERO_H;
        if (!recoverySleep && drawYamaTea(ctx, outfit, 'sleep', px(P.x), py(P.y) + heroH * yamaTeaSleepOffset(outfit),
          heroH, prefersReducedMotion() ? 0 : sleepElapsed)) return;
        const down = img(sleepArt());
        if (!down) drawStandee(ctx,'hero-yama',px(P.x),py(P.y),U*HERO_H,t,'👑',P.face);     // still loading: the ordinary pose on the bed, never an empty bed
        if (down) {
          const width = bakedTea ? heroH * (teaWidths[outfit] ?? teaWidths.asia)[recoverySleep ? 1 : 0]
            : U * lyingWidth(down, img('hero-yama'));
          const height = width * down.naturalHeight / down.naturalWidth;
          const breath = recoverySleep || prefersReducedMotion() ? 0 : (1 - Math.cos(sleepElapsed * Math.PI / 1400)) * .012;
          ctx.drawImage(down, px(P.x) - width / 2, py(P.y) - height * (.5 + breath),
            width, height * (1 + breath));
        }
        return;
      }
      if (sitting && drawYamaTea(ctx, g.outfit || g.zone, 'sit', px(P.x), py(P.y), U * HERO_H,
        prefersReducedMotion() ? 0 : t, P.face)) return;
      const swingUntil = P.swingUntil || g.swingUntil;
      const swinging = !sitting && def.k !== 'krajok' && swingUntil && Date.now() < swingUntil;
      const sitKey = 'hero-yama-tea-clean';
      const haveSitArt = sitting && !!img('hero-yama-tea-clean');
      const key = sitting ? (haveSitArt ? sitKey : 'hero-yama')
                : swinging && img('hero-yama-atk') ? 'hero-yama-atk' : 'hero-yama';
      // เดินอยู่จริง (ขยับตำแหน่งในช่วง 120ms ที่ผ่านมา) → ใช้สไปรท์เดิน 4 เฟรมเหมือนบนแผนที่
      // สไปรท์เดินวาดหันซ้าย drawHeroWalk พลิกให้ตามทิศ P.face เอง · ไม่มีไฟล์เดินก็ถอยไปท่ายืนเด้งเดิม
      const moving = !sitting && !swinging && simClock - movedSim < WALK_GRACE_MS;
      const heroH = U * HERO_H;
      if (swinging && P.stoking && stokeFx && !prefersReducedMotion()) {
        const cast=forgePose(roomOutfit,'fire',P.face<0?'left':'right',t-stokeFx.at);
        if (cast) {
          if (shadow) drawContactShadow(ctx,px(P.x),py(P.y),heroH);
          drawForge(ctx,cast,px(P.x),py(P.y),heroH);
          return;
        }
      }
      if (swinging && ['dab','ngiw'].includes(def.k) && drawYamaSword(ctx, g.outfit || g.zone, px(P.x), py(P.y), heroH,
          SWORD_DURATION_MS - (swingUntil - Date.now()), P.face, g.weapons?.equipped)) return;
      const gaitMode=moving && P.running ? 'run' : moving;
      if (!(!sitting && !swinging && drawHeroWalk(ctx, px(P.x), py(P.y), heroH, moving ? walkDrawDistance(walkDist, 1) : 0, P.face, direction, gaitMode, P.heroDepth ? idleTime : t, shadow))) {
        const gait = Math.floor(t / 180) % 4;
        const hop = moving && gait % 2 ? U * 0.010 : 0;
        const breath = sitting && haveSitArt && !prefersReducedMotion() ? (1 - Math.cos(t * Math.PI / 1400)) * .009 : 0;
        const stretch = moving ? (gait % 2 ? 1.045 : 0.965) : 1 + breath;
        drawStandee(ctx, key, px(P.x), py(P.y) - hop, heroH * stretch, t, '👑', P.face, false, null, !sitting);   // FB3-MP5: no floor shadow under the seated pose (it floated away from the body)
      }
      // ยังไม่มีไฟล์ท่านั่ง — ใช้ท่ายืนเดิมแทนพร้อมสัญลักษณ์ 💤 กำกับว่ากำลังพัก (ข้อ A ข้อห้าม 24 ก.ย. 2569)
      if (sitting && !haveSitArt) {
        const zx = px(P.x) + U * HERO_H * 0.34, zy = py(P.y) - U * HERO_H * 1.05 + Math.sin(t / 380) * U * 0.012;
        ctx.font = `${Math.round(U * 0.05)}px "Apple Color Emoji","Segoe UI Emoji",sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('💤', zx, zy);
      }
    };
    acts.push({y:heroDepth,fn:()=>paintHero(ctx)});

    for(const [id,fx] of prisonEscorts) {
      const progress=Math.min(1,(t-fx.start)/2400);
      if(progress>=1){prisonEscorts.delete(id);if(fx.walk)releaseWorkerEscort(g,fx.walk);fx.done();continue;}
      const pose=pathWalkPose([[px(fx.at[0]),py(fx.at[1])],[px(.5),py(.96)]],progress);
      const {x,y,face,direction,distance}=pose, h=U*CREW_H;
      const escortDepth=actorDepth((x-box.ox)/box.w,(y-box.oy)/box.h);
      acts.push({y:escortDepth,fn:()=>{
        if(fx.worker?.job?.roomEscort && fx.worker.job.soulId===id)
          drawWorker(ctx,{...fx.worker,x,y,sitting:false,moving:true,heading:direction,walkDistance:distance,face},t,h);
        else if(!fx.walk && !drawCrewWalk(ctx,'crew-dam',x,y,h,walkDrawDistance(distance,h),face,direction))
          drawStandee(ctx,'crew-dam',x,y,h,t,'🦇',face);
      }});
      // The offset soul can pass a lamp before its escort does. Outside
      // the preview, preserve the original adjacent, stable draw order.
      // The left cell approaches the narrow stair beside the horn. Keep
      // its soul on the inside of the escort for the whole crossing.
      const spacing = bgSrc === TH_TARANG_BG ? .016 : plan?.zone === 'cyberhell' && fx.at[0] < .5 ? -.035 : .035;
      // In the west both feet must leave the raised cell platforms on
      // the same line. The usual rear offset starts on a blue torch.
      let sx=x-spacing*box.w, sy=plan?.zone === 'west' ? y : y-.025*box.h, soulDepth=escortDepth;
      if (plan) {
        const [u,v]=plan.snap((sx-box.ox)/box.w,(sy-box.oy)/box.h);
        sx=px(u); sy=py(v); soulDepth=actorDepth(u,v);
      }
      acts.push({y:soulDepth,fn:()=>drawSoul(ctx,sx,sy,U*SOUL_H,t,'#ffd9c0',fx.soul.sp||7)});
    }

    for(const [id,fx] of gateEffects) {
      const pose=gateEffectPose(fx.kind,t-fx.start,fx.reduced);
      if(pose.done){gateEffects.delete(id);continue;}
      acts.push({y:actorDepth(...fx.at),fn:()=>{
        const x=px(fx.at[0]),y=py(fx.at[1]),h=U*SOUL_H;
        if(fx.kind==='reborn'||fx.kind==='sky'){
          // I1-A: ตัววิญญาณจางหายขึ้นด้านบน (ไปสวรรค์) หรือหดเข้าหาศูนย์กลางตัวเป็นดวงไฟ (ไปเกิดใหม่)
          const hh=h*pose.scale, footY=y-h*.5+hh*.5-U*pose.rise;
          ctx.save();ctx.globalAlpha=pose.alpha;
          drawSoul(ctx,x,footY,hh,t,'#fff1cf',fx.soul.sp || 7);ctx.restore();
        }
        drawGateEffect(ctx,x,y,h,fx.kind,pose,fx.cut,{seed:fx.soul.id,to:[px(GATE_DOOR[0]),py(GATE_DOOR[1])]});
      }});
    }
    silhouettes?.push([heroX,heroY,heroDepth]);
    fades = beginFades?.(t,box,px(heroX),py(heroY),U*HERO_H,heroDepth,paintHero,(plan.zone==='cyberhell'||(layered&&terraceMotion))&&prefersReducedMotion());
    if (lighting && bg?.naturalWidth) lighting.shadow(ctx,box,P.x,P.y,HERO_H);
    const paintActors = () => {
      acts.sort((a, b) => a.y - b.y).forEach(o => o.fn());
      if (bgSrc !== TH_CANTEEN_BG) drawForeground?.();
    };
    if (bgSrc !== TH_LAN_BG) paintActors();
    let cliffBase;
    if (bg?.naturalWidth && frontTrees.length) {
      const transition = Math.min(1, Math.max(0, t - (treeFrameAt ?? t)) / 145);
      treeFrameAt = t;
      for (const tree of frontTrees) {
        if (tree.afterRail) drawForeground?.();
        const sprite = bgOf(tree.src);
        if (!sprite?.naturalWidth) continue;
        const height = tree.height * box.h;
        const width = height * sprite.naturalWidth / sprite.naturalHeight;
        const trunkX = px(tree.x), baseY = py(tree.y);
        ctx.save();
        ctx.imageSmoothingEnabled = true;
        let art = sprite, sway = 0;
        if (tree.wind && !prefersReducedMotion() && typeof Path2D === 'function') {
          windStartedAt ??= t;
          if (tree.wind === 'pine') {
            const {strength,wave} = roomWindAt(t - windStartedAt,tree.x);
            sway = strength * (.006 + .004 * wave);
          } else {
            tree.windFrame ??= makeRoomTreeWind(sprite, tree.wind);
            art = tree.windFrame(t - windStartedAt, tree.x);
          }
        }
        const drawTree = (target, picture = art) => {
          // The town pine bends from its root, with maximum travel at the crown.
          if (sway) { target.save(); target.transform(1,0,-sway,1,baseY*sway,0); }
          target.drawImage(picture, trunkX - width / 2, baseY - height, width, height);
          if (sway) target.restore();
        };
        if (fades) {
          // PF6: the fade test reads pixels back on the CPU. It samples the still picture: the leaf-wind frame is a GPU canvas,
          // and drawing it into the sample canvas read the whole tree back every frame (139 late frames of 145 in the canteen).
          fades.tree(tree,[trunkX-width/2,baseY-height,width,height],target=>drawTree(target,sprite));
        } else {
          const feetX = px(P.x), feetY = py(P.y);
          const heroOverlaps = Math.abs(feetX - trunkX) < width * .46
            && feetY < baseY && feetY > baseY - height;
          const target = heroOverlaps && !opaqueFrontTrees ? .4 : 1;
          tree.opacity += Math.sign(target - tree.opacity) * Math.min(Math.abs(target - tree.opacity), transition);
        }
        ctx.globalAlpha = tree.opacity;
        if (tree.canopyY) {
          // One wind frame, two disjoint clips. Only the crown reaches onto the carpet.
          const split = Math.round(py(tree.canopyY));
          const paintPart = (top, bottom) => {
            ctx.save();
            ctx.beginPath(); ctx.rect(0, top, W, bottom - top); ctx.clip();
            ctx.imageSmoothingEnabled = true;
            if (fades) ctx.globalAlpha = tree.opacity;
            drawTree(ctx);
            roomFx.drawShadow(ctx, box, drawTree);
            ctx.restore();
          };
          acts.push({y:tree.canopyY, fn:()=>paintPart(0, split)});
          cliffBase = () => paintPart(split, H);
        } else {
          drawTree(ctx);
          roomFx.drawShadow(ctx, box, drawTree);
        }
        ctx.restore();
      }
    }
    if (bgSrc === TH_LAN_BG) { paintActors(); cliffBase?.(); }
    if (lighting && bg?.naturalWidth) {
      if (lightLayer) {
        const c = lightLayer.getContext('2d'), w = lightLayer.width, h = lightLayer.height;
        // The light map pulses every 60 ms. A stationary player can reuse
        // the existing layer between pulses, including the exit opening.
        const tick=Math.floor(motionTime/60);
        const cacheFrame=terraceMotion || plan.zone==='cyberhell' || graphicsProfile().frameIntervalMs > 0;
        if (!cacheFrame || lightFrame?.tick!==tick || lightFrame.x!==P.x || lightFrame.y!==P.y ||
            lightFrame.exit!==api.exitSpot || lightFrame.epoch!==backdropEpoch) {
          c.clearRect(0,0,w,h);
          lighting.finish(c,{ox:0,oy:0,w,h},P,HERO_H,motionTime,api.exitSpot);
          if (cacheFrame) lightFrame={tick,x:P.x,y:P.y,exit:api.exitSpot,epoch:backdropEpoch};
        }
      } else lighting.finish(ctx,box,P,HERO_H,prefersReducedMotion() ? 0 : t,api.exitSpot);
    }
    for (const paint of nameplates) paint();
    const pots = def.k === 'krata' ? potLayout(bgSrc) : null;
    if (stokeFx && pots) {
      const age=t-stokeFx.at;
      if (age > 2200) stokeFx=null;
      else {
        const launch=stokeFx.launch;
        const f=Math.max(0,Math.min(1,(age-launch)/650)), targetX=px(pots.cx[1]), targetY=py(pots.fireY);
        const startX=px(P.x), startY=py(P.y)-U*HERO_H*.55;
        if (stokeFx.hit && age>=launch) drawFire(ctx,startX+(targetX-startX)*f,startY+(targetY-startY)*f,U*.065,t,1);
        if (age > launch+500) pots.cx.forEach(x=>drawFire(ctx,px(x),py(pots.fireY)+U*.04,U*(stokeFx.hit?.09:.035),t,stokeFx.hit?5:2));
      }
    }
    if (!backdropCtx) roomFx.drawTop(ctx, box);   // E7: no DOM backdrop (the room is not in the st-room column) - the snow / rain is blitted last, over the people

  }

  function frame(now) {
    if (dead) return;
    // กล่องปิดไปแล้ว/ถูกกล่องอื่นแทนที่ — เก็บตัวเองทิ้ง อย่ารอ event close
    // (event close ของ <dialog> ยิงแบบ async และมาถึงตอนกล่องใหม่เปิดไปแล้ว
    //  ผูกการเก็บกวาดไว้กับมันเมื่อไหร่ ห้องจะโดนทำลายทิ้งตั้งแต่เฟรมแรก)
    if (!alive()) { api.destroy(); return; }
    // F1 — ไล่เวลาจริงให้ครบ (เพดาน 250ms) หั่นเป็นก้อนเล็ก ไม่ตัดที่ 50ms เหมือนเดิม ความเร็วไม่ตกตามเฟรมเรต
    const dt = Math.min(WALK_MAX_CATCHUP_MS, now - last); last = now;
    if(def.k==='tea')g.updateActorRecovery();
    step(dt);
    if (api.onFrame) api.onFrame(inReach());
    // Keep the room simulation and input at display rate. Only sample the
    // dimmed backdrop occasionally. These drills animate the room itself.
    const covered = locked && !meditation && !stokeFx && def.k !== 'krata' && def.k !== 'krajok'
      && cv.closest?.('.st-hud')?.querySelector('#mg-ov:not([hidden])');
    // These drills have their own opaque room painting and lighting.
    // Keep movement and callbacks above running, resume drawing on close.
    const hiddenByDrill = covered && (def.k === 'lan' || def.k === 'lokan')
      && covered.classList.contains('station-scene');
    const activeSword = (def.k==='dab'||def.k==='ngiw') && P.swingUntil > Date.now();
    if (!hiddenByDrill && (!covered || activeSword || now >= nextCoveredPaint)) {
      draw(now, api.st);
      nextCoveredPaint = covered && !activeSword ? now + 250 : 0;
    }
    raf = requestAnimationFrame(frame);
  }

  const api = {
    meditate(done) {
      poseImg(meditationArt);
      P.tx = P.ty = null;
      for (const key of Object.keys(KEY)) KEY[key] = false;
      const path = [];
      if (plan) path.push(...plan.route([P.x,P.y],beside));
      else {
        if (P.y > .82) path.push([.5,.77]);
        if (P.x < .71) path.push([.68,.72]);
      }
      path.push(beside,cushion);
      meditation = {phase:'sit',path,elapsed:0,blend:0,pose:0,done};
    },
    breathPose(pose) { if (meditation?.phase === 'seated') meditation.pose = pose; },
    standFromMeditation(done) {
      if (!meditation || meditation.phase === 'rise') return;
      Object.assign(meditation,{phase:'rise',elapsed:0,done});
    },
    krataApproach: room.act,
    hold(on) { held = !!on; },
    walkTo(x,y) { for (const key of Object.keys(KEY)) KEY[key]=false; targetFloor(x,y); },
    // A station action belongs to this room. It must not follow Yama outside.
    practiceSword(active) { P.swingUntil=active ? Date.now()+SWORD_DURATION_MS : 0; },
    stokeEffect(hit) {
      const pots=potLayout(bgSrc);
      if (pots) P.face=px(pots.cx[1])<px(P.x)?-1:1;
      const cast=!prefersReducedMotion() && forgePose(roomOutfit,'fire',P.face<0?'left':'right',0);
      P.stoking=!!cast;
      stokeFx={at:performance.now(),hit,launch:cast?cast.meta.events[0].ms:0};
      P.swingUntil=Date.now()+(cast?cast.meta.durations.reduce((a,b)=>a+b,0):900);
    },
    st: null,               // สถานีที่กำลังเปิดอยู่ (ผู้เรียกอัปเดตให้)
    onAct: null,            // กดเว้นวรรคตอนยืนถึง
    onPracticeProp: null,
    onFrame: null,          // แจ้งผู้เรียกว่ายืนถึงหรือยัง (ไว้เปิด/ปิดปุ่ม)
    exitSpot: null,         // P5: จุดออก {x,y,reach,label} — วาดลูกศรบนพื้น (ui.js เป็นคนตั้งและเป็นคนตัดสินว่าออก)
    isLocked: () => locked, // มินิเกม/หอทะเบียนเปิดทับอยู่ — ห้ามออกอัตโนมัติ
    onCollect: null,        // เก็บของในห้องแล้ว ให้แผงข้อมูลด้านข้างวาดใหม่
    inReach, inTrainingReach,
    mirrorPlaced:null,
    mirrorState:null,       // ui.js ผูก: () => ({placed, angle, adjusting}) ให้ห้องวาดฐาน/แผ่นกระจกและเปลี่ยนท่ายมบาท
    prisonEscorting: id => prisonEscorts.has(id),
    prisonEscort(id,done) {
      if(def.k!=='tarang' || prisonEscorts.has(id))return false;
      const entries=[...(g.held||[]).map(soul=>({soul})),...(g.sentences||[]).filter(x=>x.zone===g.zone&&x.stage==='prison')];
      const index=entries.findIndex(x=>x.soul.id===id), entry=entries[index];
      const at=room.souls[Math.min(room.souls.length-1,index+(api.st?.slots.length||0))];
      if(!entry || !at)return false;
      if(!entry.repentant){prisonEscorts.set(id,{soul:entry.soul,at:[...at],start:performance.now(),done});return true;}
      const walk={soul:entry.soul,destination:'gate',roomEscort:true,path:[[def.x,def.y]],duration:2400,elapsed:0};
      // Use the existing workforce and availability rules; no crew fallback or new hire.
      assignWorkerEscort(g,walk);
      const worker=zoneWorkers(g).find(w=>w.id===walk.escort?.workerId);
      prisonEscorts.set(id,{soul:entry.soul,worker,walk,at:[...at],start:performance.now(),done});return true;
    },
    gateEffect(id,kind,cut=0) {
      if (def.k === 'tarang' && kind === 'scan' && waitSlots.has(id) && !prisonEscorts.has(id)) {
        prisonScans.set(id,performance.now());
        return true;
      }
      if(def.k !== 'sawan' || !GATE_EFFECT_MS[kind])return false;
      const entries=gateArrivals(g),index=entries.findIndex(x=>x.soul.id===id),entry=entries[index];
      if(!entry)return false;
      const at=visibleGateSlots.get(id) || room.souls[Math.min(room.souls.length-1,index+(api.st?.slots.length || 0))];
      if(!at)return false;
      gateEffects.set(id,{kind,cut,soul:entry.soul,at:[...at],start:performance.now(),reduced:prefersReducedMotion()});return true;
    },
    /** ชุด 29C — จุดบนฉากเป็นเปอร์เซ็นต์ของ canvas (ไว้วางปุ่ม HTML ลอยเหนือตัวละคร)
     *  u,v = สัดส่วน 0-1 ของภาพฉากเหมือน ROOMS · up = ยกขึ้นกี่ส่วนของด้านสั้นของกรอบ (CREW_H = เหนือหัวคน) */
    anchor(u, v, up = 0) {
      const w = cv.width || 1, h = cv.height || 1;
      return [px(u) / w * 100, (py(v) - up * unit()) / h * 100];
    },
    /** P4 — จุดเหนือหัววิญญาณที่ยืนรอ (เปอร์เซ็นต์ของ canvas) · ไม่ได้ยืนรออยู่บนจอ (เกิน 3 ดวง/กำลังเดินไปส่ง) → null */
    soulAnchor(id) { const a = waitSlots.get(id); return a ? api.anchor(a[0], a[1], SOUL_H + 0.035) : null; },
    crewHeight: CREW_H,
    canSit,                 // มีจุดนั่งพักไหม — เฉพาะศาลาน้ำชา (ข้อ A 24 ก.ย. 2569)
    sitting: () => sitting,
    rising: () => !!sitRise,
    jumping: () => !!jump,
    /** tests / save-load: finish a hop at once (the real room lands after JUMP_MS) */
    skipJump: () => { if (jump) land(); },
    skipRecovery, departures,
    sleeping: () => lying,
    sleepPhase: () => lying ? teaSleepPhase(sleepElapsed, sleepMs()) : null,
    /** T5'/0: which beat of the defeat wake-up is on screen ('lie' | 'run' | 'say' | 'wake') - null when Yama is not in a defeat wake-up */
    recoveryBeat: () => lying && recoverySleep ? recoveryPhase(sleepElapsed) : null,
    nearBed: () => !!room.bed && Math.hypot(P.x-room.bed[0], (P.y-room.bed[1])*.7) <= REACH,
    setSleep,
    setSit,
    lock: v => { locked = !!v; if (locked && (def.k === 'krata' || def.k === 'krajok')) { for (const key of Object.keys(KEY)) KEY[key]=false; P.tx=null; P.ty=null; } },   // มินิเกม "เร่งการทำงาน" เปิดอยู่ — ห้องหยุดรับอินพุตชั่วคราว (ชุดที่ 9)
    project: ([x, y]) => {
      const rect = cv.getBoundingClientRect();
      return [px(x) / cv.width * rect.width,
              (box.oy + y * box.h) / cv.height * rect.height];
    },
    pos: () => [P.x, P.y, P.tx, P.ty],       // ไว้ส่องตอนดีบัก
    /** เดินหนึ่งเฟรมด้วยมือ — แท็บที่ไม่ได้อยู่หน้าจอ rAF ไม่ยิงเลย ทดสอบจากคอนโซลต้องใช้ตัวนี้
     *  (แนวเดียวกับ G.step() ที่เกมเปิดไว้ให้อยู่แล้ว) */
    tick(dt = 16) { step(dt); if (api.onFrame) api.onFrame(inReach()); draw(performance.now(), api.st); },
    start() {
      if (performanceYard() && backdropCtx) {
        // Compute picking coordinates synchronously, draw on the next RAF.
        const rect = cv.getBoundingClientRect();
        cv.width = Math.max(64,Math.round(rect.width));
        cv.height = Math.max(64,Math.round(rect.height));
        box = roomImageBox(cv.width,cv.height,plan.width,plan.height,canSit || room.cover);
      } else draw(performance.now(), api.st);
      raf = requestAnimationFrame(frame); //  แตะฉากก่อนเฟรมแรกจะได้พิกัดเพี้ยน
    },
    destroy() {
      const pending=[...prisonEscorts.values()];
      prisonEscorts.clear();
      for(const fx of pending) {if(fx.walk)releaseWorkerEscort(g,fx.walk);fx.done();}
      dead = true;
      roomFx.destroy();
      for (const layer of cutouts.values()) layer?.close?.();
      cutouts.clear();
      if (backdropCtx) { weatherLayer?.remove(); topLayer?.remove(); lightLayer?.remove(); backdrop.remove(); Object.assign(cv.style, previousCanvasStyle); }
      cancelAnimationFrame(raf);
      removeEventListener('keydown', onKey);
      removeEventListener('keyup', onKey);
      cv.removeEventListener('pointerdown', onDown);
    },
  };
  return api;
}

function label(ctx, text, x, y, size, color) {
  text = txName(text);
  ctx.font = `600 ${Math.round(Math.max(10, size))}px "IBM Plex Sans Thai", system-ui, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.8)';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color; ctx.fillText(text, x, y);
}

/** F2 ข้อ 3 — ชื่อวิญญาณใต้ตัว: เล็ก เรียบ ไม่เกะกะ (เดิมใช้ label() ขนาด U*0.025 ตัวใหญ่จนบังฉาก) */
function soulLabel(ctx, text, x, y, U) {
  text = txName(text);
  const size = Math.max(10, U * 0.0155);
  ctx.font = `500 ${Math.round(size)}px "IBM Plex Sans Thai", system-ui, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(0,0,0,.7)';
  ctx.strokeText(text, x, y);
  ctx.fillStyle = 'rgba(255,224,200,.92)'; ctx.fillText(text, x, y);
}

function tag(ctx, x, y, text, color, U = 400) {
  text = txName(text);
  const size = Math.max(11, U * 0.027);
  ctx.font = `600 ${Math.round(size)}px "IBM Plex Sans Thai", system-ui, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width + size * 1.4, h = size * 1.9;
  ctx.fillStyle = 'rgba(16,8,12,.82)';
  rr(ctx, x - w / 2, y - h / 2, w, h, h / 3); ctx.fill();
  ctx.fillStyle = color; ctx.fillText(text, x, y);
}

function soulNameplate(ctx, name, x, y, U, maxWidth) {
  const size = Math.max(10, U * 0.018), pad = size * 0.55;
  ctx.font = `600 ${size}px "IBM Plex Sans Thai", system-ui, sans-serif`;
  const text = fitSoulName(txName(name), Math.max(0, maxWidth - pad * 2), s => ctx.measureText(s).width);
  const width = Math.min(maxWidth, ctx.measureText(text).width + pad * 2), height = size * 1.65;
  const top = y + U * 0.012;
  ctx.fillStyle = 'rgba(16,8,12,.92)';
  rr(ctx, x - width / 2, top, width, height, height / 3); ctx.fill();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe0c8'; ctx.fillText(text, x, top + height / 2);
}
