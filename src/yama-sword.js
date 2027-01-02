import {nextWeapon} from './battle-frame.js';
import {onBeat} from './battle-beat.js';
import {drawForge,forgePose,forgeSide,warmForge} from './yama-forge.js';
import { revisedImageUrl } from './asset-preload.js?v=yama-live-20261015';
import { SWORD_SHEETS } from './yama-sword-v2-assets.js?v=20261009-f2-merge-f3-f4-sala-books';
import { SWORD_RIGS } from './yama-sword-rig-assets.js';
import { weaponSpriteSrc } from './weapons.js';
import { nativeSpriteBox } from './battle-scale.js';
import { heldPicture } from './battle-bitmaps.js';
import { eventWeaponSuffix } from './data.js';
import { drawYamaSwordIdle, swordIdleFrame } from './yama-animation.js?v=20261015-live-v1';
export { drawYamaSwordIdle } from './yama-animation.js?v=20261015-live-v1';

// One physical slash, synchronized to the existing 580 ms battle lunge.
// Wind up visibly, cut quickly through contact, hold the low follow-through, then recover.
export const SWORD_FRAME_MS = Object.freeze([85, 80, 60, 35, 40, 80, 100, 100]);
export const SWORD_DURATION_MS = SWORD_FRAME_MS.reduce((a, b) => a + b, 0);
export const swordSheet = style => SWORD_SHEETS[style] || SWORD_SHEETS.th;
export function swordFrame(elapsed) {
  let end = 0;
  for (let i = 0; i < SWORD_FRAME_MS.length; i++) {
    end += SWORD_FRAME_MS[i];
    if (Math.max(0, elapsed) < end) return i;
  }
  return SWORD_FRAME_MS.length - 1;
}
// v3 (th) and v4 (asia/west/cyberhell) supply actual right-facing endpoints.
export const FRAME_FACING_FIX = Object.freeze({});
export function swordDrawFrame(style, elapsed) {
  const f = swordFrame(elapsed);
  const fix = FRAME_FACING_FIX[SWORD_SHEETS[style] ? style : 'th'];
  return fix && f in fix ? fix[f] : f;
}
export const isYamaSwordAttack = fx => fx?.action === 'atk' && !fx.crew;
// G3b — อาวุธประจำโซน × ชุดยมบาท: ตารางชื่อไฟล์อยู่ใน weapons.js (weaponSpriteSrc) · รูปแบบเดียวกับแผ่นเดิมทุกประการ
// (8 เฟรม 640×640 พื้นใส จุดยึดและความสูงตัวเท่าแผ่นดาบเดิมของชุดนั้น) จึงใช้ geometry ของชุดต่อได้เลย
// ไฟล์ยังไม่มี/โหลดไม่ขึ้น = ใช้ดาบเดิมของชุดโดยอัตโนมัติ · พอ Kittanate วางไฟล์จริงทับชื่อเดิมก็ขึ้นเอง ไม่ต้องแก้โค้ด
const images = new Map();
const weaponRecords = new Map();
function weaponRecord(src) {
  if (!weaponRecords.has(src)) {
    const rec = { im:null, failed:false };
    if (typeof Image === 'function') {
      rec.im = new Image();
      rec.im.onerror = () => { rec.failed = true; };
      rec.im.src = revisedImageUrl(src);
    } else rec.failed = true;
    weaponRecords.set(src, rec);
  }
  return weaponRecords.get(src);
}
function baseImage(sheet) {
  if (!images.has(sheet.src)) { const im = new Image(); im.src = revisedImageUrl(sheet.src); images.set(sheet.src, im); }
  return images.get(sheet.src);
}
/** แผ่น+ภาพที่ใช้วาดจริง: อาวุธ+ชุดนี้ถ้ามีไฟล์และโหลดสำเร็จแล้ว ไม่งั้นแผ่นดาบเดิมของชุด */
function resolveSword(style, weapon) {
  const base = swordSheet(style);
  if (weapon) {
    const src = weaponSpriteSrc(weapon, SWORD_SHEETS[style] ? style : 'th');
    const rec = weaponRecord(src);
    if (!rec.failed && rec.im?.complete && rec.im.naturalWidth) return { sheet:{ ...base, src }, im:rec.im };
  }
  return { sheet:base, im:baseImage(base) };
}
export const weaponSheetFor = (style, weapon) => resolveSword(style, weapon).sheet;
function swordRig(style, weapon) {
  return !weapon || weapon === 'fang' ? (SWORD_RIGS[style] || SWORD_RIGS.th) : null;
}
function swordArt(style, weapon) {
  const rig = swordRig(style, weapon);
  if (rig) {
    const rec = weaponRecord(rig.src);
    if (!rec.failed) return { sheet:swordSheet(style), rig, im:rec.im };
  }
  return resolveSword(style, weapon);
}
export function swordImage(style, weapon = null) {
  if (!weapon) warmForge(style,'slash');
  return swordArt(style, weapon).im;
}

