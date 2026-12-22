import {patches} from './baked.js';

// Splice the half-open scanline intervals after the legacy wall bands have been
// applied. Keep the same RLE contract for paths, movement, saves and followers.
function patchMask({cols,rows,runs},regions){
  const pixels=new Uint8Array(cols*rows);
  let offset=0;
  for(const [i,n] of runs.entries()){
    if(i%2)pixels.fill(1,offset,offset+n);
    offset+=n;
  }
  for(const {bounds:[left,top,right],spans} of regions)spans.forEach((span,row)=>{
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

// Keep any remnant of a crossing layer until its neighbouring region owns
// the rest. Copied layer records never mutate the flag-off route.
export function junctionLayout(row,search,regions=patches){
  if(row?.id!=='th:asia'||new URLSearchParams(search).get('blockout')!=='1')return row;
  const replaced=new Set(regions.flatMap(r=>r.replace||[]));
  const retained=new Map(regions.flatMap(r=>r.retained||[]).map(p=>[p.src,p]));
  const layers=[];
  for(const piece of row.scenery.layers){
    const id=piece.src.split('/').pop().replace(/\.webp$/,'');
    if(replaced.has(id))continue;
    const clip=regions.find(r=>r.clip?.includes(id));
    if(clip)layers.push({...piece,exclude:clip.bounds});
    else layers.push(retained.get(piece.src)??piece);
  }
  for(const region of regions)for(const piece of region.layers)layers.push({...piece,baked:true});
  return {...row,keyClearanceBounds:regions.map(r=>r.bounds),walkMask:patchMask(row.walkMask,regions),scenery:{...row.scenery,layers}};
}
