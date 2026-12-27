import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {createGame} from '../src/game.js';
import {beginMapTravel,advanceMapTravel,cancelMapTravel,finishMapTravel,TRAVEL_WALK_SPEED} from '../src/map-travel.js';
import {pathLength} from '../src/escort.js';
import {DUNGEON_ROUTES} from '../src/zone-travel.js';
import {dungeonPoint} from '../src/dungeon-view.js';
globalThis.Image??=class{};
function game(){const g=createGame();g.save=()=>true;g.onChange=()=>{};g.bossCleared.th=true;return g;}
function border(){const g=game(),r=DUNGEON_ROUTES.find(r=>r.from==='th');g.zoneTravel.active={route:r.id,checkpoint:r.checkpoints.length,cleared:r.checkpoints.map(c=>c.id),attempt:r.checkpoints.length,pending:null,position:{x:dungeonPoint(1,r.id)[0],y:dungeonPoint(1,r.id)[1]}};return g;}
test('border arrival skips caretaker speech and boarding, committing only once',()=>{
 const g=border();let moves=0;const move=g.moveZone.bind(g);g.moveZone=to=>{moves++;return move(to);};
 assert.equal(beginMapTravel(g,'asia',{mode:'dungeon'}),true);assert.equal(g.mapTravel.phase,'depart');assert.deepEqual(g.mapTravel.niraPath,[]);
 const phases=new Set();for(let i=0;i<100&&g.mapTravel;i++){phases.add(g.mapTravel.phase);advanceMapTravel(g,120);}
 assert.deepEqual([...phases],['depart']);assert.equal(g.zone,'asia');assert.equal(moves,1);assert.equal(finishMapTravel(g),false);
});
test('border handoff can cancel without discovering destination; incomplete exits cannot start it',()=>{
 const g=border();assert(beginMapTravel(g,'asia',{mode:'dungeon'}));assert(cancelMapTravel(g));assert.equal(g.zone,'th');assert.equal(!!g.zoneTravel.visited.asia,false);assert(g.zoneTravel.active);
 g.zoneTravel.active.checkpoint=0;assert.equal(beginMapTravel(g,'asia',{mode:'dungeon'}),false);
});
test('boat approach gives Nira ordinary walk speed instead of a rush to the dock',()=>{
 const g=game();g.zoneTravel.visited.asia=g.zoneTravel.ports.asia=true;Object.assign(g.player,g.harbourPoint());
 assert(beginMapTravel(g,'asia'));assert.equal(g.mapTravel.phase,'approach');const a=g.mapTravel;
 assert.equal(TRAVEL_WALK_SPEED,.11);assert(pathLength(a.niraPath)/a.approachMs<=TRAVEL_WALK_SPEED);assert.equal('kanPath' in a,false);
});
const ui=readFileSync('src/ui.js','utf8');const source=ui.slice(ui.indexOf('const kanScene = '),ui.indexOf('\nfunction openOutfit()',ui.indexOf('const kanScene = ')));
function uiFixture(){
 class Node{constructor(tag){this.tag=tag;this.children=[];this._style={};}set style(v){this._style={cssText:v};}get style(){return this._style;}append(...nodes){for(const n of nodes){n.parent=this;this.children.push(n);}}remove(){if(this.parent)this.parent.children=this.parent.children.filter(c=>c!==this);}setAttribute(){}focus(){}showModal(){this.open=true;}querySelector(k){return (this.controls||={})[k]||=((new Node('button')));}addEventListener(k,fn){(this.listeners||={})[k]=fn;}close(){this.open=false;this.closed=(this.closed||0)+1;}}
 const dlg=new Node('dialog');dlg.open=true;const body=new Node('body');const g={zone:'th',paused:true,crewOf:()=>({k:'kan'}),outfit:'th',log(){},onChange(){}};let reopened=0,moves=0,stayed=0,routes=0;g.beginBorderDungeon=()=>{routes++;return true;};const frames=[];
 const ctx={txName:value=>value,g,dlg,dlgGen:1,document:{body,createElement:tag=>new Node(tag),addEventListener(){},removeEventListener(){}},preloadZone:async()=>{},matchMedia:()=>({matches:false}),beginMapTravel:(game,to,opts)=>{g.mapTravel={phase:opts.mode==='boat'?'handoff':'depart',committed:false,loaded:!opts.load};return true;},cancelMapTravel:()=>{g.mapTravel=null;return true;},finishMapTravel:()=>{g.zone='asia';g.mapTravel=null;moves++;return true;},advanceMapTravel(){},performance:{now:()=>0},requestAnimationFrame:fn=>{frames.push(fn);return frames.length;},cancelAnimationFrame(){},CREW:[{k:'kan'}],crewName:()=>'กานต์',talkPortrait:key=>({kind:'half',url:key}),talkProfile:()=>null,t:key=>key,dungeonAtExit:()=>false,refresh(){},openDungeon:()=>{reopened++;dlg.open=true;},openFrontierWalk:()=>{stayed++;},dungeonStatus:()=>null,setMapZoom(){},setFullMap(){},prewarmZone(){},skipMapTravel:async()=>true,MAP_ZOOM_LEVELS:[0,1]};
 // FB7 GU3/GU5: the gate court stays behind the talk and receives Yama out of the road
 const court={shown:[],mouth:[],entered:0,waits:[]};
 Object.assign(ctx,{showBattlePlace:o=>court.shown.push({...o,zone:g.zone}),standAtRoadMouth:zone=>court.mouth.push(zone),enterGateCourt:()=>court.entered++,frontierSceneLoad:()=>null,themeBackground:()=>'',coverScene:async()=>{},rewardOpen:false,storyPlaying:false,setTimeout:fn=>{court.waits.push(fn);}});
 g.breachMarch=g.breachPending=()=>null;g.storyQueue=[];g.notices=[];g.returnGuardAtGate=()=>false;
 vm.createContext(ctx);vm.runInContext(source,ctx);return {ctx,dlg,body,g,frames,court,get reopened(){return reopened;},get moves(){return moves;},get routes(){return routes;},get stayed(){return stayed;}};
}
// FB6-T1 (EV31/EV32/EV33, owner 23 Dec): a crossing on foot shows the game's loading page - never a panel over an empty screen - and happens once, even when the dungeon dialog is already closed.
function loadingPage(f){const calls=[];f.ctx.preloadZone=async(to,outfit,boot,show)=>{calls.push({to,show,open:f.dlg.open,zone:f.g.zone});show?.commit?.();calls.push({after:f.g.zone});};return calls;}
for(const open of [true,false])test(`gate crossing changes zone under the loading page (dungeon dialog ${open?'open':'already closed, as after the farewell scene'})`,async()=>{
 const f=uiFixture(),calls=loadingPage(f);f.dlg.open=open;
 assert.equal(await f.ctx.startMapJourney('asia','dungeon'),true);
 assert.equal(f.g.zone,'asia');assert.equal(f.moves,1);assert.equal(calls.length,2,'one loading page for the whole crossing');
 assert.equal(calls[0].zone,'th','zone changes only after the page is up');assert.ok(calls[0].show.minMs>=900);
 assert.equal(f.body.children.length,0);assert.equal(f.dlg.children.length,0,'no travel panel');assert.equal(f.dlg.open,false);assert.equal(f.reopened,0);
 assert.equal(f.g.assetsLoading,false);assert.equal(f.g.travelLoading,false);
});
test('FB7 GU5: out of the road Yama lands in the gate court; the arrival window plays first and the court opens when it closes',async()=>{
 const f=uiFixture();loadingPage(f);f.dlg.open=false;
 assert.equal(await f.ctx.startMapJourney('asia','dungeon'),true);
 assert.deepEqual(f.court.mouth,['asia']);assert.deepEqual(f.court.shown,[{gate:true,zone:'asia'}]);assert.equal(f.court.entered,0);
 f.dlg.open=true;f.court.waits.shift()();assert.equal(f.court.entered,0,'waits while the arrival window is up');
 f.dlg.open=false;f.court.waits.shift()();assert.equal(f.court.entered,1);assert.equal(f.court.waits.length,0);
});
test('a crossing the game refuses reopens the trail and reports it',async()=>{
 const f=uiFixture();loadingPage(f);f.ctx.finishMapTravel=()=>false;
 assert.equal(await f.ctx.startMapJourney('asia','dungeon'),false);assert.equal(f.g.zone,'th');assert.equal(f.reopened,1);assert.equal(f.g.assetsLoading,false);
});

