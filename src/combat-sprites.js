// Drawn pose atlases share fixed feet and isotropic scale. Existing sprites remain measurable fallbacks.
import {revisedImageUrl} from './asset-preload.js';
import {battleSpriteRect} from './battle-scale.js?v=battle-anchor-20261012-k2-l2';
import {drawYamaHurt,yamaHurtFrame} from './yama-animation.js?v=20261015-live-v1';
import {CHARGE_ANIMATION} from './battle-dash.js';
import {foeAtlasFace} from './battle-facing.js';
import {withNiraFoePoses} from './nira-foe-pose.js';
import {heldPicture} from './battle-bitmaps.js';

/** Share one pose catalog between contact timing, KO selection and drawing. */
let poseCatalog = null, poseRequest = null, poseFailedAt = -Infinity;
export function whenPoseCatalogReady() {
  if (!poseRequest && Date.now() - poseFailedAt >= 10000 && typeof fetch === 'function') {
    poseRequest = fetch('img/combat-animation-v1/manifest.json?v=night-v1-p9-f4b-ko-c-fb3t2-c9-b1art-guanyu-thrust-atlas-edges-dec10-ko-pgc-pg2-pg3-pg4-pg5-pg6-pg7-pg8-pg9-fc6e6f287b')
      .then(r => {
        if (!r.ok) throw new Error(`Pose catalog HTTP ${r.status}`);
        return r.json();
      })
      .then(j => {
        const poses = withNiraFoePoses(j.sprites);
        // Kuro holds the log with both hands. Skip the clipped step, keeping contact at 290 ms.
        const kuro = poses['crew:asia:dam'];
        if (kuro) {
          poses['crew:asia:dam:idle'] = {...kuro, modes:{idle:{frames:[0,5], durations:[1150,350], loop:true}}};
          poses['crew:asia:dam'] = {...kuro, modes:{...kuro.modes, attack:{frames:[0,1,3,4,5], durations:[100,190,120,100,140]}}};
        }
        return poseCatalog = poses;
      })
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
  r.loaded=new Promise(resolve=>{
   image.onload=()=>{r.ready=true;resolve(true);};
   image.onerror=()=>{r.failed=Date.now();resolve(false);};
  });
  image.src=revisedImageUrl(src);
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
 const rec=poseRecord(await whenPoseCatalogReady(),key,mode);
 if(!rec?.modes?.[mode])return false;
 const r=imageRecord(rec.src),ok=await r.loaded;
 if(ok)heldPicture(r.image);   // FB6 BA2: decoded before the blow, not at it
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
  e.root.appendChild(canvas);
  return {...e,image,canvas,opacity:image.style.opacity,foot:{x:(bounds.l+bounds.r)/2-rr.left,y:bounds.b-rr.top,h:bounds.b-bounds.t}};
 }))).filter(Boolean);
 stage._combatResize=async()=>{
  await Promise.all(actors.map(async a=>{
   const bounds=await battleSpriteRect(a.image).catch(()=>null);if(!bounds||!stage.isConnected)return;
   const rr=a.root.getBoundingClientRect();a.foot={x:(bounds.l+bounds.r)/2-rr.left,y:bounds.b-rr.top,h:bounds.b-bounds.t};
  }));
 };
 const tick=()=>{
  if(!stage.isConnected)return;
  const now=Date.now();
  for(const a of actors){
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
   if(!isYamaHurt && a.lastFrame===atlasFrame && a.lastFoot===a.foot)continue;
   // Sysop's thrust is already cut at x=19 inside cell 3. Restore the rear
   // cable and boot from the preceding stance, leaving the blade and feet anchored.
   const pad=a.key==='crew:cyberhell:taan' && a.mode==='attack' && atlasFrame===3 ? 48 : 0;
   const width=rec.frameWidth+2*pad;
   const s=a.foot.h/(a.frameHeights?.[atlasFrame]||a.bodyHeights?.[a.mode]||rec.bodyHeight),w=width*s,h=rec.frameHeight*s;
   const c=a.canvas.getContext('2d');
   if(a.canvas.width!==width||a.canvas.height!==rec.frameHeight){a.canvas.width=width;a.canvas.height=rec.frameHeight;}
   c.clearRect(0,0,width,rec.frameHeight);
   const yamaHurt=isYamaHurt
     &&drawYamaHurt(c,a.key.slice(5),rec.anchor[0],rec.anchor[1],rec.bodyHeight,elapsed,a.face,a.weapon);
   const frame=yamaHurt?yamaHurtFrame(elapsed):atlasFrame;
   if(!yamaHurt){
    const loadedSheet=imageFor(rec.src);if(!loadedSheet)continue;
    const im=heldPicture(loadedSheet);
    // Re-evaluate after settling to idle and for sheets with mixed directions.
    const face=a.root.dataset.foeId && rec.face==null ? foeAtlasFace(a.key,a.mode,frame) : a.face;
    if(face===-1){c.save();c.translate(width,0);c.scale(-1,1);}
    if(pad){
     const prev=2*rec.frameWidth;
     c.drawImage(im,prev,260,64,58,pad-39,270,64,58);
     c.drawImage(im,prev,366,74,124,pad-46,363,74,124);
    }
    c.drawImage(im,frame%rec.cols*rec.frameWidth,Math.floor(frame/rec.cols)*rec.frameHeight,rec.frameWidth,rec.frameHeight,pad,0,rec.frameWidth,rec.frameHeight);
    if(face===-1)c.restore();
   }
   Object.assign(a.canvas.style,{left:`${a.foot.x-(rec.anchor[0]+pad)*s}px`,top:`${a.foot.y-rec.anchor[1]*s}px`,width:`${w}px`,height:`${h}px`});
   a.lastFrame=frame;a.lastFoot=a.foot;
   a.image.style.opacity='0';for(const old of a.root.querySelectorAll('canvas:not(.combat-pose-atlas)'))old.style.opacity='0';a.root.dataset.poseMode=a.mode;a.root.dataset.poseFrame=String(frame);a.root.dataset.poseKey=a.key;
  }
  afterDraw?.();
  requestAnimationFrame(tick);
 };
 tick();
}
