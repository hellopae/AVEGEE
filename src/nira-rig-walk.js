import {decodedRig} from './entry-rigs.js';
import { revisedImageUrl } from './asset-preload.js?v=yama-live-20261015';
// E8 (owner 4 Dec, "ใส่ได้เลย"): the same 8-frame rig walk for the other three regions (asia, west, cyberhell) - one atlas per region, picked by the zone.  The sheets differ in the
// way they are drawn natively (th/asia/west face left, cyberhell faces right - rightFacing in nira-rig-assets.js), so the mirror is decided per region.
// E7-9 (owner 3 Dec, "ดูโอเคครับ ทำต่อได้เลย"): Nira's new 8-frame Suvarnabhumi (th) walk, drawn from the hybrid rig (body + shared head with a neck joint) by the same part drawer
// as Yama's book-hybrid (yama-animation.js drawPose).  One cycle is still 56 world units (8 frames x 7), the old 4 x 14, so the walking speed and stride are unchanged.
// The rig's anchor is the foot line, the same as the standing frame, so standing <-> walking neither stretches nor lifts.  A region without a rig keeps its v2 sheet.
import {NIRA_RIG_WALK} from './nira-rig-assets.js';
import {drawContactShadow} from './scene-style.js';
const FRAMES = 8, STRIDE = 7;
const recs = {};
function sheet(region) {
  const walk = NIRA_RIG_WALK[region]; if (!walk) return null;
  const held = decodedRig('road-nira',walk.src);
  if (held) return held;
  let rec = recs[region];
  if (!rec && typeof Image === 'function') {
    const im = new Image(); rec = recs[region] = {im, failed: 0}; im.onerror = () => { rec.failed = Date.now(); }; im.src = revisedImageUrl(walk.src);
  } else if (rec?.failed && Date.now() - rec.failed > 10000) { delete recs[region]; }
  return rec?.im.complete && rec.im.naturalWidth ? rec.im : null;
}
/** which regions have a rig walk */
export const niraRigRegion = region => !!NIRA_RIG_WALK[region];
/** horizontal scale sign: the clips are in the sheet's native direction, so mirror when the walking direction (face > 0 = right) is not the way the sheet is drawn */
export const niraRigSign = (region, face) => ((face < 0) === !NIRA_RIG_WALK[region].rightFacing) ? 1 : -1;
export const niraRigFrame = distance => Math.floor(Math.max(0, distance) / STRIDE) % FRAMES;
/** true when the rig drew the frame; false (nothing drawn) while the atlas is loading or if it failed - the caller then uses the sheet walk */
export function drawNiraRigWalk(ctx, x, y, h, distance, face = 1, region = 'th') {
  const im = sheet(region); if (!im) return false;
  const parts = NIRA_RIG_WALK[region].clips[face < 0 ? 'walk-left' : 'walk-right'][niraRigFrame(distance)];
  drawContactShadow(ctx, x, y, h);
  ctx.save(); ctx.translate(x, y); ctx.scale(niraRigSign(region, face) * h, h);
  for (const [sx, sy, sw, sh, px, py, pw, ph, dx = 0, dy = 0, deg = 0] of parts) {
    if (deg) { ctx.save(); ctx.translate(dx, dy); ctx.rotate(deg * Math.PI / 180); ctx.drawImage(im, sx, sy, sw, sh, px, py, pw, ph); ctx.restore(); }
    else ctx.drawImage(im, sx, sy, sw, sh, px + dx, py + dy, pw, ph);
  }
  ctx.restore();
  return true;
}
