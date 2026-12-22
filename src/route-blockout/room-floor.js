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
  // Check the full x interval crossed in each scanline, including sub-pixel
  // corners that may fall between two samples of a long tap.
  function clear(u,v,a,b){
    if(!inside(u,v)||!inside(a,b))return false;
    if(v>b)return clear(a,b,u,v);
    const top=v*height,bottom=b*height;
    let left=u*width;
    for(let y=Math.floor(top);y<=bottom;y++){
      const right=y+1>=bottom ? a*width : (u+(a-u)*(y+1-top)/(bottom-top))*width;
      const row=rows[y];
      let ok=false;
      for(let i=0;i<row.length;i+=2){
        if(Math.min(left,right)>=row[i]&&Math.max(left,right)<row[i+1]){
          ok=true;
          break;
        }
      }
      if(!ok)return false;
      left=right;
    }
    return true;
  }

  // Search only on blocked taps. Join overlapping horizontal runs on
  // adjacent rows, then remove bends with a clear line of sight.
  function route(from,to){
    if(clear(...from,...to))return [];
    const spans=rows.map((row,y)=>{
      const runs=[];
      for(let i=0;i<row.length;i+=2)runs.push({y,left:row[i],right:row[i+1]});
      return runs;
    });
    const runAt=([u,v])=>spans[Math.floor(v*height)].find(r=>r.left<=u*width&&u*width<r.right);
    const start=runAt(from),end=runAt(to);
    if(!start||!end)return [];
    start.prev=start;
    const queue=[start];
    for(const row of queue){
      if(row===end)break;
      for(const y of [row.y-1,row.y+1])for(const next of spans[y]||[]){
        if(next.prev||row.left>=next.right||row.right<=next.left)continue;
        next.prev=row;
        queue.push(next);
      }
    }
    const steps=[to];
    let x=to[0]*width;
    for(let row=end;row!==start;row=row.prev){
      const prev=row.prev;
      if(!prev)return [];
      x=Math.max(row.left+.5,prev.left+.5,Math.min(x,row.right-.5,prev.right-.5));
      steps.push([x/width,(row.y+.5)/height],[x/width,(prev.y+.5)/height]);
    }
    const bends=[];
    for(let i=steps.length-1;i>=0;){
      let j=0;
      while(j<i&&!clear(...from,...steps[j]))j++;
      if(j===0)break;
      from=steps[j];
      bends.push(from);
      i=j-1;
    }
    return bends;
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
  const layers=Object.keys(depth).map(src=>({src,y:layerDepth({src})}));
  return {key,width,height,rows,inside,snap,layerDepth,heroDepth,frontDepth,front:floor.front,layers,
    route,clear,layerRows:floor.layerRows,lit:params.get('light')!=='0'};
}
