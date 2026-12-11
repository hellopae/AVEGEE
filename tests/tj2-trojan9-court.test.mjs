import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  ARENA_STORIES, advanceBossJustice, bossJusticeActors, bossJusticeAnswer, bossJusticeCase,
  interrogateBoss, mirrorBoss, queueBossJustice, sentenceBoss,
} from '../src/boss-justice.js';
import { finalCourtMarkup } from '../src/boss-court-view.js';
import { INTENSITY_NAME, STATIONS } from '../src/data.js';
import { createGame } from '../src/game.js';
import { setLang } from '../src/i18n.js';
import { storyOf } from '../src/story.js';
import { zoneTiers } from '../src/asset-preload.js';
import { CYBER_TRIAL, Z4T_ART } from '../src/z4d-trojan.js';
import { zone4 } from './helpers/zone4.mjs';

const scenes = ARENA_STORIES.cyberhell;
const answer = { station:'lan', crew:'taan', intensity:2 };

function beatTrojan(g) {
  g.zoneCases.cyberhell = 7;
  g.refreshZoneEvents();
  const b = g.startZoneEvent('cyberBreach');
  assert.ok(b);
  b.youHp = 99999;
  for (let i = 0; i < 80 && !b.over; i++) {
    const live = b.foes.filter(f => f.hp > 0);
    for (const f of live) Object.assign(f, { hp:1, atk:[0, 0] });
    g.selectFoe(live[0].id);
    g.battleAct('atk');
    if (!b.over && b.pendingWave) g.advanceZoneEventWave(true);
  }
  assert.equal(b.over, 'win');
  assert.equal(b.wave, 5);
  assert.ok(b.foes.some(f => f.boss && f.sp === 'boss-frontier-cyberhell'));
  g.endBattle();
  return b;
}

function finish(g, key) {
  assert.equal(g.storyQueue[0]?.key, key);
  g.completeStory();
}

function reload(g) {
  const restored = createGame();
  restored.save = () => true;
  restored.onChange = () => {};
  assert.equal(restored.restore(JSON.parse(JSON.stringify(g.snapshot()))), true);
  return restored;
}

test('Trojan-9 win opens the arena, locks Lan/Taan/2 and releases only after all three scenes', () => {
  let g = zone4();
  const other = { def:STATIONS.find(d => d.k === 'krata'), build:0, slots:[] };
  g.stations = [other];
  g.crew = g.crew.filter(c => c.k !== 'taan');
  const won = beatTrojan(g);
  assert.equal(bossJusticeCase(g).arena, true);
  assert.equal(bossJusticeCase(g).art, 'boss-frontier-cyberhell');
  assert.equal(bossJusticeCase(g).phase, 'capture');
  assert.equal(bossJusticeActors(g).length, 0);
  assert.deepEqual(bossJusticeCase(g).courtResources.temporary, ['lan']);
  assert.ok(g.stations.find(st => st.def.k === 'lan').bossCourtTemporary);
  assert.equal(interrogateBoss(g), false);
  finish(g, 'z4-wat-join');
  finish(g, scenes.toDais);
  assert.equal(bossJusticeCase(g).phase, 'dais');
  assert.equal(interrogateBoss(g), true);
  assert.equal(bossJusticeCase(g).phase, 'trial');
  assert.equal(sentenceBoss(g, answer), false, 'mirror required');
  assert.equal(mirrorBoss(g), true);
  assert.deepEqual(bossJusticeAnswer(g), answer);
  assert.equal(sentenceBoss(g, { ...answer, station:'krata' }), false);
  assert.equal(sentenceBoss(g, { ...answer, intensity:3 }), false);
  const assets = { station:k => k, crew:k => k };
  const th = finalCourtMarkup(g, { assets });
  assert.ok(th.includes(CYBER_TRIAL.reading));
  assert.ok(th.includes(`<b>${INTENSITY_NAME[2]}</b>`));
  setLang('en');
  try {
    assert.match(finalCourtMarkup(g, { assets }), /four waves of demons poured/);
  } finally {
    setLang('th');
  }
  g.zoneCases.cyberhell = 10;
  g.refreshZoneEvents();
  assert.equal(g.zoneEventStatus('cyberSala'), 'locked');
  assert.equal(sentenceBoss(g, answer), true);
  assert.equal(bossJusticeCase(g).phase, 'aftermath');
  assert.equal(advanceBossJustice(g, 100), false);
  assert.equal(bossJusticeActors(g).length, 0);
  assert.deepEqual(g.storyQueue.map(p => p.key), [scenes.punished, scenes.released]);
  finish(g, scenes.punished);
  assert.equal(g.zoneEventStatus('cyberSala'), 'locked');
  g = reload(g);
  assert.equal(bossJusticeCase(g).phase, 'aftermath');
  assert.deepEqual(g.storyQueue.map(p => p.key), [scenes.released]);
  finish(g, scenes.released);
  assert.equal(bossJusticeCase(g), null);
  assert.equal(g.bossJustice.ledger['cyberhell:cyberBreach'].phase, 'released');
  assert.ok(!g.stations.some(st => st.def.k === 'lan'));
  assert.equal(g.zoneEventStatus('cyberBreach'), 'cleared');
  assert.equal(g.startZoneEvent('cyberBreach'), null);
  assert.equal(queueBossJustice(g, { ...won, justiceDocket:null }), false);
  assert.equal(g.zoneEventStatus('cyberSala'), 'pending');
  assert.ok(g.startZoneEvent('cyberSala'), 'N10-1 opens the hall battle');
});

