import {castShadow,heroRim,lightAdder,mist,openHeroLight,paintLightMaps,pool} from './town-light.js';
import {asiaLight} from './town-light-asia.js';
import {FRONTIER_WORLD,frontierActorHeight} from '../frontier-view-metrics.js';
import {drawContactShadow,ZONE_STYLE} from '../scene-style.js';
import {gpuLossEpoch} from '../gpu-budget.js';

// Native projection (1672 x 941), independent of the 3x artwork tiles.
// [flame x, flame y, radius, foot y if raised]. Pools stop short of the
// opposite rail. The gaps between the braziers keep the stone cool.
// The pale snow road has much brighter paving than the town. Hold back
// more daylight between posts without reducing the amber spill.
const west={
  entryShade:.34,veil:'rgba(3,7,34,.70)',opening:{...asiaLight.opening,fire:.66,lamp:.72,red:.74,sky:.57},
  fixtures:{
    fire:[
      [117,159,39,192],[303,151,38,185],[417,195,39,229],[599,303,44,337],
      [686,358,34,392],[735,362,39,394],[793,325,41,358],[809,421,43,456],
      [864,378,44,411],[144,211,34,244],[224,237,36,271],[314,265,38,300],
      [352,313,37,346],[454,340,45,375],[553,405,44,440],[749,440,42,472],
      [842,311,37,339],[947,274,54,306],[970,379,50,412],[1103,431,48,464],
      [1190,375,47,406],[1310,411,48,442],[1455,461,50,495],[1279,498,48,535],
      [1206,541,46,573],[1426,544,48,578],[1334,587,50,621],
      [723,662,53,700],[759,708,45,746],[858,616,49,648],[973,620,50,652],
      [996,739,56,780],[1092,659,53,695],[1110,788,54,827],[1203,828,52,866],
      [1351,748,52,784],[1401,851,57,893],[1432,698,50,733],[1580,794,53,833],[1607,715,48,751]
    ],
    // Pier, rest pavilion, and the two sides of the low bridge.
    red:[[272,142,29,164],[639,189,24],[645,254,30],[688,276,30],[732,304,30],
      [185,388,27],[198,393,23],[252,386,29],[224,418,27,425]],
    lamp:[[584,193,30],[620,192,33],[622,206,25,228],[655,196,26,215],
      [304,454,27,467],[302,418,29,433],[339,446,29,462],[392,496,30,512],
      [438,469,23,484],[515,466,24,479],[439,471,25,507],[528,479,26,507],
      [595,439,29,458],[639,442,28,464],[1044,307,38,332],[1080,323,35,355],
      [1108,274,28,289],[1149,259,28,274],[1207,240,29,255],[1255,230,26,245],
      [1290,240,26,255],[1308,215,25,230],[1311,181,28,196],[1422,186,28,201],
      [1408,225,27,240],[1345,232,27,247]],
    gate:[[190,110,50,160]],
    ember:[[1263,400,43],[1403,445,45],[1146,546,50],[919,614,49,646]],
    frost:[[1540,678,59,715]],
    river:[[430,74,67],[111,640,86],[256,681,66],[918,475,76],[1010,525,57]],
    ice:[[500,203,76],[335,384,48],[118,525,67],[440,577,72],[730,540,66],
      [1034,470,51],[621,821,98],[385,826,116],[1139,889,90],[1465,199,94],
      [1588,214,84],[1626,397,95],[1258,652,66],[1490,557,59],[1375,605,46]],
    sky:[[804,123,110],[1030,136,132],[1234,92,155],[1411,66,129],[1535,97,123],
      [1221,316,76],[1368,314,80],[1524,374,93],[824,557,80],[634,718,112],
      [911,842,125],[1516,897,103],[1297,706,76]],
  },
  banks:[[831,173,130,70],[1138,151,189,69],[1464,279,151,53],[1587,372,110,48],
    [1345,324,149,49],[1175,334,77,31],[646,280,69,24],[351,404,60,26],
    [232,576,216,65],[440,590,176,74],[608,566,140,66],[884,496,126,49],
    [1017,520,102,44],[1272,655,101,25],[339,829,180,74],[552,883,162,51],
    [1125,899,135,44],[1594,884,102,44]]
};

