import './helpers/old-town.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {setup,walk,art} from './helpers/m2-map.mjs';
import * as L from '../src/town-layout.js?v=k1d';
import {TOWN_OWNER_MASK_META} from '../src/town-owner-walkmask-asia.js';
import * as N3 from '../src/town-asia-n3.js';
import {townPropArt,addTownSceneryLayers} from '../src/town-scenery.js?v=k1d';
import {townSkinArt} from '../src/zone-skin.js';
const source=JSON.parse(readFileSync(new URL('./fixtures/z2-asia-trees-source.json',import.meta.url)));
// The real image loader must receive onerror for deliberately absent optional sprites.
const RealImage=globalThis.Image;
globalThis.Image=class extends RealImage {
  set src(src){if(existsSync(new URL('../'+src,import.meta.url)))super.src=src;else this.onerror?.();}
  get src(){return super.src;}
};

test('Z2: owner mask loads as one four-connected component and disables Zone 1 patches',()=>{
  setup('asia');
  assert.equal(L.TOWN_ZONE_LAYOUT.asia.patches,false);
  assert.equal(TOWN_OWNER_MASK_META.source_sha256,'cae690cd67ed29d6105f768e08abaa1077c6a58922bb7f5a9de2bbdc0ade9acf');
  assert.equal(TOWN_OWNER_MASK_META.dilate,0);
  const {data,cols,rows}=L.TOWN_WALK_MASK;
  assert.equal(data.reduce((a,b)=>a+b,0),28770);
  const start=data.findIndex(x=>x),seen=new Set([start]),q=[start];
  for(let h=0;h<q.length;h++){
    const c=q[h],x=c%cols,y=c/cols|0;
    for(const n of [x?c-1:-1,x+1<cols?c+1:-1,y?c-cols:-1,y+1<rows?c+cols:-1])
      if(n>=0&&data[n]&&!seen.has(n)){seen.add(n);q.push(n);}
  }
  assert.equal(seen.size,TOWN_OWNER_MASK_META.walkable_cells);
  assert.equal(L.townFloorAt(1402,466),false,'old upper-bridge patch stays closed under the new mask');
});

test('Z2 + N3: the 29 owner feet of Z2-CODE minus the ones the 9 photos of 4 Dec move, plus the 56 photo marks; kinds, scale and solid roots; no inherited trees',()=>{
  setup('asia');
  const trees=L.TOWN_PROP_SITES.filter(p=>p.kind==='tree');
  assert.equal(source.length,29);
  // e6, e8 รอบ 2: ตัด asia-tree-19 กับ asia-n3-tree-38 เพิ่มจากสี่ต้นของ FB11
  const gone=['asia-tree-18','asia-tree-19','asia-n3-tree-15','asia-n3-tree-33','asia-n3-tree-36','asia-n3-tree-38'];
  assert.deepEqual([...N3.ASIA_FB11_GONE].sort(),gone.sort());
  for(const id of gone) assert.ok(!trees.some(p=>p.id===id),id);
  const kept=source.map((s,i)=>[s,i]).filter(([,i])=>!N3.ASIA_N3_REPLACED_OLD.includes(i)&&!N3.ASIA_FB11_GONE.includes('asia-tree-'+i));
  const marks=N3.ASIA_N3_TREES.map((m,i)=>[{...m,...N3.ASIA_FB11_MOVED['asia-n3-tree-'+i]},i]).filter(([,i])=>!N3.ASIA_FB11_GONE.includes('asia-n3-tree-'+i));
  assert.equal(trees.length,kept.length+marks.length);
  assert.equal(N3.ASIA_N3_TREES.length,56);
  const keys={green:'town-tree-th',red:'town-tree-red-th',white:'town-tree-snow-th',teal:'town-tree-willow'};
  for(const [j,[src,i]] of kept.entries()){
    const p=trees[j];
    assert.deepEqual([p.x,p.y],[src.x*3840,src.y*2560],p.id);
    assert.equal(p.id,'asia-tree-'+i);
    assert.equal(p.treeKind,src.kind);assert.equal(p.key,keys[src.kind]);
    assert.equal(p.w,160*(src.big?1.4:1));assert.equal(p.on_walk,src.on_walk);
    assert.deepEqual([p.rx,p.ry],[16,11]);assert.equal(walk.canWalk(p.x,p.y),false,p.id);
  }
  for(const [j,[m,i]] of marks.entries()){
    const p=trees[kept.length+j];
    assert.equal(p.id,'asia-n3-tree-'+i);
    assert.deepEqual([p.x,p.y],[m.x,m.y],p.id);assert.equal(p.treeKind,m.kind);assert.equal(p.key,keys[m.kind]);assert.equal(p.w,160);
    assert.deepEqual([p.rx,p.ry],[16,11]);
  }
  const depths=[];
  addTownSceneryLayers((depth)=>depths.push(depth),{},null,null,null,{},0,null,true,()=>null);
  assert.deepEqual(depths,L.TOWN_PROP_SITES.map(p=>p.y),'every tree uses its actual foot in the shared depth queue');
});

