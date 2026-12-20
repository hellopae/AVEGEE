import { westDevaPosition } from './west-events.js';
import { t } from './i18n.js';
// Reusable deva actors: register another zone here; event keys stay in zoneEvents.
export const DEVA_MAP = {
  cyberhell:{ key:'cyberRescue', prerequisite:null, x:1715, y:1285 },   // Q4-6: was (1500,1287.5), now under the x1.5 tea pavilion; same road, east of it
  west:{ key:'westDevaTest', prerequisite:'westVampireBreach', x:1160, y:400 },
  // Z2-EVENTS: was (1120,400) from the 1x map - on the 2x ground that spot is a cliff nobody can walk to (nearest walkable point 240 px away > the 100 px reach),
  // so Kuroha could not be talked to. He now waits on the court plaza (SPOTS.plaza 1862,1090), as Rae writes: "ลานหน้าศาล".
  // N3-MP11 (owner 27 Nov, m5): at (2050,1100) the old bonsai beside the stairs - and the tree he marked in the same place (src/town-asia-n3.js) - hid the whole figure.  Up and a little right, onto the open ring between
  // the dais and the torch pillar (2100,1080): the nearest spot clear of every tree crown, still on the walkable ring (the 100 px talk reach is met from the plaza).
  asia:{ key:'asiaDevaTest', prerequisite:'asiaPrisonFire', x:2070, y:1060 },
};
export const DEVA_DESCENT_MS = 3200;
// art key: th sprite sits at img root; other zones resolve 'boss-tester' via the zone manifest (artUrl)
export function devaMapActors(g, now = Date.now()) {
  const def = DEVA_MAP[g.zone];
  if (!def || g.zoneEventStatus(def.key) === 'cleared') return [];
  const phase = g.devaVisits?.[g.zone]?.phase;
  const descending = phase === 'descending';
  const waiting = phase === 'waiting' || (!phase && g.zoneEventStatus(def.prerequisite) === 'cleared');
  if (g.zone === 'cyberhell') {
    return [{ ...def, id:'deva:cyberhell', art:'boss-tester', sourceZone:'cyberhell',
      enabled:phase === 'waiting', label:t('deva.map.test') }];
  }
  if (g.zone === 'west') {
    const visit = g.devaVisits?.west;
    if (!visit || !['descending','intro','waiting'].includes(phase)) return [];
    const pose = westDevaPosition(visit);
    return [{ ...def, ...pose, id:'deva:west', art:'boss-tester', sourceZone:'west',
      moving:descending && pose.moving, enabled:waiting && g.zoneEventStatus(def.key) === 'pending', label:t('deva.map.test') }];
  }
  if (!descending && !waiting) return [];
  const progress = descending ? Math.min(1, Math.max(0, (now - (g.devaDescentStartedAt || now)) / DEVA_DESCENT_MS)) : 1;
  return [{ ...def, id:`deva:${g.zone}`, art:g.zone === 'th' ? 'boss-tester-th' : 'boss-tester', sourceZone:g.zone,
    y:descending ? -100 + (def.y + 100) * progress : def.y,
    moving:descending && progress < 1, direction:'down', face:1, distance:(def.y + 100) * progress,
    enabled:waiting && g.zoneEventStatus(def.key) === 'pending', label:t('deva.map.test') }];
}
export function prisonEventBurning(g) {
  return g.zone === 'asia' && ['pending','active'].includes(g.zoneEventStatus('asiaPrisonFire'));
}
