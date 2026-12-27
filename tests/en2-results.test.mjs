import test from 'node:test';
import assert from 'node:assert/strict';
import {setLang} from '../src/i18n.js';
import {voice,PRON,FOE_TALK,MOB_TALK,MOB,ZONES,ZONE_EVENTS,ITEMS,DAD,fmtAuthority,YAMA_FIGHT} from '../src/data.js';
import {battleLine,englishEvent,punishmentText} from '../src/gameplay-messages.js';
import {tx,txName} from '../src/story-en.js';

const clean=s=>{assert.ok(s);assert.doesNotMatch(s,/[ก-๛]|undefined|\{\w+\}/);};
test('battle lines use the same recorded response in every voice',async()=>{
  await setLang('en');
  for(const s of Object.values(FOE_TALK).flat())for(const sex of Object.keys(PRON))clean(battleLine(voice(s,sex)));
  for(const s of Object.values(MOB_TALK).flat())clean(battleLine(s));
  for(const k of MOB.kinds){
    clean(txName(k.name));
    clean(battleLine(k.name+'กระโจนเข้าใส่ '+k.line));
    clean(battleLine(k.name+'กับพวกอีก 2 ตนฝ่าประตูชายแดนเข้ามา '+k.line));
  }
  for(const z of ZONES){
    clean(battleLine(z.bossTalk));
    clean(battleLine(YAMA_FIGHT.taunt[0]+'\n'+fmtAuthority(DAD.line2,z.k)));
    clean(punishmentText(fmtAuthority(DAD.punishText,z.k)));
    clean(englishEvent('👑 ชนะ'+z.bossName+' — '+z.bossWin.join(' ')));
    clean(englishEvent('👑 แพ้'+z.bossName+' — '+z.bossLose));
  }
  const start='"ท่านจะลากข้าไปได้ก็ต่อเมื่อข้าล้มเท่านั้น"';
  clean(battleLine(start));
  await setLang('th');
  assert.equal(battleLine(start),start);
});
test('event and frontier receipts keep their rewards and wave numbers',async()=>{
  await setLang('en');
  for(const ev of Object.values(ZONE_EVENTS).flat()){
    clean(englishEvent('⚔️ ชนะ'+ev.title.th+' — ได้พลังใหม่'));
    clean(englishEvent('⚔️ แพ้'+ev.title.th+' — ศัตรูรอให้กลับมาท้าอีกครั้ง'));
    for(const s of [...Object.values(ev.linesEn||ev.lines||{}),...Object.values(ev.lines||{}),ev.banner?.th||ev.alert?.th,ev.win?.text,ev.loseText?.text,ev.win?.en?.text||ev.win?.text,ev.loseText?.en?.text||ev.loseText?.text].filter(Boolean))clean(battleLine(s));
  }
  assert.match(englishEvent('🏯 ป้องกันชายแดนระลอกที่ 12 สำเร็จ — ได้ 77 เบี้ยกรรมและของจากสนามรบ'),/Wave 12 · 77/);
  for(const item of Object.values(ITEMS))clean(englishEvent('🎁 ได้'+item.name+' +1'));
  clean(englishEvent('💥 นิราปราบเปรตได้หนึ่งตน +15 เบี้ยกรรม · ระเบียบ +3 · ได้ 🎁'+ITEMS.food.name));
});
test('document puzzle and bankruptcy summaries',async()=>{
  await setLang('en');
  assert.match(englishEvent('📚 จัดเอกสารครบหมวด — ระเบียบ +3 (100/100)'),/Order \+3 \(100\/100\)/);
  assert.match(englishEvent('💰 ระเบียบเต็มแล้ว — ได้เบี้ยกรรมแทน +12'),/12 Karma coins/);
  clean(tx('นรกล้มละลาย'));
  clean(tx('ยมทูตไม่ได้ค่าแรงสามวาระติด ทุกคนวางเครื่องมือแล้วเดินออกไปพร้อมกัน'));
});
