// FB8-T3 (EV1, owner 23 Dec): "Kuroha should fly down in the fight itself and deal with the two that are left with her fan."
// Scene only - no rules here: the first spirit has fallen, the battle is held by B.devaStrike (game.js), and when this scene ends ui.js calls
// finishDevaDescent(), after which the old chain (arrival page -> talk -> the win) runs as it did.
// Every picture is an existing one, drawn as it is: the standing figure (wings open) for the flight, the boss atlas (idle / fan move) on the ground.
import { drawAnimatedSprite, warmAnimatedSprite, loadPoseCatalog, poseRecord } from './combat-sprites.js?v=night-v1';
import { revisedImageUrl } from './asset-preload.js';

export const DEVA_KEY = 'boss:asia:boss-tester';
export const DEVA_STANDING = 'img/Asia/boss-tester-asia.webp';   // drawn facing RIGHT; the atlas is drawn facing LEFT
/** lead = the first spirit finishes falling · fly = from above the frame to the floor · hold = the two lie on the floor before the page turns */
export const STRIKE = Object.freeze({ lead:800, fly:1100, land:300, after:1300, still:1500, knock:560 });
/** the visible part of the standing picture: feet at this fraction of its height, and the head-to-feet body it shows */
const PIC_FEET = .985, PIC_BODY = .965;
const HEIGHT_OF_YAMA = 2.05;   // she is a boss-sized grown-up next to Yama (the zone's test boss), never a wall

/** The clock of the scene in ms. Reduced motion = one short still: she already stands there and the two are already down. */
export function strikeTimeline({ reduced = false, castMs = 960, contactMs = 470 } = {}) {
  if (reduced) return { fly:0, land:0, cast:0, blow:0, castEnd:0, end:STRIKE.still };
  const fly = STRIKE.lead, land = fly + STRIKE.fly, cast = land + STRIKE.land, blow = cast + contactMs, castEnd = cast + castMs;
  return { fly, land, cast, blow, castEnd, end:castEnd + STRIKE.after };
}

/** Where she stands: on Yama's side of the floor, between him and the foes (side by side on a wide screen, beside him under the foes on a phone).
 *  yama / foes = drawn rects {l,t,r,b} in stage px. face = +1 looks right, -1 looks left (towards the foes). */
export function strikeSpot({ width, height, yama, foes = [] }) {
  const tall = yama ? yama.b - yama.t : height * .08;
  const h = Math.max(60, Math.min(tall * HEIGHT_OF_YAMA, height * .26, width * .34));
  const half = h * .56;                                        // wings open: a little wider than she is tall
  const yr = yama ? yama.r : width * .3, floor = yama ? yama.b : height * .62;
  const beside = foes.filter(f => f.b > floor - h * .6);       // foes on the same floor band (wide screen)
  const room = beside.length ? Math.min(...beside.map(f => f.l)) : width;
  // open floor to the right (a phone): far enough that the spread wings of the fan move stay off Yama
  const x = Math.max(half + 4, Math.min(width - half - 4, !beside.length ? yr + h * .8 : room - yr > half * 1.6 ? yr + half + 6 : (yr + room) / 2));
  const y = Math.min(height - 8, floor + (beside.length ? 0 : h * .22));
  const centre = foes.length ? foes.reduce((n, f) => n + (f.l + f.r) / 2, 0) / foes.length : width;
  return { x, y, h, face:centre >= x ? 1 : -1 };
}

/** How far one foe is thrown: straight away from her, kept inside the frame. -> {dx, dy} */
export function knockBack({ width, height, spot, foe }) {
  const cx = (foe.l + foe.r) / 2, cy = (foe.t + foe.b) / 2;
  const vx = cx - spot.x, vy = cy - (spot.y - spot.h / 2), len = Math.hypot(vx, vy) || 1;
  const far = Math.min(width, height) * .16;
  return {
    dx:Math.round(Math.max(Math.min(0, 4 - foe.l), Math.min(Math.max(0, width - 4 - foe.r), vx / len * far))),
    dy:Math.round(Math.max(-height * .05, Math.min(height * .03, vy / len * far))),
  };
}

