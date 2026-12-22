import {asiaLight} from './town-light-asia.js';
import {gpuLossEpoch} from '../gpu-budget.js';
import {castShadow,openHeroLight,paintLightMaps} from './town-light.js';
import {drawContactShadow} from '../scene-style.js';

// Flame / lantern centre, radius, ground y. Lava beyond the rails gives
// colour but doesn't compete with local fixtures for a floor shadow.
const fixtures={
  krata:{dusk:.27,gain:.11,
    lamp:[[11,211,57,270],[50,204,58,261],[115,182,65,243],[138,83,55],[215,86,48],
      ...[281,434,567,720].map(x=>[x,118,62,231]),[856,256,56,316],[947,292,73,393],
      [368,460,79,478],[632,460,79,478]],
    fire:[[364,190,111,236],[500,174,137,236],[634,190,111,236],[782,341,106,379],
      [161,374,79,402],[236,410,92,438],[764,410,92,438]],
    lava:[[86,55,118],[484,8,158],[886,114,156],[55,498,113],[274,531,110],[848,514,154]]},
  sala:{dusk:.27,gain:.1,
    lamp:[[103,227,74,277],[115,184,57],[190,162,57,234],[215,159,48],
      [352,171,68,210],[425,164,81,222],[575,164,81,222],[648,171,68,210],
      ...[356,438,449,551,562,644].map(x=>[x,107,52]),
      [785,159,54],[810,162,58,234],[885,184,57],[898,227,74,277],[841,281,86,356],
      [296,442,40],[704,442,40]],
    fire:[[69,448,127,462],[931,448,127,462]],
    lava:[[115,45,145],[911,46,151],[33,533,102],[968,533,102]]},
  canteen:{dusk:.2,gain:.1,
    lamp:[[236,90,76,180],[331,84,76,196],[434,108,90,224],[551,128,91,255],
      [730,181,87,283],[823,166,72],[334,156,47,194],[564,214,62,262],
      [591,437,104,394],[809,397,72,425]],
    fire:[[490,181,86,235]],lava:[[21,55,101],[132,453,137],[367,472,96],[818,446,100]]},
  dab:{dusk:.23,gain:.068,
    lamp:[[72,166,61,234],[158,139,61,231],[251,139,61,231],[301,162,49,232],
      [395,198,59,223],[597,198,59,223],[834,190,70,245]],
    fire:[[48,286,97,356],[114,211,70,246],[291,204,61,240],[442,237,68,267],
      [556,237,68,267],[985,286,88,362],[364,455,85,483],[632,455,85,483]],
    lava:[[518,115,118],[939,42,91],[128,530,94],[835,526,124]]},
  lokan:{dusk:.18,gain:.085,
    ice:[[375,151,107,225],[500,137,120,221],[625,151,107,225],
      [721,292,36,312],[749,287,40,312],[787,279,52,318],[841,269,60,318],[909,259,74,318]],
    lamp:[[281,97,61,187],[719,97,61,187],[402,473,54],[597,473,54]],
    fire:[[33,309,82,343],[131,215,75,260],[195,125,76,186],[804,125,76,186],[870,215,75,255],
      [672,256,45,283],[685,303,57,338],[175,414,94,445],[869,414,94,445],[340,471,90],[660,471,90]],
    lava:[[59,96,129],[943,97,122],[112,518,101],[918,525,117]]},
  ngiw:{dusk:.235,gain:.068,
    lamp:[[51,183,56,249],[124,158,55,231],[158,206,61,241],[297,148,54,215],
      [709,147,60,211],[859,205,56,232],[886,157,54,230],[951,183,63,251],
      [75,269,85,307],[190,433,65],[903,449,64]],
    fire:[[9,256,72,301],[371,224,73,251],[635,224,73,251],[994,256,72,301],
      [430,440,90,466],[569,440,90,466]],
    lava:[[212,119,123],[756,112,138],[160,528,107],[731,531,97]]},
  lan:{dusk:.215,gain:.068,
    lamp:[[46,148,56],[105,141,56],[159,122,47],[101,213,62,267],[186,221,55,265],
      [522,154,72,231],[677,170,65,223],[858,158,51],[912,172,58],[851,235,59,266],
      [57,326,68,357],[209,408,64,445],[336,432,87,462],[661,432,87,462],
      [686,290,69,331],[746,385,78,425],[965,334,64,388]],
    fire:[[396,204,63,236],[511,204,63,236],[778,221,55,241],[208,181,58,221]],
    lava:[[356,37,102],[776,90,111],[125,498,123],[924,523,111]]},
  sawan:{dusk:.115,gain:.047,
    gate:[[500,157,104,221],[853,273,82,330]],
    lamp:[[37,304,79,355],[104,267,74,332],[196,179,59,233],[256,200,58,235],
      [330,218,68,245],[443,226,52,250],[558,226,52,250],[670,218,68,245],
      [744,201,57,235],[781,267,47,292],[751,305,60,330],[875,343,63,375],
      [918,304,61,348],[981,327,54,352],[98,433,68,455],[186,451,71,468],
      [417,446,89,476],[582,446,89,476],[813,451,71,468],[951,433,68,455]]},
  tarang:{dusk:.18,gain:.074,
    lamp:[[46,330,68,395],[94,330,75,396],[148,301,67,371],[227,285,78,342],
      [229,211,53],[271,165,54],[399,195,50],[600,195,50],[728,165,54],[771,211,55],
      [805,234,69,266],[930,307,74,349],[389,448,101,480],[611,448,101,480],
      ...[390,463,538,611].map(x=>[x,269,53,294]),
      [763,323,62,346],[870,322,62,345],[792,374,61,398],[906,367,62,393]],
    lava:[[153,101,133],[865,85,144],[203,522,102],[755,526,106]]},
  krajok:{dusk:.155,gain:.056,
    gate:[[500,133,99,202],[842,117,81,193]],
    lamp:[[245,84,56],[361,20,62],[408,110,54],[592,110,54],[638,20,62],[755,84,56],
      [238,223,59,238],[764,220,59,235],[119,335,69,350],[882,299,69,315]],
    fire:[[277,168,72,219],[359,152,52,200],[641,152,52,200],[723,168,72,219],
      [375,456,93,490],[625,456,93,490]],
    lava:[[64,128,108],[938,92,111],[209,532,119],[808,531,120]]},
  tea:{dusk:.165,gain:.077,
    lamp:[[284,102,86,201],[402,90,90,206],[523,121,92,201],[605,176,68,227],
      [658,123,83,242],[892,187,103,300],[187,447,81,481],[356,490,94,514],[652,490,94,514]],
    lava:[[170,137,103],[81,477,142],[915,494,118]]},
};

