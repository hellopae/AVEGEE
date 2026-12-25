import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { statSync, readdirSync } from 'node:fs';

const played = [];
globalThis.Audio = class extends EventTarget {
  constructor(url) { super(); this.url = url; this.paused = true; }
  play() { this.paused = false; played.push(this); return Promise.resolve(); }
  pause() { this.paused = true; }
};
globalThis.localStorage = { getItem:() => null };
globalThis.document = { documentElement:{}, addEventListener() {} };
globalThis.addEventListener = () => {};
const S = await import('../src/sfx.js');
const { SUMMONERS, helperActor } = await import('../src/lamp.js');
const { SIGNAL_EVENTS } = await import('../src/signal-arc.js');
const { BOSS_SKILLS } = await import('../src/boss-skills-data.js');
beforeEach(() => { S.resetYamaVoice(); played.length = 0; Object.assign(S.AUDIO, { on:true, sfxOn:true, sfx:.5 }); });

test('VO6: men and giants have four shouts of each kind per language, and they play', async () => {
  for (const group of ['male', 'giant']) for (const lang of ['th', 'en']) for (const kind of ['attack', 'hurt']) {
    for (const take of 'ABCD') assert.ok(statSync(`audio/voice/crew-${group}-${lang}-${kind}-${take}.mp3`).size > 2000);
    S.resetYamaVoice();
    assert.ok(S.playCrewVoice(kind, group, lang, { rand:() => 0 }));
    await new Promise(done => setTimeout(done, S.VOICE_RULES[kind].delay + 20));      // the shout waits for the swing
    assert.match(played.at(-1).url, new RegExp(`crew-${group}-${lang}-${kind}-[A-D]\\.mp3`));
    played.at(-1).pause(); played.at(-1).dispatchEvent(new Event('ended'));
  }
  assert.equal(readdirSync('audio/voice').filter(f => /^crew-(male|giant)-/.test(f)).length, 32);
});

test('VO6: every teammate and helper shouts with the right body', () => {
  const g = S.crewVoiceGroup;
  for (const homeZone of ['th', 'asia', 'west', 'cyberhell']) {
    assert.equal(g({ k:'dam', homeZone }), 'male'); assert.equal(g({ k:'taan', homeZone }), homeZone === 'west' ? 'male' : 'giant'); assert.equal(g({ k:'guard', homeZone }), homeZone === 'th' ? 'giant' : 'male');   // owner 23 Dec: Guan Yu, Van Helsing, WATSON-03 and Poena have a man's voice
    assert.equal(g({ k:'plerng', homeZone }), 'young'); assert.equal(g({ k:'boon', homeZone }), homeZone === 'west' ? 'female' : 'young');
    assert.equal(g({ k:'kan', homeZone }), homeZone === 'west' ? 'male' : 'young');
  }
  for (const homeZone of ['th', 'asia', 'west']) assert.equal(g({ k:'guide', kind:'guide', homeZone }), 'male');
  const by = { eirlin:'female', kumanthong:'young', jormungandr:null, hanuman:'giant', thor:'male', ryujin:'giant' };
  for (const k of Object.keys(SUMMONERS)) assert.equal(g(helperActor({ zone:'th' }, k)), k in by ? by[k] : 'male', k);
});

test('VO6: speaking bosses shout; beasts, robots and small demons still growl', () => {
  const f = S.foeVoiceGroup, boss = skills => f({ sp:'zone-boss', boss:true, skills });
  assert.equal(boss(BOSS_SKILLS.yomathat), 'male'); assert.equal(boss(BOSS_SKILLS.lianGang), 'male'); assert.equal(boss(BOSS_SKILLS.severin), 'male');
  assert.equal(boss(BOSS_SKILLS.archonZero), null); assert.equal(f({ sp:'zone-boss' }), null);
  for (const sp of ['char-musashi-asia', 'boss-wukong-asia', 'boss-khunphaen-th', 'boss-frontier-west', 'boss-frontier-west-signal', 'crew-dam', 'crew-dam-west', 'crew-kan-west', 'crew-taan-west', 'crew-guard-west', 'crew-guard-cyberhell']) assert.equal(f({ sp }), 'male', sp);
  for (const sp of ['boss-frontier-th', 'boss-frontier-asia', 'boss-akura-asia', 'boss-hanuman-th', 'boss-ryujin-asia', 'crew-taan', 'crew-guard']) assert.equal(f({ sp }), 'giant', sp);
  for (const sp of ['boss-cerberus-west', 'boss-cerberus-gate-west', 'boss-jormungandr-west', 'boss-orochi-asia', 'boss-frontier-cyberhell', 'boss-phantom404-cyberhell', 'zone-boss-cyberhell', 'boss-wukong-clone-asia', 'mob-wolf', undefined]) assert.equal(f({ sp }), null, String(sp));
  assert.equal(f(SIGNAL_EVENTS.th.waves.at(-1).find(x => x.nameEn === 'Yomathat')), 'male');
  assert.equal(f(SIGNAL_EVENTS.asia.waves.at(-1).find(x => x.nameEn === 'Lian Gang')), 'male');
});

test('VO7: the young ones shout with Yama\'s takes in the language of the game', () => {
  for (const lang of ['th', 'en']) for (const [i, kind] of ['hurt', 'hurt', 'hurt'].entries()) {
    S.resetYamaVoice();
    assert.ok(S.playCrewVoice(kind, 'young', lang, { rand:() => i / 8 }));   // SFX2: the roll passes below .4
    assert.match(played.at(-1).url, new RegExp(`audio/voice/yama-${lang}-hurt-[A-F]\\.mp3`));
    played.at(-1).pause(); played.at(-1).dispatchEvent(new Event('ended'));
  }
  assert.equal(S.warmCrewVoice(['young'], 'en'), 12);
});

test('VO7: a colleague under the spell keeps his own voice', () => {
  const f = (k, zone) => S.foeVoiceGroup({ sp:'crew-' + k }, zone);
  assert.equal(f('plerng', 'th'), 'young'); assert.equal(f('kan', 'west'), 'male'); assert.equal(f('kan', 'asia'), 'young');
  assert.equal(f('boon', 'west'), 'female'); assert.equal(f('taan', 'th'), 'giant'); assert.equal(f('dam', 'asia'), 'male');
});
