import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {boatLane,boatPatrolTarget,stepBoat,boatWake,BOAT_PATROL_MS,ferryBridge} from '../src/ferry-geometry.js';
import {travelWake} from '../src/map-travel.js';
import {drawBoat} from '../src/art.js';

const FERRIES={th:{from:[2225,1780],to:[2640,1780]},legacy:{from:[470,682],to:[1380,682]},narrow:{from:[898,713],to:[1040,713]}};
globalThis.Image??=class{set src(v){}get complete(){return false;}};   // art.js asks for pictures; none load in node, the code-drawn boat is used
function recorder(){const calls=[];const ctx=new Proxy({canvas:{width:1440,height:900}},{get:(o,k)=>k in o?o[k]:(...a)=>calls.push([k,...a]),set:(o,k,v)=>(o[k]=v,true)});return {ctx,calls};}

test('E2 boat lane keeps clear of the pier and bridge, is between 120 and 340 units wide and ends at the ferry berth',()=>{
 for(const [name,f] of Object.entries(FERRIES)){
  const [lo,hi]=boatLane(f);
  assert.equal(hi,f.to[0],name+': the lane ends at the berth the ferry leaves from');
  assert.ok(hi-lo>=120&&hi-lo<=340,name+': width '+(hi-lo));
  if(f.to[0]-f.from[0]>=200)assert.ok(lo>=f.from[0]+80,name+': 80 units clear of the landing');
 }
 const bridgeRight=Math.max(...ferryBridge('th').map(p=>p[0]));
 assert.ok(boatLane(FERRIES.th)[0]>bridgeRight+200,'the drift never reaches the Zone 1 bridge outline');
});

test('E2 the drift visits both ends, never leaves the lane, and stops at each end before it turns',()=>{
 const lane=boatLane(FERRIES.th),[lo,hi]=lane;let min=Infinity,max=-Infinity,stopped=0,last=boatPatrolTarget(lane,0);
 for(let t=0;t<=BOAT_PATROL_MS*2;t+=100){const x=boatPatrolTarget(lane,t);min=Math.min(min,x);max=Math.max(max,x);if(Math.abs(x-last)/.1<1.5)stopped++;last=x;}
 assert.ok(min>=lo-1e-6&&max<=hi+1e-6);assert.ok(max-min>.98*(hi-lo),'reaches both ends');
 assert.ok(stopped>=4,'slows to (almost) nothing at the turns');
 const peak=Math.max(...Array.from({length:260},(_,i)=>Math.abs(boatPatrolTarget(lane,(i+1)*100)-boatPatrolTarget(lane,i*100))*10));
 assert.ok(peak<45&&peak>25,'peak speed '+peak.toFixed(1)+' units/s is the ferry pace');
});

test('E2 stepBoat glides, never faster than its limit, snaps on first use, and v is the signed speed',()=>{
 const s={x:NaN,v:0};stepBoat(s,2500,16);assert.equal(s.x,2500);assert.equal(s.v,0);
 stepBoat(s,2640,100);assert.ok(s.x>2500&&s.x<=2509.01&&s.v>0&&s.v<=90.001);
 const back={x:2640,v:0};for(let i=0;i<20;i++)stepBoat(back,2300,50);assert.ok(back.v<0&&back.x<2640);
 const held={x:2600,v:50};stepBoat(held,2300,0);assert.equal(held.x,2600,'no time, no motion');
 const far={x:2640,v:0};for(let i=0;i<500;i++)stepBoat(far,2305,16);assert.equal(far.x,2305);
});

test('E2 the wake is 0 at rest, full at the drift peak speed, and the Fast travel boat only trails one while it sails',()=>{
 assert.equal(boatWake(0),0);assert.equal(boatWake(-40),1);assert.ok(boatWake(10)>0&&boatWake(10)<1);
 assert.equal(travelWake({phase:'board',progress:.5}),0);assert.equal(travelWake({phase:'land',progress:.5}),0);assert.equal(travelWake({phase:'handoff',progress:.5}),0);
 assert.equal(travelWake({phase:'depart',progress:.6}),1);assert.ok(travelWake({phase:'depart',progress:0})<.01);
 assert.equal(travelWake({phase:'approach',progress:.5}),1);assert.ok(travelWake({phase:'approach',progress:1})<.01,'it has stopped when it docks');
});

