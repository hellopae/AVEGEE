import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createGame} from '../src/game.js';
import {questJournalHtml,questTrackerHtml,questOwnerButtonHtml} from '../src/quest-panels.js';
import {QUESTS,questTarget,advanceQuest} from '../src/side-quests.js';
import {hireFor} from './helpers/quest-hire.mjs';
import {registerHooks} from 'node:module';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {compile} from '../tools/en2/build.mjs';
import {getLang,setLang,onLangChange} from '../src/i18n.js';
import {tx,txf,txName} from '../src/story-en.js';
import {selectBattleCommand} from '../src/command-wheel.js';

globalThis.Image ??= class {};
function sampleGame(){
  const g=createGame();
  g.save=()=>true;
  g.onChange=()=>{};
  g.gameCompleted=true;
  const q=QUESTS.find(q=>q.id==='sqNira');
  hireFor(g,q);
  Object.assign(g.player,questTarget(g,q));
  assert.ok(advanceQuest(g,q.id));
  return g;
}
test('Thai panel bytes match pre-EN2 output',()=>{
  const g=sampleGame();
  const outputs=[questJournalHtml(createGame()),questOwnerButtonHtml(g,'nira'),questTrackerHtml(g),questJournalHtml(g)];
  g.journalNotes=['< & " \u0027 >'];
  Object.assign(g.sideQuests.sqNira,{done:true,step:5,reward:{coin:10,exp:2,items:{tea:3},skill:'teamJudgment'}});
  outputs.push(questJournalHtml(g));
  assert.equal(createHash('sha256').update(JSON.stringify(outputs)).digest('hex'),'ef92c5e8ad5fa9121201b67f4a6d9595853d2d8160af57cc0a22414b10db67e1');
});

const fixtures=[
  {id:'a',th:'รอบ 8 / Turn',en:'FIXTURE-A'},
  {id:'b',th:'ทดสอบ {n}',en:'FIXTURE-B {n}'},
  {id:'c',th:'ทดสอบ {one} / {two}',en:'{two} FIXTURE-C {one}'},
  {id:'d',th:'ดำ',en:'FIXTURE-D',context:'color'},
  {id:'e',th:'ดำ',en:'FIXTURE-E',context:'alternate'},
];
const inventory=fixtures.map(({id,th})=>({id,th}));
test('compiler rejects invalid rows and ambiguous mappings',()=>{
  for(const patch of [{id:'z'},{th:'ผิด'},{en:' '},{en:'test ก'},{en:'{other}'},{en:'missing'},{en:'{n}{bad var}'}])
    assert.throws(()=>compile([{...fixtures[1],...patch}],inventory));
  for(const context of ['', 'color'])
    assert.throws(()=>compile(fixtures.slice(3).map(r=>({...r,context})),inventory),/conflict/);
});

test('English boot waits for import, failed imports keep EN1 and fallback usable',()=>{
  for(const fail of [false,true]){
    execFileSync(process.execPath,['--input-type=module','-e',`
      import {registerHooks} from 'node:module';
      import assert from 'node:assert/strict';
      globalThis.localStorage={getItem:()=>'en'};
      registerHooks({load(url,ctx,next){
        if(!url.endsWith('/en2-dict.js'))return next(url,ctx);
        if(${fail})throw Error('offline');
        return {format:'module',shortCircuit:true,source:${JSON.stringify(compile(fixtures,inventory))}};
      }});
      const {tx}=await import('./src/story-en.js');
      assert.equal(tx('รอบ 8 / Turn'),${fail}?'Turn 8':'FIXTURE-A');
      assert.equal(tx('ทดสอบขาด'),'ทดสอบขาด');
    `],{cwd:new URL('../',import.meta.url),stdio:'pipe'});
  }
});

test('lazy English switch, cancellation, exact before pattern, context and diagnostics',async t=>{
  let loads=0;
  const hook=registerHooks({load(url,ctx,next){
    if(!url.endsWith('/en2-dict.js'))return next(url,ctx);
    loads++;
    return {format:'module',shortCircuit:true,source:compile(fixtures,inventory)};
  }});
  globalThis.window={document:{}};
  const misses=globalThis.__EN2_TEST_MISSES__=new Set();
  const changes=[];
  const off=onLangChange(()=>changes.push(tx(fixtures[0].th)));
  t.after(()=>{off();hook.deregister();delete globalThis.window;delete globalThis.__EN2_TEST_MISSES__;setLang('th');});
  assert.equal(txf('ทดสอบ {n}',{n:0}),'ทดสอบ 0');
  assert.equal(loads,0);
  const pending=setLang('en');
  assert.equal(getLang(),'th');
  setLang('th');
  await pending;
  assert.deepEqual(changes,[]);
  await setLang('en');
  assert.equal(txf(fixtures[0].th),'FIXTURE-A');
  assert.equal(txf(fixtures[1].th,{n:0}),'FIXTURE-B 0');
  assert.equal(txf(fixtures[2].th,{one:'<&',two:'{one}'}),'{one} FIXTURE-C <&');
  assert.equal(tx('ดำ','color'),'FIXTURE-D');
  assert.equal(tx('ดำ','alternate'),'FIXTURE-E');
  assert.equal(txName('ดำ'),'Dam');
  assert.equal(txf('ทดสอบขาด {n}',{n:1}),'ทดสอบขาด 1');
  assert.deepEqual([...misses],['ทดสอบขาด {n}']);
  setLang('th');
  assert.deepEqual(changes,['FIXTURE-A',fixtures[0].th]);
  assert.equal(loads,1);
});

test('battle selections and subsequent turns stay identical across languages',t=>{
  const snapshot=JSON.stringify(sampleGame().snapshot());
  t.after(()=>setLang('th'));
  function play(lang){
    setLang(lang);
    t.mock.method(Math,'random',()=>0.42);
    const g=createGame();
    g.save=()=>true;g.onChange=()=>{};
    assert.ok(g.restore(JSON.parse(snapshot)));
    const b=g.startBattle(g.queue[0]);
    g.beginBattleTurns();
    const states=[];
    for(const action of ['atk','fire']){
      selectBattleCommand(b,action,action==='atk'?'โจมตี':'ลูกไฟ');
      states.push(structuredClone(b));
      assert.ok(g.battleAct(action));
      states.push(structuredClone(b));
    }
    t.mock.restoreAll();
    return states;
  }
  assert.deepEqual(play('th'),play('en'));
  const ui=readFileSync(new URL('../src/ui.js',import.meta.url),'utf8');
  assert.equal(ui.match(/selectBattleCommand\(b,/g).length,2);
  assert.doesNotMatch(ui,/commandLabel\s*=|setCommand\([^)]*textContent/);
});

test('JSON save and restore preserve canonical quest data both ways',t=>{
  t.after(()=>setLang('th'));
  let g=sampleGame();
  g.journalNotes=['ดำ'];
  const original=questTrackerHtml(g);
  for(const lang of ['en','th']){
    const saved=JSON.parse(JSON.stringify(g.snapshot()));
    const control=createGame();
    assert.ok(control.restore(structuredClone(saved)));
    setLang(lang);
    g=createGame();
    assert.ok(g.restore(saved));
    questJournalHtml(g);
    assert.deepEqual(g.sideQuests,control.sideQuests);
    assert.equal(g.sideQuests.sqNira.step,1);
    assert.deepEqual(g.journalNotes,['ดำ']);
  }
  assert.equal(questTrackerHtml(g),original);
});
