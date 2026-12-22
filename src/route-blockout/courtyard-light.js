import {LossMap} from '../gpu-budget.js';
import {drawLocalLight} from '../scene-style.js';
import {drawAsiaSunRays} from '../sun-shafts.js';
import {drawFogBank,FOG_FX} from '../zone3-fog.js';

// All positions and radii are in the native BP3 projection, before camera and DPR.
const FIRE=.81, WARMTH=.26, SHADOW=.54, SHAFT=.96;
const rearMist={...FOG_FX,peak:.14,layers:{high:2,performance:1}};
const nearMist={...FOG_FX,peak:.22,layers:{high:2,performance:2}};
const rear=[[408,260,670,142],[855,326,840,118],[1300,258,650,155],[595,564,790,112]];
const near=[[1180,650,610,136],[436,761,785,134],[1088,767,758,152],
  [356,891,900,178],[1324,898,865,195]];

export function courtyardFires(blockout) {
  return blockout.layers.filter(p=>/^(inner|outer)-|-(lamp|fire|altar)$/.test(p.id))
    .map(({id,x,y,w,depth},i)=>({
      id,x:x+(w-1)/2,y:depth,flame:y+9+w*.16,radius:92+w*1.45,phase:i*2.4
    }));
}

export function firePower(fire,time,reduced) {
  if(reduced)return FIRE;
  const p=fire.phase;
  return Math.min(1,FIRE*(1+.13*Math.sin(time/(174+p)+p)+.08*Math.sin(time/(69+p)+2*p)));
}

export function nearestFire(fires,x,y) {
  let best=null,d2=Infinity,second=Infinity;
  for(const fire of fires){
    const dx=x-fire.x,dy=y-fire.y,d=dx*dx+dy*dy;
    if(d<d2){second=d2;d2=d;best=fire;}
    else if(d<second)second=d;
  }
  if(!best||d2>=best.radius**2)return null;
  const a=1-d2/best.radius**2;
  // Fade the directional component where two lamps are equally close.
  const distance=Math.sqrt(d2),direction=Math.min(1,(Math.sqrt(second)-distance)/20);
  return {fire:best,dx:x-best.x,dy:y-best.y,distance,direction,weight:a*a};
}

function mist(ctx,banks,style,t,front){
  banks.forEach(([x,cy,pw,ph],i)=>{
    const cx=x+Math.sin(i*2+t*(front ? .10 : .065))*(front?62:46);
    drawFogBank(ctx,{cx,cy,pw,ph,i,j:front?1:0,dens:.85,t},style);
  });
}

// Only called on a cleared single-actor surface, before the BP3 cutouts.
// Fade out above the contact shadow. Source-atop preserves even partial alpha.
export function lightActor(ctx,x,y,h,{dx,dy,distance,direction,weight,fire},time,reduced){
  const power=weight*firePower(fire,time,reduced);
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(h,h);
  ctx.globalCompositeOperation='source-atop';
  ctx.globalAlpha=WARMTH*power;
  const side=-.25*direction*dx/Math.max(1,distance);
  const warmth=ctx.createRadialGradient(side,-.71,0,side,-.71,.59);
  warmth.addColorStop(0,'#ffbd53');
  warmth.addColorStop(.52,'rgba(255,144,37,.62)');
  warmth.addColorStop(1,'rgba(255,112,24,0)');
  ctx.fillStyle=warmth;
  ctx.fillRect(-1.25,-1.65,2.5,1.51);

  // Project only the cast shadow onto the foreshortened paving.
  ctx.globalCompositeOperation='destination-over';
  ctx.globalAlpha=SHADOW*power*direction;
  ctx.scale(1,.48);
  ctx.rotate(Math.atan2(dy,dx));
  ctx.translate(.25,0);
  ctx.scale(.44,.22);
  const shade=ctx.createRadialGradient(0,0,0,0,0,1);
  shade.addColorStop(0,'#160a19');
  shade.addColorStop(1,'rgba(12,5,17,0)');
  ctx.fillStyle=shade;
  ctx.fillRect(-1,-1,2,2);
  ctx.restore();
}

// Bake the flame halo and two concentric pools with the shared th glow.
// Opposite posts of each size share a texture. Only opacity changes per frame.
function fireSprite(cache,f){
  const lift=(f.y-f.flame)/f.radius;
  if(!cache.has(lift)){
    const tile=document.createElement('canvas');
    tile.width=160;tile.height=144;
    const c=tile.getContext('2d');
    c.translate(80,96);
    drawLocalLight(c,'th',0,-80*lift,42,0,true);
    c.scale(1,.56);
    drawLocalLight(c,'th',0,0,80,0,true);
    drawLocalLight(c,'th',0,0,53,0,true);
    cache.set(lift,tile);
  }
  return cache.get(lift);
}

