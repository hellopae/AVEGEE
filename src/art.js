import { tx } from './story-en.js';
import { revisedImageUrl } from './asset-preload.js?v=yama-live-20261015';
import {CANTEEN_ART_SCALE,CANTEEN_ART_FOOT_Y,CANTEEN_ART_FLIP,CANTEEN_ART_SCALE_BY_ZONE,CANTEEN_ART_DY} from './canteen-art-layout.js';
import { Z2_ART_KEY } from './z2-events.js';
import { registerArt } from './late-art.js';
import { Z3_ART_KEY } from './z3d-cases.js';   // T7b/3
import { Z3_KIN_ART_KEY } from './z3g-kin.js';   // T7c/6
import { Z4_ART_KEY } from './z4b-colosseum.js';   // T8a/2
import { Z4C_ART_KEY } from './z4c-cases.js';   // T8b
import { startupImage, townSample, prepareTownSamples } from './town-startup.js';
import {yamaFit} from './yama-fit.js';
import {drawNiraRigWalk, niraRigRegion} from './nira-rig-walk.js';
import { drawContactShadow } from './scene-style.js';
import { yamaDownImage } from './tea-recovery.js';
import { themeArt } from './theme-assets.js';
import { reviewStationBox } from './map-art-v5.js';
import { enemyArt } from './enemy-art.js';
import { foeNeedsMirror } from './battle-facing.js';
import { enemyWalkReady, enemyVerticalReady } from './enemy-walk-assets.js';
// art.js — ชั้นวาดภาพทั้งหมด
// กฎ: ทุกชิ้นต้องมี placeholder ที่โค้ดวาดเองได้ ถ้ามีไฟล์ img/<key>.png ให้ใช้ไฟล์แทนอัตโนมัติ
// => ดรอปรูปจริงลง img/ แล้วเกมเปลี่ยนหน้าตาทันที โดยไม่ต้องแตะโค้ดสักบรรทัด

import { DEDICATED_SPIRIT_ART, regionalSpiritAliases } from './regional-spirits.js';
import { crewWalkSheet, storyWalkSheet, eventVerticalWalk } from './crew-walk-assets.js';
import { heroWalkSheet } from './hero-walk-assets.js';
import {warmRig,decodedRig,releaseRig} from './entry-rigs.js';
import {warmForge} from './yama-forge.js';
import {NIRA_RIG_WALK} from './nira-rig-assets.js';
import {yamaPoseSrc} from './yama-animation.js?v=20261015-live-v1';
import { drawYamaBook } from './yama-animation.js?v=20261015-live-v1';
import {LossMap,LossWeakMap,registerGpuCache,registerGpuLossReset} from './gpu-budget.js';

const CACHE = new Map();
const HERO_WALK_STRIDE = 14; // world units per sprite frame; walk speed stays unchanged

// ---------- รูปประจำโซน (11 ก.ย. 2569) ----------
// โซน 2-3 มีรูปของตัวเองในโฟลเดอร์ย่อย: img/Asia/<key>-asia.png · img/West/<key>-west.png
// อยู่โซนไหนก็หาของโซนนั้นก่อน ไม่มีค่อยถอยไปใช้ img/<key>.png ของโซน 1
// รายชื่อไฟล์มาจาก img/manifest.json (zones) — ไม่ยิงถามทีละไฟล์ให้ 404 เต็มคอนโซล
// โซน 1 ใช้ภาพวิญญาณชุดใหม่ ส่วนภาพตัวละครและอาคารเดิมยังใช้เส้นทางเดิม
let zoneOf = () => 'th';
let heroStyleOf = () => null;             // ชุด Yama เลือกแยกจากโซนที่กำลังคุมได้
const ZMAP = {};                         // zone → { ชื่อไฟล์ไม่มีนามสกุล: path ใต้ img/ }
const SPIRIT_ALIASES = Object.fromEntries(['th', 'asia', 'west', 'cyberhell']
  .map(zone => [zone, regionalSpiritAliases(zone)]));
let BOXES = {};                          // กรอบเนื้อภาพของอาคาร st-* (0-1) — ดู boxes ใน make-manifest.py
let STATION_SIZES = {};                  // ขนาดภาพจริงของสถานีหลังครอป
const warmed = new Set();
let epoch = 0;
/** เลขรุ่นของข้อมูลรูป — ขยับเมื่อ manifest มาถึง (กรอบอาคารของโซนอาจเปลี่ยน)
 *  game.syncBlocks ใส่เลขนี้ใน signature ไม่งั้นฐานอาคารที่วัดไว้ก่อน manifest มาจะค้างทั้งเกม */
export const artEpoch = () => epoch;
/** ให้ art.js รู้ว่าตอนนี้อยู่โซนไหน — ui.js ผูกกับ g.zone ครั้งเดียวตอนเริ่ม */
export function bindZone(fn) { zoneOf = fn; }
export function bindHeroStyle(fn) { heroStyleOf = fn; }
/** Warm only the visible cast. The bounded preload queues own the rest of
 * the zone; eagerly decoding every pose/cutscene here causes an arrival burst. */
export function warmZone(z = zoneOf()) {
  // Let the bounded preload queue own the connection while its screen is open.
  if (typeof document !== 'undefined' && document.querySelector?.('#boot, .asset-loading')) return;
  if (warmed.has(z) || !ZMAP[z]) return;
  warmed.add(z);
  for (const key of ['hero-yama','hero-yama-walk-4dir','hero-boss',
    'crew-guard-receive','crew-guard-eat',
    ...['nira','taan','boon','plerng','kan','dam','guard'].flatMap(k => [`crew-${k}`,`crew-${k}-walk`])]) {
    const url = artUrl(key, 'png', z);
    if (url) load(url);
  }
}
// ใส่รุ่นใน URL เพราะ GitHub Pages เคยค้าง manifest เก่าที่ไม่มีรายการโซน แม้ไฟล์ภาพใหม่ขึ้นแล้ว
fetch('img/manifest.json?v=20261009-f2-merge-f3-f4-sala-books-g3ca-g2b-cover-v5-g5-g3cb-h4-zoom-intro-v3-skillatk-j2-art-atk2-leader-art-v2-enemy-art-grace-f-e1-v2-fb6d4-cb1', { cache: 'no-cache' })
  .then(r => r.ok ? r.json() : null)
  .then(m => {
    for (const [z, list] of Object.entries((m && m.zones) || {})) {
      const mapZone = z === 'thai' ? 'th' : z;
      ZMAP[mapZone] = {};
      if (mapZone !== z) ZMAP[z] = ZMAP[mapZone];
      for (const p of list) ZMAP[z][p.split('/').pop().replace(/\.[a-z]+$/i, '')] = p;
      // ART-ATK2: preserve the semantic attack key while keeping the original PNG archived.
      if (z === 'asia' && ZMAP[z]['hero-yama-asia-atk-v2'])
        ZMAP[z]['hero-yama-asia-atk'] = ZMAP[z]['hero-yama-asia-atk-v2'];
      const guard = `crew-guard-${z}`;
      if (ZMAP[z][`${guard}-v2`]) ZMAP[z][guard] = ZMAP[z][`${guard}-v2`];
      // 28D: use the compact ruler revision for every existing hero-boss caller.
      if (z === 'west' || z === 'cyberhell') {
        const ruler = `hero-boss-${z}`;
        if (ZMAP[z][`${ruler}-v2`]) ZMAP[z][ruler] = ZMAP[z][`${ruler}-v2`];
      }
    }
    registerArt([...(m?.critical || []), ...(m?.rest || []), ...Object.values(m?.zones || {}).flat()]);   // FB11: which late pictures are drawn
    BOXES = (m && m.boxes) || {};
    STATION_SIZES = (m && m.stationSizes) || {};
    epoch++;
    warmZone();
  })
  .catch(() => { /* ไม่มี manifest = ไม่มีรูปโซน ใช้โซน 1 ทั้งหมด เกมไม่พัง */ });

/** ท่าพิเศษ — ชื่อไฟล์โซนใส่ชื่อโซนก่อนคำท้าย: hero-yama-asia-profile · crew-taan-asia-work
 *  ต้องตรงกับ POSES ใน scripts/prep-art.py */
const POSE = /-(build-work|profile|work|atk|side|walk|cry)$/;
const zoneStem = (key, z) => { const m = key.match(POSE); return m ? `${key.slice(0, -m[0].length)}-${z}${m[0]}` : `${key}-${z}`; };
const MEAL_ART_FOLDERS = { th:'', asia:'Asia/', west:'West/', cyberhell:'CyberHell/' };

/** path ของไฟล์ที่ต้องใช้กับคีย์นี้ — sourceZone ใช้โซนต้นทางของหน่วย (ไม่ระบุ = โซนปัจจุบัน)
 *  คืน null = "ท่านี้ของโซนนี้ยังไม่มี แต่ตัวละครของโซนมีแล้ว" → ผู้เรียกต้องถอยไปท่ายืน
 *  (กันหน้าไม่ตรง: ยมทูตโซน 2 ยังไม่มีท่าทำงาน ถ้าหยิบท่าทำงานโซน 1 มาจะกลายเป็นคนละตัว
 *   — Mind ชี้ไว้ 10 ก.ย. 2569 · ใช้กับ -profile -work -atk -side -walk เหมือนกันหมด) */
