import {warmRig,releaseRig} from './entry-rigs.js';
import {YAMA_POSES} from './yama-pose-assets.js';
import {prepareFluidSheets,setFluidBackdrop} from './scene-fluid-fx.js';
import {decodedArt} from './decoded-art.js';
import {findLights} from './room-lights.js';
import {onActiveTownZone} from './zone-skin.js';
import {WIDE_ROOM_ART} from './room-art-assets.js?v=minigame-review-20261011-j4-n1';
import {teaBackground} from './tea-recovery.js';
import {createAssetQueue, loadImage} from './asset-preload.js';

// These paintings and the matching staircase must switch together.
export function canteenPreview(zone,search=globalThis.location?.search) {
  return (zone==='west'||zone==='cyberhell') && new URLSearchParams(search).get('blockout')==='1';
}
export function roomBackground(zone, key, search) {
  if (key === 'canteen' && canteenPreview(zone,search)) return `img/food-art/interior-${zone}-v1.webp`;
  if (key === 'canteen' && zone === 'asia') return 'img/food-art/interior-asia-v1.webp';
  if (key === 'canteen') return zone === 'th' ? 'img/food-art/interior-th.webp' : 'img/food-art/interior.webp';
  if (key === 'tea') return teaBackground(zone);
  return WIDE_ROOM_ART[zone]?.[key]?.image;
}
export const zoneRooms = zone => [...Object.keys(WIDE_ROOM_ART[zone] || {}),'tea','canteen']
  .map(key=>roomBackground(zone,key));

let resident;
function releaseRooms() {
  if (resident?.zone === 'cyberhell') releaseRig('book');
  resident?.releaseFluid?.();
  if (resident?.effects) for (const image of resident.images.values()) setFluidBackdrop(image,null);
  for (const image of resident?.effects?.values() || []) image.close?.();
  resident = null;
}
onActiveTownZone(zone=>{ if (resident?.zone!==zone) releaseRooms(); });
export const residentBackdrop = url => resident?.effects?.get(url);
export const residentRoom = url => resident?.images.get(url) || resident?.effects?.get(url);
export function roomStats() {
  const images = resident?.images ?? new Map();
  return {zone:resident?.zone, ready:images.size, bytes:[...images.values()]
    .reduce((n,i)=>n+i.naturalWidth*i.naturalHeight*4,0)};
}
export async function prepareRooms(zone, progress) {
  if (resident?.zone !== zone) {
    releaseRooms();
    const images = new Map();
    const queue = createAssetQueue(async url=>{
      if (resident?.images!==images) return;
      const image=await loadImage(url);
      if (resident?.images!==images) return;
      images.set(url,image);
      if (resident.effects && url === roomBackground(zone,'lan')) {
        findLights(image,zone,'cyberhell-lan');
        // Keep the DOM picture for size and weather. The backdrop needs a
        // decoded source even if Chromium evicts the image before entry.
        if (typeof createImageBitmap === 'function') {
          createImageBitmap(image).then(bitmap=>{
            if (resident?.images === images) {
              resident.effects.set(url,bitmap);
              setFluidBackdrop(image,bitmap);
            }
            else bitmap.close?.();
          }).catch(()=>{});
        }
      }
    }, 2);
    resident = {zone,images,queue};
    // The yard paints these two sheets together on the very first frame.
    // Keep them with the active zone, outside the mandatory room count.
    if (zone === 'cyberhell' && new URLSearchParams(globalThis.location?.search).get('blockout') === '1') {
      void warmRig('book',YAMA_POSES.cyberhell.book.src);
      resident.releaseFluid = prepareFluidSheets(roomBackground(zone,'lan'),true);
      const effects = resident.effects = new Map();
      for (const src of ['img/rooms-wide/cyberhell-lan-hearths-v1.webp','img/rooms-wide/th-flames-v1.webp']) {
        decodedArt(src).then(image => {
          if (resident?.effects === effects) effects.set(src,image);
          else image.close?.();
        }).catch(()=>{}); // bgOf will retry if this optional warm-up failed
      }
    }
  }
  const {queue} = resident;
  return queue.run(queue.missing(zoneRooms(zone)),progress);
}
