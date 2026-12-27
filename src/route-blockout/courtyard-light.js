import {LossMap} from '../gpu-budget.js';
import {drawLocalLight} from '../scene-style.js';
import {drawFogBank,FOG_FX} from '../zone3-fog.js';

// All positions and radii are in the native BP3 projection, before camera and DPR.
const FIRE=.81, WARMTH=.26, SHADOW=.54;
const rearMist={...FOG_FX,peak:.20,layers:{high:2,performance:1}};
const nearMist={...FOG_FX,peak:.36,layers:{high:2,performance:2}};
const rear=[[408,260,670,142],[855,326,840,118],[1300,258,650,155],[595,564,790,112]];
const near=[[1180,650,610,136],[436,761,785,134],[1088,767,758,152],
  [356,891,900,178],[1324,898,865,195]];

export function courtyardFires(blockout) {
  if(blockout.fires)return blockout.fires.map(([id,x,y,flame,radius],i)=>
    ({id,x,y,flame,radius,phase:i*2.4}));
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
  warmth.addColorStop(0,fire.electric?'#91ffff':'#ffbd53');
  warmth.addColorStop(.52,fire.electric?'rgba(0,220,255,.62)':'rgba(255,144,37,.62)');
  warmth.addColorStop(1,fire.electric?'rgba(0,195,255,0)':'rgba(255,112,24,0)');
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
// The hanging lamps sit over one radius above their anchors. Leave
// transparent texels beyond the entire 42px glow and the 80px pool.
const hanging={x:82,y:132,w:164,h:180};
const standard={x:80,y:96,w:160,h:144};
function poolSprite(cache,rgb){
  if(!cache.has(rgb)){
    const tile=document.createElement('canvas');
    tile.width=tile.height=96;
    const c=tile.getContext('2d'),g=c.createRadialGradient(48,48,0,48,48,46);
    for(const [at,a] of [[0,1],[.27,.71],[.63,.21],[1,0]])g.addColorStop(at,'rgba('+rgb+','+a+')');
    c.fillStyle=g;
    c.fillRect(0,0,96,96);
    cache.set(rgb,tile);
  }
  return cache.get(rgb);
}
// Static reflections share one low-resolution layer. Only the arcs pulse.
function reflections(cache,pools,w,h){
  if(!cache.has('pools')){
    const tile=document.createElement('canvas');
    tile.width=Math.ceil(w/DUSK_SCALE);tile.height=Math.ceil(h/DUSK_SCALE);
    const c=tile.getContext('2d');
    c.scale(1/DUSK_SCALE,1/DUSK_SCALE);
    c.globalCompositeOperation='screen';
    for(const [rgb,lights] of pools){
      const sprite=poolSprite(cache,rgb);
      for(const [x,y,rx,ry,alpha] of lights){
        c.globalAlpha=alpha;
        c.drawImage(sprite,x-rx,y-ry,2*rx,2*ry);
      }
    }
    cache.set('pools',tile);
  }
  return cache.get('pools');
}
function fireSprite(cache,f,size){
  const lift=(f.y-f.flame)/f.radius;
  if(!cache.has(lift)){
    const tile=document.createElement('canvas');
    tile.width=size.w;tile.height=size.h;
    const c=tile.getContext('2d');
    c.translate(size.x,size.y);
    if(f.electric){
      const sprite=poolSprite(cache,f.electric);
      c.drawImage(sprite,-29,-80*lift-29,58,58);
      c.globalAlpha=.51;
      c.drawImage(sprite,-80,-44,160,88);
    }else{
      drawLocalLight(c,'th',0,-80*lift,42,0,true);
      c.scale(1,.56);
      drawLocalLight(c,'th',0,0,80,0,true);
      drawLocalLight(c,'th',0,0,53,0,true);
    }
    cache.set(lift,tile);
  }
  return cache.get(lift);
}

// Hold the surroundings back with a violet dusk and let every lamp and
// the arch open it again, so the painted colours survive inside the light.
const DUSK='rgba(20,10,44,.50)', DUSK_SCALE=4;
function duskLayer(cols,rows,centre,lighting){
  let tile=null,hole=null;
  const w=Math.ceil(cols/DUSK_SCALE),h=Math.ceil(rows/DUSK_SCALE);
  return (fires,time,reduced)=>{
    if(!tile){
      tile=document.createElement('canvas');tile.width=w;tile.height=h;
      hole=document.createElement('canvas');hole.width=hole.height=128;
      // Leave two clear pixels for bilinear sampling in the scaled veil.
      const c=hole.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,lighting?62:64);
      g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.35,'rgba(0,0,0,.82)');
      g.addColorStop(.7,'rgba(0,0,0,.30)');g.addColorStop(1,'rgba(0,0,0,0)');
      c.fillStyle=g;c.fillRect(0,0,128,128);
    }
    const c=tile.getContext('2d');
    c.setTransform(1,0,0,1,0,0);
    c.globalCompositeOperation='source-over';c.globalAlpha=1;
    c.clearRect(0,0,w,h);c.fillStyle=lighting?.dusk??DUSK;c.fillRect(0,0,w,h);
    c.scale(1/DUSK_SCALE,1/DUSK_SCALE);
    c.globalCompositeOperation='destination-out';
    for(const f of fires){
      const p=firePower(f,time,reduced),r=f.radius*(1.45+.12*p);
      c.globalAlpha=Math.min(1,p*1.15);
      c.drawImage(hole,f.x-r,f.y-r*.78,2*r,1.4*r);
    }
    if(lighting?.falls){
      c.globalAlpha=.70;
      for(const [x,y,rx,ry] of lighting.falls)c.drawImage(hole,x-rx,y-ry,2*rx,2*ry);
    }
    c.globalAlpha=lighting?.opening??.85;
    c.drawImage(hole,centre-190,-40,380,520);
    return tile;
  };
}

