import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {YARD_MASKS} from '../src/yard-masks.js';
import {roomBlockout} from '../src/route-blockout/room-floor.js';
import {rowEdges, warmCellEdges, cellEdges} from '../src/dash-contact.js';

test('Cyber yard packed stencils match every alpha sample at its original coordinates',()=>{
  const plan=roomBlockout('cyberhell','lan','img/rooms-wide/cyberhell-lan.webp','?blockout=1');
  assert.deepEqual(Object.keys(YARD_MASKS).sort(),Object.keys(plan.layerRows).sort());
  assert.equal(Object.keys(YARD_MASKS).length,21);
  execFileSync('python3',['-c',`
from PIL import Image
import sys,json
rows,stencils=json.load(sys.stdin)
for path,runs in stencils.items():
    t,b,l,r=rows[path]
    original=Image.open(path).getchannel('A')
    pixels=bytearray((b-t)*(r-l))
    for i,n in zip(runs[::2],runs[1::2]):
        pixels[i:i+n]=bytes([255])*n
    reconstructed=Image.new('L',original.size)
    reconstructed.paste(Image.frombytes('L',(r-l,b-t),bytes(pixels)),(l,t))
    assert original.tobytes()==reconstructed.tobytes(),path
`],{cwd:new URL('../',import.meta.url),input:JSON.stringify([plan.layerRows,YARD_MASKS])});
});

test('Contact rows can be warmed in one worker job without reading the live sheet',async t=>{
  const source={},messages=[];
  const pixels=new Uint8Array(3*2*4);
  pixels[3]=40; pixels[7]=41; pixels[23]=255;
  const edges=rowEdges(pixels,3,2);
  assert.deepEqual([...edges.left],[1,2]);
  assert.deepEqual([...edges.right],[2,3]);
  class Worker {
    postMessage({id,cells}) {
      messages.push(cells);
      queueMicrotask(()=>this.onmessage({data:{id,result:cells.map(()=>edges)}}));
    }
    terminate(){}
  }
  const mocks={Worker,location:{protocol:'http:'},OffscreenCanvas:class {},createImageBitmap:async()=>source};
  for(const [name,value] of Object.entries(mocks)){
    const old=Object.getOwnPropertyDescriptor(globalThis,name);
    Object.defineProperty(globalThis,name,{value,configurable:true});
    t.after(()=>{if(old)Object.defineProperty(globalThis,name,old);else delete globalThis[name]});
  }
  const sheet={},rec={frameWidth:3,frameHeight:2,cols:3};
  for(let i=0;i<2;i++)await warmCellEdges(sheet,rec,[0,4],(_,frame)=>frame?-1:1);
  assert.deepEqual(messages,[[{key:'0:1',x:0,y:0,flip:false},{key:'4:-1',x:3,y:2,flip:true}]]);
  assert.equal(cellEdges(sheet,rec,4,-1),edges);
});
test('Scene entry modules have one canonical release across aliases',()=>{
  const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
  const {imports}=JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
  for(const file of ['scene-atmosphere','scene-fluid-fx','ui','room','combat-sprites','nira-combat','yard-masks','battle-scan','battle-scale','battle-fx','battle-fx-tex','battle-light','battle-glow','dash-contact','yama-sword','zone-rooms','town-shade']){
    const key='./src/'+file+'.js';
    assert.match(imports[key],/fps47(?:-fps48)?(?:-fps49)?(?:-fps50)?(?:-fps51)?(?:-fps54)?(?:-fps55)?(?:-fx2)?(?:-fps57)?(?:-fps58)?$/,file);
    for(const [alias,url] of Object.entries(imports))if(alias.split('?')[0]===key)assert.equal(url,imports[key]);
  }
});

test('Yard lava sheets are decoded once and ownership passes to the room on first use', async t=>{
  const {prepareFluidSheets,createSceneFluid}=await import('../src/scene-fluid-fx.js');
  const url='img/rooms-wide/cyberhell-lan.webp';
  const layout=JSON.parse(readFileSync(new URL('../img/scene-fx/scenes/cyberhell-lan.json',import.meta.url)));
  const loaded=[],closed=[];
  const mocks={
    fetch:async src=>({ok:true,json:async()=>layout,blob:async()=>src}),
    createImageBitmap:async src=>{loaded.push(src);return {close:()=>closed.push(src)};}
  };
  for(const [key,value] of Object.entries(mocks)){
    const old=Object.getOwnPropertyDescriptor(globalThis,key);
    Object.defineProperty(globalThis,key,{value,configurable:true});
    t.after(()=>{if(old)Object.defineProperty(globalThis,key,old);else delete globalThis[key]});
  }
  const settle=()=>new Promise(resolve=>setImmediate(resolve));
  const release=prepareFluidSheets(url);
  await settle();
  const scene=layout.scenes[url],piece=scene.pieces[0];
  const expected=[...new Set(scene.pieces.map(p=>layout.sheetsDir+p.sheet))];
  assert.deepEqual(loaded,expected);
  const room=createSceneFluid({...scene,pieces:[piece]},layout,null);
  const draw=()=>room.draw(null,0,{x:0,y:0,w:1716,h:917},{W:1716,H:917});
  draw(); await settle(); // request the visible mask
  draw(); await settle(); // take the decoded sheet
  release(); await settle();
  const active=layout.sheetsDir+piece.sheet;
  assert.equal(loaded.filter(src=>src===active).length,1);
  assert.deepEqual(closed,expected.filter(src=>src!==active));
  room.destroy();
  assert.deepEqual([...closed].sort(),[...loaded].sort());
});

test('Optional battle effects yield to staging, busy frames and attacks, then resume after reopening',async()=>{
  const {runInNewContext}=await import('node:vm');
  const code=readFileSync(new URL('../src/battle-fx.js',import.meta.url),'utf8');
  const timers=[],loaded=[];
  const dialog={open:true},E={items:[],sched:[],stage:{closest:selector=>selector==='dialog'?dialog:null}};
  const warm=runInNewContext(code.slice(code.indexOf('let warmed ='),code.indexOf('/** FX1: the three'))+'\nprewarm',{
    E,pLive:0,now:()=>0,getGraphicsMode:()=> 'performance',
    TEX_KEYS:['a','b','c'],TEX:{a:{},b:{},c:{}},preloadTex:keys=>loaded.push(...keys),
    ultimateWarmTasks:()=>[],setTimeout:f=>timers.push(f)
  });
  const tick=()=>timers.shift()();
  warm();
  E.items.push({}); tick(); E.items.pop();
  const closest=E.stage.closest;
  E.stage.closest=()=>dialog; tick(); E.stage.closest=closest;
  assert.deepEqual(loaded,[]);
  tick();
  assert.deepEqual(loaded,['a','b']);
  dialog.open=false; tick();
  assert.equal(timers.length,0);
  dialog.open=true; warm(); tick();
  assert.deepEqual(loaded,['a','b','c']);
  assert.equal(timers.length,0);
});
