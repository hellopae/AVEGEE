// Draw helpers in the battle FX layer, in the same coordinate system and on the
// same clock as their hit rings and numbers. No clone can issue a combat action.
import { revisedImageUrl } from './asset-preload.js';
import { setMaster, beam, glow, puff, embers } from './fx-soft.js';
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
    const fade = clamp((hits[n]+420-ms)/230)*(i ? .87 : 1);
    const tint = clones ? '#ffce62' : '#8aefff', hot = clones ? '#fff0b8' : '#e6ffff';
    // TV6-V: soft ribbons and billowing light instead of hard lines and outlined lobes
    ctx.globalCompositeOperation = 'lighter'; setMaster(fade);
    if (u>0 && u<1) {
      beam(ctx,x-h*2.1,y-h*.5,x,y-h*.5,h*.62,tint,.38,'trail');
      beam(ctx,x-h*1.7,y-h*.35,x,y-h*.35,h*.3,hot,.5,'trail');
      glow(ctx,x,y-h*.5,h*.62,tint,.5);
      embers(ctx,{x:x-h*.3,y:y-h*.45,t:Math.max(0,ms-(hits[n]-480)),n:10,seed:n*5+i,col:hot,v:[40,180],arc:[Math.PI*.7,Math.PI*1.3],g:-30,drag:1.6,life:[260,520],size:[h*.16,h*.03],spread:h*.35,a:.8,streak:.3});
    }
    if ((flight||clones) && ms<hits[n]+200) {
      // Rolling billows trail the actual body, including the short hops between foes.
      for(let j=0;j<5;j++) {
        const r=h*(.3-j*.03), wave=Math.sin(ms*.016+j);
        const cx=x-h*(.3+j*.25), cy=y-h*(.27+.09*wave);
        puff(ctx,cx,cy,r*1.9,flight?(j%2?'#ff5921':'#ffc530'):'#ffebbf',.78,ms*.002+j,j);
        glow(ctx,cx,cy,r*1.1,flight?'#ffe89e':'#fff6d5',.4);
      }
    }
    setMaster(1); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = fade;
    drawAnimatedSprite(ctx,sheets[key],'attack',x,y,h,Math.max(0,ms-hits[n]+320),-1);
    ctx.restore();
  }
}
