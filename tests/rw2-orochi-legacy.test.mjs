import test from 'node:test';
import assert from 'node:assert/strict';
import { easternCourt, reload, win } from './rw2-helpers.mjs';

test('old pre-ninth saves remain on the main route', () => {
  for (const n of [7,8]) {
    const g = reload(easternCourt(n), true);
    assert.equal(g.orochiArchiveAvailable(), false);
    assert.equal(g.queue.filter(s => s.case === 'orochiman').length, n === 8 ? 1 : 0);
  }
});

for (const [zone,n,finished] of [['asia',9],['asia',11],['asia',15],['west',15],['cyberhell',15],['th',15,true]])
  test('archive at ' + zone + ' after ' + n + ' leaves the branch and docket intact', () => {
    let g = easternCourt(n);
    if (n >= 11) g.zoneEvents.asia.asiaRageBreach = 'cleared';
    if (n >= 15) g.bossCleared.asia = true;
    g.zone = zone;
    g.gameCompleted = !!finished;
    g = reload(g, true);
    assert.ok(g.orochiArchiveAvailable());
    assert.ok(!g.weapons.owned.kusanagi);
    if (n >= 11 && zone === 'asia') assert.ok(g.zoneEventGateReady());
    const progress = () => JSON.stringify([g.zone,g.zoneCases,g.bossCleared,g.gameCompleted,g.queue.map(s => s.id)]);
    const before = progress();
    const s = g.openOrochiFile();
    g.press(s,0);
    g = reload(g);
    while (g.storyQueue.length) g.completeStory(); // Finish any earlier branch introduction.
    const file = g.openOrochiFile();
    assert.equal(file.id, s.id);
    assert.ok(file.lines[0].used);
    const coin = g.coin;
    assert.ok(g.assign(file.id, 'dab', 'taan', 4));
    assert.equal(g.coin, coin);
    g.completeStory();
    assert.equal(g.startZoneEvent('asiaOrochi').zone, 'asia');
    win(g);
    assert.equal(progress(), before);
    assert.equal(g.orochiArchiveAvailable(), false);
    g.completeStory();
    g.completeStory();
    assert.ok(g.weapons.owned.kusanagi);
  });
