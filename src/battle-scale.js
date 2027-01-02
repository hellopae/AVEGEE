// Measure visible sprite alpha so allied heights match across outfits and poses.
// Combat uses stable perspective slots: squad order then Yama, shared with profiles.
// The current actor steps forward for its turn; final parties use two diagonal files.
// No sprite pixels are altered. Legacy row/cutscene planners remain exported.

import { characterScale, fitAllySizes } from './character-scale.js';
import { mirrorBox, spriteKey } from './battle-facing.js';
import { planBattleFormation } from './battle-formation.js?v=20261015-k2';
import { planTurnStep } from './battle-turn-step.js?v=20261015-l2';
import { isPret } from './enemy-art.js';
import { GIANT_FRAMES, giantLayout, foeBeastLayout, foeUnits, orochiLayout, planFoeSize } from './battle-foe-size.js';
import { floorLine, stageBackground } from './battle-floor.js';
import {canScanOffThread, scanSprite} from './battle-scan.js';
import { imageBytes } from './asset-preload.js';

/** Legacy row planner reference; arena sizes use CHARACTER_SCALE by actor identity. */
export const CREW_SCALE_TARGET = characterScale('adult')/characterScale('yama');
const MIN_FIT = 0.8;           // แถวแคบเกินจริง ๆ ยอมย่อได้ไม่เกินนี้ของเป้า (ไม่ทับยมบาทน้อยกับขอบจอ)

const scans = new Map();
const boxes = new Map();       // src → { l, t, w, h } เศษส่วนของภาพ (0-1) · null = วัดไม่ได้

/** FB6 BA2: reading every pixel of a full-screen card (1672x941) blocked the fight for ~100-200 ms the first time it was shown. The box is a
 *  fraction of the picture, so a large picture is scanned on a smaller copy (long side SCAN_SIDE); sprite-sized pictures are read as they are. */
export const SCAN_SIDE = 384, SCAN_FULL_UP_TO = 640;
export function scanSize(nw, nh) {
  const long = Math.max(nw, nh);
  if (!(long > SCAN_FULL_UP_TO)) return { w:nw, h:nh };
  return { w:Math.max(1, Math.round(nw * SCAN_SIDE / long)), h:Math.max(1, Math.round(nh * SCAN_SIDE / long)) };
}

function measure(img) {
  if (!img) return Promise.resolve(null);   // the fight was drawn again (or closed) before the picture was asked for
  const src = img.srcset ? img.src : img.currentSrc || img.src;
  // A repaint creates a new <img> even on a cache hit. Its intrinsic dimensions
  // must be ready too, or the dash and atlas can both lock onto a zero-width box.
  if (img.naturalWidth && boxes.has(src)) return Promise.resolve(boxes.get(src));
  return new Promise(resolve => {
    const run = () => {
      if (boxes.has(src)) return resolve(boxes.get(src));
      const size = scanSize(img.naturalWidth, img.naturalHeight);
      if (canScanOffThread()) {
        if (!scans.has(src)) {
          const source = imageBytes(img.srcset ? {src} : img);
          const pending = source.then(bytes => bytes && scanSprite(bytes,size))
            .then(result => {
              if (!result) return scan(img,size);
              boxes.set(src,result.box);
              return result.box;
            }).finally(()=>scans.delete(src));
          scans.set(src,pending);
        }
        return scans.get(src).then(resolve,()=>resolve(null));
      }
      // a large picture: let the browser decode and shrink it away from the main thread, then read the small copy
      if (size.w < img.naturalWidth && typeof createImageBitmap === 'function') {
        // (from the file's bytes: shrinking the <img> itself stops the main thread for 30-65 ms, the bytes for ~3 ms)
        imageBytes(img).then(bytes => bytes ? createImageBitmap(bytes, { resizeWidth:size.w, resizeHeight:size.h }) : Promise.reject())
          .then(copy => { resolve(scan(copy, size)); copy.close?.(); }, () => resolve(scan(img, size)));
      } else resolve(scan(img, size));
    };
    const scan = (picture, size) => {
      if (boxes.has(src)) return boxes.get(src);
      let box = null;
      try {
        const c = document.createElement('canvas');
        c.width = size.w; c.height = size.h;
        const x = c.getContext('2d', { willReadFrequently: true });
        x.drawImage(picture, 0, 0, size.w, size.h);
        const d = x.getImageData(0, 0, c.width, c.height).data;
        let t = c.height, b = -1, l = c.width, r = -1;
        for (let yy = 0; yy < c.height; yy++) for (let xx = 0; xx < c.width; xx++) {
          if (d[(yy * c.width + xx) * 4 + 3] > 40) { if (yy < t) t = yy; if (yy > b) b = yy; if (xx < l) l = xx; if (xx > r) r = xx; }
        }
        if (b >= 0) box = { l:l / c.width, t:t / c.height, w:(r + 1 - l) / c.width, h:(b + 1 - t) / c.height };
      } catch { box = null; }                       // file:// หรือภาพข้ามโดเมน canvas อ่านไม่ได้ → ใช้ขนาดจาก CSS ตามเดิม
      boxes.set(src, box);
      return box;
    };
    if (img.complete) img.naturalWidth ? run() : resolve(null);
    else { img.addEventListener('load', run, { once:true }); img.addEventListener('error', () => resolve(null), { once:true }); }
  });
}

