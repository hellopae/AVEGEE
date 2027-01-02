// talk-stage.js — FB9-T4 (owner 24 Dec): in every talk scene the people who speak also STAND in the place behind it.
// Pure data + one "which scene is on stage now" slot. No DOM, no canvas, no game state is written: the renderers (scene.js town map,
// frontier.js gate court, dungeon-view.js border road, talk-stage-view.js interrogation / battle) only READ it and draw.
// Who stands is data per scene (STAGE_SCENES), never guessed from a name: a letter, a voice from afar, somebody who has left or has not arrived does not stand.
import { FIGURE_FACE, standingOf } from './talk-cast.js';
import { soulTalkPortrait } from './talk-portraits.js';

const Z1 = 'img/z1-events/', Z2 = 'img/z2-events/', Z3 = 'img/z3-events/', Z4 = 'img/z4-events/';
const figure = (url, unit, extra = {}) => ({ url, unit, ...extra });
const crew = (key, zone, unit = 1) => ({ crew:key, zone, unit });

/** Small figure per actor id (talk-cast.js ids). Existing standing drawings only - never a half portrait. unit = visible height against an adult officer on the map. */
export const STAGE_ACTORS = Object.freeze({
  nira:crew('nira', null, .95),
  ...Object.fromEntries(['taan', 'plerng', 'kan', 'boon', 'dam'].flatMap(k => ['th', 'asia', 'west', 'cyberhell'].map(z => [`${k}-${z}`, crew(k, z)]))),
  ...Object.fromEntries(['th', 'asia', 'west', 'cyberhell'].map(z => [`guard-${z}`, crew('guard', z, 1.25)])),
  guard:crew('guard', null, 1.25),
  boatman:figure('img/boat/boatman-lung-chaew.webp', 1, { face:'R' }),
  merchant:figure('img/merchant.webp', 1.05, { face:'R' }),
  susanoo:figure(Z2 + 'char-susanoo-asia.webp', 1.3, { face:'R' }),
  tanthasura:figure('img/boss-frontier-th.webp', 1.35),
  yomathat:figure('img/zone-boss-guide-v2.webp', 1.3, { face:'R' }),
  hanuman:figure(Z1 + 'boss-hanuman-th.webp', 1.3),
  'ruler-th':figure('img/hero-boss.webp', 1.4),
  'ruler-asia':figure('img/Asia/hero-boss-asia.webp', 1.4),
  'ruler-west':figure('img/West/hero-boss-west.webp', 1.4),
  'ruler-cyberhell':figure('img/CyberHell/hero-boss-cyberhell.webp', 1.4),
  liangang:figure('img/summon/battle-liangang.webp', 1.25),
  akura:figure('img/Asia/boss-frontier-asia.webp', 1.35),
  kuroha:figure('img/Asia/boss-tester-asia.webp', 1.25),
  wukong:figure(Z2 + 'boss-wukong-asia.webp', 1.2),
  ryujin:figure(Z2 + 'boss-ryujin-asia.webp', 2.3, { wide:true, maxWidth:2.4 }),
  musashi:figure(Z2 + 'char-musashi-asia.webp', 1.1),
  orochi:figure(Z2 + 'boss-orochi-asia.webp', 1.8, { wide:true }),
  home67:figure(Z3 + 'char-home67.webp', 1.05),
  valdric:figure('img/West/boss-frontier-west.webp', 1.3),
  eirlin:figure('img/West/boss-tester-west.webp', 1.15),
  severin:figure('img/West/Boss Zone3-west.webp', 1.35),
  loki:figure(Z3 + 'boss-loki-west.webp', 1.2),
  jormungandr:figure(Z3 + 'boss-jormungandr-west.webp', 2.3, { wide:true, maxWidth:2.4 }),
  cerberus:figure(Z3 + 'boss-cerberus-gate-west.webp', 2.0, { wide:true, maxWidth:2.4 }),
  trojan:figure('img/CyberHell/boss-frontier-cyberhell.webp', 1.35, { wide:true }),
  lumen:figure('img/CyberHell/boss-tester-cyberhell.webp', 1.15),
  archon:figure('img/CyberHell/Boss Zone4-cyberhell.webp', 1.35),
  lupin:figure(Z4 + 'char-lupin.webp', 1),
  'lupin-worker':figure(Z4 + 'char-worker-lupin.webp', 1),
  thor:figure(Z4 + 'col-s9.webp', 1.35),
  lucifer:figure(Z4 + 'col-s10.webp', 1.45),
  phantom404:figure(Z4 + 'boss-phantom404-cyberhell.webp', 1.35),
  khunphaen:figure(Z1 + 'boss-khunphaen-th.webp', 1.05),
  arunadet:figure('img/boss-tester-th.webp', 1.15),
  kumanthong:figure('img/summon/kuman-thong.webp', .8),
  sita:figure(Z1 + 'soul-sita-th.webp', .95),
  wanthong:figure(Z1 + 'soul-wanthong-th.webp', .95),
  ferryman:figure(Z2 + 'soul-orochi-man-asia.webp', .95),
  'satori-father':figure(Z2 + 'soul-satori-father-long.webp', .95),
  'guanyin-father':figure(Z2 + 'soul-guanyin-father-asia.webp', .95),
  'ape-elder':figure(Z2 + 'soul-ape-elder-asia.webp', .85),
  beggar:figure('img/soul-deva-v2.webp', .9),
  'shadow-debtor':figure('img/mob-q-debtor.webp', 1), 'shadow-grudge':figure('img/mob-q-collector.webp', 1),
  'shadow-gauze':figure('img/mob-q-gauze.webp', 1), 'shadow-ash':figure('img/mob-q-tale.webp', 1),
  // SA4 (owner 24 Dec): on the map Guanyin floats on her cloud above the plaza. No file = nobody is drawn.
  guanyin:figure(Z2 + 'char-guanyin-cloud-asia.webp', 1.45, { face:'L', cloud:true }),
});

