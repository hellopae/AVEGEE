import test from 'node:test';
import assert from 'node:assert/strict';
import {mesh} from '../src/route-blockout/mesh.js';
import {in2Rooms,roomCuts} from '../src/route-blockout/rooms.js';
import {roomBlockout} from '../src/route-blockout/room-floor.js';
import {WIDE_ROOM_ART,wideStationRoom} from '../src/room-art-assets.js';
import {makeRoom,walkSegmentInside} from '../src/room.js';
import {roomExit} from '../src/proximity.js';
import {LENS_HOLE,mirrorObstacle,nearMirror} from '../src/mirror-charge.js';
import {teaRoom,teaBackground,TEA_SLEEP_MS,TEA_WAKE_MS,RECOVERY_LIE_MS,
  RECOVERY_NIRA_RUN_MS,RECOVERY_NIRA_SAY_MS,niraRunPose} from '../src/tea-recovery.js';
import {teaSeatPoint,TEA_SEAT_COUNT} from '../src/tea-staff-rest.js';
import {polygonContains} from './helpers/room-floor.mjs';

const config=key=>key==='tea'?teaRoom('th'):wideStationRoom('th',key);
const planFor=key=>roomBlockout('th',key,in2Rooms[key].image,'?blockout=1');
const uv=([x,y])=>[x/1000,y/535];

test('IN2 only the exact Thai background with an explicit preview opts in',()=>{
  assert.deepEqual(Object.keys(in2Rooms),['dab','lokan','ngiw','lan','sawan','tarang','krajok','tea']);
  for(const [k,{image}] of Object.entries(in2Rooms)){
    assert.equal(image,k==='tea'?teaBackground('th'):config(k).image);
    for(const zone of ['asia','west','cyberhell'])assert.equal(roomBlockout(zone,k,image,'?blockout=1'),null);
    assert.equal(roomBlockout('th',k,image,'?blockout=0'),null);
    for(const [query,lit] of [['',true],['?light=0',false]]){
      const own=roomBlockout('th',k,image,query);
      assert.deepEqual(own.rows,planFor(k).rows);assert.equal(own.lit,lit);
    }
    assert.equal(roomBlockout('th',k,image+'-other','?blockout=1'),null);
    const off=roomBlockout('th',k,image,'?blockout=1&light=0'),on=planFor(k);
    assert.equal(on.lit,true);
    assert.equal(off.lit,false);
    assert.deepEqual(off.rows,on.rows);
    assert.equal(off.frontDepth,on.frontDepth);
    for(const [id,src] of Object.entries(roomCuts(k))){
      if(id==='front')continue;
      assert.equal(off.layerDepth({src}),Math.max(...mesh(in2Rooms[k]).solids
        .find(o=>o.id===id).bases.flat().map(p=>p[1]))/535);
      const [top,bottom]=on.layerRows[src];
      assert.ok(top>=0&&bottom>top,src);
      assert.deepEqual(on.layerRows[src],off.layerRows[src]);
    }
  }
});

// Footprints block feet. Keep room for a body between adjacent plinths.
const samples={
  dab:{solid:[[820,311],[790,311],[365,264],[465,264],[535,264],[635,264],[280,389]],
    clear:[[820,300],[140,263],[760,300],[820,334],[750,375]]},
  lokan:{solid:[[721,306],[751,307],[792,311],[850,303],[850,318],[922,310],[686,334],[736,308],[769,308]],
    clear:[[820,310],[884,313],[736,324],[769,324],[820,324],[884,324],[850,322]]},
  ngiw:{solid:[[791,307],[791,315],[855,280],[936,300],[736,331],[905,310],[845,361],[170,230]],
    clear:[[791,303],[908,347],[731,298],[791,333],[838,345],[170,246]]},
  lan:{solid:[[740,366],[878,389],[766,313],[746,417],[151,398],[900,411]],
    clear:[[428,430],[755,372],[895,355],[890,395],[480,430],[715,370],[780,420],[800,260],[154,187],[463,194]]},
  sawan:{solid:[[850,335],[750,327],[875,370],[330,240],[558,245],[980,346]],
    clear:[[725,318],[750,339],[710,318],[500,223],[710,339],[875,380]]},
  tarang:{solid:[[225,348],[390,290],[463,290],[538,290],[611,290],
    [763,340],[870,340],[792,391],[906,388]],clear:[[225,354],[830,366],[823,259]]},
  krajok:{solid:[[735,329],[774,329],[795,300],[850,279]],
    clear:[[735,304],[735,352],[802,314],[840,199]]},
  tea:{solid:[[276,217],[290,213],[228,268],[334,265],[736,224]],
    clear:[[276,207],[390,244],[337,207],[736,300],[228,288],[398,244]]},
};