/** FB3-BT8a: measure a picture's visible box ahead of time (the hurt pose is never the one the fit measures, but the attacker has to run to it). */
// The sword and formation use the same threshold. Reuse the measured box
// only for native-size scans, never for downsampled cards.
export function nativeSpriteBox(img) {
  if (Math.max(img.naturalWidth,img.naturalHeight) <= SCAN_FULL_UP_TO)
    return boxes.get(img.currentSrc || img.src);
}
export function warmSpriteBox(img) { return measure(img); }

// M1: the combat scene can be zoomed by the battle camera. ui.js registers a mapper that returns rects "as if the camera were at rest"
// (mode 'layout', used by all layout maths here) or as they will look once the camera settles (mode 'settled', used for menu placement).
let rectMapper = null;
export function setBattleRectMapper(fn) { rectMapper = typeof fn === 'function' ? fn : null; }
const rectOfEl = (el, mode) => (rectMapper ? rectMapper(el, mode) : el.getBoundingClientRect());

const refs = new Map();
function refImage(src) {
  if (!refs.has(src)) { const im = new Image(); im.src = src; refs.set(src, im); }
  return refs.get(src);
}

/** ภาพถูกวาดจริงตรงไหนในกล่อง <img> (object-fit: contain + object-position) — พิกัดจอ */
function drawnRect(img, mode = 'layout') {
  const r = rectOfEl(img, mode);
  const nw = img.naturalWidth || 1, nh = img.naturalHeight || 1;
  const s = Math.min(r.width / nw, r.height / nh);
  const w = nw * s, h = nh * s;
  const pos = (getComputedStyle(img).objectPosition || '50% 50%').split(' ').map(v => parseFloat(v) / 100);
  return { left:r.left + (r.width - w) * (Number.isFinite(pos[0]) ? pos[0] : .5),
           top:r.top + (r.height - h) * (Number.isFinite(pos[1]) ? pos[1] : .5), w, h };
}

/** Visible sprite bounds, excluding transparent padding and respecting CSS mirroring. */
export async function battleSpriteRect(img, mode = 'layout') {
  const raw = await measure(img), d = drawnRect(img, mode);
  const mirrored = getComputedStyle(img).transform.startsWith('matrix(-');
  const b = (mirrored ? mirrorBox(raw) : raw) || { l:0, t:0, w:1, h:1 };
  return { l:d.left + b.l*d.w, t:d.top + b.t*d.h,
    r:d.left + (b.l+b.w)*d.w, b:d.top + (b.t+b.h)*d.h };
}

/** Same rectangle as battleSpriteRect, read synchronously from the alpha boxes that are already measured (null when this picture was never measured, or has no box yet).
 *  F6: the effect of an enemy attack re-reads its targets with this at the moment it starts, from the DOM as it is then (the team is fitted by that time). */
export function spriteRectSync(img, mode = 'layout') {
  if (!img) return null;
  const src = img.srcset ? img.src : img.currentSrc || img.src;
  if (!boxes.has(src) || !img.naturalWidth) return null;
  const raw = boxes.get(src), d = drawnRect(img, mode);
  if (!(d.w > 4 && d.h > 4)) return null;
  const mirrored = getComputedStyle(img).transform.startsWith('matrix(-');
  const b = (mirrored ? mirrorBox(raw) : raw) || { l:0, t:0, w:1, h:1 };
  return { l:d.left + b.l*d.w, t:d.top + b.t*d.h, r:d.left + (b.l+b.w)*d.w, b:d.top + (b.t+b.h)*d.h };
}

/** คำนวณแถวยมทูตจากตัวเลขล้วน (ไม่แตะ DOM) — แยกออกมาให้เทสต์ได้
 *  hero = { visH, oLeft, base } ความสูงตัวจริง · ขอบซ้ายตัวจริง · เส้นเท้า (พิกัดเดียวกับ stageLeft)
 *  crew = [{ box:{l,t,w,h}, aspect }] · คืน { items:[{boxW,boxH,left}], fit } (left = x ของกล่องภาพ) */
