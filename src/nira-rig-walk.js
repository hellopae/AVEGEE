// E7-9 (owner 3 Dec, "ดูโอเคครับ ทำต่อได้เลย"): Nira's new 8-frame Suvarnabhumi (th) walk, drawn from the hybrid rig (body + shared head with a neck joint) by the same part drawer
// as Yama's book-hybrid (yama-animation.js drawPose).  One cycle is still 56 world units (8 frames x 7), the old 4 x 14, so the walking speed and stride are unchanged.
// The rig's anchor is the foot line, the same as the standing frame, so standing <-> walking neither stretches nor lifts.  Other zones keep their own sheets until their rig exists.
import {NIRA_TH_WALK} from './nira-rig-assets.js';
import {drawContactShadow} from './scene-style.js';
const FRAMES = 8, STRIDE = 7;
let rec = null;
function sheet() {
  if (!rec && typeof Image === 'function') {
    const im = new Image(); rec = {im, failed: 0}; im.onerror = () => { rec.failed = Date.now(); }; im.src = NIRA_TH_WALK.src;
  } else if (rec?.failed && Date.now() - rec.failed > 10000) { rec = null; }
  return rec?.im.complete && rec.im.naturalWidth ? rec.im : null;
}
export const niraRigFrame = distance => Math.floor(Math.max(0, distance) / STRIDE) % FRAMES;
/** true when the rig drew the frame; false (nothing drawn) while the atlas is loading or if it failed - the caller then uses the sheet walk */
export function drawNiraRigWalk(ctx, x, y, h, distance, face = 1) {
  const im = sheet(); if (!im) return false;
  const parts = NIRA_TH_WALK.clips[face < 0 ? 'walk-left' : 'walk-right'][niraRigFrame(distance)];
  drawContactShadow(ctx, x, y, h);
  ctx.save(); ctx.translate(x, y); ctx.scale(face < 0 ? h : -h, h);
  for (const [sx, sy, sw, sh, px, py, pw, ph, dx = 0, dy = 0, deg = 0] of parts) {
    if (deg) { ctx.save(); ctx.translate(dx, dy); ctx.rotate(deg * Math.PI / 180); ctx.drawImage(im, sx, sy, sw, sh, px, py, pw, ph); ctx.restore(); }
    else ctx.drawImage(im, sx, sy, sw, sh, px + dx, py + dy, pw, ph);
  }
  ctx.restore();
  return true;
}
