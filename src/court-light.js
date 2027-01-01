// court-light.js — BL2 (owner 24 Dec): the light of the battle picture on the interrogation page. On in every zone since the owner's yes (24 Dec); `?courtlight=0` = the page without it.
// Lamps, floor pools, rims and cast shadows are battle-light.js + battle-light-scenes.js themselves; this file only adds what a hearing needs:
// the one who is speaking stands a little brighter, and one short gold flash on the spirit once a fact is really open.
// NO HINTS: the only things read here are where the figures stand, who is speaking, and the rows ALREADY written in the hearing record
// (soul.said[].kind). Never the case, the statements, the deeds or the verdict.
import { getGraphicsMode } from './graphics-setting.js';
import { lightKit } from './battle-light.js';
import { scenes } from './battle-light-scenes.js';

const { LIGHT_CSS, node, place, ambient, impact, actor, measure, lightActor } = lightKit;

/** Court paintings that are lit: the arena of each zone. Their lamps are in battle-light-scenes.js. */
export const COURT_SCENES = Object.freeze({ 'img/map-zone1/arena-v1.webp':true, 'img/theme-v4/arena-asia.webp':true,
  'img/theme-v4/arena-west.webp':true, 'img/theme-v4/arena-cyberhell.webp':true });
const GOLD = Object.freeze(['#e8b84d', '#fff0ae']);

export function courtLightOn(search) {
  const query = new URLSearchParams(search);
  return query.getAll('courtlight').every(value => value === '1') && !query.getAll('light').includes('0');
}
/** 'speaker' | 'other' | 'idle' — with nobody speaking on stage everybody stays as he is. */
export const courtMood = (root, speaker) => !speaker ? 'idle' : root === speaker ? 'speaker' : 'other';
/** Facts the record holds as opened: the same two row kinds the game itself plays the "crack" sound for. */
export const revealedCount = soul => (soul?.said || []).filter(row => row.kind === 'truth' || row.kind === 'confess').length;
/** Is it time for the flash? Under a talk scene: on the line that tells the fact. On the desk: once the press has finished playing out. */
export const revealDue = (seen, count, talk, held) => count > seen && (talk ? !!talk.reveal : !held);

// The court's own figures are inside .cam-world. The people a talk scene adds stand on the talk layer (.tk-people), outside it.
const LIT = ':is(.cam-world,.tk-people) .court-lit';
const COURT_CSS = `
  .cam-world > .bl-ground.court-ground {pointer-events:none}
  .cam-world .court-pool {position:absolute;left:0;top:0;opacity:0;pointer-events:none;transition:opacity .45s ease;
    background:radial-gradient(closest-side,rgba(255,221,150,.62),rgba(255,188,92,.26) 58%,rgba(255,188,92,0))}
  .cam-world .court-pool[data-on] {opacity:1}
  ${LIT} > :is(img:not(.fx),canvas) {transition:filter .45s ease}
  ${LIT}[data-court-light=speaker] > :is(img:not(.fx),canvas) {filter:brightness(1.24)!important}
  ${LIT}[data-court-light=other] > :is(img:not(.fx),canvas) {filter:brightness(.84)!important}
  ${LIT}[data-court-light=idle] > img[data-stage-speaking] {filter:none}
  .tk-people .bl-rim {position:absolute;left:0;top:0;z-index:3;pointer-events:none}
  .tk-people .bl-rim canvas {position:absolute;inset:0;width:100%;height:100%;opacity:var(--light-alpha,0)!important;pointer-events:none}
  .tk-people .bl-rim[hidden] {display:none!important}
  .tk-people .tk-standee.bl-cast::before {content:none}
  .cam-world .fig.is-relieved.court-lit > img:not(.fx) {filter:drop-shadow(0 0 9px var(--success))}
  .cam-world .fig:is(.is-relieved,.is-frightened):not(.has-soul-pose) > .bl-rim {visibility:hidden}
  @media (prefers-reduced-motion: reduce) { .cam-world .court-pool,${LIT} > :is(img,canvas) {transition:none!important} }
`;

const courts = new WeakMap();   // per spirit: a repaint of the desk replaces every node, the flash must not play again

/**
 * hud = .trial-comment8 (rebuilt on every repaint; the loop ends by itself with it).
 * ui: rectOf / spriteRect = the battle camera's measures · warm(img) = measure a picture's visible box · talk() = the talk scene on the court or null ·
 * held() = a press or a power is still playing out on the desk.
 */
