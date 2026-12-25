import {patches,cover} from './baked.js';

// Splice the half-open scanline intervals after the legacy wall bands have been
// applied. Keep the same RLE contract for paths, movement, saves and followers.
export function patchMask({cols,rows,runs},regions){
  const pixels=new Uint8Array(cols*rows);
  let offset=0;
  // Only a partial preview needs the old mask outside its bounds.
  if(regions!==patches)for(const [i,n] of runs.entries()){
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
  if(row?.id!=='th:asia'||new URLSearchParams(search).get('blockout')==='0')return row;   // on by default (owner OK 22 Dec) · ?blockout=0 = the old hand-cut layers and mask
  const replaced=new Set(regions.flatMap(r=>r.replace||[]));
  const retained=new Map(regions.flatMap(r=>r.retained||[]).map(p=>[p.src,p]));
  // The old WebPs carry colour detail absent from the terrain tiles.
  // Keep that paint as a backdrop only. All actor occlusion comes from
  // the projected pieces, never the old strip depths.
  const layers=[],detail=[];
  for(const piece of row.scenery.layers){
    const id=piece.src.split('/').pop().replace(/\.webp$/,'');
    if(replaced.has(id)){
      if(regions===patches)detail.push(piece);
      continue;
    }
    const clip=regions.find(r=>r.clip?.includes(id));
    if(clip)layers.push({...piece,exclude:clip.bounds});
    else layers.push(retained.get(piece.src)??piece);
  }
  for(const region of regions)for(const piece of region.layers)layers.push({...piece,baked:true});
  return {...row,heroCover:regions===patches?cover:null,keyClearanceBounds:regions.map(r=>r.bounds),
    // FB12C-Y2 (owner 25 Dec): the way-back arrow lies on the floor inside the gate opening, above Yama's crown as he stands on the start,
    // and points into the gate (on a 4224x2377 map)
    startArrow:{tip:[432/4224,400/2377],tail:[441/4224,448/2377]},
    walkMask:patchMask(row.walkMask,regions),scenery:{...row.scenery,layers,detail}};
}

// A view owns its own transition. The baker already combined all opaque
// layers in front of the feet, so this costs just a lookup per frame.
export function heroSilhouette({heroCover,walkMask:{cols,rows}}){
  let active=false,alpha=0,last;
  return (hero,time)=>{
    const y=Math.floor(hero[1]*rows),x=hero[0]*cols;
    const spans=heroCover[y]?.[active?1:0]??[];
    active=false;
    for(let i=0;i<spans.length;i+=2){
      if(x>=spans[i]&&x<spans[i+1]){active=true;break;}
    }
    const step=Math.min(50,Math.max(0,time-(last??time)))/260;
    last=time;
    alpha=active?Math.min(.55,alpha+step):Math.max(0,alpha-step);
    return alpha;
  };
}
