import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {tx,txf} from '../src/story-en.js';
import {createGame} from '../src/game.js';
import {BUILD_TIME, STATIONS, POWERS, BATTLE} from '../src/data.js';
import {stepWorkers, advanceWorkers} from '../src/workers.js';
import {nearestWalk, resetWalk, setNpcDiscs, setBlocks} from '../src/walk.js?v=k1d';
import {MAGIC_MIRROR_URL} from '../src/asset-preload.js';
import {t, setLang} from '../src/i18n.js';
import {PROFILE_SECTIONS} from '../src/menu-ui.js';
import {assertModuleRelease} from './helpers/release-imports.mjs';

globalThis.Image ??= class {};
globalThis.document ??= {documentElement:{}};
const read = file => readFileSync(new URL('../' + file,import.meta.url),'utf8');
const ui = read('src/ui.js'), html = read('index.html');
function game() {
  resetWalk(); setBlocks([],[]); setNpcDiscs([]);
  const g=createGame();
  g.level=5; g.coin=10000; g.food=100; g.paused=false; g.save=()=>true;
  g.zoneEvents.th={frontierBreach:'cleared',devaTest:'cleared'};
  assert.ok(g.hire('dam'));
  return g;
}
const def=STATIONS.find(d=>d.k==='lan');
const place=(c,x,y)=>Object.assign(c,{x,y,path:null,wait:60000});
test('MP3 idle worker finishes in BUILD_TIME with Taan stationary and no inspector',()=>{
  const g=game(), taan=g.crewOf('taan'), w=g.hireWorker(), second=g.hireWorker();
  place(taan,...nearestWalk(taan.hx,taan.hy));
  const start=[taan.x,taan.y];
  assert.ok(g.build(def.k));
  const st=g.stations.at(-1);
  stepWorkers(g);
  assert.equal(w.job.station,def.k);
  assert.notEqual(second.job?.station,def.k);
  assert.ok(g.crew.every(c=>!c.buildK));
  place(w,...nearestWalk(def.x-34,def.y+36));
  for(let i=0;i<BUILD_TIME/100-1;i++)g.stepWorld(100);
  assert.equal(st.workerWork.remaining,100);
  g.stepWorld(100);
  assert.equal(st.build,0);assert.equal(st.buildWait,false);assert.equal(w.job,null);
  assert.equal(g.workerState.ledger.buildMs,BUILD_TIME);
  assert.deepEqual([taan.x,taan.y],start);assert.ok(g.crew.every(c=>!c.buildK));
  console.log('MP3 worker',w.id,'elapsed',g.workerState.ledger.buildMs,'Taan',start,[taan.x,taan.y],'build',st.build);
});

for(const near of ['dam','taan'])test('MP3 busy worker leaves the nearest free crew member in charge: '+near,()=>{
  const g=game(), w=g.hireWorker();
  g.setWorkerMode(w.id,'rest');
  const c=g.crewOf(near), far=g.crewOf(near==='dam'?'taan':'dam');
  place(c,...nearestWalk(def.x,def.y));place(far,far.hx,far.hy);
  assert.ok(g.build(def.k));const st=g.stations.at(-1);
  assert.equal(c.buildK,def.k);assert.ok(!far.buildK);assert.ok(!w.job);
  const before=Date.now();g.stepWorld(16);
  assert.equal(st.buildWait,false);assert.ok(st.build>=before+BUILD_TIME);
  st.build=Date.now()-1;g.stepWorld(16);
  assert.equal(st.build,0);assert.equal(c.buildK,null);
  console.log('MP3 nearest',near,'site',def.k,'after deadline',st.build,c.buildK);
});

test('MP3 paid queue survives reload, assigns once, and releases a removed building',()=>{
  let g=game();
  const w=g.hireWorker();g.setWorkerMode(w.id,'rest');
  for(const c of g.builders(true))c.at='krata';
  const coin=g.coin;
  assert.ok(g.build(def.k));assert.equal(g.build(def.k),false);
  const saved=g.snapshot();g=game();assert.ok(g.restore(saved));
  const st=g.stations.find(s=>s.def.k===def.k);
  assert.ok(st.buildWait);assert.ok(!st.workerWork);assert.ok(!g.crew.some(c=>c.buildK));
  const c=g.crewOf('dam');c.at=null;g.stepWorld(16);
  assert.equal(c.buildK,def.k);assert.equal(g.coin,coin-def.cost);
  g.stations.splice(g.stations.indexOf(st),1);g.stepWorld(16);
  assert.equal(c.buildK,null);assert.ok(!c.workTarget);
  console.log('MP3 queued',def.k,'then Dam, removed mid-walk, buildK',c.buildK);
});

