// card-backdrop.js — FPS55 (owner 1 Jan: the hearing stutters in High Resolution). The dossier cards of the interrogation page blurred
// whatever lay behind them with backdrop-filter, again on every frame (Intel UHD 630: 25 fps, 40 without it). The cards are 92.5% opaque
// and what lies behind them is a still painting with its lamps, so that picture is blurred ONCE and laid under each card's tint.
// While the camera moves, or when a figure stands behind a card, the card keeps the live CSS blur.
import { sceneBackgroundBox } from './scene-atmosphere.js';
import { heldArt } from './decoded-art.js';
import { registerGpuLossReset } from './gpu-budget.js';

export const CARD_BLUR = 3;        // the CSS px of .hud-card{backdrop-filter:blur(3px)}
export const SNAPSHOT_SCALE = .5;  // pixels of the snapshot per CSS px: the picture is blurred anyway
const LAYERS = ':scope > canvas.scene-atmosphere-ground, :scope > canvas.bl-steady, :scope > canvas.bl-fire';
const SHEET = `.trial-comment8.card-still .hud-card[data-still]{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;
  background:linear-gradient(var(--still-tint),var(--still-tint)) border-box,
    var(--still-scrim) var(--still-x) var(--still-y)/var(--still-w) var(--still-h) no-repeat border-box,
    var(--still-url) var(--still-x) var(--still-y)/var(--still-w) var(--still-h) no-repeat border-box!important}`;

const cache = new Map();     // `${painting}|${W}x${H}` -> { url, layers }; two entries at most
let styled = false;
// a picture composed while the graphics card was lost may be blank: after a loss every one is made again
registerGpuLossReset('card-backdrop', () => { for (const { url } of cache.values()) URL.revokeObjectURL(url); cache.clear(); });

function mountStyle() {
  if (styled) return;
  styled = true;
  const sheet = document.createElement('style');
  sheet.textContent = SHEET;
  document.head.append(sheet);
}

const layersOf = world => [...world.querySelectorAll(LAYERS)].filter(el =>
  !el.hidden && el.width > 1 && !(world.classList.contains('scene-weather-off') && el.classList.contains('scene-atmosphere-ground')));

/** The picture behind the cards, drawn as the page draws it (same cover box, same blend of every light layer), then blurred. */
function snapshot(world, image, W, H) {
  const s = SNAPSHOT_SCALE, make = () => {
    const c = document.createElement('canvas');
    c.width = Math.round(W * s); c.height = Math.round(H * s);
    return [c, c.getContext('2d')];
  };
  const [sharp, ctx] = make();
  const style = getComputedStyle(world), box = sceneBackgroundBox(W, H, image.naturalWidth || image.width, image.naturalHeight || image.height, style.backgroundPosition);
  ctx.fillStyle = style.backgroundColor;
  ctx.fillRect(0, 0, sharp.width, sharp.height);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, box.x * s, box.y * s, box.w * s, box.h * s);
  for (const el of layersOf(world)) {
    const blend = el.dataset.blend || (el.classList.contains('scene-atmosphere-ground') ? 'normal' : 'color-dodge');
    ctx.globalCompositeOperation = blend === 'normal' ? 'source-over' : blend;
    ctx.globalAlpha = el.style.opacity === '' ? 1 : Number(el.style.opacity);
    ctx.drawImage(el, (parseFloat(el.style.left) || 0) * s, (parseFloat(el.style.top) || 0) * s,
      (parseFloat(el.style.width) || W) * s, (parseFloat(el.style.height) || H) * s);
  }
  const [soft, out] = make();
  out.drawImage(sharp, 0, 0);   // under the blurred copy: a blur reads transparency past the edge and would fade the border
  out.filter = `blur(${CARD_BLUR * s}px)`;
  out.drawImage(sharp, 0, 0);
  return soft;
}

const encode = canvas => new Promise(res => canvas.toBlob(res, 'image/jpeg', .92));

function remember(key, entry) {
  const old = cache.get(key);
  cache.delete(key);
  cache.set(key, entry);
  if (old) setTimeout(() => URL.revokeObjectURL(old.url), 1000);
  while (cache.size > 2) {
    const [first, value] = cache.entries().next().value;
    cache.delete(first);
    URL.revokeObjectURL(value.url);
  }
}

