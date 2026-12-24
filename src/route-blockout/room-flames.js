import {gpuLossEpoch} from '../gpu-budget.js';

// RR3. Patch slot, centre of rim, width, height, RR1 layer or bare background
// depth (survey pixels), optional wide flame. Slots are stable across rooms.
export const flameSheet='img/rooms-wide/th-flames-v1.webp';
export const survey={
  krata:[
    [0,364,193,58,16,233,1], [1,500,212,27,11,233,1], [2,636,193,58,16,233,1],
    [3,782,347,21,21,'forge',1], [4,161,379,19,29,'front'],
    [5,236,417,19,32,'front'], [6,764,417,19,32,'front'],
  ],
  sala:[[7,69,458,40,37,'front',1], [8,931,458,40,37,'front',1]],
  canteen:[[9,489,185,14,11,'kitchen',1]],
  dab:[
    [10,48,294,26,27,376], [11,114,216,15,19,259], [12,292,205,17,23,251],
    [13,442,241,12,15,'braziers'], [14,556,241,12,15,'braziers'],
    [15,364,462,31,27,'front',1], [16,632,462,31,27,'front',1],
    [17,76,479,13,21,'front'], [18,52,385,7,11,'front'],
  ],
  lokan:[
    [19,32,318,17,23,'front'], [20,131,220,17,24,280], [21,196,134,16,23,186],
    [22,804,134,16,23,186], [23,869,220,17,24,255],
    [24,671,257,10,16,'fire-back'], [25,686,305,12,16,'fire-near'],
    [26,175,424,26,37,'front'], [27,869,424,26,37,'front'],
    [28,340,481,26,31,'front'], [29,659,481,26,31,'front'],
    [30,404,480,11,18,'front'], [31,596,480,11,18,'front'], [32,700,241,6,11,274],
  ],
  ngiw:[
    [33,371,226,10,16,'fires'], [34,635,226,10,16,'fires'],
    [35,430,445,18,26,'front'], [36,569,445,18,26,'front'],
  ],
  lan:[[37,396,207,19,16,237,1], [38,510,207,19,16,237,1]],
  krajok:[
    [39,277,175,13,24,220], [40,359,155,11,22,201], [41,641,155,11,22,201],
    [42,723,175,13,24,220], [43,375,464,22,37,'front'], [44,625,464,22,37,'front'],
    [45,407,112,10,20,201], [46,593,112,10,20,201],
    [47,238,229,8,15,'lamp-nw'], [48,764,229,8,15,'lamp-ne'],
    [49,119,338,9,17,'lamp-sw'], [50,881,304,9,16,'lamp-se'],
    [51,156,260,12,22,291], [52,390,177,8,16,201], [53,610,177,8,16,201],
    [54,792,141,8,16,172], [55,894,141,8,16,172], [56,458,144,8,15,201],
    [57,541,144,8,15,201], [58,458,124,7,12,201], [59,541,124,7,12,201],
  ],
};

// The copper grates straddle the flames. Each patch pairs its cleared
// hearth with the original ironwork in the row below. Reuse both RR3 loops.
const prisonFires=[
  [597,65],[763,65],[959,65],[1126,65],
  [597,202],[763,202],[959,202],[1126,202],
  [593,352],[762,352],[960,352],[1129,352],
  [692,411],[861,411],[1029,411],
  [1424,310],[1550,344],[1519,337],
];
const candles=[[630,264],[1134,285]];
// The left censer burns behind four narrow bronze openings.
const dojoFires=[[1687,527],[107,475],[134,473],[145,469],[154,465]];
const asiaSurvey={
  canteen:[[0,985*1000/1664,365*535/936,21,13,'kitchen',1]],
  dab:dojoFires.map(([x,y],i)=>[i,x*1000/1716,y*535/917,[21,8,7,4,4][i],
    [20,7,9,7,6][i],i?'incense':'brazier',1]),
  ngiw:candles.map(([x,y],i)=>[i,x*1000/1716,y*535/917,5,6,177]),
  tarang:prisonFires.map(([x,y],i)=>{
    const cold=i<15;
    const h=cold?14:[11,9,6][i-15];
    return [i,x*1000/1715,y*535/917,h*.7,h,i<12?244:cold?265:220,0,cold];
  }),
  krata:[[0,369.5,151,72,26,175,1],[1,500,151,78,26,175,1],[2,630.5,151,72,26,175,1],
    [3,787,329,27,25,'forge',1]],
};
const hearths={
  canteen:{src:'img/rooms-wide/asia-canteen-hearths-v2.webp',w:1664,h:936,
    tile:[96,80,58],centres:[[985,365]]},
  dab:{src:'img/rooms-wide/asia-dab-hearths-v1.webp',w:1716,h:917,
    tile:[96,80,58],centres:dojoFires},
  ngiw:{src:'img/rooms-wide/asia-ngiw-candles-v1.webp',w:1716,h:917,
    tile:[32,32,20],centres:candles},
  tarang:{src:'img/rooms-wide/asia-tarang-wisps-v1.webp',w:1715,h:917,
    tile:[48,64,46],centres:prisonFires},
  krata:{src:'img/rooms-wide/asia-krata-hearths-v1.webp',w:1716,h:917,
    tile:[160,80,44],centres:[[634,253],[858,253],[1082,253],[1350,553]]},
};