const thai={
  entryShade:.14,veil:'rgba(3,7,34,.62)',opening:{...asiaLight.opening,fire:.74,lamp:.8},
  fixtures:{
    fire:[
      [57,168,46,215],[259,248,46,283],[296,160,48,200],[407,200,46,237],
      [352,342,54,376],[495,365,57,407],[308,445,57,479],[386,486,51,526],
      [593,526,51,558],[501,578,55,614],[547,297,56,334],[740,337,48,367],
      [736,403,49,437],[891,371,51,403],[950,236,51,280],[1006,305,51,335],
      [1010,81,55,109],[790,125,55,161],[914,201,47,235],[1072,213,54,241],
      [1161,314,54,352],[1444,445,55,478],[1515,511,51,541],[1364,491,54,523],
      [1324,525,49,557],[1120,579,56,613],[1399,586,54,619],[1020,606,45,642],[1109,666,53,698],
      [614,651,49,688],[596,693,51,726],[664,730,56,762],[767,758,53,791],
      [910,758,55,792],[741,827,56,869],[823,874,57,913],[1031,790,59,820],
      [1297,771,55,802],[1235,855,56,883],[1347,850,50,880],[1445,830,54,860]
    ],
    lamp:[[611,266,32],[543,545,34,571],[587,548,35,574],[1068,294,35],
      [1284,426,29],[1340,408,29],[750,616,54,651],[929,616,54,651]],
    ember:[[792,602,40,620],[878,602,40,620],[835,588,39]],
    gold:[[176,123,60,173]],
    gate:[[1516,712,61,750]],
    red:[[1470,708,32],[1556,711,32],[1406,714,33],[1634,724,34]],
    lava:[[97,27,72],[324,72,77],[451,26,76],[431,131,68],[540,119,81],
      [126,312,76],[132,411,83],[121,617,81],[243,607,67],[129,712,92],[177,882,96]],
    river:[[691,299,65],[779,315,57],[1516,897,76],[1144,526,67],[1344,379,60]],
    ice:[[708,243,63],[778,264,54],[627,494,65],[509,674,60],[486,756,70],
      [1080,922,72],[1239,157,62],[1552,182,72],[1574,370,73]],
    sky:[[898,38,100],[1146,101,99],[1320,67,114],[1488,65,121],[1334,223,96],
      [1204,258,64],[1461,316,101],[1608,478,86],[1125,453,64],[1630,560,61]],
  },
  banks:[[452,153,166,49],[112,377,112,76],[131,688,163,68],[203,785,239,68],
    [174,900,158,56],[721,279,133,32],[633,488,114,45],[491,734,142,59],
    [1100,477,194,67],[1351,199,235,74],[1547,393,127,57],[1598,511,55,46],
    [1075,903,128,36],[1516,897,154,47]]
};

