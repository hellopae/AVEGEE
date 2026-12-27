import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame} from '../src/game.js';
import {setLang} from '../src/i18n.js';
import {tx,txName} from '../src/story-en.js';
import {storyOf} from '../src/story.js';
import {CHARACTER_HISTORY,KIN_HISTORY} from '../src/e1-content.js';
import {openHistoryCards,historyCardText,showFamilyNote} from '../src/history-unlock.js';
import {SITA,NOTICES} from '../src/z1-events.js';
import {WANTHONG_TEXT} from '../src/z1-wanthong.js';
import {localizedTalkLines} from '../src/quest-panels.js';
import {ZONE_EVENTS} from '../src/data.js';
globalThis.Image??=class{};
const english=s=>{assert.ok(s);assert.doesNotMatch(s,/[ก-๛]|undefined|\{\w+\}/)};
test('All history cards and every family reveal respect encounter flags in both languages',async()=>{
 const g=createGame(),original=openHistoryCards(g);
 assert.deepEqual(original.map(x=>x.id),['frame','yama','nira']);
 const initial=structuredClone(g.historySeen);
 try{
  await setLang('en');
  assert.deepEqual(openHistoryCards(g).map(x=>x.id),original.map(x=>x.id));
  assert.equal(showFamilyNote(g),false);
  assert.deepEqual(g.historySeen,initial);
  for(const card of CHARACTER_HISTORY){
   const family=KIN_HISTORY[card.id];
   if(!family)continue;
   for(let mask=0;mask<family.text.length;mask++){
    const seen=Object.fromEntries(family.needs.map((id,i)=>[id,!!(mask&(1<<i))]));
    const body=historyCardText(card,seen);
    english(body);
    for(const id of family.needs){
     const name=txName(CHARACTER_HISTORY.find(x=>x.id===id).title);
     assert.equal(body.includes(name),seen[id],card.id+' / '+mask+' / '+name);
    }
   }
  }
  const full={historySeen:Object.fromEntries(CHARACTER_HISTORY.map(c=>[c.id,true]))};
  const cards=openHistoryCards(full);
  assert.equal(cards.length,44);
  for(const c of cards){english(c.title);english(c.text)}
  assert.equal(showFamilyNote(full),true);
 }finally{await setLang('th')}
 assert.deepEqual(openHistoryCards(g),original);
});
test('English case five, Sita verdicts and branch-specific scenes keep the original choices and artwork',async()=>{
 const snapshot=JSON.stringify(SITA);
 try{
  await setLang('en');
  for(const key of ['title','text','button'])english(tx(NOTICES['nurse-ledger'][key]));
  for(const c of SITA.hearing.choices){
   const lines=localizedTalkLines(c.lines,{lang:'en',soul:SITA.art.sprite},tx(SITA.hearing.name));
   assert.equal(lines.length,c.lines.length);
   for(const l of lines){english(l.text);if(l.who)english(l.who)}
   for(const k of ['sita-hanuman-open-','sita-return-']){
    const scene=storyOf(k+c.k);
    english(scene.title);scene.pages.forEach(p=>english(p.line));
   }
  }
  const event=ZONE_EVENTS.th.find(e=>e.k==='khunPhaen');
  assert.deepEqual(event.linesEn,WANTHONG_TEXT.linesEn);
  for(const s of [event.win.en.text,event.loseText.en.text,event.linesEn.start,event.linesEn.half])english(s);
  for(const id of ['z1-khunphaen-open-free','z1-khunphaen-open-punish','z1-khunphaen-win-free','z1-khunphaen-win-punish','boss-guide-th-praise','boss-guide-th-welcome','z1-frontier12-father']){
   const scene=storyOf(id);
   for(const p of scene.pages)english(p.line);
  }
 }finally{await setLang('th')}
 assert.equal(JSON.stringify(SITA),snapshot);
});
test('Hanuman and Khun Phaen fights use English on entry, victory and defeat',async()=>{
 try{
  await setLang('en');
  for(const key of ['sitaHanuman','khunPhaen'])for(const outcome of ['win','lose']){
   const g=createGame();
   g.save=()=>true;g.onChange=()=>{};
   g.zoneEvents.th={[key]:'pending'};
   const b=g.startZoneEvent(key);
   assert.ok(b,key);
   english(b.talk);
   if(key==='khunPhaen')english(b.halfLine);
   if(outcome==='lose')b.youHp=1;
   for(const f of b.foes){
    f.hp=f.maxHp=outcome==='win'?1:9999;
    f.atk=outcome==='win'?[0,0]:[999,999];
   }
   for(let i=0;i<60&&!b.over;i++){
    if(!g.runEnemyTurn())g.battleAct('atk',{actorId:b.actorId||'you',recipientId:'you'});
   }
   assert.equal(b.over,outcome);
   english(b.talk);
  }
 }finally{await setLang('th')}
});