const mirrored=points=>points.flatMap(([x,...rest])=>[[x,...rest],[1000-x,...rest]]);
const asiaFixtures={
  lokan:{dusk:.29,gain:.235,
    lamp:[[52,27,56],[96,109,79],[159,94,79],[218,81,48],[281,76,63],[169,226,74,259],
      [140,201,47],[278,199,66,225],[286,172,48],[325,177,67,208],[436,206,68,233],
      [546,206,68,233],[657,176,76,211],[692,174,44],[706,77,56],[759,83,71],
      [796,103,66],[855,114,74],[726,252,69,273],[987,323,62],[949,386,78],
      [179,443,60],[317,432,87,491],[627,428,87,491]],
    sky:[[72,49,133],[387,51,139],[593,50,142],[931,161,116],[109,506,135],[873,497,135]],
    ice:[[33,230,90],[385,152,103,203],[492,152,106,203],[598,152,104,203],
      [705,276,47,296],[779,266,88,311],[814,303,63,333],[856,331,51,353],
      [884,352,41,365],[906,365,32,375]]},
  ngiw:{dusk:.32,gain:.245,
    lamp:[[5,177,56],[72,134,81],[209,98,64],[256,122,71],[347,144,48],[385,118,42],
      [421,135,51],[441,159,57],[409,158,32],[575,156,58],[635,135,52],[658,118,49],
      [644,164,39],[694,151,54],[797,133,68],[844,168,56],[864,172,52],[939,181,72],
      [969,193,54],[996,202,57],[60,272,61],[56,348,65,383],[232,226,80,286],
      [765,226,79,269],[401,217,59,248],[600,217,59,248],
      [389,457,76,486],[611,457,76,486],[442,433,53],[558,433,53]],
    sky:[[296,76,134],[528,170,123],[752,67,105],[915,50,132],[286,499,118],[728,507,112]],
    ice:[[315,182,91],[514,205,70],[708,193,102],[918,43,103]]},
  tarang:{dusk:.31,gain:.24,
    lamp:[...mirrored([[229,53,53],[302,47,52],[323,84,50],[323,165,58,231],[232,172,74,244],
      [467,85,54],[467,165,59,229],[77,237,62],[10,268,58]]),
      [109,224,70],[207,251,73,286],[224,239,43],[107,284,45],[899,240,71],
      [952,298,65],[796,316,59,335],[852,307,54,343],[919,349,56,368],
      [393,460,87,477],[611,460,87,477],...[407,465,541,597].map(x=>[x,6,46])],
    fire:[[830,178,46],[903,198,38]],
    ice:[...[34,116,201].flatMap(y=>[348,445,559,656].map(x=>[x,y,67])),
      ...[403,502,601].map(x=>[x,236,81,267])],
    sky:[[134,74,170],[858,79,177],[83,466,120],[881,484,130]]},
  krata:{dusk:.34,gain:.24,
    lamp:[...mirrored([[236,33,76],[364,29,58],[306,116,53,165],[433,117,44,158],
      [250,164,54],[190,166,72,201],[273,196,41,211],[429,446,75,465],[361,493,53]]),
      [63,92,73],[118,158,42],[500,31,58],[990,53,62],[981,248,73],
      [677,300,57,316],[702,357,62,374],[990,357,61,373]],
    fire:[[369,153,110,189],[500,153,110,189],[631,153,110,189],[787,322,90,351]],
    sky:[[184,95,136],[853,83,157],[132,520,131],[846,503,147]],
    ice:[[167,119,77],[821,87,82],[949,118,97]]},
  sala:{dusk:.32,gain:.25,
    lamp:mirrored([[26,56,64],[189,60,45],[252,38,47],[319,22,64],[338,100,68,148],
      [426,113,52,175],[364,155,42,172],[216,174,79,209],[47,263,89,331],
      [21,403,71],[387,477,86,511],[275,493,45],[298,493,43]]),
    sky:mirrored([[102,96,154],[181,512,119]]),ice:mirrored([[64,120,85],[97,494,59]])},
};