export function planSquad(hero, crew, { stageLeft = 0, pad = 4, gap = 18 } = {}) {
  const sizeAt = k => crew.map(c => {
    const visH = hero.visH * characterScale(c.key)/characterScale('yama') * k;
    const boxH = visH / (c.box?.h || 1);
    return { boxH, boxW:boxH * (c.aspect || 1), oW:(c.box?.w || 1) * boxH * (c.aspect || 1) };
  });
  const sum = items => items.reduce((a, i) => a + i.oW, 0);
  const room = hero.oLeft - gap - (stageLeft + pad);
  let k = 1, items = sizeAt(k), g = gap;
  // Keep visible bodies separated even when a small screen requires scaling.
  if (sum(items) + g * (crew.length - 1) > room && crew.length > 1 && room > 0) {
    g = Math.max(8, (room - sum(items)) / (crew.length - 1));
  }
  if (sum(items) + g * Math.max(0, crew.length - 1) > room && room > 0) {
    k = Math.max(MIN_FIT, (room - g * Math.max(0, crew.length - 1)) / sum(items));
    items = sizeAt(k);
  }
  // วางจากขวา (ชิดยมบาทน้อย) ไปซ้าย
  let right = hero.oLeft - gap;
  const placed = new Array(crew.length);
  for (let i = crew.length - 1; i >= 0; i--) {
    const it = items[i], oLeft = right - it.oW;
    placed[i] = { boxW:it.boxW, boxH:it.boxH, left:oLeft - (crew[i].box?.l || 0) * it.boxW };
    right = oLeft - g;
  }
  return { items:placed, fit:k, gap:g, overflow:sum(items) + g * Math.max(0, crew.length - 1) > room + 0.5 };
}

/** ปรับยมทูตทีมในฉากต่อสู้ — เรียกหลังวาดฉากทุกครั้ง (วัดภาพครั้งแรกอาจรอโหลดเล็กน้อย) */
// FB3-BT4a: every repaint of the fight replaces the whole DOM, and the fit below finishes asynchronously. For the few frames in between, the new
// <img> elements had no size at all (the squad showed at the raw CSS size, ~3-4x too big, the hero at the raw size of whatever pose was swapped in), so a
// hit - which always repaints - made the allies "pop" bigger for a moment. The last fitted layout is remembered and re-applied to the fresh elements
// the instant the new stage exists (same task, before the browser paints); the async fit then confirms or corrects it.
const lastLayout = { sw:0, sh:0, heroBySrc:new Map(), floorY:null, squad:null, items:new Map(), ref:null, foes:new Map(), foeUnit:0 };
const putStyle = (el, props) => { for (const [k, v] of Object.entries(props)) el.style.setProperty(k, v, 'important'); };
function applyMember(image, root, key, e, motion) {
  const active = !e.giant && key === motion.activeKey;
  putStyle(image, e.img);
  // FB3-BT6 (owner: "Plerng stands on Yama's sword - Yama should be in front"): Yama is the nearest to the camera in every formation and his sword points
  // out over the others, so he is drawn above every teammate - also while a teammate has stepped out for their turn (that one is 30, Yama 31).
  const z = root.classList.contains('cam-lit') ? 40 : key === 'you' ? 31 : active ? 30 : e.depth;
  putStyle(root, { ...e.root, 'z-index':String(z),
    '--turn-motion-delay':`${-Math.max(0, Date.now() - (motion.changedAt || 0))}ms` });
  root.classList.add('formation-member');
  root.classList.toggle('attack-lunge', motion.attackKey === key);
  root.classList.toggle('turn-forward', active);
  root.classList.toggle('turn-enter', active && motion.changedAt > 0);
  root.classList.toggle('turn-return', !active && key === motion.previousKey);
  root.dataset.formationSlot = String(e.slot);
}
function reapplyLastLayout(stage, hero, crewImgs, motion) {
  if (!lastLayout.items.size || !stage.classList.contains('combat-arena')) return false;
  const sr = stage.getBoundingClientRect();
  if (Math.abs(sr.width - lastLayout.sw) > 1 || Math.abs(sr.height - lastLayout.sh) > 1) return false;   // another window size: only a fresh measurement is right
  const members = [...crewImgs, hero].map(image => ({ image, root:image.closest('[data-crew-pick]') })).filter(m => m.root);
  const keys = members.map(m => m.root.dataset.crewPick);
  if (keys.length !== lastLayout.items.size || !keys.every(k => lastLayout.items.has(k))) return false;     // another team: same
  const squad = stage.querySelector('.battle-squad'); if (squad && lastLayout.squad) putStyle(squad, lastLayout.squad);
  if (lastLayout.floorY != null) stage.dataset.floorY = String(lastLayout.floorY);   // T3: the floor line is known from the first frame of the new stage (dash / rush read it)
  // the size reference is the hero's UNFITTED size (measured once); a pre-fitted element must not be mistaken for it
  if (lastLayout.ref) hero._sizeReference = lastLayout.ref;
  members.forEach((m, i) => {
    // BT5: a pose picture of the hero has its own transparent padding, so it was fitted with its own box: re-apply what was fitted for THIS picture (the standing layout until it has been measured once)
    const entry = keys[i] === 'you' ? (lastLayout.heroBySrc.get(m.image.getAttribute('src') || '') || lastLayout.items.get('you')) : lastLayout.items.get(keys[i]);
    applyMember(m.image, m.root, keys[i], entry, motion);
  });
  // the enemies are fresh elements too (FB3-BT2): same size as just before, until the measured fit confirms it
  for (const im of stage.querySelectorAll('.fig.foe img:not(.fx)')) {
    const id = im.closest('.fig.foe')?.dataset.foeId, was = id && lastLayout.foes?.get(id);
    if (was?.giant && !!was.giant.group !== !!im.closest('.foe-group')) continue;
    if (was && was.src === (im.getAttribute('src') || '')) applyFoeLayout(im, was);
  }
  return true;
}