export function artUrl(key, ext = 'png', sourceZone = null) {
  if (key === 'item-mirror') return 'img/krajok-magic-mirror.webp';
  if (key === 'sword-practice-dummy' || key === 'sword-practice-dummy-profile') return 'img/minigames/sword-practice-dummy.webp';
  if (/^bell-(?:post-)?(?:th|asia|west|cyberhell)$/.test(key)) return `img/boat/${key}.webp`;
  if (key === 'prop-boat') return 'img/boat/ferry-hull-v1.webp';
  if (key === 'ferry-rower') return 'img/boat/ferry-rower-v1.webp';
  if (key.startsWith('mob-') && key.endsWith('-walk-vertical')) {
    const mob = key.slice(0, -14);
    return enemyVerticalReady(mob) ? `img/enemy-walk-vertical/${mob}.webp` : null;
  }
  if (/^ferry-(yama|nira)-(jump|sit)$/.test(key)) return `img/boat/${key}-${sourceZone || zoneOf()}-v1.webp`;
  const signal = key.match(/^boss-frontier-(th|asia|west)-signal(-profile)?$/);
  // FB3-T6/8: Codex drew the controlled lords as a 3x4 SHEET (art-src/story-sig-sheets/…-signal-v1.webp, not shipped); the game needs one picture - the standing pose cut out of it by scripts/crop-signal-boss.py (a real single drawing may overwrite the -idle file)
  if (signal) return signal[2] ? null : `img/story-sig/boss-frontier-${signal[1]}-signal-idle.webp`;
  { const dam = key.match(/^crew-dam-(asia|west|cyberhell)-supervise-v1$/); if (dam) return `img/${MEAL_ART_FOLDERS[dam[1]]}${key}.webp`; }   // FB3-O1: the foreman's kitchen picture of Zones 2-4 (Codex C6)
  if(key==='st-canteen')return `img/food-art/canteen-${sourceZone || zoneOf()}.webp`;
  if (key === 'worker-rice') return 'img/food-art/worker-rice.webp';
  if (key === 'crew-dam-cook' || key === 'crew-plerng-cook') return `img/food-art/cook-${key.split('-')[1]}.webp`;
  // Z1-EVENTS (case 12): Sita / Hanuman art lives in its own folder under its own names - a new drawing overwrites the file, no code change
  if (/^(soul-sita-th|boss-hanuman-th|soul-wanthong-th|boss-khunphaen-th)(-profile)?$/.test(key)) return `img/z1-events/${key}.webp`;
  // T6/6: Cerberus of the western gate (img/z3-events)
  if (/^(boss-cerberus-west|boss-cerberus-gate-west|guard-cerberus-west)(-profile)?$/.test(key)) return `img/z3-events/${key}.webp`;
  if (Z3_ART_KEY.test(key) || Z3_KIN_ART_KEY.test(key)) return `img/z3-events/${key}.webp`;
  if (Z4_ART_KEY.test(key) || Z4C_ART_KEY.test(key)) return `img/z4-events/${key}.webp`;   // T8a/2: the colosseum fighters   // T7b/3: the fairy-tale souls of Zone 3 and Loki
  // Z2-EVENTS: the same for the zone 2 story souls and Wukong (img/z2-events)
  if (key==='soul-satori-father-asia') return 'img/z2-events/soul-satori-father-long.webp';
  if (Z2_ART_KEY.test(key)) return `img/z2-events/${key}.webp`;
  const z = sourceZone || (key.startsWith('hero-yama') ? (heroStyleOf() || zoneOf()) : zoneOf());
  if (key.endsWith('-walk-vertical')) {
    const event = eventVerticalWalk(key.slice(0, -14), z);
    if (event) return event;
  }
  if (/^(crew-(nira|taan|plerng|dam|kan|boon|guard)|zone-boss|char-musashi-asia|char-home67)-walk-vertical$/.test(key)) {
    const actor = key.slice(0, -14);
    const name = actor.replace(/^crew-/, '');
    return `img/crew-walk-vertical/${z}/${name}.webp`;
  }
  if (key.endsWith('-walk')) {
    const storyWalk = storyWalkSheet(key.slice(0, -5), z);
    if (storyWalk) return storyWalk.src;
  }
  const meal = key.match(/^(crew-(?:taan|plerng|kan|boon|dam|guard))-(receive|eat)$/);
  if (meal && Object.hasOwn(MEAL_ART_FOLDERS,z))
    return `img/${MEAL_ART_FOLDERS[z]}${meal[1]}${z==='th'?'':'-'+z}-${meal[2]}-v1.webp`;
  // T7/2: Zone 3's Guard is Van Helsing - his own picture slot (placeholder until Codex draws it); walking / cutscene variants of the generic guard stay as they are
  if (z === 'cyberhell' && (key === 'crew-guard' || key === 'crew-guard-profile')) return `img/z4-events/guard-watson03${key.endsWith('-profile') ? '-profile' : ''}.webp`;   // T8b/2: Zone 4's Guard is WATSON-03
  if (z === 'west' && (key === 'crew-guard' || key === 'crew-guard-profile')) return `img/z3-events/guard-vanhelsing-west${key.endsWith('-profile') ? '-profile' : ''}.webp`;
  if (z === 'west' && (key === 'crew-boon' || key === 'crew-boon-profile')) return `img/West/crew-boon-west${key.endsWith('-profile') ? '-profile' : ''}-f.webp`;
  if (key === 'lian-standing') return 'img/summon/battle-liangang.webp';
  if (key === 'hero-boss-seated' && z === 'west') return 'img/West/hero-boss-west-seated-v2.webp';
  const themed = themeArt(key, z);
  if (themed) return themed;
  const enemy = enemyArt(key, z);
  if (enemy !== undefined) return enemy;
  const map = ZMAP[z];
  if (key.replace(POSE, '') === 'spirit-graduate') return key === 'spirit-graduate' ? 'img/West/spirit-graduate-west-v3.webp' : null;
  if (key === 'hero-yama-unconscious') return yamaDownImage(z);
  if (key === 'hero-yama-sleep') return `img/hero-yama-${z}-sleep-v1.webp`;
  if (key === 'hero-yama-tea-clean') return `img/hero-yama-${z}-tea-clean.webp`;
  if (key === 'hero-yama-wake-poses') return `img/yama-wake/hero-yama-${z}-wake-v1.webp`;
  if (key === 'hero-yama-walk-4dir') return heroWalkSheet(z).src;
  if (/^crew-(nira|taan|plerng|dam|kan|boon|guard)-walk$/.test(key))
    return crewWalkSheet(key.slice(0, -5), z)?.src || null;
  // Both saved legacy keys and semantic keys resolve before the manifest arrives.
  const soulKey = key.replace(POSE, '');
  if (Object.hasOwn(DEDICATED_SPIRIT_ART, soulKey))
    return key === soulKey ? DEDICATED_SPIRIT_ART[soulKey] : null;
  const spiritZone = Object.hasOwn(SPIRIT_ALIASES, z) ? z : 'th';
  const aliases = SPIRIT_ALIASES[spiritZone];
  const regional = aliases[`${soulKey}-${spiritZone}`] || (Object.hasOwn(aliases, soulKey) && aliases[soulKey]);
  if (regional) return key === soulKey ? 'img/' + regional : null;
  if (map) {
    const hit = map[zoneStem(key, z)];
    if (hit) return 'img/' + hit;
    const m = key.match(POSE);
    if (m && map[zoneStem(key.slice(0, -m[0].length), z)]) return null;
  }
  return `img/${key === 'crew-guard' && ext === 'png' ? 'crew-guard-v2' : key}.${/^(png|jpe?g)$/i.test(ext) ? 'webp' : ext}`;   // 12 พ.ย.: ไฟล์ png/jpeg ทั้งหมดแปลงเป็น webp แล้ว — 'png' ยังเป็นชื่อเรียกเดิมของผู้เรียก
}

function load(src) {
  const ready = startupImage(src);
  if (ready) {
    ready.__srcUrl = ready.__srcUrl || src;   // E3a: a picture preloaded through a blob URL still knows which file it is (tree-sway.js looks up the clump data by file name)
    const old = CACHE.get(src);
    if (old?.el === ready) return old;
    const rec = { el:ready, ok:true, failedAt:0 };
    CACHE.set(src, rec);
    return rec;
  }
  const old = CACHE.get(src);
  if (old && (!old.failedAt || Date.now() - old.failedAt < 10000)) return old;
  const el = new Image(); el.__srcUrl = src;
  const rec = { el, ok: false, failedAt:0 };
  el.onload = async () => {
    const prepared = prepareTownSamples(src,el);
    if (prepared) await prepared;
    if (!rec.failedAt) rec.ok = true;
  };
  el.onerror = () => { rec.ok = false; rec.failedAt = Date.now(); };
  el.src = revisedImageUrl(src);
  CACHE.set(src, rec);
  return rec;
}

/** ขอรูปจริง คืน null ถ้ายังไม่มีไฟล์ (แล้วผู้เรียกวาด placeholder เอง) */
export function img(key, sourceZone = null) {
  const src = artUrl(key, 'png', sourceZone);
  if (!src) return null;
  const r = load(src);
  return r.ok ? r.el : null;
}

/** FB2-13: is this picture still on its way ('loading'), here ('ready') or lost ('failed')? Lets a scene wait for a pose instead of drawing nothing. */
export function imgState(key, sourceZone = null) {
  const src = artUrl(key, 'png', sourceZone);
  if (!src) return 'failed';
  const r = load(src);
  return r.ok ? 'ready' : r.failedAt ? 'failed' : 'loading';
}

