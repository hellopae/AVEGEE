import test from 'node:test';
import assert from 'node:assert/strict';
import { easternCourt, sentence, reload } from './rw2-helpers.mjs';
import { setLang } from '../src/i18n.js';
import { NOTICES } from '../src/z1-events.js';

test('case nine waits for Wukong and cannot be replaced by an ordinary writ', () => {
  const g = easternCourt();
  g.zoneEvents.asia.asiaWukong = 'pending';
  g.spawnSoul();
  assert.equal(g.storyCaseOwed(), null);
  assert.equal(g.assignBlock(g.queue[0].id, 'dab', 'taan').key, 'devaCaseFirst');
  g.zoneEvents.asia.asiaWukong = 'cleared';
  g.ensureStoryCase();
  assert.equal(g.queue[0].case, 'orochiman');
  assert.equal(g.notices.filter(n => n === 'z2-orochi-arrive').length, 1);
});

for (const lang of ['th','en']) test(lang + ' hearing shows a human and keeps the genuine merit', () => {
  setLang(lang);
  const g = easternCourt();
  g.ensureStoryCase();
  const s = g.queue[0];
  assert.equal(s.sp, 'soul-orochi-man-asia');
  assert.doesNotMatch(JSON.stringify([s.name,s.who,s.face,s.line,s.lines,NOTICES['z2-orochi-arrive'].text,NOTICES['z2-orochi-arrive'].en.text]), /โอโรจิ|Orochi|คุซานางิ|Kusanagi/i);
  assert.equal(s.lines.length, 4);
  for (const i of [2,3]) assert.ok(g.press(s, i).some(row => row.text === s.lines[i].reveal));
  assert.ok(!s.merits[0].exposed);
  setLang('th');
});

for (const [dest, verdict, suffix] of [['dab','ok',''],['krata','off','-b']])
  test(dest + ' opens the corresponding reveal once with no prisoner or escort', () => {
    let g = easternCourt();
    const s = sentence(g, dest);
    assert.equal(g.storyCaseDone.orochiman, verdict);
    assert.equal(g.storyQueue[0].key, 'z2-orochi-reveal' + suffix);
    assert.equal(g.startZoneEvent('asiaOrochi'), null);
    assert.ok(!g.crewOf('taan').escort);
    assert.ok(!g.stations.some(st => st.slots.length));
    assert.equal(g.assign(s.id, dest, 'taan', 4), false);
    g = reload(g);
    g.ensureStoryCase();
    assert.equal(g.zoneCases.asia, 9);
    assert.ok(!g.queue.some(x => x.case === s.case));
    g.completeStory();
    assert.ok(g.startZoneEvent('asiaOrochi'));
  });
