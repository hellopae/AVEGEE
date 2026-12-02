// E1 (owner 3 Dec): border weather is no longer cut in two halves (origin zone left, destination right). Both zones' effects are spread over the
// WHOLE picture and placed where the painting shows their cause: leaves near the maples, snow near the firs and snowy rock, rain over the
// machinery, jade dust and sun shafts over the autumn groves. All rectangles are authored on the 1672x941 route world and stored as fractions.
const R=(x0,y0,x1,y1)=>Object.freeze([x0/1672,y0/941,x1/1672,y1/941]);
const RED=['rgba(210,64,34,.7)','rgba(239,184,48,.7)'],GOLD=['rgba(223,153,58,.65)','rgba(135,176,100,.55)'],JADE=['rgba(74,147,61,.65)','rgba(135,181,72,.65)'];
const freeze=list=>Object.freeze(list.map(o=>Object.freeze(o)));
/** Torch flames baked from the pictures by scripts/bake-border-flow.py: [x, base y, height] as fractions of the route world. */
const TORCHES_23=Object.freeze([[0.1819,0.1690,0.0197],[0.0697,0.1775,0.0228],[0.0858,0.2285,0.0154],[0.1345,0.2630,0.0197],[0.1880,0.2885,0.0186],[0.3556,0.2981,0.0218],[0.5662,0.3034,0.0170],[0.3582,0.3310,0.0239],[0.2109,0.3395,0.0175],[0.4743,0.3565,0.0149],[0.2715,0.3735,0.0202],[0.4105,0.3895,0.0191],[0.4396,0.3959,0.0181],[0.2449,0.4012,0.0175],[0.5171,0.4102,0.0191],[0.5806,0.4107,0.0175],[0.7127,0.4097,0.0149],[0.7559,0.4336,0.0175],[0.3303,0.4426,0.0175],[0.4836,0.4554,0.0186],[0.6599,0.4702,0.0197],[0.4476,0.4814,0.0213],[0.7656,0.5383,0.0197],[0.7217,0.5855,0.0239],[0.8526,0.5845,0.0159],[0.7975,0.6312,0.0170],[0.5134,0.6647,0.0250],[0.5811,0.6663,0.0228],[0.4329,0.7104,0.0234],[0.6535,0.7104,0.0234],[0.4541,0.7646,0.0260],[0.9609,0.7699,0.0271],[0.5963,0.7912,0.0223],[0.8080,0.8061,0.0218],[0.6642,0.8401,0.0181],[0.9451,0.8560,0.0234],[0.7197,0.8820,0.0175],[0.8378,0.9150,0.0228]].map(Object.freeze));
const TORCHES_34=Object.freeze([[0.0682,0.1631,0.0149],[0.2750,0.3826,0.0128],[0.7142,0.5914,0.0143],[0.8071,0.5898,0.0122],[0.6766,0.6057,0.0165],[0.4517,0.6844,0.0165],[0.8875,0.7705,0.0154],[0.8500,0.7875,0.0128],[0.9430,0.7954,0.0154],[0.8449,0.8162,0.0186],[0.6694,0.8438,0.0149],[0.8805,0.8719,0.0138],[0.9233,0.8783,0.0170],[0.7602,0.9118,0.0213]].map(Object.freeze));
const GROVES_12=Object.freeze([R(0,60,360,780),R(440,380,640,500),R(820,220,960,300),R(900,780,1080,880),R(1090,670,1230,780),R(560,860,720,941)]);
const GREEN_12=Object.freeze([R(520,0,1000,260),R(1380,0,1672,600),R(1180,600,1560,941)]);
const GROVES_23=Object.freeze([R(0,0,640,300),R(0,300,280,560),R(0,700,230,941),R(300,250,480,420),R(560,220,720,340)]);
const SNOW_23=Object.freeze([R(640,0,1672,420),R(680,420,1672,941),R(330,560,760,941)]);
const SNOW_34=Object.freeze([R(0,0,900,560),R(0,500,560,941)]);
const RAIN_34=Object.freeze([R(660,0,1672,941)]);
/** Per route: leaf groves (drawFrontierAmbient), snow / rain patches and torches; `weather` = the regions handed to drawMapWeather (mix:true = whole map, rects = where the zone's own effect lives). */
export const FRONTIER_MIX=Object.freeze({
 'th:asia':Object.freeze({
  leafRegions:freeze([...GROVES_12.map(area=>({area,colors:RED})),...GREEN_12.map(area=>({area,slender:true,colors:JADE}))]),
  snowAreas:null,rainAreas:null,mist:null,snowFog:false,torches:null,
  weather:freeze([{zone:'th',mix:true,rects:null},{zone:'asia',mix:true,rects:GREEN_12}]),
 }),
 'asia:west':Object.freeze({
  leafRegions:freeze(GROVES_23.map((area,i)=>({area,colors:i%2?GOLD:RED}))),
  snowAreas:SNOW_23,rainAreas:null,mist:null,snowFog:true,torches:TORCHES_23,
  weather:freeze([{zone:'asia',mix:true,rects:GROVES_23},{zone:'west',mix:true,rects:null}]),
 }),
 'west:cyberhell':Object.freeze({
  leafRegions:null,
  snowAreas:SNOW_34,rainAreas:RAIN_34,mist:null,snowFog:true,torches:TORCHES_34,
  weather:freeze([{zone:'west',mix:true,rects:null},{zone:'cyberhell',mix:true,rects:null}]),
 }),
});
