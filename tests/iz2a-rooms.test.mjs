import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mesh} from '../src/route-blockout/mesh.js';
import {asiaRooms,roomCuts} from '../src/route-blockout/rooms.js';
import {roomBlockout,roomFades} from '../src/route-blockout/room-floor.js';
import {roomFlames} from '../src/route-blockout/room-flames.js';
import {wideStationRoom} from '../src/room-art-assets.js';
import {polygonContains,onRoomFloor} from './helpers/room-floor.mjs';

import {teaRoom} from '../src/tea-recovery.js';
import {ASIA_CANTEEN_ROOM} from '../src/room.js';
import {roomBackground} from '../src/zone-rooms.js';
import {roomExit} from '../src/proximity.js';
import {edges,probes} from './helpers/iz2b-points.mjs';

const contacts={
  ...edges,
  lokan:[[168,209],[112,404],[178,435],[201,446],[289,447],[318,448],[366,441],[593,441],[630,447],[699,447],[705,276],[781,272],[820,298],[860,322],[885,338],[912,357],[925,339],[781,197]],
  ngiw:[[160,405],[217,408],[244,405],[295,425],[350,431],[416,431],[590,431],[702,425],[790,315],[861,292],[902,303],[819,321],[945,308],[953,407],[979,395]],
  tarang:[[177,438],[217,454],[302,455],[377,457],[401,448],[604,448],[702,455],[794,322],[835,326],[864,326],[917,356],[950,417]],
  krata:[[128,427],[161,435],[257,459],[309,459],[338,452],[400,443],[600,443],[662,452],[722,310],[783,305],[862,300],[849,347],[700,365],[925,359]],
  sala:[[339,139],[733,273],[780,273],[810,273],[880,299],[91,374],[121,371],[224,399],[279,427],[333,427],[397,427],[720,427]],
};

// Native pixels on opposite sides of traced edges, including rail holes.
const samples={
  ...probes,
  lokan:{
    front:[[388,773,1],[357,790,0],[1135,780,1],[1140,791,0],[1626,654,1]],
    lamps:[[545,687,1],[1075,681,1],[504,728,0],[1099,690,1],[1108,682,0]],
    lions:[[630,718,1],[1004,715,1],[644,705,0],[955,740,0]],
    maple:[[152,651,1],[263,625,0],[273,625,1],[188,600,0],[345,616,0]],
    bridge:[[290,390,1],[272,374,0]],'chain-rail':[[1304,335,1],[1324,328,0],[1371,349,1]],
    'ice-5':[[1340,390,1],[1356,381,0],[1280,449,1],[1264,459,0]],
    'ice-4':[[1401,501,1],[1429,479,0]],'ice-3':[[1476,532,1],[1497,519,0]],
    'ice-2':[[1531,585,1],[1549,586,0]],'ice-1':[[1553,622,1],[1579,612,0]],
    sample:[[1218,453,1],[1174,452,0]],lamp:[[1245,428,1],[1266,442,0]],
    weight:[[1586,566,1],[1601,569,0]],
  },
  ngiw:{
    front:[[418,667,1],[450,669,0],[531,713,1],[537,723,0],[1102,718,1],[1164,724,1],[1142,723,0]],
    'gate-0':[[725,668,1],[744,650,0],[702,715,1],[680,689,0]],
    'gate-1':[[997,688,1],[945,647,0],[1049,789,1]],
    maple:[[290,666,1],[280,614,0],[1688,663,1],[1588,664,0]],
    pot:[[1382,446,1],[1398,405,0]],tree:[[1481,404,1],[1436,449,0],[1466,478,1],[1540,413,0]],
    stump:[[1360,523,1],[1322,515,0]],billet:[[1270,563,1],[1280,541,0]],
    log:[[1540,569,1],[1537,532,0]],stack:[[1410,619,1],[1400,590,0]],
    east:[[1603,527,1],[1588,500,0],[1580,608,1],[1622,631,0]],
  },
  tarang:{
    front:[[373,730,1],[400,745,1],[403,756,0],[516,762,1],[1360,693,0]],
    'pillar-0':[[687,671,1],[665,663,0]],'pillar-1':[[1034,699,1],[1057,670,0]],
    maple:[[1661,691,1],[1629,665,0],[1670,641,0]],table:[[448,432,1],[486,429,0]],
    cabinet:[[206,506,1],[252,485,0]],desk:[[347,426,1],[386,431,0]],
    lamp:[[1366,541,1],[1339,538,0]],'east-lamp':[[1575,587,1],[1597,613,0]],
    rack:[[1462,532,1],[1444,530,0],[1510,511,1],[1519,535,0],[1481,473,1],[1488,468,0]],
  },
  krata:{
    front:[[444,724,1],[465,727,0],[480,752,1],[477,763,0]],
    'post-0':[[582,705,1],[564,705,0],[1136,732,1],[1159,725,0]],
    lions:[[685,705,1],[667,700,0],[1033,739,1],[1069,736,0]],
    maple:[[92,707,1],[83,676,0]],'back-fence':[[1162,519,1],[1176,470,0]],
    lever:[[1236,509,1],[1210,541,0]],coal:[[1442,587,1],[1462,544,0]],
    forge:[[1313,408,1],[1345,444,0],[1354,498,1],[1286,470,0]],
    bellows:[[1530,462,1],[1427,459,0],[1497,425,0]],fence:[[1618,580,1],[1565,617,0]],
    lamps:[[1204,607,1],[1225,601,0]],'central-0':[[742,318,1],[708,352,0]],
    'lamp-0':[[466,341,1],[489,339,0]],
  },
  sala:{
    front:[[479,671,1],[460,671,0],[505,716,1],[512,730,0],[528,730,1],[548,730,0],[681,690,1],[650,694,0]],
    desk:[[1235,458,1],[1235,440,0],[1384,434,1],[1384,420,0],[1224,547,0],[1330,436,1]],
    maple:[[144,631,1],[140,593,0]],lamps:[[371,293,1],[395,302,0]],
    vase:[[1525,520,1],[1500,510,0]],'altar-0':[[581,177,1],[600,177,0]],
    'lantern-0':[[624,271,1],[642,271,0]],
  },
};

