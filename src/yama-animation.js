import {decodedRig, warmRig} from './entry-rigs.js';
import {drawForge, forgePose, forgeSide, warmForge} from './yama-forge.js';
import { eventWeaponSuffix } from './data.js';
import { revisedImageUrl } from './asset-preload.js?v=yama-live-20261015';
import {YAMA_POSES} from './yama-pose-assets.js';
import {yamaFit} from './yama-fit.js';
import { drawContactShadow } from './scene-style.js';
import { startupImage } from './town-startup.js';
import { registerGpuCache } from './gpu-budget.js';
import { heldPicture } from './battle-bitmaps.js';
// Production exports of the reviewed ear-v6 / zone outfit animation library.
const DIRECTIONS = ['down', 'left', 'right', 'up'];
const records = new Map();
const durations = Object.freeze({ book:[1000,320,100,480], sword:[1000,240,420,100,100,260], hurt:[100,150,140,160] });
export const yamaAnimationStyle = style => ['th','asia','west','cyberhell'].includes(style) ? style : 'th';
export const yamaAnimationSrc = (style, mode) => `img/yama-animation-v1/${yamaAnimationStyle(style)}/${mode}.webp`;
export function animationFrame(elapsed, timing) {
  let t = Math.max(0,elapsed) % timing.reduce((a,b)=>a+b,0);
  for (let i=0;i<timing.length;i++) { if (t<timing[i]) return i; t-=timing[i]; }
  return 0;
}
function imageRecord(src) {
  let rec=records.get(src);
  if ((!rec || rec.failed && Date.now()-rec.failed>10000) && typeof Image === 'function') {
    const kept=startupImage(src);   // P2: the loading page already fetched and decoded it
    if(kept){rec={im:kept,failed:0};records.set(src,rec);kept.__srcUrl=kept.__srcUrl||src;return rec;}
    const im=new Image();rec={im,failed:0};records.set(src,rec);
    im.onerror=()=>{rec.failed=Date.now();};
    im.src = revisedImageUrl(src);
  }
  return rec;
}
const ready = rec => rec?.im.complete && rec.im.naturalWidth ? rec.im : null;
const loaded = src => ready(imageRecord(src));
const poses = style => YAMA_POSES[yamaAnimationStyle(style)];
export function yamaPoseSrc(style, kind, weapon = null) {
  const src = poses(style)[kind].src;
  return kind === 'combat' ? src.replace('.webp', eventWeaponSuffix(weapon) + '.webp') : src;
}
export function warmCombatRig(style,weapon) {
  if (!weapon) warmForge(yamaAnimationStyle(style),'guard');
  return warmRig('combat',yamaPoseSrc(style,'combat',weapon));
}
function combatRecord(style, weapon) {
  const record = imageRecord(yamaPoseSrc(style, 'combat', weapon));
  return record?.failed && eventWeaponSuffix(weapon) ? imageRecord(poses(style).combat.src) : record;
}

function drawPart(ctx, im, part) {
  const [sx,sy,sw,sh,x,y,w,h,dx=0,dy=0,deg=0] = part;
  if (deg) {
    ctx.save();ctx.translate(dx,dy);ctx.rotate(deg*Math.PI/180);
    ctx.drawImage(im,sx,sy,sw,sh,x,y,w,h);ctx.restore();
  } else ctx.drawImage(im,sx,sy,sw,sh,x+dx,y+dy,w,h);
}

function drawPose(ctx,im,parts,x,y,h,face=1) {
  ctx.save();ctx.translate(x,y);ctx.scale(face < 0 ? -h : h,h);
  for(const part of parts) drawPart(ctx,im,part);
  ctx.restore();
}
// The map book pose has a body and a separately rotated head. Bake that
// composition once per pose and display scale, then move a single sprite.
const bookSprites = new Map();
const BOOK_SPRITE_PIXELS = 4_000_000;
let bookSpritePixels = 0;
registerGpuCache('yama-book-sprites', () => {
  const mb = bookSpritePixels * 4 / 1048576;
  bookSprites.clear();
  bookSpritePixels = 0;
  return mb;
});

