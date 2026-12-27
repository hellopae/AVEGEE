// FB13-EV4 (owner 27 Dec, e24): when a released border lord is seen off, Yama is at the border gate of that zone, not back at the judgment dais.
import test from 'node:test';
import assert from 'node:assert/strict';
globalThis.Image ??= class {};
const { createGame } = await import('../src/game.js');
const { queueBossJustice, releaseBoss, bossJusticeCase } = await import('../src/boss-justice.js');
const { SPOTS, FRONTIER } = await import('../src/data.js');

const EVENTS = { th:['frontierBreach','frontierBreach'], asia:['zoneEvent','asiaRageBreach'], west:['zoneEvent','westVampireBreach'], cyberhell:['zoneEvent','cyberBreach'] };

test('every zone: the lord is tried at the dais and released with Yama at the gate, also through a save', () => {
  for (const [zone, [kind, eventKey]] of Object.entries(EVENTS)) {
    const make = () => { const g = createGame(); g.save = () => true; g.onChange = () => {}; return g; };
    const g = make(); g.zone = zone;
    assert.equal(queueBossJustice(g, { zone, kind, eventKey, over:'win', foes:[{ sp:`boss-frontier-${zone}`, who:'lord', boss:true }] }), true, zone);
    const throne = [SPOTS.throne.x - 45, SPOTS.throne.y + 20];
    assert.deepEqual([g.player.x, g.player.y], throne, `${zone}: the trial is still at the dais`);
    bossJusticeCase(g).phase = 'aftermath';
    assert.equal(releaseBoss(g), true);
    assert.deepEqual([g.player.x, g.player.y], [FRONTIER.x, FRONTIER.y], zone);
    assert.equal(g.bossJustice.gateReturn, zone);
    const loaded = make(); assert.equal(loaded.restore(JSON.parse(JSON.stringify(g.snapshot()))), true);
    assert.equal(loaded.bossJustice.gateReturn, zone, `${zone}: a save taken before the court opens keeps the return`);
  }
});
