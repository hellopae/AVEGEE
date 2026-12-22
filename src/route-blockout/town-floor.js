import {bounds,bands,step} from './town-baked.js';

export const townPreview=new URLSearchParams(globalThis.location?.search).get('blockout')==='1';
const [left,top,right,bottom]=bounds;
// Leave the existing approach cells at cut boundaries, including the far
// side of the small east bridge and the upper heaven gate (TZ1b).
export const central=(x,y)=>x>=left+1&&x<right-1&&y>=top+1&&y<bottom
  &&!(x>=2320&&y<550)&&!(x>=2550&&y>=940&&y<1100);

const decoded=[];
export function paved(x,y){
  const v=Math.floor(y)-top,k=Math.floor(v/step);
  if(!decoded[k]){
    const band=decoded[k]=new Array(step);
    for(const [start,row] of JSON.parse(bands[k]))band.fill(row,start);
  }
  const row=decoded[k][v%step];
  for(let i=0;i<row.length;i+=2){
    if(x<row[i])return false;
    if(x<row[i+1])return true;
  }
  return false;
}

// Search integer offsets in expanding squares, keeping the closest Euclidean
// result. Stop when even the nearest point on the next ring is farther away.
export function recoverFeet(x,y,valid){
  let best=null,d2=Infinity;
  function tryPoint(dx,dy){
    const d=dx*dx+dy*dy;
    if(d<d2&&valid(x+dx,y+dy)){best=[x+dx,y+dy];d2=d;}
  }
  for(let r=1;r*r<d2&&r<=260;r++)for(let i=-r;i<r;i++){
    tryPoint(i,r);tryPoint(r,-i);tryPoint(-i,-r);tryPoint(-r,i);
  }
  return best;
}
