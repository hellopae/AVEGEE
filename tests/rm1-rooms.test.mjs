import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {roomFloors} from '../src/route-blockout/rooms-baked.js';
import {roomBlockout} from '../src/route-blockout/room-floor.js';
import {roomFrontTrees} from '../src/room.js';
import {characterScale} from '../src/character-scale.js';
import {YAMA_POSES} from '../src/yama-pose-assets.js';

test('RR1 survey all walk cells and book frames for upper body occlusion behind props',t=>{
  const rooms={};
  for(const [key,floor] of Object.entries(roomFloors)){
    const {image,width,height,depth,front,frontDepth}=floor;
    const {rows}=roomBlockout('th',key,image,'?blockout=1');
    rooms[key]={image,width,height,rows,layers:{...depth,[front]:frontDepth??height},
      trees:roomFrontTrees(image,{k:key},true)};
  }
  assert.equal(Object.keys(rooms).length,11);
  const books=Object.values(YAMA_POSES).map(p=>p.book);
  const input=JSON.stringify({rooms,books,scale:.13*characterScale('yama')});
  const result=execFileSync('python3',['tests/helpers/room-occlusion.py'],
    {input,encoding:'utf8',cwd:new URL('../',import.meta.url)});
  const entries=result.trim().split('\n').map(s=>JSON.parse(s));
  assert.equal(entries.length,11);
  for(const [key,metrics] of entries)t.diagnostic(JSON.stringify([key,metrics]));
  for(const [key,{count,head,aboveLegPixels,worst}] of entries){
    assert.ok(count>100000&&worst[0][2]>35,key);
    assert.ok(aboveLegPixels>0&&head>0,key);
  }
});

test('RR1 stand behind the dojo swords and training pedestal up to their bases',()=>{
  const {inside}=roomBlockout('th','dab',roomFloors.dab.image,'?blockout=1');
  const blocked=(x0,y0,x1,y1)=>{
    for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)
      assert.ok(!inside((x+.5)/1000,(y+.5)/535),String([x,y]));
  };
  for(const x of [400,500,600]){
    blocked(x-35,246,x+36,260);
    assert.ok(inside(x/1000,243.5/535));
  }
  blocked(251,378,310,395);
  assert.ok(inside(.28,377.5/535));
  assert.ok(inside(.28,.74));
  for(const x of [.4,.5,.6])assert.ok(inside(x,.49));
});

test('RR1 the sword grove keeps the stand solid and the space beside and behind it open',()=>{
  const {inside}=roomBlockout('th','ngiw',roomFloors.ngiw.image,'?blockout=1');
  assert.ok(inside(.28,355.5/535));
  for(const x of [250,310])assert.ok(inside((x+.5)/1000,365/535));
  for(let y=356;y<373;y++)for(let x=251;x<310;x++)assert.ok(!inside((x+.5)/1000,(y+.5)/535),String([x,y]));
  assert.ok(inside(.28,.7));   // there is room to stand in front of it
});

test('RM1 legacy positions snap to the nearest floor and remain reachable by tap',()=>{
  const positions={
    canteen:[[702,314],[532,411]],
    dab:[[374,447],[568,447],[630,447],[796,300]],
    sawan:[[955,421],[402,447]],ngiw:[[821,417]],
    krajok:[[906,388],[804,459]],
    krata:[[586,420],[941,420],[722,339],[100,303],[182,385]],
    lan:[[754,304],[191,224],[83,297]],
    lokan:[[792,464],[837,424],[897,418],[740,251]],
  };
  for(const [key,points] of Object.entries(positions)){
    const {snap,clear,route,rows,inside,width:w,height:h}=
      roomBlockout('th',key,roomFloors[key].image,'?blockout=1');
    let from=snap(.5,.85);
    for(const [x,y] of points){
      const to=snap(x/w,y/h);
      assert.ok(inside(...to));
      if(inside(x/w,y/h))assert.deepEqual(to,[x/w,y/h]);
      else {
        let nearest=Infinity;
        for(const [j,row] of rows.entries())for(let i=0;i<row.length;i+=2){
          const dx=Math.max(0,row[i]+.5-x,x-row[i+1]+.5);
          nearest=Math.min(nearest,Math.hypot(dx,j+.5-y));
        }
        assert.ok(Math.abs(nearest-Math.hypot(to[0]*w-x,to[1]*h-y))<1e-8);
      }
      for(const p of [...route(from,to),to]){
        assert.ok(clear(...from,...p),key+' '+[x,y]);
        from=p;
      }
    }
  }
});
