import assert from 'node:assert/strict';
globalThis.location={search:'?blockout=1'};
const load=name=>import(process.cwd()+'/src/'+name+'.js');
const {frontierWalkable,frontierPath,frontierSegmentClear,prepareCourtyard,courtyardFor}=await load('frontier-navigation');
await prepareCourtyard('cyberhell');
const {baked}=courtyardFor('cyberhell');
const {frontierSession,frontierExits,frontierAnchors}=await load('frontier');
const {CHALLENGE_STAND}=await load('data');
const {swayPose,breachApproachActors,breachCrowdActors}=await load('breach-approach');
const {placeSentries,clearStand}=await load('route-blockout/courtyard-view');
const zone='cyberhell',W=1672,H=941;
const {player}=frontierSession(zone),start=[player.x,player.y];
const {GATE,NIRA,GUARD}=frontierAnchors(zone);
const walk=(x,y)=>frontierWalkable(zone,x,y);
const exits=frontierExits({zone},{});
for(const key of ['normal','cyberBreach','cyberSignal']){
 const crowd=breachCrowdActors(zone,key,walk);
 placeSentries(crowd,baked);
 const approach=breachApproachActors(zone,key);
 const army=[...approach,...crowd];
 const stations=army.length?army:[{id:'challenge',...CHALLENGE_STAND.cyberhell},{id:'guide-alt',x:.64,y:.60}];
 const blk=[...stations.map(({x,y})=>[x,y]),NIRA,GUARD].map(p=>[...p,.045*H/W,.022]);
 console.log(key,'blockers',blk.length);
 for(const {id,point} of [...exits,...stations.map(({id,x,y})=>({id,point:[x,y]})),{id:'NIRA',point:NIRA},{id:'GUARD',point:GUARD}]){
  const path=frontierPath(zone,start,point,blk);
  assert.ok(path.length&&path.every((p,i)=>frontierSegmentClear(zone,path[i-1]||start,p,blk)),key+id);
  const d=Math.hypot(...point.map((v,i)=>v-path.at(-1)[i]));
  assert.ok(d<=(exits.some(e=>e.id===id)?.055:.09),id);
  console.log(id,'endpoint',path.at(-1).map((v,i)=>+(v*(i?H:W)).toFixed(1)),'normalized gap',d.toFixed(4));
 }
 for(const en of army){
  let checked=0;
  for(let t=0;t<16000;t+=25){
   const {x,y}=swayPose(en,t);
   assert.ok(walk(x,y)&&clearStand(x,y,baked));checked++;
  }
  console.log(en.id,en.x*W,en.y*H,'sway',en.sway?.ax*W||0,'clear',checked);
 }
}