// FB6-T1 (EV0): the hand-over at the gate is the big talk scene; the two choices are unchanged.
function talkGate(){
 const f=uiFixture(),seen={};let closed;
 f.ctx.openTalkScene=scene=>{seen.scene=scene;return view=>{seen.view=view;};};
 f.ctx.onDlgClose=fn=>{closed=fn;};f.dlg.close=()=>{f.dlg.open=false;const fn=closed;closed=null;fn?.();};
 f.ctx.startBorderExpedition('asia');return {f,seen};
}
test('the caretaker hand-over starts the route only on confirmation, once',()=>{
 const {f,seen}=talkGate();assert.equal(seen.scene.who,'กานต์');assert.equal(seen.scene.npc.url,'kan');assert.equal(seen.view.text,'travel.handoff');
 assert.deepEqual([...seen.view.choices].map(c=>c.label),['travel.setOut','travel.notYet']);assert.equal(f.routes,0);
 seen.view.choices[0].act();seen.view.choices[0].act();assert.equal(f.routes,1);assert.equal(f.reopened,1);assert.equal(f.body.children.length,0);
});
test('"not now" (or Escape, which closes the same window) leaves no route and returns to the frontier',()=>{
 const {f,seen}=talkGate();seen.view.choices[1].act();assert.equal(f.routes,0);assert.equal(f.stayed,1);
});