/** รูปของโซนนี้เท่านั้น — ไม่มีก็ null (ไม่ถอยไปโซน 1) ใช้กับฉากโซนที่มีชื่อไฟล์ของตัวเองอยู่แล้ว */
export function zoneImg(key) {
  const z = zoneOf(), hit = ZMAP[z] && ZMAP[z][zoneStem(key, z)];
  if (!hit) return null;
  const r = load('img/' + hit);
  return r.ok ? r.el : null;
}

export const hash = (x, y) => {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
};

// ---------- พื้นสำรอง (ใช้ตอนยังไม่มี img/scene.webp) ----------
export const PAT = 256;
const PATS = new LossMap();

function patternFor(ctx, type) {
  if (PATS.has(type)) return PATS.get(type);
  const im = img('tile-' + type);
  if (!im) return null;
  const off = document.createElement('canvas');
  off.width = off.height = PAT;
  const oc = off.getContext('2d');
  oc.imageSmoothingEnabled = false;
  oc.drawImage(im, 0, 0, PAT, PAT);
  const pat = ctx.createPattern(off, 'repeat');
  PATS.set(type, pat);
  return pat;
}

/** ฉากยังไม่มา — ปูพื้นหินแล้ววางแท่นสถานีให้พอเล่นได้ */
export function drawFallbackGround(ctx, w, h, stations, g) {
  const rock = patternFor(ctx, 'rock');
  ctx.fillStyle = rock || '#1c0f16';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(18,7,13,.30)';
  ctx.fillRect(0, 0, w, h);
  for (const def of stations) {
    if (!g.stations.some(s => s.def.k === def.k)) continue;
    const [x1, y1, x2, y2] = def.hit;
    ctx.fillStyle = 'rgba(46,28,36,.92)';
    rr(ctx, x1, y1, x2 - x1, y2 - y1, 14); ctx.fill();
    ctx.strokeStyle = '#7d3a3f'; ctx.lineWidth = 4; ctx.stroke();
  }
}

/** กรอบวาดสถานี: bw คือความกว้างอ้างอิงของผืนเดิม 512px
 *  รักษาขนาดเนื้อภาพและสัดส่วนเดิม ยึดกึ่งกลางเนื้อภาพกับขอบล่างที่ (bx,by)
 *  ภาพโซนอื่นกว้างไม่เกินโซน 1 และสูงไม่เกิน 1.5 เท่า เพื่อไม่ทับทางเดิน */
const TALLER = 1.5;
/** physical = the footprint used for walk blocking / depth (footOf, bodyBoxOf, blockRectsOf): it ignores the purely visual canteen offset CANTEEN_ART_DY. */
export function stationBox(def, physical = false) {
  if (def.bx == null) return null;
  const key = 'st-' + def.k, im = img(key);
  if (!im) return null;
  if(def.k==='canteen'){
    const zone=zoneOf(),w=def.bw*(CANTEEN_ART_SCALE_BY_ZONE[zone]??CANTEEN_ART_SCALE),h=w*im.naturalHeight/im.naturalWidth;
    return {im,x:def.bx-w/2,y:def.by-h*(CANTEEN_ART_FOOT_Y[zone]??1)+(physical?0:CANTEEN_ART_DY[zone]??0),w,h,flip:CANTEEN_ART_FLIP[zone]??['th','asia','cyberhell'].includes(zone)};
  }
  if (artUrl(key).includes('/map-v5/')) return reviewStationBox(def, im, zoneOf());
  if (def.k === 'frontier')
    return { im, x: def.bx - def.bw / 2, y: def.by - def.bw, w: def.bw, h: def.bw };
  const src = artUrl(key);
  const sourceKey = src.split('/').pop().replace(/\.(png|webp)$/, '');
  const B = BOXES[sourceKey] || [0, 0, 1, 1];
  const sourceW = (B[2] - B[0]) * im.naturalWidth;
  const sourceH = (B[3] - B[1]) * im.naturalHeight;
  if (!sourceW || !sourceH) return null;
  let scale = def.bw / 512;
  if (sourceKey !== key) {
    const A = BOXES[key], base = STATION_SIZES[key];
    if (A && base) {
      const baseW = (A[2] - A[0]) * base[0] * def.bw / 512;
      const baseH = (A[3] - A[1]) * base[1] * def.bw / 512;
      // The detailed exterior set must fit the original plots, including narrow right-bank paths.
      const heightLimit = src.includes('/theme-v4/') ? 1 : TALLER;
      scale = Math.min(baseW / sourceW, baseH * heightLimit / sourceH);
    }
  }
  // def.flip = วาดกลับด้านแนวนอน (28A: ศาลาน้ำชาโซนบูรพา) — ไม่แตะไฟล์ภาพ แค่กลับตอนวาด/ตอนวัดพิกเซล
  const cxFrac = def.flip ? 1 - (B[0] + B[2]) / 2 : (B[0] + B[2]) / 2;
  return { im, w: im.naturalWidth * scale, h: im.naturalHeight * scale, flip: !!def.flip,
           x: def.bx - cxFrac * im.naturalWidth * scale,
           y: def.by - B[3] * im.naturalHeight * scale };
}

/** กรอบ "ฐานอาคาร" ที่เดินทับไม่ได้ — วัดจากพิกเซลจริงของสไปรท์ ไม่ใช่กรอกมือ
 *  (เจ้าของทำผังสีแดงมาให้ 8 ก.ย. 2569 ว่าเดินทับอาคารได้ทุกหลัง ต้องปิด)
 *  อ่านแถบล่างของเนื้อภาพแล้วคืนกรอบในพิกัดฉาก — วาดรูปใหม่แล้วกรอบขยับตามเอง
 *  คืน null ถ้ารูปยังโหลดไม่เสร็จ (ผู้เรียกลองใหม่รอบหน้าได้) */
const footCache = new Map();
export function footOf(def) {
  if (def.bx == null) return null;
  const box = stationBox(def, true);
  if (!box || !box.im.naturalWidth) return null;
  // คนละโซนคนละรูป และกรอบอาจเปลี่ยนตอน manifest มาถึงทีหลัง — จำแยกตามทั้งสองอย่าง
  const im = box.im, ck = `${def.k}|${im.src}|${box.x | 0},${box.y | 0},${box.w | 0}|${box.flip ? 'f' : ''}`;
  if (footCache.has(ck)) return footCache.get(ck);
  const N = 72;                                   // ย่อลงก่อนอ่านพิกเซล พอสำหรับวัดฐาน
  const c = document.createElement('canvas');
  c.width = N; c.height = N;
  const cx = c.getContext('2d', { willReadFrequently: true });
  cx.drawImage(townSample(im, N), 0, 0, N, N);
  let d;
  try { d = cx.getImageData(0, 0, N, N).data; } catch { footCache.set(ck, null); return null; }
  const solid = (x, y) => d[(y * N + (box.flip ? N - 1 - x : x)) * 4 + 3] > 40;
  let bot = -1;
  for (let y = N - 1; y >= 0 && bot < 0; y--)
    for (let x = 0; x < N; x++) if (solid(x, y)) { bot = y; break; }
  if (bot < 0) { footCache.set(ck, null); return null; }
  const band = Math.max(2, Math.round(N * 0.16));  // แถบล่างของตัวอาคาร = ส่วนที่ติดพื้น
  let x1 = N, x2 = -1;
  for (let y = Math.max(0, bot - band); y <= bot; y++)
    for (let x = 0; x < N; x++) if (solid(x, y)) { if (x < x1) x1 = x; if (x > x2) x2 = x; }
  if (x2 < x1) { footCache.set(ck, null); return null; }
  const sx = v => box.x + v / N * box.w;
  const sy = v => box.y + v / N * box.h;
  // เผื่อขอบเข้ามานิดหนึ่งทั้งสองข้าง จะได้เดินเฉียดขอบอาคารได้ ไม่ใช่ชนอากาศ
  const pad = (sx(x2) - sx(x1)) * 0.06;
  const r = [sx(x1) + pad, sy(bot - band), sx(x2) - pad, sy(bot)];
  footCache.set(ck, r);
  return r;
}

/** กรอบเนื้อภาพทั้งหลังในพิกัดฉาก [x1,y1,x2,y2] — วัดจากพิกเซลจริงเหมือน footOf
 *  footOf = แถบล่างที่ติดพื้น · bodyBoxOf = ทั้งก้อนรวมหลังคา
 *  ใช้ตอบคำถามว่า "ยืนตรงนี้แล้วอาคารบังไหม" */
const bodyCache = new Map();
export function bodyBoxOf(def) {
  if (def.bx == null) return null;
  const box = stationBox(def, true);
  if (!box || !box.im.naturalWidth) return null;
  const im = box.im, ck = `${def.k}|${im.src}|${box.x | 0},${box.y | 0},${box.w | 0}|${box.flip ? 'f' : ''}`;
  if (bodyCache.has(ck)) return bodyCache.get(ck);
  const N = 72;
  const c = document.createElement('canvas');
  c.width = N; c.height = N;
  const cx = c.getContext('2d', { willReadFrequently: true });
  cx.drawImage(townSample(im, N), 0, 0, N, N);
  let d;
  try { d = cx.getImageData(0, 0, N, N).data; } catch { bodyCache.set(ck, null); return null; }
  let x1 = N, y1 = N, x2 = -1, y2 = -1;
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++)
      if (d[(y * N + (box.flip ? N - 1 - x : x)) * 4 + 3] > 40) {
        if (x < x1) x1 = x;
        if (x > x2) x2 = x;
        if (y < y1) y1 = y;
        y2 = y;
      }
  const r = x2 < x1 ? null
    : [box.x + x1 / N * box.w, box.y + y1 / N * box.h,
       box.x + (x2 + 1) / N * box.w, box.y + (y2 + 1) / N * box.h];
  bodyCache.set(ck, r);
  return r;
}

