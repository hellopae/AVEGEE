import {asiaLight} from './town-light-asia.js';
import {westLight} from './town-light-west.js';
import {cyberhellLight} from './town-light-cyberhell.js';
import {LossMap} from '../gpu-budget.js';
import {drawFogBank,FOG_FX} from '../zone3-fog.js';
import {TOWN_DAIS,TOWN_HOUSE_SITES,TOWN_PROP_SITES,TOWN_FRONTIER,TOWN_RIVER_Y} from '../town-layout.js?v=k1d';
import {TH_ATMOS_LAMPS} from '../scene-atmosphere.js';

export const townLightEnabled=new URLSearchParams(globalThis.location?.search).get('light')!=='0';

// World units. The terrain already carries the ground grade. A thin violet
// veil dims both scenery and actors and is opened near each source. It is a
// plain source-over layer: a full-screen 'multiply' has to copy the canvas
// back on the GPU and dropped frames on Retina. A second small transparent
// surface carries only the coloured spill and shafts.
const DUSK='rgba(4,1,26,.3)', GLOW=.22, SCALE=8;
const colors={fire:'255,149,42',lamp:'255,186,66',gate:'255,202,84',
  lava:'255,77,12',river:'169,71,255',ice:'66,187,255',shade:'12,6,23'};
const lava=[
  [272,199,150],[380,230,140],[487,228,135],[686,267,135],[188,536,95],
  [242,705,130],[302,774,100],[201,1180,135],[350,1384,125],[394,1482,100],
  [866,367,115],[984,344,130],[865,537,145],[877,696,115],[980,740,120],
  [875,871,140],[841,1034,130],[974,1126,165],[1050,1322,145],[994,1466,150],[1022,1662,110]
];
// Offsets from building feet. Keep the canteen slot dark until built.
const fixtures={
  krata:[['lava',0,-179,130],['lava',-24,-103,83],['fire',-97,-102,56],['fire',87,-106,56]],
  dab:[['fire',0,-46,115]],ngiw:[['fire',-1,-49,98]],
  sawan:[['gate',0,-98,158],['fire',-77,-75,53],['fire',76,-75,53]],
  lokan:[['ice',0,-152,123],['ice',-10,-70,78],['ice',-77,-91,68],['ice',81,-99,65]],
  lan:[['fire',36,-139,85],['fire',-30,-88,75]],
  krajok:[['gate',-21,-132,113],['lamp',54,-98,60]],
  tarang:[['fire',-67,-68,89],['fire',42,-75,94],['lamp',0,-141,88]],
  canteen:[['lamp',0,-39,79]],sala:[['lamp',0,-62,91]],tea:[['lamp',0,-55,89]]
};

export function lightAdder(view,lights){
  return function add(kind,x,y,r,base=y,beam=0){
    // The foot pool of a tall fixture can remain visible after the flame
    // itself has scrolled above the viewport.
    const reach=r*1.55;
    const up=beam<0?Math.max(reach,215):reach;
    const down=beam>0?Math.max(reach,215):reach;
    if(x+reach<view.x||x-reach>view.x+view.w||y-up>view.y+view.h||
       Math.max(y+down,base+r*.75)<view.y)return;
    const phase=(x*.179+y*.367)%(2*Math.PI);
    lights.push({kind,x,y,r,base,beam,phase});
  };
}

export function visibleLights(view,stations,torch,lantern,zone='th'){
  const style=profiles[zone];
  if(!style)return [];
  const lights=[];
  const add=lightAdder(view,lights);
  for(const p of TOWN_PROP_SITES){
    if(p.kind==='torch')add('fire',p.x,p.y-p.w*torch*.85,style.torchRadius(p),p.y);
    if(p.kind==='lamp')add(style.lantern,p.x,p.y-p.w*lantern*(style.lampHeight??.73),style.lampRadius,p.y);
  }
  style.dais(add,TOWN_DAIS,lantern);
  TOWN_HOUSE_SITES.forEach((p,i)=>{
    if(i!==3)style.windows(add,p,i);
  });
  for(const {def,build} of stations){
    if(build)continue;
    if(style.station){style.station(add,def);continue;}
    for(const [kind,dx,dy,r] of style.fixtures[def.k]||[])
      add(kind,def.bx+dx,def.by+dy,r,def.by,def.k==='sawan'&&kind==='gate'?1:0);
  }
  style.landscape(add);
  return lights;
}

