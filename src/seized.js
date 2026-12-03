// T8c (Rae R2 part D section 7 · owner D6): after the AI Scammer Robot falls (case 10 of Zone 4) Zones 1-3 are seized - the harbours are locked, the reapers stand controlled, and Yama + Nira walk back through the frontiers
// Zone 4 -> 3 -> 2 -> 1, freeing the controlled lord of each (Trojan-9 at the Zone 4 frontier, Valdric, Akura, Tanthasura). Rules only: the story / events live in signal-arc.js + z4g-return.js.
import { SEIZED_NEXT, SEIZED_EVENT, Z4G_KEYS } from './seized-keys.js';
const ev = (g, zone, key) => g.zoneEvents?.[zone]?.[key];
const freed = (g, zone) => ev(g, zone, SEIZED_EVENT[zone]) === 'cleared';
/** the seizure lasts from the fall of the record-hall robot until the signal is closed back in Zone 4 (cyber-signal-close) */
export const seizedActive = g => (ev(g, 'cyberhell', 'cyberSala') === 'cleared' || freed(g, 'cyberhell')) && ev(g, 'cyberhell', 'signalClose') !== 'cleared';
/** a zone of 1-3 whose lord is still controlled: its reapers stand still (no work, no new souls) */
export const zoneSeized = (g, zone = g.zone) => zone !== 'cyberhell' && !!SEIZED_EVENT[zone] && seizedActive(g) && !freed(g, zone);
/** The return crossing puts this zone's Guard encounter on the route once. */
export const returnGuardPending = (g, zone = g.zone) => zoneSeized(g, zone) &&
  ['pending','active'].includes(ev(g, zone, Z4G_KEYS.guardEvent));
// Saves that have reached a guard on the return trip have already passed its crossing.
const reachedReturnGate = (g, zone) => ev(g, zone, Z4G_KEYS.guardEvent) || g.storySeen?.[Z4G_KEYS.fire[zone]];
export const walkBackCavePending = g => zoneSeized(g, 'asia')
  && ev(g, 'west', Z4G_KEYS.caveEvent) !== 'cleared'
  && !reachedReturnGate(g, 'asia');
export const fatherCavePending = g => zoneSeized(g, 'th')
  && !g.storySeen?.[Z4G_KEYS.fatherCaveStory]
  && !reachedReturnGate(g, 'th');

/** E7 (owner 3 Dec, Zone 4 quest helper): the record hall of Zone 4 is held by the AI Scammer Robot (PHANTOM-404) from the moment case 10 opens until it falls - the hypnosis keeps Lupin from answering.
 *  States are the event's own (`cyberSala`): 'pending' / 'active' = held · 'cleared' = the robot fell (a save that is past it is free at once) · anything else = case 10 has not been reached yet. */
export const hallHeldByRobot = g => ['pending', 'active'].includes(ev(g, 'cyberhell', 'cyberSala'));

/** A helper answers again when their own return fight is won (Lupin: when the AI Scammer Robot falls). */
export function returnSummonerBlock(g, key) {
  if (key === 'lupin' && hallHeldByRobot(g)) return 'controlled';
  if (key === 'jormungandr' && zoneSeized(g, 'west')) return 'controlled';
  if (key === 'liangang' && zoneSeized(g, 'asia')) return 'controlled';
  if (key === 'yomathat' && zoneSeized(g, 'th')) return 'controlled';
  if ((key === 'ryujin' || key === 'musashi') && walkBackCavePending(g)) return 'controlled';
  return '';
}

/** May this zone's harbour carry boats? NR-1 opens each; Zone 4 opens when all three are freed. */
export const harbourOpen = (g, zone) => !seizedActive(g) || (zone === 'cyberhell' ? ['west', 'asia', 'th'].every(z => freed(g, z)) : freed(g, zone));
/** the zone the walk back leads to from the current one, or null (not seized / its own lord not freed yet / nothing below) */
export const walkBackTarget = (g, zone = g.zone) => seizedActive(g) && SEIZED_NEXT[zone] && freed(g, zone) ? SEIZED_NEXT[zone] : null;
