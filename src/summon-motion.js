// Draw helpers in the battle FX layer, in the same coordinate system and on the
// same clock as their hit rings and numbers. No clone can issue a combat action.
import { setMaster, beam, glow, puff, embers, slashTex, stamp } from './fx-soft.js';
import { registerGpuLossReset } from './gpu-budget.js';
import { drawAnimatedSprite, warmAnimatedSprite, loadPoseCatalog, poseRecord, poseFrame } from './combat-sprites.js?v=night-v1';
import { poseContactMs } from './battle-fx-map.js?v=m2';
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
  yomathat:{...attacks.yomathat, mode:'heavy'}, liangang:{...attacks.liangang, mode:'group'},
  eirlin:{...attacks.eirlin, mode:'heavy'}, kumanthong:{...attacks.kumanthong, mode:'guard'}
};
export const hasSummonMotion = key => Object.hasOwn(moves, key);
export const isStationarySummon = key => hasSummonMotion(key) && !moves[key].travel;
export const summonAttack = key => Object.hasOwn(attacks,key) ? attacks[key] : null;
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
// fix 1: Wukong's clones are drawn as glowing orange copies. The real sprite is drawn into an off-screen canvas, then an orange wash is laid over its own pixels
// (source-atop), so the drawing keeps its shape and detail; no art file is touched.
// WK1: each pose cell is tinted once and kept (six cells), so an army of clones costs two drawImage calls per clone instead of re-tinting every one.
const tinted = new Map();   // pose cell -> canvas
let tintedFor = 0;          // the body height (texture px) the cached cells were drawn at
registerGpuLossReset('summon-motion', () => { tinted.clear(); tintedFor = 0; });
function orangeClone(ctx,key,x,y,h,elapsed,face,a,sharpest = h) {
  if (typeof document==='undefined' || a<=.01) return false;
  const {sheet} = moves[key], rec = poseRecord(loadPoseCatalog(),sheet,'attack'), anim = rec?.modes?.attack;
  if (!anim) return false;
  const k = Math.min(2,Math.max(1,ctx.getTransform?.().a||1)), H = Math.round(Math.min(rec.bodyHeight,sharpest*k));
  if (H!==tintedFor) { tinted.clear(); tintedFor = H; }
  const cell = poseFrame(elapsed,anim.frames,anim.durations), s = H/rec.bodyHeight;
  let art = tinted.get(cell);
  if (!art) {
    const canvas = document.createElement('canvas'), g = canvas.getContext('2d');
    canvas.width = Math.ceil(rec.frameWidth*s); canvas.height = Math.ceil(rec.frameHeight*s);
    if (!drawAnimatedSprite(g,sheet,'attack',rec.anchor[0]*s,rec.anchor[1]*s,H,elapsed,1,cell)) return false;
    g.setTransform(1,0,0,1,0,0); g.globalCompositeOperation = 'source-atop';
    g.fillStyle = 'rgba(255,122,18,.6)'; g.fillRect(0,0,canvas.width,canvas.height);
    g.globalCompositeOperation = 'source-over';
    canvas.bodyHeight = H; tinted.set(cell,art = canvas);
  }
  const u = h/H, left = -rec.anchor[0]*s*u, top = -rec.anchor[1]*s*u, w = art.width*u, tall = art.height*u;
  ctx.save(); ctx.translate(x,y); ctx.scale(face<0?-1:1,1);
  ctx.globalAlpha = a*.82; ctx.drawImage(art,left,top,w,tall);
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a*.5; ctx.drawImage(art,left,top,w,tall);   // the glow
  ctx.restore();
  ctx.globalCompositeOperation = 'source-over';
  return true;
}
// WK1 (owner 27 Dec: "many clones"): the hero's Monkey Army. Picture only. The damage, the contact clock, the numbers and the
// length of the move belong to one clone per foe exactly as before; these extra copies never book anything.
// dx, dy = where a copy strikes, in body heights from its foe's feet (-x = the caster's side) · size = share of the body height
// (smaller = further back) · go = launch (ms) · land = arrival relative to that foe's contact (ms) · arc = height of its leap.
const ARMY = [
  {dx:-1.10, dy: .40,  size:.84, go: 40, land:-30, arc:1.00, from:[ .55, .55]},
  {dx: -.35, dy:-1.35, size:.62, go: 80, land: 30, arc:1.50, from:[ .35,-1.3]},
  {dx:  .70, dy:-.62,  size:.68, go:140, land: 60, arc: .90, from:[1.55,-.85]},
  {dx:-1.95, dy:-.45,  size:.72, go:180, land:100, arc: .35, from:[1.25, .10]},
  {dx:  .25, dy: .62,  size:.90, go:240, land:130, arc:1.45, from:[2.10, .50]}
];
// The clones that carry the hits open out as a fan in front of Wukong instead of standing in one pile; they close in on
// their foe on the way, so where and when they strike is as before. [x, y] in body heights.
const FAN = [[0,0],[.95,-.55],[1.8,.05],[.7,-1.05]];
export const wukongArmy = foes => foes + ARMY.length;   // 6 copies against one foe, 9 against four