/** H2 (10 ต.ค. 2569) — คุณเป้: "ให้เดินหน้า–หลังอาคาร และชนเฉพาะฐาน จะทำให้เดินทับอาคารได้ ... ช่วยปรับให้ไม่เดินทับอาคาร"
 *  ตัวอาคารทั้งหลังต้องเหยียบไม่ได้ ไม่ใช่แค่แถบฐานบาง ๆ (ตอนนั้นยมบาทเดินขึ้นไปหายหลังหลังคา/ทะลุผนังได้)
 *  กรอบเดียว (bodyBox) หยาบเกิน — หลังคาแหลม/ยอดสูงจะกินพื้นว่างข้าง ๆ ไปด้วย
 *  จึงตัดเป็นแถบแนวนอนตามเงาจริงของภาพ (alpha) ทีละ BLOCK_ROWS แถว แต่ละแถบกว้างเท่าช่วงเนื้อภาพของแถบนั้น
 *  วัดจากพิกเซลสไปรท์จริงเหมือน footOf — วาดรูปใหม่แล้วกรอบขยับตามเอง ไม่ต้องกรอกมือ
 *  คืน null ถ้ารูปยังไม่โหลด (ผู้เรียกลองใหม่รอบหน้า) · คืนลิสต์ของ [x1,y1,x2,y2] */
const BLOCK_ROWS = 3;
const blockCache = new Map();
export function blockRectsOf(def) {
  if (def.bx == null) return null;
  const box = stationBox(def, true);
  if (!box || !box.im.naturalWidth) return null;
  const im = box.im, ck = `${def.k}|${im.src}|${box.x | 0},${box.y | 0},${box.w | 0}|${box.flip ? 'f' : ''}`;
  if (blockCache.has(ck)) return blockCache.get(ck);
  const N = 72;
  const c = document.createElement('canvas');
  c.width = N; c.height = N;
  const cx = c.getContext('2d', { willReadFrequently: true });
  cx.drawImage(townSample(im, N), 0, 0, N, N);
  let d;
  try { d = cx.getImageData(0, 0, N, N).data; } catch { blockCache.set(ck, null); return null; }
  const solid = (x, y) => d[(y * N + (box.flip ? N - 1 - x : x)) * 4 + 3] > 40;
  const rows = [];                                 // ช่วงเนื้อภาพของแต่ละแถว [x1,x2] หรือ null
  let top = -1, bot = -1;
  for (let y = 0; y < N; y++) {
    let x1 = -1, x2 = -1;
    for (let x = 0; x < N; x++) if (solid(x, y)) { if (x1 < 0) x1 = x; x2 = x; }
    rows.push(x1 < 0 ? null : [x1, x2]);
    if (x1 >= 0) { if (top < 0) top = y; bot = y; }
  }
  if (top < 0) { blockCache.set(ck, null); return null; }
  const sx = v => box.x + v / N * box.w;
  const sy = v => box.y + v / N * box.h;
  const out = [];
  for (let y0 = top; y0 <= bot; y0 += BLOCK_ROWS) {
    const y1 = Math.min(bot, y0 + BLOCK_ROWS - 1);
    let a = N, b = -1;
    for (let y = y0; y <= y1; y++) if (rows[y]) { a = Math.min(a, rows[y][0]); b = Math.max(b, rows[y][1]); }
    if (b < a) continue;
    // เผื่อขอบเข้ามานิดหนึ่ง (6% ของความกว้างแถบ) จะได้เดินเฉียดชายคา/ขอบบันไดได้ ไม่ใช่ชนอากาศ
    const x1 = sx(a), x2 = sx(b + 1), pad = Math.min((x2 - x1) * 0.06, 6 * (def.blockScale ?? 1));
    if (x2 - x1 - pad * 2 < 4 * (def.blockScale ?? 1)) continue;
    out.push([x1 + pad, sy(y0), x2 - pad, sy(y1 + 1)]);
  }
  blockCache.set(ck, out);
  return out;
}

/** กรอบรวมของ blockRectsOf (ใช้ตรวจ "ภาพมาหรือยัง") — เดิมคืนแถบฐานอย่างเดียว */
export function blockOf(def) {
  const rs = blockRectsOf(def);
  if (!rs || !rs.length) return null;
  return [Math.min(...rs.map(r => r[0])), Math.min(...rs.map(r => r[1])),
          Math.max(...rs.map(r => r[2])), Math.max(...rs.map(r => r[3]))];
}

/** ความลึกของอาคารสำหรับเรียงชั้นวาด — **ขอบหลังของแถบฐานที่ติดพื้น** ไม่ใช่ def.by
 *  def.by คือ "ขอบหน้าสุด" ของสไปรท์ (ปลายบันได/ปลายลานหน้า) ซึ่งเป็นค่าที่ผิดสำหรับเรียงชั้น:
 *  สไปรท์อาคารเป็นภาพมุมเฉียง ฐานกินพื้นเป็น **แถบ** ไม่ใช่เส้นเดียว ใครที่ยืนบนแถบนั้น
 *  (= ยืนบนลานหน้าอาคาร ซึ่งคือจุดประจำของยมทูตหลายคน) จะมี y น้อยกว่า by เสมอ
 *  → ถูกวาดก่อนอาคาร → จมหายไปทั้งตัว (เจ้าของทักซ้ำ 12 ก.ย. 2569: บุญที่ศาลาน้ำชา · กานต์ที่หอทะเบียน)
 *  วัดจากพิกเซลจริง รูปเปลี่ยนแล้วขยับตามเอง — ไม่ใช่การกรอกพิกัดใหม่ด้วยมือ */
export function depthOf(def) {
  const r = footOf(def);
  return r ? r[1] : (def.by ?? def.y);
}

/** ยืนที่ (x,y) แล้วอาคารหลังนี้บังไหม — อยู่ในช่วงกว้างของเนื้อภาพ และลึกกว่าแถบฐาน */
export function hiddenAt(def, x, y) {
  const b = bodyBoxOf(def);
  if (!b) return false;
  return x > b[0] && x < b[2] && y >= b[1] - 8 && y < depthOf(def);
}

/** ยอดของอาคารในพิกัดฉาก — วัดจากพิกเซลจริงเหมือนกัน
 *  ใช้วางป้ายวงกลมเหนือหลังคา · สไปรท์ส่วนใหญ่มีที่ว่างเหนือเนื้อภาพเยอะ
 *  ถ้าใช้ (by - bw) ตรง ๆ ป้ายจะลอยไปอยู่กลางฟ้าเหนืออาคารหลายสิบพิกเซล */
const topCache = new Map();
export function topOf(def) {
  if (def.bx == null) return null;
  const box = stationBox(def);
  if (!box || !box.im.naturalWidth) return null;
  const im = box.im, ck = `${def.k}|${im.src}|${box.x | 0},${box.y | 0},${box.w | 0}|${box.flip ? 'f' : ''}`;
  if (topCache.has(ck)) return topCache.get(ck);
  const N = 72;
  const c = document.createElement('canvas');
  c.width = N; c.height = N;
  const cx = c.getContext('2d', { willReadFrequently: true });
  cx.drawImage(townSample(im, N), 0, 0, N, N);
  let d;
  try { d = cx.getImageData(0, 0, N, N).data; } catch { topCache.set(ck, null); return null; }
  let top = -1;
  for (let y = 0; y < N && top < 0; y++)
    for (let x = 0; x < N; x++) if (d[(y * N + x) * 4 + 3] > 40) { top = y; break; }
  const r = top < 0 ? null : box.y + top / N * box.h;
  topCache.set(ck, r);
  return r;
}

/** เงาทอดใต้อาคาร — ข้อ B คุณเป้เจอ 25 ก.ย. 2569: อาคาร/สถานีทุกหลังดูลอย ไม่มีอะไรยึดกับพื้น
 *  ใช้ footOf(def) (แถบฐานจริงที่วัดจากพิกเซล เหมือนที่ใช้กันเดินทับ) เป็นฐานวางวงรีเงา
 *  ไม่มีรูปให้วัด (ยังโหลดไม่เสร็จ/ยังไม่มีไฟล์) ก็ประมาณจาก bx/by/bw แทนไว้ก่อน ไม่ปล่อยว่าง
 *  ทิศเดียวกันทุกหลังทั้งแผนที่ (เยื้องขวา-ล่างนิดเดียว) จะได้ดูเหมือนแสงมาจากทิศเดียวกันหมด
 *  วาดเป็นวงรีโปร่งแสงนุ่ม ๆ ก่อนตัวอาคารเสมอ ไม่แตะป้าย/ปุ่ม HTML (คนละชั้นกับ canvas)
 *  footOf มี cache อยู่แล้วในตัว (ดูฟังก์ชันนั้น) เรียกทุกเฟรมได้โดยไม่กระทบเฟรมเรตมือถือ */
