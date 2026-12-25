// talk-stage-view.js — FB9-T4: draws the people of the current talk scene (talk-stage.js) - on the town map / road canvas, and as <img> over the
// interrogation court and the battle stage. Existing standing drawings only, sized by their visible pixels, never stretched, never recoloured
// (the one exception is the owner's own order: PHANTOM-404 before the unmasking is a black shape).
import { artUrl } from './art.js';
import { revisedImageUrl } from './asset-preload.js?v=yama-live-20261015';
import { LossWeakMap } from './gpu-budget.js';
import { floorLine } from './battle-floor.js';
import { whoLooksWhere } from './talk-stage.js';

export const figureUrl = fig => fig.crew ? artUrl(`crew-${fig.crew}`, 'png', fig.zone) : fig.url;

const CACHE = new Map();
const SHADES = new LossWeakMap();   // the baked black shapes are forgotten on a GPU loss, like every other baked canvas
const baseName = url => String(url || '').split(/[?#]/)[0].split('/').pop();
/** The visible part of a picture (0-1 fractions) - transparent padding never counts towards a height. */
function visibleBox(el) {
  const W = Math.min(160, el.naturalWidth), H = Math.max(1, Math.round(el.naturalHeight * W / el.naturalWidth));
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d', { willReadFrequently:true });
  x.drawImage(el, 0, 0, W, H);
  const d = x.getImageData(0, 0, W, H).data;
  let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (d[(j * W + i) * 4 + 3] > 40) {
    if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j;
  }
  return x1 < 0 ? { x0:0, y0:0, x1:1, y1:1 } : { x0:x0 / W, y0:y0 / H, x1:(x1 + 1) / W, y1:(y1 + 1) / H };
}
export function loadFigure(url) {
  if (!url || typeof Image !== 'function') return null;
  let rec = CACHE.get(url);
  if (!rec) {
    const el = new Image();
    rec = { el, box:null, failed:false, waiting:[] };
    const done = () => { rec.waiting.splice(0).forEach(fn => fn(rec)); };
    el.onload = () => { try { rec.box = visibleBox(el); } catch { rec.box = { x0:0, y0:0, x1:1, y1:1 }; } done(); };
    el.onerror = () => { rec.failed = true; done(); };
    el.src = revisedImageUrl(url);
    CACHE.set(url, rec);
  }
  return rec;
}
const whenLoaded = (rec, fn) => rec.box || rec.failed ? fn(rec) : rec.waiting.push(fn);

/** The same shape in solid black (canvas has no dependable `filter` on iOS, so it is composed once). */
function shadeOf(rec) {
  let shade = SHADES.get(rec);
  if (!shade) {
    const c = document.createElement('canvas'); c.width = rec.el.naturalWidth; c.height = rec.el.naturalHeight;
    const x = c.getContext('2d');
    x.drawImage(rec.el, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#05020a'; x.fillRect(0, 0, c.width, c.height);
    SHADES.set(rec, shade = c);
  }
  return shade;
}

/** Picture size for a figure whose visible height is `unit * unitPx`; a wide drawing is capped by its width. */
export function figureSize(fig, rec, unitPx) {
  const { el, box } = rec;
  const vw = (box.x1 - box.x0) * el.naturalWidth, vh = (box.y1 - box.y0) * el.naturalHeight;
  let scale = fig.unit * unitPx / vh;
  if (vw * scale > unitPx * (fig.wide ? 2.1 : 1.5)) scale = unitPx * (fig.wide ? 2.1 : 1.5) / vw;
  return { scale, width:vw * scale, height:vh * scale,
    cx:(box.x0 + box.x1) / 2 * el.naturalWidth, feet:box.y1 * el.naturalHeight };
}

export function floorShadow(ctx, x, y, width, alpha = .34) {
  ctx.save();
  ctx.fillStyle = `rgba(10,6,14,${alpha})`;
  ctx.beginPath(); ctx.ellipse(x, y, width * .42, width * .13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

/**
 * One figure with its feet at (x, y). unitPx = visible height of an adult officer here. face = the side it should look ('L' | 'R').
 * speaking = lit a little more than the others · veiled = black shape · lift / alpha = the cloud's float.
 */
export function drawFigure(ctx, fig, x, y, unitPx, { t = 0, speaking = false, face = '', veiled = false, lift = 0, alpha = 1, shadow = true, breathe = true } = {}) {
  const rec = loadFigure(figureUrl(fig));
  if (!rec?.box) return null;
  const size = figureSize(fig, rec, unitPx);
  const bob = breathe && !fig.cloud ? Math.sin(t / 700 + x) * size.height * .012 : 0;
  if (shadow) floorShadow(ctx, x, y - size.height * .015, Math.min(size.width, unitPx * 1.1) * (fig.cloud ? .9 : 1), (fig.cloud ? .2 : .34) * alpha);
  const source = veiled ? shadeOf(rec) : rec.el;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y + bob - lift);
  if (face && fig.face && face !== fig.face) ctx.scale(-1, 1);
  const w = rec.el.naturalWidth * size.scale, h = rec.el.naturalHeight * size.scale;
  if (veiled) { ctx.shadowColor = 'rgba(160,100,235,.9)'; ctx.shadowBlur = 9; }
  ctx.drawImage(source, -size.cx * size.scale, -size.feet * size.scale, w, h);
  if (speaking && !veiled) {
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= .2;
    ctx.drawImage(source, -size.cx * size.scale, -size.feet * size.scale, w, h);
  }
  ctx.restore();
  return size;
}

/** SA4: the cloud comes down as it fades in, hangs about half of Yama's height up, drifts slowly (+-3.5 screen px, 4 s), and rises away at the end. */
export const CLOUD = Object.freeze({ period:4000, drift:3.5, enterMs:900, leaveMs:700 });
export function cloudPose({ t = 0, age = 0, leaving = 0, heroPx, screenScale = 1, reduced = false }) {
  const rest = heroPx * .5;
  if (reduced) return { lift:rest, alpha:leaving ? 0 : 1 };
  const drift = Math.sin(t / CLOUD.period * Math.PI * 2) * CLOUD.drift / screenScale;
  if (leaving) { const k = Math.min(1, leaving / CLOUD.leaveMs); return { lift:rest + drift + heroPx * k, alpha:1 - k }; }
  const k = Math.min(1, age / CLOUD.enterMs), ease = 1 - (1 - k) ** 3;
  return { lift:rest + drift + heroPx * (1 - ease), alpha:ease };
}

// ---------------------------------------------------------------- the map camera under a talk
/**
 * Where the group may be framed: either above the two portraits (whole width) or between them down to the talk box - whichever shows it bigger.
 * Returns { z, x, y } for the map camera, or null. `group` = { x0,y0,x1,y1 } in map units · scale = screen px per map unit at zoom 1.
 */
export function stageAim({ group, scale, view, box, figures = [], maxZoom = 2 }) {
  const top = 8, bottom = (box?.top ?? view.height * .66) - 8;
  const art = figures.filter(Boolean);
  const above = Math.min(bottom, ...art.map(f => f.top - 4));
  const left = Math.max(0, ...art.filter(f => (f.left + f.right) / 2 < view.width / 2).map(f => f.right + 4));
  const right = Math.min(view.width, ...art.filter(f => (f.left + f.right) / 2 >= view.width / 2).map(f => f.left - 4));
  const width = group.x1 - group.x0, height = group.y1 - group.y0;
  const rooms = [{ x0:8, x1:view.width - 8, y0:top, y1:above }, { x0:left, x1:right, y0:top, y1:bottom }];
  let best = null;
  for (const room of rooms) {
    if (room.x1 - room.x0 < 60 || room.y1 - room.y0 < 60) continue;
    const fit = Math.min((room.x1 - room.x0) * .94 / (width * scale.x), (room.y1 - room.y0) * .9 / (height * scale.y));
    if (!best || fit > best.fit) best = { room, fit };
  }
  if (!best) best = { room:rooms[0].y1 - top > 60 ? rooms[0] : { x0:8, x1:view.width - 8, y0:top, y1:bottom },
    fit:Math.min((view.width - 16) * .94 / (width * scale.x), (bottom - top) * .9 / (height * scale.y)) };
  const z = Math.max(1, Math.min(maxZoom, best.fit)), room = best.room;
  const cx = (room.x0 + room.x1) / 2, cy = (room.y0 + room.y1) / 2;
  return { z, x:(group.x0 + group.x1) / 2 + (view.width / 2 - cx) / (scale.x * z), y:(group.y0 + group.y1) / 2 + (view.height / 2 - cy) / (scale.y * z) };
}

// ---------------------------------------------------------------- over DOM pictures (interrogation court, battle stage)
/** Where an element sits inside `root`, in the root's own layout pixels (camera transforms do not enter). */
export function offsetIn(element, root) {
  let x = 0, y = 0;
  for (let e = element; e && e !== root; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; if (!e.offsetParent) break; }
  return { x, y, width:element.offsetWidth, height:element.offsetHeight };
}

const isMirrored = img => { const css = getComputedStyle(img); return String(css.scale || '').startsWith('-') !== String(css.transform || '').startsWith('matrix(-'); };
/** The visible part of an <img> already on screen, in viewport pixels (object-fit counted). */
export function shownRect(img) {
  const r = img?.getBoundingClientRect();
  if (!r?.width || !img.naturalWidth) return null;
  const contain = getComputedStyle(img).objectFit === 'contain', k = Math.min(r.width / img.naturalWidth, r.height / img.naturalHeight);
  const w = contain ? img.naturalWidth * k : r.width, h = contain ? img.naturalHeight * k : r.height;
  const x = r.left + (r.width - w) / 2, y = r.bottom - h - (contain ? (r.height - h) / 2 : 0);
  let box; try { box = visibleBox(img); } catch { box = { x0:0, y0:0, x1:1, y1:1 }; }
  if (isMirrored(img)) box = { ...box, x0:1 - box.x1, x1:1 - box.x0 };
  return { left:x + box.x0 * w, right:x + box.x1 * w, top:y + box.y0 * h, bottom:y + box.y1 * h };
}

/**
 * FB10: the owner's own drawing of the court talk (24 Dec), in heights of a grown officer from the middle of the picture, and the floor line as a
 * fraction of the picture height (Zone 2's court, whose floor begins at .37). Yama at the foot of the throne steps, Nira beside him, whoever helps on his
 * left, the soul in front of them below. The rest is for scenes with more people.
 */
export const COURT_SPOTS = Object.freeze({ yama:[0, .391], nira:[1.28, .429], spirit:[.65, .696], others:[[-1.61, .498], [2.35, .5], [-2.7, .44], [3.4, .44], [-1.2, .66]] });
/** FB12-YA3 (owner 25 Dec): Yama is a little smaller beside the soul in the hearing. The desk does it in interrogation-ui.css with the same number. */
export const COURT_YAMA = .88;
const COURT_FLOOR = .37, COURT_LOW = .70, COURT_UNIT = .105;
/** -> { unit, spot(id) -> { x, y, unit } } in picture pixels. line = where this picture's floor begins (px), low = the lowest line feet may stand on (px). */
export function courtPlaces({ width, height, line = height * COURT_FLOOR, low = height * COURT_LOW }) {
  const bottom = Math.min(height * COURT_LOW, low), top = Math.min(line, bottom), k = Math.min(1, (bottom - top) / height / (.696 - COURT_FLOOR));
  const unit = Math.min(height * COURT_UNIT, width / 7.5), others = [...COURT_SPOTS.others];
  return { unit, spot(id) {
    const [dx, y0] = COURT_SPOTS[id] || others.shift() || [-3.6, .6];
    const near = .98 + (y0 - .391) * .6 , half = unit * .5;      // a little bigger the nearer to us, as drawn
    return { x:Math.max(half, Math.min(width - half, width * .498 + dx * unit)), y:top + (y0 - COURT_FLOOR) * height * k, unit:unit * near };
  } };
}

/**
 * The interrogation court / the battle stage under a talk scene: in a fight whoever is already in the picture stays exactly where he is;
 * the others who speak stand beside them. `picture` = the element holding .fig.you / .fig.foe (left untouched).
 * In the court Yama and the soul also change places and size for the talk (COURT_SPOTS).
 * -> { layer, speak(actor) } · kind = 'court' | 'arena'
 */
export function mountDomStage(layer, picture, stage, kind, figureOf) {
  const you = picture?.querySelector('.fig.you img:not(.fx)');
  if (!you) return null;
  const foes = [...picture.querySelectorAll('.fig.foe img:not(.fx)')];
  layer.querySelector?.(':scope > .tk-people')?.remove();
  const box = document.createElement('div'); box.className = 'tk-people'; layer.prepend(box);
  const inPicture = new Map();   // actor id -> the element already on the court / field
  const soulSrc = baseName(stage.soulArt);
  const ids = stage.ids.filter(id => {
    if (id === 'spirit' || id === 'soul') { if (foes[0]) inPicture.set(id, foes[0]); return false; }
    const fig = figureOf(id);
    if (!fig) return false;
    const foe = foes.find(img => baseName(img.getAttribute('src')) === baseName(figureUrl(fig))) || kind === 'court' && soulSrc && baseName(figureUrl(fig)) === soulSrc && foes[0];
    if (foe) { inPicture.set(id, foe); return false; }
    const mate = fig.crew && picture.querySelector(`[data-crew-pick="${fig.crew}"] img`);
    if (mate) { inPicture.set(id, mate); return false; }
    return true;
  });
  if (kind === 'court' && !stage.absent.includes('nira') && !ids.includes('nira') && !inPicture.has('nira')) ids.unshift('nira');
  let speaker = '', placedFor = '';
  // FB10: people who talk face each other. In a fight the fighters keep their fighting stance, only the added people turn.
  const spots = new Map(), standees = new Map();
  const known = id => inPicture.get(id) && inPicture.get(id) === foes[0] ? 'spirit' : id;
  const turn = () => {
    const looks = whoLooksWhere([...spots].map(([id, x]) => ({ id, x })), { speaker:known(stage.speaker), listener:known(stage.listener) });
    for (const [id, { el, fig }] of standees) el.style.setProperty('--tk-face', fig.face && looks.get(id) !== fig.face ? -1 : 1);
    if (kind !== 'court') return;
    const soul = figureOf('soul') || figureOf('spirit');
    you.style.setProperty('--tk-face', looks.get('yama') === 'L' ? -1 : 1);
    foes[0]?.style.setProperty('--tk-face', soul?.face && looks.get('spirit') !== soul.face ? -1 : 1);
  };
  const light = () => {
    turn();
    box.querySelectorAll('.tk-standee').forEach(el => el.toggleAttribute('data-speaking', el.dataset.stageActor === speaker));
    picture.querySelectorAll('[data-stage-speaking]').forEach(el => el.removeAttribute('data-stage-speaking'));
    (speaker === 'yama' ? you : inPicture.get(speaker))?.setAttribute('data-stage-speaking', '');
  };
  const spotKey = (...rects) => rects.map(r => r ? [r.left, r.right, r.bottom].map(v => Math.round(v / 6)).join() : '').join('|');
  const add = (id, fig, x, y, unit) => {
    const el = domFigure(box, fig, x, y, unit);
    if (!el) return;
    spots.set(id, x); standees.set(id, { el, fig });
  };
  /** The court: Yama and the soul leave their places at the desk for the talk, at the size and on the spots of COURT_SPOTS. CSS puts them back by itself. */
  const placeCourt = () => {
    const world = picture.closest('.cam-world'), ground = world.getBoundingClientRect(), talk = document.querySelector('.tk-box')?.getBoundingClientRect();
    placedFor = courtKey();
    box.replaceChildren(); spots.clear(); standees.clear();
    const plan = courtPlaces({ width:ground.width, height:ground.height, line:floorLine(world.style.backgroundImage, ground.width, ground.height) ?? undefined,
      low:talk ? talk.top - ground.top - 6 : undefined });
    const move = (img, id, units) => {
      const fig = img?.closest('.fig');
      if (!fig) return;
      const to = plan.spot(id);
      spots.set(id, ground.left + to.x);
      fig.style.setProperty('--tk-x', '0px'); fig.style.setProperty('--tk-y', '0px');
      const seen = shownRect(img);
      if (!seen) return;
      const h = parseFloat(getComputedStyle(img).height) * to.unit * units / (seen.bottom - seen.top);
      fig.style.setProperty('--tk-h', `${h.toFixed(2)}px`);
      const now = shownRect(img);
      fig.style.setProperty('--tk-x', `${(ground.left + to.x - (now.left + now.right) / 2).toFixed(1)}px`);
      fig.style.setProperty('--tk-y', `${(ground.top + to.y - now.bottom).toFixed(1)}px`);
    };
    picture.classList.add('tk-court');
    turn();
    move(you, 'yama', .8 * COURT_YAMA); move(foes[0], 'spirit', .95);
    for (const id of ids) {
      const fig = figureOf(id);
      if (!fig) continue;
      const to = plan.spot(id);
      add(id, fig, ground.left + to.x, ground.top + to.y, to.unit);
    }
    light();
    return true;
  };
  const courtKey = () => {
    const ground = picture.closest('.cam-world')?.getBoundingClientRect(), talk = document.querySelector('.tk-box')?.getBoundingClientRect();
    return [ground?.left, ground?.top, ground?.width, ground?.height, talk?.top, you.naturalHeight, foes[0]?.naturalHeight].map(v => Math.round((v || 0) / 3)).join();
  };
  const place = () => {
    if (!box.isConnected) return true;
    const hero = shownRect(you), foe = shownRect(foes[0]);
    if (!hero) return false;
    if (kind === 'court') return placeCourt();
    placedFor = spotKey(hero, foe);
    box.replaceChildren(); spots.clear(); standees.clear();
    spots.set('yama', (hero.left + hero.right) / 2); if (foe) spots.set('spirit', (foe.left + foe.right) / 2);
    const unit = (hero.bottom - hero.top) / .8, wide = innerWidth;
    // nobody stands on anybody: who is already in the picture first, then each newcomer takes the first free spot of his own list
    const taken = [hero, ...foes.map(shownRect).filter(Boolean), ...[...picture.querySelectorAll('[data-crew-pick] img')].map(shownRect).filter(Boolean)]
      .map(r => ({ x:(r.left + r.right) / 2, y:r.bottom, half:(r.right - r.left) / 2 }));
    const overlap = (x, y, half) => taken.reduce((sum, t) => Math.abs(t.y - y) < unit * .4 ? sum + Math.max(0, half + t.half - Math.abs(t.x - x)) : sum, 0);
    const feet = foe ? foe.bottom : hero.bottom, fx = foe ? [foe.left, foe.right] : [wide * .6, wide * .7];
    for (const id of ids) {
      const fig = figureOf(id);
      if (!fig) continue;
      const half = unit * (fig.wide ? .7 : .34), back = unit * .55;
      const mine = id === 'nira' ? [[hero.right + half, hero.bottom + unit * .08], [hero.right + half + unit * .5, hero.bottom + unit * .08], [hero.right + half, hero.bottom - back]]
        : kind === 'arena' && fig.crew ? [[hero.left - half, hero.bottom], [hero.left - half - unit * .8, hero.bottom], [hero.right + half, hero.bottom - back], [hero.left - half, hero.bottom - back]]
        : [[fx[0] - half, feet], [fx[1] + half, feet], [fx[0] - half - unit * .8, feet], [fx[1] + half + unit * .8, feet], [fx[0] - half, feet - back], [fx[1] + half, feet - back], [fx[0] - half - unit * .8, feet - back]];
      const spots = mine.map(([x, y]) => [Math.max(half, Math.min(wide - half, x)), y]);
      const [x, y] = spots.find(([x, y]) => overlap(x, y, half) < unit * .12) || spots.reduce((best, c) => overlap(c[0], c[1], half) < overlap(best[0], best[1], half) ? c : best);
      taken.push({ x, y, half });
      add(id, fig, x, y, unit);
    }
    light();
    return true;
  };
  // The two big portraits and the talk box cover the lower part of the screen: the people (never the backdrop) step up the floor together, just
  // far enough to be seen above them - same spacing, same sizes, same facing. CSS undoes it by itself when the talk ends (.tk-lift rules).
  let lifted = 0;
  const stand = lift => {
    picture.style.setProperty('--tk-lift', `${lift}px`); picture.classList.toggle('tk-lift', lift > 0);
    box.style.translate = lift ? `0 ${-lift}px` : '';
  };
  // Measured from where everybody really stands, with the easing off (.tk-still): a rect taken half way through the step made the next
  // check put the people down and lift them again, up and down for the first seconds of every talk.
  const raise = () => {
    if (!box.isConnected) return;
    if (kind === 'court') { if (courtKey() !== placedFor) placeCourt(); return; }
    picture.classList.add('tk-still'); box.classList.add('tk-still');
    stand(0);
    const lift = liftNeeded();
    stand(lifted); void picture.offsetWidth;   // back where they were, so only a real change is eased
    picture.classList.remove('tk-still'); box.classList.remove('tk-still');
    if (lift !== null && Math.abs(lift - lifted) > 3) { void picture.offsetWidth; stand(lifted = lift); }
  };
  function liftNeeded() {
    // the court may still have been sliding in when the people were placed: place them again where the picture came to rest
    if (spotKey(shownRect(you), shownRect(foes[0])) !== placedFor) place();
    const people = [shownRect(you), ...foes.map(shownRect), ...[...picture.querySelectorAll('[data-crew-pick] img')].map(shownRect),
      ...[...box.querySelectorAll('img')].map(img => img.getBoundingClientRect())].filter(Boolean);
    const art = [...document.querySelectorAll('.tk-fig:not(.profile) img')].map(shownRect).filter(Boolean);
    const talk = document.querySelector('.tk-box')?.getBoundingClientRect();
    if (!people.length || !talk) return null;
    let need = 0;
    for (const p of people) {
      const under = art.filter(a => Math.min(p.right, a.right) - Math.max(p.left, a.left) > (p.right - p.left) * .25);
      need = Math.max(need, p.bottom - Math.min(talk.top - 4, ...under.map(a => a.top + (a.bottom - a.top) * .04)));
    }
    const room = Math.min(...people.map(p => p.top)) - 44;
    // ... but never off the painted floor: in Zone 1 the stone starts halfway down, a full step up put them on the wall behind
    const world = picture.closest('.cam-world'), ground = world?.getBoundingClientRect();
    const line = ground ? floorLine(world.style.backgroundImage, ground.width, ground.height) : null;
    const floor = line == null ? Infinity : Math.min(...people.map(p => p.bottom)) - ground.top - line;
    return Math.round(Math.max(0, Math.min(need, room, floor, innerHeight * .3)));
  }
  // the court's pictures may still be arriving on the first paint
  let tries = 0;
  const settle = () => { if (box.isConnected) raise(); };
  const resized = () => { if (box.isConnected) setTimeout(settle, 120); else removeEventListener('resize', resized); };
  const wait = () => { if (place()) { for (const ms of [280, 900, 2200]) setTimeout(settle, ms); } else if (tries++ < 60) setTimeout(wait, 100); };
  wait();
  addEventListener('resize', resized);
  return { layer:box, picture, speak(actor) { speaker = actor; light(); }, place };
}

/** One standee <span><img> with its feet at (x, y) inside `layer`. Returns the element (marked data-stage-actor) or null when the art is missing. */
export function domFigure(layer, fig, x, y, unitPx, face = '') {
  const rec = loadFigure(figureUrl(fig));
  if (!rec) return null;
  const el = document.createElement('span');
  el.className = 'tk-standee'; el.dataset.stageActor = fig.id; el.setAttribute('aria-hidden', 'true');
  layer.append(el);
  whenLoaded(rec, () => {
    if (rec.failed || !el.isConnected) return;
    const size = figureSize(fig, rec, unitPx);
    if (face && fig.face && face !== fig.face) el.style.setProperty('--tk-face', -1);
    el.style.cssText += `;left:${x}px;top:${y}px;z-index:${Math.round(y)};--tk-shadow:${Math.min(size.width, unitPx * 1.1) * .84}px`;
    const img = document.createElement('img');
    img.alt = ''; img.draggable = false; img.src = revisedImageUrl(figureUrl(fig));
    img.style.cssText = `width:${rec.el.naturalWidth * size.scale}px;height:${rec.el.naturalHeight * size.scale}px;left:${-size.cx * size.scale}px;top:${-size.feet * size.scale}px;` +
      `transform-origin:${size.cx * size.scale}px 50%;`;
    el.append(img);
  });
  return el;
}

// ---------------------------------------------------------------- the border road / gate court behind a talk
/** Offsets from Yama's feet in adult heights: his partner to the right, the next to the left, then a half step back / forward. */
const ROAD_SLOTS = Object.freeze([[1.15, .08], [-1.15, .08], [2.1, -.12], [-2.1, -.12], [.62, .45], [-.62, .45], [1.6, .42], [-1.6, .42]]);
/** Who has to be added to a road picture: everybody of the scene except those it already draws. -> [{ id, fig, dx, dy, face }] */
export function roadPeople(stage, figureOf, drawn = () => false) {
  const slots = [...ROAD_SLOTS];
  return stage.ids.filter(id => !drawn(id)).map(id => ({ id, fig:figureOf(id) })).filter(p => p.fig).map(p => {
    const [dx, dy] = slots.shift() || [0, .7];
    return { ...p, dx, dy, face:dx >= 0 ? 'L' : 'R' };
  });
}
/** FB10 (owner 24 Dec: people who talk face each other): who looks which way on a road picture. `standing` = id -> how far to Yama's right (adult heights)
 *  somebody the road itself draws stands. -> Map id -> 'L' | 'R', Yama and everybody standing there included. */
export function roadLooks(stage, people, standing = {}) {
  return whoLooksWhere([{ id:'yama', x:0 }, ...people.map(p => ({ id:p.id, x:p.dx, face:p.face })),
    ...Object.entries(standing).map(([id, x]) => ({ id, x }))], stage);
}
/** 1 / -1 for a drawing made facing `drawn` that has to look `look` (drawStandee's sense); `asIs` when nobody is talking. */
export const standSign = (look, drawn, asIs = 1) => look ? (look === drawn ? 1 : -1) : asIs;
