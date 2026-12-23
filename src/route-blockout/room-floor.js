import {roomFloors,asiaRoomFloors,westRoomFloors,cyberhellRoomFloors} from './rooms-baked.js';

export function roomWalkGrid({width,height,step,bands}) {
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
  return {rows,inside,snap,route,clear};
}

export function roomBlockout(zone,key,image,search=globalThis.location?.search) {
  const floor=zone==='th'?roomFloors[key]:zone==='asia'?asiaRoomFloors[key]:zone==='west'?westRoomFloors[key]
    :zone==='cyberhell'?cyberhellRoomFloors[key]:null;
  if(!floor||image!==floor.image)return null;
  const params=new URLSearchParams(search);
  const mode=params.get('blockout');
  // The new Asia canteen has no legacy rectangle. Its stair rails apply in every mode.
  if(!(zone==='asia'&&key==='canteen') && (zone==='th'?mode==='0':mode!=='1'))return null;
  const {width,height,depth}=floor;
  const {rows,inside,snap,route,clear}=roomWalkGrid(floor);
  const layerDepth=({src,y})=>depth[src]===undefined?y:depth[src]/height;
  // Preserve the order of overlapping scenery. Lift only the passing
  // actor in the sort, using the nearest (largest y) edge under its feet.
  const slopes=floor.sloped?.map(base=>{
    const xs=base.map(p=>p[0]);
    return {base,left:Math.min(...xs),right:Math.max(...xs),depth:Math.max(...base.map(p=>p[1]))};
  });
  function heroDepth(u,v){
    if(!slopes)return v;
    const centre=u*width,y=v*height;
    let sort=v;
    for(const {base,depth,left,right} of slopes){
      if(y>=depth)continue;
      // At a narrow gap between ice blocks the feet can clear a corner
      // while the body still overlaps it. Sort at the nearest edge.
      let x=centre;
      if(zone!=='th'){
        if(x<left-11||x>right+11)continue;
        x=Math.max(left,Math.min(x,right-.001));
      }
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
  return {zone,key,width,height,fades:floor.fades,rows,inside,snap,layerDepth,heroDepth,frontDepth,front:floor.front,layers,
    route,clear,layerRows:floor.layerRows,lit:params.get('light')!=='0'};
}

// Individual tall objects sharing a full-frame cut. These windows separate
// neighbours, never define silhouettes. Only painted alpha covers the actor.
// Coordinates are in the same survey units as the mesh footprints.
const tallFront={
  krata:[[368,358,423,466],[577,358,632,466]],
  sala:[[370,375,412,470],[588,375,630,470]],
  // The parapets of the pavilion hide all of Yama but the hat tip.
  tea:[[16,255,402,500],[600,300,1000,522]],
  dab:[[389,365,438,502],[562,365,611,502]],
  lokan:[[352,345,453,488],[547,345,648,488]],
  ngiw:[[112,303,144,407],[164,354,195,449],[200,352,241,461],
    [346,368,373,465],[373,370,424,480],[576,370,627,480],[627,368,654,465],
    [817,354,842,449],[865,310,893,406]],
  lan:[[313,395,349,469],[349,350,465,493],[535,350,651,493],[651,395,687,469]],
  sawan:[[166,399,213,454],[330,373,402,495],[402,369,434,488],[566,369,598,488],[598,373,670,495],[787,399,834,454]],
  tarang:[[308,390,359,493],[359,390,416,493],[584,390,641,493],[641,390,692,493]],
  krajok:[[375,358,460,504],[540,358,625,504]],
};
const tallLayers={
  shed:[[823,120,1000,404]],forge:[[768,244,850,384]],
  dummy:[[781,202,861,332]],thorns:[[748,200,833,335]],
  'ice-large':[[765,245,815,322],[815,230,871,322],[871,210,949,322]],
  pavilion:[[731,90,995,381]],scaffold:[[10,213,199,390]],
};

export function coveredFraction(actor,cover){
  let total=0,hidden=0;
  for(let i=3;i<actor.length;i+=4){
    total+=actor[i];
    hidden+=actor[i]*cover[i];
  }
  return total ? hidden/(255*total) : 0;
}

export function fadeOpacity(state,fraction,ms,tree=false,reduced=false){
  const threshold=tree ? .5 : .7;
  // Separate release threshold so a moving leaf or a gait frame cannot
  // toggle the fade repeatedly as the hero stops at an edge.
  state.faded=fraction>threshold-(state.faded ? .08 : 0);
  const target=state.faded?(tree ? .45 : .55):1;
  if(reduced)return state.opacity=target;
  const old=state.opacity??1;
  const step=Math.min(50,Math.max(0,ms))/240;
  return state.opacity=old+Math.sign(target-old)*Math.min(Math.abs(target-old),step);
}

// Reuse one small CPU canvas per room. Rasterize only near a candidate
// occluder and sample the current pose once, independently of other actors.
export function roomFades(plan){
  const groups=new Map();
  for(const {src,y} of [...plan.layers,{src:plan.front,y:plan.frontDepth??1}]){
    // The posts and rice steamer share the sloping counter's cut. Limit
    // their fade to that fixture so the cooks stay behind the serving lip.
    if(plan.zone==='asia'&&plan.key==='canteen'&&src.includes('-counter-')){
      groups.set(src,[{bounds:[413,72,448,239],y},{bounds:[661,135,745,332],y}]);
      continue;
    }
    if(plan.zone==='asia'||plan.zone==='west'||plan.zone==='cyberhell'){
      const fade=plan.fades?.[src];
      if(fade)groups.set(src,[{y,tree:fade.tree,rows:JSON.parse(fade.rows)}]);
      continue;
    }
    const name=src.split('th-'+plan.key+'-')[1]?.split('-v')[0];
    const parts=name==='front'?tallFront[plan.key]:tallLayers[name];
    if(parts)groups.set(src,parts.map(bounds=>({bounds,y})));
  }
  let sample,last;
  return (time,box,x,y,h,depth,paintHero,reduced=false)=>{
    const dt=time-(last??time);
    last=time;
    let hero;
    function raster(draw){
      if(!sample){
        const tile=document.createElement('canvas');
        tile.width=tile.height=80;
        sample=tile.getContext('2d',{willReadFrequently:true});
      }
      sample.clearRect(0,0,80,80);
      sample.save();
      const scale=52/h;
      sample.setTransform(scale,0,0,scale,40-x*scale,65-y*scale);
      draw(sample);
      sample.restore();
      return sample.getImageData(0,0,80,80).data;
    }
    function overlap(rect,draw){
      const [left,top,width,height]=rect;
      if(x+h*.75<left||x-h*.75>left+width||y<top||y-h*1.25>top+height||typeof document==='undefined')return 0;
      hero??=raster(c=>paintHero(c,false));
      return coveredFraction(hero,raster(draw));
    }
    function tree(state,rect,draw){
      const behind=state.canopyY==null||depth<state.canopyY;
      return fadeOpacity(state,behind?overlap(rect,draw):0,dt,true);
    }
    function parts(src,draw){
      const faded=[];
      for(const part of groups.get(src)||[]){
        if(part.rows){
          // Separate painted cuts can fade as a whole. The two bands
          // encode the same enter/leave thresholds as fadeOpacity.
          const row=part.rows[Math.floor((y-box.oy)*plan.height/box.h)];
          const spans=row?.[part.faded?1:0]??[];
          const u=(x-box.ox)*plan.width/box.w;
          let covered=false;
          for(let i=0;i<spans.length;i+=2)if(u>=spans[i]&&u<spans[i+1])covered=true;
          const hidden=depth<part.y&&covered;
          const opacity=fadeOpacity(part,hidden?1:0,dt,part.tree,reduced);
          if(opacity<1)faded.push({opacity});
          continue;
        }
        const [l,t,r,b]=part.bounds;
        const px=u=>Math.round(box.ox+u*box.w/plan.width);
        const py=v=>Math.round(box.oy+v*box.h/plan.height);
        const rect=[px(l),py(t),px(r)-px(l),py(b)-py(t)];
        const fraction=depth>=part.y?0:overlap(rect,c=>{
          c.beginPath();c.rect(...rect);c.clip();draw(c);
        });
        const opacity=fadeOpacity(part,fraction,dt);
        if(opacity<1)faded.push({rect,opacity});
      }
      return faded;
    }
    return {tree,parts};
  };
}