// Rim x/y in original pixels, size in survey units, mesh layer or depth.
// Clear the painted tongues on the backdrop, so the replacement never
// stamps a rectangle of scenery over an actor behind an open bowl.
const westHearths={
  sala:{h:917,tile:[96,96,73],points:[
    [690,182,17,19,132],[1033,182,17,19,132],[414,200,18,20,185],[1306,200,18,20,185],
    [358,327,15,16,222],[1364,327,15,16,222],[118,438,26,28,'lantern'],[1597,465,26,29,'lantern'],
    [592,771,33,39,'cups'],[1123,771,33,39,'cups'],
  ]},
  krata:{h:916,tile:[112,88,60],points:[
    [615,282,46,14,215,1],[858,282,46,14,215,1],[1101,282,46,14,215,1],[1351,562,28,23,"forge",1],
    [495,62,9,14,119],[1223,62,9,14,119],[442,194,13,16,133],[1278,194,13,16,133],
    [733,253,14,19,215],[982,253,14,19,215],[1516,245,20,15,247],[1352,314,18,17,"forge"],
    [202,721,32,32,"bowls"],[1514,721,32,32,"bowls"],[696,778,29,30,"entry-0"],[1020,778,29,30,"entry-0"],
  ]},
  tarang:{h:917,tile:[96,96,71],points:[
    [407,148,16,16,113],[1308,148,16,16,113],
    [527,70,13,16,90],[707,70,14,16,90],[1010,70,14,16,90],[1190,70,13,16,90],
    [489,203,16,17,156],[1226,203,16,17,156],[419,433,20,19,290],[1297,433,20,19,290],
    [522,428,8,10,282],[1195,428,8,10,282],
    [485,336,8,10,222],[1231,336,8,10,222],[1530,502,9,12,"rack"],
    [1352,620,10,12,"ring"],[1485,625,10,12,"ring"],
    [95,608,24,26,"flank"],[1621,608,24,26,"flank"],[567,786,31,35,"cups"],[1148,786,31,35,"cups"],
    [637,438,9,16,286,0,true],[784,438,9,16,286,0,true],[932,438,9,16,286,0,true],[1080,438,9,16,286,0,true],
  ]},
  ngiw:{h:916,tile:[96,96,71],points:[
    [619,283,17,18,209],[1052,283,17,18,209],[708,349,17,20,237],[968,349,17,20,237],
    [1088,409,12,13,246],[270,361,16,18,247],[1514,371,14,16,251],
    [471,389,20,21,255],[1308,392,20,21,264],[164,449,24,25,297],[1647,478,25,26,325],
    [1588,610,29,31,"bowl"],[595,762,30,32,"cups"],[1098,762,30,32,"cups"],
  ]},
  lokan:{h:916,tile:[96,96,71],points:[
    [624,161,18,20,125],[1092,161,18,20,125],
    [573,341,9,12,231],[1142,341,9,12,231],
    [403,350,23,27,259],[1313,350,23,27,259],[102,455,24,27,318],[1501,447,21,25,"bracket"],
    [103,652,25,29,"corner"],[1641,786,32,35,471],
    [621,742,30,36,"cups"],[1094,742,30,36,"cups"],[765,797,11,15,"lamps"],[950,797,11,15,"lamps"],
  ]},
  dab:{h:916,tile:[96,96,73],points:[
    [12,48,17,19,89],[1706,48,17,19,89],[641,168,18,19,132],[1079,168,18,19,132],
    [170,239,19,21,185],[1549,239,19,21,185],[560,363,19,20,233],[718,363,19,20,233],
    [1002,363,20,21,233],[1161,363,19,20,233],[42,403,23,26,303],[1676,403,23,26,301],
    [200,632,29,33,'flank'],[591,773,33,39,'cups'],[1126,773,33,39,'cups'],
  ]},
  lan:{h:916,tile:[88,88,68],points:[
    [211,25,10,12,44],[501,134,10,12,99],[589,135,10,13,99],[656,137,10,13,99],[711,134,10,13,99],
    [1369,102,12,15,80],[129,271,13,18,'shed'],[206,249,14,17,'shed'],[291,265,13,16,'shed'],
    [1253,252,14,17,'hoist'],[1370,286,14,18,'hoist'],[1632,289,22,26,203],
    [613,300,13,16,195],[765,300,13,15,195],[969,300,13,15,195],[1108,300,13,15,195],
    [95,364,15,18,245],[1571,375,13,16,254],[151,416,17,20,305],
    [524,392,15,17,245],[599,395,9,10,241],[722,395,9,10,241],[801,395,9,10,241],
    [922,395,9,10,241],[1000,395,9,10,241],[1124,395,9,10,241],[1192,392,15,17,245],
    [1351,453,14,18,'back-chain'],[1118,508,20,24,'west-chain'],[1420,646,21,25,'gate'],[1628,606,20,24,388],
    [246,673,25,30,'braziers'],[727,836,23,27,'cups'],[988,836,23,27,'cups'],
  ]},
  krajok:{w:1714,h:918,tile:[96,96,73],points:[
    [672,107,13,16,95],[1044,107,13,16,95],[1373,222,10,12,158],[1528,222,10,12,158],
    [535,228,16,18,217],[1183,228,16,18,217],[427,281,21,24,217],[678,277,21,24,217],[1036,277,21,24,217],
    [1344,327,19,23,218],[1567,327,19,23,'portal'],[156,485,31,36,'lamps'],[1710,485,31,36,'lamps'],
    [689,767,30,34,'cups'],[1026,767,30,34,'cups'],
  ]},
  sawan:{h:917,tile:[96,96,73],points:[
    [729,293,20,29,209],[1034,293,20,29,209],[290,326,18,24,230],[114,361,19,25,'lodge'],
    [589,327,18,22,240],[1161,327,18,22,240],[653,339,10,14,228],[1101,339,10,14,228],
    [1275,394,14,20,257],[1461,370,10,14,257],[65,540,23,31,364],
    [1615,577,19,25,'braziers'],[1555,657,20,26,429],[724,735,19,28,'cups'],[958,735,19,28,'cups'],
  ]},
  tea:{w:1672,h:941,tile:[114,96,74],points:[[1142,255,29,29,175,1]]},
  canteen:{w:1024,h:576,tile:[96,80,58],points:[[610,222,15,10,'kitchen',1]]},
};