// B34b survey, in the same world coordinates as the two earlier borders.
// Keep separate flame and foot heights even on the tightly paired stair
// lamps. Only sources with a real foot on the route cast a ground shadow.
const cyberhell={
  entryShade:.38,entryColor:'13,36,88',veil:'rgba(3,7,34,.70)',
  panCache:true,softBeam:true,casts:f=>f.base!==f.y,followers:true,
  colors:{...asiaLight.colors,fire:'255,121,0',lamp:'255,138,12',window:'255,129,17',gate:'255,151,18',
    frost:ZONE_STYLE.west.light,crystal:'160,49,255',ice:'0,195,255',lava:'255,60,4'},
  strength:{...asiaLight.strength,fire:.84,lamp:.70,window:.49,gate:.48,
    frost:.54,crystal:.72,ice:.59,lava:.68,sky:.15},
  opening:{...west.opening,fire:.63,lamp:.67,window:.64,gate:.61,
    frost:.82,crystal:.83,ice:.86,lava:.91,sky:.46},
  fixtures:{
    fire:[
      [154,145,30,170],[202,138,30,163],[114,145,32,181],[238,134,35,168],[116,176.5,43,213],
      [294,140,52,197],[234,214.5,45,244],[362,191.5,37,218],[411,210.5,33,235],[433,235.5,35,265],
      [498,257,38,280],[525,300,41,324],[460,350.5,49,381],[556,390,52,424],[774,330,41,354],
      [819,300,36,324],[872,285,38,309],[843,376,38,400],[872,353,35,379],[973,338,42,369],
      [843,132,36,156],[964,129.5,31,154],[969,161.5,28,188],[850,168.5,32,192],[938,181,29,205],
      [998,180,29,204],[967,205,26,226],[1037,207,26,231],[1002,221.5,26,245],[1055,236,27,263],
      [989,267,25,291],[1034,272,26,295],[979,284.5,29,313],[1031,291,29,321],[1077,305,43,335],
      [1128,329,36,354],[1164,345,33,369],[1123,413.5,54,448],[1278,496,45,522],[1407,513,45,540],
      [1349,547,43,576],[1194,547,46,578],[1132,558.5,45,594],[1016,615,42,639],[1303,575,37,600],
      [1262,605.5,38,633],[795,617.5,41,654],[922,617.5,41,654],[814,626.5,25,649],[904,626.5,25,649],
      [755,633,36,665],[964,632,33,658],[668,684.5,34,713],[710,706.5,39,734],[859,743.5,29,759],
      [885,724.5,30,761],[936,720.5,40,756],[1054,761.5,44,790],[1120,783,43,818],[1165,818.5,43,850],
      [1271,844.5,39,878],[1266,875.5,25,899],[1369,850,44,874],[1347,779.5,34,803],[1419,695,24,720],
      [1466,702,26,731],[1484,716,31,744],[1577,738.5,31,770],[1413,756,31,789],[1422,733.5,24,757],
      [1472,812.5,40,841],[1544,817,40,847],[1593,807,31,829],[1619,785,23,811],[1625,789,20,815]
    ],
    lamp:[
      [1224,364.5,38,402],[1269,381.5,43,420],[1252,522,39,545],[1406,465,39,490],
      [158.5,275,26,301],[175,271,22],[213,267,28,300],[262.5,282.5,27,308],[329,262,29,285],
      [1306,303.5,23,319],[1323,302.5,21,317],[1342,290,24,311]
    ],
    // Windows share one pool per bay. Keep the firelight concentrated
    // beneath the arch and let it fan out across the arena threshold.
    window:[
      [98,66,26],[130,93,23],[228,62,24],[240,108,21],[414,62,32],[517,79,25],
      [242,508,29],[284,488,23],[336,486,28],[434,462,30],[196,572,33],[239,844,26],
      [1318,271,25],[1290,284,23],[1297,307,20],[1033,668,28],
      [726,517,24],[759,507,26],[821,500,24],[868,499,26],[896,500,21],[948,504,25],[990,518,22],
      [716,560,24],[776,552,28],[808,544,24],[911,544,25],[943,551,25],[982,558,23],
      [732,622,24],[769,622,24],[949,622,27],[1189,41,23],[1213,138,24],[1470,62,24],[1652,215,30]
    ],
    gate:[[194,269,29,305],[859,607,72,646,1]],
    frost:[[175,132,38,163],[177,83,20]],
    crystal:[
      [613,39,30],[709,89,28],[319,487,29],[251,624,23],
      [763,460,21],[860,455,24],[956,463,23],[752,594,21],[860,552,24],[964,594,21],
      [1051,583,31],[647,635,24],[690,664,32],[754,749,25],[904,758,28],[656,759,29],
      [829,811,35],[836,880,43],[1000,810,41],[1097,699,30],[1217,752,31],[1275,777,30],
      [1364,755,41],[1355,900,46],[1432,659,34],[1459,610,45],[1531,610,53],
      [1621,641,44],[1655,701,37],[1655,784,28],[1580,847,23],
      [1178,26,39],[1395,132,46],[1434,80,52],[1463,202,45],[1572,267,50],[1642,48,53],
      [1641,152,47],[1642,363,41],[1594,450,45]
    ],
    // Ice falls, the river basin and the blue columns in the brass works.
    river:[[190,389,73],[287,374,67],[165,481,99],[299,540,59],[232,681,76],
      [316,859,95],[462,776,96],[502,661,80],[601,580,82],[624,515,64],[686,452,56]],
    ice:[
      [444,120,75],[496,86,44],[610,81,59],[603,232,46],[723,655,33],[1016,586,31],
      [956,22,47],[1091,104,53],[1143,142,31],[1115,260,77],[969,387,32],
      [1287,163,53],[1278,235,39],[1340,277,32],[1329,406,35],[1407,410,53],
      [1439,536,41],[1269,673,39],[1116,874,52],[1554,168,68],[1564,221,38],
      [1525,316,32],[1597,360,40],[1578,441,40],
      [1452,687,40,732],[1530,696,46,741],[1615,728,39,766]
    ],
    lava:[[1452,396,43],[1499,393,51],[1522,505,48],[1632,584,64],[1661,513,41],
      [1338,697,57],[1317,777,33],[955,902,68],[1008,919,42],[1183,932,36],
      [1448,927,45],[1627,907,57]],
    sky:[[46,229,118],[316,94,132],[461,179,89],[348,300,88],[83,436,133],
      [646,128,144],[768,205,120],[674,328,110],[651,404,87],[1010,476,82],
      [1185,430,69],[1351,507,55],[1056,675,64],[1191,799,57],[1520,787,65]]
  },
  banks:[[450,129,123,44],[192,408,139,65],[277,465,142,47],[295,562,93,46],
    [245,700,113,47],[312,864,175,50],[460,811,145,52],[536,659,115,47],
    [605,568,105,52],[665,462,83,23],[680,292,135,43],[1111,257,77,43],
    [1050,496,104,45],[1161,511,66,26],[1426,369,107,49],[1579,495,145,53],
    [1329,708,66,32],[954,899,92,37],[1124,904,112,36],[1552,912,139,39]]
};