/** Fixed body height and feet anchor across all frames; blade may extend beyond the body. */
export function drawYamaSword(ctx, style, x, feet, bodyHeight, elapsed = 0, face = 1, weapon = null) {
  if(drawForge(ctx,forgePose(style,'slash',forgeSide(face),elapsed,weapon),x,feet,bodyHeight))return true;
  const { sheet, rig, im } = swordArt(style, weapon);
  if (!im?.complete || !im.naturalWidth) return false;
  const scale = bodyHeight / sheet.bodyHeight, frame = swordDrawFrame(style, elapsed);
  ctx.save(); ctx.translate(x, feet); ctx.scale(face < 0 ? -1 : 1, 1);
  if (rig) {
    for (const [sx, sy, w, h, dx, dy] of [rig.body[frame], rig[weapon === 'fang' ? 'fang' : 'default'][frame]]) {
      ctx.drawImage(heldPicture(im), sx, sy, w, h, dx * scale, dy * scale, w * scale, h * scale);
    }
  } else {
    ctx.drawImage(heldPicture(im), frame * sheet.size, 0, sheet.size, sheet.size,
      -sheet.anchor.x * scale, -sheet.anchor.y * scale, sheet.size * scale, sheet.size * scale);
  }
  ctx.restore();
  return true;
}
/** O2 K: device-pixel ratio for the overlay canvases (capped so a 3x phone does not allocate a huge bitmap) */
export const canvasScale = () => Math.min(3, Math.max(1, Number(globalThis.devicePixelRatio) || 1));
// Keep small battle figures near the pose atlas resolution through the camera's
// fractional zoom. Device pixels alone leave only ~60 rows at DPR 1.
export const battleRasterScale = (h, dpr) => Math.max(dpr, Math.min(5, Math.ceil(320 / h)));
const standingBoxes = new Map();
function standingBox(im) {
  const fitted = nativeSpriteBox(im);
  if (fitted) return {top:fitted.t,bottom:fitted.t+fitted.h,center:fitted.l+fitted.w/2};
  if (standingBoxes.has(im.src)) return standingBoxes.get(im.src);
  const canvas = document.createElement('canvas'); canvas.width = im.naturalWidth; canvas.height = im.naturalHeight;
  const ctx = canvas.getContext('2d', { willReadFrequently:true }); ctx.drawImage(im, 0, 0);
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  let top = canvas.height, bottom = 0, left = canvas.width, right = 0;
  for (let y = 0; y < canvas.height; y++) for (let x = 0; x < canvas.width; x++) {
    if (pixels[(y * canvas.width + x) * 4 + 3] > 40) {
      top = Math.min(top, y); bottom = Math.max(bottom, y + 1); left = Math.min(left, x); right = Math.max(right, x + 1);
    }
  }
  const box = { top:top/canvas.height, bottom:bottom/canvas.height, center:(left+right)/2/canvas.width };
  standingBoxes.set(im.src, box); return box;
}