export function drawStationShadow(ctx, def) {
  if (def.bx == null) return;
  const r = footOf(def) || [def.bx - def.bw * 0.32, def.by - def.bw * 0.05,
                             def.bx + def.bw * 0.32, def.by + def.bw * 0.05];
  const cx = (r[0] + r[2]) / 2, cy = r[3];
  const rw = Math.max(10, (r[2] - r[0]) / 2 * 1.1), rh = Math.max(5, rw * 0.24);
  ctx.save();
  ctx.fillStyle = '#09050d';
  for (const [scale, alpha] of [[1,.08],[.85,.09],[.65,.12]]) {
    ctx.globalAlpha=alpha; ctx.beginPath();
    ctx.ellipse(cx+rw*.12,cy+rh*.35,rw*scale,rh*scale,0,0,Math.PI*2);ctx.fill();
  }
  ctx.restore();
}

/** อาคารสถานี — ไฟล์ img/st-<k>.png วางกึ่งกลาง-ฐานที่ (bx,by) กว้าง bw
 *  ไม่มีไฟล์ก็ไม่วาดอะไร (ฉากรุ่นเก่ามีอาคารวาดติดมาอยู่แล้ว) */
export function drawBuilding(ctx, def, t, uiScale = 1, cacheRaster = false) {
  if (def.bx == null) return;
  const b = stationBox(def);
  if (b) {
    if (cacheRaster && drawBuildingRaster(ctx,b)) return;
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    if (b.flip) {                                 // กลับด้านแนวนอนรอบกึ่งกลางกรอบวาด
      ctx.save(); ctx.translate(b.x + b.w, b.y); ctx.scale(-1, 1);
      ctx.drawImage(b.im, 0, 0, b.w, b.h); ctx.restore();
    } else ctx.drawImage(b.im, b.x, b.y, b.w, b.h);
    ctx.restore();
    return;
  }

  // ยังไม่มีไฟล์ img/st-<k>.png — วาดกล่องหินแทนไว้ก่อน
  // 7 ก.ย. 2569: ดงต้นงิ้วชื่อไฟล์ผิดกติกาแล้ว "สร้างเสร็จแต่จอว่างเปล่า" อยู่หลายวัน
  // โดยไม่มีอะไรบอกเลย — ต่อจากนี้อย่างน้อยต้องเห็นว่ามันมีอยู่ตรงนั้น
  const w = def.bw * 0.72, h = def.bw * 0.52;
  const x = def.bx - w / 2, y = def.by - h;
  ctx.save();
  ctx.fillStyle = 'rgba(42,24,32,.94)';
  rr(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(212,163,85,.85)'; ctx.lineWidth = 2;
  ctx.setLineDash([7, 5]); ctx.stroke(); ctx.setLineDash([]);
  ctx.textAlign = 'center';
  ctx.font = `${Math.round(h * 0.34)}px system-ui, sans-serif`;
  ctx.fillStyle = '#ffd9b0';
  ctx.fillText(def.glyph, def.bx, y + h * 0.46);
  ctx.font = `600 ${12 * uiScale}px "IBM Plex Sans Thai", system-ui, sans-serif`;
  ctx.fillStyle = '#d4a355';
  ctx.fillText(tx(def.name), def.bx, y + h * 0.78);
  ctx.restore();
}

const buildingRasters=new LossMap();
registerGpuCache('building-rasters',keep=>{
  for(const zone of buildingRasters.keys())if(zone!==keep)buildingRasters.delete(zone);
  return 0;
});

/** Reuse a static building at the current device size while the town camera pans. */
function drawBuildingRaster(ctx,{im,x,y,w,h,flip}){
  const m=ctx.getTransform?.(),cv=ctx.canvas;
  if(!m||m.b||m.c||!(m.a>0&&m.d>0&&cv?.width&&cv?.height)||typeof document==='undefined')return false;
  const left=x*m.a+m.e,top=y*m.d+m.f;
  const width=Math.round(w*m.a),height=Math.round(h*m.d);
  if(left+width<=0||top+height<=0||left>=cv.width||top>=cv.height)return true;
  if(width<1||height<1||width*height>1_000_000)return false;
  const key=`${width}:${height}:${!!flip}`;
  const zone=zoneOf();
  if(!buildingRasters.has(zone))buildingRasters.set(zone,new WeakMap());
  const zoneRasters=buildingRasters.get(zone);
  let raster=zoneRasters.get(im);
  if(raster?.key!==key){
    // Wait for a repeated size so an animated zoom does not continually bake canvases.
    zoneRasters.set(im,{key,canvas:null});
    return false;
  }
  if(!raster.canvas){
    const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
    const c=canvas.getContext('2d');
    c.imageSmoothingQuality='high';
    if(flip)c.setTransform(-1,0,0,1,width,0);
    c.drawImage(im,0,0,width,height);
    raster.canvas=canvas;
  }
  ctx.save();
  ctx.setTransform(1,0,0,1,0,0);
  ctx.drawImage(raster.canvas,Math.round(left),Math.round(top));
  ctx.restore();
  return true;
}

// ---------- ตัวละคร ----------
/** วางตัวละครแบบ standee: เท้าอยู่ที่ (x,y) สูง h ในพิกัดฉาก
 *  ยังไม่มีรูปก็วาดเงา + สัญลักษณ์แทน เกมเล่นได้เหมือนกัน */
/** 30D ข้อ 6 — ภาพยืนของทัณฑ์/ซิสอ็อปโซน 4 วาดตัวสูงแค่ ~87% ของกรอบ (ยมทูตคนอื่นเต็มกรอบ ~100%)
 *  เลยตัวเล็กกว่าเพื่อนบนแผนที่ → ขยายตอนวาดให้ความสูงตัวจริงเท่าคนอื่น (ไม่แตะไฟล์ภาพ)
 *  ค่า = 1 / (ความสูงตัวจริง ÷ ความสูงกรอบ) วัดจาก alpha ของ img/CyberHell/crew-taan-cyberhell.webp (0.871) */
export const STANDEE_FIT = { 'cyberhell:crew-taan': 1.148 };
export const standeeFit = (key, zone) => STANDEE_FIT[`${zone}:${key.replace(POSE, '').replace(/-(receive|eat)$/, '')}`] || 1;

export function drawStandee(ctx, key, x, y, h, t, glyph = '❓', face = 1, walking = false, sourceZone = null, shadow = true) {
  h *= standeeFit(key, sourceZone || zoneOf());
  const storyWalk = walking && storyWalkSheet(key, sourceZone || zoneOf());
  if (storyWalk && !globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) {
    const sheet = img(`${key}-walk`, sourceZone);
    if (sheet?.naturalWidth && sheet.naturalHeight) {
      const frame = Math.floor(Math.max(0, t) / 125) % storyWalk.frames.length;
      drawWalkFrame(ctx, sheet, storyWalk, frame, x, y, h, face, shadow);
      return;
    }
  }
  if (/^crew-nira(-work|-build-work)?$/.test(key)) face = -face;   // E8: the canvas standing pictures of Nira (stand, work, build-work, every zone) face LEFT natively; Nira's standing pictures are drawn facing left, every other crew picture faces right - flip so that face > 0 looks right for her too (the walk already does)
  const gait = Math.floor(t / 105) % 2;
  const bob = walking ? (gait ? -h * 0.065 : 0) : Math.sin(t / 700 + x) * (h * 0.012);
  if (shadow) drawContactShadow(ctx, x, y, h);   // FB3-MP5: a seated Yama / a hop in the air carry no floor shadow of their own
  const im = img(key, sourceZone);
  if (im) {
    if (key === 'hero-yama') {
      const fit=yamaFit(sourceZone || heroStyleOf() || zoneOf()).standing,scale=h/fit.height;
      ctx.save();ctx.translate(x,y+bob);
      if(walking){ctx.rotate((gait?1:-1)*face*.035);ctx.scale(face*(gait ? .965 : 1.045),gait?1.045:.965);}else ctx.scale(face,1);
      ctx.drawImage(im,-fit.footX*scale,-fit.footY*scale,im.naturalWidth*scale,im.naturalHeight*scale);ctx.restore();return;
    }
    if (walking) {
      // จังหวะสองเฟรมแบบ Office Agent: เด้ง สลับยืด/หด และเอียงตามก้าว
      const sx = gait ? 0.965 : 1.045, sy = gait ? 1.045 : 0.965;
      ctx.save(); ctx.translate(x, y + bob); ctx.rotate((gait ? 1 : -1) * face * 0.035);
      ctx.scale(face * sx, sy); ctx.drawImage(im, -h / 2, -h, h, h); ctx.restore();
    } else if (face < 0) {                 // เดินไปทางซ้าย — พลิกกระจก
      ctx.save(); ctx.translate(x, 0); ctx.scale(-1, 1);
      ctx.drawImage(im, -h / 2, y - h + bob, h, h); ctx.restore();
    } else ctx.drawImage(im, x - h / 2, y - h + bob, h, h);
    return;
  }
  ctx.font = `${Math.round(h * 0.62)}px "Apple Color Emoji","Segoe UI Emoji",sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.fillText(glyph, x, y - h * 0.1 + bob);
}

/** Eight drawn walk poses or animated book idle; retain legacy art while a sheet loads. */
export function drawHeroWalk(ctx, x, y, h, distance, face = 1, direction = face < 0 ? 'left' : 'right', moving = distance > 0, now = undefined, shadow = true) {
  if (drawYamaBook(ctx, heroStyleOf() || zoneOf(), x, y, h, distance, direction, moving, now, shadow)) {
    return true;
  }
  const sheet = heroWalkSheet(heroStyleOf() || zoneOf());
  const four = img('hero-yama-walk-4dir');
  if (four?.naturalWidth && four?.naturalHeight) {
    const phase = Math.floor(Math.max(0, distance) / HERO_WALK_STRIDE) % 4;
    const box = (sheet.directions[direction] || sheet.directions.down)[phase];
    const height = h * sheet.heightScale, scale = height / sheet.frameSize.h;
    const width = sheet.frameSize.w * scale;
    if (shadow) drawContactShadow(ctx, x, y, h);
    // Every direction is drawn explicitly, including the book and asymmetric clothing.
    ctx.drawImage(four, box.x, box.y, box.w, box.h,
      x - width / 2 + box.ox * scale, y - h * sheet.footOffset - height + box.oy * scale,
      box.w * scale, box.h * scale);
    return true;
  }
  const im = img('hero-yama-walk');
  if (!im || !im.naturalWidth || !im.naturalHeight) return false;
  const frameW = im.naturalWidth / 4;
  const frame = Math.floor(distance / HERO_WALK_STRIDE) % 4;
  const fit=yamaFit(heroStyleOf() || zoneOf()).legacyWalk,scale=h/fit.height,drawH=im.naturalHeight*scale;
  const drawW = frameW*scale;
  if (shadow) drawContactShadow(ctx, x, y, h);
  ctx.save();
  ctx.translate(x, y);
  // สไปรท์เดินทั้ง 4 ชุดวาดหันซ้าย (ต่างจากท่ายืนที่หันขวา) จึงกลับเครื่องหมาย: face>0 = ไปขวา ต้องพลิก
  ctx.scale(-face, 1);
  ctx.drawImage(im, frame * frameW, 0, frameW, im.naturalHeight,
                -fit.footX*scale, -fit.footY*scale, drawW, drawH);
  ctx.restore();
  return true;
}

/** Draw the front or rear row from the distance-driven walk strip. */
export function drawVerticalWalk(ctx, key, x, y, h, distance, direction, zone = zoneOf()) {
  if (direction !== 'up' && direction !== 'down') return false;
  const story = storyWalkSheet(key, zone);
  if (!story && !crewWalkSheet(key, zone) && !eventVerticalWalk(key, zone)) return false;
  const vertical = img(`${key}-walk-vertical`, zone);
  return drawVerticalWalkFrame(ctx, vertical, x, y, h, distance, direction, story);
}

// Keep the current road's walk strips decoded, including the directions
// that are first seen when a patrol turns. Original images supply geometry.
const roadStrips = new Set();
export function releaseRoadWalks() {
  for (const path of roadStrips) releaseRig(path);
  roadStrips.clear();
  releaseRig('road-nira');
}
export function warmRoadWalks(keys) {
  if (typeof createImageBitmap !== 'function') return;
  const zone = zoneOf(), paths = new Set();
  for (const key of ['crew-nira',...keys]) {
    if (enemyWalkReady(key)) paths.add(artUrl(key+'-walk'));
    if (key === 'crew-nira' || enemyVerticalReady(key)) paths.add(artUrl(key+'-walk-vertical'));
  }
  for (const path of roadStrips) if (!paths.has(path)) {
    releaseRig(path);
    roadStrips.delete(path);
  }
  const style = heroStyleOf() || zone;
  const work = [warmForge(style,'idle'),warmForge(style,'walk'),
    warmRig('book',yamaPoseSrc(style,'book')),warmRig('road-nira',NIRA_RIG_WALK[zone]?.src)];
  for (const path of paths) if (path) {
    load(path);
    roadStrips.add(path);
    work.push(warmRig(path,path));
  }
  return Promise.all(work);
}
function walkPicture(image) {
  const path=image.__srcUrl;
  return (roadStrips.has(path) && decodedRig(path,path)) || image;
}

export function drawEnemyVerticalWalk(ctx, key, x, y, h, distance, direction) {
  if ((direction !== 'down' && direction !== 'up') || !enemyVerticalReady(key)) return false;
  return drawVerticalWalkFrame(ctx, img(`${key}-walk-vertical`), x, y, h, distance, direction);
}

// EV11a: both Thai rows lead with the same boot in all four cells. Reverse
// only the shins on the second step, keeping the sword and ledger in place.
// The first cell has the clearest full extension, the other two are passing poses.
function drawYomathatStep(ctx, image, phase, up, x, y, height) {
  const row = up ? 200 : 0, col = phase * 224;
  const axis = up ? 114 : 111, left = axis - 28, right = axis + 28;
  const knee = 160;
  ctx.save();
  ctx.translate(x, y);
  // Measured opaque baseline of the selected boots in the 224 x 200 cell.
  const foot = phase % 2 === 0 ? 196 : up ? 195 : phase === 1 ? 193 : 194;
  ctx.scale(height / 189, height / 189);
  ctx.translate(-112, -foot);
  ctx.drawImage(image, col, row, 224, knee, 0, 0, 224, knee);
  // The tip of the scabbard extends below the knees.
  const edge = up ? 0 : right, width = up ? left : 224 - right;
  ctx.drawImage(image, col + edge, row + knee, width, 40, edge, knee, width, 40);
  if (phase >= 2) { ctx.translate(2 * axis, 0); ctx.scale(-1, 1); }
  const stride = phase % 2 ? col : 0;
  ctx.drawImage(image, stride + left, row + knee, 56, 40, left, knee, 56, 40);
  ctx.restore();
}

function drawVerticalWalkFrame(ctx, vertical, x, y, h, distance, direction, story) {
  if (!vertical?.naturalWidth || !vertical.naturalHeight) return false;
  const cellW = vertical.naturalWidth / 4, cellH = vertical.naturalHeight / 2;
  const phase = Math.floor(Math.max(0, distance) / HERO_WALK_STRIDE) % 4;
  const drawH = h * (story?.heightScale ?? 1);
  const footY = y - h * (story?.footOffset ?? 0);
  const width = drawH * cellW / cellH;
  drawContactShadow(ctx, x, y, h);
  if (story === storyWalkSheet('zone-boss', 'th') && cellW === 224 && cellH === 200) {
    drawYomathatStep(ctx, vertical, phase, direction === 'up', x, footY, drawH);
    return true;
  }
  ctx.drawImage(walkPicture(vertical), phase * cellW, direction === 'up' ? cellH : 0, cellW, cellH,
    x - width / 2, footY - drawH, width, drawH);
  return true;
}

/** Native RGBA walk frames preserve scale and anchors; phase follows actual travel. */
export function drawCrewWalk(ctx, key, x, y, h, distance, face = 1, direction) {
  if (drawVerticalWalk(ctx, key, x, y, h, distance, direction)) return true;
  if (key === 'crew-nira' && niraRigRegion(zoneOf()) && drawNiraRigWalk(ctx, x, y, h, distance, face, zoneOf())) return true;   // E7-9 / E8: the 8-frame rig walk of every region (th, asia, west, cyberhell)
  const im = img(`${key}-walk`);
  if (!im || !im.naturalWidth || !im.naturalHeight) return false;
  const sheet = crewWalkSheet(key, zoneOf());
  const frame = Math.floor(Math.max(0, distance) / HERO_WALK_STRIDE) % 4;
  drawWalkFrame(ctx, im, sheet, frame, x, y, h, face);
  return true;
}

// The walk strips face right. Many of the corresponding standees face left.
export function mobStandFace(key, face, zone = zoneOf()) {
  return enemyWalkReady(key) && !foeNeedsMirror(artUrl(key, 'png', zone)) ? -face : face;
}

// Only registered enemies may request a walk strip. Event standees can also
// be crew (the controlled border patrols) or story actors.
export function drawActorWalk(ctx, key, x, y, h, distance, face, direction, zone = zoneOf()) {
  const story = storyWalkSheet(key, zone);
  if ((direction === 'down' || direction === 'up') && eventVerticalWalk(key, zone))
    return drawVerticalWalk(ctx, key, x, y, h, distance, direction, zone);
  if (story) {
    if (drawVerticalWalk(ctx, key, x, y, h, distance, direction, zone)) return true;
    const sheet = img(key + '-walk', zone);
    if (!sheet?.naturalWidth || !sheet.naturalHeight) return false;
    const phase = Math.floor(distance / HERO_WALK_STRIDE) % story.frames.length;
    drawWalkFrame(ctx, sheet, story, phase, x, y, h, face);
    return true;
  }
  if (enemyWalkReady(key)) {
    return drawEnemyVerticalWalk(ctx, key, x, y, h, distance, direction)
      || drawCrewWalk(ctx, key, x, y, h, distance, face);
  }
  if (!crewWalkSheet(key, zone)) return false;
  return drawCrewWalk(ctx, key, x, y, h, distance, face, direction);
}

function drawWalkFrame(ctx, im, sheet, frame, x, y, h, face, shadow = true) {
  const frameW = im.naturalWidth / 4;
  const box = sheet?.frames?.[frame] || { x:frame * frameW, y:0, w:frameW, h:im.naturalHeight };
  const drawH = h * (sheet?.heightScale ?? 1);
  const footY = y - h * (sheet?.footOffset ?? 0);
  const size = sheet?.frameSize || box;
  const pixelScale = drawH / size.h;
  const drawW = pixelScale * size.w;
  if (shadow) drawContactShadow(ctx, x, y, h);
  ctx.save(); ctx.translate(x, footY);
  const direction = face < 0 ? -1 : 1;
  ctx.scale(sheet?.rightFacing === false ? -direction : direction, 1);
  ctx.drawImage(walkPicture(im), box.x, box.y, box.w, box.h, -drawW / 2 + (box.ox || 0) * pixelScale,
    -drawH + (box.oy || 0) * pixelScale, box.w * pixelScale, box.h * pixelScale);
  ctx.restore();
}

/** วิญญาณ — ใช้สไปรท์ spirit1..3 ถ้ามี ไม่มีก็วาดดวงเรืองแสงเอง
 *  h = ความสูงบนฉาก · เท้า(ปลายหาง)อยู่ที่ y */
/** จำนวนแบบวิญญาณที่มีไฟล์อยู่ — เพิ่มไฟล์ img/spiritN.png แล้วบวกเลขนี้ */
export const SPIRIT_KINDS = 10;

/** sp → คีย์รูป · เลข = วิญญาณสุ่ม (spirit1..SPIRIT_KINDS) · ข้อความ = สำนวนที่มีชื่อ (img/soul-<k>.png)
 *  ทุกที่ที่แปลง sp เป็นรูปต้องผ่านตัวนี้ — เดิมป้ายบนแผนที่กับแผงข้อมูลต่อ 'spirit' + sp เอง
 *  สำนวนที่มีชื่อเลยได้ "spiritsoul-monk" รูปไม่ขึ้นสักเรื่อง (10 ก.ย. 2569) */
export const soulKey = (sp = 7) =>
  typeof sp === 'string' ? sp : 'spirit' + ((sp - 1) % SPIRIT_KINDS + 1);

const soulTintCache=new LossWeakMap();
function tintedSoul(im,tint){
 if(tint==='#bfe9ff'||tint==='#d9eaff'||tint==='#ffd9c0')return im;
 let variants=soulTintCache.get(im);if(!variants){variants=new Map();soulTintCache.set(im,variants);}
 if(variants.has(tint))return variants.get(tint);
 const c=document.createElement('canvas'),fit=Math.min(1,256/Math.max(im.width,im.height));c.width=Math.max(1,Math.round(im.width*fit));c.height=Math.max(1,Math.round(im.height*fit));const p=c.getContext('2d');p.drawImage(im,0,0,c.width,c.height);p.globalCompositeOperation='source-atop';p.globalAlpha=.62;p.fillStyle=tint;p.fillRect(0,0,c.width,c.height);if(variants.size>=6)variants.delete(variants.keys().next().value);variants.set(tint,c);return c;
}
export function drawSoul(ctx, x, y, h, t, tint = '#bfe9ff', sp = 7) {
  const bob = Math.sin(t / 520 + x) * (h * 0.05);
  // ยังไม่มีไฟล์ของสำนวนที่มีชื่อ ก็ถอยไปใช้ผีสามัญ ไม่ปล่อยให้เป็นช่องว่าง
  const sprite = img(soulKey(sp));
  const im = sprite || img('spirit7');
  ctx.fillStyle = 'rgba(0,0,0,.28)';
  ctx.beginPath(); ctx.ellipse(x, y, h * 0.20, h * 0.055, 0, 0, 7); ctx.fill();
  if (im) {
    ctx.save();
    ctx.globalAlpha *= 0.93;
    // The father's long portrait is 2:3. Keep the square fallback at its usual size.
    const w = sprite && sp === 'soul-satori-father-asia' ? h * im.width / im.height : h;
    ctx.drawImage(tintedSoul(im,tint), x - w / 2, y - h + bob, w, h);
    ctx.restore();
    if (tint !== '#bfe9ff') {          // รอนานแล้ว — ย้อมแดงเตือน
      ctx.save(); ctx.globalAlpha = 0.28; ctx.globalCompositeOperation = 'source-atop';
      ctx.restore();
    }
    return;
  }
  const r = h * 0.24;
  ctx.fillStyle = 'rgba(140,200,255,.14)';
  ctx.beginPath(); ctx.arc(x, y + bob - r, r * 2.0, 0, 7); ctx.fill();
  ctx.fillStyle = tint;
  ctx.beginPath();
  ctx.moveTo(x, y + bob);
  ctx.quadraticCurveTo(x - r, y + bob - r * 1.1, x - r * 0.72, y + bob - r * 1.75);
  ctx.arc(x, y + bob - r * 2.0, r * 0.78, Math.PI * 0.86, Math.PI * 0.14);
  ctx.quadraticCurveTo(x + r, y + bob - r * 1.1, x, y + bob);
  ctx.fill();
  ctx.fillStyle = 'rgba(20,10,26,.65)';
  ctx.beginPath(); ctx.arc(x - r * 0.30, y + bob - r * 2.05, r * 0.13, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(x + r * 0.30, y + bob - r * 2.05, r * 0.13, 0, 7); ctx.fill();
}

/** ไฟลุกรอบตัว — ใช้สไปรท์ลูกไฟซ้อนกันหลายใบ ไม่มีไฟล์ก็วาดเปลวด้วยโค้ดแทน */
export function drawFire(ctx, x, y, w, t, n = 3) {
  const im = img('fx-fireball');
  for (let i = 0; i < n; i++) {
    const ph = t / (300 + i * 70) + i * 2.1;
    const dx = (i - (n - 1) / 2) * w * 0.42 + Math.sin(ph) * w * 0.06;
    const h = w * (0.55 + 0.22 * (0.5 + 0.5 * Math.sin(ph * 1.7)));
    ctx.save();
    ctx.globalAlpha = 0.55 + 0.35 * (0.5 + 0.5 * Math.sin(ph * 2.3));
    if (im) ctx.drawImage(im, x + dx - h / 2, y - h, h, h);
    else {
      ctx.fillStyle = '#ff8a2a';
      ctx.beginPath();
      ctx.moveTo(x + dx, y - h);
      ctx.quadraticCurveTo(x + dx + h * 0.36, y - h * 0.35, x + dx, y);
      ctx.quadraticCurveTo(x + dx - h * 0.36, y - h * 0.35, x + dx, y - h);
      ctx.fill();
    }
    ctx.restore();
  }
}

/** เรือข้ามธารลาวา — วิญญาณที่มาไม่ทันคิวนั่งมากับลำนี้ */
/** E2 (owner 29 Nov, MP4) + E7-7 (owner 3 Dec): water that the hull parts.  `power` 0..1 = how fast the boat moves (0 = at rest: only a faint ring, nothing at all with power < 0);
 *  `face` +1 = head to the right.  Drawn in two passes: under the hull (rings, the V of the wake, foam behind the stern) and over it (spray at the bow).
 *  E7-7: the owner found the E2 wake "all lines".  It is now made of three soft sprites baked ONCE (a dot, a ring and the V) and stamped with drawImage - no stroke, no hard edge,
 *  ~16 stamps a frame; the colour is a pale water-tinted lavender-blue, not white.  The painted river and boat are untouched. */
const WAKE_RGB = '214,224,248', WAKE_FOAM_RGB = '238,244,255';
const wakeBake = new LossMap();
function wakeSprite(kind) {
  let cv = wakeBake.get(kind);
  if (cv !== undefined) return cv;
  cv = null;
  if (typeof document !== 'undefined') {
    const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const blob = (q, x, y, r, a, rgb) => {   // one soft round blob: centre alpha a, fading to nothing at r
      const g = q.createRadialGradient?.(x, y, 0, x, y, r); if (!g) return false;
      g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(.45, `rgba(${rgb},${a * .45})`); g.addColorStop(1, `rgba(${rgb},0)`);
      q.fillStyle = g; q.fillRect(x - r, y - r, r * 2, r * 2); return true;
    };
    let c = null, q = null;
    if (kind === 'dot') { c = mk(32, 32); q = c.getContext('2d'); if (!q || !blob(q, 16, 16, 16, .95, WAKE_FOAM_RGB)) c = null; }
    else if (kind === 'ring') {   // a soft ring: round gradient squashed into an ellipse by the draw size
      c = mk(128, 128); q = c.getContext('2d'); const g = q?.createRadialGradient?.(64, 64, 0, 64, 64, 64);
      if (g) { g.addColorStop(0, `rgba(${WAKE_RGB},0)`); g.addColorStop(.62, `rgba(${WAKE_RGB},0)`); g.addColorStop(.82, `rgba(${WAKE_RGB},.55)`); g.addColorStop(1, `rgba(${WAKE_RGB},0)`); q.fillStyle = g; q.fillRect(0, 0, 128, 128); } else c = null;
    } else if (kind === 'vee') {   // bow at the left middle, the two arms of the bow wave and the churned centre open towards the right and fade out
      c = mk(384, 192); q = c.getContext('2d'); let ok = !!q;
      for (let k = 0; ok && k <= 44; k++) {
        const u = k / 44, x = 12 + u * 330, fade = Math.pow(1 - u, 1.15), r = 11 + u * 20;
        for (const side of [-1, 1]) ok = blob(q, x, 96 + side * (4 + u * 46), r, .7 * fade, WAKE_RGB) && ok;
        ok = blob(q, x, 96, 10 + u * 18, .4 * fade, WAKE_FOAM_RGB) && ok;
      }
      if (!ok) c = null;
    }
    cv = c;
  }
  wakeBake.set(kind, cv);
  return cv;
}
function drawBoatWake(ctx, x, y, t, face, power, over) {
  const dot = wakeSprite('dot'); if (!dot) return;
  const p = Math.max(0, Math.min(1, power)), wy = y + 16;
  ctx.save();
  if (!over) {
    const ring = wakeSprite('ring'), vee = wakeSprite('vee');
    for (let k = 0; ring && k < 2; k++) {   // rings that spread from the hull; calmer and smaller when the boat has stopped
      const age = (t / 2600 + k / 2) % 1, rx = 60 + age * (18 + 26 * p), ry = 11 + age * (5 + 7 * p);
      ctx.globalAlpha = (.4 + .5 * p) * (1 - age); ctx.drawImage(ring, x - rx, wy - ry, rx * 2, ry * 2);
    }
    if (p > .04) {
      ctx.globalAlpha = .3 * p; ctx.drawImage(dot, x - 66, wy - 9, 132, 17);   // the water the hull pushes aside: a soft bright band along the waterline
      if (vee) { const sw = 120 + 190 * p, sh = sw * .5 * (.6 + .4 * p); ctx.save(); ctx.translate(x + face * 56, wy - 1); ctx.scale(-face, 1); ctx.globalAlpha = p; ctx.drawImage(vee, 0, -sh / 2, sw, sh); ctx.restore(); }
      for (let i = 0; i < 8; i++) {   // foam churned by the stern: soft dots carried back and fading
        const age = (t / 1000 + i / 8) % 1, px = x - face * (50 + age * (56 + 50 * p)), py = wy + Math.sin(i * 2.7 + age * 5) * (4 + 5 * p), w = 9 + age * 13;
        ctx.globalAlpha = .75 * p * (1 - age); ctx.drawImage(dot, px - w / 2, py - w * .26, w, w * .52);
      }
    }
  } else if (p > .04) {
    for (let k = 0; k < 3; k++) {   // spray lifting at the bow: soft specks that rise and fade
      const age = (t / 520 + k / 3) % 1, bx = x + face * (58 + age * 8), by = wy - 3 - age * 9 * p, w = 6 + age * 6;
      ctx.globalAlpha = .7 * p * (1 - age); ctx.drawImage(dot, bx - w / 2, by - w / 2, w, w);
    }
  }
  ctx.restore();
}

export function drawBoat(ctx, x, y, t, riders = 0, inbound = true, rowing = riders > 0, wake = -1) {
  const bob = Math.sin(t / 620) * 5;
  const W = 132;
  const im = img('prop-boat');
  const face = inbound ? 1 : -1;   // the picture is mirrored when `inbound`: the dragon head then looks to the right
  if (wake >= 0) drawBoatWake(ctx, x, y, t, face, wake, false);
  if (im) {                                  // รูปจริงหัวนาคอยู่ซ้าย = หันซ้าย · ขามาให้พลิกกระจก
    ctx.save();
    ctx.translate(x, y - W * 0.78 + bob);
    if (inbound) ctx.scale(-1, 1);
    ctx.drawImage(im, -W / 2, 0, W, W);
    ctx.restore();
    const rower = img('ferry-rower');
    if (rower) {
      const frameWidth = rower.naturalWidth / 3;
      const frame = rowing ? Math.floor(t / 230) % 3 : 2;
      const size = 64;
      ctx.save();
      ctx.translate(x + (inbound ? -38 : 38), y + 11 + bob);
      ctx.scale(inbound ? 1 : -1, 1);
      ctx.drawImage(rower, frame * frameWidth, 0, frameWidth, rower.naturalHeight,
        -size / 2, -size * .69, size, size);
      ctx.restore();
    }
  }
  else {
    ctx.fillStyle = 'rgba(0,0,0,.35)';
    ctx.beginPath(); ctx.ellipse(x, y + 14 + bob, 86, 15, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#3a2118';                       // ตัวเรือ
    ctx.beginPath();
    ctx.moveTo(x - 84, y - 16 + bob);
    ctx.quadraticCurveTo(x, y + 26 + bob, x + 84, y - 16 + bob);
    ctx.quadraticCurveTo(x, y + 4 + bob, x - 84, y - 16 + bob);
    ctx.fill();
    ctx.strokeStyle = '#6b3d2a'; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = '#2a1a20'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath();                                  // คนแจว + ถ่อ
    ctx.moveTo(x + 44, y - 22 + bob); ctx.lineTo(x + 78, y + 30 + bob); ctx.stroke();
    ctx.fillStyle = '#2f1b26';
    ctx.beginPath(); ctx.ellipse(x + 40, y - 44 + bob, 15, 26, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 40, y - 74 + bob, 13, 0, 7); ctx.fill();
  }
  for (let i = 0; i < riders; i++)
    drawSoul(ctx, x - 22 + i * 30, y - 14 + bob, 38, t + i * 500, '#bfe9ff', i + 1);
  if (wake >= 0) drawBoatWake(ctx, x, y, t, face, wake, true);
}

// ---------- บรรยากาศ ----------
export function drawEmbers(ctx, w, h, t) {
  for (let i = 0; i < 46; i++) {
    const sp = 0.4 + hash(i, 3) * 0.9;
    const x = (hash(i, 1) * w + Math.sin(t / 2200 + i) * 60) % w;
    const y = h - ((t * 0.05 * sp + hash(i, 2) * h) % (h + 120));
    const a = 0.18 + 0.34 * hash(i, 5) * (0.5 + 0.5 * Math.sin(t / 700 + i));
    ctx.fillStyle = `rgba(255,${150 + hash(i, 9) * 70 | 0},80,${a})`;
    ctx.fillRect(x, y, 6, 6);
  }
}

// PERF-1110: the vignette is the same smooth gradient every frame; it is baked once into a small canvas per (w,h) and stretched over the rect
// (a gradient shader pass over the rect cost ~1.5 ms/frame on an iGPU at DPR 2).  Skipped when the rect is off screen.
const vignetteBake = new LossMap();
function vignetteCanvas(w, h) {
  const key = w + 'x' + h; let cv = vignetteBake.get(key);
  if (cv === undefined) {
    cv = null;
    if (typeof document !== 'undefined') {
      const bw = Math.max(2, Math.round(w / 2)), bh = Math.max(2, Math.round(h / 2)); cv = document.createElement('canvas'); cv.width = bw; cv.height = bh;
      const q = cv.getContext('2d');
      const g = q?.createRadialGradient?.(bw / 2, bh / 2, bh * 0.34, bw / 2, bh / 2, bh * 1.05);
      if (g) {
        g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(8,3,6,.52)');
        q.fillStyle = g; q.fillRect(0, 0, bw, bh);
      } else cv = null;   // stub 2d context (tests): keep the direct gradient path
    }
    vignetteBake.set(key, cv);
  }
  return cv;
}
// FB-UI 7 (owner OK 10 Nov): in the town zones the world is 3840x2560 but the vignette used the old 1678x937 scene size, so it sat as a
// rectangle in the top-left corner of the world.  The town vignette is now a screen-space overlay pinned to the camera: same gradient formula
// (inner .34 / outer 1.05 of the height, max alpha .52) applied to the visible canvas, baked once at half size and rebuilt only when the canvas size changes.
let screenVignette = null;   // {key, cv}
registerGpuLossReset('art-vignette', () => { screenVignette = null; });
export function screenVignetteCanvas(cw, ch) {
  const key = cw + 'x' + ch;
  if (screenVignette && screenVignette.key === key) return screenVignette.cv;
  let cv = null;
  if (typeof document !== 'undefined') {
    const bw = Math.max(2, Math.round(cw / 2)), bh = Math.max(2, Math.round(ch / 2));
    cv = document.createElement('canvas'); cv.width = bw; cv.height = bh;
    const q = cv.getContext('2d');
    const g = q?.createRadialGradient?.(bw / 2, bh / 2, bh * 0.34, bw / 2, bh / 2, bh * 1.05);
    if (g) { g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(8,3,6,.52)'); q.fillStyle = g; q.fillRect(0, 0, bw, bh); }
    else cv = null;
  }
  screenVignette = { key, cv };
  return cv;
}
/** Draw with an identity transform: covers exactly the canvas (= the screen), whatever the camera. */
export function drawScreenVignette(ctx) {
  const cw = ctx.canvas?.width, ch = ctx.canvas?.height;
  if (!cw || !ch) return;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const bake = screenVignetteCanvas(cw, ch);
  if (bake) ctx.drawImage(bake, 0, 0, cw, ch);
  else {
    const g = ctx.createRadialGradient(cw / 2, ch / 2, ch * 0.34, cw / 2, ch / 2, ch * 1.05);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(8,3,6,.52)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
  }
  ctx.restore();
}
export function drawVignette(ctx, w, h) {
  const m = ctx.getTransform?.();
  if (m && !m.b && !m.c && m.a > 0 && m.d > 0 && ctx.canvas) {
    const x0 = -m.e / m.a, y0 = -m.f / m.d, x1 = x0 + ctx.canvas.width / m.a, y1 = y0 + ctx.canvas.height / m.d;
    if (x1 <= 0 || y1 <= 0 || x0 >= w || y0 >= h) return;   // rect is entirely off screen: nothing to paint
  }
  const bake = vignetteCanvas(w, h);
  if (bake) { ctx.drawImage(bake, 0, 0, w, h); return; }
  const g = ctx.createRadialGradient(w / 2, h / 2, h * 0.34, w / 2, h / 2, h * 1.05);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(8,3,6,.52)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
}

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