// A cutout reveals the scenery on the backdrop by erasing this canvas. The
// painting shows every flame in full, so a deeper cutout that covers a flame
// must not erase it. `over`: nobody can stand between the two, so the flame
// takes the depth of that cutout. `late`: people do walk in front of the wall
// torches of a building, so those flames go under whatever is left once all
// cutouts are done. Slots as in westHearths.
const westOver={
  sala:{over:{4:'column',5:'column'}},
  ngiw:{late:[5,6,7,8,9,10]},
  lokan:{over:{9:'front'}},
  lan:{over:{5:'hoist',16:'shed',32:'beasts',33:'beasts'},late:[17]},
  krajok:{over:{9:'portal',13:'front',14:'front'},late:[2,3]},
  sawan:{over:{9:'platform',12:'front'},late:[2]},
};
// Native anchors and lip masks share the west atlas layout. The optional
// seventh field selects a recoloured RR3 strip (1 cyan, 2 violet).
const cyberhellHearths={
  sala:{w:1715,h:917,tile:[88,88,68],points:[
    [210,213,12,12,150,0,2],[420,365,26,30,'cups',0,2],[1296,365,26,30,'cups',0,2],
    [648,775,29,21,'demons',0,1],[1066,775,29,21,'demons',0,1],
  ]},
  krata:{h:917,tile:[168,108,81],points:[
    [640,336,74,17,231,1],[858,336,74,17,231,1],[1076,336,74,17,231,1],
    [1331,590,35,21,'forge',1],[188,368,16,19,301],[1528,368,16,19,301],
    [264,316,34,36,269,0,2],[1451,316,34,36,269,0,2],
  ]},
  tarang:{h:917,tile:[54,68,51],points:[
    [416,23,12,15,226,0,1],[615,22,12,15,226,0,1],[786,22,12,15,226,0,1],
    [930,22,12,15,226,0,1],[1101,22,12,15,226,0,1],[1299,23,12,15,226,0,1],
    [413,173,13,18,226,0,1],[614,163,12,16,226,0,1],[786,162,12,16,226,0,1],
    [930,162,12,16,226,0,1],[1102,163,12,16,226,0,1],[1303,173,13,18,226,0,1],
    [405,323,14,18,248,0,1],[614,315,13,17,237,0,1],[785,314,13,17,226,0,1],
    [930,314,13,17,226,0,1],[1101,315,13,17,237,0,1],[1310,323,14,18,248,0,1],
    [703,381,20,22,228,0,1],[858,381,20,22,228,0,1],[1013,381,20,22,228,0,1],
    [19,467,12,16,325,0,1],[302,371,10,10,254,0,1],[242,454,10,12,'pedestal',0,2],
    [1584,459,13,16,316,0,1],[206,663,19,21,'bowls',0,1],[1508,683,19,21,'bowls',0,1],
    [663,724,21,23,'entry',0,1],[1053,724,21,23,'entry',0,1],
    [699,879,14,18,'front',0,1],[1017,879,14,18,'front',0,1],
  ]},
  ngiw:{h:917,tile:[36,38,26],points:[
    [463,742,8,7,'spires'],[1259,742,8,7,'spires'],
  ]},
  lokan:{h:916,tile:[68,86,64],points:[
    [433,196,16,17,229,0,1],[1278,196,16,17,229,0,1],
    [516,337,16,19,251,0,1],[1190,337,16,19,251,0,1],
    [1544,371,14,17,264,0,1],
    [100,442,19,21,302,0,1],[1616,442,19,21,302,0,1],
    [81,681,26,29,'bowls',0,1],[1635,681,26,29,'bowls',0,1],
    [729,695,27,32,'horns',0,1],[987,695,27,32,'horns',0,1],
  ]},
  dab:{w:1715,h:917,tile:[74,90,67],points:[
    [220,324,21,23,256,0,1],[560,321,15,17,262,0,1],[1157,321,15,17,262,0,1],[1498,324,21,23,256,0,1],
    [26,537,27,34,'pillars',0,1],[1684,562,27,33,'pillars',0,1],
    [651,722,24,27,'horns',0,1],[1067,722,24,27,'horns',0,1],
  ]},
  lan:{h:917,tile:[74,88,68],points:[
    [412,296,9,9,212],[436,294,10,9,212],[980,253,10,13,194],[1237,298,12,12,212],
    [484,201,12,13,133],[619,185,11,11,125],[1168,237,10,11,161],
    [703,343,12,16,247],[990,343,12,16,247],[357,366,14,15,262],[1340,367,14,15,262],
    [176,393,15,20,286],[1543,394,15,20,286],[14,487,20,29,'west-wall'],[1702,486,20,29,'east-wall'],
    [96,565,15,18,'forge',0,2],[94,604,13,9,'forge',1],
    [724,713,23,28,'beasts',0,2],[989,713,23,28,'beasts',0,2],
  ]},
  krajok:{h:917,tile:[100,102,78],points:[
    [187,394,32,34,'basins'],[1566,323,29,29,'basins'],
  ]},
};

