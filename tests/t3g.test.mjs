import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import vm from 'node:vm';
import {battleBackground} from '../src/battle-background.js';
import {COL_EVENTS} from '../src/z4b-colosseum.js';
import {comboEdge, planDash} from '../src/battle-dash.js';
import {resetAfterGpuLoss} from '../src/gpu-budget.js';
import {mountCombatSprites, warmAnimatedSprite, loadPoseCatalog} from '../src/combat-sprites.js';
import {assertModuleRelease} from './helpers/release-imports.mjs';

const read = path => readFileSync(new URL('../'+path,import.meta.url),'utf8');
const ui = read('src/ui.js');

test('T3G-B Sysop restores the missing rear leg without moving the thrust or neighbouring cells',async t=>{
  const catalog = JSON.parse(read('img/combat-animation-v1/manifest.json'));
  // Attack strips are assembled before playback. Record the source crops
  // in atlas coordinates separately from the single blit of a finished cel.
  const calls = [], strips = [];
  let xOffset=0, yOffset=0;
  const ctx = {clearRect(){},save(){},restore(){xOffset=yOffset=0;},
    translate(x,y){xOffset=x;yOffset=y;},beginPath(){},lineTo(){},closePath(){},clip(){},
    drawImage(im, ...args){
      if(args.length!==8)return;
      if(xOffset || yOffset){
        args[4]+=xOffset; args[5]+=yOffset;
        strips.push(args);
      } else calls.push(args);
    },
    getImageData:()=>({data:new Uint8Array([0,0,0,255])})};
  const globals = {
    fetch:async()=>({ok:true,json:async()=>catalog}),
    Image:class {set src(value){this.onload();}},
    document:{createElement:()=>({style:{},getContext:()=>ctx})},
    requestAnimationFrame:()=>0,
    getComputedStyle:()=>({transform:'none',objectPosition:'50% 50%'})
  };
  for (const [key,value] of Object.entries(globals)) {
    const old = globalThis[key];
    t.after(()=>{if(old===undefined) delete globalThis[key]; else globalThis[key]=old;});
    globalThis[key]=value;
  }
  const now = Date.now();
  t.mock.method(Date,'now',()=>now);
  for (const [key,elapsed,patch] of [
    ['crew:cyberhell:taan',250,false],['crew:cyberhell:taan',300,true],
    ['crew:cyberhell:taan',450,false],['crew:west:taan',300,false]
  ]) {
    assert.ok(await warmAnimatedSprite(key,'attack'));
    const rect = ()=>({left:0,top:0,width:100,height:100});
    const image = {src:key,style:{},complete:true,naturalWidth:1,naturalHeight:1,getBoundingClientRect:rect};
    const root = {dataset:{},getBoundingClientRect:rect,querySelector:()=>image,querySelectorAll:()=>[],
      appendChild(c){this.canvas=c;}};
    calls.length=0;
    await mountCombatSprites({isConnected:true,dataset:{}},[{root,key,mode:'attack',startedAt:now-elapsed}]);
    const {canvas}=root, rec=loadPoseCatalog()[key+':attack'];
    assert.equal(calls.length,1,'preassembled cel is drawn once per pose');
    const [sx,sy,w,h,x,y,dw,dh]=calls[0];
    assert.ok(Math.abs(parseFloat(canvas.style.left)+(x+rec.anchor[0])*100/rec.bodyHeight-50)<1e-6);
    assert.equal(w,640);
    assert.equal(h,512);
    assert.ok(x>=0 && y>=0 && x+dw<=canvas.width && y+dh<=canvas.height);
    const frame=elapsed===250?1:elapsed===300?3:4;
    assert.equal(sy/h*rec.cols+sx/w,frame);
    if (!patch) continue;
    const thrust=strips.find(([u,v,,,dx,dy])=>u===3*384 && v===0 && dx===128 && dy===512);
    assert.ok(thrust,'thrust stays centred in the wide cel');
    const boot=strips.find(([u,v,,,dx,dy,,height])=>Math.floor(u/384)===2 && v>300 &&
      dx>=0 && dx<thrust[4] && dy>=sy && dy+height>=sy+rec.anchor[1]);
    assert.ok(boot,'complete boot from frame 2 extends behind frame 3');
    assert.ok(boot[5]+boot[7]<=sy+h);
  }
});

