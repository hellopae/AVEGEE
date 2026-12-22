import {drawBiomeWeather,drawMapWeather,weatherBudget,weatherEnabled,weatherViewport,viewMetrics,biomeBudget,lanternGlow,MAP_FX} from './map-ambient.js?v=mapfx-k1d';
import {FRONTIER_MIX,frontierWeatherWeights} from './frontier-fx-mix.js';
import {BORDER12_TREES} from './frontier-walkmask-th-asia-b12.js';
// Small world-space props and animation over the painted frontier road.
// M2 R1: the Zone 1-2 trees / waterfalls are the ambient column of its ROUTE_GEOMETRY row; kept exported for tests and as the defaults.
export const FRONTIER_TREES=BORDER12_TREES;
export const FRONTIER_WATERFALLS=Object.freeze([[.435,.215,.08],[.423,.34,.045],[.37,.46,.065],[.35,.565,.07],[.32,.69,.065],[.94,.86,.10]]);
export function drawFrontierAmbient(ctx,{time=0,reduced=false,x=0,y=0,w,h,tree=null,trees=FRONTIER_TREES,waterfalls=FRONTIER_WATERFALLS,leafArea=[0,0,1,1],snowArea=null,rainArea=null,torches=null,windows=null,routeId=null,trailProgress=.5,paused=false,part='all',routeLight=false}) {
  // E7 (owner 3 Dec): part 'base' = trees, waterfalls, leaves, torch / window glow (under the sprites); part 'weather' = the snow / rain / mist, painted by the caller AFTER the sprites so it falls over buildings, trees and people; 'all' = both (old behaviour)
  const mix=FRONTIER_MIX[routeId], weights=mix?frontierWeatherWeights(trailProgress):null;
  if(mix){torches??=mix.torches;windows??=mix.windows;}
  const budget=weatherBudget({...weatherViewport(ctx),reduced});
  if(part!=='weather'){
  ctx.save();ctx.translate(x,y);ctx.scale(w,h);
  for(const item of trees){
    const [tx,ty]=Array.isArray(item)?item:[item.x,item.y];
    const size=item.big?1.4:1;
    // Quiet ground shadow follows the map's upper-left light. Contact stays at the
    // authored root: the old offset ellipse left a visible gap under small trees.
    ctx.fillStyle='rgba(24,31,33,.10)';ctx.beginPath();ctx.ellipse(tx+.005*size,ty+.003*size,.011*size,.003*size,.3,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='rgba(18,26,27,.18)';ctx.beginPath();ctx.ellipse(tx,ty,.0048*size,.0018*size,0,0,Math.PI*2);ctx.fill();
    if(tree?.complete&&tree.naturalWidth){const th=.052,tw=th*tree.naturalWidth/tree.naturalHeight*h/w;ctx.drawImage(tree,tx-tw/2,ty-th,tw,th);}
  }
  if(!reduced && weatherEnabled()){
    for(const [wx,wy,length] of waterfalls){
      ctx.fillStyle='rgba(157,212,229,.12)';ctx.fillRect(wx-.003,wy,.006,length);
      for(let i=0;i<6;i++){
        const u=(time/1400+i/6)%1;
        ctx.fillStyle=`rgba(217,242,245,${.08+.08*Math.sin(u*Math.PI)})`;
        ctx.fillRect(wx-.0025,wy+u*length,.005,Math.min(.012,(1-u)*length));
      }
      for(let i=0;i<3;i++){
        const u=(time/1800+i/3)%1;
        ctx.strokeStyle=`rgba(215,242,246,${.25*(1-u)})`;ctx.lineWidth=.001;
        ctx.beginPath();ctx.ellipse(wx,wy+length,.002+u*.006,.001+u*.002,0,0,Math.PI*2);ctx.stroke();
      }
    }
    const view=mix?viewMetrics(ctx,1,1):null;
    const region=mix?mix.leaves:leafArea&&{area:leafArea,colors:['rgba(223,153,58,.65)','rgba(135,176,100,.55)']};
    if(region){
      const [x0,y0,x1,y1]=view?[view.x,view.y,view.x+view.w,view.y+view.h]:region.area;
      const count=Math.min(26,Math.ceil(budget*(weights?.[0]??1)));
      for(let i=0;i<count;i++){
        const px=x0+((i*.173+time*.000009)%1)*(x1-x0),py=y0+((i*.109+time*.000021)%1)*(y1-y0);
        ctx.save();ctx.translate(px,py);ctx.rotate(time/900+i);ctx.fillStyle=region.colors[i%region.colors.length];
        ctx.beginPath();ctx.moveTo(-.002,0);ctx.quadraticCurveTo(0,-.003,.003,0);ctx.quadraticCurveTo(0,.002,-.002,0);ctx.fill();ctx.restore();
      }
    }

  }
  ctx.restore();
  }
  if(reduced||!weatherEnabled()||!(mix||snowArea||rainArea||torches||windows))return;
  ctx.save();ctx.translate(x,y);
  if(part!=='weather'&&!routeLight){
    if(torches?.length)drawTorchGlow(ctx,torches,time,w,h);
    if(windows?.length)drawWindowGlow(ctx,windows,time,w,h);
  }
  if(part!=='base'){
    if(snowArea)drawBiomeWeather(ctx,'west',time,w,h,false,snowArea);
    if(rainArea)drawBiomeWeather(ctx,'cyberhell',time,w,h,false,rainArea);
    // A single viewport-wide call for each biome. Share the old particle budget and
    // fade fog/lightning with the same trail weight, independent of camera crop.
    mix?.zones.forEach((zone,i)=>{
      const spec=zone==='west'?MAP_FX.snow:zone==='cyberhell'?MAP_FX.rain:null;
      if(!spec)return;
      const strength=weights[i],count=Math.round(biomeBudget(ctx,w,h,spec.max)*.55*strength);
      drawBiomeWeather(ctx,zone,time,w,h,false,undefined,count,{strength,quiet:paused,fogLayers:2,layer:routeLight?'top':'all'});
    });
  }
  ctx.restore();
}
/** E1: soft flicker on the painted rim torches. Positions are baked from the picture; nothing is drawn where there is no painted flame. */
function drawTorchGlow(ctx,torches,time,w,h){
  if(typeof document==='undefined')return;
  const sprite=lanternGlow();if(!sprite)return;
  const size=w*.026,view=viewMetrics(ctx,w,h);if(!view){return;}
  const vx0=view.x-size,vx1=view.x+view.w+size,vy0=view.y-size,vy1=view.y+view.h+size;
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(let i=0;i<torches.length;i++){
    const [tx,ty,th]=torches[i],px=tx*w,py=(ty-th*.55)*h;
    if(px<vx0||px>vx1||py<vy0||py>vy1)continue;   // only the flames on screen
    const flick=.5+.5*Math.sin(time/(95+i%5*17)+i*1.9)*Math.sin(time/(230+i%3*41)+i);
    ctx.globalAlpha=.2+.2*flick;
    ctx.drawImage(sprite,px-size/2,py-size/2,size,size);
  }
  ctx.restore();
}

/** E1b: the lit windows / lamps of the new buildings (pavilion, merchant house, colosseum) glow a little and breathe slowly - the same warm sprite and the same slow swell as the town's house lights (scene-style drawLocalLight:
 *  .8 +- .12 * sin(t / 650)). Positions are read from the picture; nothing is drawn off screen. */
function drawWindowGlow(ctx,windows,time,w,h){
  if(typeof document==='undefined')return;
  const sprite=lanternGlow();if(!sprite)return;
  const size=w*.0135,view=viewMetrics(ctx,w,h);if(!view)return;
  const vx0=view.x-size,vx1=view.x+view.w+size,vy0=view.y-size,vy1=view.y+view.h+size;
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(let i=0;i<windows.length;i++){
    const [wx,wy]=windows[i],px=wx*w,py=wy*h;
    if(px<vx0||px>vx1||py<vy0||py>vy1)continue;
    ctx.globalAlpha=.34*(.8+.12*Math.sin(time/650+i*2.3));
    ctx.drawImage(sprite,px-size/2,py-size/2,size,size);
  }
  ctx.restore();
}

/** Tree roots share the actor depth sort; size is measured against background height. */
export function drawFrontierTree(ctx,tree,{x,y,height,image,anchor=[.5,1]}) {
  if(!image?.complete||!image.naturalWidth)return;
  const h=height*.052*(tree.big?1.4:1),w=h*image.naturalWidth/image.naturalHeight;
  ctx.drawImage(image,x-w*anchor[0],y-h*anchor[1],w,h);
}

/** Post-actor weather uses the same camera as the existing frontier scenery. */
export function drawFrontierWeather(ctx,{routeId,trailProgress=.5,time,reduced,x,y,w,h,viewport,enabled,paused=false}) {
  const mix=FRONTIER_MIX[routeId];
  if(!mix)return;
  const weights=frontierWeatherWeights(trailProgress);
  const regions=mix.zones.map((zone,i)=>({zone,mix:true,weight:weights[i]}));
  drawMapWeather(ctx,{time,paused,reduced,x,y,W:w,H:h,viewport,regions,enabled});
}

/** Frontier post (one biome): cloud shadows over everything already drawn, same layer order as the town map. */
export function drawFrontierPostWeather(ctx,{zone,time,reduced,x,y,w,h}) {
  drawMapWeather(ctx,{zone,time,reduced,x,y,W:w,H:h});
}

/** Frontier post of zone 3 / 4: the biome's own weather (snow + fog / rain + lightning), drawn behind the actors. */
export function drawFrontierBiome(ctx,{zone,time,reduced,x,y,w,h}) {
  const full=[0,0,1,1];
  if(zone!=='west'&&zone!=='cyberhell')return;
  drawFrontierAmbient(ctx,{time,reduced,x,y,w,h,trees:[],waterfalls:[],leafArea:null,
    snowArea:zone==='west'?full:null,rainArea:zone==='cyberhell'?full:null});
}