/** Keep the standing <img> as the team's size reference, overlay only during Yama's ordinary slash. */
export function mountBattleSword(stage, style, startedAt, weapon = null, rate = 1, rectOf = el => el.getBoundingClientRect()) {
  const actor = stage.querySelector('.fig.you'), standing = actor?.querySelector('img:not(.fx)');
  if (!standing) return;
  const canvas = document.createElement('canvas'); canvas.className = 'yama-sword-animation';
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, { position:'absolute', pointerEvents:'none', maxWidth:'none', zIndex:'1' });
  actor.append(canvas);
  const ctx = canvas.getContext('2d');
  if (swordImage(style, weapon)?.naturalWidth) standing.style.visibility = 'hidden';   // FB2-v2: no 1-3 frame flash of the book picture before the first slash frame is drawn
  const finish = () => { const live = canvas.isConnected; standing.style.visibility = ''; canvas.remove(); canvas.width = canvas.height = 1; if (live && swordIdleDrawn && actor.isConnected) mountBattleSwordIdle(stage, style, rectOf, weapon); };   // FB2-v2: hand over to the sword idle at once (the next repaint used to leave 1-3 frames of the book picture)
  let drawnFrame=-1;
  const render = () => {
    const elapsed = (Date.now() - startedAt) * rate;
    if (!canvas.isConnected || elapsed >= SWORD_DURATION_MS) { finish(); return; }
    if (standing.complete && standing.naturalWidth && swordImage(style, weapon)?.naturalWidth) {
      const r = rectOf(standing), ar = rectOf(actor);
      const box = standingBox(standing), scale = Math.min(r.width / standing.naturalWidth, r.height / standing.naturalHeight);
      const w = standing.naturalWidth * scale, h = standing.naturalHeight * scale;
      const x0 = r.left - ar.left + (r.width-w)/2, y0 = r.top - ar.top + r.height-h;
      // O2 K: back the canvas at device resolution (it used to be CSS px, so a Retina screen stretched it 2x and Yama looked soft next to the crew)
      const dpr = battleRasterScale(h, canvasScale()), width = Math.ceil(w*3*dpr), height = Math.ceil(h*2*dpr);
      // The dash translates the parent. A held sword cel already has all
      // its pixels until the next animation step or a resize.
      const pose=forgePose(style,'slash','right',elapsed,weapon);
      const frame=pose?'forge-'+pose.frame:swordFrame(elapsed);
      if (drawnFrame===frame && canvas.width===width && canvas.height===height) {
        nextWeapon(render); return;
      }
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,width/dpr,height/dpr); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      Object.assign(canvas.style, { left:`${x0-w}px`, top:`${y0-h}px`, width:`${w*3}px`, height:`${h*2}px` });
      const flipped = getComputedStyle(standing).transform.startsWith('matrix(-1');
      const center = flipped ? 1-box.center : box.center;
      if (drawYamaSword(ctx, style, w*(1+center), h*(1+box.bottom), h*(box.bottom-box.top), elapsed, 1, weapon)) {
        standing.style.visibility = 'hidden';
        // The hit gate reads the original 0..7 clock; lighting follows every painted pose.
        drawnFrame=frame;
        canvas.dataset.frame=String(swordFrame(elapsed));
        canvas.dataset.drawing=String(frame);
      }
    }
    nextWeapon(render);
  };
  render();
}

let swordIdleDrawn=false;
/** FB6 EV20: the four event swords have their own resting atlas; the frontier swords (fang chain cane trojan) do not, so they rest on
 *  the first frame of their own slash art - the sword in his hands is then always the equipped one, before, during and after a swing. */
