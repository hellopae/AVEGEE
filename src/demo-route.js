import { isDemo } from './build-target.js';
import { ZONE_EVENTS, GUARD_POST } from './data.js';
import { actorFromLegacy, snapshotRoster, syncRoster } from './roster.js';

export const DEMO_CASE = 'orchard';
const campaign = ZONE_EVENTS.th[1].waves;
export const breachWaves = isDemo ? [
  campaign[0].map(row => ({ ...row, atk:[5, 8] })),
  campaign.at(-1).map(row => ({ ...row, hp:180, atk:[7, 11] })),
] : campaign;

// The court, ferry, site and story queue already have durable state. Only the
// station visit needs a marker between the last escort and the battle preview.
export function demoStep(g, now = Date.now()) {
  if (!isDemo) return null;
  if (g.battle) return g.battle.wave === 1 ? 'wave' : 'boss';
  const status = g.frontierBreachStatus();
  if (status === 'cleared') return g.storyQueue.length ? 'guard' : 'end';
  if (status === 'pending') return 'retry';
  if (g.storySeen['demo-station']) return 'bridge';
  const site = g.stations.find(s => s.def.k === 'krata');
  if (g.casesDone) {
    if (g.pendingVerdictScene || g.pendingWarn) return 'verdict';
    return site?.slots[0]?.pendingUntil > now ? 'escort' : 'station';
  }
  if (!g.queue[0]?.courtDisembarked) return g.courtClosed ? 'court' : 'ferry';
  if (!site) return 'build';
  return site.build || site.repair || site.fire ? 'construction' : 'trial';
}

export function visitDemoStation(g) {
  if (demoStep(g) !== 'station') return false;
  g.storySeen['demo-station'] = true;
  g.save();
  return true;
}

// One checkpoint for the entire encounter. Closing the browser or losing
// discards spent items, cooldowns, KOs and a partially played finishing move.
export function startDemoBattle(g) {
  if (!['bridge', 'retry'].includes(demoStep(g)) || g.over) return null;
  (g.zoneEvents.th ||= {}).frontierBreach = 'pending';
  const checkpoint = structuredClone(g.snapshot());
  g.crew = ['taan','nira'].map(k => actorFromLegacy({morale:100}, 'th', k));
  g.guard = g.guardReserve = null;
  syncRoster(g);
  g.frontierOf().team = ['taan','nira'];
  g.hp = g.hpMax = 100;
  g.mp = g.mpMax = 40;
  g.fireAmmo = g.fireAmmoMax = 3;
  g.weapons = {owned:{}, equipped:null};
  g.inventory = {};
  g.abilities.teamJudgment = false;
  g.demoCheckpoint = checkpoint;
  const battle = g.startFrontierBreach();
  if (!battle) restoreDemoCourt(g);
  return battle;
}

// Persist the two rewards as soon as the finishing blow lands. The result
// button and the animation can both be interrupted by a browser close.
export function saveDemoVictory(g) {
  const court = g.demoCheckpoint;
  const guard = actorFromLegacy({x:GUARD_POST[0], y:GUARD_POST[1]}, 'th', 'guard');
  court.zoneEvents.th.frontierBreach = 'cleared';
  court.abilities.teamJudgment = true;
  court.guard = guard;
  Object.assign(court.roster, snapshotRoster({[guard.id]:guard}));
  court.storyQueue = structuredClone(g.storyQueue);
  g.save();
}

export function demoSave(g) {
  return {...structuredClone(g.demoCheckpoint), at:Date.now(), playTimeMs:g.playTimeMs};
}

export function restoreDemoCourt(g) {
  const checkpoint = demoSave(g);
  delete g.demoCheckpoint;
  g.restore(checkpoint);
}

// Map escorts use wall timestamps. Keep the walk on screen even if the
// player spends longer than the trip reading the verdict or closes the tab.
export function delayDemoEscort(g, ms) {
  if (!g.transits.length || !(ms > 0)) return;
  for (const trip of g.transits) {
    for (const key of ['started','pickupAt','departAt','arriveAt']) {
      if (trip[key] != null) trip[key] += ms;
    }
    const slot = g.stations.find(s => s.def.k === 'krata')?.slots.find(s => s.soul.id === trip.id);
    if (slot) slot.pendingUntil = trip.arriveAt;
  }
}