function applyFoeLayout(im, { props, giant }) {
  putStyle(im, props);
  if (!giant) return;
  const root = im.closest('.fig.foe');
  root._giantLimits = giant.layout;
  root.classList.add('giant-beast');
  putStyle(root, giant.root);
  if (giant.group) putStyle(root.closest('.foe-group'), giant.group);
}

// Keep the HP columns in the flex row. Only the drawing can extend behind
// another button. The last column leaves its head clear for selection.
function beastSlot(stage, sr, root) {
  const {height, top} = sr;
  const group = root.closest('.foe-group');
  const queue = stage.querySelector('.timeline-next')?.getBoundingClientRect();
  const hud = stage.querySelector('.battle-boss-hud')?.getBoundingClientRect();
  const row = group && rectOfEl(group, 'layout');
  const plate = group ? Math.max(0, ...[...group.querySelectorAll('.plate')].map(p => rectOfEl(p,'layout').height)) : 0;
  // The existing row ends below the plates. Preserve that foot line,
  // allowing only the extra clearance needed under the timeline.
  const feet = group ? row.bottom - top - (parseFloat(group.style.marginTop) || 0) - plate - 10
    : height - (parseFloat(getComputedStyle(root).bottom) || height * .27);
  return { row, plate, feet, queue:queue ? queue.bottom - top : 0, hud:hud ? hud.top - top : height };
}

/** FB3-BT2: set the box of every enemy picture so its VISIBLE part has the height of its tier (src/battle-foe-size.js). Returns the sizes it set. */
function applyFoeSizes(stage, adultVis, sr, measured, loneHero) {
  const out = new Map();
  // Read all slots before writing any widths. Otherwise each added foe
  // forces the browser to lay out the previous one again during contact.
  const slots = [...stage.querySelectorAll('.fig.foe img:not(.fx)')].map(im=>{
    const root=im.closest('.fig.foe');
    return {im,root,rr:root && rectOfEl(root,'layout')};
  });
  const beast = stage.dataset.giantBattle && slots.find(({im}) => GIANT_FRAMES[spriteKey(im.getAttribute('src'))]);
  const lane = beast && beastSlot(stage, sr, beast.root);
  for (const {im,root,rr} of slots) {
    const box = measured.get(im);
    if (!box || !root || !(im.naturalWidth > 0)) continue;
    const src = im.getAttribute('src') || '';
    // Reserve the right half for the enlarged colosseum bosses on tall stages.
    // Cap the common unit, not each picture, so C-8 remains the largest.
    const key = spriteKey(src), solo = !root.closest('.foe-group');
    const largeBout = solo && /^col-s(?:4|8|9|10)$/.test(key);
    const battleKind = stage.dataset.battleKind;
    const largeSolo = solo && (key === 'boss-frontier-cyberhell' || key === 'boss-frontier-th'
      || key === 'boss-tester-th' || isPret(key) || battleKind === 'soul');
    const narrow = sr.width < sr.height * 1.4 || (largeSolo && sr.width <= 700);
    if (largeBout || largeSolo) {
      root.style.width = narrow ? '44%' : '';
      root.style.right = narrow ? (largeSolo ? '13%' : '10%') : '';
    }
    const units = foeUnits(src, { battleKind, boss:root.classList.contains('boss-foe') });
    const eirlin = key === 'boss-tester-west';
    let unit = adultVis, giant = null;
    const frame = GIANT_FRAMES[key];
    if (frame && lane) {
      const {row, plate, feet, queue, hud} = lane;
      const anchor = row ? row.right - sr.left - rr.width/2 : sr.width * .785;
      const floor = Number(stage.dataset.floorY) || 0;
      const layout = foeBeastLayout(frame, adultVis * units, anchor, Math.max(feet,floor), sr.width, sr.height, queue, hud, plate);
      unit = layout.height / units;
      const below = row ? plate + 10 : 0;
      giant = { layout,
        group:row && {'margin-top':`${layout.feet-feet}px`},
        root:{height:`${layout.height+below}px`, '--beast-offset':`${row ? layout.center-anchor : 0}px`,
          '--beast-foot':`${layout.height}px`,
          ...(!row && {right:`${sr.width-layout.center-rr.width/2}px`, 'margin-bottom':`${feet-layout.feet}px`})} };
    }
    if (solo && key === 'boss-orochi-asia') {
      const hud = stage.querySelector('.battle-boss-hud')?.getBoundingClientRect();
      const queue = stage.querySelector('.timeline-next')?.getBoundingClientRect();
      const layout = orochiLayout(sr.width, sr.height, hud ? hud.top - sr.top : sr.height,
        queue ? queue.bottom - sr.top : 0);
      root.style.right = `${sr.width - layout.center - rr.width / 2}px`;
      root.style.bottom = `${sr.height - layout.feet}px`;
      if (layout.maxHeight > 0) unit = Math.min(adultVis, layout.maxHeight / units);
    }
    // With Yama alone there is no adult slot. Fit the identical summon art
    // beside him without changing Yama's actual formation or any other foe.
    if (eirlin && loneHero) {
      const summon = {key:'summon-eirlin', box, aspect:im.naturalWidth / im.naturalHeight};
      const slots = planBattleFormation(2, sr.width, sr.height);
      unit = fitAllySizes(loneHero.reference, [summon, loneHero.actor], slots, sr)[0].h * box.h;
    }
    // Leave room for the widest poses in the right lane on portrait stages.
    const plan = planFoeSize({ box, aspect:im.naturalWidth / im.naturalHeight,
      adultVis:largeSolo ? Math.min(adultVis, sr.width * (narrow ? .42 : .28) / units, sr.height * .42 / units)
        : largeBout ? Math.min(adultVis, sr.width * .17) : unit,
      units,
      roomW:!giant && !solo && !eirlin && rr.width > 8 ? rr.width : Infinity });
    if (!plan) continue;
    const props = { width:`${plan.w}px`, height:`${plan.h}px`, 'max-width':'none', 'max-height':'none', 'object-fit':'fill' };
    // FB11 WK5: the clone's drawing has clear pixels under its feet (Wukong's has none): it is set down by that much, onto his floor line
    if (key === 'boss-wukong-clone-asia') props.translate = `0 ${Math.max(0, 1 - box.t - box.h) * plan.h}px`;
    if (giant) {
      const visible = im.classList.contains('face-flip') ? mirrorBox(box) : box;
      props.position = 'absolute';
      props.left = `calc(50% + var(--beast-offset) - ${(visible.l+visible.w/2)*plan.w}px)`;
      props.top = `${-box.t*plan.h}px`;
      giant.root['--beast-width'] = `${box.w*plan.w}px`;
    }
    applyFoeLayout(im, {props, giant});
    const id = root.dataset.foeId; if (id) out.set(id, { src:im.getAttribute('src') || '', props, giant });
  }
  lastLayout.foes = out;
  return out;
}

