import {patches,baked,cover} from './asia-west-baked.js';
import {decodedArt} from '../decoded-art.js';
import {heroSilhouette,patchMask} from './layout.js';
import {prepareFrontierNavigation,frontierGate} from '../dungeon-navigation.js';
import {frontierSpriteBounds} from '../frontier-layers.js';
import {stripPiece,railRuns,maskSlice} from '../route-scenery.js';

export async function prepareWest(row,original){
  const atlas=await decodedArt(baked.atlas);
  const walkMask=patchMask({...row.walkMask,runs:[]},patches);
  const nav=await prepareFrontierNavigation(walkMask,row.corridor,6,patches.map(p=>p.bounds),frontierGate(row));
  // Snow is painted on the original floor. Road-distance progress also
  // drives weather, so retain just the changed values, not two pathfinders.
  const {cells,cellProgress}=original;
  const weather=new Map();
  for(let i=0;i<cells.length;i++){
    if(cells[i]&&nav.cells[i]&&nav.cellProgress[i]!==cellProgress[i])weather.set(i,cellProgress[i]);
  }
  // Keep the original colours and crop boundaries, but sort the static
  // masonry behind every actor. Only the projected masks clip the actors.
  const backdrop=new Set(row.scenery.layers.filter(p=>baked.backdrop.some(id=>p.src.endsWith('/'+id+'.webp'))));
  const layout={...row,walkMask,scenery:{...row.scenery,backdrop},
    // FB12B-X4 (owner 25 Dec, u8): the way-back arrow at the gate, traced from the owner's drawing on a 4224x2377 map
    startArrow:{tip:[512/4224,436/2377],tail:[551/4224,468/2377]},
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
  function clip([x,y],height,paint,map,isolated,slot,viewport){
    const sx=map.w/cols,sy=map.h/rows;
    const [l,t,r,b]=frontierSpriteBounds(map.x+x*map.w,map.y+y*map.h,height);
    // Offscreen patrols need no private surface or rail runs.
    if(viewport&&(r<=0||b<=0||l>=viewport.width||t>=viewport.height))return null;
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
        const {image,u,v}=maskSlice(atlas,mask);
        for(const p of mask.strips?railRuns(mask,[y]):[mask]){
          if(y>p.depth)continue;
          c.drawImage(image,u+p.x-mask.x,v,p.w,p.h,
            e+a*(map.x+p.x*sx),f+d*(map.y+p.y*sy),a*p.w*sx,d*p.h*sy);
        }
      }
      c.restore();
      if(!isolated)ctx.drawImage(buffer,0,0,w,h,left,top,w,h);
    };
  }
  return {clip,silhouette};
}
