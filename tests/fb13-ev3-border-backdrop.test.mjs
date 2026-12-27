// FB13-EV3 (owner 27 Dec, e12-e14): the border fight of every zone stands at that zone's border gate, not on the judgment dais or the town map.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
globalThis.Image ??= class {};
const { battleBackground } = await import('../src/battle-background.js');
const { createGame } = await import('../src/game.js');
const { ZONE_EVENTS } = await import('../src/data.js');

test('every breach wave and gate fight uses the border backdrop of its zone', () => {
  const want = { th:'img/frontier-route/battle-gate-th-v1.webp', asia:'img/frontier-route/battle-gate-asia-v1.webp',
    west:'img/frontier-route/battle-gate-west-v1.webp', cyberhell:'img/frontier-route/battle-gate-cyberhell-v1.webp' };
  for (const [zone, events] of Object.entries(ZONE_EVENTS)) for (const ev of events.filter(e => e.team === 'frontier' || e.returnGuard)) {
    const g = createGame(); g.save = () => true; g.onChange = () => {}; g.zone = zone;
    g.zoneEvents[zone] = { [ev.k]:'pending' };
    if (ev.k === 'frontierBreach') g.startFrontierBreach(); else g.startZoneEvent(ev.k);
    if (!g.battle) continue;   // an event with further requirements is covered by its own tests
    assert.equal(battleBackground(zone, g.battle, g.player), want[zone], `${zone} ${ev.k}`);
    assert.ok(existsSync(new URL(`../${want[zone]}`, import.meta.url)));
  }
});

test('the three later breaches really start in this test', () => {
  for (const [zone, key] of [['asia','asiaRageBreach'], ['west','westVampireBreach'], ['cyberhell','cyberBreach']]) {
    const g = createGame(); g.save = () => true; g.onChange = () => {}; g.zone = zone; g.zoneEvents[zone] = { [key]:'pending' };
    g.startZoneEvent(key); assert.equal(g.battle?.borderCourt, true, key);
  }
});