export function power(f,time){
  if(!time)return 1;
  const p=f.phase;
  if(f.kind==='sky')return 1;
  if(f.kind==='river'||f.kind==='ice')return 1+.07*Math.sin(time/1450+p);
  return 1+.14*Math.sin(time/(150+p*6)+p)+.075*Math.sin(time/(67+p*4)+p*2);
}

const rear={...FOG_FX,peak:.14,layers:{high:2,performance:1}};
const front={...rear,peak:.28};
const backBanks=[[1730,540,810,144],[1890,1196,790,134],[1960,2090,990,140],
  [540,640,820,119],[740,1180,850,170],[2610,541,810,190],[3250,610,970,171],
  [2960,1120,1080,223],[3340,1620,960,184],[1960,1810,1170,129]];
// Entire animated puff bounds (including roll) lie outside plazas and decks.
export const frontBanks=[[520,1860,750,133],[1330,1858,718,140],[2080,1880,139,90],
  [2660,1865,476,130],[3370,1876,540,138],[940,469,256,136],[941,799,230,146],
  [1030,1250,264,145],[1024,1545,235,190],[2760,1340,395,165],[2210,470,154,140]];
const thLight={
  veil:DUSK,gain:GLOW,colors,fixtures,torchRadius:()=>85,lantern:'lamp',lampRadius:65,
  dais(add,{x,y,w},lantern){
    for(const p of TH_ATMOS_LAMPS)add('lamp',p.x,p.y-p.w*lantern*.73,75,p.y);
    for(const side of [-1,1])add('fire',x+side*w*.207,y-w*2/3*.888,105,y-w*.48);
  },
  windows(add,p){
    for(const side of [-1,1])add('lamp',p.x+side*p.w*.19,p.y-p.w*.28,p.w*.42,p.y);
    if(p.key.endsWith('two'))add('lamp',p.x,p.y-p.w*.76,p.w*.49);
  },
  landscape(add){
    const gate=TOWN_FRONTIER;
    add('gate',gate.bx,gate.by-140,165,gate.by-140,-1);
    for(const side of [-1,1])add('fire',gate.bx+side*89,gate.by-115,73,gate.by-65);
    // Painted flames on the two ends of the bridge. The pier finials are dark.
    for(const [x,y] of [[1872,1490],[1983,1466],[1872,1834],[1983,1834]])add('fire',x,y,64);
    for(const [x,y,r] of lava)add('lava',x,y,r);
    for(const [x,y] of [[3168,478],[3222,392],[3310,401],[3632,331]])add('ice',x,y,102);
    for(let i=0;i<19;i++)add('river',100+i*203,TOWN_RIVER_Y+104+Math.sin(i*4)*32,168);
  },
  backBanks,frontBanks
};
const profiles={th:thLight,asia:asiaLight,west:westLight,cyberhell:cyberhellLight};

export function mist(ctx,view,time,banks,style=front){
  for(let i=0;i<banks.length;i++){
    const [cx,cy,pw,ph]=banks[i];
    if(cx+pw*.7<view.x||cx-pw*.7>view.x+view.w||cy+ph*.65<view.y||cy-ph*.65>view.y+view.h)continue;
    drawFogBank(ctx,{cx,cy,pw,ph,i,j:style===front?1:0,dens:.85,t:time/1000},style);
  }
}

