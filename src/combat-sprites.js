import {nextFormation} from './battle-frame.js';
import {onBeat} from './battle-beat.js';
import {drawForge,forgePose,forgeSide,warmForge} from './yama-forge.js';
// Drawn pose atlases share fixed feet and isotropic scale. Existing sprites remain measurable fallbacks.
import {revisedImageUrl} from './asset-preload.js';
import {battleSpriteRect} from './battle-scale.js?v=battle-anchor-20261012-k2-l2';
import {drawYamaHurt,yamaHurtFrame} from './yama-animation.js?v=20261015-live-v1';
import {CHARGE_ANIMATION} from './battle-dash.js';
import {foeAtlasFace} from './battle-facing.js';
import {withNiraFoePoses} from './nira-foe-pose.js';
import {attackTexture, prepareAtlas} from './battle-scan.js';
import {heldPicture,warmHeldPicture} from './battle-bitmaps.js';

// The original continuous drawings were packed into 346px windows at x=19.
// At full extension a boot, hand or weapon can be in the next window. Keep the
// source strips intact and place their parts at the original foot anchor.
// Parts: [source cell, x, y, width, height, vertical offset, optional clip polygon].
const strips = {
  'th-taan': {frames:[0,1,1,3,4,5], parts:{3:[[2,310,267,55,92,-1],[2,270,359,95,130,-1]]}},
  'th-plerng': {parts:{3:[[2,328,407,37,78,3]]}, trim:{2:[0,328],5:[51,384]}},
  'asia-dam': {frames:[0,1,1,3,4,0], parts:{3:[[2,260,268,105,142,0],[2,237,410,128,78,0]],4:[[5,19,230,70,94,2]]}},
  'asia-taan': {frames:[0,1,1,3,3,5], parts:{3:[[2,337,312,28,50,-2],[2,279,362,86,126,-2]]}},
  'west-dam': {frames:[0,1,1,3,4,5], parts:{3:[[2,332,352,33,136,-1]]}},
  'west-taan': {frames:[0,1,1,3,4,0], trim:{1:[0,302]}, parts:{
    3:[[2,220,212,145,276,-2,[[308,212],[365,212],[365,447],[300,447],[280,396],[284,369],[310,330]]],[4,52,359,123,129,0,[[52,429],[110,397],[148,368],[175,368],[175,488],[52,488]],-178]],
    4:[[5,19,300,90,105,-1,[[19,300],[68,332],[108,389],[90,405],[19,365]]]]
  }},
  'west-plerng': {frames:[0,1,1,3,3,0], trim:{1:[0,317]}, parts:{3:[[2,334,301,31,47,2],[2,310,348,55,19,2],[2,265,367,100,122,2]]}},
  'west-kan': {frames:[0,1,1,3,3,5], trim:{1:[0,319],5:[62,384]}, parts:{3:[[2,338,209,27,88,-1],[2,293,307,72,183,-2]]}},
  'cyberhell-kan': {frames:[0,1,2,3,4,5], trim:{1:[0,322],2:[0,325,403]}, parts:{2:[[1,322,404,43,82,0]],3:[[2,325,406,40,83,0]]}},
  'cyberhell-taan': {frames:[0,1,1,3,4,5], parts:{3:[[2,336,368,29,45,0],[2,296,413,69,75,0],[2,19,260,49,68,14]]}}
};
const stripFor = src => src.startsWith('img/attack-strips/') && strips[src.split('/').pop().split('.')[0]];
export function prepareAttacks(poses) {
  // Only the attack variant changes. Hurt, idle and KO keep their own geometry.
  for (const [name,layout] of Object.entries(strips)) {
    const key = 'crew:'+name.replace('-',':'), base = poses[key];
    if (!base?.modes.attack) continue;
    const attack = {...base.modes.attack, frames:layout.frames || base.modes.attack.frames};
    poses[key+':attack'] = {...base,src:'img/attack-strips/'+name+'.webp',frameWidth:640,cols:3,rows:2,
      anchor:[320,base.anchor[1]],modes:{attack}};
  }
  // A complete recovery pose takes the place of cropped transitional cells.
  for (const [name,frames] of Object.entries({
    'th:dam':[0,1,1,3,4,5], 'th:boon':[0,1,2,3,3,5], 'th:kan':[0,1,2,4,4,5],
    'asia:plerng':[0,1,1,3,4,5], 'west:boon':[0,1,2,4,4,5],
    'cyberhell:boon':[0,1,1,4,4,5], 'cyberhell:dam':[0,1,2,3,4,0]
  })) {
    const base=poses['crew:'+name];
    if (base) base.modes.attack={...base.modes.attack,frames};
  }
  // The guardian's outstretched club fills cell 3, so its body is
  // smaller than in the windup. Match head size and keep feet planted.
  const guardian=poses['crew:th:guard'];
  if(guardian)guardian.frameHeights={3:306,4:350};
  const kuro = poses['crew:asia:dam'];
  if (kuro) poses['crew:asia:dam:idle'] = {...kuro,modes:{idle:{frames:[0],durations:[1500],loop:true}}};
  // Keep the six original timing slots, using the complete swing of the same boss.
  for (const [key,base] of Object.entries(poses)) {
    if (!key.startsWith('boss:') || !base.modes.attack || base.frameWidth >= 512 ||
        ['boss:th:zone-boss','boss:asia:zone-boss','boss:west:boss-tester','boss:cyberhell:boss-frontier'].includes(key)) continue;
    const mode = poses[key+':heavy'] ? 'heavy' : 'group';
    const wide = poses[key+':'+mode], source = wide?.modes[mode];
    if (!source || wide.frameWidth < 512) continue;
    const frames = source.frames.length === 8 ? [0,2,3,4,5,7].map(i=>source.frames[i]) : source.frames;
    if (frames.length !== 6) continue;
    poses[key+':attack'] = {...wide,face:wide.face || 1,modes:{attack:{...base.modes.attack,frames,contact:3}}};
  }
  return poses;
}