test('a legacy Trojan-9 save can reload at every walking phase and finish the old docket once', () => {
  let g = zone4();
  g.stations = [{ def:STATIONS.find(d => d.k === 'krata'), build:0, slots:[] }];
  const won = beatTrojan(g);
  const docket = bossJusticeCase(g);
  delete docket.arena;
  docket.phase = 'dais';
  docket.courtResources.temporary = [];
  g.stations = g.stations.filter(st => st.def.k !== 'lan');
  g.storyQueue = [];
  g.zoneCases.cyberhell = 10;
  g = reload(g);
  assert.equal(bossJusticeCase(g).arena, undefined);
  assert.equal(interrogateBoss(g), true);
  const oldAnswer = bossJusticeAnswer(g);
  assert.equal(oldAnswer.station, 'krata');
  assert.equal(oldAnswer.intensity, 5);
  assert.equal(sentenceBoss(g, oldAnswer), true);
  for (const phase of ['escort', 'punishment', 'return']) {
    g = reload(g);
    assert.equal(bossJusticeCase(g).arena, undefined);
    assert.equal(bossJusticeCase(g).phase, phase);
    assert.equal(g.zoneEventStatus('cyberSala'), 'locked');
    for (let i = 0; i < 1000 && bossJusticeCase(g)?.phase === phase; i++) advanceBossJustice(g, 100);
    assert.notEqual(bossJusticeCase(g)?.phase, phase);
  }
  g = reload(g);
  assert.equal(bossJusticeCase(g), null);
  assert.equal(g.zoneEventStatus('cyberSala'), 'pending');
  assert.equal(queueBossJustice(g, { ...won, justiceDocket:null }), false);
  assert.ok(g.storyQueue.every(p => !Object.values(scenes).includes(p.key)));
});

test('a Lan already under construction is restored when the arena docket closes', () => {
  const g = zone4();
  const lan = { def:STATIONS.find(d => d.k === 'lan'), build:Date.now()+10000, buildWait:true, slots:[] };
  const build = lan.build;
  g.stations = [lan];
  beatTrojan(g);
  assert.equal(lan.build, 0);
  assert.deepEqual(bossJusticeAnswer(g), answer);
  finish(g, 'z4-wat-join');
  finish(g, scenes.toDais);
  assert.ok(interrogateBoss(g) && mirrorBoss(g) && sentenceBoss(g, answer));
  finish(g, scenes.punished);
  finish(g, scenes.released);
  assert.equal(lan.build, build);
  assert.equal(lan.buildWait, true);
});

test('previous frontier arena dockets still use their own scene order and verdict strength', () => {
  for (const [zone, eventKey, station, intensity] of [
    ['th', 'frontierBreach', 'krata', 5], ['asia', 'asiaRageBreach', 'lan', 3],
    ['west', 'westVampireBreach', 'krata', 4],
  ]) {
    const g = zone4();
    g.zone = zone;
    g.stations = [];
    const b = { zone, kind:zone === 'th' ? 'frontierBreach' : 'zoneEvent', eventKey, over:'win' };
    const st = ARENA_STORIES[zone];
    assert.equal(queueBossJustice(g, b), true);
    assert.equal(bossJusticeCase(g).arena, true);
    finish(g, st.toDais);
    assert.ok(interrogateBoss(g) && mirrorBoss(g));
    const a = bossJusticeAnswer(g);
    assert.deepEqual(a, { station, crew:'taan', intensity });
    assert.equal(sentenceBoss(g, a), true);
    finish(g, st.punished);
    finish(g, st.released);
    assert.equal(bossJusticeCase(g), null);
  }
});

test('each Thai and English cutscene uses its own shipped background-tier WebP', () => {
  const catalog = JSON.parse(readFileSync(new URL('../img/preload-catalog.json', import.meta.url)));
  const tiers = zoneTiers(catalog, 'cyberhell');
  for (const lang of ['th', 'en']) {
    setLang(lang);
    try {
      for (const [part, key] of Object.entries(scenes)) {
        const { pages } = storyOf(key);
        assert.equal(pages.length, 1);
        const [page] = pages;
        assert.equal(page.image, Z4T_ART[part]);
        assert.ok(page.title && page.line);
        assert.equal(/[฀-๿]/.test(page.line), lang === 'th');
        assert.ok(tiers.background.includes(page.image));
        const file = readFileSync(new URL(`../${page.image}`, import.meta.url));
        assert.equal(file.toString('ascii', 8, 12), 'WEBP');
      }
    } finally {
      setLang('th');
    }
  }
});