for(const [key,scene] of Object.entries(in2Rooms)){
  const r=config(key),exit=roomExit(key,'th',r);
  const {inside,snap,route,width:w,height:h}=planFor(key);
  test('IN2 '+key+' every cell connects to the entrance and the entire foot clears solid bases',t=>{
    const grid=new Uint8Array(w*h),[rx,ry]=scene.foot;
    let total=0;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const u=(x+.5)/w,v=(y+.5)/h;
      if(!inside(u,v))continue;
      if(key==='krajok'&&(mirrorObstacle(u,v)||polygonContains(LENS_HOLE,[u,v])))assert.fail([x,y].join());
      grid[y*w+x]=1;total++;
    }
    for(const {id,bases} of mesh(scene).solids)for(const base of bases){
      const xs=base.map(p=>p[0]),ys=base.map(p=>p[1]);
      const right=Math.max(...xs),bottom=Math.max(...ys);
      for(let y=Math.min(...ys);y<bottom;y++)for(let x=Math.min(...xs);x<right;x++){
        if(!polygonContains(base,[x,y]))continue;
        for(let j=Math.max(0,y-ry);j<=Math.min(h-1,y+ry);j++)
          for(let i=Math.max(0,x-rx);i<=Math.min(w-1,x+rx);i++)
            if(grid[j*w+i])assert.fail(id+' overlaps foot at '+[i,j]);
      }
    }
    const queue=[];
    function visit(i){if(grid[i]===1){grid[i]=2;queue.push(i);}}
    visit(Math.floor(r.me[1]*h)*w+Math.floor(r.me[0]*w));
    for(let i=0;i<queue.length;i++){
      const a=queue[i];
      if(a%w)visit(a-1);
      if(a%w<w-1)visit(a+1);
      visit(a-w);visit(a+w);
    }
    assert.ok(total>100000);
    assert.equal(queue.length,total);
    t.diagnostic(total+' cells');
    for(const p of samples[key].solid)assert.ok(!inside(...uv(p)),'blocked '+p);
    for(const p of samples[key].clear)assert.ok(inside(...uv(p)),'open '+p);
    for(let y=0;y<=h;y+=19)for(let x=0;x<=w;x+=23)assert.ok(inside(...snap(x/w,y/h)));
  });
  test('IN2 '+key+' action, staff, soul slots, training, stairs and exit remain accessible',()=>{
    const points=[r.me,[exit.x,exit.y],...r.souls];
    const path=(...list)=>list.slice(1).forEach((b,i)=>assert.ok(walkSegmentInside(...list[i],...b,inside),list[i]+' to '+b));
    const routed=(a,b)=>path(a,...route(a,b),b);
    if(key==='tea'){
      points.push(r.wake,r.item,...Array.from({length:TEA_SEAT_COUNT},(_,i)=>teaSeatPoint(i)));
      for(const anchor of [r.bed,r.act]){
        assert.ok(!inside(...anchor));
        const [x,y]=snap(...anchor);
        assert.ok(inside(x,y)&&Math.hypot(x-anchor[0],(y-anchor[1])*.7)<.17);
      }
      for(let t=0;t<=RECOVERY_NIRA_RUN_MS;t++)assert.ok(inside(...niraRunPose(t,r).point));
    }else{
      points.push(r.act,r.crew);
      if(r.training)points.push(r.training);
      const art=WIDE_ROOM_ART.th[key];
      if(art.trainingApproach)points.push(art.trainingApproach);
      if(['sawan','tarang','dab','ngiw'].includes(key))points.push([r.crew[0]+.13,r.crew[1]]);
      if(key==='lokan')points.push([.432,.54]);
      if(key==='ngiw')points.push(art.trainingProp);
      if(key==='dab')routed(r.me,r.practice.approach);
      if(key==='lan'){
        const stair=([x,y])=>[x/858,y/459];
        const west=[[.5,.67],...[ [210,259],[191,209],[132,160] ].map(stair)];
        west.slice(1).forEach((p,i)=>routed(west[i],p));
        path([.5,.67],...[ [385,252],[389,200],[397,167] ].map(stair));
      }
      if(key==='tarang')for(const [x,y] of r.souls){
        path([x,y],[exit.x,exit.y]);
        // Offset soul also projects off the four rear lanterns.
        for(let i=0;i<=200;i++){
          const a=x+(exit.x-x)*i/200-.016,b=y+(exit.y-y)*i/200-.025;
          const [u,v]=snap(a,b);
          assert.ok(inside(u,v)&&Math.hypot((u-a)*w,(v-b)*h)<12);
        }
      }
      if(key==='sawan')routed(r.me,[.78,.72]);
      if(key==='krajok')assert.ok(nearMirror(snap(.735,.615)));
    }
    for(const p of points){
      const [x,y]=snap(...p);
      // Finials at the old guard, training and tea stool positions. Keep
      // all other interaction anchors exact and bound the correction here.
      const moved=[[.71,.78],[.41,.74],[.716,.764],[.65,.8],[.36,.79]].some(
        ([u,v])=>Math.hypot(u-p[0],v-p[1])<1e-8);
      assert.ok(inside(x,y)&&Math.hypot((x-p[0])*w,(y-p[1])*h)<(moved?10:1e-8),'anchor '+p);
    }
    path(r.me,[exit.x,exit.y]);
  });
}