export function fitBattleSprites(stage, heroRefSrc = null, tries = 0, motion = {}) {
  const seq = stage._fitSeq = (stage._fitSeq || 0) + 1;   // ผลของรอบเก่าที่เสร็จทีหลังต้องไม่ทับรอบใหม่
  const hero = stage.querySelector('.fig.you img:not(.fx)');  // .fx = เอฟเฟกต์โดนตีซ้อนอยู่ใน .fig เดียวกัน ไม่ใช่ตัวยมบาทน้อย
  const squad = stage.querySelector('.battle-squad');
  const crewImgs = squad ? [...squad.querySelectorAll('img')] : [];
  const helperImg = stage.querySelector('.fig.helper img:not(.fx)');
  if (!hero) return Promise.resolve(false);
  const restored = reapplyLastLayout(stage, hero, crewImgs, motion);
  const foeImgs = [...stage.querySelectorAll('.fig.foe img:not(.fx)')];
  const hasBeast = foeImgs.some(im => GIANT_FRAMES[spriteKey(im.getAttribute('src'))]);
  if (hasBeast || crewImgs.some(im => GIANT_FRAMES[im.closest('[data-crew-pick]')?.dataset.crewPick])) stage.dataset.giantBattle = '1';
  else delete stage.dataset.giantBattle;
  // ท่าของยมบาทน้อยเปลี่ยนตลอดการต่อสู้ (ยืน · ฟาด · โดนตี) แต่ละท่ามีกรอบตัวจริงต่างกัน — ใช้ท่ายืนเป็นหลักเสมอ
  // ไม่งั้นยมทูตจะขยับขนาดตามท่าทุกครั้งที่วาดฉากใหม่
  const refImg = heroRefSrc && heroRefSrc !== (hero.getAttribute('src') || '') ? refImage(heroRefSrc) : hero;
  // T3 / BT5 (owner 17 Dec: "when Yama casts, his body is a different size from the standing pose"): the hero picture is swapped for a pose picture (cast / hurt / rage ...).
  // Each pose has its own transparent padding (the Asia cast picture starts 12 % down), so the box that is right for the standing picture drew that pose smaller. The box of the picture
  // that is on screen NOW is measured too and used for the size, the feet and the left edge: every pose shows the same visible height on the same feet (the standing picture stays the reference).
  const heroCurP = refImg !== hero ? measure(hero) : null;
  return Promise.all([measure(refImg), ...crewImgs.map(measure), helperImg ? measure(helperImg) : null, Promise.all(foeImgs.map(im => measure(im)))]).then(async ([hb, ...rest]) => {
    const heroCur = heroCurP ? await heroCurP : null;
    const foeMeasured = new Map(foeImgs.map((im, i) => [im, rest.at(-1)[i]]));
    if (!stage.isConnected || !hb || stage._fitSeq !== seq) return false;
    // ภาพที่ถูกพลิกกระจก (ทุกใบที่ไม่ใช่ .face-native — ดู battle-facing.js) ขอบซ้าย/ขวาของส่วนมีตัวสลับข้างกัน
    const crewBoxes = rest.slice(0, crewImgs.length).map((box, i) => crewImgs[i].classList.contains('face-native') ? box : mirrorBox(box));
    const helperBox = rest[crewImgs.length];   // (rest.at(-1) = the measured enemy pictures)
    const sr = stage.getBoundingClientRect();
    stage._fitSize = {width:sr.width, height:sr.height};
    // A plain strike changes the pose canvas, not the standing references.
    // Only reuse a fully measured layout in the same fight, same viewport
    // and same ordered formation. Boss-specific bounds still get a fresh fit.
    const reusable = !stage.dataset.giantBattle && !helperImg && !heroCurP && !stage.querySelector('.boss-foe') &&
      (stage.dataset.battleKind==='mob' || stage.querySelector('.foe-group')) &&
      crewBoxes.every(Boolean) && foeImgs.every(im=>foeMeasured.get(im));
    const signature = reusable && JSON.stringify([stage.dataset.battleKind,stageBackground(stage),
      sr.width,sr.height,...[...crewImgs,hero,...foeImgs].map(im=>[
        im.closest('[data-crew-pick]')?.dataset.crewPick || im.closest('.fig.foe')?.dataset.foeId,
        im.getAttribute('src'),im.naturalWidth,im.naturalHeight,im.classList.contains('face-native')
      ])]);
    if (restored && signature && lastLayout.motion===motion && signature===lastLayout.signature &&
        lastLayout.foes?.size===foeImgs.length) {
      stage.dataset.formation='perspective';
      return true;
    }
    lastLayout.signature=null;
    const hd = drawnRect(hero);
    // ภาพท่าของยมบาทน้อยกำลังโหลด (กล่องยุบเป็น 0×0) → ยังวัดไม่ได้ อย่าตั้งขนาดยมทูตเป็นศูนย์ รอบหน้าลองใหม่
    if (!(hd.w > 4 && hd.h > 4)) {
      if (tries < 25) setTimeout(() => { if (stage.isConnected && stage._fitSeq === seq) fitBattleSprites(stage, heroRefSrc, tries + 1, motion); }, 80);
      return false;
    }
    const hbNow = heroCur || hb;   // the box of the picture that is drawn (a pose picture, BT5); the standing picture's own box when it is the standing one
    const heroVis = { visH:hd.h * hb.h, oLeft:hd.left + hb.l * hd.w, base:hd.top + (hb.t + hb.h) * hd.h };   // the size REFERENCE keeps using the standing box (unchanged)
    const local = { visH:heroVis.visH, oLeft:heroVis.oLeft - sr.left, base:heroVis.base - sr.top };
    let allyUnitHeight=local.visH/characterScale('yama');
    if (stage.classList.contains('combat-arena') && crewBoxes.every(Boolean)) {
      const put = (el, props) => { for (const [k,v] of Object.entries(props)) el.style.setProperty(k,v,'important'); };
      const heroBox = hero.classList.contains('face-native') ? hbNow : mirrorBox(hbNow);
      const images = [...crewImgs,hero], actorBoxes = [...crewBoxes,heroBox];
      const plan = planBattleFormation(images.length, sr.width, sr.height);
      // T3 / BT2: the back edge of this picture's floor (stage px). Nobody's feet may be above it: the slots, the turn step, the dash and the enemy rush all use this one line.
      const floorY = floorLine(stageBackground(stage), sr.width, sr.height);
      lastLayout.floorY = floorY == null ? null : Math.round(floorY * 10) / 10;
      if (floorY != null) { stage.dataset.floorY = String(lastLayout.floorY); for (const sl of plan) sl.y = Math.max(sl.y, floorY); } else delete stage.dataset.floorY;
      const squadProps = {position:'absolute',left:'0',top:'0',bottom:'auto',width:'100%',height:'100%',
        'max-width':'none',transform:'none',display:'block',overflow:'visible','z-index':'auto','pointer-events':'none'};
      if(squad) put(squad,squadProps);
      // Retain the pre-fit reference across repeated fits and proportional viewport resizes.
      hero._sizeReference ??= {height:local.visH, stageHeight:sr.height};
      const reference=hero._sizeReference.height*sr.height/hero._sizeReference.stageHeight;
      const actors=images.map((image,i)=>({key:image===hero?'yama':image.closest('[data-crew-pick]').dataset.crewPick,box:actorBoxes[i],aspect:image===hero?(heroCur?hero:refImg).naturalWidth/(heroCur?hero:refImg).naturalHeight:image.naturalWidth/image.naturalHeight}));
      const fitted=fitAllySizes(reference, actors, plan, sr);
      // Fit a lamp beast independently in the rear lane after the shared fit.
      // Its own turn must not step it in front of Nira or Yama.
      actors.forEach(({key,box}, i) => {
        const frame = GIANT_FRAMES[key];
        if (!frame) return;
        const slot = plan[i], size = fitted[i], wanted = size.h * box.h;
        const queue = stage.querySelector('.battle-timeline')?.getBoundingClientRect();
        const layout = giantLayout(frame, wanted, sr.width*.16, slot.y, 0, sr.width*.46,
          queue ? queue.bottom-sr.top : 0, sr.height);
        size.w *= layout.height/wanted;
        size.h *= layout.height/wanted;
        slot.x = layout.center-box.w*size.w/2;
        slot.depth = 4;
        slot.giant = true;
      });
      // BT5: the pose picture stands on the same feet AND the same body centre as the standing picture (its own padding / reach would slide the body sideways)
      let heroDx = 0;
      if (heroCur) {
        const standBox = hero.classList.contains('face-native') ? hb : mirrorBox(hb);
        const st = fitAllySizes(reference, actors.map((a, i) => i === images.length - 1 ? { ...a, box:standBox, aspect:refImg.naturalWidth / refImg.naturalHeight } : a), plan, sr).at(-1);
        heroDx = standBox.w * st.w / 2 - actorBoxes.at(-1).w * fitted.at(-1).w / 2;
      }
      allyUnitHeight=fitted.at(-1).h*actorBoxes.at(-1).h/(characterScale('yama')*plan.at(-1).scale);
      // FB3-BT2: the enemies are sized from the team's adult height (Kan / Dam / Plerng) = what a teammate with CHARACTER_SCALE 1 shows after this fit
      const crewSlots = plan.filter((_,i) => images[i] !== hero).map(sl => sl.scale);
      const adultVis = allyUnitHeight * (crewSlots.length ? Math.min(...crewSlots) : plan.at(-1).scale);
      applyFoeSizes(stage, adultVis, sr, foeMeasured, crewSlots.length ? null : {reference, actor:actors[0]});
      lastLayout.foeUnit = adultVis;
      // L2: the actor on turn steps out until its visible bounds touch no teammate and no enemy (measured, not a fixed offset)
      const foeBounds = (await Promise.all([...stage.querySelectorAll('.fig.foe img:not(.fx)')].map(im => battleSpriteRect(im)
        .then(r => ({ l:r.l - sr.left, r:r.r - sr.left, t:r.t - sr.top, b:r.b - sr.top })).catch(() => null))))
        .filter(r => r && r.r - r.l > 4 && r.b - r.t > 4);
      if (!stage.isConnected || stage._fitSeq !== seq) return false;
      const sizes = images.map((image,i) => {
        const box=actorBoxes[i], slot=plan[i];
        const {h,w}=fitted[i];
        return { w, h, bounds:{ l:slot.x, r:slot.x + box.w*w, b:slot.y, t:slot.y - box.h*h } };
      });
      const stepRight = foeBounds.length ? Math.min(...foeBounds.map(r => r.l)) - 8 : sr.width * .7;
      const steps = sizes.map((sz,i) => plan[i].giant ? {x:0,y:0} : planTurnStep({ active:sz.bounds, others:sizes.filter((_,j) => j!==i).map(o => o.bounds), foes:foeBounds,
        base:{ x:plan[i].stepX, y:plan[i].stepY }, gap:14, bounds:{ l:0, t:sr.height * .3, r:stepRight, b:sr.height }, floorY }));
      const layout = new Map();
      images.forEach((image,i)=>{
        const box=actorBoxes[i], slot=plan[i];
        const { w, h } = sizes[i];
        const root=image.closest('[data-crew-pick]');
        const key=root.dataset.crewPick;
        const entry={ slot:i, depth:slot.depth, giant:slot.giant,
          img:{width:`${w}px`,height:`${h}px`,'max-width':'none','max-height':'none','object-fit':'fill'},
          root:{position:'absolute',left:`${slot.x-box.l*w+(image===hero?heroDx:0)}px`,top:`${slot.y-(box.t+box.h)*h}px`,bottom:'auto',
            width:`${w}px`,height:`${h}px`,margin:'0',flex:'none',display:'block','clip-path':'none','pointer-events':'auto',
            '--turn-step-x':`${steps[i].x}px`,'--turn-step-y':`${steps[i].y}px`,
            '--formation-foot':`${(box.t+box.h)*h}px`,'--formation-head':`${box.t*h}px`,'--formation-mid':`${(box.l+box.w/2)*w}px`,
            '--formation-shadow-width':`${box.w*w*.82}px`} };
        layout.set(key,entry);
        applyMember(image,root,key,entry,motion);
      });
      lastLayout.ref=hero._sizeReference;
      lastLayout.signature=signature;lastLayout.motion=motion;
      if (lastLayout.sw !== sr.width || lastLayout.sh !== sr.height) lastLayout.heroBySrc.clear();
      lastLayout.heroBySrc.set(hero.getAttribute('src') || '', layout.get('you'));
      lastLayout.sw=sr.width; lastLayout.sh=sr.height; lastLayout.squad=squad?squadProps:null; lastLayout.items=layout;
      stage.dataset.formation='perspective';
    }
    if (helperImg && helperBox) {       // ยมทูตที่กระโดดเข้าช่วยโจมตีก็ต้องสูงเท่ากัน
      const helperKey=helperImg.closest('[data-crew-pick]')?.dataset.crewPick || 'adult';
      const boxH = allyUnitHeight * characterScale(helperKey) / helperBox.h;
      helperImg.style.setProperty('height', `${boxH}px`, 'important');
      helperImg.style.setProperty('max-height', 'none', 'important');
    }
    return true;
  });
}

