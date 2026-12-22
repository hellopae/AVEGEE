import {patches,baked,cover} from './asia-west-baked.js';
import {heroSilhouette,patchMask} from './layout.js';
import {createFrontierNavigation} from '../dungeon-navigation.js';
import {frontierSpriteBounds} from '../frontier-layers.js';
import {stripPiece,railRuns} from '../route-scenery.js';

// Keep the v5 colour layers. Two old plinths have opaque paving around
// their flames. Move their paint under the actors on the west only. Clip
// the crossing one without shifting or resampling either half of its art.
function sceneryFor({size,layers,...rest},cols){
  const [width,height]=size,edge=baked.bounds[2]*width/cols;
  const pieces=layers.flatMap(p=>{
    if(!baked.backdrop.some(id=>p.src.endsWith('/'+id+'.webp')))return [p];
    if(p.x+p.w<=edge)return [{...p,depth:0}];
    return [{...p,depth:0,exclude:[edge,0,width,height]},{...p,exclude:[0,0,edge,height]}];
  });
  return {size,layers:pieces,...rest};
}

export async function prepareWest(row,original){
  const atlas=new Image();
  atlas.src=baked.atlas;
  await atlas.decode();
  const walkMask=patchMask(row.walkMask,patches);
  const nav=createFrontierNavigation(walkMask,row.corridor,6,patches.map(p=>p.bounds));
  // Snow is painted on the original floor. Road-distance progress also
  // drives weather, so retain just the changed values, not two pathfinders.
  const {cells,cellProgress}=original;
  const weather=new Map();
  for(let i=0;i<cells.length;i++){
    if(cells[i]&&nav.cells[i]&&nav.cellProgress[i]!==cellProgress[i])weather.set(i,cellProgress[i]);
  }
  const layout={...row,walkMask,scenery:sceneryFor(row.scenery,nav.cols),
    snowFloor:(x,y)=>!!cells[nav.index([x/nav.cols,y/nav.rows])],
    weatherProgress:p=>weather.get(nav.index(p))??nav.progress(p),
    actorMasks:()=>actorMasks(atlas,walkMask)};
  return {layout,nav};
}

function actorMasks(atlas,walkMask){
  const {cols,rows}=walkMask;
  const silhouette=heroSilhouette({heroCover:cover,walkMask});
  const masks=baked.layers.map(p=>{
    const whole={...p,depth:p.depth/rows};
    if(!p.stripDepth)return whole;
    const strips=stripPiece(whole,p.stripDepth,p.w,rows);
    return {...whole,strips,minDepth:Math.min(...strips.map(s=>s.depth)),runs:new Map()};
  });
  const buffers=[];
  function clip([x,y],height,paint,map,isolated,slot){
    const sx=map.w/cols,sy=map.h/rows;
    const [l,t,r,b]=frontierSpriteBounds(map.x+x*map.w,map.y+y*map.h,height);
    const near=masks.filter(p=>y<=p.depth&&map.x+p.x*sx<r&&map.x+(p.x+p.w)*sx>l&&
      map.y+p.y*sy<b&&map.y+(p.y+p.h)*sy>t);
    if(!near.length)return null;

    // PF3 isolates each masked actor. At 1x only, use a private surface so
    // destination-out cannot erase the ground or a neighbouring character.
    return ctx=>{
      const left=Math.floor(l),top=Math.floor(t),w=Math.ceil(r)-left,h=Math.ceil(b)-top;
      let c=ctx,buffer;
      if(!isolated){
        // A renderer can defer drawImage until the frame is flushed.
        // Do not reuse a surface still referenced by another actor.
        buffer=buffers[slot]??=document.createElement('canvas');
        if(buffer.width<w)buffer.width=w;
        if(buffer.height<h)buffer.height=h;
        c=buffer.getContext('2d');
        c.clearRect(0,0,w,h);
        c.save();
        c.translate(-left,-top);
      }else c.save();
      paint(c);
      // Use backing pixels for both the DPR transform and sprite origin.
      const {a,d,e,f}=c.getTransform();
      c.resetTransform();
      c.globalCompositeOperation='destination-out';
      for(const mask of near){
        const [u,v]=mask.source;
        for(const p of mask.strips?railRuns(mask,[y]):[mask]){
          if(y>p.depth)continue;
          c.drawImage(atlas,u+p.x-mask.x,v,p.w,p.h,
            e+a*(map.x+p.x*sx),f+d*(map.y+p.y*sy),a*p.w*sx,d*p.h*sy);
        }
      }
      c.restore();
      if(!isolated)ctx.drawImage(buffer,0,0,w,h,left,top,w,h);
    };
  }
  return {clip,silhouette};
}
