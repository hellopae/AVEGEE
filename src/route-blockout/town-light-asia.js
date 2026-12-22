import {BRIDGE_RAILS} from '../town-bridge-rails.js';
import {TOWN_FRONTIER,TOWN_RIVER_Y} from '../town-layout.js?v=k1d';

// LT-Z2. Radii in map units. The ground has already been graded and the
// torch sprites have hot cores. Keep the denser western circle tighter.
const fixtures={
  // [kind, dx from building centre, dy from foot, radius]
  krata:[['lava',1,-185,127],['lava',14,-108,74]],
  dab:[['fire',-66,-56,78],['fire',47,-59,78]],
  ngiw:[['fire',7,-53,103]],
  sawan:[['gate',0,-102,119]],
  lokan:[['ice',4,-108,124],['ice',-66,-78,77],['ice',77,-92,76]],
  lan:[['fire',-46,-78,84],['fire',11,-51,66]],
  krajok:[['lamp',-52,-109,104],['fire',24,-68,70]],
  tarang:[['fire',12,-60,96],['fire',-53,-126,81]],
  canteen:[['lamp',-3,-42,101]],tea:[['lamp',0,-58,96]],sala:[['lamp',-16,-67,99]]
};
// Windows on the visible side of each house, including the unmirrored
// lower lava house. Slot 3 belongs to the canteen.
const windows=[
  [[30,-46,62]],[[-44,-30,63],[45,-30,63]],[[-49,-33,66],[49,-33,66]],[],
  [[94,-48,71]],[[-48,-36,66],[49,-36,66]],[[56,-88,74]],[[43,-64,63]],
  [[-49,-35,65],[49,-35,65]],[[-86,-48,57],[1,-43,55]]
];
const terrain={
  lava:[[564,81,191],[365,210,135],[191,628,159],[918,394,182],
    [953,552,132],[931,737,147],[1010,877,159],[898,1074,155],[1086,1240,168],
    [1119,1405,171],[386,1496,112],[960,1652,134],[1224,1650,106]],
  river:[[3229,274,111],[3504,201,124],[3504,333,122],[3167,702,142],
    [2630,881,121],[2467,1060,134],[2898,1267,122],[3031,1295,118],[3073,1460,147]],
  ice:[[3216,418,139],[3345,350,155],[3655,306,134]],
  sky:[[1054,72,178],[1459,98,214],[2076,284,257],[2290,100,170],
    [2957,307,234],[3149,95,188],[2814,796,157],
    // moonlight on the eastern landings, which carry few flames
    [3400,520,205],[3560,560,170],[3130,900,190],[3390,900,190],
    [2860,1120,180],[3080,1160,170],[3330,1420,190],[3540,1500,190]]
};

// The paving is blue-grey, so a pale flame reads as white. Pure amber at a
// higher gain keeps the pools warm; water, ice and lava are scaled back down.
export const asiaLight={
  veil:'rgba(3,7,34,.52)',gain:.46,heroRim:'158,221,255',silhouette:'68,121,171',
  colors:{fire:'255,128,0',lamp:'255,142,0',red:'255,88,12',gate:'255,170,20',
    ember:'255,97,12',lava:'255,74,8',river:'28,220,202',ice:'99,199,255',sky:'101,157,246'},
  strength:{fire:.86,lamp:.92,red:.82,river:.34,ice:.42,sky:.18,lava:.55},
  opening:{river:.55,sky:.45,ice:.86},
  torchRadius:p=>p.id.startsWith('hell-pillar')?117:76,
  lantern:'red',lampRadius:83,fixtures,softBeam:true,
  windows(add,p,i){
    for(const [dx,dy,r] of windows[i]||[])add('lamp',p.x+dx,p.y+dy,r,p.y);
  },
  dais(add,{x,y,w}){
    for(const side of [-1,1])add('lamp',x+side*w*.207,y-w*.43,96,y-w*.31);
  },
  landscape(add){
    const {bx,by}=TOWN_FRONTIER;
    add('gate',bx,by-83,132,by-83,-1);
    for(const side of [-1,1])add('fire',bx+side*120,by-175,69);
    // Reflected light on the two red rails crossing the lava channel.
    for(const i of [1,2]){
      const [l,t,r,b]=BRIDGE_RAILS.asia[i].rect;
      add('ember',(l+r)/2,(t+b)/2+15,108);
    }
    // Main span: keep both pools on the deck. Lit from the gold caps they
    // hung over the sea on either side as a yellow haze.
    for(const y of [1640,1830])add('lamp',1920,y,54);
    for(const [kind,points] of Object.entries(terrain))
      for(const [x,y,r] of points)add(kind,x,y,r);
    for(let i=0;i<19;i++)add('river',100+i*203,TOWN_RIVER_Y+117+Math.sin(i*4)*29,177);
  },
  backBanks:[[1470,238,761,165],[2046,301,743,149],[2946,245,851,184],
    [516,690,746,131],[784,1152,826,146],[1777,805,893,126],[1955,1188,822,113],
    [2607,623,723,145],[3320,637,807,136],[2790,1148,970,182],[3228,1612,890,133],
    [1914,1856,1131,156],[1950,2105,819,129]],
  // Full puff rectangles including roll must stay off the projected floor.
  frontBanks:[[510,1860,710,142],[1320,1850,710,131],[2090,1850,110,92],
    [2710,1860,490,155],[3370,1876,530,155],[920,443,180,159],[945,794,190,144],
    [970,1170,190,164],[1055,1440,230,179],[2210,479,144,128],[2960,281,252,115],
    [2832,732,294,121],[2630,883,161,90],[2480,1117,128,139],[2930,1350,325,150],
    [3168,700,216,110],[175,650,160,140],[3505,253,211,107],[3204,1718,165,122]]
};
