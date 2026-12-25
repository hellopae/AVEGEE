import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {wideStationRoom} from '../src/room-art-assets.js';
import {roomBackground} from '../src/zone-rooms.js';
import {mesh} from '../src/route-blockout/mesh.js';
import {roomCuts,westRooms} from '../src/route-blockout/rooms.js';
import {roomBlockout,roomFades} from '../src/route-blockout/room-floor.js';
import {roomFlames} from '../src/route-blockout/room-flames.js';
import {polygonContains,onRoomFloor} from './helpers/room-floor.mjs';
import * as first from './helpers/iz3a-points.mjs';
import * as second from './helpers/iz3b-points.mjs';
import {mirrorHeroSortY,mirrorObstacle,LENS_HOLE} from '../src/mirror-charge.js';
import {teaRoom} from '../src/tea-recovery.js';
import {roomExit} from '../src/proximity.js';

const contacts={...first.contacts,...second.contacts};
const samples={...first.samples,...second.samples};

const preview=key=>roomBlockout('west',key,roomBackground('west',key),'?blockout=1');
for(const key of Object.keys(contacts)){
  const scene=westRooms[key],p=preview(key);
  const original=wideStationRoom('west',key)??(key==='tea'?teaRoom('west'):
    {souls:[],me:[.5,.9],walk:[.2,.65,.8,.94],act:[.5,.7]});
  const room={image:roomBackground('west',key),exit:roomExit(key,'west',original),...original};
  const group=key in first.contacts?'IZ3a ':'IZ3b ';
  const cuts=roomCuts(key,'west');
  const {width:w,height:h}=p;
  const at=(x,y)=>[(x+.5)/w,(y+.5)/h];

  test(group+key+' requires an explicit preview on the correct painting',()=>{
    assert.equal(p.lit,true);
    assert.equal(roomBlockout('west',key,room.image,'?blockout=1&light=0').lit,false);
    for(const q of ['','?light=1','?blockout=0','?blockout=2'])
      assert.equal(roomBlockout('west',key,room.image,q),null);
    for(const zone of ['asia','cyberhell','th']){
      const other=roomBlockout(zone,key,room.image,'?blockout=1');
      if(key==='canteen' && zone==='cyberhell'){
        assert.equal(other.zone,zone);
        assert.deepEqual(other.layers,p.layers);
        assert.equal(other.front,p.front);
        assert.deepEqual(other.rows,p.rows);
        assert.equal(roomFlames(other).patchSrc,roomFlames(p).patchSrc);
      }else assert.equal(other,null);
    }
    assert.equal(roomBlockout('west',key,'other.webp','?blockout=1'),null);
  });

  test(group+key+' connected floor and clearance around the projected bases',t=>{
    const grid=new Uint8Array(w*h);
    let count=0,old=0;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const pt=at(x,y);
      if(onRoomFloor(room.walk,pt))old++;
      if(p.inside(...pt)){grid[y*w+x]=1;count++;}
    }
    t.diagnostic(old+' legacy, '+count+' preview');
    assert.ok(count>=old);
    const [rx,ry]=scene.foot;
    for(const obj of mesh(scene).solids)for(const base of obj.bases){
      const xs=base.map(a=>a[0]),ys=base.map(a=>a[1]);
      const right=Math.max(...xs),bottom=Math.max(...ys);
      for(let y=Math.min(...ys);y<bottom;y++)for(let x=Math.min(...xs);x<right;x++){
        if(!polygonContains(base,[x,y]))continue;
        for(let j=Math.max(0,y-ry);j<=Math.min(y+ry,h-1);j++)
          for(let i=Math.max(0,x-rx);i<=Math.min(x+rx,w-1);i++)
            if(grid[j*w+i])assert.fail(obj.id+' overlaps feet at '+[i,j]);
      }
    }
    const queue=[];
    function visit(i){if(grid[i]===1){grid[i]=2;queue.push(i);}}
    visit(Math.floor(room.me[1]*h)*w+Math.floor(room.me[0]*w));
    for(const i of queue){
      if(i%w)visit(i-1);
      if(i%w<w-1)visit(i+1);
      visit(i-w);visit(i+w);
    }
    assert.equal(queue.length,count);
  });

  test(group+key+' steps reach bases, stations, keeper, spirits and exit',()=>{
    let from=room.me;
    function walk(to){
      assert.ok(p.inside(...to),key+' '+to);
      for(const next of [...p.route(from,to),to]){
        assert.ok(p.clear(...from,...next),key+' '+from+' -> '+next);
        from=next;
      }
    }
    assert.ok(contacts[key].length>=10);
    for(const [x,y] of contacts[key]){
      walk(at(x,y));
      assert.ok(!p.inside(...at(x,y+1)),key+' edge '+[x,y]);
    }
    for(const pt of [room.crew,room.training,room.practice?.approach,room.wake,
      key==='tea'?p.snap(...room.act):room.act,...room.souls])if(pt)walk(pt);
    if(key==='krata')walk([.42,.74]);
    if(['tarang','ngiw','dab','sawan'].includes(key))walk([.41,.74]);
    walk([room.exit.x,room.exit.y]);
  });

  test(group+key+' original cut colors, open gaps and no opaque scenery under foreground feet',()=>{
    const depth=([name,src])=>name==='front'?p.frontDepth??Infinity:p.layerDepth({src});
    const layers=Object.entries(cuts).sort((a,b)=>depth(a)-depth(b));
    const depths=layers.map(depth);
    const order=Buffer.alloc(w*h),removed=Buffer.alloc(w*h);
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const [x,y]=at(i,j);
      if(!p.inside(x,y)){
        if(onRoomFloor(room.walk,[x,y]))removed[j*w+i]=255;
        continue;
      }
      if(key==='krajok'&&(mirrorObstacle(x,y)||polygonContains(LENS_HOLE,[x,y])))
        assert.fail('walkable lens or mirror at '+[i,j]);
      const foot=key==='krajok'?mirrorHeroSortY(x,y):p.heroDepth(x,y);
      order[j*w+i]=1+depths.filter(d=>d<=foot).length;
    }
    assert.deepEqual(Object.keys(samples[key]).sort(),Object.keys(cuts).sort());
    const bases=mesh(scene).solids.flatMap(obj=>obj.bases);
    const header=JSON.stringify({size:[w,h],image:scene.image,layers,samples:samples[key],bases})+'\n';
    execFileSync('python3',['tests/helpers/iz3a-cuts.py'],{
      cwd:new URL('../',import.meta.url),input:Buffer.concat([Buffer.from(header),order,removed]),
    });
  });
}

