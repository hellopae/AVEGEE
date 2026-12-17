// Draw helpers in the battle FX layer, in the same coordinate system and on the
// same clock as their hit rings and numbers. No clone can issue a combat action.
import { setMaster, beam, glow, puff, embers, slashTex, stamp } from './fx-soft.js';
import { registerGpuLossReset } from './gpu-budget.js';
import { drawAnimatedSprite, warmAnimatedSprite, loadPoseCatalog, poseRecord, poseFrame } from './combat-sprites.js?v=night-v1';
import { poseContactMs } from './battle-fx-map.js?v=m2';
import { foeAtlasFace } from './battle-facing.js';
import { battleBoost } from './character-scale.js';

// Borrowed attacks face left in the atlas. The lamp's own PG1 sheet faces right.
const borrowed = sheet => ({ sheet, mode:'attack', face:-1 });
const attacks = {
  hanuman:borrowed('foe:boss-hanuman-th'), wukong:borrowed('foe:boss-wukong-asia'),
  musashi:borrowed('foe:char-musashi-asia'), ryujin:borrowed('foe:boss-ryujin-asia'),
  jormungandr:borrowed('foe:boss-jormungandr-west'), lupin:borrowed('foe:char-lupin'),
  thor:borrowed('foe:col-s9'), lucifer:borrowed('foe:col-s10'),
  yomathat:borrowed('boss:th:zone-boss'), liangang:borrowed('boss:asia:zone-boss'),
  eirlin:borrowed('boss:west:boss-tester'),
  kumanthong:{ sheet:'summon:kumanthong', mode:'attack', face:1 }
};
const moves = {
  ...attacks,
  hanuman:{...attacks.hanuman, travel:true}, wukong:{...attacks.wukong, travel:true},
  musashi:{...attacks.musashi, travel:true}, ryujin:{...attacks.ryujin, mode:'group'},
  thor:{...attacks.thor, mode:'group'}, lucifer:{...attacks.lucifer, mode:'heavy'},
  jormungandr:{...attacks.jormungandr, mode:'group'},
  yomathat:{...attacks.yomathat, mode:'heavy'}, liangang:{...attacks.liangang, mode:'group'},
  eirlin:{...attacks.eirlin, mode:'heavy'}, kumanthong:{...attacks.kumanthong, mode:'guard'}
};
export const hasSummonMotion = key => Object.hasOwn(moves, key);
export const isStationarySummon = key => hasSummonMotion(key) && !moves[key].travel;
export const summonAttack = key => Object.hasOwn(attacks,key) ? attacks[key] : null;
// Borrow the same body as the attack. Kuman Thong already faces right.
export function summonIdle(key) {
  if (!['yomathat','liangang','eirlin','hanuman','musashi','thor','lucifer','kumanthong'].includes(key)) return null;
  const {sheet} = attacks[key];
  return {sheet, mode:'idle', face:key==='kumanthong' ? 1 : -foeAtlasFace(sheet,'idle')};
}
export const SUMMON_LOAD_MS = 10000;
export async function warmSummon(key, action = 'helper:move') {
  if (!hasSummonMotion(key)) return false;
  const {sheet,mode} = action === 'helper:attack' ? attacks[key] : moves[key];
  // Bound the whole request (including the catalog) so a stalled connection cannot lock a turn.
  let timer;
  try {
    return await Promise.race([warmAnimatedSprite(sheet,mode),
      new Promise(resolve => { timer = setTimeout(() => resolve(false),SUMMON_LOAD_MS); })]);
  } finally { clearTimeout(timer); }
}
const clamp = x => Math.min(1,Math.max(0,x));
// fix 1: Wukong's clones are drawn as glowing orange copies. The real sprite is drawn into a scratch canvas, then an orange wash is laid over its own pixels
// (source-atop), so the drawing keeps its shape and detail; no art file is touched. The scratch canvas is shared and only ever grows.
let scratch = null, scratchX = null;
registerGpuLossReset('summon-motion', () => { scratch = null; scratchX = null; });
function orangeClone(ctx,key,x,y,h,elapsed,face,a) {
  if (typeof document==='undefined' || a<=.01) return false;
  const k = Math.min(2,Math.max(1,ctx.getTransform?.().a||1)), S = Math.ceil(h*3.2), px = Math.ceil(S*k);
  if (!scratch) { scratch = document.createElement('canvas'); scratchX = scratch.getContext('2d'); }
  // A fresh canvas is 300×150. Small battle sprites can fit its width but lose their feet.
  if (scratch.width<px) scratch.width = px;
  if (scratch.height<px) scratch.height = px;
  const g = scratchX;
  g.globalCompositeOperation = 'source-over'; g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,scratch.width,scratch.height);
  g.setTransform(k,0,0,k,0,0);
  if (!drawAnimatedSprite(g,moves[key].sheet,'attack',S/2,S*.78,h,elapsed,face)) return false;
  g.setTransform(1,0,0,1,0,0); g.globalCompositeOperation = 'source-atop';
  g.fillStyle = 'rgba(255,122,18,.6)'; g.fillRect(0,0,scratch.width,scratch.height);
  g.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = a*.82; ctx.drawImage(scratch,0,0,px,px,x-S/2,y-S*.78,S,S);
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a*.5; ctx.drawImage(scratch,0,0,px,px,x-S/2,y-S*.78,S,S);   // the glow
  ctx.globalCompositeOperation = 'source-over';
  return true;
}
// Preserve the original wind-up for attacks and the dragon. Other casts reach
// their marked contact cell exactly at impact (open palms for the shield).
function windup(key, anim) {
  if (key === 'ryujin') return 390;
  if (moves[key].mode === 'attack') return 320;
  return poseContactMs(anim?.durations, anim?.contact) || 390;
}
export function summonContacts(key, targets, contact = 390) {
  if (isStationarySummon(key)) {
    const {sheet,mode} = moves[key];
    const anim = poseRecord(loadPoseCatalog(),sheet,mode)?.modes?.[mode];
    const hit = Math.max(contact,windup(key,anim));
    return targets.map(() => hit);
  }
  return targets.map((_, i) => key === 'hanuman' ? 470 + 195*i : key === 'wukong' ? 590 + 55*i : 690);
}