// ---------------------------------------------------------------------------------------------
// คัตซีนยมทูต/ยักษ์ทวารบาล (ชุด 29C ข้อ 8)
// ภาพคัตซีนของโซน 2–4 เป็นไฟล์ 512×512 ที่มีภาพจริงเป็นแถบกว้างอยู่ "ครึ่งล่าง" ส่วนบนโปร่งใสทั้งแถบ (ตัวไฟล์เป็นแบบนี้
// ตั้งแต่ต้น ไม่ใช่ที่ CSS ตัด) → ทางเดียวที่จะเห็นภาพทั้งใบเต็มฉากคือ "จัดตำแหน่งตามส่วนที่มีภาพจริง" ไม่แตะพิกเซลของภาพ

/** จัดภาพให้ส่วนที่ไม่โปร่งใส (box เป็นเศษส่วน 0-1 ของภาพ) พอดีฉาก cw×ch แบบ contain — คืนกรอบของ "ทั้งไฟล์" */
export function planCutscene({ cw, ch }, { nw, nh }, box) {
  const b = box || { l:0, t:0, w:1, h:1 };
  const bw = b.w * nw, bh = b.h * nh;
  const s = Math.min(cw / bw, ch / bh);
  return { scale:s, width:nw * s, height:nh * s,
           left:(cw - bw * s) / 2 - b.l * nw * s, top:(ch - bh * s) / 2 - b.t * nh * s };
}

