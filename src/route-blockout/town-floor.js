import {bounds,bands,step} from './town-baked.js';

export const townPreview=new URLSearchParams(globalThis.location?.search).get('blockout')!=='0';   // on by default (owner OK 22 Dec) · ?blockout=0 = the old town
const [left,top,right,bottom]=bounds;
export const central=(x,y)=>x>=left&&x<right&&y>=top&&y<bottom;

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
