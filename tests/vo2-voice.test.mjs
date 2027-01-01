import {tx} from '../src/story-en.js';
import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import vm from 'node:vm';
import { getLang, setLang, t } from '../src/i18n.js';
import { COMBAT_SKILLS } from '../src/combat-skills.js';
import { SUMMONERS, summonerMoveName } from '../src/lamp.js';

const created = [], played = [];
globalThis.Audio = class extends EventTarget {
  constructor(url) { super(); this.url = url; this.paused = true; created.push(this); }
  play() { this.paused = false; played.push(this); return Promise.resolve(); }
  pause() { this.paused = true; }
  finish() { this.pause(); this.dispatchEvent(new Event('ended')); }
};
globalThis.localStorage = { getItem:() => null };
globalThis.document = { documentElement:{}, addEventListener() {} };
globalThis.addEventListener = () => {};
const { AUDIO, VOICE_GROUPS, resolveVoice, voiceUrl, playYamaVoice, warmYamaVoice,
  resetYamaVoice, playSkillVoice, warmSkillVoice } = await import('../src/sfx.js');
beforeEach(() => {
  resetYamaVoice();
  created.length = played.length = 0;
  Object.assign(AUDIO, { on:true, sfxOn:true, sfx:.38 });
});

const crew = ['laborJudgment','copperInferno','karmaFracture','lotusSanctuary','shadowCleaver','abyssGatebreaker'];
const helpers = ['hanuman','kumanthong','yomathat','wukong','liangang','ryujin','musashi','jormungandr','thor','lucifer','lupin'];

test('VO2: 30 English battle takes, Thai verdicts, separate warm cache per language', () => {
  assert.equal(created.length, 0);
  for (const event of VOICE_GROUPS.battle) {
    const v = resolveVoice(event, 'en');
    assert.equal(v.lang, 'en');
    assert.deepEqual(v.takes, event === 'team-name' ? [event+'-A'] : ['flameCharge','windFan','rage','valkyrieSpear','hypno','cooldownClock'].includes(event) ? [event]
      : [...(['attack','hurt'].includes(event) ? 'ABCDEF' : 'AB')].map(take => event+'-'+take));   // VO5
    for (const take of v.takes) assert.ok(statSync(voiceUrl(v.lang, take)).size > 2000);
  }
  for (const event of VOICE_GROUPS.verdict) assert.equal(resolveVoice(event, 'en').lang, event === 'verdict-punish' ? 'en' : 'th');   // TF2: the punishment verdict has an English take
  assert.ok(existsSync(voiceUrl('en', 'verdict-punish')), 'yama-en-verdict-punish.mp3');
  for (const lang of ['th','en','en']) assert.equal(warmYamaVoice('battle', lang), 31);
  assert.equal(created.length, 62);
  assert.equal(played.length, 0);
});

test('VO2: all recorded crew and lamp skills have files and play at SFX volume', () => {
  for (const id of crew) assert.ok(COMBAT_SKILLS[id]);
  for (const id of helpers) assert.ok(SUMMONERS[id]);
  for (const id of [...crew,...helpers]) for (const lang of ['th','en']) {
    const path = `audio/voice/skill-${lang}-${id}.mp3`;
    assert.ok(statSync(path).size > 2000);
    assert.equal(playSkillVoice(id, lang), true);
    const el = played.at(-1);
    assert.equal(el.url, path+'?v=sfx2');
    assert.equal(el.volume, .38);
    el.finish();
  }
  assert.equal(played.length, 34);
});

test('VO2: missing skills and mute do not request files. Warm only the team', () => {
  for (const id of ['boss-cliffTail','boss-faFuenSlash','unknown',undefined]) {
    assert.equal(warmSkillVoice(id,'en'), false);
    assert.equal(playSkillVoice(id,'th'), false);
  }
  for (const setting of [{on:false},{sfxOn:false},{sfx:0}]) {
    Object.assign(AUDIO, {on:true,sfxOn:true,sfx:.5}, setting);
    assert.equal(warmSkillVoice('thor'), false);
    assert.equal(playSkillVoice('thor'), false);
  }
  assert.equal(created.length, 0);
  AUDIO.sfx = .5;
  for (const id of ['laborJudgment','hanuman','laborJudgment']) warmSkillVoice(id,'en');
  assert.deepEqual(created.map(a => a.url), ['audio/voice/skill-en-laborJudgment.mp3?v=sfx2','audio/voice/skill-en-hanuman.mp3?v=sfx2']);
  assert.equal(played.length, 0);
  assert.equal(playSkillVoice('hanuman','unknown'), true);
  assert.match(played[0].url, /skill-th-hanuman/);
});

test('VO2: Yama owns priority 2 during team name and call, including delayed lines', () => {
  for (const lang of ['th','en']) {
    playYamaVoice('team-name',lang);
    playYamaVoice('team-start',lang);
    for (const event of ['team-name','team-start']) {
      const line = played.at(-1);
      assert.ok(line.url.includes(`yama-${lang}-${event}`));
      assert.equal(playSkillVoice('wukong',lang), false);
      assert.equal(line.paused, false);
      line.finish();
    }
  }
  playYamaVoice('ice','en');
  assert.equal(playSkillVoice('wukong','en'), false);
  resetYamaVoice();
  assert.equal(played.length, 4);
});