for(const [key,scene] of Object.entries(asiaRooms)){
  const config=wideStationRoom('asia',key)??(key==='tea'?teaRoom('asia'):
    {...ASIA_CANTEEN_ROOM,walk:[.2,.65,.8,.94],souls:[]});
  const room={...config,image:roomBackground('asia',key),exit:roomExit(key,'asia',config)};
  const suite=edges[key]?'IZ2b ':'IZ2a ';
  const plan=roomBlockout('asia',key,room.image,'?blockout=1');
  const {width:w,height:h,inside,route,clear}=plan;
  const uv=(x,y)=>[(x+.5)/w,(y+.5)/h];
  test(suite+key+' matches its own painting and activation modes',()=>{
    assert.equal(plan.lit,true);
    assert.equal(roomBlockout('asia',key,room.image,'?blockout=1&light=0').lit,false);
    for(const query of ['','?blockout=0','?light=1']){
      const live=roomBlockout('asia',key,room.image,query);
      if(key==='canteen')assert.deepEqual(live.rows,plan.rows);
      else assert.equal(live,null);
    }
    for(const zone of ['th','west','cyberhell']){
      assert.equal(roomBlockout(zone,key,room.image,'?blockout=1'),null);
      if(key==='canteen'&&(zone==='west'||zone==='cyberhell')){
        const original=roomBackground(zone,key);
        assert.equal(original,'img/food-art/interior.webp');
        assert.equal(roomBlockout(zone,key,original,'?blockout=1'),null);
        const preview=roomBackground(zone,key,'?blockout=1');
        assert.equal(preview,`img/food-art/interior-${zone}-v1.webp`);
        const other=roomBlockout(zone,key,preview,'?blockout=1');
        assert.equal(other.zone,zone);
        assert.equal(other.key,key);
        assert.notDeepEqual(other.rows,plan.rows);
        for(const query of ['','?blockout=0','?light=1'])
          assert.equal(roomBlockout(zone,key,original,query),null);
        assert.equal(roomBlockout(zone,key,'wrong.webp','?blockout=1'),null);
      }
    }
    assert.equal(roomBlockout('asia',key,'wrong.webp','?blockout=1'),null);
  });

  test(suite+key+' one connected surface, every foot clears the projected solids',t=>{
    const grid=new Uint8Array(w*h);
    let count=0,old=0;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const p=uv(x,y);
      if(onRoomFloor(room.walk,p))old++;
      if(inside(...p)){grid[y*w+x]=1;count++;}
    }
    t.diagnostic(old+' legacy, '+count+' connected');
    assert.ok(count>=old);
    const [rx,ry]=scene.foot;
    for(const obj of mesh(scene).solids)for(const base of obj.bases){
      const xs=base.map(p=>p[0]),ys=base.map(p=>p[1]);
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

  test(suite+key+' reach work, crew, spirits, last pixel behind solids and exit',()=>{
    let from=room.me;
    function walk(to){
      assert.ok(inside(...to),key+' '+to);
      for(const p of [...route(from,to),to]){
        assert.ok(clear(...from,...p),key+' '+from+' -> '+p);
        from=p;
      }
    }
    assert.ok(contacts[key].length>=10);
    for(const [x,y] of contacts[key]){
      walk(uv(x,y));
      assert.ok(!inside(...uv(x,y+1)),key+' edge '+[x,y]);
    }
    for(const p of [room.crew,room.training,room.practice?.approach,room.wake,
      key==='tea'?plan.snap(...room.act):room.act,...room.souls])if(p)walk(p);
    if(key==='krata')walk([.42,.74]);
    if(['tarang','ngiw','sawan','dab'].includes(key))walk([room.crew[0]+.13,room.crew[1]]);
    walk([room.exit.x,room.exit.y]);
  });

  test(suite+key+' cuts preserve original pixels and exclude sampled paving',()=>{
    const cuts=roomCuts(key,'asia');
    assert.deepEqual(Object.keys(samples[key]).sort(),Object.keys(cuts).sort());
    execFileSync('python3',['-c',`
import sys,json
from PIL import Image,ImageChops
image,cuts,samples=json.load(sys.stdin)
base=Image.open(image.split('?')[0]).convert("RGB")
for name,path in cuts.items():
    layer=Image.open(path)
    alpha=layer.getchannel("A")
    assert alpha.getbbox() and layer.size==base.size
    assert not ImageChops.difference(base,Image.composite(layer.convert("RGB"),base,alpha)).getbbox(),name
    for x,y,ink in samples[name]:
        assert alpha.getpixel((x,y))==ink*255,(name,x,y,ink)
`],{cwd:new URL('../',import.meta.url),input:JSON.stringify([room.image,cuts,samples[key]])});
  });
}

test('IZ2a copper grates cover animated flames, forge follows its cut in depth',()=>{
  const scene=asiaRooms.krata;
  const p=roomBlockout('asia','krata',scene.image,'?blockout=1');
  const fx=roomFlames(p);
  function frame(time,depth){
    const calls=[],acts=[];
    const ctx={save(){},restore(){},beginPath(){},ellipse(){},clip(){},fillRect(){},
      drawImage(image,u,v){
        if(image==='patch')calls.push([v?'bars':'patch',u/160]);
        if(image==='flame'&&v===696)calls.push(['fire',u]);
      }};
    fx.queue(acts,ctx,{ox:0,oy:0,w:1000,h:535},'flame',time,'patch');
    acts.push({y:depth/535,fn:()=>calls.push(['hero'])});
    acts.sort((a,b)=>a.y-b.y).forEach(o=>o.fn());
    return calls;
  }
  const behind=frame(0,305);
  assert.deepEqual(behind,frame(0,305));
  assert.notDeepEqual(behind,frame(230,305));
  assert.equal(behind.filter(c=>c[0]==='fire').length,16);
  assert.deepEqual(behind.filter(c=>c[0]!=='fire'),[
    ['patch',0],['bars',0],['patch',1],['bars',1],['patch',2],['bars',2],['hero'],['patch',3],
  ]);
  assert.deepEqual(frame(0,355).at(-1),['hero']);
  assert.deepEqual(frame(0,171)[0],['hero']);
  assert.equal(p.layerDepth({src:roomCuts('krata','asia').forge}),352/535);
  assert.equal(roomFlames(roomBlockout('asia','sala',asiaRooms.sala.image,'?blockout=1')),null);
});

test('IZ2a the furnace fades behind its upper edge, returns in front and leaves rails solid',()=>{
  const p=roomBlockout('asia','krata',asiaRooms.krata.image,'?blockout=1');
  const fade=roomFades(p),cuts=roomCuts('krata','asia');
  const fail=()=>assert.fail('no canvas readback');
  let f;
  for(let i=0;i<32;i++){
    const y=i<16?305:355;
    f=fade(i*20,{ox:0,oy:0,w:1000,h:535},783,y,55,y/535,fail);
    assert.deepEqual(f.parts(cuts.front,fail),[]);
    const parts=f.parts(cuts.forge,fail);
    if(i===15)assert.deepEqual(parts,[{opacity:.55}]);
    if(i===31)assert.deepEqual(parts,[]);
  }
});

test('IZ2a prison escort and adjacent spirit can walk straight from every slot',()=>{
  const room=wideStationRoom('asia','tarang');
  const p=roomBlockout('asia','tarang',room.image,'?blockout=1');
  assert.ok(p.inside(room.crew[0]+.13,room.crew[1]));
  for(const [x,y] of room.souls){
    assert.ok(p.clear(x,y,.5,.96));
    assert.ok(p.clear(x-.035,y-.025,.5-.035,.96-.025));
  }
});

test('IZ2a gate lights use the cold strip, moving only when time advances',()=>{
  const p=roomBlockout('asia','tarang',asiaRooms.tarang.image,'?blockout=1');
  const fx=roomFlames(p);
  function draw(time){
    const calls=[],acts=[];
    fx.queue(acts,{save(){},restore(){},drawImage(image,sx,sy){
      if(sy===64||sy===576)calls.push([image,sx]);
    }},{ox:0,oy:0,w:1000,h:535},'fire',time,'ice');
    for(const act of acts){assert.ok(act.y<.55);act.fn();}
    return calls;
  }
  const still=draw(0);
  assert.equal(still.filter(([k])=>k==='ice').length,15);
  assert.equal(still.filter(([k])=>k==='fire').length,3);
  assert.deepEqual(draw(0),still);
  assert.notDeepEqual(draw(175),still);
});

test('IZ2a red leaves fade and recover independently of the gate, rail and other actors',()=>{
  const p=roomBlockout('asia','ngiw',asiaRooms.ngiw.image,'?blockout=1');
  const fade=roomFades(p),cuts=roomCuts('ngiw','asia');
  const fail=()=>assert.fail('use baked coverage');
  for(let i=0;i<45;i++){
    const x=i<15?979:i<30?416:500,y=i<15?395:i<30?431:380;
    assert.ok(p.inside(x/1000,y/535));
    const f=fade(i*20,{ox:-34,oy:16,w:2000,h:1070},2*x-34,2*y+16,111,y/535,fail);
    const tree=f.parts(cuts.maple,fail),gate=f.parts(cuts['gate-0'],fail);
    assert.deepEqual(f.parts(cuts.front,fail),[]);
    if(i===14)assert.deepEqual(tree,[{opacity:.45}]);
    if(i===29){
      assert.deepEqual(tree,[]);
      assert.deepEqual(gate,[{opacity:.55}]);
    }
    if(i===44)assert.deepEqual(gate,[]);
  }
  assert.equal(p.inside(.28,386/535),false);
  assert.ok(p.inside(.41,.74));
  assert.ok(p.inside(.72,.76));
});

test('IZ2a the ice samples each have their own solid and depth',()=>{
  const p=roomBlockout('asia','lokan',asiaRooms.lokan.image,'?blockout=1');
  const cuts=roomCuts('lokan','asia');
  for(const [name,x,y,bottom] of [
    ['sample',705,286,297],['ice-5',781,286,311],['ice-4',820,313,333],
    ['ice-3',860,338,353],['ice-2',886,357,366],['ice-1',906,369,376],
  ]){
    assert.ok(!p.inside(x/1000,y/535),name);
    assert.equal(p.layerDepth({src:cuts[name]}),bottom/535);
  }
  // Between two overlapping silhouettes, ahead of the large block but
  // still behind the next smaller one. The left sleeve crosses the corner.
  assert.ok(p.inside(.820,298/535));
  const depth=p.heroDepth(.820,298/535);
  assert.ok(depth>=311/535&&depth<333/535);
  assert.equal(roomFlames(p),null);
});

test('IZ2a other Asian stations keep their original floor outside the IZ2b preview',()=>{
  for(const key of ['dab','lan','sawan','krajok','canteen','tea']){
    const image=key==='tea'?'img/tea-asia-recovery.webp':
      key==='canteen'?'img/food-art/canteen-asia.webp':wideStationRoom('asia',key).image;
    for(const query of ['','?blockout=0','?light=1'])
      assert.equal(roomBlockout('asia',key,image,query),null);
    const preview=roomBlockout('asia',key,image,'?blockout=1');
    if(image!==roomBackground('asia',key))assert.equal(preview,null);
    else assert.equal(preview.key,key);
  }
});

test('IZ2a right corner footings close the gap and the registry sorts at its angled end',()=>{
  const plan=k=>roomBlockout('asia',k,asiaRooms[k].image,'?blockout=1');
  assert.equal(plan('lokan').inside(.986,365/535),false);
  assert.equal(plan('tarang').inside(.893,443/535),false);
  const p=plan('sala'),desk=roomCuts('sala','asia').desk;
  assert.ok(p.inside(.865,345/535));
  assert.equal(p.heroDepth(.865,345/535),p.layerDepth({src:desk}));
  assert.ok(p.heroDepth(.780,273/535)<p.layerDepth({src:desk}));
});

test('IZ2a a tall post or red potted tree can fade without opening the railing or desk',()=>{
  for(const [key,x,y,name,opacity] of [['krata',339,452,'post-0',.55],['sala',891,298,'vase',.45]]){
    const p=roomBlockout('asia',key,asiaRooms[key].image,'?blockout=1');
    const cuts=roomCuts(key,'asia'),fade=roomFades(p);
    assert.ok(p.inside(x/1000,y/535));
    let result;
    for(let i=0;i<12;i++){
      const f=fade(i*30,{ox:0,oy:0,w:1000,h:535},x,y,55,y/535);
      result=f.parts(cuts[name]);
      assert.deepEqual(f.parts(cuts.front),[]);
      if(cuts.desk)assert.deepEqual(f.parts(cuts.desk),[]);
    }
    assert.deepEqual(result,[{opacity}]);
  }
});

test('IZ2a occupied copper pots use the original additive art without pixel reads',async t=>{
  const {POTS,drawPotSoul}=await import('../src/pot-souls.js?iz2a');
  let reads=0;
  const frames=[];
  const ctx=new Proxy({
    getTransform:()=>({a:1}),
    getImageData(){reads++;throw new Error('unexpected pixel read');},
    createRadialGradient:()=>({addColorStop(){}}),
    drawImage(im){if(im.src)frames.push(im.src);},
  },{get:(o,k)=>o[k]??(()=>{})});
  for(const [k,v] of Object.entries({
    Image:class{complete=true;naturalWidth=128;naturalHeight=128;},
    document:{createElement:()=>({getContext:()=>ctx})},
  })){
    const original=Object.getOwnPropertyDescriptor(globalThis,k);
    t.after(()=>{if(original)Object.defineProperty(globalThis,k,original);else delete globalThis[k];});
    globalThis[k]=v;
  }
  const env={px:u=>1000*u,py:v=>535*v,U:535,t:0,reduced:true,rawFire:true};
  for(let i=0;i<3;i++)drawPotSoul(ctx,POTS.asia,i,env,()=>frames.push('soul'));
  assert.equal(reads,0);
  assert.equal(frames.filter(s=>s.includes('fx-fire-flame-')).length,27);
  assert.equal(frames.filter(s=>s.includes('fx-fire-embers')).length,15);
  assert.equal(frames.filter(s=>s==='soul').length,3);
});

// Claudy, 23 Dec: a lamp cut together with the pillar or fence behind it must never end up under Yama's feet.
test('IZ2a feet never stand on the glass of a lamp that shares a cut with the solid behind it',()=>{
  const plan=k=>roomBlockout('asia',k,asiaRooms[k].image,'?blockout=1');
  const p=plan('tarang');
  for(const x of [612,618,386,392])for(const y of [459,460,461])assert.equal(p.inside(x/1000,(y+.5)/535),false,`lamp ${x},${y}`);
  assert.equal(p.inside(.612,450.5/535),true);assert.equal(p.inside(.65,460.5/535),true);
  for(const y of [304,305])assert.equal(plan('krata').inside(.675,(y+.5)/535),false,`rear lamp ${y}`);
});
