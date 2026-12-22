// Percent of the actual Asia canvas, before the renderer mirrors the image.
// In particular, two sides of the pentagonal houses are transparent.
import {reviewStationBox} from '../map-art-v5.js';
import {CANTEEN_ART_SCALE,CANTEEN_ART_FOOT_Y} from '../canteen-art-layout.js';

export const traces={
  'left-two':[[[57,88],[71,98],[74,100],[85,98],[86,97],[97,95]],[[94,85],[73,85],[59,86]]],
  'front-one':[[[4,95],[37,97],[38,100],[60,100],[61,97],[97,98]],[[95,87],[6,85]]],
  'right-one':[[[5,79],[29,98],[37,95],[39,96],[47,92],[48,90],[56,87]],[[54,75],[25,68],[6,72]]],
  'right-two':[[[1,89],[15,93],[23,96],[27,95],[36,99],[58,91]],[[56,79],[21,76],[4,80]]],
  canteen:[[[9,70],[26,79],[42,90],[49,88],[50,85],[54,87],[54,95],[60,96],[62,92],[65,93],[93,81]],
    [[90,74],[60,73],[25,72],[11,68]]],
  tea:[[[7,78],[16,81],[17,84],[38,94],[41,91],[50,94],[50,96],[55,98],[86,82]],
    [[85,70],[52,62],[10,66]]],
  sala:[[[2,76],[14,80],[15,86],[36,93],[42,89],[66,96],[77,88]],[[74,76],[27,68],[5,69]]],
  tarang:[[[1,79],[9,82],[10,88],[19,85],[34,91],[42,96],[48,94],[65,96],[85,86],[99,80]],
    [[96,69],[42,65],[4,69]]],
  // When the gate stands, its rear wall closes the blind stair at the
  // north edge. Leaving a pocket there would trap a restored player.
  sawan:[[[3,70],[10,73],[12,83],[50,99],[60,92],[70,97],[80,91],[89,94],[99,87]],
    [[96,66],[64,39],[27,39],[16,61],[4,66]]],
};
const sizes={sala:[1254,1254],tarang:[1254,1254],sawan:[1240,1249],frontier:[1224,1240]};
export function spriteBox(def){
  const {bx,by,bw,k}=def;
  if(k==='canteen'){
    const w=bw*CANTEEN_ART_SCALE,h=w*640/768;
    return {x:bx-w/2,y:by-h*CANTEEN_ART_FOOT_Y.asia,w,h,flip:true};
  }
  if(k==='tea'){
    // theme-v4 fits the 365 x 375 crop to the original 422-wide plot.
    const w=bw*422/512,h=w*375/365;
    return {x:bx-w/2,y:by-h,w,h,flip:!!def.flip};
  }
  if(!sizes[k])return null;
  const [naturalWidth,naturalHeight]=sizes[k];
  return reviewStationBox(def,{naturalWidth,naturalHeight},'asia');
}
// Keep both stair openings free. The dais floor and rail come from
// DAIS_GEOMETRY.asia, only the vertical masonry below it is solid here.
export const plinths=[
  [[1784,2398],[1865,2395],[1848,2489],[1784,2486]],
  [[1969,2395],[2050,2398],[2050,2486],[1986,2489]],
  [[1715,991],[1821,991],[1821,1040],[1715,1040]],
  [[1903,991],[2009,991],[2009,1040],[1903,1040]],
];
// Door and attendant pads on the same landing as each facade.
export const service={
  sala:{x:2245,y:1444},tea:{sy:1316},tarang:{sy:448},sawan:{sy:403},
  // The other islands keep their legacy terrain and sprite colliders.
  // Place attendants on cells reachable with and without those colliders.
  krata:{sy:445},dab:{sy:1065},lokan:{sy:496},ngiw:{sy:1524},lan:{sy:923},
};
export const kitchen=[[1572,700],[1556,700],[1590,700],[1606,700],[1622,700],[1638,700]];
export const homes={dam:[1458,668]};
export function workPoint(def,offset){
  if(def.k==='canteen')return [def.x+offset/2,700];
  if(def.k==='tea')return [def.x+offset,1452];
  if(def.k==='krata'&&offset<0)return [436,628];
  if(def.k==='krajok'&&offset>0)return [3604,1636];
  if(def.k==='tarang')return [def.x+offset,502];
  if(def.k==='sala')return [def.x+offset,1436];
}
