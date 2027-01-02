import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {routeRow} from '../src/route-geometry.js';
import {initializeZoneTravel,beginDungeon} from '../src/zone-travel.js';
import {baked,cover} from '../src/route-blockout/west-cyberhell-baked.js';
import {westCyberhell} from '../src/route-blockout/west-cyberhell.js';
import {mesh} from '../src/route-blockout/mesh.js';
import {heroSilhouette} from '../src/route-blockout/layout.js';
import {prepareCyberhell} from '../src/route-blockout/west-cyberhell-view.js';

const id='west:cyberhell',row=routeRow(id),baseline=structuredClone(row),start=row.corridor[0];
const plain=await import('../src/dungeon-view.js');
const old=plain.dungeonNavigation(id);
const decoded=[];
const view=await import('../src/dungeon-view.js?b34a');
const game={zone:'west',bossCleared:{west:true},zoneSave:{},zoneEvents:{}};
initializeZoneTravel(game);
assert.ok(beginDungeon(game,'cyberhell'));
async function withImages(search,fn){
  const {location,Image}=globalThis;
  globalThis.location={search};
  globalThis.Image=class {async decode(){decoded.push(this.src);}};
  try{return await fn();}
  finally{
    for(const [k,v] of Object.entries({location,Image})){
      if(v===undefined)delete globalThis[k];else globalThis[k]=v;
    }
  }
}
for(const flag of ['','?blockout=0','?blockout=true']){
  await withImages(flag,()=>assert.equal(view.prepareDungeonRoute(id),null));
}
const before=view.dungeonNavigation(id);
await withImages('?blockout=1',async()=>{
  assert.deepEqual(decoded,[]);
  const load=view.dungeonSceneLoad(game);
  assert.equal(typeof load,'function');
  const one=view.prepareDungeonRoute(id);
  assert.equal(view.prepareDungeonRoute(id),one);
  await one;
  assert.equal(view.prepareDungeonRoute(id),null);
  assert.deepEqual(decoded,[baked.atlas]);
});
const nav=view.dungeonNavigation(id),{cols,rows}=nav;
const pt=(x,y)=>[x/cols,y/rows];
const {solids}=mesh(westCyberhell);
const {layout}=await withImages('?blockout=1',()=>prepareCyberhell(row,old));

test('B34a loads on entry only, preserves owner layout, snow, progress and other routes',()=>{
  assert.deepEqual(row,baseline);
  assert.deepEqual(before.cells,old.cells);
  assert.equal(plain.dungeonNavigation(id),old);
  assert.equal(layout.scenery.tiles,row.scenery.tiles);
  assert.equal(layout.scenery.layers,row.scenery.layers);
  const moved=layout.scenery.backdrop;
  assert.deepEqual(baked.windows.map(w=>w.bounds),[[0,0,1672,941]]);
  assert.equal(moved.size,31);
  for(const p of row.scenery.layers)assert.ok(moved.has(p),p.src);
  for(const key of ['asia:west','th:asia']){
    assert.deepEqual(view.dungeonNavigation(key).cells,plain.dungeonNavigation(key).cells);
  }
  let changed=0;
  for(let i=0;i<nav.cells.length;i++){
    const x=i%cols,y=Math.floor(i/cols);
    if(old.cells[i]!==nav.cells[i]){
      assert.ok(westCyberhell.windows.some(([l,t,r,b])=>x>=l&&x<r&&y>=t&&y<b),[x,y].join());
      changed++;
    }
    if(nav.cells[i])assert.ok(Number.isFinite(nav.cellProgress[i]));
    if(x%4||y%4)continue;
    assert.equal(layout.snowFloor(x+.5,y+.5),!!old.cells[i]);
    if(old.cells[i]&&nav.cells[i])assert.equal(layout.weatherProgress(nav.point(i)),old.cellProgress[i]);
  }
  assert.ok(changed>5000);
  const queue=[nav.index(start)],seen=new Uint8Array(nav.cells.length);
  seen[queue[0]]=1;
  for(const i of queue)for(const j of [i-1,i+1,i-cols,i+cols]){
    if(!nav.cells[j]||seen[j]||Math.abs(i%cols-j%cols)>1)continue;
    seen[j]=1;queue.push(j);
  }
  assert.deepEqual(seen,nav.cells);
  for(const y of [330,339,347,355])assert.ok(nav.clear(pt(962,y),pt(1015,y)));
  // Former crossings of the hand-off, including the sloping tower shoulder.
  for(const x of [980,1004,1062]){
    const edges=u=>Array.from({length:125},(_,i)=>310+i).filter(y=>nav.cells[y*cols+u]);
    const a=edges(x-1),b=edges(x);
    for(const i of [0,-1])assert.ok(Math.abs(a.at(i)-b.at(i))<=2,[x,i].join());
  }
});