const cache=new LossMap();
function surface(key,w,h){
  let tile=cache.get(key);
  if(!tile){
    tile=document.createElement('canvas');
    cache.set(key,tile);
  }
  if(tile.width!==w)tile.width=w;
  if(tile.height!==h)tile.height=h;
  return tile;
}
const stops=[[0,1],[.23,.86],[.53,.42],[.8,.09],[1,0]];
function glow(key){
  if(cache.has(key))return cache.get(key);
  const tile=surface(key,96,96),c=tile.getContext('2d');
  const g=c.createRadialGradient(48,48,0,48,48,48);
  const color=key==='white'?'255,255,255':key;
  for(const [at,a] of stops)
    g.addColorStop(at,`rgba(${color},${a})`);
  c.fillStyle=g;c.fillRect(0,0,96,96);
  return tile;
}
export function pool(c,key,x,y,w,h,a){
  c.globalAlpha=Math.min(1,a);
  c.drawImage(glow(key),x-w,y-h,2*w,2*h);
}
// Swell inside the opening, widen down the steps and fade on all sides.
// Every stamp has a transparent perimeter, including the one at the sill.
function softShaft(c,{x,y,beam},time,color,stamp){
  const sway=Math.sin(time/2600)*4;
  for(let i=0;i<12;i++){
    const k=i/12;
    stamp(c,color,x+k*sway,y+beam*(5+158*k),37+k*74,43+18*k,.114*(1-k));
  }
}
function shaft(c,{x,y,beam},time){
  c.save();c.translate(x,y);c.scale(1,beam);
  const sway=Math.sin(time/2600)*5;
  const g=c.createLinearGradient(0,-25,0,203);
  g.addColorStop(0,'#ffda89');g.addColorStop(1,'rgba(255,192,76,0)');
  c.fillStyle=g;c.globalAlpha=.095;
  for(const width of [105,74,45]){
    c.beginPath();c.moveTo(-18,-25);c.lineTo(18,-25);
    c.lineTo(width+sway,203);c.lineTo(-width+sway,203);c.fill();
  }
  c.restore();
}

// At overview zoom many lights fit in just a few map texels. Batch the
// same radial stamps into the two small maps instead of issuing hundreds
// of canvas blits. These are write-only buffers, never sampled from the GPU.
function densePools(dusk,spill,style){
  const {width:w,height:h}=dusk.canvas;
  let batch=cache.get('dense');
  if(!batch||batch.shade.width!==w||batch.shade.height!==h){
    const falloff=new Float32Array(1024);
    let i=1;
    for(let j=0;j<falloff.length;j++){
      const d=Math.sqrt(j/falloff.length);
      while(d>stops[i][0])i++;
      const [x,a]=stops[i-1],[y,b]=stops[i];
      falloff[j]=a+(d-x)*(b-a)/(y-x);
    }
    const shade=dusk.createImageData(w,h),color=spill.createImageData(w,h);
    batch={shade,color,packed:new Uint32Array(shade.data.buffer),falloff,rgb:new Map()};
    cache.set('dense',batch);
  }
  const {shade,color,packed,falloff,rgb}=batch;
  const dark=shade.data,lit=color.data;
  const [r,g,b,a]=style.veilRGBA;
  dark[0]=r;dark[1]=g;dark[2]=b;dark[3]=255*a;
  packed.fill(packed[0]);
  lit.fill(0);
  const m=dusk.getTransform();
  function stamp(c,key,x,y,rx,ry,amount){
    const hole=c===dusk;
    if(!hole&&!rgb.has(key))rgb.set(key,key.split(',').map(Number));
    const col=rgb.get(key);
    const cx=m.a*x+m.e-.5,cy=m.d*y+m.f-.5;
    rx*=m.a;ry*=m.d;
    const x0=Math.max(0,Math.ceil(cx-rx)),x1=Math.min(w-1,cx+rx);
    const y0=Math.max(0,Math.ceil(cy-ry)),y1=Math.min(h-1,cy+ry);
    const sx=1024/(rx*rx),sy=1024/(ry*ry),power=Math.min(1,amount);
    for(let v=y0;v<=y1;v++){
      const dy=(v-cy)*(v-cy)*sy;
      for(let u=x0,i=(v*w+x0)*4;u<=x1;u++,i+=4){
        const d=dy+(u-cx)*(u-cx)*sx;
        if(d>=1024)continue;
        const alpha=power*falloff[d|0];
        if(hole){dark[i+3]*=1-alpha;continue;}
        // Source-over in straight-alpha ImageData.
        const sum=alpha+(1-alpha)*lit[i+3]/255,k=alpha/sum;
        lit[i]+=(col[0]-lit[i])*k;
        lit[i+1]+=(col[1]-lit[i+1])*k;
        lit[i+2]+=(col[2]-lit[i+2])*k;
        lit[i+3]=255*sum;
      }
    }
  }
  return {stamp,flush(){dusk.putImageData(shade,0,0);spill.putImageData(color,0,0);}};
}