// Use the room renderer and movement loop with a recording canvas. Only load
// the actual room layers so the fallback crown identifies the actor reliably.
async function fixture(t){
  const {createGame}=await import('../src/game.js');
  const {STATIONS}=await import('../src/data.js');
  const calls=[],noop=()=>{},handlers={};
  let now=1000;
  t.mock.method(performance,'now',()=>now);
  const globals={
    location:{search:'?blockout=1&light=0'},devicePixelRatio:1,
    matchMedia:()=>({matches:true}),addEventListener:noop,removeEventListener:noop,
    requestAnimationFrame:noop,cancelAnimationFrame:noop,
    Image:class{
      set src(url){
        this.url=url;
        if(url.includes('mirror-charge-')||url.includes('rooms-wide/')||url.includes('tea-th-recovery')){
          this.naturalWidth=1000;this.naturalHeight=535;this.onload?.();
        }else this.onerror?.();
      }
    },
  };
  for(const [key,value] of Object.entries(globals)){
    const old=Object.getOwnPropertyDescriptor(globalThis,key);
    Object.defineProperty(globalThis,key,{value,configurable:true});
    t.after(()=>old?Object.defineProperty(globalThis,key,old):delete globalThis[key]);
  }
  const gradient=()=>({addColorStop:noop});
  const ctx=new Proxy({
    drawImage:im=>calls.push(im.url?.split('?')[0]),fillText:text=>calls.push(text),
    measureText:()=>({width:15}),createLinearGradient:gradient,createRadialGradient:gradient,
  },{get:(o,k)=>o[k]??noop});
  const canvas={getContext:()=>ctx,getBoundingClientRect:()=>({left:0,top:0,width:1000,height:535}),
    addEventListener:(key,fn)=>{handlers[key]=fn;},removeEventListener:noop};
  const g=createGame();
  g.save=noop;g.onChange=noop;g.hp=1;g.mp=0;
  function open(key,me=config(key).me){
    const scene=config(key),p=planFor(key);
    const r=makeRoom(canvas,g,STATIONS.find(s=>s.k===key),{...scene,me},in2Rooms[key].image,null);
    r.exitSpot=roomExit(key,'th',scene);
    const tick=ms=>{now+=ms;calls.length=0;r.tick(ms);};
    tick(0);tick(0);tick(0); // backdrop, cutout load, painted layers
    const at=()=>r.pos().slice(0,2);
    const click=target=>{
      const [clientX,clientY]=r.project(target);
      handlers.pointerdown({clientX,clientY});
      for(let i=0;i<70&&r.pos()[2]!=null;i++){
        tick(80);
        assert.ok(p.inside(...at()),key+' left floor at '+at());
      }
      const [x,y]=p.snap(...target);
      assert.ok(Math.hypot(at()[0]-x,at()[1]-y)<.009,key+' missed '+target+' at '+at());
    };
    const behind=id=>{
      const cut=calls.indexOf(roomCuts(key)[id]),hero=calls.indexOf('👑');
      assert.ok(hero!==-1&&cut!==-1,calls.join());
      return hero<cut;
    };
    return {r,scene,tick,at,click,behind};
  }
  return {g,open,calls};
}