export function mountCourtLight(hud, soul, { rectOf, spriteRect, warm, talk = () => null, held = () => false, search = globalThis.location?.search } = {}) {
  if (!courtLightOn(search)) return null;
  const world = hud?.querySelector(':scope > .cam-world');
  const key = world?.style.backgroundImage?.match(/img\/[^"')?#]+/)?.[0];
  if (!COURT_SCENES[key] || !scenes[key] || world.courtLight) return null;
  const scene = scenes[key], box = world.querySelector(':scope > .cam-stage-box'), dialog = hud.closest('dialog');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let state = courts.get(soul);
  if (!state) courts.set(soul, state = { seen:revealedCount(soul), last:-Infinity, hit:null });
  // every layer of light lies under the people (the stage box comes after it in the page)
  const under = el => { world.insertBefore(el, box); return el; };
  const ground = under(node(world, 'div', 'bl-ground court-ground'));
  node(ground, 'style', 'bl-style').textContent = LIGHT_CSS + COURT_CSS;
  const steady = scene.points.some(p => p.tone !== 'fire') ? under(node(world, 'canvas', 'bl-steady')) : null;
  const fire = scene.points.some(p => p.tone === 'fire') ? under(node(world, 'canvas', 'bl-fire')) : null;
  if (steady) steady.style.opacity = (.86 * scene.gain).toFixed(3);
  const flash = under(node(world, 'canvas', 'bl-impact'));
  flash.style.opacity = '0';
  flash.revision = 0;   // FPS55: unpainted until the first flash - without a number the compositor uploaded it again on every frame
  const actors = new Map();   // the standing figure -> its light (the talk scene adds and removes people while the page is up)
  let w, h, lights, painted, frame, speaking = null;

  function drop(a) { a.shade.remove(); a.layer.remove(); a.pool.remove(); a.root.classList.remove('bl-cast', 'court-lit'); delete a.root.dataset.courtLight; }
  function scan() {
    const roots = [...world.querySelectorAll('.cam-stage-box > .fig'), ...(dialog || world).querySelectorAll('.tk-people > .tk-standee')];
    for (const [root, a] of actors) if (!roots.includes(root)) { drop(a); actors.delete(root); }
    for (const root of roots) {
      if (actors.has(root) || !root.querySelector(':scope > img:not(.fx)')) continue;
      const a = actor(root, ground, scene.day);
      // the court's figures are about twice the size of a fighter: the rim is painted finer so that it stays on the edge
      a.rim.width = a.mask.width = 360; a.rim.height = a.mask.height = 230;
      a.pool = node(ground, 'div', 'court-pool');
      root.classList.add('court-lit');
      actors.set(root, a);
    }
  }
  function view(a, origin, now) {
    const img = a.root.querySelector(':scope > img:not(.fx)');
    if (!img) return null;
    a.img = img;
    const src = img.currentSrc || img.src;
    if (src !== a.warmed) { a.warmed = src; warm?.(img); }   // a changed drawing (frightened pose) is measured again
    // the frightened beat takes Yama out of the picture (CSS opacity): his shadow leaves with him
    if (hud.classList.contains('is-fear-zoom') && a.root.classList.contains('you')) return null;
    const v = measure(a, origin, rectOf, spriteRect, now);
    if (!v && a.v && !spriteRect(img)) return a.v;   // a new drawing is still being measured: the light stays where it was, no blink
    // the desk turns a suspect drawn facing right with `scale`, which the battle measure does not look at
    if (v && String(getComputedStyle(v.source).scale || '').startsWith('-')) v.flip = !v.flip;
    return a.v = v;
  }
  function stop() {
    cancelAnimationFrame(frame);
    for (const a of actors.values()) drop(a);
    actors.clear();
    ground.remove(); fire?.remove(); steady?.remove(); flash.remove();
    delete world.courtLight;
  }
  let lastLight = -Infinity;
  function tick(now) {
    if ((dialog && !dialog.open) || !world.isConnected) return stop();
    frame = requestAnimationFrame(tick);
    if (globalThis.document?.hidden || (!state.hit && getGraphicsMode()==='performance' && now-lastLight<32)) return;
    lastLight=now;
    const width = world.clientWidth, height = world.clientHeight;
    if (!width || !height) return;
    scan();
    const origin = rectOf(world);
    const views = [...actors.values()].map(a => [a, view(a, origin, now)]);
    if (width !== w || height !== h) {
      w = width; h = height;
      const posY = parseFloat(getComputedStyle(world).backgroundPositionY) / 100;
      lights = ambient(fire, steady, key, w, h, Number.isFinite(posY) ? posY : .5);
      painted = null;
    }
    const still = motion.matches;
    const breath = !fire || still ? .86 : .86 + .10 * Math.sin(now * .0019) + .035 * Math.sin(now * .0037);
    if (fire) fire.style.opacity = (breath * scene.gain).toFixed(3);

    const stage = talk();
    const lit = stage ? (dialog || world).querySelector('.tk-standee[data-speaking]') || world.querySelector('[data-stage-speaking]') : null;
    const speaker = lit?.closest('.tk-standee, .fig') || null;
    speaking = actors.has(speaker) ? speaker : null;

    const count = revealedCount(soul);
    if (revealDue(state.seen, count, stage, held())) {
      // the flash is for whoever is being questioned
      const answerer = views.find(([a, v]) => v && a.root.classList.contains('foe'));
      if (still) state.seen = count;
      else if (answerer) {
        const v = answerer[1];
        state.seen = count; state.last = now; painted = null;
        state.hit = { colors:GOLD, strong:false, points:[{ x:v.x, feet:v.y, radius:v.h }] };
      }
    }
    const age = now - state.last;
    if (still || age >= 540) state.hit = null;
    const fade = Math.max(0, Math.min(1, (540 - age) / 460));
    const pulse = state.hit ? Math.max(0, Math.min(1, age / 80)) * fade * (1.9 - .9 * fade) : 0;
    if (state.hit && painted !== state.hit) { painted = state.hit; impact(flash, painted, w, h, scene.day); }
    flash.style.opacity = pulse.toFixed(3);

    for (const [a, v] of views) {
      lightActor(a, v, lights, breath, pulse, state.hit, scene.day);
      const mood = courtMood(a.root, speaking);
      if (a.root.dataset.courtLight !== mood) a.root.dataset.courtLight = mood;
      const on = !!v && mood === 'speaker';
      if (on && (a.poolX !== v.x || a.poolY !== v.y || a.poolH !== v.h)) {
        a.poolX = v.x; a.poolY = v.y; a.poolH = v.h;
        place(a.pool, v.x - v.h * .7, v.y - v.h * .2, v.h * 1.4, v.h * .4);
      }
      if (a.on !== on) { a.on = on; if (on) a.pool.dataset.on = ''; else delete a.pool.dataset.on; }
    }
  }
  world.courtLight = { stop };
  frame = requestAnimationFrame(tick);
  return world.courtLight;
}
