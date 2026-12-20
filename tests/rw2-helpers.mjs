import assert from 'node:assert/strict';
import { createGame } from '../src/game.js';
import { STATIONS } from '../src/data.js';

globalThis.document = { documentElement:{} };
globalThis.Image = class { set src(value) {} };

export function easternCourt(n = 8) {
  const g = createGame();
  g.save = () => true;
  g.zone = 'asia';
  g.queue = [];
  g.zoneEvents.asia = { asiaWukong:'cleared', asiaDevaTest:'cleared', asiaPrisonFire:'cleared' };
  g.storyCaseDone.apeelder = true;
  g.zoneCases.asia = n;
  g.casesDone = 15 + n;
  for (const k of ['krata', 'dab']) if (!g.stations.some(s => s.def.k === k))
    g.stations.push({def:STATIONS.find(s => s.k === k), build:0, slots:[], crewK:null, fire:0, intensity:1});
  return g;
}
export function reload(g, legacy = false) {
  const d = JSON.parse(JSON.stringify(g.snapshot()));
  if (legacy) delete d.orochi;
  const loaded = createGame();
  loaded.save = () => true;
  loaded.restore(d);
  return loaded;
}
export function sentence(g, destination = 'dab') {
  g.ensureStoryCase();
  const s = g.orochiArchiveAvailable() ? g.openOrochiFile() : g.queue[0];
  assert.equal(s.case, 'orochiman');
  g.ackNotice('z2-orochi-arrive');
  assert.ok(g.assign(s.id, destination, 'taan', 4));
  return s;
}
export function fight(g) {
  sentence(g);
  g.completeStory();
  assert.ok(g.startZoneEvent('asiaOrochi'));
  return g.battle;
}
export function win(g) {
  g.battle.foes[0].hp = 1;
  g.battleAct('atk');
  assert.equal(g.battle.over, 'win');
  g.endBattle();
}
