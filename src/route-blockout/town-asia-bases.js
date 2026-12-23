// Percent of the actual Asia canvas, before the renderer mirrors the image.
// In particular, two sides of the pentagonal houses are transparent.
import {reviewStationBox} from '../map-art-v5.js';
import {CANTEEN_ART_SCALE,CANTEEN_ART_FOOT_Y} from '../canteen-art-layout.js';

export const spriteColumns=3;
export const traces={
  'left-two':[[[5,92],[16,99],[31,99],[32,100],[75,100],[76,99],[92,99]],[[92,85],[18,84],[5,88]]],
  'front-one':[[[4,95],[37,97],[38,100],[60,100],[61,97],[97,98]],[[95,87],[6,85]]],
  'right-one':[[[5,79],[29,98],[37,95],[39,96],[47,92],[48,90],[56,87]],[[54,75],[25,68],[6,72]]],
  'right-two':[[[1,89],[15,93],[23,96],[27,95],[36,99],[58,91]],[[56,79],[21,76],[4,80]]],
  canteen:[[[8,70],[26,80],[43,90],[50,87],[51,84],[52,85],[52,94],[58,96],[61,93],[64,94],[92,81]],
    [[90,74],[60,73],[25,72],[11,68]]],
  tea:[[[7,78],[16,81],[17,84],[38,94],[41,91],[50,94],[50,96],[55,98],[86,82]],
    [[85,70],[52,62],[10,66]]],
  sala:[[[2,76],[14,80],[15,86],[36,93],[42,89],[66,96],[77,88]],[[74,76],[27,68],[5,69]]],
  tarang:[[[1,79],[9,82],[10,88],[19,85],[34,91],[42,96],[48,94],[65,96],[85,86],[99,80]],
    [[96,69],[42,65],[4,69]]],
  krata:[[[1,74],[12,80],[41,96],[50,92],[56,95],[80,89],[81,82],[99,74]],
    [[96,59],[51,53],[5,58]]],
  dab:[[[1,85],[13,94],[40,99],[60,99],[80,96],[98,87]],[[95,73],[51,67],[7,72]]],
  ngiw:[[[4,82],[13,88],[24,91],[32,94],[40,95],[49,98],[52,96],[61,99],[81,93],[98,84]],
    [[94,74],[50,67],[7,71]]],
  lokan:[[[2,78],[26,96],[41,92],[47,98],[57,96],[60,90],[62,94],[82,89],[84,84],[98,85]],
    [[95,77],[62,74],[22,73],[5,71]]],
  lan:[[[1,77],[6,79],[7,82],[19,88],[24,86],[37,92],[39,90],[54,99],[60,97],[80,89],[84,89],[99,81]],
    [[96,68],[51,61],[9,60],[3,69]]],
  krajok:[[[1,79],[13,84],[13,87],[32,95],[37,91],[55,100],[70,86]],
    [[65,78],[44,72],[19,70],[4,73]]],
  // Rear sill sits south of the stair landing. Leave a continuous
  // passage to both sides of the gate, even with the building in place.
  sawan:[[[10,79],[12,83],[50,99],[60,92],[70,97],[80,91],[89,94],[97,87]],
    [[95,81],[83,80],[66,77],[28,77],[11,76]]],
};
// The lower lava landing has the unmirrored house set against a
// retaining wall. Its rear follows the stone sill under the eaves.
export const houseTraces={9:[[[9,83],...traces['right-one'][0].slice(1)],[[54,76],[29,80],[15,82],[10,81]]]};
const sizes={
  krata:[1254,1219],dab:[1253,1242],ngiw:[1248,1253],lan:[1254,1219],krajok:[1187,1216],
  sala:[1254,1254],tarang:[1254,1254],sawan:[1240,1249],frontier:[1224,1240]};
export function spriteBox(def){
  const {bx,by,bw,k}=def;
  if(k==='canteen'){
    const w=bw*CANTEEN_ART_SCALE,h=w*640/768;
    return {x:bx-w/2,y:by-h*CANTEEN_ART_FOOT_Y.asia,w,h,flip:true};
  }
  if(k==='lokan'){
    // Fit the visible 85.35% of the 386 × 399 canvas to the plot height.
    const h=bw*395/512/(1-.1465),w=h*386/399;
    return {x:bx-w/2,y:by-h,w,h,flip:!!def.flip};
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
  krata:{sy:580},dab:{sy:1069},lokan:{sy:503},ngiw:{x:578,y:1538,sy:1530},lan:{sy:930},krajok:{sy:1527},
};
export const kitchen=[[1572,700],[1556,700],[1590,700],[1606,700],[1622,700],[1638,700]];
export const homes={dam:[1458,668]};
export function workPoint(def,offset){
  if(def.k==='canteen')return [def.x+offset/2,700];
  if(def.k==='tea')return [def.x+offset,1452];
  if(def.k==='krata')return [def.x+offset,600];
  if(def.k==='dab')return [def.x+offset,1080];
  if(def.k==='ngiw')return [def.x+offset*.75,1535];
  if(def.k==='krajok')return [def.x+offset,1560];
  if(def.k==='tarang')return [def.x+offset,502];
  if(def.k==='sala')return [def.x+offset,1436];
}