// Indoors the lanterns hang close together and their pools add up. The amber
// of the town turned the red pillars and rails brown under a yellow haze, so
// the rooms spill a redder light at about half the strength.
const asiaRoomLight={...asiaLight,colors:{...asiaLight.colors,lamp:'255,92,16',fire:'255,84,12'},
  strength:{...asiaLight.strength,lamp:.5,fire:.62}};

export function roomLighting({zone,key,width,height}) {
  const asia=zone==='asia';
  const {dusk,gain,lamp=[],fire=[],lava=[],ice=[],gate=[],sky=[],red=[]}=(asia?asiaFixtures:fixtures)[key];
  const lights=Object.entries({lamp,fire,lava,ice,gate,sky,red}).flatMap(([kind,points])=>
    // Lanterns spill the same orange as the fires: a yellow veil turns the violet stone green and flattens the dark woodwork.
    points.map(([x,y,r,base=y])=>({kind:!asia&&kind==='lamp'?'fire':kind,x,y,r,base,phase:(x*.179+y*.367)%(2*Math.PI)})));
  const local=lights.filter(f=>f.kind!=='lava'&&f.kind!=='sky');
  const veil=(asia?'rgba(3,7,34,':'rgba(5,2,30,')+dusk+')';
  const surface=()=>{
    const tile=document.createElement('canvas');
    tile.width=Math.ceil(width/6);tile.height=Math.ceil(height/6);
    return tile.getContext('2d');
  };
  // Keep UI on the ground below the actors. Punch a feathered, fully
  // clear centre in both small maps over the ring and exit chevrons.
  function clearMarker(c,x,y,rx,ry){
    c.save();
    c.globalCompositeOperation='destination-out';c.globalAlpha=1;
    c.translate(x,y);c.scale(rx+8,ry+8);
    const fade=c.createRadialGradient(0,0,1,0,0,2);
    fade.addColorStop(0,'white');fade.addColorStop(1,'rgba(255,255,255,0)');
    c.fillStyle=fade;c.fillRect(-2,-2,4,4);
    c.restore();
  }
  // Flicker is slower than movement. Restore the two tiny fixture maps
  // before opening the moving pool, so walking costs just two stamps.
  function restore(target,source){
    target.resetTransform();target.globalAlpha=1;
    target.globalCompositeOperation='copy';
    target.drawImage(source.canvas,0,0);
    target.globalCompositeOperation='destination-out';
    target.setTransform(target.canvas.width/width,0,0,target.canvas.height/height,0,0);
  }
  let shade,spill,staticShade,staticSpill,epoch,lastX,lastY,lastTime,lastExit;
  return {
    shadow(ctx,box,u,v,h){
      ctx.save();
      ctx.translate(box.ox,box.oy);ctx.scale(box.w/width,box.h/height);
      castShadow(ctx,local,u*width,v*height,h*height,(c,x,y,size)=>
        drawContactShadow(c,x+size*.21,y,size));
      ctx.restore();
    },
    finish(ctx,box,hero,h,time,exit){
      const now=Math.floor(time/60)*60;
      if(epoch!==gpuLossEpoch()){
        epoch=gpuLossEpoch();lastTime=null;
        shade=surface();spill=surface();staticShade=surface();staticSpill=surface();
      }
      const refresh=lastTime!==now||lastExit!==exit;
      if(refresh){
        paintLightMaps(staticShade,staticSpill,{a:1,d:1,e:0,f:0},width,height,lights,null,0,now,veil,gain,asia?asiaRoomLight:undefined);
        for(const c of [staticShade,staticSpill]){
          if(exit)clearMarker(c,exit.x*width,exit.y*height,(exit.reach??.1)*width,(exit.reach??.1)*height);
        }
        lastExit=exit;lastTime=now;
      }
      if(refresh||lastX!==hero.x||lastY!==hero.y){
        restore(shade,staticShade);restore(spill,staticSpill);
        openHeroLight(shade,spill,{x:hero.x*width,y:hero.y*height},h*height);
        lastX=hero.x;lastY=hero.y;
      }
      ctx.save();
      ctx.imageSmoothingEnabled=true;
      ctx.globalCompositeOperation='source-over';
      ctx.drawImage(shade.canvas,box.ox,box.oy,box.w,box.h);
      ctx.globalCompositeOperation='screen';
      ctx.drawImage(spill.canvas,box.ox,box.oy,box.w,box.h);
      ctx.restore();
    },
  };
}
