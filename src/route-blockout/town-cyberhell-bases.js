// Lower envelopes of the unmirrored zone 4 artwork, in canvas percent.
// The front staircase governs both collision and actor depth.
import {addBridgeRailFrontLayers} from '../town-bridge-rail-front.js';
import {BRIDGE_RAILS} from '../town-bridge-rails.js';
import {cuts,waterline} from './town-cyberhell-baked.js';
import {reviewStationBox} from '../map-art-v5.js';
import {CANTEEN_ART_SCALE,CANTEEN_ART_FOOT_Y} from '../canteen-art-layout.js';
import {DAIS_GEOMETRY,daisWorldPoint} from '../town-dais-geometry.js';

export const branchCuts=true;
export const spriteColumns=16;
export const traces={
  krata:[[[0,72],[8,77],[13,78],[16,82],[20,83],[23,87],[28,88],[31,92],[39,96],
    [50,93],[54,96],[60,95],[66,93],[82,90],[92,89],[93,84],[100,82]],
    [[95,65],[44,62],[4,65]]],
  dab:[[[1,79],[6,81],[7,89],[12,90],[22,96],[33,99],[41,100],[55,99],[71,98],
    [78,97],[81,94],[89,92],[94,89],[95,83],[100,82]],[[96,71],[46,68],[4,71]]],
  ngiw:[[[0,84],[10,90],[19,93],[23,96],[30,97],[44,100],[50,98],[58,100],
    [71,96],[76,97],[81,96],[83,93],[91,91],[100,85]],[[96,74],[50,69],[4,73]]],
  lokan:[[[2,85],[14,89],[23,91],[36,94],[42,98],[52,97],[59,94],[72,94],
    [82,92],[97,86]],[[93,73],[45,69],[5,74]]],
  lan:[[[0,77],[6,83],[10,86],[20,91],[26,90],[30,92],[34,97],[39,100],[46,100],
    [55,97],[71,91],[80,88],[84,89],[90,85],[100,83]],[[95,69],[47,65],[3,68]]],
  krajok:[[[2,83],[8,85],[10,88],[18,89],[27,93],[34,96],[38,96],[45,94],[51,93],
    [54,97],[59,99],[70,96],[76,94],[80,91],[88,90],[89,87],[100,85]],
    [[96,70],[57,67],[4,72]]],
  canteen:[[[5,71],[12,74],[14,73],[24,80],[36,88],[44,93],[51,91],[52,95],
    [59,99],[67,96],[69,93],[71,95],[82,91],[90,87],[94,87],[99,84]],
    [[94,70],[58,62],[12,60]]],
  tarang:[[[0,84],[10,85],[10.5,89],[20,90],[22,89],[41,93],[44,96],[58,97],
    [69,94],[70,91],[83,89],[87,89],[88,86],[100,84]],[[97,72],[55,65],[3,69]]],
  sawan:[[[1,92],[14,93],[19,96],[20,99],[79,100],[82,96],[87,93],[99,92]],
    [[96,81],[52,78],[4,81]]],
  tea:[[[2,78],[7,81],[11,80],[22,88],[23,95],[28,98],[35,96],[36,94],[46,92],
    [51,95],[55,97],[62,95],[74,92],[83,89],[84,84],[90,82],[92,83],[98,81]],
    [[94,72],[52,67],[5,67]]],
  sala:[[[1,84],[6,86],[10,85],[11,90],[31,96],[36,93],[43,96],[49,99],[55,97],
    [58,97],[62,99],[69,96],[76,93],[78,91],[82,93],[87,91],[88,88],[99,85]],
    [[95,71],[54,62],[4,72]]],
  // Order around the gate only. Its two piers leave the passage open.
  frontier:[[[1,85],[11,90],[22,92],[24,97],[77,97],[78,93],[90,91],[99,86]],
    [[95,71],[4,71]]],
};
const sizes={
  krata:[1248,1235],dab:[1243,1254],ngiw:[1254,1247],lan:[1254,1242],krajok:[1244,1254],
  tarang:[1254,1245],sala:[1254,1254],sawan:[1244,1237],frontier:[1239,1254]};
export function spriteBox(def){
  const {k,bx,by,bw}=def;
  if(k==='canteen'){
    const w=bw*CANTEEN_ART_SCALE,h=w*640/768;
    return {x:bx-w/2,y:by-h*CANTEEN_ART_FOOT_Y.cyberhell,w,h,flip:true};
  }
  if(k==='lokan'){
    // theme-v4 fits the visible 392 × 407 crop to the old 395-high plot.
    const left=.04146730462519936,right=.9720893141945773,bottom=.9537480063795853;
    const h=bw*395/512/(bottom-.21212121212121213),w=h*392/407;
    return {x:bx-w*(left+right)/2,y:by-h*bottom,w,h,flip:false};
  }
  if(k==='tea'){
    // The visible .0391..959 crop fits the original 422-wide tea plot.
    const w=bw*422/512/(.959-.0391),h=w*356/396;
    return {x:bx-w*(.0391+.959)/2,y:by-h,w,h,flip:false};
  }
  if(!sizes[k])return null;
  const [naturalWidth,naturalHeight]=sizes[k];
  return reviewStationBox(def,{naturalWidth,naturalHeight},'cyberhell');
}
export function daisPlan(dais){
  const rim=DAIS_GEOMETRY.cyberhell.floor.slice(0,6).map(p=>daisWorldPoint(p,dais));
  return {line:[[rim[0][0]-.01,991],...rim,[rim.at(-1)[0]+.01,991]]};
}
export const plinths=[
  [[1829,2484],[1884,2483],[1872,2529],[1842,2521]],
  [[1956,2483],[2012,2484],[1998,2522],[1968,2529]],
  [[1713,970],[1804,1000],[1802,1037],[1781,1034],[1731,1011]],
  [[1906,1000],[1960,965],[1969,956],[1997,970],[1979,1011],[1929,1034],[1908,1037]],
];
export const homes={dam:[1641,692],taan:[1662,1044]};
export const crewStage={nira:[1915,948,1935,974],taan:[1647,1037,1668,1046]};
export const kitchen=[[1600,695],[1586,695],[1614,695],[1628,695],[1642,695],[1656,695]];
export const lupin={x:1695,y:688};
export const captives=[[1624,468],[1696,468]];
// The pier itself is too narrow for a row of three 54-unit hit targets
// plus HOME-67. Keep the landing clear and meet them above the stairs.
export const visitors=[[2224,1650],[2148,1604],[2318,1616]];
const work={
  krata:[[468,596],[534,600]],ngiw:[[591,1512],[652,1512]],lan:[[3216,983],[3284,983]],
  tarang:[[1666,491],[1734,491]],tea:[[1516,1432],[1584,1432]],canteen:[[1588,696],[1652,692]],
};
export function workPoint(def,offset){
  return work[def.k]?.[offset<0?0:1];
}