const styles={'asia:west':west,'th:asia':thai,'west:cyberhell':cyberhell};
const palette={
  colors:{...asiaLight.colors,gold:ZONE_STYLE.th.light,frost:ZONE_STYLE.west.light},
  strength:{...asiaLight.strength,gold:.8,gate:.8,frost:.73},
  casts:f=>!['river','ice','sky','lava'].includes(f.kind),
  gain:asiaLight.gain
};

export function routeLightProfile(id,search,masks){
  // An atlas decode failure falls back to the pre-blockout road.
  if(id==='west:cyberhell'&&!masks)return null;
  const params=new URLSearchParams(search);
  return params.get('blockout')==='1'&&params.get('light')!=='0'?styles[id]:null;
}

export function routeLights(profile,view){
  const lights=[],add=lightAdder(view,lights);
  for(const [kind,points] of Object.entries(profile.fixtures)){
    for(const point of points)add(kind,...point);
  }
  return lights;
}

// B34 has dense runs of paired torches. Reuse the 20 Hz fixture field
// while walking, with two extra texels per edge. Actor openings stay locked
// to their feet at display rate. Rebuild immediately on a jump or zoom.
function fixtureField(style){
  const maps=Array.from({length:2},()=>document.createElement('canvas').getContext('2d'));
  let frame,local;
  return (next,shade,color,hero,heroHeight)=>{
    const {x,y,scale,width,height,time,epoch}=next;
    const {width:cols,height:rows}=shade.canvas;
    const dx=width/cols,dy=height/rows;
    if(!frame||frame.epoch!==epoch||frame.width!==width||frame.height!==height||
       frame.scale!==scale||Math.abs(x-frame.x)>2*dx||Math.abs(y-frame.y)>2*dy||
       time<frame.time||time-frame.time>=50||!!time!==!!frame.time){
      frame=next;
      for(const {canvas} of maps){
        if(canvas.width!==cols+4)canvas.width=cols+4;
        if(canvas.height!==rows+4)canvas.height=rows+4;
      }
      const m={a:scale,d:scale,e:x+2*dx,f:y+2*dy},w=width+4*dx,h=height+4*dy;
      const lights=routeLights(style,{x:-m.e/scale,y:-m.f/scale,w:w/scale,h:h/scale});
      local=lights.filter(style.casts);
      paintLightMaps(maps[0],maps[1],m,w,h,lights,null,heroHeight,time,style.veil,style.gain,style);
    }
    for(const [i,c] of [shade,color].entries()){
      c.resetTransform();c.globalAlpha=1;c.imageSmoothingEnabled=true;
      c.globalCompositeOperation='copy';
      c.drawImage(maps[i].canvas,(x-frame.x)/dx-2,(y-frame.y)/dy-2);
      c.imageSmoothingEnabled=false;c.globalCompositeOperation='destination-out';
      c.setTransform(scale/dx,0,0,scale/dy,x/dx,y/dy);
    }
    openHeroLight(shade,color,hero,heroHeight);
    return local;
  };
}

