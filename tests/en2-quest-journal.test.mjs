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
test('Both routes of every Zone 1 quest render English lines with original speakers and portraits',async()=>{
 const g=make();
 try{
  await setLang('en');
  for(const q of QUESTS.filter(q=>(q.zone||q.from)==='th')){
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