test('T3G-C contact uses the visible frame, excludes glow below threshold and never crosses a recoiling target',()=>{
  const source = ui.slice(ui.indexOf('  const alignCombo ='),ui.indexOf('  const runDash = async'));
  const dash = {posed:true,hit:true,position:{x:0,y:0},stop:{delta:{x:0,y:0}}};
  const env = {dash, comboEdge, phaseAt:1000, Date:{now:()=>1016}, applyDashPosition(){}, camera:{rectOf:c=>c.rect()}};
  const align = vm.runInNewContext(source+'\nalignCombo',env);
  function sprite(rect, x, y) {
    const data=new Uint8Array(100*100*4);
    data[3]=data[data.length-1]=40;
    data[(100*y+x)*4+3]=255;
    const canvas={width:100,height:100,rect,getContext:()=>({getImageData:()=>({data})})};
    return {dataset:{poseFrame:'3'},querySelector:()=>canvas};
  }
  for (const size of [32,80,240]) for (const start of [100,900]) {
    dash.position=dash.stop.delta={x:0,y:0};
    const runner=sprite(()=>({width:80,height:80,left:start+dash.position.x,top:200+dash.position.y}),89,60);
    const foe=sprite(()=>({width:size,height:size,left:500,top:100}),20,40);
    const tick=align(runner,foe);
    env.Date.now=()=>1016;
    tick();
    const gap=()=>500+size*.20-(start+dash.position.x+72);
    assert.ok(gap()>=0 && gap()<=10);
    assert.ok(Math.abs(200+dash.position.y+.605*80-(100+.405*size))<.01);
    env.Date.now=()=>1200;
    const before=dash.position.x;
    foe.querySelector().rect=()=>({width:size,height:size,left:600,top:100});
    tick();assert.equal(dash.position.x,before,'no chasing recoil');
    foe.querySelector().rect=()=>({width:size,height:size,left:450,top:100});
    tick();assert.ok(start+dash.position.x+72 < 450+size*.2);
  }
  const body={l:0,r:60,t:0,b:80},boss={l:500,r:640,t:0,b:180};
  const ally={zone:'cyberhell',kind:'taan',combo:true,targetSrc:'img/CyberHell/zone-boss-cyberhell.webp'};
  assert.deepEqual(planDash(body,boss,8,ally),planDash(body,boss,8,{...ally,falls:true}));
  assert.match(ui,/combo:visualSkill === 'teamJudgment'/);
  assert.match(ui,/swordContactMs\(SWORD_FRAME_MS\) \/ contactMs.judgment/);
});

test('T3G-C remeasures a restored canvas even when the frame number has not changed',()=>{
  const data=new Uint8Array([0,0,0,255,0,0,0,0]);
  let reads=0;
  const sprite={width:2,height:1,getContext:()=>({getImageData(){reads++;return {data};}})};
  const edge=()=>comboEdge(sprite,'3',{left:0,top:0,width:20,height:10}).x;
  assert.equal(edge(),10);
  assert.equal(edge(),10);
  assert.equal(reads,1);
  resetAfterGpuLoss();
  data[7]=255;
  assert.equal(edge(),20);
  assert.equal(reads,2);
});

test('T3G-D all ten bouts use the Colosseum floor in story and replay, with ordinary Western battles unchanged',()=>{
  const arena='img/z4-events/cut-col-gate.webp';
  assert.ok(existsSync(new URL('../'+arena,import.meta.url)));
  assert.equal(COL_EVENTS.length,10);
  for (const {k:eventKey} of COL_EVENTS) for (const replayColosseum of [false,true]) {
    assert.equal(battleBackground('west',{kind:'zoneEvent',eventKey,replayColosseum}),arena);
  }
  assert.match(ui,/bg === COLOSSEUM_BACKGROUND .*background-position:right/);
  assert.equal(battleBackground('west',{kind:'zoneBoss'}),'img/theme-v4/arena-west.webp');
});

test('T3G all changed modules, aliases and entry use the t3g release',()=>{
  for(const m of ['battle-background','battle-dash','room','combat-sprites','nira-combat','yama-sword','ui'])
    assert.match(assertModuleRelease('src/'+m+'.js',undefined,null,{entry:m==='ui'}),/-t3g(?:-|$)/);
});