// A warm fan falling from the arch, baked once from overlapping soft pools:
// it swells in under the arch and dies out on every side, so no straight edge
// shows against the gate opening.
const FAN={w:440,top:36,h:470,scale:4};
function archFan(cache){
  if(!cache.has('fan')){
    const tile=document.createElement('canvas');
    tile.width=FAN.w/FAN.scale;tile.height=FAN.h/FAN.scale;
    const c=tile.getContext('2d');
    c.scale(1/FAN.scale,1/FAN.scale);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,'rgba(255,206,130,1)');g.addColorStop(.3,'rgba(255,202,124,.72)');
    g.addColorStop(.65,'rgba(255,196,114,.22)');g.addColorStop(1,'rgba(255,186,100,0)');
    c.fillStyle=g;
    for(let i=0;i<18;i++){
      const k=i/17,rx=52+k*158,ry=62+k*26,y=72+k*300;
      c.save();c.translate(FAN.w/2,y);c.scale(rx,ry);
      c.globalAlpha=.135*Math.min(1,(i+1)/6)*(1-k)**.8;
      c.fillRect(-1,-1,2,2);
      c.restore();
    }
    cache.set('fan',tile);
  }
  return cache.get('fan');
}
function drawArchLight(ctx,cache,centre,time,reduced,alpha=1){
  const sway=reduced?0:Math.sin(time/2600)*4;
  ctx.globalAlpha=alpha;
  ctx.drawImage(archFan(cache),centre-FAN.w/2+sway,FAN.top,FAN.w,FAN.h);
}

// FB13-EV1b (owner 27 Dec, e5): the dusk veil is painted on the paving only, so a pale figure standing away from the flames looked lit from nowhere.
// The same veil now lies on every figure of the court - opened by the same flames and gate as on the floor - with a soft contact shadow under its feet.
const ACTOR_DUSK=.68, ACTOR_DUSK_MIN=.2, ACTOR_DUSK_MAX=.42, CONTACT=.55;
const openAt=d=>d>=1?0:d<=.35?1-d/.35*.18:d<=.7?.82-(d-.35)/.35*.52:.30-(d-.7)/.3*.30;   // the stops of the veil's lamp holes
export function veilLeft(fires,arch,x,y){
  let open=openAt(Math.hypot((x-arch.x)/190,(y-220)/260))*arch.opening;
  for(const f of fires){const r=f.radius*1.5;open=Math.max(open,openAt(Math.hypot((x-f.x)/r,(y-f.y+f.radius*.08)/(r*.7))));}
  return 1-Math.min(1,open);
}
export function shadeActor(ctx,x,y,h,{color,strength}){
  ctx.save();
  ctx.globalCompositeOperation='source-atop';
  ctx.globalAlpha=strength;
  ctx.fillStyle=color;
  ctx.fillRect(x-h*1.25,y-h*1.65,h*2.5,h*1.9);
  ctx.globalCompositeOperation='destination-over';
  ctx.globalAlpha=CONTACT;
  ctx.translate(x,y);
  ctx.scale(h*.34,h*.1);
  const pool=ctx.createRadialGradient(0,0,0,0,0,1);
  pool.addColorStop(0,'#0c0511');
  pool.addColorStop(.6,'rgba(12,5,17,.7)');
  pool.addColorStop(1,'rgba(12,5,17,0)');
  ctx.fillStyle=pool;
  ctx.fillRect(-1,-1,2,2);
  ctx.restore();
}

