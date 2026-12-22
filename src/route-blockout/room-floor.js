import {roomFloors} from './rooms-baked.js';

export function roomBlockout(zone,key,image,search=globalThis.location?.search) {
  const floor=roomFloors[key];
  if(zone!=='th'||!floor||image!==floor.image)return null;
  const params=new URLSearchParams(search);
  if(params.get('blockout')!=='1')return null;
  const {width,height,step,bands,depth}=floor;
  const rows=new Array(step*bands.length);
  for(const [index,band] of bands.entries()){
    const start=index*step;
    const runs=JSON.parse(band);
    for(let i=0;i<runs.length;i++){
      const [offset,row]=runs[i];
      rows.fill(row,start+offset,start+(runs[i+1]?.[0]??step));
    }
  }
  function inside(u,v) {
    const row=rows[Math.floor(v*height)],x=u*width;
    if(!row||v>=1)return false;
    for(let i=0;i<row.length;i+=2){
      if(x<row[i])return false;
      if(x<row[i+1])return true;
    }
    return false;
  }
  // Project onto the nearest open interval in picture pixels. Room taps,
  // scripted walkTo and keyboard collision must see the same floor.
  function snap(u,v) {
    if(inside(u,v))return [u,v];
    const x=u*width,y=v*height;
    let best=Infinity,at;
    for(let j=0;j<height;j++){
      const dy=j+.5-y;
      if(dy*dy>=best)continue;
      const row=rows[j];
      for(let i=0;i<row.length;i+=2){
        const a=Math.min(row[i+1]-.5,Math.max(row[i]+.5,x));
        const d=(a-x)**2+dy*dy;
        if(d<best){best=d;at=[a/width,(j+.5)/height];}
      }
    }
    return at;
  }
  const layerDepth=({src,y})=>depth[src]===undefined?y:depth[src]/height;
  // Preserve the order of overlapping scenery. Lift only the passing
  // actor in the sort, using the nearest (largest y) edge under its feet.
  const slopes=floor.sloped?.map(base=>({base,depth:Math.max(...base.map(p=>p[1]))}));
  function heroDepth(u,v){
    if(!slopes)return v;
    const x=u*width,y=v*height;
    let sort=v;
    for(const {base,depth} of slopes){
      if(y>=depth)continue;
      let edge=-Infinity;
      for(let i=0,j=base.length-1;i<base.length;j=i++){
        const [a,b]=base[j],[c,d]=base[i];
        if((a>x)!==(c>x))edge=Math.max(edge,b+(d-b)*(x-a)/(c-a));
      }
      if(edge>-Infinity&&y>edge)sort=Math.max(sort,depth/height);
    }
    return sort;
  }
  const frontDepth=floor.frontDepth==null?null:floor.frontDepth/height;
  const frontClip=floor.frontClip?.map(([x,y])=>[x/width,y/height]);
  const landing=floor.landing&&[floor.landing[0]/width,floor.landing[1]/height];
  return {key,width,height,rows,inside,snap,layerDepth,heroDepth,frontDepth,frontClip,
    landing,layerRows:floor.layerRows,lit:params.get('light')!=='0'};
}
