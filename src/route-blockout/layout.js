import {baked} from './baked.js';

// Splice the half-open scanline intervals after the legacy wall bands have been
// applied. Keep the same RLE contract for paths, movement, saves and followers.
function patchMask({cols,rows,runs},{bounds:[left,top,right],spans}){
  const pixels=new Uint8Array(cols*rows);
  let offset=0;
  for(const [i,n] of runs.entries()){
    if(i%2)pixels.fill(1,offset,offset+n);
    offset+=n;
  }
  spans.forEach((span,row)=>{
    const start=(top+row)*cols;
    pixels.fill(0,start+left,start+right);
    for(let i=0;i<span.length;i+=2)pixels.fill(1,start+span[i],start+span[i+1]);
  });
  const result=[];
  let start=0;
  for(let i=0;i<pixels.length;i++){
    if(pixels[i]!==result.length%2){result.push(i-start);start=i;}
  }
  result.push(pixels.length-start);
  return {cols,rows,runs:result};
}

// Trees and the cave remain independent scenery. Only the three architecture
// layers that cross the junction need their old pixels clipped at the seams.
const replaced=['pool-road-rail-front.webp','west-bridge-pier.webp','bridge-near-rail.webp'];
export function junctionLayout(row,search){
  if(row?.id!=='th:asia'||new URLSearchParams(search).get('blockout')!=='1')return row;
  const layers=row.scenery.layers.map(piece=>replaced.includes(piece.src.split('/').pop())
    ? {...piece,exclude:baked.bounds}:piece);
  return {...row,walkMask:patchMask(row.walkMask,baked),
    scenery:{...row.scenery,layers:[...layers,...baked.layers.map(p=>({...p,baked:true}))]}};
}
