// E1 (owner 3 Dec): border weather is no longer cut in two halves (origin zone left, destination right). Both zones' effects are spread over the
// WHOLE picture and placed where the painting shows their cause: leaves near the maples, snow near the firs and snowy rock, rain over the
// machinery, jade dust and sun shafts over the autumn groves. All rectangles are authored on the 1672x941 route world and stored as fractions.
const R=(x0,y0,x1,y1)=>Object.freeze([x0/1672,y0/941,x1/1672,y1/941]);
const RED=['rgba(210,64,34,.7)','rgba(239,184,48,.7)'],GOLD=['rgba(223,153,58,.65)','rgba(135,176,100,.55)'],JADE=['rgba(74,147,61,.65)','rgba(135,181,72,.65)'];
const freeze=list=>Object.freeze(list.map(o=>Object.freeze(o)));
/** Torch flames baked from the pictures by scripts/bake-border-flow.py: [x, base y, height] as fractions of the route world. */
const TORCHES_23=Object.freeze([[0.1819,0.1690,0.0197],[0.0697,0.1775,0.0228],[0.0858,0.2285,0.0154],[0.1345,0.2630,0.0197],[0.1880,0.2885,0.0186],[0.3556,0.2981,0.0218],[0.5662,0.3034,0.0170],[0.3582,0.3310,0.0239],[0.2109,0.3395,0.0175],[0.4743,0.3565,0.0149],[0.2715,0.3735,0.0202],[0.4105,0.3895,0.0191],[0.4396,0.3959,0.0181],[0.2449,0.4012,0.0175],[0.5171,0.4102,0.0191],[0.5806,0.4107,0.0175],[0.7127,0.4097,0.0149],[0.7559,0.4336,0.0175],[0.3303,0.4426,0.0175],[0.4836,0.4554,0.0186],[0.6599,0.4702,0.0197],[0.4476,0.4814,0.0213],[0.7656,0.5383,0.0197],[0.7217,0.5855,0.0239],[0.8526,0.5845,0.0159],[0.7975,0.6312,0.0170],[0.5134,0.6647,0.0250],[0.5811,0.6663,0.0228],[0.4329,0.7104,0.0234],[0.6535,0.7104,0.0234],[0.4541,0.7646,0.0260],[0.9609,0.7699,0.0271],[0.5963,0.7912,0.0223],[0.8080,0.8061,0.0218],[0.6642,0.8401,0.0181],[0.9451,0.8560,0.0234],[0.7197,0.8820,0.0175],[0.8378,0.9150,0.0228]].map(Object.freeze));
const TORCHES_34=Object.freeze([[0.0664,0.1632,0.0165],[0.0700,0.1993,0.0165],[0.1202,0.1605,0.0165],[0.1423,0.1536,0.0165],[0.1758,0.1632,0.0165],[0.1400,0.2386,0.0165],[0.2168,0.2206,0.0165],[0.2458,0.2376,0.0165],[0.2590,0.2631,0.0165],[0.2978,0.2854,0.0165],[0.3137,0.3305,0.0165],[0.4883,0.3242,0.0165],[0.5042,0.1515,0.0165],[0.5763,0.1483,0.0165],[0.5798,0.1828,0.0165],[0.5087,0.1908,0.0165],[0.5613,0.2041,0.0165],[0.5966,0.2030,0.0165],[0.5783,0.2280,0.0165],[0.6205,0.2312,0.0165],[0.5993,0.2482,0.0165],[0.6313,0.2620,0.0165],[0.5915,0.2960,0.0165],[0.6181,0.2997,0.0165],[0.6166,0.3194,0.0165],[0.5224,0.3135,0.0165],[0.5861,0.3157,0.0165],[0.2754,0.3821,0.0165],[0.3322,0.4283,0.0165],[0.4629,0.3635,0.0165],[0.6444,0.3449,0.0165],[0.6743,0.3635,0.0165],[0.5816,0.3699,0.0165],[0.5215,0.3837,0.0165],[0.5042,0.4102,0.0165],[0.6722,0.4538,0.0165],[0.6770,0.6052,0.0165],[0.7138,0.5909,0.0165],[0.6071,0.6685,0.0165],[0.7647,0.5351,0.0165],[0.8415,0.5548,0.0165],[0.8068,0.5898,0.0165],[0.7787,0.6185,0.0165],[0.7542,0.6520,0.0165],[0.5299,0.6807,0.0165],[0.5772,0.6903,0.0165],[0.6181,0.7190,0.0165],[0.5293,0.7795,0.0165],[0.5598,0.7753,0.0165],[0.5132,0.7965,0.0165],[0.6304,0.8189,0.0165],[0.6699,0.8433,0.0165],[0.6965,0.8800,0.0165],[0.8873,0.7657,0.0165],[0.9429,0.7987,0.0165],[0.8445,0.8135,0.0165],[0.8502,0.7880,0.0165],[0.8804,0.8730,0.0165],[0.9228,0.8784,0.0165],[0.9525,0.8651,0.0165],[0.9713,0.8481,0.0165],[0.7599,0.9065,0.0165],[0.7566,0.9384,0.0165],[0.8191,0.9129,0.0165],[0.4522,0.6924,0.0165],[0.4243,0.7631,0.0165],[0.3989,0.7391,0.0165]].map(Object.freeze));
/** E1b: lit lanterns / windows of the warm pavilion of border 3-4 [x, y] as fractions of the route world, read from the picture (zone3-4-v3/overview.webp, 3344 x 1882). */
const WINDOWS_PAVILION=Object.freeze([[0.1274,0.2837],[0.0948,0.2922],[0.1047,0.2880],[0.1570,0.3002],[0.1968,0.2784]].map(Object.freeze));
/** E1b: lit windows, door lamps and the hanging lantern of the merchant house. */
const WINDOWS_MERCHANT=Object.freeze([[0.7883,0.2875],[0.7715,0.3013],[0.7811,0.3225],[0.7913,0.3215],[0.8026,0.3082],[0.7757,0.3262]].map(Object.freeze));
/** E1b: the braziers burning on the three storeys of the colosseum. */
const WINDOWS_COLOSSEUM=Object.freeze([[0.4599,0.5361],[0.4459,0.5425],[0.4342,0.5494],[0.4913,0.5313],[0.5194,0.5303],[0.5359,0.5313],[0.5670,0.5361],[0.5921,0.5510],[0.4830,0.5786],[0.5449,0.5786],[0.5637,0.5855],[0.4641,0.5871],[0.4282,0.5956],[0.5876,0.5935],[0.4761,0.6583],[0.4596,0.6610],[0.5514,0.6583],[0.5024,0.6573],[0.4375,0.6610],[0.5673,0.6610]].map(Object.freeze));
const WINDOWS_34=Object.freeze([...WINDOWS_PAVILION,...WINDOWS_MERCHANT,...WINDOWS_COLOSSEUM]);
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
  snowAreas:null,rainAreas:null,mist:null,snowFog:false,torches:null,windows:null,
  weather:freeze([{zone:'th',mix:true,rects:null},{zone:'asia',mix:true,rects:GREEN_12}]),
 }),
 'asia:west':Object.freeze({
  leafRegions:freeze(GROVES_23.map((area,i)=>({area,colors:i%2?GOLD:RED}))),
  snowAreas:SNOW_23,rainAreas:null,mist:null,snowFog:true,torches:TORCHES_23,windows:null,
  weather:freeze([{zone:'asia',mix:true,rects:GROVES_23},{zone:'west',mix:true,rects:null}]),
 }),
 'west:cyberhell':Object.freeze({
  leafRegions:null,
  snowAreas:SNOW_34,rainAreas:RAIN_34,mist:null,snowFog:true,torches:TORCHES_34,windows:WINDOWS_34,
  weather:freeze([{zone:'west',mix:true,rects:null},{zone:'cyberhell',mix:true,rects:null}]),
 }),
});
