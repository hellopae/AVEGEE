import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame} from '../src/game.js';
import {setLang} from '../src/i18n.js';
import {tx,txName} from '../src/story-en.js';
import {QUESTS,questTarget,questDialogue} from '../src/side-quests.js';
import {QUEST_FIGHTS,fightScene} from '../src/quest-fights.js';
import {questLine,localizedTalkLines,questJournalHtml,questTrackerHtml,questRewardText,questReceiptText} from '../src/quest-panels.js';
import {questObjective,handoffText} from '../src/quest-journal.js';
import {scriptLines} from '../src/talk-script.js';
import {hireAll} from './helpers/quest-hire.mjs';
globalThis.Image??=class{};
const english=s=>assert.doesNotMatch(s,/[ก-๛]|\{\w+\}|undefined/);
const make=()=>{
 const g=createGame();
 g.save=()=>true;g.onChange=()=>{};g.gameCompleted=true;
 g.zoneTravel.ports={th:true,asia:true,west:true,cyberhell:true};
 g.zoneTravel.visited={...g.zoneTravel.ports};
 g.merchantJourney.asia={arrived:true};
 hireAll(g);
 return g;
};
test('Journal, choices, objectives, tracker and reward names for all quests use the selected language',async()=>{
 const g=make();
 try{
  await setLang('en');
  english(questJournalHtml(g));
  for(const q of QUESTS){
   english(tx(q.title));
   for(const choice of q.choices)english(tx(choice));
   english(questRewardText(g,q));
   const fight=QUEST_FIGHTS[q.id];
   if(fight){english(tx(fight.title));english(tx(fight.unlockLog));}
   for(let step=1;step<=(q.kin?2:q.feather?3:4);step++){
    const state=g.sideQuests[q.id]={step,choice:0};
    const target=questTarget(g,q);
    english(txName(target.name));english(questObjective(q,state,target));
    const tracker=questTrackerHtml(g,q.id);
    assert.ok(tracker.includes('data-tracker-entry="'+q.id+'"'),q.id);
    english(tracker);
   }
   g.sideQuests[q.id].done=true;
  }
  english(handoffText({name:'กานต์',zoneName:'โซนสุวรรณภูมิ'}));
  const s={reward:{coin:80,items:{lotus:2,health:1,ashStone:1,tea:2},skill:'gatekeeperStand'}};
  english(questReceiptText(null,s));
  const before=JSON.stringify(g.sideQuests);
  const journal=questJournalHtml(g);
  assert.equal(journal.match(/data-journal-id=/g).length,QUESTS.length);
  english(journal);
  assert.equal(JSON.stringify(g.sideQuests),before);
 }finally{await setLang('th');}
 assert.match(questJournalHtml(g),/สมุดเล่มที่ยังไม่ปิด/);
});
test('Both routes of every quest render English lines with original speakers and portraits',async()=>{
 const g=make();
 try{
  await setLang('en');
  for(const q of QUESTS){
   for(const choice of [0,1])for(const right of [true,false])for(let step=0;step<=(q.kin?2:5);step++){
    const s=g.sideQuests[q.id]={step,choice,verdict:{right}};
    const rows=questDialogue(g,q);
    for(const batch of [rows,...['pre','win','lose'].map(k=>fightScene(q.id,s,k))]){
     const copy=batch.map(row=>questLine(q,row));
     copy.forEach(english);
     const ctx={lang:'en',zone:'th'},orig=scriptLines(batch.join('\n'),ctx,q.title);
     const shown=localizedTalkLines(batch,ctx,q.title,copy);
     assert.equal(shown.length,orig.length);
     shown.forEach(({text,who,...stage},i)=>{
      english(tx(text));english(txName(who));
      const {text:old,who:name,...before}=orig[i];
      assert.deepEqual(stage,before);
     });
    }
   }
  }
 }finally{await setLang('th');}
 const raw=['นิรา: "สวัสดี"'];
 assert.deepEqual(localizedTalkLines(raw,{},''),scriptLines(raw[0],{},''));
});

