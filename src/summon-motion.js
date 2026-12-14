// Draw helpers in the battle FX layer, in the same coordinate system and on the
// same clock as their hit rings and numbers. No clone can issue a combat action.
import { revisedImageUrl } from './asset-preload.js';
import { drawAnimatedSprite, whenPoseCatalogReady, poseRecord } from './combat-sprites.js?v=night-v1';

const sheets = {
  hanuman:'foe:boss-hanuman-th', wukong:'foe:boss-wukong-asia', musashi:'foe:char-musashi-asia'
};
export const hasSummonMotion = key => Object.hasOwn(sheets, key);
export async function warmSummon(key) {
  const rec = poseRecord(await whenPoseCatalogReady(), sheets[key], 'attack');
  if (rec) new Image().src = revisedImageUrl(rec.src);
}
const clamp = x => Math.min(1,Math.max(0,x));
export function summonContacts(key, targets) {
  return targets.map((_, i) => key === 'hanuman' ? 470 + 195*i : key === 'wukong' ? 590 + 55*i : 690);
}

export function drawSummon(ctx, key, src, targets, hits, ms) {
  const flight = key === 'hanuman', clones = key === 'wukong';
  const h = Math.min(src.h * 1.1, targets[0].h * 1.45);
  const count = clones ? Math.max(3, targets.length) : 1;
  const leg = flight ? Math.min(targets.length-1, hits.filter(t => ms >= t).length) : 0;
  for (let i=count-1; i>=0; i--) {
    const n = clones ? i % targets.length : leg, t = targets[n];
    const start = leg ? hits[leg-1] : i * 45;
    const from = leg ? targets[leg-1] : src;
    const u = clamp((ms-start)/(hits[n]-start-(key==='musashi' ? 180 : 0)));
    const p = u*u*(3-2*u);
    const spread = clones ? (i-(count-1)/2) : 0;
    const dx = h*(flight ? .28 : .55);
    const x = from.x - (leg ? dx : 0) + (t.x - from.x - (leg ? 0 : dx))*p;
    const arc = Math.sin(u*Math.PI)*(leg ? .28 : flight ? 1.6 : .4+spread*1.1);
    const y = from.feet+(t.feet-from.feet)*p - h*arc
      + (count>targets.length ? spread*h*.53*p : 0);
    ctx.save();
    ctx.globalAlpha = clamp((hits[n]+420-ms)/230)*(i ? .87 : 1);
    ctx.fillStyle = clones?'#ffce62':'#8aefff';
    if (u>0 && u<1) {
      const trail = ctx.createLinearGradient(x-h*1.65,0,x,0);
      trail.addColorStop(0,'transparent');
      trail.addColorStop(1,ctx.fillStyle);
      ctx.fillStyle = trail;
      for(let j=0;j<5;j++) ctx.fillRect(x-h*(1.6-j*.11),y-h*(.16+j*.17),h*(1.6-j*.11),h*.026);
    }
    if ((flight||clones) && ms<hits[n]+200) {
      // Rolling lobes trail the actual body, including the short hops between foes.
      ctx.save();
      for(let j=0;j<5;j++) {
        const r=h*(.27-j*.032), wave=Math.sin(ms*.016+j);
        ctx.fillStyle=flight?(j%2?'#ff5921ad':'#ffc530c0'):'#ffebbf80';
        ctx.strokeStyle=flight?'#ffe89e':'#fff6d5'; ctx.lineWidth=h*.021;
        const cx=x-h*(.3+j*.25), cy=y-h*(.27+.09*wave);
        ctx.beginPath();
        ctx.moveTo(cx+r,cy);
        ctx.bezierCurveTo(cx-r,cy-r*2,cx-r,cy+r*1.5,cx-4*r,cy-r*wave);
        ctx.bezierCurveTo(cx-r*2,cy+r*1.4,cx+r,cy+r,cx+r,cy);
        ctx.fill();ctx.stroke();
        ctx.beginPath();ctx.arc(cx,cy,r*.5,0,Math.PI*1.55);ctx.stroke();
      }
      ctx.restore();
    }
    drawAnimatedSprite(ctx,sheets[key],'attack',x,y,h,Math.max(0,ms-hits[n]+320),-1);
    ctx.restore();
  }
}