// The front edge meets a closed 8-unit mask cell at these corners.
// Once built they have no exit. They remain floor on the vacant plot.
export const sealedCorners={
  krajok:[[3630,1402,3631,1402],[3642,1408,3676,1454]],
  tarang:[[1560,403,1575,407],[1584,404,1759,431]],
  tea:[[1422,1338,1423,1338],[1571,1369,1599,1375]],
  sala:[[2176,1359,2178,1359],[2305,1360,2327,1367],[2184,1361,2204,1367],[2216,1364,2295,1375]],
};

// The foot of electric pole 226 meets the water. Land the same wave on
// the inland side, one step behind it, retaining every shore x.
export const shoreY=(x,y)=>x>=2120&&x<2170?1674:y;

// Keep all plans for navigation. Only submit nearby static buildings to
// the camera, allowing for an actor, hover glow and contact shadow outside
// the sprite. The prison event, fires and construction have wider effects.
export function visibleStations(stations,view){
  if(!view)return stations;
  return stations.filter(({def,build,fire,repair})=>{
    if(build||fire||repair||def.k==='tarang')return true;
    const b=spriteBox(def),pad=192;
    return !b||b.x+b.w+pad>=view.x&&b.x-pad<=view.x+view.w&&
      b.y+b.h+pad>=view.y&&b.y-pad<=view.y+view.h;
  });
}

// Keep the painted slices in their original order against the wires.
// If an actor reaches a bridge first, paint that deck just before the
// body. Only the surveyed open rails can then cut into the actor.
export function bridgePass(at,ctx,time){
  const pending=[];
  for(const bridge of BRIDGE_RAILS.cyberhell){
    const slices=[];
    addBridgeRailFrontLayers((depth,draw)=>{
      const slice={depth,draw};
      slices.push(slice);
      at(depth,()=>{slice.draw?.();slice.draw=null;});
    },ctx,'cyberhell',time,{cyberhell:[bridge]});
    if(slices.length)pending.push({rect:bridge.rect,slices:slices.sort((a,b)=>a.depth-b.depth)});
  }
  if(!pending.length)return;
  return (x,y,h)=>{
    for(const {rect:[l,t,r,b],slices} of pending){
      if(x+h<l||x-h>r||y+h<t||y-h>b)continue;
      for(const slice of slices){
        slice.draw?.();
        slice.draw=null;
      }
    }
  };
}

// Make the moving liquid and cloud passes respect the same painted
// faces. The shader only needs cuts along the surveyed banks. Mist can
// drift inland, but its smaller cached layer needs cutting only on redraw.
function flowMasks(indices){
  return Array.from(indices,i=>{
    const points=cuts[i][1],xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
    const path=new Path2D();
    path.moveTo(...points[0]);
    for(let j=1;j<points.length;j++)path.lineTo(...points[j]);
    path.closePath();
    return {path,l:Math.min(...xs),r:Math.max(...xs),t:Math.min(...ys),b:Math.max(...ys)};
  });
}
let banks,solids;
function protectGround(ctx,masks,x,y,w,h){
  const m=ctx.getTransform();
  ctx.globalCompositeOperation='destination-out';
  ctx.fillStyle=ctx.strokeStyle='#000';
  // Linear filtering samples the neighbouring texel when scaling back up.
  ctx.lineWidth=4/Math.min(m.a,m.d);
  ctx.lineJoin='round';
  for(const f of masks){
    if(f.r*m.a+m.e<x-2||f.l*m.a+m.e>x+w+2||f.b*m.d+m.f<y-2||f.t*m.d+m.f>y+h+2)continue;
    ctx.fill(f.path,'evenodd');
    ctx.stroke(f.path);
  }
}
export function clipWater(ctx,x,y,{wx0,wy0,lw,lh,dw,dh},m){
  if(typeof Path2D==='undefined'||!ctx.getTransform)return;
  ctx.save();
  // The cache packs unrelated pieces next to one another.
  ctx.beginPath();
  ctx.rect(x,y,lw,lh);
  ctx.clip();
  // Use the actual blit ratio after rounding the packed size up.
  const sx=m.a*lw/dw,sy=m.d*lh/dh;
  ctx.setTransform(sx,0,0,sy,x-wx0*sx,y-wy0*sy);
  protectGround(ctx,banks??=flowMasks(waterline),x,y,lw,lh);
  ctx.restore();
}
export function cutMist(ctx){
  if(typeof Path2D==='undefined'||!ctx.getTransform)return;
  ctx.save();
  protectGround(ctx,solids??=flowMasks(cuts.keys()),0,0,ctx.canvas.width,ctx.canvas.height);
  ctx.restore();
}
