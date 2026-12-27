import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame} from '../src/game.js';
import {setLang} from '../src/i18n.js';
import {tx} from '../src/story-en.js';
import {guideHtml,firstInterrogationLesson,firstTrialLesson,sentencingChapters,clockGuide} from '../src/sentencing-guide.js';
import {keeperCaseGuideHtml,keeperBarHtml} from '../src/interrogation-ui.js';
import {hireWorkerCardsHtml,teamManageHtml,teamHudHtml} from '../src/team-hud.js';
import {questReceiptText} from '../src/quest-panels.js';
const english=text=>assert.doesNotMatch(text,/[ก-๛]|\{\w+\}/);
test('English handbook and initial lessons retain Thai originals when switching back',async()=>{
 const chapters=[...sentencingChapters,firstTrialLesson,clockGuide];
 try{
  await setLang('en');
  for(const c of chapters)english(guideHtml(c));
  for(const step of firstInterrogationLesson)for(const line of Object.values(step))english(tx(line));
  assert.match(guideHtml(clockGuide),/once per battle sequence/);
  assert.match(guideHtml(firstTrialLesson),/Reprimand/);
  assert.equal(questReceiptText(null,{reward:{coin:25}}),'+25 karma coins');
 }finally{await setLang('th');}
 for(const c of chapters)assert.equal(guideHtml(c),c);
});
test('Keeper descriptions, worker recruitment and roster labels use English without changing worker names',async()=>{
 const g=createGame();g.save=()=>true;g.onChange=()=>{};
 const locked=hireWorkerCardsHtml(g);
 try{
  await setLang('en');
  english(hireWorkerCardsHtml(g));
  english(keeperCaseGuideHtml(g,g.queue[0],'',g.crew));
  english(keeperBarHtml(g,g.queue[0],'',''));
  g.zoneEvents.th={frontierBreach:'cleared'};g.coin=5000;g.hireWorker();
  const name=g.workers()[0].name;
  assert.match(name,/อสูรผู้ช่วย/);
  for(const s of [hireWorkerCardsHtml(g),teamManageHtml(g,a=>a.k),teamHudHtml(g,a=>a.k)]){
    english(s);assert.ok(s.includes('Demon helper 1'));
  }
  assert.equal(g.workers()[0].name,name);
 }finally{await setLang('th');}
 assert.match(locked,/จ้าง/);
 assert.match(hireWorkerCardsHtml(g),/อสูรผู้ช่วย 1/);
});

import {PRON,voice,MERIT_SOLID,MERIT_SOLID_EN,SOLID_BY_SIN,SOLID_LINES,HOLD_LINES,CRACK_LINES} from '../src/data.js';
test('Every standard testimony, merit and follow-up works in all five voices',async()=>{
 try{
  await setLang('en');
  for(const sex of Object.keys(PRON)){
   for(const [merit,line] of Object.entries(MERIT_SOLID))assert.equal(tx(voice(line,sex)),MERIT_SOLID_EN[merit]);
   for(const line of [...SOLID_LINES,...Object.values(SOLID_BY_SIN).flat()])english(tx('“'+voice(line,sex)+'”'));
   for(const line of [...HOLD_LINES,...CRACK_LINES])english(tx('↳ '+voice(line,sex)));
  }
 }finally{await setLang('th');}
});

test('Admissions render every ordinary deed in each voice and preserve unknown deeds',async()=>{
 const {ADMIT_TPL,DEEDS}=await import('../src/data.js');
 try{
  await setLang('en');
  for(const sex of Object.keys(PRON))for(const template of ADMIT_TPL){
   for(const {t} of DEEDS)english(tx('“'+voice(template.replace('{d}',t),sex)+'”'));
   const unknown=voice(template.replace('{d}','คดีทดสอบที่ไม่มีคำแปล'),sex);
   assert.equal(tx(unknown),unknown);
  }
 }finally{await setLang('th');}
});