/** The scene. attach(stage) after every paint of the arena (a repaint throws its elements away). */
export function createDevaStrike({ reduced = false, label = '', move = '', skipLabel = '', paused = () => false, measure,
  onStart = () => {}, onCast = () => {}, onBlow = () => {}, onDone = () => {} } = {}) {
  const atlas = mode => poseRecord(loadPoseCatalog(), DEVA_KEY, mode)?.modes?.[mode];
  const picture = new Image(); picture.src = revisedImageUrl(DEVA_STANDING);
  void warmAnimatedSprite(DEVA_KEY, 'idle'); void warmAnimatedSprite(DEVA_KEY, 'group');
  const layer = document.createElement('div'); layer.className = 'deva-strike-layer'; layer.setAttribute('aria-hidden', 'true');
  const canvas = document.createElement('canvas');
  const tag = document.createElement('div'); tag.className = 'deva-strike-name';
  layer.append(canvas, tag);
  const skip = document.createElement('button'); skip.type = 'button'; skip.className = 'deva-strike-skip'; skip.textContent = skipLabel;
  let stage = null, elapsed = 0, clock = 0, timer = 0, spot = null, size = '', ended = false, started = false, casting = false, blown = false, line = null;

  const end = () => { if (ended) return; ended = true; clearTimeout(timer); layer.remove(); skip.remove(); onDone(); };
  skip.addEventListener('click', e => { e.stopPropagation(); end(); });

  const timeline = () => {
    const group = atlas('group');
    return group ? strikeTimeline({ reduced, castMs:group.durations.reduce((a, b) => a + b, 0), contactMs:group.durations.slice(0, group.contact || 4).reduce((a, b) => a + b, 0) })
      : strikeTimeline({ reduced });
  };

  const standing = (ctx, x, y, h, face, tilt = 0) => {
    if (!picture.complete || !picture.naturalWidth) return;
    const ph = h / PIC_BODY, pw = ph * picture.naturalWidth / picture.naturalHeight;
    ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); if (face < 0) ctx.scale(-1, 1);
    ctx.drawImage(picture, -pw / 2, -ph * PIC_FEET, pw, ph); ctx.restore();
  };

  const draw = () => {
    if (!stage?.isConnected) return;
    const m = measure?.(stage); if (!m || !(m.width > 0)) return;
    const key = `${Math.round(m.width)}x${Math.round(m.height)}`;
    if (!spot || key !== size) { if (!m.yama) return; size = key; spot = strikeSpot(m); }
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(m.width * dpr) || canvas.height !== Math.round(m.height * dpr)) { canvas.width = Math.round(m.width * dpr); canvas.height = Math.round(m.height * dpr); }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, m.width, m.height);
    const at = timeline(), { x, y, h, face } = spot;
    const here = elapsed >= at.fly;
    if (here) {
      const u = at.land > at.fly ? Math.min(1, (elapsed - at.fly) / (at.land - at.fly)) : 1;
      // shadow grows as she nears the floor
      ctx.fillStyle = `rgba(0,0,0,${.14 + .26 * u})`; ctx.beginPath(); ctx.ellipse(x, y, h * .34 * (.5 + .5 * u), h * .07 * (.5 + .5 * u), 0, 0, Math.PI * 2); ctx.fill();
      if (u < 1) {
        const ease = 1 - (1 - u) * (1 - u) * (1 - u), from = -h * .12;   // starts with her feet above the top edge
        standing(ctx, x - face * h * .45 * (1 - ease), from + (y - from) * ease + Math.sin(u * Math.PI * 5) * h * .035 * (1 - u), h, face, face * .1 * (1 - u));
      } else {
        const inCast = elapsed >= at.cast && elapsed < at.castEnd, group = atlas('group');
        const mode = reduced || inCast ? 'group' : 'idle';
        // the atlas faces left: mirrored (-1) when she has to look right
        const cell = reduced && group ? group.frames[group.contact || 4] : undefined;
        const clockMs = inCast ? elapsed - at.cast : elapsed - at.land;
        if (!drawAnimatedSprite(ctx, DEVA_KEY, mode, x, y, h, clockMs, face > 0 ? -1 : 1, cell)) standing(ctx, x, y, h, face);
      }
    }
    tag.hidden = !here || elapsed < at.land;
    const text = move && elapsed >= at.cast ? `${label} · ${move}` : label;
    if (tag.textContent !== text) tag.textContent = text;
    if (!tag.hidden) {
      const half = tag.offsetWidth / 2;
      tag.style.left = `${Math.max(half + 4, Math.min(m.width - half - 4, x))}px`;
      tag.style.top = `${Math.min(m.height - tag.offsetHeight - 4, y + 4)}px`;
    }
    layer.dataset.phase = !here ? 'lead' : elapsed < at.land ? 'fly' : elapsed < at.cast ? 'land' : elapsed < at.castEnd ? 'cast' : 'after';
  };

  const tick = () => {
    if (ended) return;
    const now = performance.now();
    if (!paused() && stage?.isConnected) elapsed += Math.min(80, now - clock);   // a sleeping tab never jumps over the arrival
    clock = now;
    const at = timeline();
    if (spot && !started && elapsed >= at.fly) { started = true; onStart(); }
    if (spot && !casting && elapsed >= at.cast) { casting = true; onCast(at.blow - at.cast); }
    if (spot && !blown && elapsed >= at.blow) { blown = true; line = { at:elapsed }; onBlow({ spot, reduced }); if (ended) return; }
    draw();
    if (elapsed >= at.end) { end(); return; }
    timer = setTimeout(tick, 16);
  };

  return {
    get blown() { return blown; },
    get spot() { return spot; },
    get elapsed() { return elapsed; },
    /** ms since the blow (so a repaint can show the thrown foes where they are by now) */
    sinceBlow: () => line ? elapsed - line.at : 0,
    attach(next) {
      if (ended || !next) return;
      stage = next; stage.classList.add('deva-strike');
      (stage.querySelector(':scope > .cam-world') || stage).append(layer);
      if (skipLabel) stage.append(skip);
      if (!timer) { clock = performance.now(); if (reduced) blown = false; timer = setTimeout(tick, 16); }
      draw();
    },
    finish:end,
    destroy() { ended = true; clearTimeout(timer); layer.remove(); skip.remove(); },
  };
}
