import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {escortCrewPosition} from '../src/escort.js';
import {advanceWorkerEscort,normalizeWorkers,drawWorker} from '../src/workers.js';
import {WORKER_RIGS} from '../src/worker-rig-assets.js';
import {STATIONS} from '../src/data.js';
import {wideStationRoom} from '../src/room-art-assets.js';
import {GATE_EFFECT_MS} from '../src/h4-location-ui.js';
import * as mastery from '../src/station-mastery.js';
import * as LAMP from '../src/lamp.js';
// ZA9: the live zone 1 rooms (default since 23 Dec), without the light sheet this mock has no canvas for.
globalThis.location??={search:'?light=0'};

const zones=['th','asia','west','cyberhell'];
const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const ui=read('src/ui.js');
globalThis.fetch=async()=>({ok:true,json:async()=>JSON.parse(read('img/manifest.json'))});
globalThis.Image=class {
  complete=true;naturalWidth=1500;naturalHeight=802;
  set src(url){this.path=url.split('?')[0];queueMicrotask(()=>this.onload?.());}
};
globalThis.devicePixelRatio=1;
globalThis.addEventListener=globalThis.removeEventListener=globalThis.cancelAnimationFrame=()=>{};
globalThis.requestAnimationFrame=()=>1;
const {makeRoom}=await import('../src/room.js');

async function fixture(k,zone='th'){
  const calls=[];
  const ctx=new Proxy({
    measureText:()=>({width:30}),
    createLinearGradient:()=>({addColorStop(){}}),
    createRadialGradient:()=>({addColorStop(){}}),
    drawImage:(im,...args)=>calls.push([im.path,...args]),
    fillRect(...args){if(this.fillStyle==='#ffe69d')calls.push(['scan',...args]);},
    set shadowColor(value){if(value==='#ffcf58')calls.push(['glow']);}
  },{get:(o,k)=>k in o?o[k]:()=>{}});
  const cv={getContext:()=>ctx,getBoundingClientRect:()=>({width:1500,height:802}),addEventListener(){},removeEventListener(){}};
  const def=STATIONS.find(s=>s.k===k),config=wideStationRoom(zone,k);
  const g={zone,food:100,coin:1000,held:[],items:[],crew:[],stations:[],
    sentences:[1,2].map(id=>({zone,stage:'prison',soul:{id,who:'A',sp:7},repentant:true})),
    workerState:normalizeWorkers({workers:[{id:'worker:1',homeZone:zone,x:def.x-120,y:def.y,stamina:100}]})};
  const room=makeRoom(cv,g,def,config,config.image,null);
  room.tick(0);await new Promise(r=>setImmediate(r));room.tick(0);
  calls.length=0;
  return {calls,ctx,room,g};
}

test('RV1a both controls scan the selected prison soul, follow the slot and expire',async t=>{
  let time=100;t.mock.method(performance,'now',()=>time);
  const {room,g,calls}=await fixture('tarang');
  const inspect=runInNewContext(ui.slice(ui.indexOf('function inspectPrison('),ui.indexOf('  let practiceRequested'))+';inspectPrison',
    {g:{inspectPrison:id=>id===2},R:room,sfx(){},mine:()=>false,refresh(){}});
  assert.match(ui,/=> inspectPrison\(\+b.dataset.prisonCheck\)/);
  assert.match(ui,/case 'inspectPrison': return inspectPrison\(id\)/);
  assert.equal(inspect(1),false);room.tick(0);assert.ok(!calls.some(c=>c[0]==='glow'));
  assert.equal(inspect(2),true);
  const scan=ms=>{time=100+ms;calls.length=0;room.tick(0);return calls.find(c=>c[0]==='scan');};
  const first=scan(100);assert.equal(calls.filter(c=>c[0]==='glow').length,1);
  assert.ok(scan(500)[2]>first[2]);
  g.sentences.shift();assert.ok(scan(600)[1]<first[1]);
  assert.equal(scan(GATE_EFFECT_MS.scan),undefined);
  assert.ok(!calls.some(c=>c[0]==='glow'));room.destroy();
});