function checkFade(key,name,x,y,opacity){
  const p=preview(key),fade=roomFades(p),cuts=roomCuts(key,'west');
  const fail=()=>assert.fail('unexpected canvas readback');
  for(let i=0;i<32;i++){
    const u=i<16?x:500,v=i<16?y:360;
    assert.ok(p.inside(u/1000,v/535));
    const f=fade(i*20,{ox:0,oy:0,w:1000,h:535},u,v,55,p.heroDepth(u/1000,v/535),fail);
    for(const src of [cuts.front,cuts.desk,cuts.table])if(src)assert.deepEqual(f.parts(src,fail),[]);
    const parts=f.parts(cuts[name],fail);
    if(i===15)assert.deepEqual(parts,[{opacity}]);
    if(i===31)assert.deepEqual(parts,[]);
  }
}

function fireFrame(key,time,y){
  const p=preview(key),fx=roomFlames(p),acts=[],calls=[];
  const ctx={save(){},restore(){},fillRect(){},drawImage(img,u,v,w,h){
    if(img==='atlas'&&v!==192)calls.push([v?'rim':'patch',u/w]);
    if(img==='atlas'&&v===192)calls.push(['blue',u/w]);
    if(img==='sheet'&&(v===576||v===696))calls.push(['fire',u/w]);
  }};
  const box={ox:0,oy:0,w:1000,h:535};
  fx.backdrop(ctx,box,'sheet','atlas');
  fx.queue(acts,ctx,box,'sheet',time,'atlas');
  acts.push({y:y/535,fn:()=>calls.push(['hero'])});
  acts.sort((a,b)=>a.y-b.y).forEach(a=>a.fn());
  return calls;
}

