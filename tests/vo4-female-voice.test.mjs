import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import vm from 'node:vm';

const played = [];
globalThis.Audio = class extends EventTarget {
  constructor(url) { super(); this.url = url; this.paused = true; }
  play() { this.paused = false; played.push(this); return Promise.resolve(); }
  pause() { this.paused = true; }
  finish() { this.pause(); this.dispatchEvent(new Event('ended')); }
};
globalThis.localStorage = { getItem:() => null };
globalThis.document = { documentElement:{}, addEventListener() {} };
globalThis.addEventListener = () => {};
const S = await import('../src/sfx.js');
const { COMBAT_SKILLS, skillForActor } = await import('../src/combat-skills.js');
const { SUMMONERS } = await import('../src/lamp.js');
const { BOSS_SKILLS } = await import('../src/boss-skills-data.js');
const { COL_EVENTS } = await import('../src/z4b-colosseum.js');
const { setLang } = await import('../src/i18n.js');
const ui = readFileSync('src/ui.js', 'utf8');
const pick = (from, to) => ui.slice(ui.indexOf(from), ui.indexOf(to, ui.indexOf(from)));
const roll = { rand:() => 0 };
beforeEach(() => { S.resetYamaVoice(); played.length = 0; Object.assign(S.AUDIO, { on:true, sfxOn:true, sfx:.5 }); });

test('VO4: every women\'s recording exists in both languages and plays', () => {
  const ids = ['mercySeal','letterDelivered','lotusSanctuary-west','eirlin','boss-spearRain','boss-chosenSpear','boss-colMove5'];
  for (const lang of ['th','en']) {
    for (const id of ids) {
      assert.ok(statSync(`audio/voice/skill-${lang}-${id}.mp3`).size > 2000);
      assert.ok(S.playSkillVoice(id, lang), id); played.at(-1).finish();
    }
    for (const kind of ['attack','hurt']) for (const take of 'ABCD') {
      if (lang === 'th' && kind === 'attack' && take === 'A') continue;   // VO8: the AI "เฮียะ!" is gone
      assert.ok(statSync(`audio/voice/crew-female-${lang}-${kind}-${take}.mp3`).size > 2000);
    }
  }
  // the boss voices hang on real move ids
  assert.deepEqual(BOSS_SKILLS.eirlin.map(m => m.id), ['spearRain','chosenSpear']);
  assert.equal(COL_EVENTS[4].foe.skills[0].id, 'colMove5');
});

test('VO4: the names on screen are the words that are spoken', ctx => {
  ctx.after(() => setLang('th'));
  for (const [lang, i] of [['th',0],['en',1]]) {
    setLang(lang);
    assert.equal(COMBAT_SKILLS.mercySeal.name, ['ตราเมตตาพิทักษ์','Seal of Mercy'][i]);
    assert.equal(COMBAT_SKILLS.letterDelivered.name, ['พระคุณปลดปล่อย','Saving Grace'][i]);
    assert.equal(COMBAT_SKILLS.lotusSanctuary.name, ['บัวบุญคุ้มชีพ','Lotus Sanctuary'][i]);
    assert.equal(SUMMONERS.eirlin.move.name[lang], ['หอกแห่งวาลคีรี','Spear to the Valkyrie'][i]);
    assert.deepEqual(BOSS_SKILLS.eirlin.map(m => m.name[lang]), [['ฝนหอกวาลคีรี','หอกแห่งนักรบ'],['Valkyrie Spear Rain',"Warrior's Spear"]][i]);
  }
});