test('VO2: a skill replaces a grunt, blocks other skills and grunts, yields to Yama', () => {
  playYamaVoice('hurt','th',{rand:()=>0});
  assert.equal(playSkillVoice('thor','th'), true);
  assert.equal(played[0].paused, true);
  assert.equal(playSkillVoice('lucifer','th'), false);
  assert.equal(playYamaVoice('attack','th',{rand:()=>0}), false);
  playYamaVoice('fire','th');
  assert.equal(played[1].paused, true);
  assert.equal(played.length, 3);
});

test('VO2: seven approved bilingual lamp display changes, no stale display strings', () => {
  const names = {
    yomathat:['ดาบเพลิงพิฆาต','Flame Blade'], wukong:['กองทัพวานร','Monkey Army'],
    ryujin:['ลำแสงมังกร','Dragon Beam'], jormungandr:['งูยักษ์พิฆาต','The Giant Snake'],
    lupin:['หน้ากากพิฆาต','Killer Mask'],
    thor:['ค้อนสายฟ้าฟาด','Thunderbolt Hammer'], lucifer:['ลำแสงประกาศิต','The Beam of Decree'],
  };
  for (const [key, pair] of Object.entries(names)) {
    assert.deepEqual(['th','en'].map(lang => summonerMoveName(key,lang)), pair);
    assert.deepEqual(SUMMONERS[key].move.name, {th:pair[0],en:pair[1]});
  }
  const old = /หน้ากากพลิกจังหวะ|The Mask Turns the Beat|ดาบเพลิงคุ้มน้อง|Flame Blade, Brother's Guard|ขนวิเศษรุมซัด|Strand Barrage|มังกรสะท้านถ้ำ|Dragon Beneath the Cave|ขดล้อมโลก|Coil Around the World|ค้อนฟ้าสั่งสนาม|The Hammer Commands the Field|ประกาศิตผู้ก่อตั้ง|The Founder's Decree/;
  for (const name of ['index.html', ...readdirSync('src', {recursive:true}).filter(n => n.endsWith('.js')).map(n => 'src/'+n)]) {
    const code = readFileSync(name,'utf8').replace(/\/\/[^\n]*/g,'');
    assert.ok(!old.test(code), name);
  }
});

test('VO2N: crew names, button text and accessible labels follow the current language', ctx => {
  const names = {
    laborJudgment:['กระบองพิพากษาหินผา','Judgment Club'],
    copperInferno:['เพลิงอาญาทองแดง','Copper Inferno'],
    karmaFracture:['กระจกกรรมสะท้อนคม','Karma Mirror'],
    lotusSanctuary:['บัวบุญคุ้มชีพ','Lotus Sanctuary'],
    shadowCleaver:['คมเงาทลายตรวน','Shadow Cleaver'],
    abyssGatebreaker:['ทวารบาลทลายโลกันต์','Lokantara Breaker'],
  };
  const ui = readFileSync('src/ui.js','utf8');
  const scene = ui.slice(ui.indexOf('    const playSkillScene = '), ui.indexOf('    const playSkill = '));
  assert.match(scene, /label\.className = 'cutscene-title'/, 'the name must sit above the crew artwork');
  assert.match(scene, /label\.textContent = tx\(COMBAT_SKILLS\[skill\]\.name\)/);
  const choice = vm.runInNewContext(ui.slice(ui.indexOf('    const battleChoice = '), ui.indexOf('    const battleItem = ')) + '\nbattleChoice;',
    { getLang, tx, COMBAT_SKILLS, b:{}, yamaSkillRemaining:()=>0, esc:String });
  const previous = getLang();
  ctx.after(() => setLang(previous));
  for (const lang of ['th','en','th']) {
    setLang(lang);
    for (const id of crew) {
      const expected = names[id][lang === 'en' ? 1 : 0];
      assert.equal(COMBAT_SKILLS[id].name, expected);
      const html = choice(id, 'icon.webp', COMBAT_SKILLS[id].name, true);
      assert.equal(html.match(/<b>(.*?)<\/b>/)[1].replace(/<[^>]+>/g,''), expected);
      assert.ok(html.includes(`aria-label="${expected}"`));
    }
    assert.ok(t('g5.infernoUnlocked').endsWith(COMBAT_SKILLS.copperInferno.name));
  }
});

test('VO2: every changed browser module has a fresh cache key and the UI entry matches', () => {
  const html = readFileSync('index.html', 'utf8');
  const { imports } = JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
  for (const name of ['sfx','ui','z2-gate','z2b-wukong','z2b-ryujin','z3f-severin','z4a-raw']) {
    assert.match(imports[`./src/${name}.js`], /-vo2(?:-|$)/);
  }
  for (const name of ['combat-skills','game','ui','lamp','z4c-raw','z4f-lupin']) {
    assert.match(imports[`./src/${name}.js`], /-vo2n(?:-|$)/);
  }
  assert.ok(html.includes(`src="${imports['./src/ui.js'].slice(2)}"`));
});
