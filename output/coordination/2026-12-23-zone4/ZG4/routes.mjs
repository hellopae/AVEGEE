import fs from 'node:fs';
globalThis.location={search:'?blockout=1'};
const {frontierPath,frontierSegmentClear,frontierSnap,frontierWalkable}=await import(process.cwd()+'/src/frontier-navigation.js');
const {clearStand,placeSentries}=await import(process.cwd()+'/src/route-blockout/courtyard-view.js');
const {breachCrowdActors,breachApproachActors}=await import(process.cwd()+'/src/breach-approach.js');
const {prepareCourtyard,courtyardFor}=await import(process.cwd()+'/src/frontier-navigation.js'); await prepareCourtyard('cyberhell'); const {baked}=courtyardFor('cyberhell');
const actors=[...breachApproachActors('cyberhell','cyberBreach'),...breachCrowdActors('cyberhell','cyberBreach',(x,y)=>frontierWalkable('cyberhell',x,y))];
placeSentries(actors.filter(a=>a.crowd),baked);
for (const a of actors) {
 let r=0;
 if(a.sway)for(let i=0;i<=Math.ceil(a.sway.ax*1672);i++){
  const dx=Math.min(i/1672,a.sway.ax);
  if([-dx,dx].some(d=>[-.004,0,.004].some(v=>!frontierWalkable('cyberhell',a.x+d,a.y+v)||!clearStand(a.x+d,a.y+v,baked))))break;
  r=dx;
 }
 console.log(a.id,a.x,a.y,clearStand(a.x,a.y,baked),a.sway?.ax,'->',r);
}
let failed=0,count=0;
function check(x,y,tag){
 const to=frontierSnap('cyberhell',[x/1672,y/941]);let from=[.485,.35];
 const p=frontierPath('cyberhell',from,to);
 count++;
 if(!p.length||!p.every((b,i)=>frontierSegmentClear('cyberhell',p[i-1]||from,b))||p.at(-1)!==to){
  if(failed++<45)console.log('FAIL',tag,x,y,to[0]*1672,to[1]*941);
 }
}
for(let y=0;y<941;y+=4)for(let x=0;x<1672;x+=4)if(frontierWalkable('cyberhell',x/1672,y/941))check(x,y,'sample');
console.log('routes',count,'failed',failed);if(failed)process.exitCode=1;
for(const p of JSON.parse(fs.readFileSync(new URL('before-1.json',import.meta.url))))check(...p.target,p.label);
console.log('including contact sheet',count,'failed',failed);
if(failed)process.exitCode=1;