for(const zone of zones){
  test('RV1b '+zone+' prison worker cycles all four down frames before the handoff',async t=>{
    let clock=0;t.mock.method(performance,'now',()=>clock);
    const {room,calls}=await fixture('tarang',zone);
    let done=0;assert.ok(room.prisonEscort(1,()=>done++));
    const frames=new Set(),rig=WORKER_RIGS[zone].walk;
    for(clock=0;clock<2400;clock+=80){
      calls.length=0;room.tick(0);
      const part=calls.find(c=>c[0]===rig.src);
      assert.ok(part);
      frames.add(rig.rows[4].findIndex(frame=>frame[0][0]===part[1]&&frame[0][1]===part[2]));
    }
    assert.deepEqual([...frames].sort(),[0,1,2,3]);assert.equal(done,0);
    room.tick(0);room.destroy();assert.equal(done,1);
  });
  test('RV1b '+zone+' map escort keeps distance through pickup and turns even with skipped frames',async()=>{
    const {room,g,calls,ctx}=await fixture('tarang',zone),w=g.workerState.workers[0];
    const walk={delay:500,duration:2500,escort:{workerId:w.id,pickup:[[0,0],[100,0]],leadAt:40,
      workerPath:[[60,0],[100,0],[100,100],[0,100],[0,0],[100,0]]}};
    const frames=new Set();
    for(const [ms,heading,face] of [[250,'side',1],[550,'down',1],[600,'down',1],[650,'down',1],[700,'down',1],[1250,'side',-1],[1750,'up',1],[2250,'side',1]]){
      walk.elapsed=ms;advanceWorkerEscort(g,walk);
      assert.equal(w.heading,heading);assert.equal(w.face,face);assert.ok(w.moving);
      assert.ok(Math.abs(w.walkDistance-ms/5)<1e-6);
      calls.length=0;drawWorker(ctx,w,0,50);
      if(heading==='down')frames.add(calls[0].slice(1,5).join());
    }
    assert.equal(frames.size,4);
    advanceWorkerEscort(g,walk);assert.ok(!w.moving);
    assert.equal(escortCrewPosition({...walk,elapsed:2500}).moving,false);
    room.destroy();
  });
  test('RV2a '+zone+' seated and breathing Yama is painted over the cushion, then stands',async()=>{
    const {room,calls}=await fixture('sawan',zone);
    let seated=false,stood=false;room.meditate(()=>seated=true);await Promise.resolve();
    for(let i=0;i<70&&!seated;i++)room.tick(100);
    assert.ok(seated);
    let restY,seatY;
    for(const pose of [0,6,11]){
      calls.length=0;room.breathPose(pose);room.tick(16);
      const hero=calls.findIndex(([src])=>src?.includes(zone==='th'?'meditate-sd':'pray-'+zone+'.webp'));
      assert.ok(hero>=0);
      if(zone==='th')assert.equal(calls[hero][1],pose*1500/12);
      else {
        const top=calls[hero],base=calls[hero+1];
        assert.equal(base[0],top[0]);
        assert.equal(top[1],0);assert.equal(top[3],1500);
        assert.equal(base[2],top[4]);
        assert.ok(Math.abs(top[6]+top[8]-base[6])<1e-6,'the robe stays joined');
        if(pose===0){restY=top[6];seatY=base[6]}
        else {assert.ok(top[6]<restY);assert.equal(base[6],seatY)}
      }
      if(zone==='th'){
        const pavilion=calls.findIndex(([src])=>src?.includes('sawan-pavilion'));
        assert.ok(pavilion>=0&&pavilion<hero);
      }
    }
    room.standFromMeditation(()=>stood=true);
    for(let i=0;i<35&&!stood;i++)room.tick(100);
    assert.ok(stood);room.destroy();
  });
}