test('VO4: only Nira, Grace, Eirlin and Medusa use the women\'s shouts', () => {
  const women = v => v === 'female';
  const g = S.crewVoiceGroup;
  assert.equal(g({ k:'nira', homeZone:'global' }), 'female');
  assert.equal(g({ k:'boon', homeZone:'west' }), 'female');
  assert.equal(g({ k:'summon', summonKey:'eirlin' }), 'female');
  for (const a of [{ k:'boon', homeZone:'th' }, { k:'boon', homeZone:'asia' }, { k:'kan', homeZone:'west' }, { k:'summon', summonKey:'thor' }, null, undefined]) assert.ok(!women(g(a)));
  assert.equal(S.foeVoiceGroup({ sp:'boss-tester-west' }), 'female');
  assert.equal(S.foeVoiceGroup(COL_EVENTS[4].foe), 'female');
  for (const n of [0,1,2,3,5,6,7,8,9]) assert.equal(S.foeVoiceGroup(COL_EVENTS[n].foe), null);
  assert.equal(S.foeVoiceGroup({ sp:'boss-tester-asia' }), null);
});

test('VO4: shouts never repeat a take, keep a cooldown, yield to spoken lines and honour mute', () => {
  let at = 0, last;
  for (let i = 0; i < 12; i++) {
    at += 3500;   // SFX2: cooldown 3 s
    assert.ok(S.playCrewVoice('hurt', 'female', 'en', { rand:() => i / 12 * .4, now:() => at }));
    assert.match(played.at(-1).url, /crew-female-en-hurt-[ABCD]\.mp3/);
    assert.notEqual(played.at(-1).url, last); last = played.at(-1).url; played.at(-1).finish();
    assert.equal(S.playCrewVoice('hurt', 'female', 'en', { ...roll, now:() => at + 1000 }), false);
  }
  S.resetYamaVoice(); played.length = 0;
  S.playSkillVoice('mercySeal', 'th');
  assert.equal(S.playCrewVoice('hurt', 'female', 'th', roll), false);
  assert.equal(played.length, 1); played[0].finish();
  assert.equal(S.playCrewVoice('hurt', null, 'th', roll), false);
  assert.equal(S.playCrewVoice('hurt', 'nobody', 'th', roll), false);
  S.AUDIO.sfxOn = false;
  assert.equal(S.playCrewVoice('hurt', 'female', 'th', roll), false);
  assert.equal(S.warmCrewVoice(['female']), 0);
  assert.equal(played.length, 1);
});

test('VO4: recruits of every zone speak their shared move; Grace has her own take', () => {
  const id = vm.runInNewContext(pick('const battleVoiceId =', '\nfunction openBattle') + ';battleVoiceId', { skillForActor });
  for (const homeZone of ['th','asia','west','cyberhell']) {
    assert.equal(id({ k:'plerng', homeZone }), 'copperInferno');
    assert.equal(id({ k:'boon', homeZone }), homeZone === 'west' ? 'lotusSanctuary-west' : 'lotusSanctuary');
  }
  assert.equal(id({ k:'boon', homeZone:'west' }, 'letterDelivered'), 'letterDelivered');
  assert.equal(id({ k:'nira', homeZone:'global' }), 'mercySeal');
  assert.equal(id({ k:'summon', summonKey:'eirlin' }), 'eirlin');
});

test('VO4: the hurt cry belongs to whoever was hit, a boss names only the move in use', () => {
  const calls = [], env = { g:{ battle:{} }, getLang:() => 'th', yamaVoice:k => calls.push('yama-'+k),
    playCrewVoice:(k, group) => calls.push(group+'-'+k), playSkillVoice:k => calls.push(k), crewVoiceGroup:S.crewVoiceGroup };
  const api = vm.runInNewContext(pick('const yamaHurtVoice =', 'const verdictKind') + ';({yamaHurtVoice,bossMoveVoice})', env);
  const nira = { k:'nira' }, plerng = { k:'plerng', homeZone:'th' };
  for (const dmg of [{ you:5, hitActors:[nira] }, { you:0, hitActors:[plerng, nira] }, { you:0, hitActor:nira }, { you:0, hitActors:[plerng] }, undefined]) { env.g.battle.dmg = dmg; api.yamaHurtVoice(); }
  api.bossMoveVoice({ phase:'warn', skillId:'spearRain' }); api.bossMoveVoice({ phase:'use', skillId:'spearRain' }); api.bossMoveVoice(null);
  assert.deepEqual(calls, ['yama-hurt','young-hurt','female-hurt','young-hurt','boss-spearRain']);
});
