import { graphicsProfile } from '../graphics-setting.js';
// FB12-MG1 (owner 25 Dec: "Yama, Nira and Kan have no light and no shadow on the floor"): in a minigame drawn over a room picture
// the floor is lit by that room's own lamps and everybody on it throws the same shadow as in the station room
// (route-blockout/room-light.js, floor shadow from scene-style.js). The light is painted once per size - no per-frame cost.
import { roomBlockout } from '../route-blockout/room-floor.js';
import { roomLighting } from '../route-blockout/room-light.js';
import { drawContactShadow } from '../scene-style.js';

export const PLAN_RATIO = 1000 / 535;
/** Where a `background: center / cover` room picture lies inside a box of this size. */
export function coverBox(width, height) {
  const h = Math.max(height, width / PLAN_RATIO), w = h * PLAN_RATIO;
  return { ox:(width - w) / 2, oy:(height - h) / 2, w, h };
}
/** One person's floor shadow. room = where the room picture lies in the canvas' own units, (x, y) = the feet, height = the drawn figure.
 *  lift 0..1 = how far off the floor: the shadow stays under the feet, smaller and fainter. */
export function floorShadow(ctx, lighting, room, x, y, height, lift = 0) {
  const off = Math.max(0, Math.min(1, lift)), size = height * (1 - .3 * off);
  ctx.save();
  ctx.globalAlpha *= 1 - .25 * off;
  if (lighting && room) lighting.shadow(ctx, room, (x - room.ox) / room.w, (y - room.oy) / room.h, size / room.h);
  // the figures here are small on a bright open floor: one more, wider contact shadow so that the soles visibly rest on it
  drawContactShadow(ctx, x, y, size * 1.3);
  ctx.restore();
}

/** The lit room under a minigame. overlay = the box that shows the room picture; its canvas goes underneath everything else. */
export function mountDrillLight(overlay, zone, key, src) {
  const plan = src ? roomBlockout(zone, key, src) : null, lighting = plan?.lit ? roomLighting(plan) : null;
  let canvas = null, observer = null, image = null, painted = '';
  const paint = () => {
    const width = canvas?.clientWidth, height = canvas?.clientHeight;
    if (!width || !height || !image.complete || !image.naturalWidth) return;
    const ratio = Math.min(graphicsProfile().mapDprCap, globalThis.devicePixelRatio || 1), size = `${width}x${height}@${ratio}`;
    if (size === painted) return;
    painted = size;
    canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
    const ctx = canvas.getContext('2d'), box = coverBox(width, height);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.drawImage(image, box.ox, box.oy, box.w, box.h);
    const shade = ctx.createLinearGradient(0, 0, 0, height);   // the station scene's own top and bottom shade
    shade.addColorStop(0, 'rgba(30,16,23,.22)'); shade.addColorStop(.42, 'rgba(30,16,23,0)'); shade.addColorStop(1, 'rgba(21,12,23,.4)');
    ctx.fillStyle = shade; ctx.fillRect(0, 0, width, height);
    // the middle of the floor, where the game is played, stays open like the pool round Yama in the room
    lighting?.finish(ctx, box, { x:.5, y:.62 }, .16, 0, null);
  };
  if (lighting && overlay?.prepend) {
    canvas = document.createElement('canvas');
    canvas.className = 'drill-backdrop';
    canvas.setAttribute('aria-hidden', 'true');
    overlay.prepend(canvas);
    image = new Image(); image.onload = paint; image.src = src;
    if (globalThis.ResizeObserver) { observer = new ResizeObserver(paint); observer.observe(canvas); }
  }
  return {
    lighting,
    /** The room picture in page pixels. */
    box() {
      const rect = overlay.getBoundingClientRect(), box = coverBox(rect.width, rect.height);
      return { ox:rect.left + box.ox, oy:rect.top + box.oy, w:box.w, h:box.h };
    },
    shadow(ctx, room, x, y, height, lift) { floorShadow(ctx, lighting, room, x, y, height, lift); },
    destroy() { observer?.disconnect(); canvas?.remove(); if (image) image.onload = null; canvas = observer = null; },
  };
}