const overlaps = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

/** hud = .trial-comment8, rebuilt by every repaint of the desk; everything here goes with it. */
export function mountCardBackdrop(hud) {
  const world = hud?.querySelector(':scope > .cam-world');
  const src = world?.style.backgroundImage?.match(/url\(["']?(.*?)["']?\)/)?.[1];
  if (!src || typeof ResizeObserver !== 'function' || typeof MutationObserver !== 'function') return;
  if (!('filter' in CanvasRenderingContext2D.prototype)) return;   // WebKit (Steam on a Mac) cannot blur on a canvas: its cards keep the CSS blur
  mountStyle();
  const scrim = hud.querySelector(':scope > .hud-scrim');
  const key = () => `${src}|${world.offsetWidth}x${world.offsetHeight}`;
  const cards = () => [...hud.querySelectorAll('.hud-card')];
  let building = false;

  function place() {
    const entry = cache.get(key());
    // a transformed world = the camera is on the move: the live blur follows it
    if (!entry || world.style.transform) { hud.classList.remove('card-still'); return; }
    const rect = hud.getBoundingClientRect();
    if (!rect.width) return;
    const k = hud.offsetWidth / rect.width;
    const figures = [...hud.querySelectorAll('.cam-stage-box > .fig > img')].map(img => img.getBoundingClientRect());
    const shade = scrim ? getComputedStyle(scrim).backgroundImage : 'none';
    for (const card of cards()) {
      const r = card.getBoundingClientRect();
      if (figures.some(f => f.width && overlaps(f, r))) { delete card.dataset.still; continue; }
      if (!card.dataset.still) {
        const style = getComputedStyle(card);
        if (style.backgroundImage !== 'none') continue;   // a card with art of its own keeps the live blur
        card.style.setProperty('--still-tint', style.backgroundColor);
        card.dataset.still = '1';
      }
      for (const [name, value] of [['--still-x', (rect.left - r.left) * k], ['--still-y', (rect.top - r.top) * k],
        ['--still-w', world.offsetWidth], ['--still-h', world.offsetHeight]]) card.style.setProperty(name, value.toFixed(1) + 'px');
      card.style.setProperty('--still-url', `url("${entry.url}")`);
      card.style.setProperty('--still-scrim', shade === 'none' ? 'linear-gradient(transparent,transparent)' : shade);
    }
    hud.classList.add('card-still');
  }

  async function build() {
    if (building || !hud.isConnected || world.style.transform) return;
    const W = world.offsetWidth, H = world.offsetHeight, id = key();
    if (!(W > 0 && H > 0)) return;
    building = true;
    try {
      const image = await heldArt(src);   // FPS55: a bitmap decoded in the background; drawing an <img> decoded it on the page
      const layers = layersOf(world).length;
      if (!hud.isConnected || world.style.transform || (cache.get(id)?.layers ?? -1) >= layers) return;
      const blob = await encode(snapshot(world, image, W, H));
      if (!blob) return;
      const url = URL.createObjectURL(blob), ready = new Image();
      ready.src = url;
      try { await ready.decode(); } catch (e) { URL.revokeObjectURL(url); throw e; }   // decoded before it goes on the page: no blank card on the swap
      remember(id, { url, layers });
      if (hud.isConnected) place();
    } catch { /* the cards keep the CSS blur */ } finally { building = false; }
  }

  // The lamps are painted on the first frame of the court light, the painted water and lava when their layout has loaded.
  const later = () => { for (const ms of [250, 1500, 4000]) setTimeout(() => { if (hud.isConnected) build(); }, ms); };
  const sizes = new ResizeObserver(() => {
    if (!hud.isConnected) { sizes.disconnect(); camera.disconnect(); return; }
    place();
    if (!cache.has(key())) build();
  });
  const camera = new MutationObserver(() => {
    if (!hud.isConnected) { sizes.disconnect(); camera.disconnect(); return; }
    place();
  });
  camera.observe(world, { attributes:true, attributeFilter:['style'] });
  sizes.observe(hud);
  for (const el of hud.querySelectorAll('.hud-right > *')) sizes.observe(el);
  hud.addEventListener('scroll', place, { capture:true, passive:true });
  place();
  later();
}