function drawBookSprite(ctx, image, parts, x, y, h) {
  // PF6: the room occlusion test samples Yama on a CPU canvas. Handing it the cached (GPU) sprite reads the GPU back and
  // waits for the whole frame queue - about 20 ms, every frame. Compose the pose from the picture there instead.
  if (ctx.getContextAttributes?.()?.willReadFrequently) {
    drawPose(ctx, image, parts, x, y, h);
    return;
  }
  const m = ctx.getTransform?.();
  if (!m || m.b || m.c || !(m.a > 0 && m.d > 0) || typeof document === 'undefined') {
    drawPose(ctx, image, parts, x, y, h);
    return;
  }
  const density = Math.ceil(h * Math.max(m.a, m.d));
  if (density < 16 || density > 384) {
    drawPose(ctx, image, parts, x, y, h);
    return;
  }
  // World-scaled anchor. The atlas poses fit inside these bounds, including
  // the head rotation; use integer raster padding to keep the foot fixed.
  const left = Math.ceil(density * .75), top = Math.ceil(density * 1.25);
  const width = 2 * left, height = top + Math.ceil(density * .25);
  let sprite = bookSprites.get(parts);
  if (sprite) {
    bookSprites.delete(parts);
    bookSpritePixels -= sprite.canvas.width * sprite.canvas.height;
  }
  if (sprite?.image !== image || sprite.density !== density) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const raster = canvas.getContext('2d');
    if (!raster) {
      drawPose(ctx, image, parts, x, y, h);
      return;
    }
    raster.imageSmoothingQuality = 'high';
    drawPose(raster, image, parts, left, top, density);
    sprite = { canvas, image, density };
  }
  bookSprites.set(parts, sprite);
  bookSpritePixels += width * height;
  while (bookSpritePixels > BOOK_SPRITE_PIXELS) {
    const [oldParts, old] = bookSprites.entries().next().value;
    bookSpritePixels -= old.canvas.width * old.canvas.height;
    bookSprites.delete(oldParts);
  }
  const scale = h / density;
  ctx.drawImage(sprite.canvas, x - left * scale, y - top * scale, width * scale, height * scale);
}

/** Keep the movement simulation independent of the number of drawings in a stride. */
export function drawYamaBook(ctx,style,x,y,h,distance,direction,moving,now=performance.now(),shadow=true) {
  const mode=moving?'book-walk':'book-idle';
  const zone=yamaAnimationStyle(style),dir=DIRECTIONS.includes(direction)?direction:'down';
  const kind=moving==='run'?'run':moving?'walk':'idle';
  const phase=moving ? (Math.max(0,distance)%56)/56*(kind==='run'?400:800) : now;
  const pose=forgePose(zone,kind,dir,phase);
  if (pose) {
    if (shadow) drawContactShadow(ctx,x,y,h);
    drawForge(ctx,pose,x,y,h);
    if(ctx.canvas?.dataset)Object.assign(ctx.canvas.dataset,{yamaAnimation:'book-'+kind,yamaFrame:String(pose.frame+1),yamaDirection:dir,yamaStyle:zone});
    return true;
  }
  const book=poses(style).book, bitmap=decodedRig('book',book.src);
  const record=bitmap ? null : imageRecord(book.src), im=bitmap || ready(record);
  const row=Math.max(0,DIRECTIONS.indexOf(direction));
  const frame=moving?Math.floor(Math.max(0,distance)/7)%8:animationFrame(now,durations.book);
  if (im) {
    if (shadow) drawContactShadow(ctx,x,y,h);
    drawBookSprite(ctx,im,book.clips[(moving?'walk-':'idle-')+DIRECTIONS[row]][frame],x,y,h);
  } else {
    const sheet=record?.failed && loaded(yamaAnimationSrc(style,mode));
    if (!sheet) return false;
    const fit=yamaFit(style).book[row],scale=h/fit.height;
    const footX=moving?fit.walkFootX:fit.footX,footY=moving?fit.walkFootY:fit.footY;
    if (shadow) drawContactShadow(ctx,x,y,h);
    ctx.drawImage(sheet,frame*320,row*480,320,480,x-footX*scale,y-footY*scale,320*scale,480*scale);
  }
  if(ctx.canvas?.dataset)Object.assign(ctx.canvas.dataset,{yamaAnimation:mode,yamaFrame:String(frame+1),yamaDirection:DIRECTIONS[row],yamaStyle:yamaAnimationStyle(style)});
  return true;
}
/** Frames are redrawn poses; keep one scale and foot anchor, with no breathing deformation. */
export const swordIdleFrame = elapsed => animationFrame(elapsed,durations.sword);
export function drawYamaSwordIdle(ctx,style,x,y,h,elapsed=performance.now(),face=1,weapon=null) {
  style=yamaAnimationStyle(style);
  if(drawForge(ctx,forgePose(style,'guard',forgeSide(face),elapsed,weapon),x,y,h))return true;
  const frame=swordIdleFrame(elapsed);
  const combat=poses(style).combat;
  const rig=decodedRig('combat',yamaPoseSrc(style,'combat',weapon));
  const record=rig ? null : combatRecord(style,weapon), image=rig || ready(record);
  if (image) {
    drawPose(ctx,heldPicture(image),[combat.clips.idle[frame]],x,y,h,face);
    return true;
  }
  const im=record?.failed && loaded(yamaAnimationSrc(style,'sword-idle'));if(!im)return false;
  const fit=yamaFit(style).sword,scale=h/fit.height;
  ctx.save();ctx.translate(x,y);ctx.scale(face<0?-1:1,1);
  ctx.drawImage(im,frame*640,0,640,640,-fit.footX*scale,-fit.footY*scale,640*scale,640*scale);ctx.restore();
  return true;
}

