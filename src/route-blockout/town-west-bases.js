// Lower envelopes of the west sprites, in percent of the unflipped
// canvas. Follow the projecting steps, then return along the rear wall.
import {DAIS_GEOMETRY,daisWorldPoint} from '../town-dais-geometry.js';
import {reviewStationBox} from '../map-art-v5.js';
import {CANTEEN_ART_SCALE,CANTEEN_ART_FOOT_Y} from '../canteen-art-layout.js';

// Preserve the central survey as a reference for TZ3a diagnostics.
// Runtime coverage comes from the bounds of the complete bake.
export const central=(x,y)=>x>=1240&&x<2581&&y>=0&&y<2560;
export const spriteColumns=12;
export const branchCuts=true;
export const traces={
  'left-two':[[[16,86],[23,88],[38,94],[48,99],[53,99],[58,97],[68,100],[85,97]],
    [[83,80],[52,73],[18,75]]],
  'front-one':[[[6,89],[31,90],[32,92],[38,93],[42,96],[59,96],[62,94],[68,92],[70,90],[94,89]],
    [[92,74],[8,74]]],
  'right-one':[[[4,77],[19,82],[21,88],[32,91],[39,93],[45,90],[52,93],[65,98],[70,98],[96,79]],
    [[93,69],[63,68],[27,66],[6,68]]],
  'right-two':[[[16,94],[22,96],[40,99],[59,98],[69,96],[80,90],[88,88]],
    [[85,72],[49,71],[17,76]]],
  krata:[[[1,78],[5,81],[10,84],[22,90],[28,90],[29,93],[40,98],[51,96],[53,98],
    [58,98],[63,96],[79,94],[83,94],[84,91],[90,89],[96,87],[100,82]],
    [[97,68],[62,63],[29,64],[3,68]]],
  dab:[[[0,84],[5,88],[7,91],[13,93],[19,94],[26,98],[37,98],[43,99],[51,99],
    [56,100],[74,98],[80,98],[84,96],[93,93],[99,89]],[[97,73],[52,68],[8,70]]],
  ngiw:[[[1,84],[9,90],[21,94],[30,97],[35,97],[44,98],[53,98],[59,99],[70,97],
    [79,95],[84,92],[91,90],[96,87],[100,84]],[[92,74],[53,69],[10,73]]],
  lokan:[[[2,78],[5,81],[10,85],[14,88],[21,90],[24,92],[30,94],[40,97],[49,95],
    [53,98],[57,98],[62,96],[78,95],[86,90],[93,87],[98,81]],[[94,68],[54,64],[7,67]]],
  lan:[[[1,77],[3,82],[10,88],[26,95],[30,95],[36,98],[41,97],[46,99],[52,100],
    [61,97],[62,93],[67,94],[70,90],[79,90],[82,91],[85,87],[93,86],[94,81],[100,80]],
    [[96,62],[53,56],[6,62]]],
  krajok:[[[22,90],[26,93],[34,97.5],[43,96],[51,98],[58,97],[80,91],[81,88],[85,86]],
    [[81,69],[50,66],[26,70]]],
  canteen:[[[5,72],[21,81],[43,92],[51,92],[57,96],[61,96],[69,91],[79,88],[95,82]],
    [[92,70],[47,61],[8,64]]],
  tea:[[[10,74],[24,87],[35,95],[42,94],[47,96],[62,95],[81,90],[93,88],[96,82]],
    [[93,67],[50,64],[13,66]]],
  sala:[[[3,80],[12,82],[13,91],[19,92],[33,96],[40,99],[48,95],[54,96],[59,94],
    [65,96],[73,100],[81,97],[82,93],[97,88]],[[95,72],[47,64],[6,68]]],
  tarang:[[[0,95],[10,97],[37,98],[39,100],[62,100],[70,98],[89,96],[100,95]],
    [[98,80],[63,73],[30,72],[3,79]]],
  // Depth only. The two gate jambs below leave the centre open.
  frontier:[[[1,90],[21,100],[29,99],[70,99],[78,100],[99,90]],[[96,76],[4,76]]],
  sawan:[[[11,77],[16,79],[17,85],[24,86],[41,92],[59,99],[65,95],[68,92],[79,93],[90,86]],
    [[87,74],[49,74],[13,73]]],
};
const sizes={
  krata:[1254,1254],dab:[1254,1254],ngiw:[1241,1252],lan:[1242,1210],krajok:[1157,1360],
  sala:[1156,1360],tarang:[1254,1222],sawan:[1108,1419],frontier:[1239,1219]};
