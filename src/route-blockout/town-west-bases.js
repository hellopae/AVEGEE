// Lower envelopes of the west sprites, in percent of the unflipped
// canvas. Follow the projecting steps, then return along the rear wall.
import {DAIS_GEOMETRY,daisWorldPoint} from '../town-dais-geometry.js';
import {reviewStationBox} from '../map-art-v5.js';
import {CANTEEN_ART_SCALE,CANTEEN_ART_FOOT_Y} from '../canteen-art-layout.js';

export const spriteColumns=3;
export const traces={
  'left-two':[[[16,86],[23,88],[38,94],[48,99],[53,99],[58,97],[68,100],[85,97]],
    [[83,80],[52,73],[18,75]]],
  'front-one':[[[6,89],[31,90],[32,92],[38,93],[42,96],[59,96],[62,94],[68,92],[70,90],[94,89]],
    [[92,74],[8,74]]],
  'right-one':[[[4,77],[19,82],[21,88],[32,91],[39,93],[45,90],[52,93],[65,98],[70,98],[96,79]],
    [[93,69],[63,68],[27,66],[6,68]]],
  'right-two':[[[16,94],[22,96],[40,99],[59,98],[69,96],[80,90],[88,88]],
    [[85,72],[49,71],[17,76]]],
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
  sawan:[[[11,77],[16,79],[17,85],[24,86],[41,92],[59,99],[65,95],[68,92],[79,93],[89,86]],
    [[87,74],[49,74],[13,73]]],
};
const sizes={sala:[1156,1360],tarang:[1254,1222],sawan:[1108,1419],frontier:[1239,1219]};
export function spriteBox(def){
  const {k,bx,by,bw}=def;
  if(k==='canteen'){
    const w=bw*CANTEEN_ART_SCALE,h=w*640/768;
    return {x:bx-w/2,y:by-h*CANTEEN_ART_FOOT_Y.west,w,h,flip:false};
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
export const service={
  // Off-strip attendant pads stay on the old walk mask, clear of the
  // legacy solid lower 40% when the art finishes loading.
  krata:{sx:468,sy:436},dab:{sx:468,sy:924},ngiw:{sx:548,sy:1372},
  lokan:{sx:3564,sy:516},lan:{sx:3292,sy:796},krajok:{sx:3428,sy:1412},
  tarang:{sy:456},sawan:{sy:414},tea:{sy:1404},sala:{sy:1388},
};
export const spots={bossPier:{y:1668},daisFoe:{x:1796,y:964}};
export const rescue=[[310,460],[276,460],[375,380],[460,436],[452,572]];
export const devaLanding=[1356,564];
export const homes={dam:[1620,686]};
export const kitchen=[[1572,652],[1556,652],[1588,652],[1540,652],[1604,652],[1620,652]];
const workRows={canteen:670,tarang:484,sawan:466,tea:1412,sala:1420};
const workPads={
  krata:[[460,580],[516,612]],dab:[[428,1084],[500,1116]],
  ngiw:[[508,1500],[604,1532]],krajok:[[3484,1564],[3516,1580]],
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