/** Depth of a foreground without a depth of its own: over everybody. */
export const WEST_FRONT=9;

export function roomFlames(plan){
  const {width,height,key}=plan;
  const asia=plan.zone==='asia';
  // The shared kitchen has a single painted stove and hearth atlas.
  const zone=plan.zone==='cyberhell'&&key==='canteen'?'west':plan.zone;
  const west=zone==='west',cyber=zone==='cyberhell';
  const layered=west||cyber;
  const hearth=cyber?cyberhellHearths[key]:west&&westHearths[key];
  const list=layered?hearth?.points.map(([x,y,...args],i)=>[i,x*width/(hearth.w??1716),y*height/hearth.h,...args])
    :(asia?asiaSurvey:survey)[key];
  if(!list)return null;
  const atlas=layered?{w:1716,...hearth,centres:hearth.points,src:'img/rooms-wide/'+zone+'-'+key+'-hearths-v1.webp'}
    :asia&&hearths[key];
  const cyanRow=layered?atlas.tile[1]*2:64;
  const layers=[...plan.layers,{src:plan.front,y:plan.frontDepth??(layered?WEST_FRONT:plan.frontDepth)}];
  const named=name=>layers.find(o=>o.src?.includes('-'+key+'-'+name+'-v'));
  const cuts=new Map();
  const fires=list.map(([slot,x,y,w,h,base,wide=0,cold=false])=>{
    const layer=typeof base==='string' && named(base);
    const depth=layer ? layer.y : base/height;
    const r=Math.max(15,w*.72,h*.95);
    const over=west&&westOver[key]?.over?.[slot];
    const fire={slot,x,y,w,h,depth,src:layer?.src,order:over?named(over).y:depth,late:!!(west&&westOver[key]?.late?.includes(slot)),wide,cold,phase:(slot*.618034)%1,
      patch:[slot%10*96,Math.floor(slot/10)*96,96,96,x-r,y-h*.43-r,2*r,2*r]};
    if(layer&&!asia&&!layered){
      if(!cuts.has(layer.src))cuts.set(layer.src,[]);
      cuts.get(layer.src).push(fire);
    }
    return fire;
  });
  // Equal-depth fixtures cannot straddle an actor. Share their draw state.
  const groups=new Map();
  for(const fire of fires){
    if(!groups.has(fire.order))groups.set(fire.order,[]);
    groups.get(fire.order).push(fire);
  }
  const cache=new Map();
  // Native nonempty bounds (right and bottom exclusive). Restrict the
  // cache to the painted part, particularly for the small freestanding cups.
  const bounds={
    'img/rooms-wide/th-krata-front-v5.webp':[0,478,1716,916],
    'img/rooms-wide/th-krata-forge-v4.webp':[1239,436,1457,655],
    'img/rooms-wide/th-sala-front-v4.webp':[0,618,1716,878],
    'img/rooms-wide/th-canteen-kitchen-v5.webp':[427,0,1664,582],
    'img/rooms-wide/th-dab-braziers-v1.webp':[739,389,975,467],
    'img/rooms-wide/th-dab-front-v5.webp':[0,591,1716,917],
    'img/rooms-wide/th-lokan-front-v5.webp':[31,494,1691,831],
    'img/rooms-wide/th-lokan-fire-back-v3.webp':[1135,422,1172,489],
    'img/rooms-wide/th-lokan-fire-near-v3.webp':[1156,494,1203,585],
    'img/rooms-wide/th-ngiw-fires-v1.webp':[622,352,1105,436],
    'img/rooms-wide/th-ngiw-front-v4.webp':[0,471,1717,916],
    'img/rooms-wide/th-krajok-lamp-nw-v1.webp':[395,358,424,412],
    'img/rooms-wide/th-krajok-lamp-ne-v1.webp':[1298,352,1327,406],
    'img/rooms-wide/th-krajok-lamp-sw-v1.webp':[190,549,219,603],
    'img/rooms-wide/th-krajok-lamp-se-v1.webp':[1500,489,1530,543],
    'img/rooms-wide/th-krajok-front-v5.webp':[0,562,1717,859],
  };
  let cellCanvas;
  function lateCell(size){
    if(typeof document==='undefined')return null;
    cellCanvas??=document.createElement('canvas');
    if(cellCanvas.width<size)cellCanvas.width=cellCanvas.height=size;
    return cellCanvas.getContext('2d');
  }
  return {
    patchSrc:atlas?.src,
    // The occluder runs just before its flames. Two pillars can share
    // a single cut, so only fade the flame over the player's silhouette.
    fade(src,opacity,heroX,heroHeight){
      for(const fire of fires)if(fire.src===src && Math.abs(fire.cx-heroX)<heroHeight*.7)fire.opacity=opacity;
    },
    backdrop(ctx,box,sheet,patches){
      if(layered){
        const [w,h,anchor]=atlas.tile,dx=box.w/atlas.w,dy=box.h/atlas.h;
        atlas.centres.forEach(([x,y],i)=>ctx.drawImage(patches,i*w,0,w,h,
          box.ox+(x-w/2)*dx,box.oy+(y-anchor)*dy,w*dx,h*dy));
        return;
      }
      if(asia)return;
      ctx.save();
      ctx.setTransform(box.w/width,0,0,box.h/height,box.ox,box.oy);
      ctx.imageSmoothingEnabled=true;
      for(const f of fires)ctx.drawImage(sheet,...f.patch);
      ctx.restore();
    },
    // The RR1 cuts repeat the original tips. Clear only the air over the
    // rim, tint the coals inside the existing alpha and keep the rail intact.
    // Build once per cut and GPU epoch, without reading canvas pixels.
    cut(src,image,sheet){
      if(!cuts.has(src)||typeof document==='undefined')return null;
      const epoch=gpuLossEpoch();
      const old=cache.get(src);
      if(old?.image===image && old.epoch===epoch)return old;
      const [left,top,right,bottom]=bounds[src]??[0,0,image.naturalWidth,image.naturalHeight];
      const canvas=document.createElement('canvas');
      canvas.width=right-left;
      canvas.height=bottom-top;
      // PF6: kept on the CPU. The occlusion test samples this cut every frame; a GPU canvas was read back each time.
      // The room draws its own baked (GPU) copy, so this one is only composed once.
      const c=canvas.getContext('2d',{willReadFrequently:true});
      c.drawImage(image,-left,-top);
      c.setTransform(image.naturalWidth/width,0,0,image.naturalHeight/height,-left,-top);
      for(const f of cuts.get(src)){
        c.globalCompositeOperation='source-atop';
        c.drawImage(sheet,...f.patch);
        // Closed surfaces behind the fire must still hide actors.
        if(src.includes('-forge-')||src.includes('-kitchen-')||key==='sala'||
           (key==='lokan'&&f.slot>=28&&f.slot<=31))continue;
        c.save();
        c.beginPath();
        c.rect(f.x-f.w,f.y-f.h*1.5,2*f.w,f.h*1.35);
        c.clip();
        c.globalCompositeOperation='destination-out';
        c.drawImage(sheet,...f.patch);
        c.restore();
      }
      const cut={canvas,left,top,image,epoch};
      cache.set(src,cut);
      return cut;
    },
    queue(acts,ctx,box,sheet,time,patches,backed=false){
      if(atlas&&!patches)return;
      const sx=box.w/width,sy=box.h/height;
      // Rooms with hearth atlases keep their scenery and light on the backdrop below this
      // transparent canvas. Cut the lip out of the flame there, so the lit
      // bowl shows through; stamping its unlit paint left a grey bar.
      const lip=layered&&backed?'destination-out':'source-over';
      function patch(slot,row,ctx){
        ctx.globalCompositeOperation=lip;
        const [x,y]=atlas.centres[slot],[w,h,anchor]=atlas.tile;
        const dx=box.w/atlas.w,dy=box.h/atlas.h;
        ctx.drawImage(patches,slot*w,row*h,w,h,box.ox+(x-w/2)*dx,box.oy+(y-anchor)*dy,w*dx,h*dy);
        ctx.globalCompositeOperation='source-over';
      }
      ctx.save();
      ctx.imageSmoothingEnabled=true;
      // Floor pools go under actors. Their illumination and flame height
      // share a phase even when the 8-frame loops drift apart.
      for(const fire of fires){
        const {x,y,w,h,depth,phase}=fire;
        fire.tick=time/(640+phase*170)+phase;
        fire.pulse=Math.sin(fire.tick*2*Math.PI);
        fire.cx=box.ox+x*sx;
        fire.cy=box.oy+y*sy;
        fire.opacity=1;
        if(fire.cold)continue; // the cool pool is on the ice light map
        const size=Math.max(w,h)*sx;
        ctx.globalAlpha=.12+.025*fire.pulse;
        ctx.drawImage(sheet,120,816,120,120,fire.cx-size*1.55,box.oy+depth*box.h-size*.53,size*3.1,size*1.06);
      }
      ctx.restore();
      function draw({slot,cx,cy,w,h,wide,cold,tick,pulse},ctx){
        // Halo and flame share a padded cell, registered at row 77.
        // Both strips use square cells. Fill a hearth with independent
        // tongues, preserving the rim anchor and the arch of the opening.
        if(patches&&!layered)patch(slot,0,ctx);
        const hearth=(key==='krata'&&slot<=2)||(west&&key==='tea');
        const count=hearth?(w>30?5:3):1;
        if(hearth&&!asia&&!layered){
          ctx.save();
          ctx.beginPath();
          ctx.ellipse(cx,cy,w*sx/2,h*sy,0,Math.PI,2*Math.PI);
          ctx.clip();
        }
        for(let i=0;i<count;i++){
          const offset=i-(count-1)/2;
          const phase=tick+offset*.37;
          const size=h*sy*(wide?2.63:2.25)*(1+.033*Math.sin(phase*2*Math.PI));
          const frame=Math.floor(phase*8)&7;
          const x=cx+offset*w*sx/count;
          const width=cold?size*.72:size;
          ctx.drawImage(cold?patches:sheet,frame*120,cold?cyanRow+(cold===2?120:0):576+wide*120,120,120,
            x-width/2,cy-size*77/120,width,size);
        }
        if(hearth){
          if(!asia&&!layered)ctx.restore();
          if(patches)patch(slot,1,ctx);
        }
        else if(layered||(asia&&(key==='canteen'||(key==='dab'&&slot>0))))patch(slot,1,ctx);
        else if(h>=15){
          const rise=tick%1;
          ctx.globalAlpha=.84*Math.sin(Math.PI*rise);
          ctx.fillRect(cx+w*sx*.29*pulse,cy-h*sy*(.5+rise*.72),sx*.94,sy*1.6);
          ctx.globalAlpha=1;
        }
      }
      for(const [depth,group] of groups)acts.push({y:depth,fn:()=>{
        ctx.save();
        ctx.imageSmoothingEnabled=true;
        ctx.fillStyle='#ffcf64';
        for(const fire of group)if(!(backed&&fire.late)){
          if(cyber)ctx.globalAlpha=fire.opacity;
          draw(fire,ctx);
        }
        ctx.restore();
      }});
      const late=backed?fires.filter(fire=>fire.late):[];
      if(late.length)acts.push({y:WEST_FRONT+1,fn:()=>{
        ctx.save();
        ctx.imageSmoothingEnabled=true;
        ctx.globalCompositeOperation='destination-over';
        for(const fire of late){
          // Cut the lip on a cell of its own: on the room canvas it would
          // take a bite out of the person standing in front of the bowl.
          const half=Math.ceil(fire.h*sy*1.55),size=half*2,x=Math.floor(fire.cx)-half,y=Math.floor(fire.cy)-half;
          const cell=lateCell(size);
          if(!cell){draw(fire,ctx);continue;}
          cell.setTransform(1,0,0,1,0,0);
          cell.clearRect(0,0,cell.canvas.width,cell.canvas.height);
          cell.translate(-x,-y);
          cell.imageSmoothingEnabled=true;
          cell.fillStyle='#ffcf64';
          draw(fire,cell);
          ctx.drawImage(cell.canvas,0,0,size,size,x,y,size,size);
        }
        ctx.restore();
      }});
    },
  };
}
