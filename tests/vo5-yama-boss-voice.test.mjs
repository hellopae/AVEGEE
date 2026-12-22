import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';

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
const { BOSS_SKILLS } = await import('../src/boss-skills-data.js');
const { t, setLang } = await import('../src/i18n.js');
const ui = readFileSync('src/ui.js', 'utf8');
const POWERS = { flameCharge:['จรวดเพลิง', 'Flame Rocket'], windFan:['พัดสายลม', 'Fan of the Breeze'], rage:['พลังบ้าคลั่ง', 'Rage'],
  valkyrieSpear:['หอกวาลคีรี', 'Valkyrie Spear'], hypno:['สะกดจิต', 'Hypnosis'] };
const BOSS = { yomathat:['blazeBlade', 'ดาบเพลิงพิฆาต', 'Flame-Slaying Sword'], lianGang:['sealedWeight', 'ตุ้มตรวนผนึก', 'Sealed Chain-Weight'],
  severin:['blueFlameClose', 'พลังแห่งเปลวไฟน้ำเงิน', 'The Power of the Blue Flame'], archonZero:['revokeBolt', 'สายฟ้าฟาดสีม่วง', 'Purple Lightning Strike'],
  tanthasura:['armyCharge', 'ทัพปีศาจบุกพร้อมกัน', 'Army Charge'], akura:['thornStorm', 'พายุกระบองหนาม', 'Thorn-Club Storm'],
  valdric:['batStorm', 'พายุค้างคาวราตรี', 'Night Bat Storm'], trojan9:['gateRush', 'โทรจัน-9 โจมตี!', 'Trojan-9 Charge!'] };
beforeEach(() => { S.resetYamaVoice(); played.length = 0; Object.assign(S.AUDIO, { on:true, sfxOn:true, sfx:.5 }); });

test('VO5: Yama says each of the five powers in both languages, under the name on screen', ctx => {
  ctx.after(() => setLang('th'));
  for (const [i, lang] of ['th', 'en'].entries()) {
    setLang(lang);
    for (const [k, names] of Object.entries(POWERS)) {
      assert.ok(statSync(`audio/voice/yama-${lang}-${k}.mp3`).size > 2000);
      assert.ok(S.playYamaVoice(k, lang), k);
      assert.ok(played.at(-1).url.includes(`yama-${lang}-${k}.mp3`)); played.at(-1).finish();
      assert.equal(t('power.' + k).toLowerCase(), names[i].toLowerCase());
    }
  }
  assert.equal(t('battle.move.flameCharge'), 'Flame Rocket');
});

test('VO5: the powers speak from both battle paths, the flame rocket from the ramming one', () => {
  assert.ok(ui.includes("['fire', 'ice', 'windFan', 'rage', 'valkyrieSpear', 'hypno', 'flameCharge'].includes(k)) yamaVoice(k);"));
  assert.ok(ui.includes("if (who.id === 'you' && charge) yamaVoice('flameCharge');"));
});

test('VO5: six shouts of each kind per language', () => {
  for (const lang of ['th', 'en']) for (const kind of ['attack', 'hurt']) {
    const { takes } = S.resolveVoice(kind, lang);
    assert.equal(takes.length, 6);
    for (const take of takes) assert.ok(statSync('' + S.voiceUrl(lang, take)).size > 2000);
  }
});

test('VO5: the eight bosses say the move that is on screen', () => {
  for (const [who, [id, th, en]] of Object.entries(BOSS)) {
    const move = BOSS_SKILLS[who].find(m => m.id === id);
    assert.deepEqual({ ...move.name }, { th, en });
    for (const lang of ['th', 'en']) {
      assert.ok(statSync(`audio/voice/skill-${lang}-boss-${id}.mp3`).size > 2000);
      assert.ok(S.playSkillVoice('boss-' + id, lang)); played.at(-1).finish();
    }
  }
});
