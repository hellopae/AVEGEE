import test from 'node:test';
import assert from 'node:assert/strict';
import {routeRow} from '../src/route-geometry.js';
import {createFrontierNavigation,frontierGate} from '../src/dungeon-navigation.js';

const routes={
  'th:asia':[[960,720],[1040,760],[1300,830]],
  'asia:west':[[960,720],[1040,720],[1300,800]],
  'west:cyberhell':[[960,720],[1040,740],[1300,830]],
};
const pixel=([x,y])=>[(x+.5)/1672,(y+.5)/941];
function place(g,p){g.zoneTravel.active.position={x:p[0],y:p[1]};}
function setup(id,checkpoint){
  const zone=id.split(':')[0];
  const cleared=Array.from({length:checkpoint},(_,i)=>id+':'+i);
  return {zone,bossCleared:{[zone]:true},zoneTravel:{active:{route:id,checkpoint,cleared,attempt:0}}};
}

// Independent four-neighbour flood. Count each boundary pixel once, but
// exercise every directed crossing, including the corners of stair steps.
function survey(view,id,k,cp){
  const nav=view.dungeonNavigation(id),{cols,rows,cells,cellProgress}=nav;
  const limit=cp-view.DUNGEON_GATE_GAP,post=view.dungeonPoint(cp,id);
  const g=setup(id,k),start=nav.index(view.dungeonPoint(0,id));
  const seen=new Uint8Array(cells.length),queue=new Int32Array(cells.length);
  let tail=1,edges=0,far=0,bank=false,tangent=false;
  seen[start]=1;queue[0]=start;
  for(let h=0;h<tail;h++){
    const i=queue[h],x=i%cols;
    let edge=false;
    for(const j of [x?i-1:-1,x<cols-1?i+1:-1,i-cols,i+cols]){
      if(!cells[j]||seen[j])continue;
      if(cellProgress[j]<=limit){seen[j]=1;queue[tail++]=j;continue;}
      const from=nav.point(i),to=nav.point(j);
      if(!edge){
        edges++;edge=true;
        if(k===2)assert.equal(x,routeRow(id).exitCut[0]-1);
        if(Math.hypot(from[0]-post[0],from[1]-post[1])>.06)far++;
      }
      const heading=[j%cols-x,Math.floor(j/cols)-Math.floor(i/cols)];
      for(const input of [heading,heading.map(v=>v*36),null]){
        const path=input?null:view.dungeonPath(from,to,id,limit);
        const step=view.dungeonWalkStep(from,input,path,16,id,limit);
        assert.equal(step.gateTarget,j);
        assert.equal(nav.index(step.position),i);
        place(g,step.position);
        const motion={from,heading:input,...step};
        assert.equal(view.dungeonAutoEncounter(g,step.position,0,motion)?.checkpoint,k);
        assert.ok(view.dungeonAtCheckpoint(g,k));
        assert.ok(view.dungeonChaseReach(g));
        if(id==='th:asia'&&k===2){
          const locked={...g,bossCleared:{},zoneEvents:{th:{frontierBreach:'cleared'}}};
          assert.equal(view.dungeonAutoEncounter(locked,step.position,0,motion),null);
          assert.equal(view.dungeonAtCheckpoint(locked,k),false);
        }
      }
      for(const delta of [-1,1,-cols,cols]){
        const q=i+delta;
        if(!cells[q]?bank:tangent||!nav.gateEdge(nav.point(q),limit))continue;
        const dir=[q%cols-x,Math.floor(q/cols)-Math.floor(i/cols)];
        const step=view.dungeonWalkStep(from,dir,null,10,id,limit);
        assert.equal(step.gateTarget,undefined);
        // A rail or a walk along the line is no gate contact: only the ordinary "walks toward an enemy within reach" rule may open a fight.
        const met=view.dungeonAutoEncounter(g,step.position,0,{from,heading:dir,...step});
        if(k===2)assert.ok(!met||met.patrol);
        else if(met&&!met.patrol){
          const vx=met.position[0]-step.position[0],vy=met.position[1]-step.position[1];
          assert.ok(Math.hypot(vx,vy)<=.06&&dir[0]*vx+dir[1]*vy>0);
        }
        if(cells[q])tangent=true;else bank=true;
      }
    }
  }
  assert.ok(edges&&bank&&tangent);
  return far+'/'+edges;
}

