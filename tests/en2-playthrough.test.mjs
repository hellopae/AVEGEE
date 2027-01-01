import test from 'node:test';
import assert from 'node:assert/strict';
import { setLang, getLang, t } from '../src/i18n.js';
import { ALL_CASES } from '../src/cases.js';
import { voice } from '../src/data.js';
import { unquote } from '../src/talk-script.js';
import { tx, verdictText } from '../src/story-en.js';
import { englishEvent } from '../src/gameplay-messages.js';

async function inEnglish(ctx) {
  const lang = getLang();
  ctx.after(() => setLang(lang));
  await setLang('en');
}

test('The hearing, testimony replay and event log translate the live forms of named case text', async ctx => {
  await inEnglish(ctx);
  const check = (value, key) => {
    assert.ok(value, key);
    assert.doesNotMatch(value, /[ก-๛]|\{[ip]\}|undefined/, key + ' ' + value);
  };
  for (const c of ALL_CASES) {
    const lines = [c.line, c.secret, ...(c.claims || []).flatMap(row => [row.t, row.reveal])];
    for (const line of lines.filter(Boolean)) {
      const actual = voice(line, c.sex);
      check(tx(actual), c.k);
      check(tx(unquote(actual)), c.k);
    }
    for (const note of [c.reward, c.fail].filter(Boolean)) {
      check(englishEvent('🕊️ ' + note), c.k);
    }
  }
  const hood = ALL_CASES.find(c => c.k === 'redhood');
  assert.equal(tx(unquote(hood.line)), unquote(tx(hood.line)));
});

test('The station explanation stays intact when exposing a false merit claim', async ctx => {
  await inEnglish(ctx);
  const reason = 'เลือกสถานที่ตรงกรรม · ความแรงกำหนดเวลาและสีเท่านั้น · เปิดโปงคำอ้างบุญปลอมแล้ว';
  const reward = 'ได้รับ เบี้ยกรรม +60 · กรรมท่าน −1.5 · บารมี +5';
  assert.equal(verdictText(reason), 'Correct station. Intensity affects only duration and colour. · False claim of merit exposed.');
  assert.equal(verdictText(reward), 'Received 60 Karma coins · Karma −1.5 · HP +5');
  await setLang('th');
  assert.equal(verdictText(reason), reason);
  assert.equal(verdictText(reward), reward);
});

test('Saved promotions, border warrants, releases and the East to West grant keep their details', async ctx => {
  await inEnglish(ctx);
  assert.equal(englishEvent('🎖️ เลื่อนขั้นเป็น "ยมบาทผู้ตัดสิน" — เบี้ยกรรม +300 · บารมีสูงสุด 120 · พลังเวทสูงสุด 56'),
    '🎖️ Promoted to Judge of Souls — +300 Karma coins · Max HP 120 · Max MP 56');
  assert.equal(englishEvent('⚖️ ออกหมาย โทรจัน-9 → ลานตรากตรำ · ผู้คุม ซิสอ็อป · ความแรง 2'),
    '⚖️ Warrant issued for Trojan-9 → Toil Yard · Keeper: Sysop · Intensity 2');
  assert.match(englishEvent('✓ ทัณฑสูร รับทัณฑ์ครบแล้ว ผู้คุมปล่อยกลับไปประจำชายแดน'), /Tanthasura .*border duty/);
  assert.match(englishEvent('💰 เหลียนกังมอบเงิน 800 เบี้ยกรรม และชุดประจำปัจฉิม'), /Lian Gang .*800 Karma coins .*western robes/);
});

test('The battle labels distinguish single turns, attacks and plural counts', async ctx => {
  await inEnglish(ctx);
  for (const kind of ['stun','burn','confuse']) {
    assert.match(t('battle.status.' + kind, {n:1}), /1 turn$/);
    assert.match(t('battle.status.' + kind, {n:2}), /2 turns$/);
  }
  assert.match(t('battle.status.rage', {n:1}), /1 attack$/);
  assert.match(t('event.frontierBreach.alert'), /three waves.*boss/);
  await setLang('th');
  assert.equal(t('battle.status.stun', {n:1}), 'แช่แข็ง 1 เทิร์น');
});

test('The harbour controls use the name shown on the boatman’s nameplate', async ctx => {
  await inEnglish(ctx);
  const { BOATMAN } = await import('../src/boatman.js');
  for (const key of ['ring','talk','poem','record','saved']) {
    assert.ok(t('harbour.' + key, {n:1}).includes(BOATMAN.name.en), key);
  }
});
