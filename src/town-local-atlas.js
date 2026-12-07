// Locally packaged, pre-lit Thai terrain. Both layers use the same world coordinates.
import {getGraphicsMode, localMac} from './graphics-setting.js';
import {TOWN_SIZE} from './town-layout.js?v=k1d';

let layers, loading, failed=false;
export function useLocalAtlas(zone, terrain) {
  return !failed && localMac && getGraphicsMode()==='performance' && zone==='th' &&
    terrain.dir==='img/map-zone1/v7r/';
}
export function loadLocalAtlas() {
  if (!loading) {
    const read=async name=>{
      const image=new Image();
      image.decoding='async';
      image.src='img/map-zone1/v7r/local-atlas-v1/'+name+'.webp';
      await image.decode();
      return image;
    };
    loading=Promise.all([read('terrain'),read('terrain-glow')])
      .then(images=>{layers=images;return true;},()=>{failed=true;return false;});
  }
  return loading;
}
export function drawLocalAtlas(ctx, rect, time, reduced) {
  if (!layers) return false;
  const [x,y,w,h]=rect;
  if (w<=0 || h<=0) return false;
  function draw(image) {
    ctx.save();
    ctx.scale(TOWN_SIZE.w/image.naturalWidth,TOWN_SIZE.h/image.naturalHeight);
    ctx.drawImage(image,0,0);
    ctx.restore();
  }
  ctx.save();
  ctx.beginPath(); ctx.rect(x,y,w,h); ctx.clip();
  ctx.imageSmoothingQuality='low';
  draw(layers[0]);
  ctx.globalCompositeOperation='screen';
  ctx.globalAlpha=reduced?.10:.13+.035*Math.sin(time/510)+.015*Math.sin(time/173);
  draw(layers[1]);
  ctx.restore();
  return true;
}
