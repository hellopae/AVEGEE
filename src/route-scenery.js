import {drawSwayingTree} from './tree-sway.js';   // E5: the trees of border 3-4 sway like the town trees (clump data: img/tree-clumps/<piece.sway>.json)
const loadedScenery=new WeakMap();

function loadPiece(piece,width,height,unit=1){
  const image=new Image();
  // E5: a layer with `sway:'<data stem>'` is a tree picture of its own (alpha cut-out): tree-sway.js finds its clump data by that name, whatever the file is called
  if(piece.sway)image.__treeSrc=piece.sway+'.webp';
  image.src=piece.src;
  return image.decode().then(()=>({
    image,
    x:piece.x/width,y:piece.y/height,w:piece.w/width,h:piece.h/height,
    depth:piece.depth/height,rootX:Number.isFinite(piece.rootX)?piece.rootX/width:null,
    // E6: `unit` = artwork px per layout unit (border 1-2 is laid out in 1672-wide world units, 3 px each): the sway is drawn in artwork units so the wind (tuned on the 5016-wide picture) is the same on every route
    tree:piece.sway?{x:piece.x*unit,y:piece.y*unit,w:piece.w*unit,h:piece.h*unit,mapW:width*unit,mapH:height*unit}:null
  }));
}

export function loadRouteScenery(scenery){
  if(loadedScenery.has(scenery))return loadedScenery.get(scenery);
  const {size:[width,height],tiles,layers,treeUnit=1}=scenery;
  const load=piece=>loadPiece(piece,width,height,treeUnit);
  const pending=Promise.all([Promise.all(tiles.map(load)),Promise.all(layers.map(load))])
    .then(([terrain,foreground])=>({terrain,foreground}))
    .catch(error=>{loadedScenery.delete(scenery);throw error;});
  loadedScenery.set(scenery,pending);
  return pending;
}

/** fx = {time (ms, the view's own clock - it stands still while paused), reduced}: a tree piece sways unless motion is reduced. */
export function drawSceneryPiece(ctx,piece,{x,y,w,h},viewport,hero=null,fx=null){
  const left=x+piece.x*w,top=y+piece.y*h;
  const right=x+(piece.x+piece.w)*w,bottom=y+(piece.y+piece.h)*h;
  if(right<=0||bottom<=0||left>=viewport.width||top>=viewport.height)return;
  // Round the shared edges so adjacent tiles meet at the same destination pixel.
  if(piece.tree&&fx&&!fx.reduced){
    // draw in the scenery's own units (the 5016-wide picture): the wind of tree-wind.js is tuned on map units, so every tree feels the same gust whatever the zoom
    const t=piece.tree,sx=w/t.mapW,sy=h/t.mapH;
    ctx.save();ctx.translate(x,y);ctx.scale(sx,sy);
    drawSwayingTree(ctx,piece.image,t.x,t.y,t.w,t.h,fx.time,t.x+t.w/2,t.y+t.h);
    ctx.restore();return;
  }
  const x0=Math.round(left),y0=Math.round(top);
  const faded=hero&&Number.isFinite(piece.rootX)&&Math.abs(hero[0]-piece.rootX)<piece.w*.45
    &&hero[1]<piece.depth&&hero[1]>piece.y;
  if(faded){ctx.save();ctx.globalAlpha=.4;}
  ctx.drawImage(piece.image,x0,y0,Math.round(right)-x0,Math.round(bottom)-y0);
  if(faded)ctx.restore();
}
