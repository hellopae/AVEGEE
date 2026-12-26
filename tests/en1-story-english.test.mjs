// EN1-D: the story text on screen in Trailer V9.7 has English, and the Thai game is untouched.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { setLang } from '../src/i18n.js';
import { tx, txName } from '../src/story-en.js';

const THAI = /[ก-๛]/;
// recorded from the screen by the EN1-A scan: [row id, exact Thai]
const rows = JSON.parse(readFileSync(new URL('./fixtures/en1-screen-strings.json', import.meta.url), 'utf8'));
const shown = ([id, text]) => (/^EN1-N/.test(id) ? txName(text) : tx(text));
const inLang = (lang, run) => {
  globalThis.document ||= { documentElement: {} };
  setLang(lang);
  try { return run(); } finally { setLang('th'); }
};

test('EN1: Thai returns every string exactly as it was', () => inLang('th', () => {
  for (const row of rows) assert.equal(shown(row), row[1], row[0]);
  assert.equal(txName('บุญ'), 'บุญ');
}));

test('EN1: English leaves no Thai in any recorded string', () => inLang('en', () => {
  assert.equal(rows.length, 161);
  const left = rows.filter(row => THAI.test(shown(row)));
  assert.deepEqual(left, []);
}));

test('EN1: names that are also words, and the final wording', () => inLang('en', () => {
  assert.equal(txName('บุญ'), 'Boon');
  assert.equal(txName('ดำ'), 'Dam');
  assert.equal(txName('เพลิง'), 'Plerng');
  assert.equal(txName('ลิงเฒ่าแห่งเขาฮวยก๊วย'), 'Old Mountain Ape');
  assert.equal(tx('หญิงชราผู้ถูกเรียกว่าหนูน้อยหมวกแดง'), 'Old Red Riding Hood');
  assert.equal(tx('ครูเกษียณผู้ถูกเขียนบัญชีทับ'), 'Retired Teacher, Altered Ledger');
  assert.equal(tx('ฉันไม่เคยล่าตัวที่ไม่ได้ทำร้ายใคร'), 'I never hunted a wolf that had not harmed anyone.');
  assert.equal(tx('ท่านดูบุญของผมด้วยนะครับ — ช่วยงานศพคนในหมู่บ้านไม่เคยเว้นสักงาน'), 'Count my merit too: I never missed helping at a single funeral in the village.');
  assert.equal(tx('กำลังใจ 100 · ฝึก 0'), 'Morale 100 · Drill 0');
  assert.equal(tx('อีก 5 เทิร์นยามา'), 'Yama turns to go: 5');
  assert.equal(tx('กากิ 2/3'), 'กากิ 2/3'.replace('กากิ', 'Gaki'));
  assert.match(tx('📂 นิราเปิดรายการกรรมชั้นแรก — โกงที่ดินที่ญาติยกให้วัด'), /^📂 Nira opens the first layer of the file — /);
}));

test('EN1: a sentence with a piece that has no English stays whole in Thai', () => inLang('en', () => {
  for (const line of ['ท่านดูบุญของผมด้วยนะครับ — บรรทัดที่ยังไม่มีคำแปล', 'นิราเปิดข้อเท็จจริงในสำนวน — บรรทัดที่ยังไม่มีคำแปล', 'ข้อความอื่น']) assert.equal(tx(line), line);
}));