/** Share one pose catalog between contact timing, KO selection and drawing. */
let poseCatalog = null, poseRequest = null, poseFailedAt = -Infinity;
export function whenPoseCatalogReady() {
  if (!poseRequest && Date.now() - poseFailedAt >= 10000 && typeof fetch === 'function') {
    poseRequest = fetch('img/combat-animation-v1/manifest.json?v=night-v1-p9-f4b-ko-c-fb3t2-c9-b1art-guanyu-thrust-atlas-edges-dec10-ko-pgc-pg2-pg3-pg4-pg5-pg6-pg7-pg8-pg9-fc6e6f287b')
      .then(r => {
        if (!r.ok) throw new Error(`Pose catalog HTTP ${r.status}`);
        return r.json();
      })
      .then(j => (poseCatalog = prepareAttacks(withNiraFoePoses(j.sprites))))
      .catch(() => {
        poseRequest = null;
        poseFailedAt = Date.now();
        return null;
      });
  }
  return poseRequest || Promise.resolve(null);
}
export function loadPoseCatalog() {
  if (!poseCatalog && !poseRequest) void whenPoseCatalogReady();
  return poseCatalog;
}
const reducedMotion=()=>!!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const images=new Map();
function imageRecord(src){
 let r=images.get(src);if(!r||r.failed&&Date.now()-r.failed>10000){
  const image=new Image();r={image,ready:false};images.set(src,r);
  const layout=stripFor(src),url=revisedImageUrl(src);
  const load=()=>new Promise(resolve=>{
   image.onload=()=>{
    if(layout) r.image=attackTexture(image,layout,document.createElement('canvas'));
    r.ready=true;resolve(true);
   };
   image.onerror=()=>{r.failed=Date.now();resolve(false);};
   image.src=url;
  });
  r.loaded=layout ? prepareAtlas(url,layout).then(sheet=>{
    if(!sheet)return load();
    r.image=sheet;r.ready=true;
    return true;
  }) : load();
 }
 return r;
}
function imageFor(src){
 const r=imageRecord(src);
 return r.ready?r.image:null;
}
export function poseFrame(elapsed,frames,durations,loop=false){
 const total=durations.reduce((a,b)=>a+b,0);let t=Math.max(0,elapsed);
 if(loop)t%=total;else if(t>=total)return frames.at(-1);
 for(let i=0;i<frames.length;i++){if(t<durations[i])return frames[i];t-=durations[i];}
 return frames.at(-1);
}
/** The record of `key` for `mode`: a sheet of its own (`<key>:<mode>`, e.g. foe:mob-pret:heavy) first, else the shared sheet `<key>`. */
export function poseRecord(catalog,key,mode){
 const rec=catalog&&(catalog[key+':'+mode]||catalog[key]);
 if(mode!=='charge'||!rec||rec.modes.charge)return rec;
 // Inherit the original body height, cell size and foot anchor for each outfit.
 const src=key.startsWith('yama:') ? rec.src.replace('sword-hurt.webp','charge.webp')
   : key.endsWith(':plerng') ? rec.src.replace('plerng.webp','plerng-charge.webp') : null;
 if(!src||src===rec.src)return null;
 return catalog[key+':charge']={...rec,src,cols:3,rows:2,modes:{charge:CHARGE_ANIMATION}};
}
function recordFor(key,mode){return poseRecord(loadPoseCatalog(),key,mode);}
export async function warmAnimatedSprite(key,mode){
 if(key.startsWith('yama:')&&['hurt','charge','ko'].includes(mode))warmForge(key.slice(5),mode);
 const rec=poseRecord(await whenPoseCatalogReady(),key,mode);
 if(!rec?.modes?.[mode])return false;
 const r=imageRecord(rec.src),ok=await r.loaded;
 if(ok)await warmHeldPicture(r.image);   // FB6 BA2: decoded before the blow, not at it
 return ok;
}
/** FB8 FT1 (owner, 23 Dec: "the blow is not shown"): a blow is played cell by cell. The clock says where it should be, but a late frame moves on by ONE cell
 *  at most and every cell stays at least STEP_MS - so a stutter (or a repaint that rebuilds the canvas) can delay the contact cell, never skip it.
 *  `memo` belongs to the blow and survives repaints. */