/** Speakers the game has no standing drawing of: the name plate speaks, nobody is placed (asset list in the report). */
export const NO_STAGE_ART = Object.freeze({ thanthabodi:'ทัณฑบดี' });

const at = (place, ...keys) => Object.fromEntries(keys.map(k => [k, { place }]));
/**
 * Per scene (story key, or 'notice:<id>'). place = where on the town map the scene happens when no road / court picture stands behind it
 * ('dais' default · 'harbor' · 'gate' = the border gate). absent = named in the scene but not physically there · with = there without a line.
 */
export const STAGE_SCENES = Object.freeze({
  asia:{place:'dais',with:['liangang','nira']},
  ...at('harbor', 'boatman-first', 'boatman-ask', 'boatman-sing', 'boatman-verse-th', 'boatman-verse-asia', 'boss-guide-th-praise', 'boss-guide-th-welcome',
    'boss-guide-asia-welcome', 'z2-lian-win', 'z2-lian-lose', 'z3-sev-open', 'z3-sev-win', 'z3-sev-lose', 'z3-sev-collateral', 'z3-jorm-yields',
    'z3-home67-intro', 'z3-home67-join', 'z4-home67-harbor', 'ending-coda'),
  ...at('gate', 'z2-guanyu-open', 'z2-guanyu-win', 'z2-guanyu-lose', 'z2-guard-test-open', 'z2-guard-test-win', 'z2-guard-test-lose', 'boss-guide-th-farewell',
    'boss-guide-asia-farewell', 'z2-yomathat-gift', 'z1-fire', 'z2-fire', 'z3-fire', 'z1-guard-signal', 'z2-guard-signal', 'z3-guard-signal', 'z1-guard-freed',
    'z2-guard-freed', 'z3-guard-freed', 'z3gate-cerberus-open', 'z3gate-cerberus-win', 'z3-vh-frontier', 'z3-vh-guard', 'z2-breach-intro', 'z2-akura-open',
    'z2-akura-down', 'z3-valdric-down', 'z4-troj-pre', 'z4-troj-run', 'z4-wat-join', 'z1-guard-name', 'frontier-th-guard-joins', 'frontier-asia-boss-released',
    'frontier-west-boss-released', 'frontier-cyberhell-boss-released', 'frontier-asia-boss-punished', 'return-water-cave-open', 'return-water-cave-freed',
    'return-father-cave', 'z1-frontier12-father', 'z2-ryujin-open', 'z2-ryujin-win', 'z2-ryujin-lose', 'z34-arrive', 'z4-gate-silent'),
  // the ferryman has just sung: he is the one Yama talks to although he has no line on the page
  'boatman-verse-th':{ place:'harbor', with:['boatman'] }, 'boatman-verse-asia':{ place:'harbor', with:['boatman'] },
  'deva-asia':{ absent:['kuroha'] },                          // his words reach Yama before he has come down
  'notice:z1-tanthasura-back':{ absent:['tanthasura'] },      // Nira reports; he is back in his own arena
  'notice:z2-ape-phantom':{ absent:['phantom404'] },          // Nira found the code; its owner is not in the room
  'z2-lian-open':{place:'dais',with:['liangang']},
  'notice:z2-lian-arrive':{ absent:['liangang'] },            // the general walks to the dais after this notice
  'notice:z3-sev-arrive':{ absent:['severin'] },
  'z4-lupin-catch':{ disguise:{ worker:'lupin-worker', lupin:'lupin' } },   // one man: the worker until his hood comes off
  'z4-reveal':{ unmasks:'phantom404' },
  // BN1: Boon and Megumi are on Buffer's screen, not in the court
  ...Object.fromEntries(['boon-e3', 'boon-e3-r0', 'boon-e3-r1'].map(k => [k, { absent:['boon-th', 'boon-asia'] }])),
});
export const sceneRule = id => STAGE_SCENES[id] || {};

