import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';

const played = [], made = [];
globalThis.Audio = class extends EventTarget {
  constructor(url) { super(); this.url = url; this.paused = true; made.push(url); }
  play() { this.paused = false; played.push(this); return Promise.resolve(); }
  pause() { this.paused = true; }
  finish() { this.pause(); this.dispatchEvent(new Event('ended')); }
};
globalThis.localStorage = { getItem:() => null };
globalThis.document = { documentElement:{}, addEventListener() {} };
globalThis.addEventListener = () => {};
const S = await import('../src/sfx.js');
const { BOSS_SKILLS } = await import('../src/boss-skills-data.js');
const { COL_EVENTS } = await import('../src/z4b-colosseum.js');
const { COMBAT_SKILLS } = await import('../src/combat-skills.js');
const { guardMoveName } = await import('../src/data.js');
const { setLang, t } = await import('../src/i18n.js');
const ui = readFileSync('src/ui.js', 'utf8');
beforeEach(() => { S.resetYamaVoice(); played.length = 0; Object.assign(S.AUDIO, { on:true, sfxOn:true, sfx:.5 }); });

const real = path => existsSync(path) && statSync(path).size > 2000;
const last = () => played.at(-1).url.replace(/^audio\/voice\//, '').replace(/\?.*/, '');

test('VO9: all registered moves have both files except Thai-only Asian Dam', () => {
  assert.ok(S.SKILL_VOICE_IDS.includes('crew-dam-asia'));
  for (const id of S.SKILL_VOICE_IDS) {
    assert.ok(real(`audio/voice/skill-th-${id}.mp3`), id);
    if (id !== 'crew-dam-asia') assert.ok(real(`audio/voice/skill-en-${id}.mp3`), id);
  }
  for (const k of S.YAMA_CARD_VOICE) for (const lang of ['th', 'en']) assert.ok(real(S.voiceUrl(lang, k)), `${lang} ${k}`);
});

// what the card puts up, run through the game's own playActionCutscene
function card(k, { actor, lang = 'th', playSkillVoice, ultimate = null, imageOverride = null } = {}) {
  const calls = [], start = ui.indexOf('function playActionCutscene('), source = ui.slice(start, ui.indexOf('\n}\n', start) + 2);
  const zone = actor?.homeZone, kind = actor?.k;
  const deps = { g:{ roster:{}, battle:null, zone:'th' }, dlg:{ open:true, querySelector:() => null, appendChild() {} },
    crewCutsceneSrc:() => ({ src:'x.webp', kind, zone, moveName:'move', actorName:'a' }), actionCutsceneSrc:() => 'x.webp', actionCutsceneLabel:() => 'move',
    powerName:() => 'move', CREW_POWER:{}, CREW:[], tx:s=>s,txName:s=>s,esc:String, getLang:() => lang, revisedImageUrl:String, ACTION_CUTSCENE_PRESENTATION:{}, ACTION_CUT_MS:1300,
    BOSS_ULTIMATE_VOICE:{}, ESCORT_MOVE_VOICE:'yomathat', YAMA_CARD_VOICE:S.YAMA_CARD_VOICE, crewMoveVoiceId:S.crewMoveVoiceId,
    playSkillVoice:(id, language) => { calls.push(`skill:${id}`); playSkillVoice?.(id, language); }, playYamaVoice:event => calls.push(`yama:${event}`), playUltimate() {}, camera:{ cue() {}, motion:true }, fitCutsceneImage() {}, actionCutsceneTheme:() => '', mountActionCutsceneFx:() => () => {}, warmSpriteBox:() => null,
    battleCutscenes:{ image:() => ({ src:'x' }), warm:async () => {} }, foeCutsceneNeedsMirror:() => false, LAMP:{}, setTimeout() {}, performance, castCueHoldUntil:0,
    document:{ createElement:() => ({ classList:{ add() {} }, prepend() {}, insertAdjacentHTML() {}, remove() {} }) } };
  new Function(...Object.keys(deps), `${source};return playActionCutscene;`)(...Object.values(deps))(k, ultimate, imageOverride);
  return calls;
}

test('VO9: Dam preloads and plays the same move once, with no English fallback in Asia', () => {
  const preload = ui.split('\n').find(line => line.includes('warmSkillVoice(crewMoveVoiceId('));
  for (const lang of ['th', 'en']) for (const homeZone of ['th', 'asia', 'west', 'cyberhell']) {
    S.resetYamaVoice();
    made.length = played.length = 0;
    const actor = { k:'dam', homeZone }, prepare = [];
    const id = homeZone === 'asia' ? 'crew-dam-asia' : 'crew-dam';
    const expected = homeZone === 'asia' && lang === 'en' ? [] : [S.voiceSrc(`audio/voice/skill-${lang}-${id}.mp3`)];
    new Function('prepare', 'g', 'warmSkillVoice', 'crewMoveVoiceId', 'getLang', preload)(
      prepare, { battleActors:() => [actor], zone:'th' }, S.warmSkillVoice, S.crewMoveVoiceId, () => lang);
    prepare[0]();
    assert.deepEqual(made, expected);
    assert.deepEqual(card('crew:dam', { actor, lang, playSkillVoice:S.playSkillVoice }), [`skill:${id}`]);
    assert.deepEqual(played.map(el => el.url), expected);
    assert.deepEqual(made, expected);
  }
});

test('VO8: other cards speak once, each Guard speaks for his own zone', () => {
  for (const kind of ['taan', 'plerng', 'kan']) for (const homeZone of ['th', 'asia', 'west', 'cyberhell'])
    assert.deepEqual(card(`crew:${kind}`, { actor:{ k:kind, homeZone } }), [`skill:crew-${kind}`]);
  for (const homeZone of ['th', 'asia', 'cyberhell']) assert.deepEqual(card('crew:boon', { actor:{ k:'boon', homeZone } }), ['skill:crew-boon']);
  assert.deepEqual(card('crew:boon', { actor:{ k:'boon', homeZone:'west' } }), ['skill:crew-boon-west']);
  for (const homeZone of ['th', 'asia', 'west', 'cyberhell']) assert.deepEqual(card('guard', { actor:{ k:'guard', homeZone } }), [`skill:guard-${homeZone}`]);
  for (const k of ['mirror', 'roar', 'cooldownClock']) assert.deepEqual(card(k), [`yama:${k}`]);
  // powers that already speak from the command, a story picture, and a boss move (spoken by its skill notice) stay quiet on the card
  for (const k of ['fire', 'ice', 'hypno', 'flameCharge', 'rage']) assert.deepEqual(card(k), []);
  assert.deepEqual(card('mirror', { imageOverride:'story.webp' }), []);
  assert.deepEqual(card('boss', { ultimate:{ name:'x', image:'x.webp', skill:'karmaMirror' } }), []);
  // Nira has her own picture, the call sits beside it
  assert.match(ui, /playNiraHealingCutscene\([^\n]*playSkillVoice\(crewMoveVoiceId\('nira'\), getLang\(\)\)/);
  // no shout under a move that says its name
  assert.match(ui, /who\.id !== 'you' && !\(action === 'guard' \|\| action\.startsWith\('crew:'\)\)\) playCrewVoice\('attack'/);
});

test('VO8: the names on screen are the words that are spoken', ctx => {
  ctx.after(() => setLang('th'));
  const moves = Object.fromEntries([...Object.values(BOSS_SKILLS).flat(), ...COL_EVENTS.flatMap(e => e.foe.skills)].map(m => [m.id, m.name]));
  const WANT = { karmaMirror:['แสงกระจกกรรม', 'Karma-Mirror Flash'], skyDash:['มุ่งสู่ฟ้า', 'Skyward'], greenDragonSweep:['ง้าวมังกรเขียวกวาดลาน', 'Green Dragon Sweep'],
    wrathTide:['คลื่นสายน้ำพิโรธ', 'Tide of Wrath'], simoCharge:['ม้าสีหมอกควบทะลวง', "Si Mok's Charge"], noMoreHolding:['ฟันเต็มแรง', 'Full Power'], ledgerTide:['คลื่นบัญชีกรรม', 'Tide of Ledgers'],
    featherGale:['พายุขนนก', 'Feather Gale'], sealPress:['พลังแห่งตราประทับ', 'The Power of the Seal'], lanternNight:['พลังแห่งโคม', 'The Power of the Lantern'],
    scanBeam:['ลำแสงตรวจสิทธิ์', 'Credential Beam'], phishingFlood:['ลำแสงหลอกลวง', 'Scam Beam'], deleteRow:['พลังแห่งการลบ', 'Power of Delete'], logSweep:['กวาดล้างทั้งหมด', 'All Sweep'],
    colMove4:['พุ่งขวิดเขาวงกต', 'Labyrinth Charge'], colMove10:['ม่านปิดสังเวียน', 'Final Curtain'] };
  for (const [id, [th, en]] of Object.entries(WANT)) assert.deepEqual({ ...moves[id] }, { th, en }, id);
  for (const [lang, i] of [['th', 0], ['en', 1]]) {
    setLang(lang);
    assert.equal(COMBAT_SKILLS.gatekeeperStand.name, ['พลังของผู้พิทักษ์', 'Guardian Power'][i]);
    assert.equal(COMBAT_SKILLS.eyeAwaitingPermission.name, ['เนตรซาโตริ', "Satori's Eye"][i]);
    assert.equal(t('battle.move.cooldownClock'), ['นาฬิกาวิเศษ', 'Magic Clock'][i]);
    for (const [kind, names] of Object.entries({ taan:['กระบองทัณฑ์', 'Penal Club'], plerng:['เพลิงพิพากษา', 'Judgment Flame'], dam:['คมดาบ', 'Keen Blade'],
      kan:['พลังสะกดจิต', 'Hypnosis'], boon:['พลังฟื้นฟู', 'Restoration'], nira:['แสงฟื้นบารมี', 'Light of Authority'] }))
      if (lang === 'en') assert.equal(t(`power.${kind}.name`), names[i]);
  }
  assert.deepEqual(['th', 'asia', 'west', 'cyberhell'].map(z => guardMoveName(z, 'th')), ['กระบองพิทักษ์', 'ง้าวมังกรพิทักษ์', 'ตะเกียงล่าอสูร', 'โล่พลังงานพิทักษ์']);
});

test('VO8: the two AI cries are gone - no file is asked for that is not there', () => {
  assert.equal(existsSync('audio/voice/crew-female-th-attack-A.mp3'), false);
  S.resetYamaVoice(); made.length = 0;
  assert.equal(S.warmCrewVoice(['female'], 'th'), 7);   // ฮึบ ย่าห์ ฮ่าห์ + four cries of pain
  for (const url of made) assert.ok(real(url.replace(/\?.*/, '')), url);
  assert.doesNotMatch(made.join(), /th-attack-A/);
  assert.doesNotMatch(readFileSync('scripts/vo4-female-cut.py', 'utf8'), /\('เฮียะ!', |\('ว้าย!', /);
});
