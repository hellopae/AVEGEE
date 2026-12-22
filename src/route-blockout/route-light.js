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

const styles={'asia:west':west,'th:asia':thai};
const palette={
  colors:{...asiaLight.colors,gold:ZONE_STYLE.th.light,frost:ZONE_STYLE.west.light},
  strength:{...asiaLight.strength,gold:.8,gate:.8,frost:.73},
  gain:asiaLight.gain
};

export function routeLightProfile(id,search){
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

// One pair of small maps per mount. PF3 presents them above its depth
// canvases. The single-canvas renderer uses the same maps directly.
export function routeLighting(id,profile,start,reach){
  const style={...palette,opening:profile.opening};
  const dusk=document.createElement('canvas'),spill=document.createElement('canvas');
  const shade=dusk.getContext('2d'),color=spill.getContext('2d');
  const {w,h}=FRONTIER_WORLD;
  const sx=start[0]*w,sy=start[1]*h,rx=w*reach+4,ry=h*reach+12;
  const heroHeight=frontierActorHeight('yama',1,id);
  const enemyHeight=frontierActorHeight('enemy',1,id);
  let last,local,view;
  return {
    // Daylight is baked into the entry paving. Grade the stone *below*
    // the clear marker and hero, strongest on the pale maple landing.
    entry(ctx,cam,{width,height}){
      const x=cam.x+sx*cam.scale,y=cam.y+sy*cam.scale;
      const dx=148*cam.scale,dy=96*cam.scale;
      if(x+dx<0||y+dy<0||x-dx>width||y-dy>height)return;
      ctx.save();
      pool(ctx,'3,7,34',x,y,dx,dy,profile.entryShade);
      ctx.restore();
    },
    begin({x,y,scale},{width,height},hero,actors,time){
      const epoch=gpuLossEpoch();
      if(last&&last.epoch===epoch&&last.x===x&&last.y===y&&last.scale===scale&&
        last.width===width&&last.height===height&&last.u===hero[0]&&last.v===hero[1]&&
        time>=last.time&&time-last.time<50&&!!time===!!last.time)return;
      last={epoch,x,y,scale,width,height,u:hero[0],v:hero[1],time};
      view={x:-x/scale,y:-y/scale,w:width/scale,h:height/scale};
      const lights=routeLights(profile,view);
      // Distant reflections open the veil but cannot cast a contact shadow.
      local=lights.filter(f=>!['river','ice','sky','lava'].includes(f.kind));
      const cols=Math.ceil(width/8),rows=Math.ceil(height/8);
      for(const tile of [dusk,spill]){
        if(tile.width!==cols)tile.width=cols;
        if(tile.height!==rows)tile.height=rows;
      }
      const m={a:scale,d:scale,e:x,f:y};
      paintLightMaps(shade,color,m,width,height,lights,{x:hero[0]*w,y:hero[1]*h},heroHeight,
        time,profile.veil,style.gain,style);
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
      // Partial opening keeps the enemy's colours readable in unlit gaps.
      for(const a of actors){
        if(!a.enemy)continue;
        const x=a.p[0]*w,y=a.p[1]*h,size=enemyHeight*(a.enemy.boss?1.75:1);
        if(x+2*size<view.x||x-2*size>view.x+view.w||y+2*size<view.y||y-2.5*size>view.y+view.h)continue;
        openHeroLight(shade,color,{x,y},size*.9,.78);
      }
    },
    shadow(ctx,cam,p,size,hero){
      ctx.save();
      ctx.translate(cam.x,cam.y);ctx.scale(cam.scale,cam.scale);
      const x=p[0]*w,y=p[1]*h,height=size/cam.scale;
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