const LETTER = /^(?:จดหมาย|Letter)/;

/** Facing of a standing drawing as the file is drawn (viewer's side). Officers: the guards and Zone 3's crew are drawn facing right, everybody else left
 *  (the same split as battle-facing.js TEAM_DRAWN_FACING_RIGHT; looked at one by one, FB10). */
function faceOf(spec, zone) {
  if (spec.crew) return spec.crew === 'guard' || spec.crew !== 'nira' && zone === 'west' ? 'R' : 'L';
  return spec.face || FIGURE_FACE[spec.url] || soulTalkPortrait(spec.url).face;
}

/** One actor id -> what to draw, or null (no drawing). soulArt = the standing picture of the soul the scene is about. */
export function figureFor(id, { zone = 'th', soulArt = '' } = {}) {
  let spec = STAGE_ACTORS[id];
  if ((id === 'soul' || id === 'worker' || id === 'spirit') && soulArt) spec = figure(soulArt, .95);
  if (!spec) return null;
  if (spec.crew) return { ...spec, id, zone:spec.zone || zone, face:faceOf(spec, spec.zone || zone) };
  return { ...spec, id, face:faceOf(spec) };
}

/**
 * Who stands in one scene.
 * lines = the talk lines (talk-script.js; `actor` = who says it, `who` = the plate) · partner = id of the person the scene is about though they do not speak
 * -> { ids:[actor id in order of first words], missing:[ids without a drawing], absent:[ids kept off by the scene's rule], place }
 */
export function stageCast({ sceneId = '', lines = [], partner = '' } = {}) {
  const rule = sceneRule(sceneId);
  const ids = [], absent = [], missing = [];
  const take = raw => {
    const id = rule.disguise?.[raw] || raw;
    if (!id || id === 'yama' || ids.includes(id) || absent.includes(id) || missing.includes(id)) return;
    if (rule.absent?.includes(raw)) absent.push(id);
    else if (!STAGE_ACTORS[id] && !['soul', 'worker', 'spirit'].includes(id)) missing.push(id);
    else ids.push(id);
  };
  // a voice-only page has no name plate (who = '') but still an actor
  for (const line of lines) if (!line.card && line.speaker !== 'none' && (line.who || line.actor) && !LETTER.test(line.who || '')) take(line.actor);
  take(partner);
  for (const other of rule.with || []) take(other);
  return { ids, absent, missing, place:rule.place || 'dais' };
}

/** The standing actor a notice announces (its profile picture -> the drawing -> the id), '' = none. */
export function partnerOf(art, soulArt = '') {
  const url = standingOf(art || '');
  const hit = Object.entries(STAGE_ACTORS).find(([, spec]) => spec.url === url);
  if (hit) return hit[0];
  return soulArt || /\/soul-[^/]*\.webp/.test(url) ? 'soul' : '';
}

// ---------------------------------------------------------------- the stage that is up now
let active = null;

/** spec = { sceneId, where:'map'|'road'|'arena'|'court', zone, lines, partner, soulArt, alive:() => bool } -> handle */
export function openStage(spec) {
  const cast = stageCast(spec);
  const mine = { ...spec, ...cast, speaker:'', listener:'', frame:null, openedAt:Date.now(), disguise:sceneRule(spec.sceneId).disguise || null };
  active = mine;
  return {
    speak(actor, reveal) {
      const next = mine.disguise?.[actor] || actor || '';
      if (next && mine.speaker && next !== mine.speaker) mine.listener = mine.speaker;   // an answer goes to whoever spoke before
      mine.speaker = next; mine.reveal = !!reveal; mine.onSpeak?.(mine.speaker); return this;   // reveal = this line tells an opened fact (BL2)
    },
    close() { if (active === mine) active = null; },
    get stage() { return mine; },
  };
}

