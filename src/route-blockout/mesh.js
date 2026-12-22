// The dev viewer and offline baker consume the same faces. No mesh in the game.
function loft(rings) {
  const faces=[rings[0],rings.at(-1)];
  for(let i=1;i<rings.length;i++){
    const a=rings[i-1],b=rings[i];
    for(let j=0;j<4;j++){
      const k=(j+1)%4;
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
  for(const {id,line,thickness,height} of rails){
    const faces=[],bases=[];
    for(let i=1;i<line.length;i++){
      const span=line.slice(i-1,i+1);
      const base=[...span.map(([x,y])=>[x,y-thickness/2,0]),
        ...span.reverse().map(([x,y])=>[x,y+thickness/2,0])];
      bases.push(base);
      faces.push(...loft([base,base.map(([x,y])=>[x,y,height])]));
    }
    solids.push({id,line,faces,bases});
  }
  for(const {id,at:[x,y],rings,flame,goldFrom,eaves=[]} of posts){
    const sections=rings.map(([h,w,d,dx=0])=>[
      [x+dx-w,y,h],[x+dx,y-d,h],[x+dx+w,y,h],[x+dx,y+d,h]
    ]);
    const base=sections.find(r=>r[0][2]===0);
    const faces=loft(sections);
    for(const ridge of eaves)faces.push(ridge.map(([dx,h])=>[x+dx,y,h]));
    solids.push({id,faces,bases:[base],depth:y,flameTop:flame?y-flame:null,goldTop:goldFrom?y-goldFrom:null});
  }
  return {ground,solids};
}
