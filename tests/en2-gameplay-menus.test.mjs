import test from 'node:test';
import assert from 'node:assert/strict';
import {setLang} from '../src/i18n.js';
import {DAD, fmtAuthority, guardName, TUTOR, ZONES, ITEMS} from '../src/data.js';
import {TALK_LINES} from '../src/talk-lines.js';
import {englishEvent, redWarning, merchantGreeting} from '../src/gameplay-messages.js';
import {coachLesson} from '../src/coach-english.js';
import {noteText, questItemName} from '../src/quest-panels.js';
import {Z2_KIN} from '../src/z2-events.js';
import {Z4C_JOURNAL} from '../src/z4c-cases.js';
import {Z4T_JOURNAL} from '../src/z4d-trojan.js';
import {VH_JOURNAL} from '../src/z3c-frontier.js';
import {SEV_JOURNAL} from '../src/z3f-severin.js';
import {Z3_PHANTOM_NOTE} from '../src/z3c-arrival.js';
import {PETAL_NOTE, PETAL_NOTE_BEFORE, PETAL_NOTE_EN} from '../src/z2b-guanyin.js';
import {BOATMAN_TEXT,OAR_NOTE} from '../src/boatman.js';

function english(value) {
  assert.ok(value);
  assert.doesNotMatch(value,/[ก-๛]|undefined|keepsake\.|\{\w+\}/);
}

test('all lesson popups and inbox hints use the local guard and leave Thai lessons intact',()=>{
  for(const [index,step] of TUTOR.entries()){
    assert.equal(coachLesson(step,index+1,'th'),step);
    const copy=coachLesson(step,index+1,'en');
    english(copy.title);
    english(copy.text);
    if(step.hint) for(const zone of ZONES) english(copy.hint.replace('{guard}',guardName(zone.k,'en')));
  }
});

test('journal renders old saves, current chapter notes, badges and localization keys in either language',async()=>{
  const entries=[BOATMAN_TEXT.keepsake,OAR_NOTE,VH_JOURNAL,SEV_JOURNAL,Z3_PHANTOM_NOTE,...Object.values(Z4C_JOURNAL),Z4T_JOURNAL,
    ...Z2_KIN.map(k=>k.reward?.badge).filter(Boolean)];
  await setLang('en');
  for(const row of entries){assert.equal(noteText(row.th),row.en);english(noteText(row.th));}
  assert.equal(noteText(OAR_NOTE.before),OAR_NOTE.en);
  for(const petal of [PETAL_NOTE,PETAL_NOTE_BEFORE])assert.equal(noteText(petal),PETAL_NOTE_EN);
  english(noteText('keepsake.jormCoil.journal'));
  await setLang('th');
  for(const row of entries)assert.equal(noteText(row.th),row.th);
  assert.match(noteText('keepsake.jormCoil.journal'),/[ก-๛]/);
});

test('saved alerts retain the zone chief, numbers and case IDs',async()=>{
  await setLang('en');
  for(const {k} of ZONES)for(const [i,line] of [...DAD.warn,DAD.line1].entries()){
    const text=fmtAuthority(line,k);
    const warning=redWarning({n:i+1,of:3,text},k);
    english(warning.title);
    english(warning.text);
    english(englishEvent(`⚠️ ${text} (คำตัดสินแดง ${i+1}/3)`));
  }
  assert.match(englishEvent('คำตัดสิน #007 — ธรรม 60 · เข็ด 30 · รวม 90'),/#007.*60.*30.*90/);
  assert.match(englishEvent('💾 โหลดเกมที่บันทึกไว้ — วาระที่ 14 · ปิดคดีแล้ว 6'),/14.*6/);
  assert.match(englishEvent('🔒 ตะรางขังอยู่ 2 ดวง — ค่าข้าว 2.4 เบี้ยต่อวาระ'),/2.*2\.4/);
  assert.equal(englishEvent('Already translated'),'Already translated');
});

test('merchant greetings, bag items and quest rewards use English display names',async()=>{
  await setLang('en');
  for(const line of Object.values(TALK_LINES.merchant).flat())english(merchantGreeting(line));
  for(const key of Object.keys(ITEMS))english(questItemName(key));
  english(englishEvent('🛍️ ซื้อดอกบัวบูชาจากบุญ — 40 เบี้ยกรรม'));
});