// E7-7: the wake is stamped from three soft sprites baked once (no strokes).  Node has no canvas: a tiny document stub hands out recording 2d contexts that support gradients.
const bakes=[];
globalThis.document??={createElement:()=>{const c={width:0,height:0,stops:0};c.getContext=()=>new Proxy({},{get:(o,k)=>k==='createRadialGradient'?()=>({addColorStop(){c.stops++;}}):k in o?o[k]:()=>{},set:(o,k,v)=>(o[k]=v,true)});bakes.push(c);return c;}};
test('E2/E7-7 drawBoat: a negative wake draws exactly what it drew before; a moving boat is stamped from soft sprites (no strokes), a stopped one only a faint ring',()=>{
 const legacy=recorder();drawBoat(legacy.ctx,100,100,1000,0,true,false);
 const off=recorder();drawBoat(off.ctx,100,100,1000,0,true,false,-1);
 assert.deepEqual(off.calls,legacy.calls,'reduced motion / unknown callers see no wake');
 const rest=recorder();drawBoat(rest.ctx,100,100,1000,0,true,false,0);
 const sail=recorder();drawBoat(sail.ctx,100,100,1000,0,true,true,1);
 const n=(r,k)=>r.calls.filter(c=>c[0]===k).length;
 assert.equal(n(sail,'stroke')-n(legacy,'stroke'),0,'the wake adds not one stroked line');
 assert.equal(n(sail,'ellipse')-n(legacy,'ellipse'),0,'nor a drawn ellipse');
 const stamp=r=>n(r,'drawImage')-n(legacy,'drawImage');
 assert.ok(stamp(rest)>=1&&stamp(rest)<=3,'at rest: two faint rings, '+stamp(rest));
 assert.ok(stamp(sail)>stamp(rest)+8&&stamp(sail)<=24,'sailing: V of the wake, band, foam dots and spray, '+stamp(sail));
 assert.equal(bakes.length,3,'three sprites (dot, ring, V) are baked once and then reused');
 const t0=recorder(),t1=recorder();drawBoat(t0.ctx,100,100,0,0,true,true,1);drawBoat(t1.ctx,100,100,700,0,true,true,1);
 assert.notDeepEqual(t0.calls,t1.calls,'the wake moves with time');
 const left=recorder(),right=recorder();drawBoat(left.ctx,100,100,300,0,false,true,1);drawBoat(right.ctx,100,100,300,0,true,true,1);
 assert.notDeepEqual(left.calls,right.calls,'the wake trails behind whichever way the bow points');
 assert.equal(bakes.length,3,'still three: nothing is baked per frame');
});

test('E2 scene drives the boat only when the court is closed, never under reduced motion, and the wake follows the real speed',()=>{
 const scene=readFileSync('src/scene.js','utf8');
 assert.match(scene,/const closed=!!g\.courtClosed&&!reduced;/);
 assert.match(scene,/const called=!ferry && .*g\.harbourBellAt < 4000;/);
 assert.match(scene,/const target=called\?f\.from\[0\]:closed\?boatPatrolTarget\(boatLane\(f\),soulTime\):fx;/);
 assert.match(scene,/const wake=reduced\?-1:boatWake\(boatMotion\.v\);/);
 assert.match(scene,/drawBoat\(ctx,boatMotion\.x,f\.from\[1\]\+120,soulTime,riders,boatMotion\.face>0,/);
 const travel=readFileSync('src/map-travel.js','utf8');
 assert.match(travel,/a\.reduced\?-1:travelWake\(a\)/);
});