test('RV2b saved drill rewards use the battle banner, icon, totals and return button, errors have no prize row',()=>{
  const g={zone:'th',hpMax:100,hp:100,mpMax:64,mp:64,inventory:{},save:()=>true};
  LAMP.ensureMagic(g).lamp.owned=true;
  const render=runInNewContext(ui.slice(ui.indexOf('function drillResultHtml('),ui.indexOf('function openStation(k,'))+';drillResultHtml',
    {...mastery,g,LAMP,tx:s=>s,traineeName:()=>'Yama',esc:s=>s,getLang:()=> 'th',itemImg:()=>'<img src="img/item-food.webp">'});
  for(const [k,amount,detail] of [['sawan','+3','67 MP'],['lan','+5','105'],['lokan','+5%','Lv 2'],['krajok','Lv 1','ตะเกียงวิเศษ'],['sawan','×1','ห่อเสบียง']]){
    const receipt=mastery.saveDrillWin(g,k),state=JSON.stringify(g),html=render(k,receipt,true);
    assert.ok(html.includes('reward-banner')&&html.includes('reward-actions'));
    assert.ok(html.includes('class="amt">'+amount+'<')&&html.includes(detail),html);
    for(const [,src] of html.matchAll(/<img src="([^"?]+)/g))assert.ok(existsSync(new URL('../'+src,import.meta.url)),src);
    assert.equal(JSON.stringify(g),state);
  }
  g.save=()=>false;
  const fail=render('sawan',mastery.saveDrillWin(g,'sawan'),true);
  assert.match(fail,/บันทึกไม่สำเร็จ/);assert.doesNotMatch(fail,/reward-row/);
  assert.doesNotMatch(render('sawan',{prize:'',message:''},false),/reward-row|5\/5/);
});

test('RV1b courier and keeper do not reset to idle on long frames and stop at the drop-off',()=>{
  for(const destination of ['station','prison','arrival','queue']){
    const walk={destination,delay:500,duration:2500,path:[[0,0],[0,200],[200,200]],
      escort:{k:destination==='arrival'?'nira':'dam',pickup:[[100,0],[0,0]]}};
    const at=elapsed=>escortCrewPosition({...walk,elapsed});
    assert.equal(at(250).direction,'left');
    assert.equal(at(500).distance,100);
    assert.equal(at(900).direction,'down');
    assert.equal(at(1600).direction,'right');
    assert.ok(at(1600).moving);
    assert.equal(at(2450).moving,false);
    assert.equal(at(2450).distance,at(2500).distance);
  }
});

test('RV2b station host pays once, ignores duplicate results and returns to the room',()=>{
  const definitions=ui.slice(ui.indexOf('function drillResultHtml('),ui.indexOf('function openStation(k,'))
    + ui.slice(ui.indexOf('function openStationDrill('),ui.indexOf('function openKrata(training)'));
  for(const k of ['sawan','lan','lokan','krajok']){
    const g={zone:'th',stations:[{}],inventory:{},mp:64,mpMax:64,hp:100,hpMax:100,save:()=>true};
    LAMP.ensureMagic(g).lamp.owned=true;
    const back={focus(){},remove(){}},head={prepend(){}},stage={append(b){this.start=b;},querySelector:key=>key==='.drill-start'?stage:back};   // FB11 KJ1: the start button stands inside the start page's frame
    const ov={classList:{add(){},remove(){}},style:{setProperty(){},removeProperty(){}},
      querySelector:key=>key==='.mg-stage'?stage:key==='.mg-head'?head:{}};
    let end,locked,seated;
    const context={...mastery,g,k,LAMP,tx:s=>s,txName:s=>s,esc:s=>s,getLang:()=> 'th',t:s=>s,sfx(){},mine:()=>true,
      prepareDrillCast:()=>null,strengthPicker:()=>()=>null,traineeName:()=>"Yama",
      drills:{[k]:{tip:'',name:k}},document:{baseURI:'https://example.test/',createElement:()=>({})},
      stationHere:()=>g.stations[0],dlg:{querySelector:()=>ov},R:{lock:v=>locked=v,meditate:f=>seated=f,standFromMeditation:f=>f()},
      URL,stBg:()=>'',mgOpen:false,panels(){},lightMirrorRoom(){},mirrorCharge:null,heroFace(){},artUrl(){},mountDrillLight:()=>null,
      playDrill:(stage,key,alive,callback)=>{end=callback;}};
    runInNewContext(definitions+';openStationDrill()',context);
    seated?.();stage.start.onclick();end({completed:true});end({completed:true});
    assert.match(stage.innerHTML,/reward-row/);assert.equal(g.inventory.food,undefined);
    assert.equal(k==='krajok'?LAMP.lampSlotCount(g):k==='lan'?mastery.strengthRank(g,null):mastery.drillRank(g,k),1);
    assert.ok(locked);back.onclick();assert.ok(!locked&&ov.hidden&&!context.mgOpen);
  }
});
