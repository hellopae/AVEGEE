import {QUEST_CASES} from '../src/quest-cases.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {tx,txName,verdictText} from '../src/story-en.js';
import {setLang} from '../src/i18n.js';
import {sceneText} from '../src/story-english-scenes.js';
import {ASIA_CASES} from '../src/cases-asia.js';
import {Z2_CASES,Z2_STORY_CASES,Z2_KIN,Z2_NOTICES,Z2_STORIES,Z2_TEXT} from '../src/z2-events.js';
import {VERDICT_LINES,STATIONS,voice} from '../src/data.js';
import {fillTalk} from '../src/talk.js';
import {TALK_LINES} from '../src/talk-lines.js';
import {CROSS_ZONE_LINES} from '../src/e1-content.js';

const clean = value => assert.doesNotMatch(value,/[ก-๛]|\{\w+\}/u);
function eachString(obj,visit) {
  if (typeof obj === 'string') visit(obj);
  else if (obj && typeof obj === 'object') for (const v of Object.values(obj)) eachString(v,visit);
}
test('Eastern files, including original Thai story records and spoken claims',async t=>{
  t.after(()=>setLang('th'));
  await setLang('en');
  assert.equal(ASIA_CASES.length,20);
  for(const c of [...ASIA_CASES,...Z2_CASES,...Z2_STORY_CASES,...QUEST_CASES.filter(c=>c.zone==='asia')]){
    eachString(c,x=>assert.doesNotMatch(tx(x),/[ก-๛]/));
    for(const line of [c.line,...(c.claims||[]).flatMap(x=>[x.t,x.reveal])])
      if(line)clean(tx(voice(line,c.sex)));
  }
});
test('Eastern notices, scene pages and both branches of each family conversation',async t=>{
  t.after(()=>setLang('th'));
  await setLang('en');
  for (const n of Object.values(Z2_NOTICES)) {
    const view={...n,...n.en};
    for(const field of ['title','text','detail','button'])
      for(const line of (view[field]||'').split('\n'))assert.doesNotMatch(tx(line),/[ก-๛]/);
  }
  for(const s of Object.values(Z2_STORIES)) for(const p of s.pages)
    assert.doesNotMatch(p.en?.line||sceneText(p.line),/[ก-๛]/);
  for(const row of Z2_KIN) {
    eachString([row.afterEn||row.after,row.during],x=>clean(tx(x)));
    for(const c of row.choices)eachString([c.labelEn||c.label,c.linesEn||c.lines],x=>clean(tx(x)));
  }
  JSON.stringify(Z2_TEXT,(k,v)=>{if(typeof v==='string'&&k!=='th')assert.doesNotMatch(tx(v),/[ก-๛]/);return v;});
});
test('Town dialogue uses the original template before inserting names and numbers',async t=>{
  t.after(()=>setLang('th'));
  await setLang('en');
  const vars={me:'ยามา',title:'ยมบาทน้อย',name:'นิรา',soul:ASIA_CASES[0].who,station:STATIONS[0].name,progress:42};
  eachString(TALK_LINES,line=>clean(fillTalk(line,vars)));
  for(const c of CROSS_ZONE_LINES) clean(tx(c.line));
  await setLang('th');
  assert.equal(fillTalk('{me} {progress}',vars),'ยามา 42');
});
test('Saved verdict lines, including a name and a station, retain their chosen wording',async t=>{
  t.after(()=>setLang('th'));
  const who=ASIA_CASES[0].who, station=STATIONS[0].name;
  await setLang('en');
  for(const pool of Object.values(VERDICT_LINES)){
    eachString([pool.title,pool.praise,pool.blame],line=>{
      const rendered=verdictText(line.replace('{soul}',who).replace('{station}',station));
      clean(rendered);
      if(line.includes('{soul}'))assert.ok(rendered.includes(txName(who)));
    });
  }
  clean(verdictText('ได้รับ เบี้ยกรรม +60 · กรรมท่าน −2 · บารมี +3'));
  await setLang('th');
  assert.equal(verdictText('ได้รับ เบี้ยกรรม +25'),'ได้รับ เบี้ยกรรม +25');
});

test('Eastern side quests display translated dialogue, including the delivered message',async t=>{
  const {QUESTS}=await import('../src/side-quests.js');
  const {questLine}=await import('../src/quest-panels.js');
  t.after(()=>setLang('th'));
  await setLang('en');
  for(const q of Object.values(QUESTS).filter(q=>['sqTaan','sqKan','sqMerchant','kinBoonGrand'].includes(q.id))){
    for(const line of [q.title,...q.choices,...Object.values(q.dialogue).flat()])
      clean(questLine(q,line.split('→ ').at(-1)));
  }
});
