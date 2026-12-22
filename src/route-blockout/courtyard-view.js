import {heroSilhouette} from './layout.js';
import {baked,cover} from './courtyard-baked.js';
import {stripPiece,railRuns,compareSceneryDepth} from '../route-scenery.js';
import {frontierSpriteBounds} from '../frontier-layers.js';

const [,,cols,rows]=baked.bounds;

// Keep a stationary mob's central body out of the foreground. A moving mob
// can pass behind it, but the player needs a visible target at the end.
export function clearStand(x,y){
  const u=x*cols,v=y*rows;
  return !baked.layers.some(p=>p.depth>=v&&p.y<v&&p.y+p.h>v-83&&p.x<u+18&&p.x+p.w>u-18);
}

// Two sentries pace across the ends of the central fences. Keep the west
// station and move the east one into the gap beside the red bush. The
// whole beat, including vertical sway, must fit between the posts.
export function placeSentries(crowd){
  for(const en of crowd){
    if(en.y!==.43)continue;
    if(en.x===.21)en.sway.ax=12/cols;
    if(en.x===.80){
      en.x=1331/cols;
      en.y=419/rows;
      en.sway.ax=1/cols;
    }
  }
}

export function courtyardView(atlas){
  const silhouette=heroSilhouette({heroCover:cover,walkMask:{cols,rows}});
  const masks=baked.layers.map(p=>{
    const [u,v]=p.source;
    const whole={x:p.x,y:p.y,w:p.w,h:p.h,depth:p.depth/rows,u,v};
    if(!p.stripDepth)return whole;
    const strips=stripPiece(whole,p.stripDepth,p.w,rows);
    return {...whole,strips,minDepth:Math.min(...strips.map(s=>s.depth)),runs:new Map()};
  });
  // The old cutouts are part of the static paint. On split canvases we can
  // erase directly on an isolated sprite layer. The single-canvas path
  // uses a private buffer so it never erases the ground or other actors.
  const buffers=new Map();
  function clip(x,y,h,paint,box,isolated=false,lit=false){
    const [l,t,r,b]=frontierSpriteBounds(box.ox+x*box.w,box.oy+y*box.h,h);
    const sx=box.w/cols,sy=box.h/rows;
    const cuts=!atlas.ok?[]:masks.filter(p=>compareSceneryDepth(y,p.depth,false,true)<0&&
      box.ox+p.x*sx<r&&box.ox+(p.x+p.w)*sx>l&&box.oy+p.y*sy<b&&box.oy+(p.y+p.h)*sy>t);
    if(!cuts.length&&!lit)return paint;
    const draw=c=>{
      paint(c);
      if(!cuts.length)return;
      c.globalCompositeOperation='destination-out';
      for(const mask of cuts){
        const runs=mask.strips?railRuns(mask,[y]):[mask];
        for(const p of runs)if(compareSceneryDepth(y,p.depth,false,true)<0){
          c.drawImage(atlas.el,mask.u+p.x-mask.x,p.v,p.w,p.h,
            box.ox+p.x*sx,box.oy+p.y*sy,p.w*sx,p.h*sy);
        }
      }
    };
    if(isolated)return draw;
    const left=Math.floor(l),top=Math.floor(t),w=Math.ceil(r)-left,height=Math.ceil(b)-top;
    return ctx=>{
      const key=h>box.h*.15?'boss':'sprite';
      if(!buffers.has(key))buffers.set(key,document.createElement('canvas'));
      const buffer=buffers.get(key);
      if(buffer.width<w)buffer.width=w;
      if(buffer.height<height)buffer.height=height;
      const c=buffer.getContext('2d');
      c.save();
      c.clearRect(0,0,w,height);
      c.translate(-left,-top);
      c.imageSmoothingEnabled=false;
      draw(c);
      c.restore();
      ctx.drawImage(buffer,0,0,w,height,left,top,w,height);
    };
  }
  return {clip,silhouette};
}