import {WHO} from '../src/data.js';
test('Ordinary case names are translated before shortening and queue logs retain their case numbers',async()=>{
 try{
  await setLang('en');
  for(const role of WHO){
   english(txName(role));
   assert.equal(tx(`วิญญาณเข้าคิว — ${role} (สำนวน #007)`),`Soul queued — ${txName(role)} (Case #007)`);
   english(tx(`📁 สำนวนมีชื่อเข้าคิว — นิรา (${role})`));
  }
  assert.match(tx('⚖️ สำนวน #008 หนา​ผิดปกติ — นิราวางไว้แล้วไม่พูดอะไร'),/Case #008/);
  const unknown='วิญญาณเข้าคิว — ชื่อที่ไม่มีในพจนานุกรม (สำนวน #004)';
  assert.equal(tx(unknown),unknown);
 }finally{await setLang('th');}
});

import {englishEvent} from '../src/gameplay-messages.js';
import {CROSS_ZONE_LINES} from '../src/e1-content.js';
import {BOON_STORIES} from '../src/boon-events.js';

test('Saved quest and cross-zone logs render in English without losing names or amounts',async()=>{
 await setLang('th');
 const titles=QUESTS.map(q=>q.title);
 try{
  await setLang('en');
  for(const title of titles){
   english(englishEvent('รับภารกิจ: '+title));
   english(englishEvent('🎁 ภารกิจ “'+title+'” ที่ปิดไปแล้ว ได้รางวัลเพิ่มย้อนหลัง'));
   assert.equal(englishEvent('✓ '+title+' · 135 เบี้ยกรรม · EXP 30 · ได้ของเพิ่ม'),
    '✓ '+tx(title)+' · 135 Karma coins · 30 EXP · Bonus items');
  }
  for(const {title,en} of Object.values(BOON_STORIES))
   assert.equal(englishEvent('✓ '+title+' · 60 เบี้ยกรรม · EXP 25'),'✓ '+en.title+' · 60 Karma coins · 25 EXP');
  for(const {line} of CROSS_ZONE_LINES){
   const shown=englishEvent('บุญ: '+line);
   english(shown);
   assert.equal(shown,'Boon: '+tx(line));
  }
  for(const {title} of Object.values(QUEST_FIGHTS)){
   english(englishEvent('⚔️ ปราบ'+title+'ได้แล้ว'));
   english(englishEvent('⚔️ '+title+' ยังไม่ยอมไป — ตั้งหลักแล้วกลับไปคุยเพื่อสู้ใหม่ได้'));
  }
  for(const source of ['ต่อสู้','ภารกิจ','ปิดสัญญาณ','เรื่องราว','สอบสวน'])
   english(englishEvent('✨ ได้ EXP 30 จาก'+source));
  for(const log of ['🎶 ลุงแจวจำกลอนบทนี้ไว้ร้องระหว่างพายเรือ','💰 HOME-67 มอบเงิน 200 เบี้ยกรรม และชุดประจำโซน 4','🧳 ส่งเถ้าให้พ่อค้าควันทอง — ได้ห่อเซ่นมาถือไว้','⚔️ ทำให้เงาเซ่นไร้ผู้รับสงบแล้ว','⚔️ เงาเซ่นไร้ผู้รับ ยังไม่สงบ — ตั้งหลักแล้วกลับไปวางห่อเซ่นใหม่ได้','✓ ได้ขนนกฟีนิกซ์ ×2'])english(englishEvent(log));
 }finally{await setLang('th');}
});

test('The two family replies stay distinct and internal choice labels stay hidden',async()=>{
 const g=make();
 for(const lang of ['en','th']){
  await setLang(lang);
  for(const q of QUESTS.filter(q=>q.kin&&q.choices.length)){
   const routes=[0,1].map(choice=>[1,2].flatMap(step=>{
    g.sideQuests[q.id]={step,choice};
    return questDialogue(g,q).map(line=>questLine(q,line));
   }).join('\n'));
   assert.notEqual(routes[0],routes[1],q.id);
   for(const line of routes){
    assert.doesNotMatch(line,/\*\*|→|^\((?:Truth|Thanks|Write|Leave blank)\)/m);
    if(lang==='en')english(line);
    else assert.match(line,/[ก-๛]/);
   }
  }
 }
});