test('IN2 real room walk, action, training, exits and both sides of the cutouts',async t=>{
  const {open}=await fixture(t);
  for(const key of Object.keys(in2Rooms)){
    if(key==='tea')continue;
    const {r,scene,click}=open(key);
    click(scene.act);
    assert.ok(r.inReach());
    if(scene.training)click(scene.training);
    if(scene.practice)click(scene.practice.approach);
    click([scene.exit.x,scene.exit.y]);
    r.destroy();
  }
  const check=(key,id,back,front)=>{
    for(const [point,expected] of [[back,true],[front,false]]){
      assert.ok(planFor(key).inside(...uv(point)),key+' '+point);
      const {r,behind}=open(key,uv(point));
      assert.equal(behind(id),expected,key+' '+id+' at '+point);
      r.destroy();
    }
  };
  check('dab','dummy',[760,300],[820,334]);
  check('lokan','ice-small',[638,295],[721,316]);
  check('lokan','ice-large',[638,294],[850,325]);
  check('ngiw','thorns',[731,298],[791,334]);
  check('ngiw','log-south',[840,345],[840,374]);
  check('lan','rack',[715,293],[715,345]);
  check('lan','stone-g',[800,260],[780,420]);
  check('sawan','pavilion',[750,254],[750,380]);
  check('tarang','lamp-5',[763,316],[763,351]);
  check('tarang','lamp-6',[870,317],[870,350]);
  check('tarang','lamp-7',[792,370],[792,403]);
  check('tarang','lamp-8',[906,359],[906,398]);
  check('krajok','lamp-ne',[730,226],[764,241]);
  check('tea','table',[337,207],[228,288]);
  for(const key of Object.keys(in2Rooms))check(key,'front',[500,430],[500,526]);
});

test('IN2 prison names clear the rail, scan and escort finish',async t=>{
  const {open,g,calls}=await fixture(t);
  g.held=[1,2,3].map(id=>({id,name:'soul'+id,sp:7}));
  const {r,tick}=open('tarang');
  for(const {id,name} of g.held){
    assert.ok(r.soulAnchor(id));
    assert.ok(calls.indexOf(name)>calls.indexOf(roomCuts('tarang').front));
  }
  assert.ok(r.gateEffect(1,'scan'));
  let completed=false;
  assert.ok(r.prisonEscort(1,()=>{completed=true;}));
  tick(1200);assert.ok(r.prisonEscorting(1));
  tick(1200);assert.ok(completed);
  r.destroy();
});

test('IN2 meditation walks to the cushion, holds a pose and returns to the aisle',async t=>{
  const {open}=await fixture(t);
  const {r,tick,at,behind}=open('sawan');
  let seated=false,stood=false;
  r.meditate(()=>{seated=true;});
  for(let i=0;i<100&&!seated;i++)tick(80);
  assert.ok(seated);assert.deepEqual(at(),[.854,.579]);
  r.breathPose(2);tick(100);assert.equal(behind('pavilion'),false);
  r.standFromMeditation(()=>{stood=true;});
  for(let i=0;i<100&&!stood;i++)tick(80);
  assert.ok(stood);assert.deepEqual(at(),[.78,.72]);
  assert.ok(planFor('sawan').inside(...at()));
  r.destroy();
});

test('IN2 tea walks, hops over the cushion, rises, sleeps and wakes with Nira',async t=>{
  const {open,g}=await fixture(t);
  const {r,scene,tick,click,at,behind}=open('tea');
  click(scene.act);
  assert.ok(r.inReach()&&r.setSit(true));
  tick(280);assert.ok(r.jumping());assert.equal(behind('table'),false);
  tick(280);assert.ok(r.sitting());assert.deepEqual(at(),scene.act);
  assert.equal(behind('table'),false);
  assert.ok(r.setSit(false));assert.ok(planFor('tea').inside(...at()));
  click([.445,.57]);click(scene.bed);
  assert.ok(r.nearBed()&&r.setSleep());
  tick(280);assert.ok(r.jumping());tick(280);
  assert.equal(r.sleepPhase(),'sleep');assert.deepEqual(at(),scene.bed);
  tick(TEA_SLEEP_MS);assert.equal(r.sleepPhase(),'wake');
  tick(TEA_WAKE_MS);assert.deepEqual(at(),scene.wake);
  g.hp=1;
  g.pendingRecovery={zone:'th',stage:'return'};
  assert.ok(r.setSleep(true));assert.equal(r.recoveryBeat(),'lie');
  tick(RECOVERY_LIE_MS);assert.equal(r.recoveryBeat(),'run');assert.equal(g.pendingRecovery.stage,'wake');
  tick(RECOVERY_NIRA_RUN_MS);assert.equal(r.recoveryBeat(),'say');
  tick(RECOVERY_NIRA_SAY_MS);assert.equal(r.recoveryBeat(),'wake');
  tick(TEA_WAKE_MS);assert.equal(g.pendingRecovery,null);assert.equal(g.hp,g.hpMax);assert.deepEqual(at(),scene.wake);
  click([r.exitSpot.x,r.exitSpot.y]);
  r.destroy();
});

