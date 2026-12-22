import {patches} from '../../../../src/route-blockout/baked.js';
import {regions} from '../../../../src/route-blockout/regions.js';
import {frontierCameraTarget} from '../../../../src/frontier-view-metrics.js';
globalThis.location={search:'?blockout=1'};
const {dungeonNavigation}=await import('../../../../src/dungeon-view.js');
const {cells,cols,rows}=dungeonNavigation();
const rails=patches.flatMap(p=>p.layers).filter(l=>l.stripDepth);
let best=0,count=0,point=null,proxy=0,dense=0,walkable=0;
for(let i=0;i<cells.length;i++){
 if(!cells[i])continue;
 walkable++;
 const x=i%cols,y=(i-x)/cols;
 const {x:ox,y:oy,scale:s}=frontierCameraTarget(1440,900,[x/cols,y/rows],false,2.2/1.12);
 const left=-ox/s,right=(1440-ox)/s,top=-oy/s,bottom=(900-oy)/s;
 let total=0;
 for(const l of rails){
  if(l.x>=right||l.x+l.w<=left||l.y>=bottom||l.y+l.h<=top)continue;
  const {unit,depths}=l.stripDepth;
  total+=Math.min(depths.length,Math.ceil((right-l.x)/unit))-Math.max(0,Math.floor((left-l.x)/unit));
 }
 if(total>best){best=total;count=0;point=[x,y]}
 if(total===best)count++;
 if(x===567&&y===350)dense=total;
 if(x===989&&y===324)proxy=total;
}
console.log({walkable,best,count,point,dense,proxy});
for(const p of patches){
 const r=regions[p.name];let max=0,n=0,err=0;
 for(const l of p.layers.filter(l=>l.stripDepth)){
   const line=r.rails.find(q=>q.id===l.id).line;
   for(let x=l.x;x<line.at(-1)[0];x+=4){
     const j=line.findIndex(([gx])=>gx>x);
     if(j<1)continue;
     const [a,b]=line[j-1],[c,d]=line[j];
     const delta=Math.abs(l.stripDepth.depths[Math.floor((x-l.x)/l.stripDepth.unit)]-(b+(x-a)*(d-b)/(c-a)));
     n++;err+=delta;max=Math.max(max,delta);
   }
 }
 console.log(p.name, 'layers',p.layers.length,'rails',r.rails.length,'strips',p.layers.reduce((a,l)=>a+(l.stripDepth?.depths.length||0),0),'samples',n,'MAE',err/n,'max',max)
}