function inside(x,y,polygon){
  let hit=false;
  for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){
    const [a,b]=polygon[i],[c,d]=polygon[j];
    if((b>y)!==(d>y)&&x<a+(c-a)*(y-b)/(d-b))hit=!hit;
  }
  return hit;
}
test('B34a every fourth floor cell clears all solid bases with the full 12 × 6 foot',()=>{
  const bases=solids.flatMap(o=>o.bases);
  let samples=0;
  for(const [l,t,r,b] of westCyberhell.windows)for(let y=t+.5;y<b;y+=4){
    const band=bases.filter(poly=>poly.some(p=>p[1]>=y-3)&&poly.some(p=>p[1]<=y+3));
    for(let x=l+.5;x<r;x+=4){
      if(!nav.walkable(pt(x,y)))continue;
      samples++;
      assert.ok(westCyberhell.floors.some(f=>inside(x,y,f.polygon)),[x,y].join());
      for(const base of band){
        if(base.every(p=>p[0]<x-6)||base.every(p=>p[0]>x+6))continue;
        // Remaining separating axes of the convex base and foot rectangle.
        assert.ok(base.some(([a,b],i)=>{
          const [c,d]=base[(i+1)%base.length],u=d-b,v=a-c;
          const dist=u*(x-a)+v*(y-b),radius=6*Math.abs(u)+3*Math.abs(v);
          return Math.abs(dist)>=radius&&base.every(([l,t])=>dist*((l-a)*u+(t-b)*v)<=0);
        }),[x,y,JSON.stringify(base)].join());
      }
    }
  }
  assert.ok(samples>4000);
  for(const {id,at,footprint,rings} of westCyberhell.posts){
    if(rings?.length&&!footprint)assert.ok(!nav.walkable(pt(...at)),id);
  }
});

function walk(from,to,limit=1){
  const path=view.dungeonPath(from,to,id,limit);
  assert.ok(path.length,`no path ${from} to ${to}`);
  for(const target of path){
    assert.ok(nav.clear(from,target,limit));
    from=nav.move(from,target,limit);
    assert.deepEqual(from,target);
  }
  assert.deepEqual(from,to);
}

test('B34a a free approach reaches the base with room for both feet',()=>{
  const north=new Set(['castle-bank','bend-bank','basin-bank','pavilion-arcade',
    'ring-north','stair-outside','stair-west','stair-landing','viaduct-bank','shop-west','turn-bank','turn-outside',
    'descent-bank','arena-west','arena-east','lava-bank','portal-west']);
  const obstacles=solids.flatMap(o=>o.line?[]:o.bases);
  let samples=0;
  for(const {id,line,thickness} of westCyberhell.rails){
    const side=north.has(id)?1:-1;
    // Include both ends of the foot and any bend under it.
    const height=x=>{
      if(x<=line[0][0])return line[0][1];
      const i=line.findIndex(([u])=>u>=x);
      const [a,b]=line[i-1],[c,d]=line[i];
      return b+(x-a)*(d-b)/(c-a);
    };
    for(let x=line[0][0]+6.5;x<line.at(-1)[0]-6;x+=4){
      const ys=[height(x-6.5),height(x+6.5),...line.filter(([u])=>Math.abs(u-x)<6.5).map(p=>p[1])];
      const edge=(side>0?Math.max(...ys):Math.min(...ys))+side*(3+thickness/2);
      const y=Math.floor(edge+side*1.5)+.5;
      // Columns, tree trunks and the far side of a switchback can narrow the lane.
      if(obstacles.some(poly=>poly.some(p=>p[0]>=x-7)&&poly.some(p=>p[0]<=x+7)&&
          poly.some(p=>p[1]>=y-4)&&poly.some(p=>p[1]<=y+4)))continue;
      if(!nav.walkable(pt(x,y+side*2)))continue;
      assert.ok(nav.walkable(pt(x,y)),[id,x,y].join());
      assert.ok(!nav.walkable(pt(x,edge-side)),[id,x,edge].join());
      samples++;
    }
  }
  assert.ok(samples>120);
});