export function spriteBox(def){
  const {k,bx,by,bw}=def;
  if(k==='canteen'){
    const w=bw*CANTEEN_ART_SCALE,h=w*640/768;
    return {x:bx-w/2,y:by-h*CANTEEN_ART_FOOT_Y.west,w,h,flip:false};
  }
  if(k==='lokan'){
    // theme-v4 fits the visible fraction of the crystal (manifest box).
    const h=bw*395/512/(1-.0938),w=h*406/394;
    return {x:bx-w/2,y:by-h,w,h,flip:!!def.flip};
  }
  if(k==='tea'){
    // theme-v4 fits the square painting to the 422-wide source plot.
    const w=bw*422/512;
    return {x:bx-w/2,y:by-w,w,h:w,flip:!!def.flip};
  }
  if(!sizes[k])return null;
  const [naturalWidth,naturalHeight]=sizes[k];
  return reviewStationBox(def,{naturalWidth,naturalHeight},'west');
}
// From the ring road one sees the rear of each brazier long before
// stepping onto the platform. Use the actual back edge of the playable
// floor, including both short vertical returns, for the sprite order.
export function daisPlan(dais){
  const rim=DAIS_GEOMETRY.west.floor.slice(0,6).map(p=>daisWorldPoint(p,dais));
  return {line:[[rim[0][0]-.01,989],...rim,[rim.at(-1)[0]+.01,989]]};
}

// Gate side towers and the apron of the judgement dais. The existing
// west dais geometry owns the throne, braziers, rail and usable platform.
export const plinths=[
  [[1786,2429],[1868,2428],[1858,2509],[1802,2492]],
  [[1966,2428],[2049,2429],[2031,2492],[1977,2509]],
  [[1720,981],[1783,993],[1787,1032],[1740,1017],[1720,1004]],
  [[1940,993],[2004,981],[2004,1004],[1984,1017],[1937,1032]],
];
// Once masonry meets the closed edge of an 8-unit plot, these narrow
// remnants have no exit. They are part of the vacant paving until then.
// Coordinates are inclusive foot cells, already cleared for the footprint.
export const sealedCorners={
  krata:[[374,542,374,542],[376,543,386,550]],
  sawan:[[2606,390,2607,391]],
  lokan:[[3472,492,3482,495],[3496,500,3535,503]],
  krajok:[[3548,1473,3559,1479],[3523,1481,3543,1487],[3491,1491,3511,1495]],
};
export const service={
  krata:{sx:470,sy:566},dab:{sx:465,sy:1046},ngiw:{sx:551,sy:1499},
  lokan:{sx:3534,sy:516},lan:{sx:3232,sy:922},krajok:{sx:3482,sy:1507},
  tarang:{sy:456},sawan:{sy:414},tea:{sy:1404},sala:{sy:1388},
};
export const spots={bossPier:{y:1668},daisFoe:{x:1796,y:964}};
export const rescue=[[310,460],[276,460],[375,380],[459,430],[452,572]];
// Same arrival, dialogue and exit timing. Follow bridge B to the
// diagonal stair instead of interpolating through the waterfall.
export const devaRoute={
  arrival:[[725,570],[820,612],[980,636],[1036,660],[1156,684]],
  exit:[[1156,684],[1324,596],[1356,564]],
};
export const homes={dam:[1620,686]};
export const kitchen=[[1572,652],[1556,652],[1588,652],[1540,652],[1604,652],[1620,652]];
const workRows={lokan:536,lan:942,canteen:670,tarang:484,sawan:466,tea:1412,sala:1420};
const workPads={
  krata:[[450,573],[504,580]],dab:[[431,1064],[499,1064]],
  ngiw:[[530,1500],[590,1515]],krajok:[[3448,1523],[3516,1523]],
};
export function workPoint(def,offset){
  const pair=workPads[def.k];
  if(pair)return pair[offset<0?0:1];
  const y=workRows[def.k];
  if(y)return [def.x+offset,y];
}

// Snow is drawn on the terrain, before actor clipping. Reject a whole
// patch if its rotated extent crosses a base, a cut or a non-floor cell.
// Ground samples are fixed and tracks are short-lived. Revalidate both
// when a building closes a previously vacant plot.
let version,faces;
const patches=new Map();
let tracks=new WeakMap();
export function snowFootprint(layout,walkVersion,valid){
  if(version!==walkVersion){
    version=walkVersion;
    patches.clear();
    tracks=new WeakMap();
  }
  faces??=layout.cuts.map(([,points])=>{
    const x=points.map(p=>p[0]),y=points.map(p=>p[1]);
    return [Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)];
  });
  function clear(x,y,w,h){
    const left=Math.floor(x-w),top=Math.floor(y-h),right=Math.ceil(x+w),bottom=Math.ceil(y+h);
    if(right<layout.bounds[0]||left>=layout.bounds[2])return true;
    if(faces.some(([l,t,r,b])=>l<=right&&r>=left&&t<=bottom&&b>=top))return false;
    for(let v=top;v<=bottom;v++)for(let u=left;u<=right;u++)if(!valid(u,v))return false;
    return true;
  }
  return {
    patch(x,y,rx,ry){
      // The ground ovals rotate by -0.18 radians.
      if(!patches.has(x))patches.set(x,clear(x,y,rx,Math.hypot(ry,rx*.18)));
      return patches.get(x);
    },
    track(p){
      if(!tracks.has(p))tracks.set(p,clear(p.x,p.y,4,4));
      return tracks.get(p);
    },
  };
}
