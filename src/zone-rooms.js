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
onActiveTownZone(zone=>{ if (resident?.zone!==zone) resident=null; });
export const residentRoom = url => resident?.images.get(url);
export function roomStats() {
  const images = resident?.images ?? new Map();
  return {zone:resident?.zone, ready:images.size, bytes:[...images.values()]
    .reduce((n,i)=>n+i.naturalWidth*i.naturalHeight*4,0)};
}
export async function prepareRooms(zone, progress) {
  if (resident?.zone !== zone) {
    const images = new Map();
    const queue = createAssetQueue(async url=>{
      if (resident?.images!==images) return;
      const image=await loadImage(url);
      if (resident?.images===images) images.set(url,image);
    }, 2);
    resident = {zone,images,queue};
  }
  const {queue} = resident;
  return queue.run(queue.missing(zoneRooms(zone)),progress);
}
