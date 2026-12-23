// Traces in percent of the unmirrored sprite canvas. First polyline follows
// the bottom of the masonry, left to right. Return along the rear wall,
// excluding overhanging roofs. Use the same transform for depth and feet.
import {reviewStationBox} from '../map-art-v5.js';
import {CANTEEN_ART_SCALE_BY_ZONE,CANTEEN_ART_DY,CANTEEN_ART_FLIP,CANTEEN_ART_FOOT_Y} from '../canteen-art-layout.js';

const traces={
  'front-one':[[[9,93],[34,93],[34.5,95],[65.5,95],[66,93],[91,93]],[[88,78],[12,78]]],
  'left-two':[[[6,89],[28,92],[53,96],[77,99],[98,90]],[[96,75],[35,70],[9,77]]],
  'right-one':[[[5,89],[26,98],[51,96],[80,94],[97,91]],[[93,77],[26,75],[7,78]]],
  'right-two':[[[4,91],[24,98],[53,97],[96,95]],[[93,78],[26,74],[6,77]]],
  canteen:[[[6,95],[31,96],[32,86],[54,86],[55,97],[73,100],[94,87]],[[91,77],[32,77],[8,82]]],
  tea:[[[16,85],[31,89],[34,92],[53,96],[59,92],[73,95],[91,87]],[[87,72],[57,68],[17,73]]],
  sala:[[[4,90],[21,94],[42,98],[50,95],[77,99],[97,94]],[[92,78],[32,72],[8,76]]],
  krata:[[[2,72],[20,80],[39,93],[53,91],[60,92],[93,86],[93,81],[99,79]],[[96,64],[56,61],[5,62]]],
  dab:[[[3,77],[10,89],[28,95],[61,99],[83,94],[98,84]],[[95,72],[47,67],[5,69]]],
  ngiw:[[[1,84],[24,94],[49,100],[76,96],[99,84]],[[95,75],[48,68],[6,73]]],
  sawan:[[[7,90],[24,94],[28,95],[67,98],[73,94],[83,96],[94,87]],[[90,73],[42,69],[10,74]]],
  lokan:[[[3,82],[26,95],[43,97],[54,98],[85,92],[96,84]],[[94,73],[48,64],[6,71]]],
  lan:[[[1,78],[11,85],[11,89],[40,100],[60,96],[60,92],[78,87],[79,95],[85,89],[99,83]],[[96,70],[53,63],[4,64]]],
  krajok:[[[11,89],[24,91],[45,98],[50,95],[65,98],[94,90]],[[91,74],[44,69],[14,75]]],
  tarang:[[[1,85],[57,99],[64,96],[88,88],[99,80]],[[96,72],[50,65],[3,72]]],
};
const sizes={
  krata:[1241,1233],dab:[1244,1248],ngiw:[1197,1207],lan:[1240,1194],
  sawan:[1108,1419],krajok:[1157,1360],tea:[1254,1254],sala:[1156,1360],tarang:[1254,1250],frontier:[1238,1250]};
export function siteBox(def,town){
  if(town?.spriteBox)return town.spriteBox(def);
  if(def.k==='canteen'){
    const w=def.bw*CANTEEN_ART_SCALE_BY_ZONE.th,h=w*679/768;
    return {x:def.bx-w/2,y:def.by-h*CANTEEN_ART_FOOT_Y.th+CANTEEN_ART_DY.th,w,h,flip:CANTEEN_ART_FLIP.th};
  }
  if(def.k==='lokan'){
    // theme-v4 fits the 391×397 crop inside the original 512×395 plot.
    const scale=395*def.bw/512/397,w=391*scale,h=397*scale;
    return {x:def.bx-w/2,y:def.by-h,w,h,flip:!!def.flip};
  }
  if(!sizes[def.k])return null;
  const [naturalWidth,naturalHeight]=sizes[def.k];
  return reviewStationBox(def,{naturalWidth,naturalHeight},'th');
}
function plan(id,box,[front,back]){
  const {x,y,w,h,flip}=box;
  const project=([u,v])=>[x+w*(flip?100-u:u)/100,y+h*v/100];
  const line=front.map(project);
  if(flip)line.reverse();
  const polygon=[...front,...back].map(project);
  const ys=polygon.map(p=>p[1]);
  return {id,box,line,polygon,left:Math.min(...polygon.map(p=>p[0])),right:Math.max(...polygon.map(p=>p[0])),top:Math.min(...ys),bottom:Math.max(...ys)};
}
// The same projected facade is used by collision and every rendered frame.
// Layout switches can move a site in place, so compare the fitted rectangle.
const projected=new WeakMap();
function sitePlan(town,id,box,trace){
  if(!town?.traces)return plan(id,box,trace);
  let cache=projected.get(town);
  if(!cache)projected.set(town,cache=new Map());
  const entry=cache.get(id),b=entry?.value.box;
  if(b&&entry.trace===trace&&b.x===box.x&&b.y===box.y&&b.w===box.w&&b.h===box.h&&b.flip===box.flip)
    return entry.value;
  const value=plan(id,box,trace);
  cache.set(id,{trace,value});
  return value;
}
export function housePlan(site,i,town){
  const {x,y,w,h,flip}=site;
  const trace=town?.houseTraces?.[i]??(town?.traces??traces)[site.key];
  return sitePlan(town,'house-'+i,{x:x-w/2,y:y-h,w,h,flip},trace);
}
export function stationPlan(def,town){
  const box=siteBox(def,town), profiles=town?.traces??traces;
  return box&&profiles[def.k]?sitePlan(town,def.k,box,profiles[def.k]):null;
}
export function frontAt({line},x){
  for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1], [c,d]=line[i];
    if(x<=c)return b+(d-b)*Math.max(0,x-a)/(c-a);
  }
  return line.at(-1)[1];
}
// Gate jambs leave the tunnel and its entry stairs open. The dais already
// has a playable top and side rails. Only its vertical apron is extra.
export const plinths=[
  [[1779,2405],[1845,2399],[1856,2472],[1809,2476],[1779,2452]],
  [[1989,2399],[2054,2405],[2054,2452],[2026,2476],[1978,2472]],
  [[1721,987],[1824,987],[1820,1011],[1721,1022]],
  [[1900,987],[2003,987],[2003,1022],[1904,1011]],
];
const apron=p=>plan('plinth',{x:0,y:0,w:100,h:100},[[p[0],p[1]],p.slice(2)]);
// Exact polygon test plus rectangular clearance on all edges. The footprint
// can meet a corner without the centre being in the polygon.
export function touchesBase(base,x,y){
  if(x<base.left-4||x>base.right+4||y<base.top-2||y>base.bottom+2)return false;
  const p=base.polygon;
  let inside=false;
  for(let i=0,j=p.length-1;i<p.length;j=i++){
    const [u,v]=p[j],[a,b]=p[i];
    if((v>y)!==(b>y)&&x<u+(y-v)*(a-u)/(b-v))inside=!inside;
    if(Math.max(u,a)<x-4||Math.min(u,a)>x+4||Math.max(v,b)<y-2||Math.min(v,b)>y+2)continue;
    if(Math.abs((x-u)*(b-v)-(y-v)*(a-u))<=4*Math.abs(b-v)+2*Math.abs(a-u))return true;
  }
  return inside;
}
export function fixedBases(sites,town){
  return [...(town?.plinths??plinths).map(apron),...sites.flatMap((s,i)=>
    i!==3&&(!town||town.central(s.x,s.y))?[housePlan(s,i,town)]:[])];
}
