import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {roomFloors} from '../src/route-blockout/rooms-baked.js';
import {roomBlockout} from '../src/route-blockout/room-floor.js';
import {roomFlames,flameSheet} from '../src/route-blockout/room-flames.js';
import {drawShackles,shackleSheet} from '../src/route-blockout/room-shackles.js';
import {makeRoom} from '../src/room.js';
import {wideStationRoom} from '../src/room-art-assets.js';
import {createGame} from '../src/game.js';
import {STATIONS} from '../src/data.js';
import {assertModuleRelease,readReleaseFile} from './helpers/release-imports.mjs';

const noop=()=>{};
const mock=methods=>new Proxy(methods,{get:(o,k)=>o[k]??noop});
const survey=readReleaseFile('docs/room-flames-z1.md');
const rows=survey.split('\n').filter(line=>/^\| \w+ \| \d/.test(line))
  .map(line=>line.split(' | ').map(cell=>cell.replaceAll('|','').trim()));

test('RR3 every surveyed fire gets one patch and an animated centre at its RR1 depth',()=>{
  const allSlots=new Set();
  for(const [key,{image,width,height}] of Object.entries(roomFloors)){
    const plan=roomBlockout('th',key,image,'?blockout=1');
    const fx=roomFlames(plan),list=rows.filter(r=>r[0]===key);
    const box={ox:0,oy:0,w:width,h:height};
    const patches=[],frames=[],acts=[];
    let foot;
    fx?.backdrop(mock({drawImage:(_,x,y)=>patches.push(x/96+y/96*10)}),box,flameSheet);
    fx?.queue(acts,mock({drawImage:(_,x,y,w,h,l,t,dw,dh)=>{
      if(y===576||y===696)frames.push([Math.round(l+dw/2),Math.round(t+dh*77/120),y,foot]);
    }}),box,flameSheet,0);
    for(const act of acts){foot=act.y;act.fn();}
    assert.equal(frames.length,list.length+(key==='krata'?10:0),key);
    assert.equal(patches.length,list.length,key);
    for(const [i,[,slot,x,y,,,depth,shape]] of list.entries()){
      assert.equal(patches[i],+slot);
      const frame=frames.find(([cx,cy])=>cx===+x&&cy===+y);
      assert.deepEqual(frame,[+x,+y,shape==='torch'?576:696,+depth/height],key+' #'+slot);
      allSlots.add(+slot);
    }
  }
  assert.equal(allSlots.size,rows.length);
  assert.equal(rows.length,Number(survey.match(/Total (\d+)/)[1]));
});

test('RR3 actual makeRoom places Yama between rear and front fires and freezes reduced motion',t=>{
  let time=1000,reduced=false;
  t.mock.method(performance,'now',()=>time);
  const env={
    location:{search:'?blockout=1&light=0'},devicePixelRatio:2,
    Image:class{set src(url){
      this.url=url;
      if(url.includes('rooms-wide/')){
        this.naturalWidth=1000;this.naturalHeight=535;this.onload?.();
      }
    }},
    matchMedia:()=>({get matches(){return reduced;}}),
    addEventListener:noop,removeEventListener:noop,cancelAnimationFrame:noop,
  };
  for(const [key,value] of Object.entries(env)){
    const old=Object.getOwnPropertyDescriptor(globalThis,key);
    Object.defineProperty(globalThis,key,{value,configurable:true});
    t.after(()=>old?Object.defineProperty(globalThis,key,old):delete globalThis[key]);
  }
  const calls=[];
  const ctx=mock({
    drawImage:(im,x,y,w,h,left,top,dw,dh)=>{
      if(im.url===flameSheet && (y===576||y===696))
        calls.push({x:Math.round((left+dw/2)/2),frame:x,top,dh});
      if(im.url?.includes('th-dab-braziers-'))calls.push('bowl');
    },
    fillText:s=>{if(s==='👑')calls.push('hero');},
    createRadialGradient:()=>({addColorStop:noop}),
  });
  const cv={getContext:()=>ctx,getBoundingClientRect:()=>({width:1000,height:535}),
    addEventListener:noop,removeEventListener:noop};
  const g=createGame(),scene=wideStationRoom('th','dab'),def=STATIONS.find(d=>d.k==='dab');
  for(const [y,behind] of [[242,true],[281,false]]){
    const r=makeRoom(cv,g,def,{...scene,me:[442/1000,y/535]},scene.image,null);
    const tick=()=>{calls.length=0;time+=115;r.tick(0);return calls.filter(d=>d.frame!=null);};
    tick();tick();
    const first=tick();
    assert.equal(first.length,rows.filter(r=>r[0]==='dab').length);
    const bowl=calls.indexOf('bowl'),fire=calls.findIndex(c=>c.x===442),hero=calls.indexOf('hero');
    assert.ok(bowl>=0&&bowl<fire&&hero>=0);
    assert.equal(hero<fire,behind);
    assert.ok(calls.findIndex(c=>c.x===364)>hero);
    assert.notDeepEqual(first,tick());
    reduced=true;
    assert.deepEqual(tick(),tick());
    reduced=false;
    r.destroy();
  }
  env.location.search='?blockout=0';
  const legacy=makeRoom(cv,g,def,scene,scene.image,null);
  calls.length=0;legacy.tick(0);legacy.destroy();
  assert.ok(!calls.some(d=>d.frame!=null));
});

