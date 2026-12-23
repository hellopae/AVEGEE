import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createGame } from '../src/game.js';
import { STATIONS, syncSceneZone } from '../src/data.js';
import { artUrl, soulKey } from '../src/art.js';
import { TALK_PORTRAIT_FILES, talkPortrait, soulTalkPortrait } from '../src/talk-portraits.js';
import { createTalkBox, portraitNeedsFlip } from '../src/talk-box.js';
import { PIER_TALK, YOMATHAT } from '../src/z1-yomathat.js';
import { canWalk, findPath } from '../src/walk.js';
import { TOWN_PROP_SITES, townPropBlocks } from '../src/town-layout.js?v=k1d';
import { assertModuleRelease, assertStylesheetRelease } from './helpers/release-imports.mjs';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const ui = read('src/ui.js'), css = read('src/talk-box.css'), html = read('index.html');

test('TK1a TK7 TK8: orient each actual drawing on either side, including the surprised Thai outfit', () => {
  for (const file of TALK_PORTRAIT_FILES) {
    const p = talkPortrait(...file.split('-'));
    const right = /^(boatman|merchant|susanoo|yomathat|hanuman|kuroha|wukong|ryujin|musashi|home67|severin|loki|trojan9|thor|lucifer|jormungandr|khunphaen|kumanthong)-|^yama-(?!th-)/.test(file);
    assert.equal(p.name, file);
    assert.equal(portraitNeedsFlip(p, 'hero'), !right, file);
    assert.equal(portraitNeedsFlip(p, 'npc'), right, file);
  }
});

test('TK1b: queued and walking souls use the same base picture as interrogation', () => {
  const source = ui.slice(ui.indexOf('const trialSoulImage'), ui.indexOf('function advanceTalk()'));
  const target = { kind:'soul', key:7 };
  const deps = {
    g:{zone:'th',queue:[{id:1,sp:'soul-pol'},{id:7,sp:'spirit-worker'}]}, talkSess:{id:'soul:7'},
    findTalkTarget:()=>target, talkHelpers:{}, pickTalk:()=>({who:'A',text:'B'}),
    HERO_NAME:'', HERO_TITLE:'', advanceSession:()=>({n:1,more:true}), TALK_MAX_LINES:3,
    talkProfile:()=>null, talkPortraitKey:()=>null, talkPortrait, soulTalkPortrait, artUrl, soulKey,
    battleHeroStyle:()=>'th', t:key=>key, bindOwnerQuestButtons(){}, talkBox:{show(v){this.view=v;}},
  };
  const show = new Function(...Object.keys(deps),source+';return showTalkLine;')(...Object.values(deps));
  show();
  assert.equal(deps.talkBox.view.npc.url, artUrl('spirit-worker'));
  assert.equal(portraitNeedsFlip(deps.talkBox.view.npc,'npc'),true);
  deps.g.queue.pop();
  target.walk={soul:{id:7,sp:'soul-nurse'}};
  show();
  assert.equal(deps.talkBox.view.npc.url,artUrl('soul-nurse'));
  assert.equal(portraitNeedsFlip(deps.talkBox.view.npc,'npc'),false);
  assert.match(ui,/const baseSoulSrc = trialSoulImage\(s\)/);
});

test('TK1c UI5: shared readable type bounds and a transparent, glowing gold frame on hover', () => {
  assert.match(css,/\.tk-text\{[^}]*clamp\(16px,2\.2vh,24px\)/);
  assert.match(css,/\.tk-text\{font-size:clamp\(14px,2vh,17px\)/);
  assert.doesNotMatch(html,/\.story-talk \.tk-text/);
  assert.match(css,/button\.tk-next:is\(:hover,:focus-visible\):not\(:disabled\)\{[^}]+talk-next-b/);
  assert.match(css,/\.tk-actions button\):is\(:hover,:focus-visible\)[^}]*drop-shadow/);
});

test('TK3a TK3b: pier choices wait for an explicit answer, prepare and return, accept once', () => {
  assert.equal(PIER_TALK.first[0], 'ยมทัต: "ว่าไงน้องชาย พร้อมที่จะออกผจญภัยไปดินแดนกับพี่แล้วหรือยัง\nจะว่าพี่จะเป็นห่วงเกินเหตุก็เถอะ แต่ข้างนอกนั้นยังมีภัยอันตรายมากกว่านี้อีกเยอะ"');
  const nodes={}, querySelector=k=>nodes[k]??={focus(){}};
  let tap,cleanup,view,joins=0,closed=0,saved=0;
  const deps = { PIER_TALK,YOMATHAT,closeTalk(){},openDlg:cls=>assert.equal(cls,'story-talk'),
    dlg:{replaceChildren(){},close(){cleanup();}},onDlgClose:fn=>cleanup=fn,esc:s=>s,t:s=>s,
    g:{storySeen:{},inviteBossGuide(){joins++;return true;},save(){saved++;}},
    talkPortrait,battleHeroStyle:()=>'th',createTalkBox({onTap}){
      tap=onTap;
      return {el:{querySelector},actionsEl:{querySelector},show:v=>view=v,finish:()=>false,destroy:()=>closed++};
    }};
  const fn = ui.slice(ui.indexOf('function showPierTalk(')).split('\n}\n')[0]+'\n}';
  const show = new Function(...Object.keys(deps), fn+';return showPierTalk;')(...Object.values(deps));
  show(PIER_TALK.first,false);
  assert.equal(view.who,'ยมทัต');
  assert.equal(portraitNeedsFlip(view.npc,'npc'),true);
  tap();
  assert.equal(view.text,'พร้อมจะออกเดินทางหรือยัง?');
  tap(); assert.equal(joins,0);
  querySelector('[data-yomathat-wait]').onclick();
  assert.equal(view.speaker,'hero'); assert.equal(saved,1); assert.ok(deps.g.storySeen[YOMATHAT.pierSeen]);
  tap(); assert.equal(view.speaker,'npc'); tap(); assert.equal(closed,1);
  show([PIER_TALK.again[0].en],true);
  querySelector('[data-yomathat-go]').onclick();
  assert.equal(joins,1); assert.equal(closed,2);
});