// A smooth gradient needs the same number of samples per CSS pixel on Retina.
// Only the final upscale needs bilinear filtering. The 96px radial stamps
// already oversample the small surfaces.
export function paintLightMaps(dusk,spill,m,width,height,lights,hero,h,time,veil=DUSK,gain=GLOW,style=thLight,dense=false){
  const {width:w,height:rows}=dusk.canvas;

  for(const c of [dusk,spill]){
    c.imageSmoothingEnabled=false;
    c.resetTransform();c.globalAlpha=1;c.globalCompositeOperation='source-over';
    if(!dense){
      c.clearRect(0,0,w,rows);
      if(c===dusk){c.fillStyle=veil;c.fillRect(0,0,w,rows);}
    }
    if(c===dusk)c.globalCompositeOperation='destination-out';
    c.setTransform(m.a*w/width,0,0,m.d*rows/height,m.e*w/width,m.f*rows/height);
  }
  const batch=dense?densePools(dusk,spill,style):null;
  const stamp=batch?.stamp??pool;
  for(const f of lights){
    const {kind,x,y,r,base}=f,p=style.power?style.power(f,time):power(f,time);
    const color=style.colors[kind],open=p*(style.opening?.[kind]??1);
    const intensity=gain*(style.strength?.[kind]??1);
    stamp(dusk,'white',x,y,r*1.52,r*1.25,open);
    stamp(spill,color,x,y,r*1.27,r,intensity*p);
    if(base!==y){
      stamp(dusk,'white',x,base,r*1.34,r*.75,.79*open);
      stamp(spill,color,x,base,r*1.17,r*.61,intensity*.84*p);
    }
    if(f.beam){
      if(style.softBeam)softShaft(spill,f,time,color,stamp);
      else shaft(spill,f,time);
    }
  }
  batch?.flush();
  if(hero)openHeroLight(dusk,spill,hero,h);
}

export function openHeroLight(dusk,spill,{x,y},h,amount=1){
  pool(dusk,'white',x,y-h*.45,h*1.85,h*1.95,amount);
  spill.globalCompositeOperation='destination-out';
  pool(spill,'white',x,y-h*.52,h*.88,h*1.1,amount);
}

// At a fixed camera, sample the flame field at 20 Hz. Always reproject on
// pan/zoom and invalidate immediately on construction, travel or GPU reset.
function finish(ctx,lights,hero,h,time,view,screen,style){
  const {width,height}=ctx.canvas,m=ctx.getTransform();
  // Pick resolution by visible area, never by the number of lamps that
  // happened to cross the edge during this pan.
  const dense=style.denseScale && view.w*view.h>600000;
  const scale=dense?style.denseScale:SCALE;
  const w=Math.ceil(screen.width/scale),rows=Math.ceil(screen.height/scale);
  const dusk=surface('dusk',w,rows),spill=surface('spill',w,rows);
  const last=cache.get('frame');
  if(!last||last.style!==style||time<last.time||time-last.time>=50||!!time!==!!last.time||
      m.a!==last.m.a||m.d!==last.m.d||m.e!==last.m.e||m.f!==last.m.f||
      w!==last.w||rows!==last.rows||width!==last.width||height!==last.height||
      hero?.x!==last.x||hero?.y!==last.y||h!==last.h||
      lights.length!==last.lights.length||lights.some((f,i)=>{
        const b=last.lights[i];
        return f.x!==b.x||f.y!==b.y||f.base!==b.base||f.kind!==b.kind||f.r!==b.r||f.beam!==b.beam;
      })){
    paintLightMaps(dusk.getContext('2d'),spill.getContext('2d'),m,width,height,lights,hero,h,time,style.veil,style.gain,style,dense);
    cache.set('frame',{style,time,m,w,rows,width,height,x:hero?.x,y:hero?.y,h,lights});
  }
  ctx.save();
  // At overview zoom part of the canvas can be transparent letterboxing.
  if(m.e>0||m.f>0){
    ctx.beginPath();ctx.rect(view.x,view.y,view.w,view.h);ctx.clip();
  }
  ctx.resetTransform();ctx.imageSmoothingEnabled=true;
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.drawImage(dusk,0,0,width,height);
  ctx.globalCompositeOperation='screen';ctx.drawImage(spill,0,0,width,height);
  ctx.restore();
  if(style.frontBanks)mist(ctx,view,time,style.frontBanks,front);
}

