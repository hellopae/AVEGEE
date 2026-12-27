import test from 'node:test';
import assert from 'node:assert/strict';
import {setLang} from '../src/i18n.js';
import {tx} from '../src/story-en.js';
import {teamReportsHtml} from '../src/interrogation-ui.js';
import {englishEvent} from '../src/gameplay-messages.js';
import {crewCooldown} from '../src/command-wheel.js';
import {drillGateHtml} from '../src/drill-gate.js';
import {COMBAT_SKILLS} from '../src/combat-skills.js';

const noThai = text => assert.doesNotMatch(text, /[ก-๛]|undefined|\{\w+\}/);

test('stored team reports retain fractions and embedded separators in both views', async()=>{
  const benefits=[
    'ระเบียบเมือง +1.5','กรรมยามา −0.5',
    'วิญญาณเข็ดจากทัณฑ์ · ยังต้องตรวจการสำนึกที่ตะราง',
    'กานต์เตรียมเบาะแสคดีถัดไป 1 ครั้ง · ไม่เสียพลังเวท แต่ยังใช้กำลังใจและพักพลัง',
    'ดำประสานคนงานช่วยคุมหมู่ 3 วาระ','ใช้เสบียงเพิ่ม 2 หน่วยเมื่อรับหมาย',
    'เปลี่ยนผู้คุมระหว่างงาน · ไม่รับโบนัสผู้คุมเดิม',
    'ไม่รับโบนัสจากคำตัดสินที่ผิดหรือระดับทัณฑ์ไม่ตรงกรรม'
  ];
  const game={zone:'th',teamReports:[
    {id:76,keeperName:'ทัณฑ์',soulName:'ชายวัยกลางคน',summary:'ลงทัณฑ์ครบวาระแล้ว · ส่งต่อให้ตะรางตรวจการสำนึก',benefits},
    {id:77,keeperName:'บุญ',soulName:'หญิงวัยกลางคน',summary:'นำส่งประตูสวรรค์เสร็จแล้ว',benefits:[]}
  ]};
  const before=structuredClone(game);
  await setLang('en');
  const rendered=teamReportsHtml(game);
  noThai(rendered);
  assert.match(rendered,/Order \+1\.5/);
  assert.match(rendered,/karma −0\.5/);
  for(const detail of [benefits.join(' · '),'คุมงานได้ตามปกติ']){
    const log=englishEvent('รายงานทีม #76 · ทัณฑ์ · '+detail);
    noThai(log);
    assert.match(log,/Team report #76 · Taan/);
  }
  await setLang('th');
  assert.ok(teamReportsHtml(game).includes(benefits[0]));
  assert.deepEqual(game,before);
});

test('battle readiness and status labels follow the language without changing the skill ID',async()=>{
  const guard={name:'กวนอู',k:'guard'};
  await setLang('en');
  noThai(crewCooldown(guard,0,30));
  assert.match(crewCooldown(guard,9,30),/0:09/);
  assert.equal(tx(COMBAT_SKILLS.teamJudgment.name),'Team Judgment');
  for(const line of ['รออีก 9 วินาที','กำลังใจ 20 · 120 วินาที','ถูกผ้าปิดปาก ใช้ท่าพิเศษไม่ได้','พลังเวทไม่พอ','อีก 4 เทิร์นยามา'])noThai(tx(line));
  await setLang('th');
  assert.match(crewCooldown(guard,0,30),/พร้อม/);
});

test('station gates, upgrades, repairs and drill results display in English',async()=>{
  await setLang('en');
  noThai(drillGateHtml('ต้องมีตะเกียงวิเศษก่อน / Obtain the magic lamp first',false));
  noThai(drillGateHtml('',true));
  for(const line of ['🔧 ซ่อมกระทะทองแดงเสร็จแล้ว','🎮 ลานตรากตรำ — ชนะมินิเกม เร่งการทำงานขึ้นขั้น 2','🏗️ อัปเกรดกระทะทองแดง · ช่องรับวิญญาณ ขั้น 3','🔥 กระทะทองแดงถูกเผาจนใช้การไม่ได้ — ระเบียบตก 8 · ไล่เปรตแล้วเรียกทัณฑ์มาซ่อม'])noThai(englishEvent(line));
});
