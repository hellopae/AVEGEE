import {drawSwayingTree} from './tree-sway.js';   // E5: the trees of border 3-4 sway like the town trees (clump data: img/tree-clumps/<piece.sway>.json)
const loadedScenery=new WeakMap();

function loadPiece(piece,width,height,unit=1){
  const image=new Image();
  // E5: a layer with `sway:'<data stem>'` is a tree picture of its own (alpha cut-out): tree-sway.js finds its clump data by that name, whatever the file is called
  if(piece.sway)image.__treeSrc=piece.sway+'.webp';
  image.src=piece.src;
  return image.decode().then(()=>{
    const whole={
    image,
    x:piece.x/width,y:piece.y/height,w:piece.w/width,h:piece.h/height,
    depth:piece.depth/height,rootX:Number.isFinite(piece.rootX)?piece.rootX/width:null,
    // E6: `unit` = artwork px per layout unit (border 1-2 is laid out in 1672-wide world units, 3 px each): the sway is drawn in artwork units so the wind (tuned on the 5016-wide picture) is the same on every route
    tree:piece.sway?{x:piece.x*unit,y:piece.y*unit,w:piece.w*unit,h:piece.h*unit,mapW:width*unit,mapH:height*unit}:null
    };
    return piece.stripDepth?stripPiece(whole,piece.stripDepth,piece.w,height):whole;
  });
}
// N3b: a slanted rail / wall picture has ONE depth in the old data, so a hero who stands behind its lower end was drawn in front of it.  `stripDepth:{unit,depths}` cuts the picture into vertical strips of `unit` world units
// (a crop of the SAME picture, nothing is drawn or recoloured) and gives each strip its own depth (= the lowest opaque row of that strip, measured by scripts/build-border12-strip-depths.py).
export function stripPiece(whole,{unit,depths},w,height){
  return depths.map((d,i)=>{
    const a=i*unit/w,b=Math.min(1,(i+1)*unit/w);
    return {...whole,x:whole.x+whole.w*a,w:whole.w*(b-a),depth:d/height,crop:{a,b}};
  });
}

// Feet at the base still draw behind the foreground. Preserve insertion order
// for two actors or two pieces with the same depth.
export const compareSceneryDepth = (aY,bY,aForeground,bForeground) =>
  aY-bY || Number(aForeground)-Number(bForeground);

export function loadRouteScenery(scenery){
  if(loadedScenery.has(scenery))return loadedScenery.get(scenery);
  const {size:[width,height],tiles,layers,treeUnit=1}=scenery;
  const load=piece=>loadPiece(piece,width,height,treeUnit);
  const pending=Promise.all([Promise.all(tiles.map(load)),Promise.all(layers.map(load))])
    .then(([terrain,foreground])=>({terrain:terrain.flat(),foreground:foreground.flat()}))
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
  if(piece.crop){const iw=piece.image.naturalWidth||piece.image.width,ih=piece.image.naturalHeight||piece.image.height;   // N3b: one strip of a depth-striped picture
    ctx.drawImage(piece.image,piece.crop.a*iw,0,(piece.crop.b-piece.crop.a)*iw,ih,x0,y0,Math.round(right)-x0,Math.round(bottom)-y0);}
  else ctx.drawImage(piece.image,x0,y0,Math.round(right)-x0,Math.round(bottom)-y0);
  if(faded)ctx.restore();
}