test('IN2 still lighting reuses both small maps, restores after loss and includes cold and warm light',async t=>{
  const {roomLighting}=await import('../src/route-blockout/room-light.js');
  const {resetAfterGpuLoss}=await import('../src/gpu-budget.js');
  const old=globalThis.document,noop=()=>{};
  t.after(()=>{if(old)globalThis.document=old;else delete globalThis.document;});
  const stamps=[],blits=[],colors=[];
  globalThis.document={createElement(){
    const canvas={getContext:()=>c};
    const c={canvas,resetTransform:noop,setTransform:noop,clearRect:noop,fillRect:noop,
      save:noop,restore:noop,translate:noop,scale:noop,
      createRadialGradient:()=>({addColorStop(i,color){
        if(i===1)assert.match(color,/,0\)$/);
        if(i===0)colors.push(color);
      }}),
      drawImage(source){stamps.push(source);}};
    return canvas;
  }};
  const ctx={save:noop,restore:noop,drawImage(source){blits.push([this.globalCompositeOperation,source]);}};
  for(const key of Object.keys(in2Rooms)){
    resetAfterGpuLoss();
    stamps.length=blits.length=colors.length=0;
    const scene=config(key),exit=roomExit(key,'th',scene);
    const light=roomLighting(planFor(key));
    const paint=()=>light.finish(ctx,{ox:0,oy:0,w:2000,h:1070},{x:.5,y:.6},.1,0,scene.act,exit,scene.training);
    paint();
    assert.deepEqual(blits.map(b=>b[0]),['source-over','screen']);
    for(const [,map] of blits)assert.deepEqual([map.width,map.height],[167,90]);
    if(key==='lokan'){
      assert.ok(colors.includes('rgba(66,187,255,1)'));
      assert.ok(colors.includes('rgba(255,149,42,1)'));
    }
    const count=stamps.length;
    assert.ok(count>20);
    paint();
    assert.equal(stamps.length,count);
    resetAfterGpuLoss();
    paint();
    assert.equal(stamps.length,2*count);
    for(const i of [0,1])assert.notEqual(blits[i][1],blits[4+i][1]);
  }
});

test('IN2 right door clears both optical bases and keeps the turning mirror in depth order',async t=>{
  const {open,calls}=await fixture(t);
  for(const [y,behind] of [[303,true],[352,false]]){
    const {r,tick}=open('krajok',uv([735,y]));
    r.mirrorState=()=>({angle:28,adjusting:true,placed:true});
    tick(16);
    for(const key of ['base','pane']){
      const index=calls.findIndex(s=>s?.includes('mirror-charge-'+key));
      assert.ok(index>=0&&calls.includes('👑'));
      assert.equal(calls.indexOf('👑')<index,behind);
    }
    r.destroy();
  }
  const {r,click}=open('krajok');
  for(const p of [[500,380],[820,380],[820,220],[840,199],[820,220],[820,380]])click(uv(p));
  r.destroy();
});

test('IN2 both yard ascents and the heaven gate can be walked in both directions',async t=>{
  const {open}=await fixture(t);
  for(const [key,path] of [
    ['lan',[[500,358],[245,302],[222,244],[154,187]]],
    ['lan',[[500,358],[449,294],[453,233],[463,194]]],
    ['sawan',[[500,332],[500,223],[500,198]]],
  ]){
    const {r,click}=open(key);
    for(const p of [...path,...path.slice(0,-1).reverse()])click(uv(p));
    click([r.exitSpot.x,r.exitSpot.y]);
    r.destroy();
  }
});