// Project the existing contact texture along the ground, fading the cast
// length near ties so crossing between posts doesn't flip a long shadow.
function nearest(lights,x,y){
  let best=null,first=Infinity,second=Infinity;
  for(const f of lights){
    const d=(x-f.x)**2+(y-f.base)**2;
    if(d<first){second=first;first=d;best=f;}
    else if(d<second)second=d;
  }
  return {best,first,second};
}
export function castShadow(ctx,lights,x,y,h,draw){
  const {best,first,second}=nearest(lights,x,y);
  if(!best)return draw(ctx,x,y,h);
  const reach=Math.min(1,(Math.sqrt(second)-Math.sqrt(first))/28);
  ctx.save();ctx.translate(x,y);ctx.scale(1,.55);
  ctx.rotate(Math.atan2((y-best.base)/.55,x-best.x));
  ctx.scale(.36+reach*.94,1.85);draw(ctx,0,0,h);
  ctx.restore();
}

export function heroRim(c,x,y,h,color,alpha=.34){
  c.save();
  pool(c,color,x,y-h*.51,h*.70,h*.96,alpha);
  c.restore();
}

export function townLighting(ctx,view,g,time,reduced,torch,lamp,screen=ctx.canvas){
  const style=profiles[g.zone??'th'];
  const t=reduced?0:time;
  const ratio=art=>art?.naturalWidth?art.naturalHeight/art.naturalWidth:0;
  const lights=visibleLights(view,g.stations,ratio(torch),ratio(lamp),g.zone);
  const local=style.casts?lights.filter(style.casts):lights;
  if(style.backBanks)mist(ctx,view,t,style.backBanks,rear);
  // Reuse the shadow direction for a narrow, source-coloured edge behind
  // the actor. Fade it at ties so walking between gems has no colour pop.
  function localRim(c,x,y,h){
    const {best,first,second}=nearest(local,x,y);
    if(!best)return;
    const d=Math.sqrt(first);
    const a=style.rimAlpha*Math.min(1,(Math.sqrt(second)-d)/24);
    const offset=.13*h/Math.max(1,d);
    c.save();
    pool(c,style.colors[best.kind],x+(best.x-x)*offset,y-h*.51+(best.base-y)*offset,h*.54,h*.83,a);
    c.restore();
  }
  return {
    fog:style.fog,
    shadow:(x,y,h,draw)=>castShadow(ctx,local,x,y,h,draw),
    // A small cool backlight separates red clothes from lacquer and leaves.
    // The occlusion hint inherits the original silhouette fade.
    underHero:style.localRim?localRim:style.heroRim?(c,x,y,h)=>heroRim(c,x,y,h,style.heroRim,style.rimAlpha):null,
    underSilhouette(x,y,h){
      ctx.drawImage(glow(colors.shade),x-.7*h,y-1.43*h,1.4*h,1.86*h);
      if(style.silhouette)ctx.drawImage(glow(style.silhouette),x-.57*h,y-1.31*h,1.14*h,1.6*h);
    },
    finish(h){
      const {x,y}=g.player;
      const near=!g.mapTravel&&x+2*h>=view.x&&x-2*h<=view.x+view.w
        &&y+1.5*h>=view.y&&y-2.4*h<=view.y+view.h;
      finish(ctx,lights,near?g.player:null,h,t,view,screen,style);
    }
  };
}
