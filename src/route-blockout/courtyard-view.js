import {heroSilhouette} from './layout.js';
import {baked,cover} from './courtyard-baked.js';
import {stripPiece,railRuns,compareSceneryDepth} from '../route-scenery.js';
import {frontierSpriteBounds} from '../frontier-layers.js';

const [,,cols,rows]=baked.bounds;

// Keep a stationary mob's central body out of the foreground. A moving mob
// can pass behind it, but the player needs a visible target at the end.
export function clearStand(x,y,court=baked){
  const u=x*cols,v=y*rows;
  return !court.layers.some(p=>p.depth>=v&&p.y<v&&p.y+p.h>v-83&&p.x<u+18&&p.x+p.w>u-18);
}

// Original BP3 stations. Match before applying any overrides so spare
// spawn points and guards in other rows keep their authored beats.
const defaultSentries=[
  {x:.21,y:.43,beat:12},{x:.80,y:.43,standX:1331,standY:419,beat:1}
];
export function placeSentries(crowd,court=baked){
  const stations=court.sentries??defaultSentries;
  for(const en of crowd){
    const station=stations.find(p=>p.x===en.x&&p.y===en.y);
    if(!station)continue;
    if(station.standX!=null)en.x=station.standX/cols;
    if(station.standY!=null)en.y=station.standY/rows;
    en.sway.ax=station.beat/cols;
  }
}

export function courtyardView(atlas,court={baked,cover}){
  const silhouette=heroSilhouette({heroCover:court.cover,walkMask:{cols,rows}});
  const flames=new Set(court.baked.lighting?.electric?court.baked.fires.map(f=>f[0]):[]);
  const masks=court.baked.layers.map(p=>{
    const [u,v]=p.source;
    const whole={x:p.x,y:p.y,w:p.w,h:p.h,depth:p.depth/rows,u,v,treeCover:p.treeCover,flame:flames.has(p.id)};
    if(!p.stripDepth)return whole;
    const strips=stripPiece(whole,p.stripDepth,p.w,rows);
    return {...whole,strips,minDepth:Math.min(...strips.map(s=>s.depth)),runs:new Map()};
  });
  // The old cutouts are part of the static paint. On split canvases we can
  // erase directly on an isolated sprite layer. The single-canvas path
  // uses a private buffer so it never erases the ground or other actors.
  const buffers=new Map();
  const arcs=masks.filter(p=>p.flame);
  function clip(x,y,h,paint,box,isolated=false,lit=false,outline=false){
    const [l,t,r,b]=frontierSpriteBounds(box.ox+x*box.w,box.oy+y*box.h,h);
    const sx=box.w/cols,sy=box.h/rows;
    // An outline can show through masonry, but a painted arc in front
    // must remain intact even when the outline is fading away.
    const cuts=!atlas.ok?[]:(outline?arcs:masks).filter(p=>compareSceneryDepth(y,p.depth,false,true)<0&&
      box.ox+p.x*sx<r&&box.ox+(p.x+p.w)*sx>l&&box.oy+p.y*sy<b&&box.oy+(p.y+p.h)*sy>t);
    if(!cuts.length&&!lit)return paint;
    const draw=c=>{
      paint(c);
      if(!cuts.length)return;
      c.globalCompositeOperation='destination-out';
      for(const mask of cuts){
        // The paint is already on the ground. Erasing 45% of the
        // isolated actor lets exactly that much of the tree show through.
        const row=mask.treeCover?.[Math.floor(y*rows)];
        const fade=row?.some((a,i)=>i%2===0&&x*cols>=a&&x*cols<row[i+1]);
        if(fade)c.globalAlpha=.45;
        const runs=mask.strips?railRuns(mask,[y]):[mask];
        for(const p of runs)if(compareSceneryDepth(y,p.depth,false,true)<0){
          c.drawImage(atlas.el,mask.u+p.x-mask.x,p.v,p.w,p.h,
            box.ox+p.x*sx,box.oy+p.y*sy,p.w*sx,p.h*sy);
        }
        if(fade)c.globalAlpha=1;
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
