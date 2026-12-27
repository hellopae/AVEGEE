import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {setLang,t} from '../src/i18n.js';
import {tx} from '../src/story-en.js';

test('Gameplay labels keep the same variables in Thai and English',async()=>{
  const labels = [...readFileSync(new URL('../src/i18n.js',import.meta.url),'utf8').matchAll(/^  '(play\.\w+)':/gm)].map(m=>m[1]);
  const slots = text => [...new Set(text.match(/\{\w+\}/g)||[])].sort();
  await setLang('th');
  const thai = new Map(labels.map(k=>[k,t(k)]));
  assert.ok(thai.size>=76);
  await setLang('en');
  for (const [k,th] of thai) {
    assert.match(th,/[ก-๛]/,k);
    assert.doesNotMatch(t(k),/[ก-๛]|^play\./,k);
    assert.deepEqual(slots(t(k)),slots(th),k);
  }
  assert.equal(t('play.score',{hits:5,miss:2,sec:9}),'⚔ 5/10   ·   Misses 2/10   ·   9s');
  assert.equal(t('play.doc',{n:4,group:t('play.group',{symbol:'▲'})}),'Document 4, category ▲');
});
test('Saved results, sword cues and replay errors translate only for display',async()=>{
  const lines=['🎮 ป่าดาบอสิปัตตะ — ชนะมินิเกม เร่งการทำงานขึ้นขั้น 3','📚 จัดเอกสารครบหมวด — ระเบียบ +6 (100/100)','💰 ระเบียบเต็มแล้ว — ได้เบี้ยกรรมแทน +12','📜 ตรวจการรอบที่ 2 — ผ่าน (ระเบียบ 64 · คะแนนเฉลี่ย 77.5) +150 เบี้ย','📜 ตรวจการ — ไม่ผ่าน (ระเบียบ 31 · คะแนนเฉลี่ย 52) ระเบียบถูกหัก 10','พลาด','แม่นยำ!','เชือกเกี่ยวเท้า! / TRIPPED','บันทึกไม่สำเร็จ · กรุณาลองอีกครั้ง / Could not save reward'];
  await setLang('en');
  for (const line of lines) {
    assert.doesNotMatch(tx(line),/[ก-๛]/);
    assert.deepEqual(tx(line).match(/[0-9]+/g),line.match(/[0-9]+/g));
  }
  await setLang('th');
  for (const line of lines) assert.equal(tx(line),line);
});
test('Queue counts and destinations render without leftover placeholders',async()=>{
  const {txf}=await import('../src/story-en.js');
  await setLang('en');
  assert.equal(txf('ล้น {count} ดวง ระเบียบกำลังตก',{count:2}),'Over capacity by 2. Order is falling.');
  assert.equal(txf('บุญตรวจแล้ว: กรรมคงเหลือ {karma} · รอส่ง{dest}',{karma:7,dest:tx('ไปเกิดใหม่')}),'Boon’s review: 7 karma remaining · Awaiting rebirth');
  await setLang('th');
  assert.equal(txf('คิว {count}/{cap} ดวง',{count:4,cap:6}),'คิว 4/6 ดวง');
});
