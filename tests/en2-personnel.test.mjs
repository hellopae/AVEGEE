import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame} from '../src/game.js';
import {CREW,GUARD,crewName,guardName} from '../src/data.js';
import {setLang} from '../src/i18n.js';
import {tx,txName} from '../src/story-en.js';
import {teamHudHtml,teamManageHtml,hireWorkerCardsHtml,displayName} from '../src/team-hud.js';
import {workersPanelHtml,canteenPanelHtml} from '../src/worker-ui.js';
import {powerSheetHtml,POWER_KEYS} from '../src/crew-power-ui.js';
globalThis.Image??=class{};
globalThis.document??={documentElement:{}};
const clean=s=>assert.doesNotMatch(s,/[ก-๛]|undefined|\{\w+\}/);
function office(zone){
 const g=createGame();g.onChange=()=>{};g.save=()=>true;g.coin=3000;
 g.zone=zone;g.zoneEvents.th={frontierBreach:'cleared'};
 for(const c of g.crew){c.homeZone=zone;c.name=crewName(CREW.find(d=>d.k===c.k),zone);}
 assert.ok(g.hireWorker('serve'));assert.ok(g.hireWorker('cook'));g.coin=0;
 return g;
}
for(const zone of ['th','asia','west','cyberhell']){
 test(zone+' recruitment, meals and powers use English without renaming saved actors',async()=>{
  await setLang('th');
  const g=office(zone),names=g.workers().map(w=>w.name);
  assert.match(canteenPanelHtml(g),/พ่อครัว/);
  await setLang('en');
  const art=()=>'test.webp';
  for(const panel of [teamHudHtml(g,art),teamManageHtml(g,art),hireWorkerCardsHtml(g),workersPanelHtml(g),canteenPanelHtml(g)])clean(panel);
  assert.ok(canteenPanelHtml(g).includes(displayName(names[0])));
  assert.ok(workersPanelHtml(g).includes('Not enough karma coins'));
  for(const k of POWER_KEYS){
   const panel=powerSheetHtml(g,k);clean(panel);
   const who=k==='guard'?guardName(zone,'en'):txName(crewName(CREW.find(c=>c.k===k),zone));
   assert.ok(panel.includes(who),who);
   if(k==='boon')assert.ok(panel.includes(who+' · Reduces karma'));
  }
  for(const c of [...CREW,GUARD]){clean(tx(c.line));clean(tx(c.duty||c.desc));}
  await setLang('th');assert.deepEqual(g.workers().map(w=>w.name),names);
  assert.ok(canteenPanelHtml(g).includes(names[0]));
 });
}