test('Z2: optional willow files fall back; cold pine primary through the actual image loader; ready primary wins',()=>{
  setup('asia');art.bindZone(()=> 'asia');
  for(const kind of ['white','teal']){
    const p=L.TOWN_PROP_SITES.find(p=>p.treeKind===kind);
    const primary=townSkinArt('asia',p.key),fallback=townSkinArt('asia',p.fallbackKey);
    assert.ok(existsSync(new URL('../'+fallback,import.meta.url)));
    const image=townPropArt(p,null,null,art.img);
    assert.equal(image.src,existsSync(new URL('../'+primary,import.meta.url))?primary:fallback);
    const ready={src:primary,naturalWidth:100,naturalHeight:100};
    assert.equal(townPropArt(p,null,null,key=>key===p.key?ready:null),ready);
  }
});

test('Z2 + N3: owner house and station changes are local to Asia and restore on return',()=>{
  setup('th');
  const snap=()=>structuredClone([L.TOWN_STATION_SITES,L.TOWN_DAIS,L.TOWN_HOUSE_SITES,L.TOWN_PROP_SITES.filter(p=>['lamp','torch'].includes(p.kind))]);
  const zone1=snap();
  // G1 (owner 19 Nov): Zone 1 has its own sizes now; zones 2-4 keep the layout they always shared (th:{} = the base)
  L.applyTownZoneLayout('th',{th:{}},true);const baseline=snap();L.applyTownZoneLayout('th',L.TOWN_ZONE_LAYOUT,true);
  setup('asia');const asia=snap();assert.equal(L.townPathCell(),8);
  assert.deepEqual(asia[1],baseline[1],'dais');assert.deepEqual(asia[3],baseline[3],'lamps and torches');
  for(const [k,s] of Object.entries(baseline[0]))
    if(N3.ASIA_N3_STATIONS[k]){assert.equal(asia[0][k].bx,N3.ASIA_N3_STATIONS[k].bx,k);assert.equal(asia[0][k].by,N3.ASIA_N3_STATIONS[k].by,k);
      assert.ok(Math.abs(asia[0][k].bw/s.bw-N3.ASIA_N3_STATIONS[k].k)<1e-9,k+' one uniform scale');assert.ok(Math.abs(asia[0][k].mapScale/s.mapScale-N3.ASIA_N3_STATIONS[k].k)<1e-9,k+' sprite scale follows');}
    else assert.deepEqual(asia[0][k],s,k+' unframed station is unchanged');
  // e17 รอบ 2: หมุนเฉพาะช่อง 7 และขยายตามกรอบที่กำหนด
  assert.deepEqual(N3.ASIA_N3_HOUSES[7],{x:2331,y:1588,w:229});
  baseline[2].forEach((h,i)=>{
    const n=N3.ASIA_N3_HOUSES[i];
    if(n){assert.deepEqual([asia[2][i].x,asia[2][i].y,asia[2][i].w],[n.x,n.y,n.w],'house '+i);assert.equal(asia[2][i].key,h.key);assert.equal(asia[2][i].flip,i===7?!h.flip:h.flip,'flip '+i);}
    else assert.deepEqual(asia[2][i],h,'house '+i+' unframed is unchanged');
  });
  setup('th');assert.deepEqual(snap(),zone1);assert.equal(L.townPathCell(),16);
});

test('Z2: actual 8-unit routes reach spawn, exits, NPCs and station/sign anchors with every building built',()=>{
  const {spawn}=setup('asia');
  assert.deepEqual(walk.walkGridSize(),{cols:480,rows:320});
  const anchors=[['spawn',spawn],...Object.entries(L.TOWN_ENTRY),...Object.entries(L.TOWN_CREW),
    ['harbour',L.TOWN_SPOTS.ferry.from],['frontier',L.TOWN_ENTRY.gate],['guard',L.TOWN_GUARD_POST],
    ['challenge',L.TOWN_CHALLENGE],['merchant',[L.TOWN_MERCHANT.x,L.TOWN_MERCHANT.y]],
    ...Object.entries(L.TOWN_STATION_SITES).map(([k,p])=>['station/sign:'+k,[p.x,p.y]])];
  for(const [key,target] of anchors){
    assert.equal(L.townFloorAt(...target),true,key+' floor');assert.equal(walk.canWalk(...target),true,key+' collision');
    const path=walk.findPath(...spawn,...target);
    assert.deepEqual(path?.at(-1),target,key+' exact arrival (nearest reachable fallback is insufficient)');
    let from=spawn;
    for(const to of path){
      const n=Math.ceil(Math.hypot(to[0]-from[0],to[1]-from[1]));
      for(let i=1;i<=n;i++)assert.equal(walk.canWalk(from[0]+(to[0]-from[0])*i/n,from[1]+(to[1]-from[1])*i/n),true,key+' continuous path');
      from=to;
    }
  }
});

test('Z2: on-walk tree roots force a real detour without crossing the trunk',()=>{
  setup('asia');
  const p=L.TOWN_PROP_SITES.find(p=>p.id==='asia-tree-2');
  const from=[p.x-25,p.y],to=[p.x+25,p.y];
  assert.equal(walk.canWalk(...from),true);assert.equal(walk.canWalk(...to),true);
  assert.equal(walk.clearLine(from,to),false);
  const path=walk.findPath(...from,...to);assert.ok(path.length>1);assert.deepEqual(path.at(-1),to);
  let a=from;
  for(const b of path){const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1]));for(let i=1;i<=n;i++)assert.equal(walk.canWalk(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n),true);a=b;}
});