/** The stage of the talk on screen, or null. `where` narrows it to one kind of picture. A scene whose window is gone drops by itself. */
export function talkStage(where = '') {
  if (active && active.alive && !active.alive()) active = null;
  return active && (!where || active.where === where) ? active : null;
}
export const closeStage = () => { active = null; };

// ---------------------------------------------------------------- FB10: who stands close to whom, and who looks at whom
const CREW_MATE = /^(?:taan|plerng|kan|boon|dam|guard)(?:-|$)/;
/** The soul a scene is about -> the one of the scene who belongs at their side when it is not a crew member. */
const CLOSE = Object.freeze({ 'ape-elder':'wukong', wanthong:'khunphaen' });   // Hanuman beside Sita would cover Yama: he keeps the other side and they turn to each other
/** Two people of a scene who belong together (a relative handing over a bowl of soup must not stand across the dais): { soul, mate } or null. */
export function closePair(ids) {
  for (const soul of ['soul', 'spirit', 'satori-father', ...Object.keys(CLOSE)]) {
    if (!ids.includes(soul)) continue;
    const mate = CLOSE[soul] ? ids.find(id => id === CLOSE[soul]) : ids.find(id => CREW_MATE.test(id));
    if (mate) return { soul, mate };
  }
  return null;
}
/**
 * Who looks which way (owner 24 Dec: people who talk face each other). people = [{ id, x }] with Yama among them.
 * Everybody looks at the one who speaks; the speaker looks at whoever spoke before, else at Yama - except the relative beside the soul (closePair), who speaks
 * to that soul. While a page is only told, all look at the one the scene is about, and that one and the relative beside them look at each other. -> Map id -> 'L' | 'R'
 */
export function whoLooksWhere(people, { speaker = '', listener = '' } = {}) {
  const find = id => id && people.find(p => p.id === id), ids = people.map(p => p.id);
  const yama = find('yama'), pair = closePair(ids);
  const focus = find(pair?.soul) || find('soul') || find('spirit') || people.find(p => p.id !== 'yama' && p.id !== 'nira') || find('nira');
  const other = find(pair?.mate) || yama, talker = find(speaker);
  const target = p => {
    if (talker && p !== talker) return talker;
    // TF1 (owner 25 Dec, trailer t13-t15): whoever stands beside the soul keeps looking at them while speaking, never back over to Yama
    if (talker && pair && talker.id === pair.mate) return focus;
    if (talker && find(listener) && find(listener) !== p) return find(listener);
    if (talker) return p === yama ? focus : yama || focus;   // the first words of a scene are for Yama
    return p === focus ? other : focus;
  };
  return new Map(people.map(p => {
    const t = target(p);
    return [p.id, t && t.x < p.x ? 'L' : t && t.x > p.x ? 'R' : p.face || 'R'];
  }));
}

// ---------------------------------------------------------------- where they stand on a map
/** Offsets from Yama's feet (map units), filled in order of first words: a shallow arc on the carpet in front of him, then the sides. */
export const STAGE_SLOTS = Object.freeze([[50, 6], [-50, 4], [24, 15], [-26, 15], [-74, -4], [70, -10], [-48, -12], [0, 20]]);
export const DAIS_HERO = Object.freeze({ x:1840, y:967 });   // on the carpet in front of the throne (floor of all four dais drawings)
export const DAIS_NIRA = Object.freeze({ x:1924, y:961 });
const CLOUD_SLOT = Object.freeze([60, 16]);
/** closePair(): the soul on Yama's right, the relative between the two and half a step nearer to us (the owner's own drawing). */
const PAIR_SLOTS = Object.freeze({ soul:[57, 3], mate:[25, 17], big:[31, 18] });   // big = a guard or Wukong: clear of Yama

/** FB12-TK2 (owner 25 Dec, t16): everybody standing on the judgement dais in a talk is drawn this much smaller - all alike, so their sizes among
 *  themselves stay. The camera still frames the full-size group (talk-stage-town.js), so it does not zoom them big again. */
export const DAIS_FIGURE_SCALE = .8;
export const TALK_YAMA_SCALE = 1.2;
/** FB12-TK1 (owner 25 Dec, t16): on the dais Yama steps straight back to the foot of the throne and Nira back and in, so the one speaking and
 *  the soul in front of them are not covered. Map units from where each used to stand; a shallow dais takes as much of the step as its floor has. */