test('B34a gate, pavilion, camp, checkpoints, patrols and followers have return paths',()=>{
  const [gate0,gate1,gate2]=view.dungeonCheckpointProgress(id);
  for(const [limit,targets] of [
    [gate0-view.DUNGEON_GATE_GAP,[pt(177,153),view.dungeonGuideAnchor(game),
      row.restPavilion.position,row.restPavilion.companion]],
    [gate1-view.DUNGEON_GATE_GAP,[row.corridor[row.checkpointVertex[0]],row.challengeCamp.position,[.5411,.1740],
      row.merchantHouse.position,[.7803,.3413],pt(1315,317)]],
    [gate2-view.DUNGEON_GATE_GAP,[row.corridor[row.checkpointVertex[1]],pt(1130,620)]],
    [1,[row.corridor[row.checkpointVertex[2]],row.colosseum.position,[.5142,.6879],pt(859,638),pt(1530,731)]]
  ]){
    for(const p of targets){
      walk(start,p,limit);
      walk(p,start,limit);
    }
  }
  const enemies=view.dungeonEnemyPositions(game);
  assert.deepEqual(enemies.map(e=>e.id),[0,1,2,...Array.from({length:6},(_,i)=>'patrol:'+i)].map(v=>id+':'+v));
  const anchors=[view.dungeonGuideAnchor(game),row.restPavilion.position,row.restPavilion.companion,
    row.challengeCamp.position,[.5411,.1740],...row.checkpointVertex.map(i=>row.corridor[i]),
    ...enemies.map(e=>e.anchor),row.merchantHouse.position,row.colosseum.position,
    row.corridor.at(-1),pt(177,153),pt(990,341)];
  for(let i=1;i<row.corridor.length;i++)assert.ok(nav.clear(row.corridor[i-1],row.corridor[i]),String(i));
  for(const a of anchors){
    assert.ok(nav.walkable(a),String(a));walk(start,a);walk(a,start);
    const follower=view.dungeonFollowerRest(a,id);
    const guide=view.dungeonGuideRest(a,follower,a,id);
    for(const p of [follower,guide]){
      assert.ok(nav.walkable(p));walk(a,p);walk(p,a);
    }
  }
  for(let t=0;t<60000;t+=333){
    for(const enemy of view.dungeonEnemyPositions(game,t))assert.ok(nav.clear(enemy.anchor,enemy.position),enemy.id);
  }
  for(const progress of view.dungeonCheckpointProgress(id)){
    const gate=view.dungeonPoint(progress,id),limit=progress-view.DUNGEON_GATE_GAP;
    const near=nav.snap(gate,limit);
    assert.ok(Math.hypot(gate[0]-near[0],gate[1]-near[1])<.045);
    const third=progress===view.dungeonCheckpointProgress(id)[2];
    assert.equal(nav.walkable(gate,limit),third);
    assert.ok(!nav.walkable(row.corridor.at(-1),limit));
    walk(start,near,limit);walk(near,start,limit);
  }
});

test('B34a failed atlas decode leaves navigation intact and can be retried',async()=>{
  const fallback=await import('../src/dungeon-view.js?b34-failed');
  const original=fallback.dungeonNavigation(id);
  await withImages('?blockout=1',async()=>{
    const warn=console.warn,Image=globalThis.Image;
    let error;
    try{
      console.warn=(message,reason)=>{error=reason};
      globalThis.Image=class {async decode(){throw new Error('unavailable');}};
      await fallback.prepareDungeonRoute(id);
    }finally{
      console.warn=warn;
      globalThis.Image=Image;
    }
    assert.equal(error?.message,'unavailable');
    assert.equal(fallback.dungeonNavigation(id),original);
    await fallback.prepareDungeonRoute(id);
    assert.deepEqual(fallback.dungeonNavigation(id).cells,nav.cells);
  });
  await withImages('',()=>{
    assert.equal(fallback.prepareDungeonRoute(id),null);
    assert.deepEqual(fallback.dungeonNavigation(id).cells,original.cells);
  });
});

test('B34a Nira and HOME-67 follow the entire road and every side branch in both directions',()=>{
  const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  const [first,second]=view.dungeonCheckpointProgress(id).map(p=>p-view.DUNGEON_GATE_GAP);
  for(const [goal,limit] of [[row.restPavilion.position,first],[row.challengeCamp.position,second],
    [row.merchantHouse.position,second],[row.colosseum.position,1],[pt(1530,731),1],[row.corridor.at(-1),1]]){
    for(const [from,to] of [[start,goal],[goal,start]]){
      let hero=from,nira=view.dungeonFollowerRest(from,id,limit);
      let guide=view.dungeonGuideRest(hero,nira,hero,id,limit);
      const trail=[];
      if(from===goal){
        assert.ok(distance(hero,nira)>=.02&&distance(hero,nira)<.03);
        assert.ok(distance(hero,guide)>=.018&&distance(hero,guide)<=.056);
        assert.ok(distance(nira,guide)>=.018);
      }
      function follow(p,gap){
        const q=view.dungeonFollowStep(p,trail,hero,gap,.003,id,limit);
        assert.ok(nav.clear(p,q,limit));
        return q;
      }
      for(const next of nav.path(from,to,limit)){
        const a=hero,steps=Math.ceil(distance(a,next)/.0013);
        for(let j=1;j<=steps;j++){
          trail.push(hero);
          hero=a.map((v,k)=>v+(next[k]-v)*j/steps);
          nira=follow(nira,.025);
          guide=follow(guide,.055);
        }
      }
      assert.ok(distance(hero,to)<1e-8);
      assert.ok(distance(nira,to)<=.03&&distance(guide,to)<=.06);
    }
  }
});