test('IZ3a dragons fade without the desk, both entry fires stay over the hero',()=>{
  checkFade('sala','dragons',390,465,.55);
  const frame=fireFrame('sala',0,465);
  assert.deepEqual(frame,fireFrame('sala',0,465));
  assert.notDeepEqual(frame,fireFrame('sala',230,465));
  assert.deepEqual(frame.slice(0,10),Array.from({length:10},(_,i)=>['patch',i]));
  assert.deepEqual(frame.slice(-5).map(a=>a[0]),['hero','fire','rim','fire','rim']);
  assert.equal(fireFrame('sala',0,330).filter(a=>a[0]!=='fire').findIndex(a=>a[0]==='hero'),16);
});

test('IZ3a krata fires follow the forge, with five tongues per cauldron',()=>{
  const p=preview('krata'),cuts=roomCuts('krata','west');
  checkFade('krata','forge',785,302,.55);
  assert.equal(p.layerDepth({src:cuts.forge}),351/535);
  for(const y of [302,357])assert.ok(p.inside(.785,y/535));
  const frame=fireFrame('krata',0,302);
  assert.equal(frame.filter(a=>a[0]==='fire').length,28);
  assert.notDeepEqual(frame,fireFrame('krata',160,302));
  for(const [y,ahead] of [[302,false],[357,true]]){
    const calls=fireFrame('krata',0,y);
    const hero=calls.findIndex(a=>a[0]==='hero');
    for(const i of [3,11])assert.equal(calls.findIndex(([k,n])=>k==='rim'&&n===i)<hero,ahead);
    for(const i of [0,1,2]){
      const rim=calls.findIndex(([k,n])=>k==='rim'&&n===i);
      assert.ok(rim<hero);
      assert.ok(calls.slice(rim-5,rim).every(a=>a[0]==='fire'));
    }
    for(const i of [12,13,14,15])assert.ok(calls.findIndex(([k,n])=>k==='rim'&&n===i)>hero);
  }
});

test('IZ3a tarang keeps both members of an escort on the floor from all three cells',()=>{
  const room=wideStationRoom('west','tarang'),p=preview('tarang');
  assert.equal(room.souls.length,3);
  for(const [x,y] of room.souls){
    assert.ok(p.clear(x,y,.5,.96));
    assert.ok(p.clear(x-.035,y,.465,.96));
  }
  const frame=fireFrame('tarang',0,399);
  assert.equal(frame.filter(([k])=>k==='blue').length,4);
  assert.equal(frame.filter(([k])=>k==='fire').length,21);
  for(const y of [325,399]){
    const calls=fireFrame('tarang',0,y);
    const hero=calls.findIndex(a=>a[0]==='hero');
    for(const i of [15,16]){
      const rim=calls.findIndex(([k,n])=>k==='rim'&&n===i);
      assert.ok(rim>0);
      assert.equal(rim>hero,y===325);
    }
  }
  assert.deepEqual(frame.slice(-9).map(a=>a[0]),['hero',...Array(4).fill(['fire','rim']).flat()]);
  assert.notDeepEqual(frame,fireFrame('tarang',155,399));
  checkFade('tarang','wolves',391,463,.55);
});