export const STEP_MS=50;
export function steppedFrame(memo,elapsed,anim,now){
 let due=0,t=Math.max(0,elapsed);
 while(due<anim.durations.length-1&&t>=anim.durations[due])t-=anim.durations[due++];
 if(memo.i==null){memo.i=0;memo.at=now;}
 else if(due>memo.i&&now-memo.at>=Math.min(STEP_MS,anim.durations[memo.i])){memo.i++;memo.at=now;}
 return anim.frames[memo.i];
}
/** the decoded sheet of a record, or null while it is still loading */
export const poseSheet=rec=>imageFor(rec.src);
// A caster may have its own timing and need the exact same cell for a moving FX anchor.
export function drawAnimatedSprite(ctx,key,mode,x,y,h,elapsed,face=1,poseCell){
 const rec=recordFor(key,mode),anim=rec?.modes?.[mode];if(!anim)return false;
 const image=imageFor(rec.src);if(!image)return false;
 const frame=poseCell??poseFrame(elapsed,anim.frames,anim.durations,!!anim.loop),s=h/rec.bodyHeight;
 ctx.save();ctx.translate(x,y);ctx.scale(face<0?-1:1,1);
 ctx.drawImage(heldPicture(image),(frame%rec.cols)*rec.frameWidth,Math.floor(frame/rec.cols)*rec.frameHeight,rec.frameWidth,rec.frameHeight,
  -rec.anchor[0]*s,-rec.anchor[1]*s,rec.frameWidth*s,rec.frameHeight*s);ctx.restore();return true;
}
export function bossSpriteKey(src,zone,controlled=false){
 const base=src.split(/[?#]/)[0].split('/').at(-1).replace(/\.(png|webp)$/,'');
 if(controlled){
  if(base==='guard-vanhelsing-west')return 'crew:west:guard';
  const crew=base.match(/^crew-(guard|taan|plerng|kan|boon|dam|nira)(?:-(th|asia|west))?(?:-v\d+|-f)?$/);
  if(crew)return `crew:${crew[2]||zone}:${crew[1]}`;
 }
 const leader=base.match(/^leader-(th|asia|west|cyberhell)-possessed$/);if(leader)return `boss:${leader[1]}:leader-possessed`;
 const m=base.match(/^(hero-boss|zone-boss|boss-frontier|boss-tester)(?:-(th|asia|west|cyberhell))?(?:-v\d+)?$/);
 return m?`boss:${m[2]||zone}:${m[1]}`:null;
}
function restoreStanding(a){
 a.canvas.style.display='none';a.image.style.opacity=a.opacity;
 a.root.dataset.poseMode='idle';delete a.root.dataset.poseFrame;delete a.root.dataset.poseKey;
 a.settled=true;
}
/** entries: {root, key, mode, startedAt}. One RAF per arena, stopped as soon as the arena is replaced. */
export async function mountCombatSprites(stage,entries,afterDraw){
 if(!stage?.isConnected||stage.dataset.combatAtlasMounted)return;
 stage.dataset.combatAtlasMounted='true';
 const actors=(await Promise.all(entries.filter(e=>e.key&&e.root).map(async e=>{
  const image=e.root.querySelector(':scope > img:not(.fx)');if(!image)return null;
  if(image.complete&&!image.naturalWidth)return null;
  const bounds=await battleSpriteRect(image).catch(()=>null);if(!bounds||!stage.isConnected)return null;
  const rr=e.root.getBoundingClientRect(),canvas=document.createElement('canvas');canvas.className='combat-pose-atlas';
  Object.assign(canvas.style,{position:'absolute',pointerEvents:'none',zIndex:'3',maxWidth:'none',maxHeight:'none',transform:'none'});

  return {...e,image,canvas,opacity:image.style.opacity,foot:{x:(bounds.l+bounds.r)/2-rr.left,y:bounds.b-rr.top,h:bounds.b-bounds.t}};
 }))).filter(Boolean);
 if(!stage.isConnected)return;
 for(const a of actors)if(!a.standingOnly)a.root.appendChild(a.canvas);
 // Change a single atlas on a fitted formation. A character without idle
 // frames (Musashi) keeps the standing picture until his first drawn move.
 stage._playPose=(image,pose)=>{
  const actor=actors.find(a=>a.image===image);
  const rec=recordFor(pose.key,pose.mode);
  if(!actor || !rec?.modes?.[pose.mode] || !imageFor(rec.src))return false;
  if(actor.standingOnly)actor.root.appendChild(actor.canvas);
  Object.assign(actor,pose,{standingOnly:false,settled:false,lastFrame:-1});
  return true;
 };
 stage._combatResize=async()=>{
  await Promise.all(actors.map(async a=>{
   const bounds=await battleSpriteRect(a.image).catch(()=>null);if(!bounds||!stage.isConnected)return;
   const rr=a.root.getBoundingClientRect();a.foot={x:(bounds.l+bounds.r)/2-rr.left,y:bounds.b-rr.top,h:bounds.b-bounds.t};
  }));
 };
 const tick=time=>{
  if(!stage.isConnected)return;
  const now=Date.now(), offBeat=time!==undefined && !onBeat(time);
  for(const a of actors){
   if(a.standingOnly)continue;
   if(offBeat && a.mode==='idle' && a.lastFrame>=0 && a.lastFoot===a.foot)continue;   // FPS58: idle poses change on the fight's shared beat
   const rec=recordFor(a.key,a.mode),anim=rec?.modes?.[a.mode];if(!rec||!anim)continue;
   if(a.mode==='hurt'&&now<(a.startedAt||0))continue;   // O2: a hurt pose held back until a cutscene card clears — the stand-up stays meanwhile
   const elapsed=a.elapsed ? a.elapsed() : a.mode==='ko'&&reducedMotion()?1e9:now-(a.startedAt||0);   // reduced motion: the fall is not played, the lying pose is shown at once
   // FA2c: an ENEMY's drawn move (entry.settle = ms to hold its last frame, set only by the arena for foe attack / heavy / group sheets) ends on the last frame and then the enemy
   // goes back to its idle: the idle sheet when it has one, else the standing picture. It used to hold the last frame until the turn's timer ran out (1.5 s after a heavy blow).
   if(a.settled)continue;
   // Borrowed enemy idle poses do not belong to a returning lamp helper.
   if(a.returnToStand&&elapsed>=anim.durations.reduce((x,y)=>x+y,0)){
    restoreStanding(a);continue;
   }
   if(a.settle!=null&&a.mode!=='ko'&&!anim.loop&&elapsed>=anim.durations.reduce((x,y)=>x+y,0)+a.settle){
    a.settle=null;
    if(recordFor(a.key,'idle')?.modes?.idle){a.mode='idle';a.startedAt=now;a.lastFrame=-1;}
    else{restoreStanding(a);}
    continue;
   }
   const isYamaHurt=a.mode==='hurt'&&a.key.startsWith('yama:');
   const atlasFrame=a.memo&&!anim.loop?steppedFrame(a.memo,elapsed,anim,now):poseFrame(elapsed,anim.frames,anim.durations,!!anim.loop);
   // A held pose keeps its pixels and placement until the pose or geometry changes.
   const forged=a.key.startsWith('yama:') && ['hurt','charge','ko'].includes(a.mode)
     && forgePose(a.key.slice(5),a.mode,forgeSide(a.face),elapsed,a.weapon);
   const stamp=forged?'forge-'+forged.frame:atlasFrame;
   if((!isYamaHurt || forged) && a.lastFrame===stamp && a.lastFoot===a.foot)continue;
   const width=rec.frameWidth;
   const s=a.foot.h/(a.frameHeights?.[atlasFrame]||rec.frameHeights?.[atlasFrame]||a.bodyHeights?.[a.mode]||rec.bodyHeight),w=width*s,h=rec.frameHeight*s;
   const c=a.canvas.getContext('2d');
   if(a.canvas.width!==width||a.canvas.height!==rec.frameHeight){a.canvas.width=width;a.canvas.height=rec.frameHeight;}
   c.clearRect(0,0,width,rec.frameHeight);
   const yamaHurt=!forged&&isYamaHurt
     &&drawYamaHurt(c,a.key.slice(5),rec.anchor[0],rec.anchor[1],rec.bodyHeight,elapsed,a.face,a.weapon);
   const frame=yamaHurt?yamaHurtFrame(elapsed):stamp;
   if(forged)drawForge(c,forged,rec.anchor[0],rec.anchor[1],rec.bodyHeight);
   else if(!yamaHurt){
    const loadedSheet=imageFor(rec.src);if(!loadedSheet)continue;
    const im=heldPicture(loadedSheet);
    // Re-evaluate after settling to idle and for sheets with mixed directions.
    const face=a.root.dataset.foeId && rec.face==null ? foeAtlasFace(a.key,a.mode,frame) : a.face;
    if(face===-1){c.save();c.translate(width,0);c.scale(-1,1);}
    c.drawImage(im,frame%rec.cols*rec.frameWidth,Math.floor(frame/rec.cols)*rec.frameHeight,rec.frameWidth,rec.frameHeight,0,0,rec.frameWidth,rec.frameHeight);
    if(face===-1)c.restore();
   }
   Object.assign(a.canvas.style,{left:`${a.foot.x-rec.anchor[0]*s}px`,top:`${a.foot.y-rec.anchor[1]*s}px`,width:`${w}px`,height:`${h}px`});
   a.lastFrame=frame;a.lastFoot=a.foot;
   a.image.style.opacity='0';for(const old of a.root.querySelectorAll(':scope > canvas:not(.combat-pose-atlas)'))old.style.opacity='0';a.root.dataset.poseMode=a.mode;a.root.dataset.poseFrame=String(frame);a.root.dataset.poseKey=a.key;
  }
  afterDraw?.();
  stage._battleLight?.syncPose?.();
  nextFormation(tick);
 };
 tick();
}