test('TK3a: a choice that replaces its button cannot also advance the new line', () => {
  const nodes = {}, root = {
    querySelector(key) { return nodes[key] ??= {addEventListener(type, fn){this[type]=fn;}}; },
    addEventListener(){}, dataset:{}, remove(){},
  };
  let taps = 0;
  const box = createTalkBox({doc:{createElement:()=>root},host:{appendChild(){}},onTap:()=>taps++});
  const click = path => nodes['.tk-box'].click({
    target:{closest:()=>null}, composedPath:()=>path, stopPropagation(){},
  });
  click([{},box.actionsEl,nodes['.tk-box']]);
  assert.equal(taps,0);
  click([nodes['.tk-next'],nodes['.tk-box']]);
  assert.equal(taps,1);
  box.destroy();
});

test('UI2 UI9b: room HP ring, including recovery updates, and two-line drill name',()=>{
  assert.match(ui,/class="hp-ring" id="st-hud-hp"><img/);
  assert.match(ui,/hpf\.style\.setProperty\('--hp'/);
  assert.match(ui,/hud\.style\.setProperty\('--hp', pct\)/);
  assert.match(ui,/id="st-hud-mp"/);
  assert.match(ui,/drills\[k\]\.name\.replace\(' \/ ', '\\n'\)/);
  assert.match(html,/data-room="lokan"\] #st-drill\{white-space:pre-line/);
});

test('UI4: the building draw receives the highlight only for the hovered sprite, then restores canvas state',()=>{
  const scene=read('src/scene.js');
  const fn=scene.slice(scene.indexOf('function drawMapBuilding(')).split('\n}\n')[0]+'\n}';
  const draws=[], ctx={filter:'none',save(){this.saved=this.filter;},restore(){this.filter=this.saved;}};
  const draw=new Function('drawBuilding','UI_SCALE_MAP',fn+';return drawMapBuilding;')(c=>draws.push(c.filter),1);
  draw(ctx,{},0,true,true); draw(ctx,{},0,true,false);
  assert.match(draws[0],/brightness.*drop-shadow/);assert.equal(draws[1],'none');
  assert.match(scene,/hover === FRONTIER.k/);assert.match(scene,/hover === st.def.k/);
});

test('UI9a: empty, in transit, finished and active slots at both stations',()=>{
  const g=createGame();
  for (const k of ['lokan','krata']) {
    const st={def:STATIONS.find(d=>d.k===k),slots:[],fire:0};
    g.stations.push(st);
    const ready=()=>k==='krata'?!g.stokeWhy(st):g.mgReady(st);
    assert.equal(ready(),false);
    if(k==='krata')assert.equal(g.beginStoke(st),null);
    const slot={soul:{id:8},pendingUntil:Date.now()+60000,progress:0,need:100};
    st.slots.push(slot);assert.equal(ready(),false);
    slot.pendingUntil=0;assert.equal(ready(),true);
    slot.progress=slot.need;assert.equal(ready(),false);
    st.slots.push({...slot,progress:5});assert.equal(ready(),true);
    st.repair=1;assert.equal(ready(),false);
  }
  assert.match(ui,/g\.activePunishmentSlots\(st\)\.length \? t\('room.noPunishment'\)/);
});

test('MP10: moved canopy and collider clear the original stair line, including pathfinding',()=>{
  syncSceneZone('th');
  const tree=TOWN_PROP_SITES.find(p=>p.id==='g1-o6-7');
  assert.ok(tree.x+tree.w/2<3050);
  assert.ok(townPropBlocks(tree.x,tree.y));
  assert.equal(townPropBlocks(3092,1001),false);
  for(let y=960;y<=1080;y++)assert.ok(canWalk(3092,y),String(y));
  assert.deepEqual(findPath(3092,1080,3092,960),[[3092,960]]);
  assert.match(read('src/town-scenery.js'),/at\(p\.y,/);
});

test('FB6-D1 release: every changed alias and stylesheet has the new version',()=>{
  for(const name of ['ui','game','scene','krata-control','i18n','talk-portraits','talk-box','town-zone1-g1','z1-yomathat'])
    assert.match(assertModuleRelease('src/'+name+'.js'),/fb6d1/);
  assert.match(assertStylesheetRelease('src/talk-box.css'),/fb6d1/);
});
