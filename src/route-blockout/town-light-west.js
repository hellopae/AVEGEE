import {townFor} from './town-floor.js';
import {TOWN_FRONTIER,TOWN_RIVER_Y} from '../town-layout.js?v=k1d';

// Centres on the unflipped paintings (%), radius in town units. A final 1
// gives a low light a second pool on the doorstep. Upper windows and the
// crystal crown only illuminate the facade. The thorn tree has no lamps.
const fixtures={
  krata:[['ice',52,30,91],['fire',13,57,61,1],['fire',42,68,68,1],['fire',90,59,62,1]],
  dab:[['fire',12,70,58,1],['fire',40,70,63,1],['fire',74,70,61,1],['fire',94,73,50,1]],
  lokan:[['ice',49,24,92],['ice',54,58,72,1],['ice',9,57,44],['ice',21,40,39],
    ['ice',78,40,40],['ice',93,57,44],['ice',42,71,45],['ice',70,71,45]],
  lan:[['fire',16,64,58,1],['fire',34,51,50],['fire',40,72,61,1]],
  krajok:[['ice',56,50,88,1],['lamp',45,48,23],['lamp',70,45,23],
    ['lamp',45,73,25],['lamp',70,71,25]],
  canteen:[['lamp',15,51,34],['lamp',85,58,34],['fire',44,61,57,1]],
  sala:[['lamp',36,71,70,1],['lamp',82,69,48]],
  tea:[['lamp',73,45,34],['lamp',31,55,47],['lamp',56,69,65,1],['lamp',94,56,41]],
  tarang:[['fire',15,80,73,1],['fire',45,80,74,1],['lamp',31,80,49],
    ['lamp',21,39,38],['lamp',52,29,53],['lamp',83,39,38],
    ['lamp',69,70,41],['lamp',84,70,39],['lamp',76,86,39]],
  sawan:[['gate',51,52,113,1],['sky',25,37,52],['sky',73,41,52]]
};
const houses={
  'front-one':[[25,68,42],[75,68,42],[51,53,33]],
  'left-two':[[34,51,45],[68,43,34],[35,76,33],[83,74,42]],
  'right-two':[[69,35,39],[32,46,37],[66,74,43],[22,74,39]],
  'right-one':[[84,68,35],[56,73,41],[18,62,40],[54,36,29]]
};

// The water is painted into v8. Leave the road between falls dark, with
// separate pools immediately under A/B/C/D/E and either side of the pier.
const terrain={
  sky:[[1130,94,193],[1510,102,175],[1905,59,235],[2142,205,192],[2284,130,156],
    [2877,101,222],[3046,241,177],[3728,105,165],[2337,551,145],[2868,719,128],
    [3701,1020,156],[138,1268,168],[3704,1358,150]],
  river:[[379,116,113],[360,232,94],[597,134,121],[729,294,104],[902,376,143],
    [1096,397,95],[49,452,83],[182,624,148],[327,650,97],[918,493,127],[1014,576,95],
    [932,710,133],[1089,788,108],[1215,848,83],[951,827,136],[1057,923,98],
    [909,1068,135],[1055,1088,99],[1144,1152,91],[985,1169,119],[1059,1261,108],
    [1246,1302,106],[1118,1370,131],[1328,1504,123],[1128,1503,157],
    [901,1602,103],[994,1621,94],[1207,1615,123],[430,1510,80],
    [3491,188,107],[3520,335,125],[2984,480,120],[2989,602,142],[3180,553,103],
    [2745,752,123],[2635,884,104],[2542,955,83],[2477,1061,94],[2587,1088,82],
    [2478,1155,135],[2633,1265,119],[2800,1336,114],[2896,1291,94],[3029,1300,105],
    [2822,1430,72],[3062,1456,112],[3106,1616,79],[3250,1630,117],[3612,1718,94]],
  // Only blue panes with a luminous core, not every lancet in the cliff.
  ice:[[232,368,39],[1555,591,38],[1947,607,43],[1622,816,39],[1575,1179,33],
    [2003,1199,33],[3690,677,36],[3711,874,51],[2831,1048,40],[2599,1121,34]]
};
const river=[[183,104,185],[389,10,152],[529,135,169],[788,104,179],[995,-34,137],
  [1237,-23,165],[1440,83,187],[1684,73,172],[1814,105,106],[2046,61,139],
  [2224,112,143],[2408,2,132],[2623,-6,166],[2835,95,173],[3116,18,183],
  [3358,35,146],[3571,92,149],[3792,72,171]];

// Fixed centres for the existing depth-sorted Z3 fog. Include puff roll
// and swell in the clearance from the walkable terraces and bridge decks.
const fog=[[380,205,219,91],[930,443,216,145],[195,632,150,111],
  [939,766,174,115],[949,1110,160,121],[1080,1278,178,123],[1125,1495,201,113],
  [2980,557,193,115],[2732,761,203,83],[2490,1140,114,103],[2694,1304,187,91],
  [2995,1392,171,119],[3235,1652,123,67],[525,1860,685,119],[1300,1850,721,120],
  [2075,1855,119,88],[2640,1860,464,115],[3340,1865,502,125]];

export const westLight={
  veil:'rgba(4,13,53,.26)',gain:.43,heroRim:'165,226,255',rimAlpha:.56,silhouette:'98,175,215',
  colors:{fire:'255,132,15',lamp:'255,153,31',gate:'255,207,125',
    river:'24,170,255',ice:'63,172,255',sky:'112,172,255'},
  strength:{fire:.74,lamp:.65,gate:.60,river:.32,ice:.41,sky:.15},
  opening:{fire:.85,lamp:.82,gate:.94,river:.66,ice:.72,sky:.46},
  torchRadius:p=>p.id.startsWith('hell-pillar')?94:59,
  lantern:'lamp',lampRadius:50,lampHeight:.68,softBeam:true,fog,
  casts:f=>f.kind!=='sky'&&f.kind!=='river',
  dais(add,{x,y,w}){
    for(const side of [-1,1])add('fire',x+side*w*.36,y-w*2/3*.49,84,y-w*.20);
  },
  windows(add,{key,x,y,w,h,flip}){
    for(const [u,v,r] of houses[key]||[])
      add('lamp',x+(flip?50-u:u-50)*w/100,y-h*(100-v)/100,r,v>=65?y:undefined);
  },
  station(add,def){
    const box=townFor('west')?.spriteBox(def);
    if(!box)return;
    const {x,y,w,h,flip}=box;
    for(const [kind,u,v,r,low] of fixtures[def.k]||[])
      add(kind,x+w*(flip?100-u:u)/100,y+h*v/100,r,low?def.by:undefined,kind==='gate'?1:0);
  },
  landscape(add){
    const {bx,by}=TOWN_FRONTIER;
    add('ice',bx,by-112,101,by-112,-1);
    for(const side of [-1,1]){
      add('fire',bx+side*115,by-140,57);
      add('fire',bx+side*62,by-143,54);
    }
    for(const [kind,points] of Object.entries(terrain))
      for(const [x,y,r] of points)add(kind,x,y,r);
    for(const [x,dy,r] of river)add('river',x,TOWN_RIVER_Y+dy,r);
  }
};