test('RR3 iron strands swing between a moving belt and fixed anchors',()=>{
  const pose=(back,time)=>{
    const calls=[];
    drawShackles(mock({drawImage:(...args)=>calls.push(args)}),shackleSheet,100,100,45,time,back);
    return calls;
  };
  for(const back of [true,false]){
    const a=pose(back,0),b=pose(back,600);
    assert.deepEqual(a,pose(back,0));
    assert.equal(a.length,1);
    assert.deepEqual(a[0].slice(5),b[0].slice(5));
    assert.notDeepEqual(a[0].slice(1,3),b[0].slice(1,3));
    assert.equal(a[0][2]<240,back);
    assert.deepEqual(a,pose(back,1040*Math.PI));
  }
});

test('RR3 WebP sheets and import map ship together',()=>{
  const html=readReleaseFile('index.html');
  for(const path of [flameSheet,shackleSheet])
    assert.equal(readFileSync(new URL('../'+path,import.meta.url)).toString('ascii',8,12),'WEBP');
  for(const file of ['room-flames','room-shackles'])
    assert.match(assertModuleRelease('src/route-blockout/'+file+'.js',html,'src/room.js'),/rr3/);
  assert.match(assertModuleRelease('src/room.js',html,'src/ui.js'),/rr3/);
});

test('RR3 ice hall patches the correct front rail, keeps the opaque gate and reuses cuts',t=>{
  const key='lokan';
  const p=roomBlockout('th',key,roomFloors[key].image,'?blockout=1');
  const fx=roomFlames(p),stamps=[];
  const previous=Object.getOwnPropertyDescriptor(globalThis,'document');
  const ctx=mock({
    drawImage(sheet,x,y){
      if(sheet===flameSheet)stamps.push([this.globalCompositeOperation,x/96+y/96*10]);
    },
    getImageData(){assert.fail('no pixel reads in flame preparation');},
  });
  Object.defineProperty(globalThis,'document',{configurable:true,value:{
    createElement:()=>({getContext:()=>ctx}),
  }});
  t.after(()=>previous?Object.defineProperty(globalThis,'document',previous):delete globalThis.document);
  const image={naturalWidth:1716,naturalHeight:917};
  const cross=p.layers.find(o=>o.src.includes('cross-front'));
  assert.equal(fx.cut(cross.src,image,flameSheet),null);
  const front=fx.cut(p.front,image,flameSheet);
  assert.equal(fx.cut(p.front,image,flameSheet),front);
  const slots=op=>stamps.filter(([mode])=>mode===op).map(([,slot])=>slot);
  assert.deepEqual(slots('source-atop'),[19,26,27,28,29,30,31]);
  assert.deepEqual(slots('destination-out'),[19,26,27]);
});

test('RR3 both sprite rows loop through all eight frames',()=>{
  const key='krata',p=roomBlockout('th',key,roomFloors[key].image,'?blockout=1');
  const fx=roomFlames(p),seen=[new Set(),new Set()];
  const ctx=mock({drawImage:(_,x,y,w,h,l,t,dw)=>{
    if(y!==576&&y!==696)return;
    const cx=Math.round(l+dw/2);
    if(cx===161||cx===364)seen[cx===161?0:1].add(x);
  }});
  for(let time=0;time<=1000;time+=32){
    const acts=[];
    fx.queue(acts,ctx,{ox:0,oy:0,w:p.width,h:p.height},flameSheet,time);
    for(const act of acts)act.fn();
  }
  for(const row of seen)assert.deepEqual([...row].sort((a,b)=>a-b),[0,120,240,360,480,600,720,840]);
});