export const restsOnSlashArt = weapon => !!weapon && !eventWeaponSuffix(weapon);
export function drawBattleSwordRest(ctx, style, x, feet, bodyHeight, now, weapon = null) {
  if (!restsOnSlashArt(weapon)) return drawYamaSwordIdle(ctx, style, x, feet, bodyHeight, now, 1, weapon);
  const own = weaponRecord(weaponSpriteSrc(weapon, SWORD_SHEETS[style] ? style : 'th'));
  if (!swordRig(style, weapon) && !own.failed && !(own.im?.complete && own.im.naturalWidth)) return false;   // still loading: never the plain sword meanwhile
  return drawYamaSword(ctx, style, x, feet, bodyHeight, 0, 1, weapon);
}
/** Resting battle pose uses the same standing image only as a size/feet reference. */
export function mountBattleSwordIdle(stage, style, rectOf = el => el.getBoundingClientRect(), weapon = null) {
  const actor=stage?.querySelector('.fig.you'),standing=actor?.querySelector('img:not(.fx)');
  if(!standing || actor.classList.contains('atk') || actor.classList.contains('raging'))return;
  const canvas=document.createElement('canvas');canvas.className='yama-sword-idle';canvas.setAttribute('aria-hidden','true');
  Object.assign(canvas.style,{position:'absolute',pointerEvents:'none',maxWidth:'none',zIndex:'1'});
  actor.append(canvas);const ctx=canvas.getContext('2d');
  // FB2-v2: every repaint builds a fresh canvas that is only drawn on the next frame — in that gap the standing-with-book picture showed for 1-2 frames
  // (the "Yama flips to the small book pose" flicker). Once the sword idle has drawn once, hide the reference picture at mount time.
  if(swordIdleDrawn)standing.style.visibility='hidden';
  let lastFrame=-1,lastWidth=0,lastHeight=0,lastFlip=false,lastDpr=0;
  let lastFit, lastScale;
  const render=time=>{
    // FPS57: a repaint replaces the arena - give this canvas's graphics memory back now instead of whenever it is collected
    if(!canvas.isConnected){canvas.width=canvas.height=1;return;}
    // FPS58: once drawn, the resting pose changes on the fight's shared beat (a new formation is drawn at once)
    if(time!==undefined && lastFrame!==-1 && stage._fitSize===lastFit && !onBeat(time)){nextWeapon(render);return;}
    if (!stage._fitSize && stage.closest?.('dialog.battle-staging') && !stage.dataset.formation) {
      nextWeapon(render);
      return;
    }
    if(standing.complete && standing.naturalWidth){
      const now=performance.now(),pose=forgePose(style,'guard','right',now,weapon);
      const frame=pose?'forge-'+pose.frame:swordIdleFrame(now);
      // Both layers move with the actor. A new formation or resize replaces _fitSize.
      const raster=canvasScale();
      if(stage._fitSize && stage._fitSize===lastFit && frame===lastFrame && raster===lastScale){
        nextWeapon(render);
        return;
      }
      // BT5: the camera-at-rest rect (rectOf = camera.rectOf). A raw getBoundingClientRect includes the camera zoom, and the canvas is then zoomed AGAIN by the camera: standing-with-sword drew zoom x bigger than every other pose.
      const r=rectOf(standing),ar=rectOf(actor),box=standingBox(standing);
      const scale=Math.min(r.width/standing.naturalWidth,r.height/standing.naturalHeight);
      const w=standing.naturalWidth*scale,h=standing.naturalHeight*scale;
      const x0=r.left-ar.left+(r.width-w)/2,y0=r.top-ar.top+r.height-h;
      const dpr=battleRasterScale(h,raster),width=Math.ceil(w*3*dpr),height=Math.ceil(h*2*dpr);
      // O2 K: device-resolution backing store + high-quality downscale (the 640px frames are drawn ~3x smaller than their source)
      Object.assign(canvas.style,{left:`${x0-w}px`,top:`${y0-h}px`,width:`${w*3}px`,height:`${h*2}px`});
      const flipped=getComputedStyle(standing).transform.startsWith('matrix(-1');
      lastFit=stage._fitSize;lastScale=raster;
      if(frame!==lastFrame || w!==lastWidth || h!==lastHeight || flipped!==lastFlip || dpr!==lastDpr){
        if(canvas.width!==width)canvas.width=width;
        if(canvas.height!==height)canvas.height=height;
        ctx.setTransform(dpr,0,0,dpr,0,0);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
        ctx.clearRect(0,0,width/dpr,height/dpr);
        if(drawBattleSwordRest(ctx,style,w*(1+(flipped?1-box.center:box.center)),h*(1+box.bottom),h*(box.bottom-box.top),now,weapon)){
          lastFrame=frame;lastWidth=w;lastHeight=h;lastFlip=flipped;lastDpr=dpr;
          standing.style.visibility='hidden';canvas.dataset.animated='true';canvas.dataset.frame=String(frame);swordIdleDrawn=true;
        } else if(restsOnSlashArt(weapon)) standing.style.visibility='';   // that sword's art is not here yet
      }
    }
    nextWeapon(render);
  };
  render();
}
