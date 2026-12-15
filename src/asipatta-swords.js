// L4a: zone-lit raster swords; tip coordinates match the previous planted props.
const ZONES = ['th', 'asia', 'west', 'cyberhell'];
const cache = new Map();
export function plantedSwordSources(zone = 'th') {
  const z = ZONES.includes(zone) ? zone : 'th';
  return [1, 2].map(n => `img/asipatta-l4a/${z}-sword-${n}-l4a.webp`);
}
function readySword(src) {
  let image = cache.get(src);
  if (!image) {
    image = new Image();
    image.src = new URL(`../${src}`, import.meta.url).href;
    cache.set(src, image);
  }
  return image.complete && image.naturalWidth ? image : null;
}
// Local tip offsets, height and tilt, inside each of the three Thai stone slabs.
const innerBlades = [
  [-.036, -.009, .118, -.28], [-.014, -.020, .134, -.035],
  [ .013, -.006, .124,  .02], [ .036, -.018, .105,  .26],
];
export function drawPlantedSwords(ctx, x, y, u, zone = 'th') {
  if (typeof Image === 'undefined') return;
  const plant = (image, dx, dy, height, angle) => {
    if (!image) return;
    const h = u * height, w = h * image.naturalWidth / image.naturalHeight;
    ctx.save();
    ctx.translate(x + dx * u, y + dy * u);
    ctx.rotate(angle);
    ctx.drawImage(image, -w / 2, -h, w, h);
    ctx.restore();
  };
  if (zone === 'th') {
    const blade = readySword('img/asipatta-f4c/sword.webp');
    for (const placement of innerBlades) plant(blade, ...placement);
  }
  plantedSwordSources(zone).forEach((src, i) => {
    const side = i === 0 ? -1 : 1;
    plant(readySword(src), side * .065, .005, .165, side * .22);
  });
}