// One pair of small maps per mount. PF3 presents them above its depth
// canvases. The single-canvas renderer uses the same maps directly.
export function routeLighting(id,profile,start,reach){
  const style={...palette,...profile};
  const dusk=document.createElement('canvas'),spill=document.createElement('canvas');
  const shade=dusk.getContext('2d'),color=spill.getContext('2d');
  const {w,h}=FRONTIER_WORLD;
  const sx=start[0]*w,sy=start[1]*h,rx=w*reach+4,ry=h*reach+12;
  const heroHeight=frontierActorHeight('yama',1,id);
  const enemyHeight=frontierActorHeight('enemy',1,id);
  const field=style.panCache?fixtureField(style):null;
  let last,local,view;
  return {
    // Daylight is baked into the entry paving. Grade the stone *below*
    // the clear marker and hero, strongest on the pale maple landing.
    entry(ctx,cam,{width,height}){
      const x=cam.x+sx*cam.scale,y=cam.y+sy*cam.scale;
      const dx=148*cam.scale,dy=96*cam.scale;
      if(x+dx<0||y+dy<0||x-dx>width||y-dy>height)return;
      ctx.save();
      pool(ctx,profile.entryColor??'3,7,34',x,y,dx,dy,profile.entryShade);
      ctx.restore();
    },
    begin({x,y,scale},{width,height},hero,actors,time){
      const epoch=gpuLossEpoch();
      if(last&&last.epoch===epoch&&last.x===x&&last.y===y&&last.scale===scale&&
        last.width===width&&last.height===height&&last.u===hero[0]&&last.v===hero[1]&&
        time>=last.time&&time-last.time<50&&!!time===!!last.time)return;
      // Still frames (including reduced motion) use the same sampling grid
      // before and after a GPU reset, independent of earlier camera positions.
      // At the map edges the camera stops before the hero does.
      const moving=field&&time&&last&&last.scale===scale&&
        (last.x!==x||last.y!==y||last.u!==hero[0]||last.v!==hero[1]);
      last={epoch,x,y,scale,width,height,u:hero[0],v:hero[1],time};
      view={x:-x/scale,y:-y/scale,w:width/scale,h:height/scale};
      const cols=Math.ceil(width/8),rows=Math.ceil(height/8);
      for(const tile of [dusk,spill]){
        if(tile.width!==cols)tile.width=cols;
        if(tile.height!==rows)tile.height=rows;
      }
      const foot={x:hero[0]*w,y:hero[1]*h};
      if(moving)local=field(last,shade,color,foot,heroHeight);
      else{
        const lights=routeLights(profile,view);
        local=lights.filter(style.casts);
        paintLightMaps(shade,color,{a:scale,d:scale,e:x,f:y},width,height,lights,foot,heroHeight,
          time,profile.veil,style.gain,style);
      }
      // Keep the original ground arrow behind the characters. Feather the
      // clear area beyond the farthest chevron, in both maps.
      if(sx+2*rx>view.x&&sx-2*rx<view.x+view.w&&sy+2*ry>view.y&&sy-2*ry<view.y+view.h){
        for(const c of [shade,color]){
          c.save();c.globalCompositeOperation='destination-out';c.globalAlpha=1;
          c.translate(sx,sy);c.scale(rx,ry);
          const fade=c.createRadialGradient(0,0,1,0,0,1.55);
          fade.addColorStop(0,'white');fade.addColorStop(1,'rgba(255,255,255,0)');
          c.fillStyle=fade;c.fillRect(-2,-2,4,4);c.restore();
        }
      }
      // Partial opening keeps companions and enemies readable in unlit gaps.
      for(const a of actors){
        const follower=profile.followers&&(a.kind==='nira'||a.kind==='guide');
        if(!a.enemy&&!follower)continue;
        const x=a.p[0]*w,y=a.p[1]*h;
        const size=follower?frontierActorHeight(a.kind,1,id):enemyHeight*(a.enemy.boss?1.75:1);
        if(x+2*size<view.x||x-2*size>view.x+view.w||y+2*size<view.y||y-2.5*size>view.y+view.h)continue;
        openHeroLight(shade,color,{x,y},size*.9,follower ? .62 : .78);
      }
    },
    shadow(ctx,cam,p,size,hero){
      const x=p[0]*w,y=p[1]*h,height=size/cam.scale;
      if(field&&(x+height<view.x||x-height>view.x+view.w||
         y+height<view.y||y-1.5*height>view.y+view.h))return;
      ctx.save();
      ctx.translate(cam.x,cam.y);ctx.scale(cam.scale,cam.scale);
      castShadow(ctx,local,x,y,height,(c,u,v,s)=>drawContactShadow(c,u+s*.21,v,s));
      if(hero)heroRim(ctx,x,y,height,asiaLight.heroRim);
      ctx.restore();
    },
    finish(ctx,layers,cam,time){
      if(layers)layers.routeLight(dusk,spill);
      else{
        ctx.save();ctx.resetTransform();ctx.imageSmoothingEnabled=true;
        ctx.globalCompositeOperation='source-over';ctx.drawImage(dusk,0,0,ctx.canvas.width,ctx.canvas.height);
        ctx.globalCompositeOperation='screen';ctx.drawImage(spill,0,0,ctx.canvas.width,ctx.canvas.height);
        ctx.restore();
      }
      ctx.save();
      ctx.translate(cam.x,cam.y);ctx.scale(cam.scale,cam.scale);
      mist(ctx,view,time,profile.banks);
      ctx.restore();
    }
  };
}