test('B34a both stairways admit outer and inner lanes, with no shortcut across the arcade',()=>{
  for(let x=167;x<=188;x++)assert.ok(nav.clear(pt(x,153),pt(x,181)),String(x));
  for(const [y,l,r] of [[204,954,982],[214,963,1000],[230,996,1023],[240,1014,1038],
    [250,1022,1045],[260,1024,1042],[270,1022,1044],[280,1011,1035],[290,1003,1022],
    [300,995,1017],[310,995,1016]]){
    assert.ok(nav.clear(pt(l,y),pt(r,y)),String(y));
    assert.ok(nav.clear(pt(r,y),pt(l,y)));
  }
  assert.ok(!nav.clear(row.challengeCamp.position,pt(905,330)));
  for(const x of [860,890,922,944,965])assert.ok(!nav.walkable(pt(x,247)));
});

test('B34b both jambs leave the full stair lanes open, including the shop threshold',()=>{
  for(const [left,right,top,bottom] of [[1304,1320,316,325],[840,878,637,662],[1512,1553,728,766]]){
    for(let x=left+.5;x<right+1;x++){
      assert.ok(nav.clear(pt(x,top),pt(x,bottom)),[x,top].join());
      assert.ok(nav.clear(pt(x,bottom),pt(x,top)));
    }
  }
  for(const [a,b] of [
    [[1210,468],[1210,595]],[[1132,410],[1132,616]],[[1171,622],[1171,777]],
    [[1304,321],[1340,430]],[[1258,380],[1215,383]],[[1490,733],[1484,780]]
  ])assert.ok(!nav.clear(pt(...a),pt(...b)),[a,b].join());
  for(const [x,y] of [[1237,376],[1278,385],[1032,699],[1351,459],[723,683],[1452,745],[1614,785]]){
    assert.ok(!nav.walkable(pt(x,y)),[x,y].join());
  }
});

test('B34a old saves recover to a nearest allowed cell and masonry alone triggers the silhouette',()=>{
  for(const p of [pt(234,240),pt(938,199),pt(420,343),pt(843,395),
    pt(1094,426),pt(1303,598),pt(810,754),pt(1204,859),pt(1549,843)]){
    assert.ok(old.walkable(p)&&!nav.walkable(p),String(p));
    const q=view.dungeonSnap(p,id);
    const d=a=>((a[0]-p[0])*cols)**2+((a[1]-p[1])*rows)**2;
    let best=Infinity;
    for(let i=0;i<nav.cells.length;i++)if(nav.cells[i])best=Math.min(best,d(nav.point(i)));
    assert.equal(d(q),best);assert.ok(nav.walkable(q));
  }
  const alpha=heroSilhouette({heroCover:cover,walkMask:layout.walkMask});
  for(let i=0;i<=4;i++)alpha(pt(234,237),i*50);
  assert.equal(alpha(pt(234,237),250),.55);
  for(let i=6;i<=10;i++)alpha(pt(382,328),i*50);
  assert.equal(alpha(pt(382,328),550),0);
});

test('B34a import map pins both view aliases and all new route modules',()=>{
  const {imports}=JSON.parse(readFileSync('index.html','utf8').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
  assert.equal(imports['./src/dungeon-view.js'],imports['./src/dungeon-view.js?v=l5']);
  for(const path of ['dungeon-view',...['','-view','-baked'].map(s=>'route-blockout/west-cyberhell'+s)]){
    assert.match(imports['./src/'+path+'.js'],/\?v=[^-]+-[^-]+-b34-/);
  }
});

test('B34b the mask atlas takes the cache tag from the renderer',async()=>{
  const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
  const tag=html.match(/west-cyberhell-view\.js(\?v=[^"]+)/)[1];
  assert.ok(html.includes('west-cyberhell-baked.js'+tag));
  const versioned=await import('../src/route-blockout/west-cyberhell-view.js'+tag);
  await withImages('?blockout=1',()=>versioned.prepareCyberhell(row,old));
  assert.equal(decoded.at(-1),baked.atlas+tag);
});