// Mouth pixels in the unmirrored group cells, from the upper left of each cell.
const mouths = [[222,274],[209,317],[237,218],[239,153],[179,364],[180,399],[196,314],[209,278]];
// Four wind-up cells from -390 to -200 ms, open jaws through the beam's
// last frame (+330), then the sheet's normal recovery. Boss timing is separate.
const breathDurations = [40,45,45,60,280,250,110,120];
export function drawSummonPose(ctx,key,src,age,origin) {
  const {sheet,mode,face} = moves[key];
  const rec = poseRecord(loadPoseCatalog(),sheet,mode), anim = rec?.modes?.[mode];
  if (!anim) return null;
  const dragon = key === 'ryujin';
  const durations = dragon ? breathDurations : anim.durations;
  const elapsed = age + windup(key,anim);
  if (elapsed < 0 || elapsed >= durations.reduce((sum,d)=>sum+d,0)) return null;
  const frame = poseFrame(elapsed,anim.frames,durations);
  // src.h is already fitted and boosted. No target-height cap or travel.
  const cx = src.x - (origin?.x ?? 0), feet = src.feet - (origin?.y ?? 0);
  if (!drawAnimatedSprite(ctx,sheet,mode,cx,feet,src.h,elapsed,face,frame)) return null;
  if (!dragon) return src;
  const [x,y] = mouths[frame];
  const scale = src.h / rec.bodyHeight;
  return {...src, mouth:{x:cx+(rec.anchor[0]-x)*scale, y:feet+(y-rec.anchor[1])*scale}};
}

// V6b staged these casts before Wukong and Musashi received Hanuman's boost.
// Formation slots pin the left edge and feet. Keep the old charge centre and
// path dimensions for FX only, independently of the body drawn on that path.
export function summonFxSource(key, src) {
  if (key !== 'wukong' && key !== 'musashi') return src;
  const boost = battleBoost('summon-' + key);
  const w = src.w / boost, h = src.h / boost;
  return {...src, w, h, x:src.l+w/2, y:src.feet-h/2, r:src.l+w, top:src.feet-h};
}