for(const blockout of [0,1])test('WK2 reachable crossings, taps, followers and saves, blockout='+blockout,async t=>{
  globalThis.location={search:'?blockout='+blockout,protocol:'file:',href:'file:///'};
  globalThis.Image=class {async decode(){}};
  const view=await import('../src/dungeon-view.js?'+(blockout?'l5':'wk2-normal'));
  for(const [id,points] of Object.entries(routes)){
    const original=view.dungeonNavigation(id);
    await view.prepareDungeonRoute(id);
    const nav=view.dungeonNavigation(id);
    if(blockout&&id!=='th:asia')assert.notEqual(nav,original);
    const cps=view.dungeonCheckpointProgress(id),limit=cps[2]-view.DUNGEON_GATE_GAP;
    t.diagnostic(id+' outside .06 / edges '+cps.map((cp,k)=>survey(view,id,k,cp)).join(', '));
    const [a,b,exit]=points.map(pixel),start=view.dungeonPoint(0,id);
    for(const p of [a,b]){
      assert.deepEqual(view.dungeonPath(start,p,id,limit).at(-1),p);
      assert.deepEqual(view.dungeonSnap(p,id,limit),p);
    }
    const nira=view.dungeonFollowerRest(b,id,limit);
    const guide=view.dungeonGuideRest(b,nira,exit,id,limit);
    for(const p of [nira,guide,view.dungeonSnap(exit,id,limit)]){
      assert.ok(nav.walkable(p,limit));
      assert.ok(nav.walkable(view.dungeonFollowStep(p,[a,b],b,.025,.003,id,limit),limit));
    }
    assert.equal(nav.walkable(exit,limit),false);
    assert.deepEqual(nav.path(start,exit,limit),[]);
    assert.deepEqual(view.dungeonPath(start,exit,id,1).at(-1),exit);
    const path=view.dungeonPath(b,exit,id,limit);
    let step={position:b};
    for(let i=0;i<500&&path.length;i++)step=view.dungeonWalkStep(step.position,null,path,50,id,limit);
    assert.ok(nav.gateEdge(step.position,limit,step.gateTarget));
    assert.ok(Number.isInteger(step.gateTarget));
    if(blockout){
      const {createGame}=await import('../src/game.js');
      const g=Object.assign(createGame(),setup(id,2),{save(){},onChange(){}});
      for(const p of [start,b]){
        place(g,p);
        assert.equal(g.startDungeonEncounter(2),null);
        assert.equal(g.startDungeonEncounter({chased:true}),null);
      }
      place(g,step.position);
      assert.ok(g.startDungeonEncounter(2)?.dungeonToken);
      assert.equal(g.zoneTravel.active.pendingIndex,2);
    }
  }
});

test('WK2 worker transfers the same gate and mask as the local builder',async()=>{
  const row=routeRow('asia:west'),gate=frontierGate(row);
  const local=createFrontierNavigation(row.walkMask,row.corridor,6,null,null,gate);
  let grid;
  globalThis.self={postMessage(value,transfer){grid=structuredClone(value,{transfer});}};
  await import('../src/dungeon-navigation-worker.js');
  self.onmessage({data:{mask:row.walkMask,corridor:row.corridor,footprint:6,gate}});
  assert.deepEqual(grid.cells,local.cells);
  assert.deepEqual(grid.cellProgress,local.cellProgress);
});

test('WK2 an enemy beside a rail is still met while Yama brushes the rail',async()=>{
  globalThis.location={search:'?blockout=0',protocol:'file:',href:'file:///'};
  const view=await import('../src/dungeon-view.js?wk2-normal');
  let brushed=0;
  for(const id of Object.keys(routes))for(let k=0;k<2;k++){
    const g=setup(id,k),nav=view.dungeonNavigation(id),limit=view.dungeonCheckpointProgress(id)[k]-view.DUNGEON_GATE_GAP;
    const foe=view.dungeonEnemyPositions(g,0).find(e=>e.checkpoint===k);
    for(let i=0;i<nav.cells.length;i++){
      if(!nav.cells[i]||nav.cellProgress[i]>limit)continue;
      const from=nav.point(i),d=Math.hypot(foe.position[0]-from[0],foe.position[1]-from[1]);
      if(d>.05)continue;
      for(const heading of [[1,1],[1,-1],[-1,1],[-1,-1]]){
        if(heading[0]*(foe.position[0]-from[0])+heading[1]*(foe.position[1]-from[1])<=.01)continue;
        const step=view.dungeonWalkStep(from,heading,null,16,id,limit);
        if(!step.bank)continue;
        const v=[foe.position[0]-step.position[0],foe.position[1]-step.position[1]];
        if(Math.hypot(...v)>.06||heading[0]*v[0]+heading[1]*v[1]<=0)continue;
        brushed++;assert.ok(view.dungeonAutoEncounter(g,step.position,0,{from,heading,gateTarget:step.gateTarget}));
      }
    }
  }
  assert.ok(brushed>0);
});

// Owner, 2 Jan 2027: check the walkable floor of all three borders. A blocked spot with floor all round it must have something drawn on it.
test('WK2 the only blocked islands on the three border roads are the pavilion columns and the two trees',async()=>{
  globalThis.location={search:'?blockout=1',protocol:'file:',href:'file:///'};
  globalThis.Image=class {async decode(){}};
  const view=await import('../src/dungeon-view.js?l5');
  const drawn={
    'th:asia':[[527,579],[556,562],[570,588]],   // three free-standing columns of the rest pavilion
    'asia:west':[],
    'west:cyberhell':[[381,335],[423,338]],      // tree-27 and tree-28
  };
  for(const [id,expected] of Object.entries(drawn)){
    await view.prepareDungeonRoute(id);
    const {cols,rows,cells}=view.dungeonNavigation(id),seen=new Uint8Array(cells.length),found=[];
    for(let s=0;s<cells.length;s++){
      if(cells[s]||seen[s])continue;
      const queue=[s];seen[s]=1;let sx=0,sy=0,border=false;
      for(let h=0;h<queue.length;h++){
        const i=queue[h],x=i%cols,y=Math.floor(i/cols);sx+=x;sy+=y;
        if(!x||!y||x===cols-1||y===rows-1)border=true;
        for(const j of [x?i-1:-1,x<cols-1?i+1:-1,i-cols,i+cols])if(j>=0&&j<cells.length&&!cells[j]&&!seen[j]){seen[j]=1;queue.push(j);}
      }
      if(!border)found.push([Math.floor(sx/queue.length),Math.floor(sy/queue.length)]);
    }
    assert.deepEqual(found.sort((a,b)=>a[0]-b[0]),expected,id);
  }
});