test('MP3 interrupted worker hands over remaining time and a cancelled job frees the worker',()=>{
  const g=game(),w=g.hireWorker();
  assert.ok(g.build(def.k));const st=g.stations.at(-1);
  stepWorkers(g);place(w,...nearestWalk(def.x-34,def.y+36));advanceWorkers(g,100);
  g.setWorkerMode(w.id,'rest');
  place(g.crewOf('taan'),...nearestWalk(def.x,def.y));
  const before=Date.now();g.stepWorld(16);
  assert.ok(st.build>=before+BUILD_TIME-100 && st.build<=Date.now()+BUILD_TIME-100);
  assert.equal(st.workerWork,null);
  st.build=0;g.stepWorld(16);assert.equal(g.crewOf('taan').buildK,null);
  g.setWorkerMode(w.id,'auto');assert.ok(g.build('tea'));assert.equal(w.job.station,'tea');
  g.stations.pop();g.stepWorld(16);assert.equal(w.job,null);
});

test('MP1 courtyard has no independent controls, count, or polling; town controls stay inside the minimap',()=>{
  assert.doesNotMatch(read('src/frontier.js'),/data-frontier-zoom|bindMapZoom/);
  assert.doesNotMatch(ui,/frw-count|frw-status|FW\.enemyCount\(/);
  assert.match(html,/#dlg\[open\]:is\(\.frontier-map-dialog,\.town-interior,\.dungeon-dialog\).*#town-map-panel.*display:none/);
  assert.match(html.slice(html.indexOf('<details id="town-map-panel"')).split('</details>')[0],/town-minimap[\s\S]*town-zoom-less[\s\S]*town-overview[\s\S]*town-zoom-more/);
});

test('MP2 both allowed and blocked frames use the measured base and leave hit untouched',()=>{
  const scene=read('src/scene.js');
  const source=scene.slice(scene.indexOf('function promptInfo('),scene.indexOf('export function hitBuildPrompt'));
  const c={save(){},restore(){},setLineDash(){},stroke(){},fill(){},measureText:()=>({width:44})};
  for(const box of [[14,25,167,57],[100,60,313,107]])for(const locked of [false,true]){
    const frames=[];
    const context={tx,txf,footOf:()=>box,rr:(_,x,y,w,h)=>frames.push([x,y,w,h,c.strokeStyle]),topOf:()=>80,label(){},
      BUILD_PROMPT_L1:14,BUILD_PROMPT_L2:12,BUILD_PROMPT_H:34,UI_SCALE_MAP:1,SCENE:{w:1000}};
    vm.runInNewContext(source,context);
    const d={...def,get hit(){throw Error('drawing may not use the interaction area');}};
    context.buildPrompt(c,d,1,{coin:9999,buildLocked:()=>locked});
    assert.deepEqual(frames[0].slice(0,4),[box[0],box[1],box[2]-box[0],box[3]-box[1]]);
    assert.ok(frames[0][4].startsWith(locked?'rgba(255,105':'rgba(255,205'));
  }
});

test('MN2 power rows render localized titles and numbers, without a bag shortcut on any tab',()=>{
  const g=game(); Object.assign(g.abilities,{flameCharge:true,windFan:true,rage:true,valkyrieSpear:true,ice:true,hypno:true});
  const panels=PROFILE_SECTIONS.map(profileSection=>({dataset:{profileSection}}));
  const heroProfile={querySelectorAll:selector=>selector==='[data-profile-section]'?panels:[]};
  const src=ui.slice(ui.indexOf('let profileSection ='),ui.indexOf('function drawHeroProfile()'))
    +ui.slice(ui.indexOf('  const lvBonus',ui.indexOf('function drawHeroProfile()')),ui.indexOf('  const carried =',ui.indexOf('function drawHeroProfile()')));
  for(const lang of ['en','th']){
    setLang(lang);
    const ctx={g,POWERS,BATTLE,t,MAGIC_MIRROR_URL,PROFILE_SECTIONS,heroProfile,row:(...args)=>JSON.stringify(args)+'\n'};
    const rows=vm.runInNewContext(src+'\npowers',ctx).trim().split('\n').map(line=>JSON.parse(line));
    assert.equal(rows.length,10);
    assert.deepEqual(rows.slice(0,3).map(r=>r[1]),lang==='th'?['พลังโจมตี','ลูกไฟ','จรวดเพลิง']:['Attack','Fireball','Flame Rocket']);
    for(const [,title,line] of rows){assert.doesNotMatch(title,/^\d|^power\./);assert.match(line,/^\d/);}
    assert.equal(rows[1][0],'img/fx-fireball-t2.webp');
    assert.equal(rows.find(r=>r[0]===MAGIC_MIRROR_URL)[1],lang==='th'?'กระจกวิเศษ':'Magic mirror');
    for(const key of PROFILE_SECTIONS){
      ctx.selectProfileSection(key);
      assert.deepEqual(panels.filter(p=>!p.hidden).map(p=>p.dataset.profileSection),[key]);
    }
  }
  assert.equal(MAGIC_MIRROR_URL,'img/krajok-magic-mirror.webp?v=fb5c2');
  for(const file of ['room','minigames/training/mirror','ui'])assert.match(read('src/'+file+'.js'),/MAGIC_MIRROR_URL/);
  for(const file of ['room','minigames/training/mirror','ui','game','scene','foreman','frontier','workers','asset-preload','i18n'])
    assert.match(assertModuleRelease('src/'+file+'.js',html),/-fb5c2\b/);
});
