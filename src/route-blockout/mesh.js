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

export function mesh({floors,rails,posts,caps,profiles,openings,rims,tips}) {
  const ground=floors.map(({id,polygon,height})=>({
    id,faces:[polygon.map(([x,y])=>[x,y,height])]
  }));
  const solids=[];
  for(const {id,line,thickness,height,skirt=[],panels} of rails){
    const faces=[],bases=[],profile=profiles?.[id];
    for(let i=1;i<line.length;i++){
      const span=line.slice(i-1,i+1);
      const base=[...span.map(([x,y])=>[x,y-thickness/2,0]),
        ...span.reverse().map(([x,y])=>[x,y+thickness/2,0])];
      bases.push(base);
      if(profile||panels)continue;
      // A stair rail may change height along the run. Both sides share
      // the same pair of endpoints, in opposite order around the base.
      const indices=[i-1,i,i,i-1];
      const rim=base.map(([x,y],j)=>[x,y,-(skirt[indices[j]]??0)]);
      const cap=rim.map(([x,y,h],j)=>[x,y,h+(Array.isArray(height)?height[indices[j]]:height)]);
      faces.push(...loft([rim,cap]));
    }
    // Open ironwork uses separate cap, picket and sill faces on the same sort line.
    if(panels)faces.push(...panels);
    // Painted caps have more knots than the base. Project the front face
    // from its own survey without re-segmenting the collision or sort line.
    if(profile){
      const top=[];
      let i=1;
      for(let j=0;j<profile.length;j+=2){
        const x=profile[j]/3;
        while(i<line.length-1&&line[i][0]<x)i++;
        const [a,b]=line[i-1],[c,d]=line[i];
        const y=b+(d-b)*(x-a)/(c-a);
        top.push([x,y,y-profile[j+1]/3]);
      }
      faces.push([...top,...line.toReversed().map(([x,y])=>[x,y+thickness/2,0])]);
    }
    solids.push({id,line,faces,bases,profile,openings:openings?.[id]});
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
    // The back vertex of the last ring projects highest. Preserve horizontal
    // dimensions and the original elevation of the foot.
    const tip=tips?.[id];
    if(tip){
      const [height,,depth]=rings.at(-1);
      const factor=(tip/3-depth)/height;
      for(const section of sections){
        for(const point of section)point[2]*=factor;
      }
    }
    // On a fire pedestal the widest upper ring is the stone lip. Its two
    // shoulders can be at different heights. Move the bowl with its support,
    // keeping the original footprint and the tip of the flame fixed.
    const rim=rims?.[id];
    let flameTop=flame?y-flame:null;
    if(rim){
      const width=Math.max(...rings.map(([,w])=>w));
      const lip=rings.findLastIndex(([,w])=>w>=width*.8);
      const [left,right]=rim.map(h=>h/3);
      const rise=(left+right)/2-rings[lip][0];
      const shoulder=rings[lip-2][0]===rings[lip-1][0]?lip-2:lip-1;
      for(let i=shoulder;i<sections.length-1;i++){
        for(const point of sections[i])point[2]+=rise;
        if(i<=lip){
          sections[i][0][2]+=(left-right)/2;
          sections[i][2][2]+=(right-left)/2;
        }
      }
      flameTop-=rise;
    }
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
    const rail=caps?.[id];
    solids.push({id,faces,profile:profiles?.[rail],openings:openings?.[rail],
      bases:base?[base]:[],structureOnly,depth:y,flameTop,surveyed:!!(rim||tip),goldTop:goldFrom?y-goldFrom:null});
  }
  return {ground,solids};
}
