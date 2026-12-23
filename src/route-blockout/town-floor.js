import * as th from './town-baked.js';

const mode=new URLSearchParams(globalThis.location?.search).get('blockout');
export const townPreview=mode!=='0';
function floor(data){
  const {bounds,step,bands}=data;
  const [left,top,right,bottom]=bounds;
  const central=(x,y)=>x>=left&&x<right&&y>=top&&y<bottom;

  const decoded=[];
  function paved(x,y){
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
  return {...data,central,paved};
}
const home=floor(th);
export const {central,paved}=home;
const towns=new Map();
if(townPreview)towns.set('th',home);
export const townFor=zone=>towns.get(zone);

// Load both halves together. A fast crossing can have two towns in flight.
// West is entry-only: a speculative request must not fetch its tables.
const pending=new Map();
export function prepareTown(zone,entering=false){
  if(mode!=='1'||towns.has(zone))return null;
  if(pending.has(zone))return pending.get(zone);
  let modules;
  if(zone==='asia')modules=[import('./town-asia-baked.js'),import('./town-asia-bases.js')];
  else if(zone==='west'&&entering)modules=[import('./town-west-baked.js'),import('./town-west-bases.js')];
  else return null;
  const ready=Promise.all(modules)
    .then(([data,sites])=>towns.set(zone,floor({...data,...sites})),error=>{
      console.warn('Town preview unavailable',zone,error);
      towns.set(zone,null);
    }).finally(()=>pending.delete(zone));
  pending.set(zone,ready);
  return ready;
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