export const DAIS_BACK = Object.freeze({ yama:[0, -50], nira:[-24, -43] });
/** FB12B-X6 (owner 25 Dec, u4): zone 2's throne stands forward, so straight back put Yama in front of it. There he stands down and to the left of it,
 *  where the owner drew him. FB12C-Y1: zones 3 and 4 the same way, each clear of its own wider throne.
 *  Zone -> Yama's step, in place of DAIS_BACK.yama; a zone that is not listed keeps that. */
export const DAIS_BACK_YAMA = Object.freeze({ asia:Object.freeze([-17, -6]), west:Object.freeze([-25, -7]), cyberhell:Object.freeze([-22, -17]) });
function stepBack(from, [dx, dy], canStand) {
  for (let f = 1; f > 0; f -= .05) {
    const x = from.x + dx * f, y = from.y + dy * f;
    if (canStand(x, y)) return { x, y };
  }
  return { x:from.x, y:from.y };
}

/**
 * ids = who stands (Nira may be among them) · hero = Yama's feet · nira = Nira's own post there · canStand(x, y) = walkable floor
 * -> [{ id, x, y, face }] in the order given. Nobody shares a spot; a spot off the floor slides to the nearest free floor.
 * The list's `.hero` = where Yama himself stands. dais = the judgement dais: Yama and Nira stand back (DAIS_BACK, zone = whose dais), everybody else
 * keeps the places around the old spot.
 */
export function stagePlaces({ ids, hero, nira = null, canStand = () => true, wide = () => false, dais = false, zone = '' }) {
  const yama = dais ? stepBack(hero, DAIS_BACK_YAMA[zone] || DAIS_BACK.yama, canStand) : { x:hero.x, y:hero.y };
  const taken = dais ? [{ x:hero.x, y:hero.y }, yama] : [yama];
  const free = (x, y) => canStand(x, y) && taken.every(p => Math.hypot(p.x - x, (p.y - y) * 1.6) > 30);
  const settle = (x, y) => {
    if (free(x, y)) return { x, y };
    for (let r = 10; r <= 90; r += 10) for (let a = 0; a < 16; a++) {
      const px = x + Math.cos(a * Math.PI / 8) * r, py = y + Math.sin(a * Math.PI / 8) * r * .6;
      if (free(px, py)) return { x:px, y:py };
    }
    return { x, y };
  };
  let niraSpot = ids.includes('nira') ? (nira || settle(hero.x - 90, hero.y - 8)) : null;   // off the dais: clear of the slot on his left, on real floor (the pier is narrow)
  if (dais && niraSpot) niraSpot = stepBack(niraSpot, DAIS_BACK.nira, canStand);
  if (niraSpot) taken.push(niraSpot);
  const pair = closePair(ids), slots = STAGE_SLOTS.filter(s => !pair || s[0] !== 50 && s[0] !== 24), paired = new Map();
  if (pair) for (const who of ['soul', 'mate']) {
    const [dx, dy] = PAIR_SLOTS[who === 'mate' && STAGE_ACTORS[pair.mate]?.unit > 1.1 ? 'big' : who], spot = settle(hero.x + dx, hero.y + dy);
    paired.set(pair[who], spot); taken.push(spot);
  }
  const places = ids.map(id => {
    let at;
    if (id === 'nira') at = niraSpot;
    else if (paired.has(id)) at = paired.get(id);
    else {
      const [dx, dy] = id === 'guanyin' ? CLOUD_SLOT : (id === 'guanyin-father' ? STAGE_SLOTS[1] : slots.shift() || [0, 48]);
      if (id === 'guanyin-father') slots.splice(slots.findIndex(s => s === STAGE_SLOTS[1]), 1);
      const far = wide(id) ? 1.35 : 1;
      at = id === 'guanyin' ? { x:hero.x + dx, y:hero.y + dy } : settle(hero.x + dx * far, hero.y + dy);   // the cloud hangs in the air: no floor to find
      taken.push(at);
    }
    return { id, x:at.x, y:at.y, face:at.x >= yama.x ? 'L' : 'R' };   // towards where he really stands
  });
  // framed = the spot the camera frames for him: a zone's own step (X6) moves Yama on the drawing, not the drawing on the screen
  return Object.assign(places, { hero:yama, framed:dais && DAIS_BACK_YAMA[zone] ? stepBack(hero, DAIS_BACK.yama, canStand) : yama });
}
