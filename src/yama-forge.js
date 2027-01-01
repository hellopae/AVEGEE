// Cropped AVEGEE frames from Agent Sprite Forge. Every offset is relative to
// the same ground anchor. Retain the existing renderers while a sheet decodes.
import { decodedArt } from './decoded-art.js';
import { registerGpuCache } from './gpu-budget.js';

const enabled = typeof window !== 'undefined' && typeof fetch === 'function' &&
  new URLSearchParams(globalThis.location?.search).get('forge') !== '0';
const styles = new Set(['th','asia','west','cyberhell']);
const indexes = new Map(), sheets = new Map();
const budget = 20_000_000; // decoded pixels, across all outfits
let pixels = 0;
function drop(id) {
  const entry = sheets.get(id);
  if (!entry) return;
  sheets.delete(id);
  pixels -= entry.area;
  entry.image?.close?.();
}
registerGpuCache('yama-forge', keep => {
  const before = pixels;
  for (const [id, entry] of sheets) if (entry.zone !== keep) drop(id);
  return (before-pixels)*4/1048576;
});
export function warmForge(zone, action) {
  if (!enabled || !styles.has(zone)) return;
  const id = zone+'/'+action;
  const prev = sheets.get(id);
  if (prev) return prev.pending;
  const root = 'img/yama-forge/'+zone+'/';
  if (!indexes.has(zone)) indexes.set(zone,fetch(root+'index.json?v=stride8').then(r=>{
    if (!r.ok) throw Error('atlas');
    return r.json();
  }).catch(()=>null));
  const entry = {zone,area:0};
  sheets.set(id,entry);
  entry.pending = indexes.get(zone).then(async index=>{
    const meta = index?.[action];
    if (!meta || sheets.get(id)!==entry) return;
    const revision = '?v='+(meta.revision || 'stride8');
    const image = await decodedArt(root+action+'.webp'+revision);
    if (sheets.get(id)!==entry || (image.width||image.naturalWidth)!==meta.w ||
        (image.height||image.naturalHeight)!==meta.h) { image.close?.(); return; }
    entry.area = meta.w*meta.h;
    pixels += entry.area;
    entry.meta = meta;
    entry.image = image;
    for (const [key,item] of sheets) {
      if (pixels<=budget) break;
      if (key!==id && item.image) drop(key);
    }
  }).catch(()=>{}); // An older offline install can still draw from the original sheets.
  return entry.pending;
}
export function forgeFrame(meta,elapsed) {
  const a=meta.durations;
  let t=Math.max(0,elapsed);
  if (meta.loop) t%=a.reduce((x,y)=>x+y,0);
  for (let i=0;i<a.length;i++) {
    if (t<a[i]-1e-6) return i;
    t-=a[i];
  }
  return a.length-1;
}
export function forgePose(zone,action,direction,elapsed,weapon=null) {
  if (!enabled || weapon) return null;
  const id=zone+'/'+action;
  const entry=sheets.get(id);
  if (!entry?.image) { warmForge(zone,action); return null; }
  const list=entry.meta.clips[direction];
  if (!list) return null;
  sheets.delete(id); sheets.set(id,entry);
  const frame=forgeFrame(entry.meta,elapsed);
  return {image:entry.image,res:entry.meta.res,frame,rect:entry.meta.frames[list[frame]],meta:entry.meta};
}
export function drawForge(ctx,pose,x,y,height) {
  if (!pose) return false;
  const [sx,sy,w,h,l,t]=pose.rect,scale=height/pose.res;
  ctx.drawImage(pose.image,sx,sy,w,h,x+l*scale,y+t*scale,w*scale,h*scale);
  return true;
}
export const forgeSide=face=>face<0?'left':'right';