test('IZ3a occupied pots use transparent flames without pixel reads',async t=>{
  const {POTS,drawPotSoul}=await import('../src/pot-souls.js?iz3a');
  const old=Object.getOwnPropertyDescriptor(globalThis,'Image');
  t.after(()=>{if(old)Object.defineProperty(globalThis,'Image',old);else delete globalThis.Image;});
  globalThis.Image=class {complete=true;naturalWidth=128;naturalHeight=128;};
  const frames=[];
  const ctx=new Proxy({
    getTransform:()=>({a:1}),
    createRadialGradient:()=>({addColorStop(){}}),
    drawImage(im){if(im.src)frames.push(im.src);},
    getImageData(){assert.fail('pixel readback');},
  },{get:(o,k)=>o[k]??(()=>{})});
  const env={px:u=>1000*u,py:v=>535*v,U:535,t:0,reduced:true,rawFire:'west'};
  for(let i=0;i<3;i++)drawPotSoul(ctx,POTS.west,i,env,()=>{});
  const files=frames.filter(s=>s.includes('west-krata'));
  assert.equal(files.length,42);
  assert.equal(new Set(files).size,4);
  execFileSync('python3',['-c',`
import sys
from PIL import Image
for path in sys.argv[1:]:
    assert Image.open(path).getchannel("A").getextrema()==(0,255), path
`,...new Set(files)],{cwd:new URL('../',import.meta.url)});
});

test('IZ3a ngiw thorn trunk fades and recovers, fire order changes at the wood pile',()=>{
  checkFade('ngiw','thorns',833,345,.45);
  checkFade('ngiw','wolves',378,460,.55);
  const frame=fireFrame('ngiw',0,345);
  assert.equal(frame.filter(([k])=>k==='fire').length,14);
  assert.notDeepEqual(frame,fireFrame('ngiw',170,345));
  for(const [y,n] of [[345,3],[401,2]]){
    const calls=fireFrame('ngiw',0,y);
    const after=calls.slice(calls.findIndex(a=>a[0]==='hero')+1);
    assert.deepEqual(after.map(a=>a[0]),Array(n).fill(['fire','rim']).flat());
  }
});

test('IZ3a lokan five increasing weights allow approaches from both sides',()=>{
  const p=preview('lokan'),cuts=roomCuts('lokan','west');
  let last=0;
  for(const [i,[x,y]] of [[694,346],[718,342],[752,338],[794,327],[848,314]].entries()){
    const name='ice-'+(i+1),weight=westRooms.lokan.posts.find(o=>o.id===name);
    const depth=p.layerDepth({src:cuts[name]});
    assert.ok(weight.extrude>last);
    last=weight.extrude;
    assert.ok(p.inside(x/1000,y/535));
    assert.ok(!p.inside(x/1000,(y+1)/535));
    assert.ok(p.heroDepth(x/1000,y/535)<depth);
    assert.ok(p.inside(x/1000,365/535));
    assert.ok(p.heroDepth(x/1000,365/535)>depth);
  }
  checkFade('lokan','wolves',406,469,.55);
  const frame=fireFrame('lokan',0,390);
  assert.equal(frame.filter(([k])=>k==='fire').length,14);
  assert.notDeepEqual(frame,fireFrame('lokan',190,390));
  for(const [y,n] of [[390,6],[426,5],[472,5],[490,3],[511,1]]){
    const calls=fireFrame('lokan',0,y);
    const after=calls.slice(calls.findIndex(a=>a[0]==='hero')+1);
    assert.deepEqual(after.map(a=>a[0]),Array(n).fill(['fire','rim']).flat());
  }
});

test('IZ3a and IZ3b require explicit opt-in for every west painting',()=>{
  const rooms=['sala','krata','tarang','ngiw','lokan','dab','lan','krajok','sawan','tea','canteen'];
  assert.deepEqual(Object.keys(westRooms),rooms);
  assert.deepEqual(Object.keys(contacts),rooms);
  for(const key of rooms){
    assert.equal(roomBlockout('west',key,roomBackground('west',key),''),null);
    assert.equal(preview(key).zone,'west');
  }
});