// ?light=2: hold the surroundings back with a violet dusk and let every lamp and
// the arch open it again, so the painted colours survive inside the light.
const DUSK='rgba(20,10,44,.50)', DUSK_SCALE=4;
const duskRear={...rearMist,peak:.20},duskNear={...nearMist,peak:.36};
function duskLayer(cols,rows,centre){
  let tile=null,hole=null;
  const w=Math.ceil(cols/DUSK_SCALE),h=Math.ceil(rows/DUSK_SCALE);
  return (fires,time,reduced)=>{
    if(!tile){
      tile=document.createElement('canvas');tile.width=w;tile.height=h;
      hole=document.createElement('canvas');hole.width=hole.height=128;
      const c=hole.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64);
      g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.35,'rgba(0,0,0,.82)');
      g.addColorStop(.7,'rgba(0,0,0,.30)');g.addColorStop(1,'rgba(0,0,0,0)');
      c.fillStyle=g;c.fillRect(0,0,128,128);
    }
    const c=tile.getContext('2d');
    c.setTransform(1,0,0,1,0,0);
    c.globalCompositeOperation='source-over';c.globalAlpha=1;
    c.clearRect(0,0,w,h);c.fillStyle=DUSK;c.fillRect(0,0,w,h);
    c.scale(1/DUSK_SCALE,1/DUSK_SCALE);
    c.globalCompositeOperation='destination-out';
    for(const f of fires){
      const p=firePower(f,time,reduced),r=f.radius*(1.45+.12*p);
      c.globalAlpha=Math.min(1,p*1.15);
      c.drawImage(hole,f.x-r,f.y-r*.78,2*r,1.4*r);
    }
    c.globalAlpha=.85;
    c.drawImage(hole,centre-190,-40,380,520);
    return tile;
  };
}

// A warm fan falling from the arch, wide and soft at the far end.
function drawArchLight(ctx,centre,time,reduced){
  const sway=reduced?0:Math.sin(time/2600)*6;
  ctx.save();
  for(const [spread,length,alpha] of [[150,410,.15],[95,340,.15],[48,270,.14]]){
    const g=ctx.createLinearGradient(0,70,0,70+length);
    g.addColorStop(0,`rgba(255,214,140,${alpha})`);
    g.addColorStop(.5,`rgba(255,196,116,${alpha*.55})`);
    g.addColorStop(1,'rgba(255,186,100,0)');
    ctx.fillStyle=g;
    ctx.beginPath();
    ctx.moveTo(centre-44,70);ctx.lineTo(centre+44,70);
    ctx.lineTo(centre+44+spread+sway,70+length);ctx.lineTo(centre-44-spread+sway,70+length);
    ctx.closePath();ctx.fill();
  }
  ctx.restore();
}

export function courtyardLight(blockout,strong=false){
  const [,,cols,rows]=blockout.bounds;
  const fires=courtyardFires(blockout),cache=new LossMap();
  const arch=blockout.layers.find(p=>p.id==='arch');
  const centre=arch.x+arch.w/2;
  const dusk=strong?duskLayer(cols,rows,centre):null;
  function draw(ctx,box,time,reduced,front=false,projection=null){
    const t=reduced?0:time/1000;
    ctx.save();
    ctx.imageSmoothingEnabled=true;
    ctx.translate(box.ox,box.oy);
    ctx.scale(box.w/cols,box.h/rows);
    if(front){
      mist(ctx,near,strong?duskNear:nearMist,t,true);
    }else{
      if(dusk)ctx.drawImage(dusk(fires,time,reduced),0,0,cols,rows);
      mist(ctx,rear,strong?duskRear:rearMist,t,false);
      if(projection){
        const height=arch.depth-(strong?70:arch.y+46);
        ctx.save();
        ctx.translate(projection.dx*height,projection.dy*height);
      }
      if(strong)drawArchLight(ctx,centre,time,reduced);
      else drawAsiaSunRays(ctx,{x:centre-96,y:arch.y+46,w:171,h:357},time,{strength:SHAFT,reduced});
      if(projection)ctx.restore();
      for(const f of fires){
        const r=f.radius;
        ctx.globalAlpha=firePower(f,time,reduced);
        if(projection){
          // Hold the pool at the base and move its halo with the brazier.
          const lift=(projection.feet.get(f.id)-f.flame)/(f.y-f.flame);
          const dx=projection.dx*lift,dy=projection.dy*lift;
          ctx.save();
          ctx.transform(1,0,-dx,1-dy,dx*f.y,dy*f.y);
        }
        ctx.drawImage(fireSprite(cache,f),f.x-r,f.y-1.2*r,2*r,1.8*r);
        if(projection)ctx.restore();
      }
    }
    ctx.restore();
  }
  return {draw,at:(x,y)=>nearestFire(fires,x*cols,y*rows)};
}