export function yamaHurtFrame(elapsed) {
  return animationFrame(Math.min(elapsed,549),durations.hurt);
}
export function drawYamaHurt(ctx,style,x,y,h,elapsed,face=1,weapon=null) {
  if(drawForge(ctx,forgePose(yamaAnimationStyle(style),'hurt',forgeSide(face),elapsed,weapon),x,y,h))return true;
  const combat=poses(style).combat;
  const im=decodedRig('combat',yamaPoseSrc(style,'combat',weapon)) || ready(combatRecord(style,weapon));
  if (!im) return false;
  drawPose(ctx,heldPicture(im),[combat.clips.hurt[yamaHurtFrame(elapsed)]],x,y,h,face);
  return true;
}

function sampleTrack(keys,time,fallback) {
  if (!keys.length) return fallback;
  const i=keys.findIndex(key=>key[0]>time);
  if (i<0) return keys.at(-1).slice(1);
  if (!i) return keys[0].slice(1);
  const [before,...a]=keys[i-1], [after,...b]=keys[i];
  return a.map((v,k)=>v+(b[k]-v)*(time-before)/(after-before));
}

export function warmYamaTea(style) {
  return !!loaded(poses(style).tea.src);
}

export const yamaTeaSleepOffset = style => poses(style).tea.sleepHalfHeight;

export function drawYamaTea(ctx,style,mode,x,y,h,elapsed=0,face=1,direction=forgeSide(face)) {
  const pose=forgePose(yamaAnimationStyle(style),mode,direction,elapsed);
  if (pose && mode==='sit') drawContactShadow(ctx,x,y-h*.018,h);
  if(drawForge(ctx,pose,x,y,h))return true;
  const tea=poses(style).tea,im=loaded(tea.src);
  if (!im) return false;
  const clip=tea.clips[mode];
  const time=mode==='sit'||mode==='sleep' ? Math.max(0,elapsed)%2800 : Math.max(0,elapsed);
  const name=clip.poses.findLast(key=>key[0]<=time)[1];
  const [sx,sy]=sampleTrack(clip.scale,time,[1,1]);
  const [lift]=sampleTrack(clip.lift,time,[0]);
  ctx.save();ctx.translate(x,y-h*lift);ctx.scale(face<0?-h*sx:h*sx,h*sy);
  drawPart(ctx,im,tea.parts[name]);
  ctx.restore();
  return true;
}