export function drawSummon(ctx, key, src, targets, hits, ms, fx = src) {
  let drawn = false;
  const flight = key === 'hanuman', clones = key === 'wukong';
  // Only the arc, gap and trail follow the original target-relative choreography.
  const h = Math.min(fx.h * 1.1, targets[0].h * 1.45);
  const count = clones ? targets.length : 1;
  const leg = flight ? Math.min(targets.length-1, hits.filter(t => ms >= t).length) : 0;
  for (let i=count-1; i>=0; i--) {
    const n = clones ? i : leg, t = targets[n];
    const start = leg ? hits[leg-1] : i * 45;
    const from = leg ? targets[leg-1] : fx;
    const u = clamp((ms-start)/(hits[n]-start-(key==='musashi' ? 180 : 0)));
    const p = u*u*(3-2*u);
    const spread = clones ? (i-(count-1)/2) : 0;
    const dx = h*(flight ? .28 : .55);
    const x = from.x - (leg ? dx : 0) + (t.x - from.x - (leg ? 0 : dx))*p;
    const arc = Math.sin(u*Math.PI)*(leg ? .28 : flight ? 1.6 : .4+spread*1.1);
    const y = from.feet+(t.feet-from.feet)*p - h*arc;
    ctx.save();
    const fade = clamp((hits[n]+420-ms)/230)*(i ? .87 : 1);
    const tint = clones ? '#ff8a1f' : '#8aefff', hot = clones ? '#ffd27a' : '#e6ffff';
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
        puff(ctx,cx,cy,r*1.9,flight?(j%2?'#ff5921':'#ffc530'):(j%2?'#ff8a2e':'#ffa84a'),flight?.78:.55,ms*.002+j,j);
        glow(ctx,cx,cy,r*1.1,flight?'#ffe89e':'#ffb35c',.4);
      }
    }
    if (clones) {
      // at contact: orange slash marks rake the enemy and sparks fly; afterwards the clone dissolves into orange fur and magic smoke
      const ag = ms-hits[n];
      if (ag>-20 && ag<420) {
        const e = clamp((ag+20)/110), grow = 1-(1-e)**3, f = clamp((420-ag)/300), rot = -.5+((i%3)-1)*.42;
        stamp(ctx,slashTex('#ff8a1f'),t.x,t.y-t.h*.4,t.h*2.5*(.4+.6*grow),t.h*.5,rot,f*.95);
        stamp(ctx,slashTex('#ffd27a'),t.x,t.y-t.h*.4,t.h*1.8*(.4+.6*grow),t.h*.28,rot-.14,f*.85);
        glow(ctx,t.x,t.y-t.h*.4,t.h*(.4+grow*.5),'#ffb347',f*.5);
        embers(ctx,{x:t.x,y:t.y-t.h*.4,t:Math.max(0,ag),n:14,seed:n*9+i,col:'#ffb347',v:[120,520],drag:2.2,g:200,life:[300,620],size:[t.h*.16,t.h*.03],streak:.7,a:.9});
      }
      if (ag>140) {
        const d = clamp((ag-140)/420);
        puff(ctx,x-h*.1,y-h*.5,h*(.55+.7*d),'#ff9a3c',.5*(1-d),i+d,i);
        embers(ctx,{x,y:y-h*.5,t:ag-140,n:12,seed:i*3+n,col:'#ffd27a',v:[30,150],g:-60,drag:1.4,life:[380,760],size:[h*.12,h*.03],spread:h*.4,a:.8,streak:.1});
      }
    }
    setMaster(1); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = fade;
    const {sheet,mode,face} = moves[key], elapsed = Math.max(0,ms-hits[n]+320);
    if (clones && orangeClone(ctx,key,x,y,src.h,elapsed,face,fade)) drawn = true;
    else if (fade > 0 && drawAnimatedSprite(ctx,sheet,mode,x,y,src.h,elapsed,face)) drawn = true;
    ctx.restore();
  }
  return drawn;
}