// Preserve the original wind-up for the eight V6 casts. New casts reach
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

// One extra copy of the army. It is born from the blown hair in front of Wukong, takes its own path, strikes in the air
// beside its foe and goes up in smoke. No slash marks here: the marks on a foe stay the one hit the battle resolved.
function armyClone(ctx,k,key,fx,targets,hits,ms,h,bodyH,face,stage) {
  const A = ARMY[k], n = k % targets.length, t = targets[n], lands = hits[n]+A.land;
  const born = clamp((ms-A.go)/90), fade = born*clamp((hits[n]+500-ms)/220)*.92;
  if (born<=0 || fade<=0) return {drawn:false};
  const size = bodyH*A.size, unit = bodyH*.8;
  const sx = fx.x+h*A.from[0], sy = fx.feet+h*A.from[1];
  let ex = t.x+unit*A.dx, ey = t.feet+unit*A.dy;
  if (stage) { ex = Math.min(stage.w-size*.5,Math.max(size*.5,ex)); ey = Math.min(stage.h-4,Math.max(size*.9,ey)); }
  const u = clamp((ms-A.go)/(lands-A.go)), p = u*u*(3-2*u);
  const x = sx+(ex-sx)*p, y = sy+(ey-sy)*p-h*A.arc*Math.sin(u*Math.PI);
  return {y:sy+(ey-sy)*p, drawn:true, draw() {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter'; setMaster(fade);
    if (u<1) for (let j=0;j<2;j++) puff(ctx,x-size*(.3+j*.26),y-size*(.34+.06*Math.sin(ms*.016+j+k)),size*(.52-j*.1),'#ff9a3c',.42,ms*.002+k+j,k+j);
    if (born<1) puff(ctx,x,y-size*.45,size*(.6+born*.5),'#ffc46a',.7*(1-born),k,k+2);
    const gone = clamp((ms-hits[n]-280)/220);
    if (gone>0) {
      puff(ctx,x,y-size*.45,size*(.5+.7*gone),'#ff9a3c',.55*(1-gone),k+gone,k);
      embers(ctx,{x,y:y-size*.45,t:ms-hits[n]-280,n:6,seed:40+k,col:'#ffd27a',v:[30,140],g:-60,drag:1.4,life:[300,560],size:[size*.1,size*.02],spread:size*.35,a:.8,streak:.1});
    }
    setMaster(1); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = fade;
    const elapsed = Math.max(0,ms-lands+320);
    if (!orangeClone(ctx,key,x,y,size,elapsed,face,fade,bodyH)) drawAnimatedSprite(ctx,moves[key].sheet,moves[key].mode,x,y,size,elapsed,face);
    ctx.restore();
  }};
}

export function drawSummon(ctx, key, src, targets, hits, ms, fx = src, {foe = false, stage = null} = {}) {
  let drawn = false;
  const flight = key === 'hanuman', clones = key === 'wukong';
  // Only the arc, gap and trail follow the original target-relative choreography.
  const h = Math.min(fx.h * 1.1, targets[0].h * 1.45);
  const count = clones ? targets.length : 1;
  const leg = flight ? Math.min(targets.length-1, hits.filter(t => ms >= t).length) : 0;
  const army = clones && !foe, layers = [];   // the army is painted far to near; everything else keeps its order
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
    let y = from.feet+(t.feet-from.feet)*p - h*arc, atX = x;
    if (army) { const [ox,oy] = FAN[i%FAN.length]; atX += h*ox*(1-p); y += h*oy*(1-p); }
    const paint = () => {
    const x = atX;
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
    };
    if (army) layers.push({y:from.feet+(t.feet-from.feet)*p+h*FAN[i%FAN.length][1]*(1-p), draw:paint});
    else paint();
  }
  if (army) {
    for (let k=0;k<ARMY.length;k++) {
      const one = armyClone(ctx,k,key,fx,targets,hits,ms,h,src.h,moves[key].face,stage);
      if (one.drawn) layers.push(one);
    }
    layers.sort((a,b)=>a.y-b.y).forEach(l=>l.draw());
  }
  return drawn;
}