/** ชุด 30B ข้อ 10 — ภาพคัตซีนทึบเต็มเฟรม (ไฟล์ JPEG ของยมทูต/ยักษ์โซน 1–4) ถ้าใช้ contain บนฉากที่สัดส่วนต่างจากภาพ
 *  จะเกิดแถบดำบน/ล่าง → ให้ "เต็มกรอบ" (cover) เมื่อส่วนที่ต้องตัดไม่เกิน maxCrop ของด้านใดด้านหนึ่ง (ตัวละครอยู่กลางภาพ ตัดแค่ขอบ)
 *  กรอบแคบ/แนวตั้ง (ตัดเกิน maxCrop → จะตัดหน้าตัวละคร) คืน null ให้ใช้ contain ตามเดิม · ใช้กับภาพที่ส่วนมีเนื้อเต็ม ≥ 98% เท่านั้น
 *  ไม่แตะไฟล์ภาพ — คำนวณขนาด/ตำแหน่งกล่องเท่านั้น */
export function planCutsceneCover({ cw, ch }, { nw, nh }, box, maxCrop = 0.15) {
  if (!(cw > 0 && ch > 0 && nw > 0 && nh > 0)) return null;
  if (box && (box.w < 0.98 || box.h < 0.98)) return null;
  const s = Math.max(cw / nw, ch / nh);
  const crop = Math.max(0, 1 - Math.min(cw / (nw * s), ch / (nh * s)));   // สัดส่วนที่ล้นกรอบของด้านที่ถูกตัด
  if (crop > maxCrop) return null;
  return { scale:s, width:nw * s, height:nh * s, left:(cw - nw * s) / 2, top:(ch - nh * s) / 2, crop };
}

