import { t } from './i18n.js';
import { ZONE_EVENTS, MOB, CHALLENGE_STAND, BOSS_NAMES } from './data.js';
// Display actors only: the existing event remains responsible for combat stats/rewards.
const ADD_STANDS = [{ x:.33, y:.53 }, { x:.655, y:.53 }];   // FB13-EV1a: their places in the two ranks (see BREACH_CROWD_POINTS)
// the Cyber court's open floor starts lower (its barriers cover the top of the ranks): the same two ranks, a little tighter from y .41
const rankY = (zone, y) => zone === 'cyberhell' ? Math.round((.41 + (y - .36) * .86) * 1000) / 1000 : y;
export function breachApproachActors(zone, key) {
  if (!['frontierBreach','asiaRageBreach','westVampireBreach','cyberBreach','cyberSignal','signalTh','signalAsia','signalWest'].includes(key)) return [];
  const ev = ZONE_EVENTS[zone]?.find(ev => ev.k === key);
  const boss = ev?.waves.flat().find(foe => foe.boss);
  if (!boss) return [];
  // artUrl() appends the zone suffix itself, so non-th keys must not carry it (else 404 -> emoji fallback)
  const mob = ev.waves[0][0];
  const addArt = mob.sp || MOB.kinds[mob.kind].img;
  return [
    { id:'breach:boss', ...CHALLENGE_STAND[zone], art:boss.sp.replace(/-(asia|west|cyberhell)$/, ''), name:BOSS_NAMES[zone].frontier, boss:true, hypno:!!ev.signal, arrived:true },
    { id:'breach:add:1', x:ADD_STANDS[0].x, y:rankY(zone, ADD_STANDS[0].y), art:addArt, name:t('event.frontierBreach.marker'), arrived:true, hypno:!!ev.signal },
    { id:'breach:add:2', x:ADD_STANDS[1].x, y:rankY(zone, ADD_STANDS[1].y), art:ev.waves[0][1]?.sp || addArt, name:t('event.frontierBreach.marker'), arrived:true, hypno:!!ev.signal },
  ];
}

/** FB13-EV1a (owner 27 Dec, e5): the army waits in two ranks, one down each side of the court, standing still (they breathe on the spot) and facing Yama.
 *  The rest of the army (FB3-T5) is DISPLAY ONLY - never a fight target, not counted in the "enemies n/3" line. Points are [x, y] in picture units (0-1) like
 *  CHALLENGE_STAND: each side lists its three places in the rank (the fourth is one of the two old adds) and then spares for a court whose picture has a prop
 *  on one of them; the first three the zone's floor allows are used. The middle of the court stays open for Yama, the gate and the exit. */
export const BREACH_CROWD_POINTS = {
  left:[[.32,.36], [.325,.445], [.335,.615], [.31,.40], [.31,.49], [.31,.57], [.29,.53], [.345,.31], [.255,.45], [.255,.57]],
  right:[[.67,.36], [.665,.445], [.645,.615], [.68,.40], [.68,.49], [.68,.57], [.70,.53], [.64,.31], [.73,.45], [.73,.57]],
};
const CROWD_APART = [.06, .05];   // [x, y] distance kept between two figures
export function breachCrowdActors(zone, key, walkable = () => true) {
  const old = breachApproachActors(zone, key);
  if (!old.length) return [];
  const ev = ZONE_EVENTS[zone]?.find(ev => ev.k === key);
  const arts = [...new Set(ev.waves.flat().filter(f => !f.boss && (f.sp || f.kind != null)).map(f => f.sp || MOB.kinds[f.kind]?.img).filter(Boolean))];
  if (!arts.length) return [];
  const placed = old.map(a => [a.x, a.y]), out = [];
  for (const side of ['left', 'right']) {
    let n = 0;
    for (const [x, rank] of BREACH_CROWD_POINTS[side]) {
      if (n >= 3) break;
      const y = rankY(zone, rank);
      if (!walkable(x, y) || placed.some(([px, py]) => Math.abs(px - x) < CROWD_APART[0] && Math.abs(py - y) < CROWD_APART[1])) continue;
      placed.push([x, y]); n++;
      out.push({ id:`breach:crowd:${out.length}`, x, y, art:arts[out.length % arts.length], name:t('event.frontierBreach.marker'), arrived:true, crowd:true, hypno:!!ev?.signal });
    }
  }
  return out;
}

/** Where a swaying figure is at time t (ms): a slow back-and-forth along x with a small wobble in y.
 *  `moving` is true while it is really going somewhere (the walk bob), false for the beat at either end (it stands and breathes). face = +1 right / -1 left. Reduced motion: it stands still. */
export function swayPose(en, t, reduced = false) {
  const s = en.sway;
  if (!s || reduced) return { x:en.x, y:en.y, face:null, moving:false };
  const w = t / s.period * Math.PI * 2 + s.phase, c = Math.cos(w);
  return { x:en.x + Math.sin(w) * s.ax, y:en.y + Math.sin(w * .5) * s.ay, face:c >= 0 ? 1 : -1, moving:Math.abs(c) > .3 };
}
