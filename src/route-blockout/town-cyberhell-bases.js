// Lower envelopes of the unmirrored zone 4 artwork, in canvas percent.
// The front staircase governs both collision and actor depth.
import {cuts,waterline} from './town-cyberhell-baked.js';
import {reviewStationBox} from '../map-art-v5.js';
import {CANTEEN_ART_SCALE,CANTEEN_ART_FOOT_Y} from '../canteen-art-layout.js';
import {DAIS_GEOMETRY,daisWorldPoint} from '../town-dais-geometry.js';

export const branchCuts=true;
export const spriteColumns=10;
export const traces={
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
const sizes={tarang:[1254,1245],sala:[1254,1254],sawan:[1244,1237],frontier:[1239,1254]};
export function spriteBox(def){
  const {k,bx,by,bw}=def;
  if(k==='canteen'){
    const w=bw*CANTEEN_ART_SCALE,h=w*640/768;
    return {x:bx-w/2,y:by-h*CANTEEN_ART_FOOT_Y.cyberhell,w,h,flip:true};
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
  krata:[[468,596],[534,612]],ngiw:[[591,1556],[652,1564]],
  tarang:[[1666,491],[1734,491]],tea:[[1516,1432],[1584,1432]],canteen:[[1588,696],[1652,692]],
};
export function workPoint(def,offset){
  return work[def.k]?.[offset<0?0:1];
}

// The front edge meets a closed 8-unit mask cell at these corners.
// Once built they have no exit. They remain floor on the vacant plot.
export const sealedCorners={
  tarang:[[1560,403,1575,407],[1584,404,1759,431]],
  tea:[[1422,1338,1423,1338],[1571,1369,1599,1375]],
  sala:[[2176,1359,2178,1359],[2305,1360,2327,1367],[2184,1361,2204,1367],[2216,1364,2295,1375]],
};

// The foot of electric pole 226 meets the water. Land the same wave on
// the inland side, one step behind it, retaining every shore x.
export const shoreY=(x,y)=>x>=2120&&x<2170?1674:y;

// Keep inverse paths separate. An even-odd path containing two overlapping
// objects would let moving water back through their intersection.
let masks;
export function clipWater(ctx){
  if(typeof Path2D==='undefined'||!ctx.getTransform)return;
  masks??=waterline.map(index=>{
    const points=cuts[index][1],path=new Path2D();
    const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
    path.rect(0,0,3840,2560);
    path.moveTo(...points[0]);
    for(let i=1;i<points.length;i++)path.lineTo(...points[i]);
    path.closePath();
    return {path,l:Math.min(...xs),r:Math.max(...xs),t:Math.min(...ys),b:Math.max(...ys)};
  });
  const m=ctx.getTransform();
  for(const f of masks){
    if(f.r*m.a+m.e<0||f.l*m.a+m.e>ctx.canvas.width||f.b*m.d+m.f<0||f.t*m.d+m.f>ctx.canvas.height)continue;
    ctx.clip(f.path,'evenodd');
  }
}
