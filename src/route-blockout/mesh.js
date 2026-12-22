// The dev viewer and offline baker consume the same faces. No mesh in the game.
function loft(rings) {
  const faces=[rings[0],rings.at(-1)];
  for(let i=1;i<rings.length;i++){
    const a=rings[i-1],b=rings[i];
    for(let j=0;j<a.length;j++){
      const k=(j+1)%a.length;
      faces.push([a[j],a[k],b[k],b[j]]);
    }
  }
  return faces;
}

export function mesh({floors,rails,posts}) {
  const ground=floors.map(({id,polygon,height})=>({
    id,faces:[polygon.map(([x,y])=>[x,y,height])]
  }));
  const solids=[];
  for(const {id,line,thickness,height,skirt=[],frontOverhang=0} of rails){
    const faces=[],bases=[];
    for(let i=1;i<line.length;i++){
      const span=line.slice(i-1,i+1);
      const base=[...span.map(([x,y])=>[x,y-thickness/2,0]),
        ...span.reverse().map(([x,y])=>[x,y+thickness/2,0])];
      // A coping can overhang the deck. Keep its whole projection and
      // strip depths, but stop the foot at the masonry underneath.
      bases.push(frontOverhang?base.map(([x,y,z],j)=>[x,j<2?y:y-frontOverhang,z]):base);
      // A stair rail may change height along the run. Both sides share
      // the same pair of endpoints, in opposite order around the base.
      const indices=[i-1,i,i,i-1];
      const rim=base.map(([x,y],j)=>[x,y,-(skirt[indices[j]]??0)]);
      const cap=rim.map(([x,y,h],j)=>[x,y,h+(Array.isArray(height)?height[indices[j]]:height)]);
      faces.push(...loft([rim,cap]));
    }
    solids.push({id,line,faces,bases});
  }
  for(const post of posts){
    const {id,footprint,extrude}=post;
    if(extrude){
      const base=footprint.map(([x,y])=>[x,y,0]);
      const cap=footprint.map(([x,y])=>[x,y,extrude]);
      solids.push({id,faces:loft([base,cap]),bases:[base],depth:Math.max(...base.map(p=>p[1]))});
      continue;
    }
    const {at:[x,y],rings,flame,goldFrom,eaves=[],structureOnly}=post;
    const sections=rings.map(([h,w,d,dx=0])=>[
      [x+dx-w,y,h],[x+dx,y-d,h],[x+dx+w,y,h],[x+dx,y+d,h]
    ]);
    // A foundation may straddle deck level. Intersect its sides without
    // inserting a new raster edge into an already approved silhouette.
    const index=rings.findIndex(([h])=>h>=0);
    let base=sections[index];
    if(index>0&&rings[index][0]>0){
      const low=sections[index-1];
      base=base.map(([x,y,h],i)=>{
        const [u,v,z]=low[i],t=-z/(h-z);
        return [u+t*(x-u),v+t*(y-v),0];
      });
    }
    const faces=base?loft(sections):[];
    for(const ridge of eaves)faces.push(ridge.map(([dx,h])=>[x+dx,y,h]));
    // Irregular plinths and open panels can have a different plan from the shaft.
    if(footprint)base=footprint.map(([x,y])=>[x,y,0]);
    solids.push({id,faces,bases:base?[base]:[],structureOnly,depth:y,flameTop:flame?y-flame:null,goldTop:goldFrom?y-goldFrom:null});
  }
  return {ground,solids};
}