export function courtyardLight(blockout){
  const [,,cols,rows]=blockout.bounds;
  const fires=courtyardFires(blockout),cache=new LossMap();
  const arch=blockout.layers.find(p=>p.id==='arch');
  const centre=arch.x+arch.w/2;
  const {lighting}=blockout;
  if(lighting?.electric)for(const fire of fires)fire.electric=lighting.electric;
  const size=lighting?hanging:standard;
  const dusk=duskLayer(cols,rows,centre,lighting);
  function pools(ctx,time,reduced){
    mist(ctx,lighting?.spray??rear,rearMist,reduced?0:time/1000,false);
    if(lighting)ctx.globalCompositeOperation='screen';
    // Cold reflections open the same veil as the lamps, without
    // adding extra sources to the actor shadow calculation.
    if(lighting?.ice)for(const [x,y,rx,ry] of lighting.falls){
      ctx.save();
      ctx.translate(x,y);
      ctx.scale(rx,ry);
      drawLocalLight(ctx,'west',0,0,1,0,true);
      ctx.restore();
    }
    if(lighting?.pools)ctx.drawImage(reflections(cache,lighting.pools,cols,rows),0,0,cols,rows);
    if(lighting?.fan!==0)drawArchLight(ctx,cache,centre,time,reduced,lighting?.fan);
    for(const f of fires){
      const r=f.radius;
      ctx.globalAlpha=firePower(f,time,reduced)*(lighting?.glow??1);
      const tile=fireSprite(cache,f,size);
      if(lighting)ctx.drawImage(tile,f.x-size.x*r/80,f.y-size.y*r/80,size.w*r/80,size.h*r/80);
      else ctx.drawImage(tile,f.x-r,f.y-1.2*r,2*r,1.8*r);
    }
  }
  function draw(ctx,box,time,reduced,front=false,placeVeil,player){
    const t=reduced?0:time/1000;
    ctx.save();
    ctx.imageSmoothingEnabled=true;
    ctx.translate(box.ox,box.oy);
    ctx.scale(box.w/cols,box.h/rows);
    if(front){
      mist(ctx,lighting?.drift??near,lighting?rearMist:nearMist,t,true);
    }else{
      const tile=dusk(fires,time,reduced);
      if(lighting){
        // Blend the soft lamps into the quarter-size veil before scaling.
        const c=tile.getContext('2d');
        c.save();
        c.globalCompositeOperation='source-over';
        pools(c,time,reduced);
        if(lighting.focus&&player){
          const [rgb,rx,ry,alpha]=lighting.focus;
          c.globalAlpha=alpha;
          c.drawImage(poolSprite(cache,rgb),player.x*cols-rx,player.y*rows-ry,2*rx,2*ry);
        }
        c.restore();
      }
      if(lighting&&placeVeil)placeVeil(tile,box);
      else ctx.drawImage(tile,0,0,cols,rows);
      if(!lighting)pools(ctx,time,reduced);
    }
    ctx.restore();
  }
  const [r,gr,bl,alpha]=(lighting?.dusk??DUSK).match(/[\d.]+/g).map(Number);
  const color=`rgb(${r},${gr},${bl})`,most=Math.min(ACTOR_DUSK_MAX,Math.max(ACTOR_DUSK_MIN,alpha*ACTOR_DUSK));
  const gate={x:centre,opening:lighting?.opening??.85};
  // shade(x,y): what a figure with its feet at (x,y) in picture units wears
  return {draw,at:(x,y)=>nearestFire(fires,x*cols,y*rows),shade:(x,y)=>({color,strength:most*veilLeft(fires,gate,x*cols,y*rows)})};
}