/** ปรับรูปคัตซีนที่เพิ่งใส่เข้า .action-cutscene — รอภาพโหลดแล้ววัด · วัดไม่ได้ (file://) ก็ปล่อยตาม CSS contain */
export function fitCutsceneImage(cut, img) {
  measure(img).then(box => {
    if (!box || !cut.isConnected) return;
    const r = cut.getBoundingClientRect();
    const dims = { cw:r.width, ch:r.height }, nat = { nw:img.naturalWidth, nh:img.naturalHeight };
    // คัตซีนยมทูต/ยักษ์ (crew-cut) ภาพทึบเต็มเฟรม → เต็มกรอบไม่มีแถบดำ ถ้าตัดขอบไม่เกินเกณฑ์ (ดู planCutsceneCover)
    const p = planCutsceneCover(dims, nat, box) || planCutscene(dims, nat, box);   // O2 J: every solid full-frame card (Yama / crew / guard / boss), not only crew-cut
    img.style.setProperty('position', 'absolute', 'important');
    img.style.setProperty('inset', 'auto', 'important');          // ต้องมาก่อน left/top (inset เป็นตัวย่อที่ล้างค่าทั้งสี่ด้าน)
    for (const [k, v] of Object.entries({ left:p.left, top:p.top, width:p.width, height:p.height }))
      img.style.setProperty(k, `${v}px`, 'important');
    img.style.setProperty('object-fit', 'fill', 'important');
  });
}
