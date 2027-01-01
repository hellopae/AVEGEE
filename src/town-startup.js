import {imageBytes,fetchWithTimeout} from './asset-preload.js?v=yama-live-20261015';
import {Z4_POLE_ART} from './z4-pole-art.js';
// Small first-frame bundle shared by the preload gate and canvas renderers.
// Keep decoded exterior sprites, not rooms, cutscenes or terrain chunks.
import { townSkinOf, ZONE1_TOWN_ART } from './zone-skin.js';
import { themeArt, THEME_STATIONS } from './theme-assets.js';
const decoded = new Map();
export function townStartupAssets(zone) {
  const skin = townSkinOf(zone);
  if (!skin) return [];
  return [...new Set([
    ...(zone==='cyberhell'?[Z4_POLE_ART]:[]),
    ...Object.values({...ZONE1_TOWN_ART, ...skin.art}),
    ...THEME_STATIONS.map(k => themeArt(`st-${k}`, zone)),
    themeArt('town-house-th', zone), themeArt('town-waterfall-th', zone),
    `img/food-art/canteen-${zone}.webp`,
  ].filter(Boolean))];
}
export const startupImage = url => decoded.get(url) || null;
export function retainStartupImage(url, image) {
  if (image) decoded.set(url, image);
}
export function withTownStartupAssets(tiers, zone) {
  const urls = townStartupAssets(zone), own = new Set(urls);
  return {
    critical:[...new Set([...tiers.critical, ...urls])],
    background:tiers.background.filter(url => !own.has(url)),
    late:tiers.late.filter(url => !own.has(url)),
  };
}

// CPU masks for collision and shadows. Canvas can decode a WebP again on
// readback, even after HTMLImageElement.decode(). Keep the two exact square
// samples and a small silhouette, never the full-resolution bitmap.
const samples = new WeakMap();
export function townSample(image,size) {
  return samples.get(image)?.[size] || image;
}
export function prepareTownSamples(url,image) {
  if (!/\/(?:st-|house-|town-(?:house|tree|judgment|lamp)|tree-|prop-|torch-|canteen-)/.test(url) ||
      typeof createImageBitmap !== 'function' || typeof OffscreenCanvas !== 'function') return;
  return buildSamples(image);
}
async function buildSamples(image) {
  let bitmap, request;
  try {
    if (image.src.startsWith('blob:')) {
      const blob = await imageBytes(image);
      if (!blob) return;
      bitmap = await createImageBitmap(blob);
    } else {
      if (globalThis.location?.protocol === 'file:') return;
      request = await fetchWithTimeout(image.src,{cache:'force-cache'},2500);
      if (!request.response.ok) return;
      bitmap = await createImageBitmap(await request.response.blob());
    }
    if (bitmap.width !== image.naturalWidth || bitmap.height !== image.naturalHeight) return;
    const scale = 192 / Math.max(bitmap.width,bitmap.height);
    function sample(w,h) {
      const cv = new OffscreenCanvas(w,h);
      const ctx = cv.getContext('2d',{willReadFrequently:true});
      if (w !== h || w === 192) ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(bitmap,0,0,w,h);
      return cv;
    }
    samples.set(image,{
      72:sample(72,72), 96:sample(96,96),
      192:sample(Math.max(2,Math.ceil(bitmap.width*scale)),Math.max(2,Math.ceil(bitmap.height*scale)))
    });
  } catch { /* Local assets and older engines use the original picture. */ }
  finally { request?.release(); bitmap?.close?.(); }
}
