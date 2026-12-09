import { FRONTIER_NAV_SOURCE } from './frontier-navigation-source.js';
import { FRONTIER_COURTYARD_NAV } from './frontier-courtyard-nav.js';
import { FRONTIER_COURTYARD_SIZE } from './frontier-courtyard-art.js';

export const FRONTIER_NAV = {...FRONTIER_NAV_SOURCE, ...FRONTIER_COURTYARD_NAV};

function inPolygon(x,y,points) {
 let inside=false;
 for(let i=0,j=points.length-1;i<points.length;j=i++) {
  const [a,b]=points[i], [c,d]=points[j];
  if((b>y)!==(d>y) && x<(c-a)*(y-b)/(d-b)+a) inside=!inside;
 }
 return inside;
}
// 30D — วงรอบตัวละครที่ยืนอยู่ (ศัตรู/นิรา/ยักษ์) blk = [[x,y,rx,ry],...] ในพิกัด 0–1 ของฉาก
// ไม่ส่ง blk = พฤติกรรมเดิมทุกอย่าง · วงที่ยมบาทยืนอยู่ข้างในตอนเริ่มเดิน ผู้เรียกต้องกรองออกก่อน (ดู liveBlockers)
export const inBlocker=(x,y,b)=>((x-b[0])/b[2])**2+((y-b[1])/b[3])**2<1;
export const liveBlockers=(blk,from)=>(blk||[]).filter(b=>!inBlocker(from[0],from[1],b));
export function frontierWalkable(zone,x,y,blk) {
 const nav=FRONTIER_NAV[zone] || FRONTIER_NAV.th;
 if(blk?.length && blk.some(b=>inBlocker(x,y,b))) return false;
 return inPolygon(x,y,nav.outer) && !nav.holes.some(p=>inPolygon(x,y,p));
}
const SIZE=100;
const caches=new Map();
function grid(zone,blk) {
 if(blk?.length) return Array.from({length:SIZE*SIZE},(_,i)=>frontierWalkable(zone,(i%SIZE+.5)/SIZE,(Math.floor(i/SIZE)+.5)/SIZE,blk));
 if(!caches.has(zone)) caches.set(zone,Array.from({length:SIZE*SIZE},(_,i)=>frontierWalkable(zone,(i%SIZE+.5)/SIZE,(Math.floor(i/SIZE)+.5)/SIZE)));
 return caches.get(zone);
}
function nearest(x,y,cells) {
 let best=-1,d=Infinity;
 for(let i=0;i<cells.length;i++) if(cells[i]) {
  const dd=((i%SIZE+.5)/SIZE-x)**2+((Math.floor(i/SIZE)+.5)/SIZE-y)**2;
  if(dd<d){best=i;d=dd;}
 }
 return best;
}
export function frontierSnap(zone,p,blk) {
 if(frontierWalkable(zone,...p,blk)) return p;
 return snapFromCell(zone,p,blk,nearest(...p,grid(zone,blk)));
}
function snapFromCell(zone,[x,y],blk,cell) {
 if(cell<0) return null;
 const [width,height] = FRONTIER_COURTYARD_SIZE;
 const px=x*width, py=y*height;
 let best=[(cell%SIZE+.5)/SIZE,(Math.floor(cell/SIZE)+.5)/SIZE];
 let distance=Math.hypot(best[0]*width-px,best[1]*height-py);
 // The nearby pathfinding cell bounds the search for the nearest walkable artwork pixel.
 const left=Math.max(0,Math.floor(px-distance)), right=Math.min(width,Math.ceil(px+distance));
 const top=Math.max(0,Math.floor(py-distance)), bottom=Math.min(height,Math.ceil(py+distance));
 for(let row=top;row<bottom;row++) for(let col=left;col<right;col++) {
  const d=Math.hypot(col+.5-px,row+.5-py);
  if(d>=distance) continue;
  const point=[(col+.5)/width,(row+.5)/height];
  if(frontierWalkable(zone,...point,blk)){best=point;distance=d;}
 }
 return best;
}
export function frontierSegmentClear(zone,a,b,blk) {
 const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*SIZE*3));
 for(let i=0;i<=n;i++) if(!frontierWalkable(zone,a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,blk)) return false;
 return true;
}
export function frontierPath(zone,from,to,blockers) {
 const blk=liveBlockers(blockers,from);
 const cells=grid(zone,blk),start=nearest(...from,cells),end=nearest(...to,cells);
 const xy=i=>[(i%SIZE+.5)/SIZE,(Math.floor(i/SIZE)+.5)/SIZE];
 if(start<0 || end<0) return [];
 const target=frontierWalkable(zone,...to,blk)?to:snapFromCell(zone,to,blk,end);
 if(frontierSegmentClear(zone,from,target,blk)) return [target];
 const costs=new Float64Array(cells.length).fill(Infinity),prev=new Int32Array(cells.length).fill(-1),open=new Set([start]);
 costs[start]=0;
 const heuristic=i=>Math.hypot(i%SIZE-end%SIZE,Math.floor(i/SIZE)-Math.floor(end/SIZE));
 while(open.size) {
  let current=-1,score=Infinity;
  for(const i of open){const s=costs[i]+heuristic(i);if(s<score){current=i;score=s;}}
  if(current===end) break;
  open.delete(current);
  const x=current%SIZE,y=Math.floor(current/SIZE);
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]) {
   const nx=x+dx,ny=y+dy,next=ny*SIZE+nx;
   if(nx<0 || nx>=SIZE || ny<0 || ny>=SIZE || !cells[next]) continue;
   if(dx&&dy&&(!cells[y*SIZE+nx]||!cells[ny*SIZE+x])) continue;
   if(!frontierSegmentClear(zone,xy(current),xy(next),blk)) continue;
   const cost=costs[current]+Math.hypot(dx,dy);
   if(cost<costs[next]){costs[next]=cost;prev[next]=current;open.add(next);}
  }
 }
 if(start!==end&&prev[end]<0) return [];
 const points=[];
 for(let i=end;i!==start;i=prev[i]) points.unshift(xy(i));
 points.push(target);
 const smooth=[];let at=from,i=0;
 while(i<points.length){let j=i;while(j+1<points.length&&frontierSegmentClear(zone,at,points[j+1],blk))j++;smooth.push(points[j]);at=points[j];i=j+1;}
 return smooth;
}
