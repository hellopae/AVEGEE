// Survey grids in picture space. The walk surface follows the projected
// steps, so a change of elevation doesn't move an actor's painted feet.
// Only the baker needs the mesh. The art already supplies the silhouettes.
import {floor,rail,pillar} from './parts.js';
import {LENS_HOLE,MIRROR_FOOT} from '../mirror-charge.js';

function block(id,h,footprint) {
  return {id,footprint,extrude:h};
}
function box(id,h,l,t,r,b) {
  return block(id,h,[[l,t],[r,t],[r,b],[l,b]]);
}

const krata={
  versions:{jars:3,forge:4,shed:4}, frontAt:'naga-397', frontVersion:5, layers:['jars','forge','shed'],
  image:'img/rooms-wide/th-krata-v2.webp', bounds:[0,0,1000,535], foot:[5,2],
  floors:[
    floor('terrace',[[34,288],[112,234],[166,223],[165,207],[231,169],[770,169],
      [827,205],[851,245],[874,267],[980,397],[980,420],[865,446],[195,446],
      [195,405],[164,391],[59,361],[61,311],[38,302]]),
    floor('steps',[[434,431],[566,431],[581,540],[419,540]]),
  ],
  rails:[
    rail('west',[[34,288],[103,234],[165,223],[165,207],[231,169]],30),
    rail('east',[[770,169],[827,205],[851,245],[874,267]],30),
    rail('jars-rail',[[46,360],[160,389]],34),
    rail('front-left',[[100,443],[431,445]],25),
    rail('front-right',[[569,445],[851,443],[982,419]],25),
    rail('stairs-left',[[418,539],[433,435]],43),
    rail('stairs-right',[[567,435],[582,539]],43),
  ],
  posts:[
    box('furnaces',152,248,154,752,233),
    box('west-post',147,83,243,116,262), pillar('west-end',42,287,14,144),
    pillar('west-finial',157,225,11,40), pillar('east-finial',830,225,11,40),
    // The thin foreground post is just left of the jars at (60,340).
    // Close the notch on both sides down to the diagonal front rail.
    box('west-pocket',1,34,300,83,365),
    block('jars',40,[[57,315],[78,306],[111,305],[139,314],[140,329],[113,339],[62,339]]),
    block('forge',91,[[723,329],[732,315],[855,309],[855,375],[766,380]]),
    block('shed',225,[[847,306],[863,261],[996,260],[997,402],[860,402],[841,383]]),
    box('brazier',47,115,388,196,423),
    ...[237,763].map(x=>pillar('torch-'+x,x,436,16,30,12)),
    ...[397,603].map(x=>pillar('naga-'+x,x,444,23,69)),
    ...[368,632].map(x=>pillar('lamp-'+x,x,487,14,33)),
  ],
};

const sala={
  versions:{desk:4},
  frontAt:'front-0', frontVersion:4, layers:['desk'],
  image:'img/rooms-wide/th-sala.webp', bounds:[0,0,1000,535], foot:[5,2],
  floors:[
    floor('hall',[[33,382],[137,262],[229,202],[771,202],[863,262],[967,382],
      [966,411],[874,456],[126,456],[34,411]]),
    floor('steps',[[427,427],[573,427],[583,540],[417,540]]),
  ],
  rails:[
    rail('left',[[32,411],[126,456],[414,456]],23),
    rail('right',[[586,456],[874,456],[968,411]],23),
    rail('stairs-left',[[417,539],[427,459]],37),
    rail('stairs-right',[[573,459],[583,539]],37),
  ],
  posts:[
    box('archive',126,393,174,607,222),
    block('desk',77,[[650,307],[677,300],[853,300],[881,326],[881,350],[855,350],
      [855,362],[844,362],[844,352],[821,352],[821,364],[787,364],[787,352],
      [743,352],[743,362],[706,362],[706,352],[694,352],[694,361],[678,361],[673,350],[649,350]]),
    ...[0,1].flatMap(i=>{
      const x=v=>i?1000-v:v;
      return [
        block('shelves-'+i,140,[[25,373],[52,339],[71,338],[99,309],[99,294],[120,292],
          [120,271],[143,268],[143,251],[181,251],[204,226],[219,226],[236,199],[23,193]].map(([a,b])=>[x(a),b])),
        pillar('vase-'+i,x(49),354,13,31), pillar('column-'+i,x(155),259,13,165),
        pillar('archive-post-'+i,x(306),207,12,174),
        pillar('front-'+i,x(392),449,19,60), pillar('bowl-'+i,x(68),470,28,32,16),
      ];
    }),
  ],
};

const canteen={
  versions:{landing:3,kitchen:5},
  frontVersion:4, layers:['landing','kitchen','shelf','counter-1','counter-2','counter-3','counter-4','counter-5'],
  image:'img/food-art/interior-th.webp', bounds:[0,0,832,468], foot:[5,2],
  floors:[
    floor('hall',[[30,240],[245,178],[315,175],[741,230],[707,345],[592,407],[438,480]]),
    floor('stairs',[[586,379],[705,331],[807,475],[675,475]]),
  ],
  rails:[
    rail('back',[[30,240],[245,178]],40),
    rail('left',[[30,240],[140,307],[282,390],[439,479]],41),
    rail('right',[[437,479],[592,398]],41),
    rail('stairs-left',[[592,392],[677,475]],41),
    rail('stairs-right',[[705,340],[807,475]],41),
    rail('side',[[706,337],[719,278],[747,266]],42),
  ],
  posts:[
    box('landing',70,707,291,731,339),
    box('kitchen',163,244,120,751,180),
    box('west-column',145,244,154,280,187),
    box('east-column',153,714,205,754,289),
    block('shelf',103,[[625,196],[721,201],[718,266],[698,262],[698,256],[625,245]]),
    block('counter-1',57,[[319,148],[370,154],[370,209],[337,210],[337,199],[319,195]]),
    block('counter-2',51,[[370,157],[436,171],[436,226],[370,211]]),
    block('counter-3',51,[[436,170],[498,186],[498,243],[436,226]]),
    block('counter-4',74,[[498,181],[578,199],[578,267],[548,262],[548,256],[498,243]]),
    block('counter-5',81,[[578,207],[643,213],[643,261],[616,273],[578,264]]),
    box('stove',65,465,149,514,194), box('prep',55,498,173,655,223),
    ...[[117,217],[139,307],[281,390],[438,473],[592,392],[718,329],[666,467],[784,426]]
      .map(([x,y])=>pillar('post-'+x,x,y,12,58)),
  ],
};

const dab={
  versions:{dummy:4},
  image:'img/rooms-wide/th-dab.webp', bounds:[0,0,1000,535], foot:[5,2],
  frontVersion:5, frontAt:'stair-west', layers:['braziers','dummy'],
  floors:[
    floor('dojo',[[53,327],[117,254],[278,254],[321,224],[674,218],[826,234],
      [899,278],[953,347],[942,443],[575,474],[425,474],[71,444],[48,395]]),
    floor('steps',[[431,435],[569,435],[569,540],[431,540]]),
  ],
  rails:[
    rail('west',[[53,327],[117,254]],35),
    rail('back',[[320,222],[685,222]],36),
    rail('left',[[53,439],[190,454],[407,473]],36),
    rail('right',[[593,473],[810,454],[957,439]],36),
  ],
  posts:[
    box('shrine',173,66,135,283,259),box('plinth',64,280,211,325,251),
    box('bench',39,698,218,790,246),box('corner',90,789,209,857,254),
    block('weapon-stand',96,[[848,253],[927,255],[961,317],[953,350],[901,345],[901,310],[847,276]]),
    box('west-fire',90,21,319,78,376),box('east-fire',80,939,330,991,402),
    box('braziers',42,433,259,451,270),box('east-brazier',42,547,259,565,270),
    // Two exposed tips per slab. The middle pair straddles the braziers.
    ...[365,435,465,535,565,635].map(x=>box('tip-'+x,87,x-5,261,x+5,268)),
    // Only the plinths touch the floor. The swords and the training
    // stand are sprites sorted at their foot anchors in room.js.
    ...[400,500,600].map(x=>box('slab-'+x,90,x-35,246,x+35,259)),
    box('training',65,256,380,304,392),
    block('dummy',114,[[794,312],[808,304],[832,304],[846,311],[846,322],[822,327],[795,322]]),
    box('stair-west',110,391,451,434,504),box('stair-east',110,566,451,609,504),
  ],
};

const lokan={
  versions:{'ice-small':4,'ice-large':4,'cross-west':3,'crosses-back':3,'cross-front':3,'crosses-near':3,'fire-back':3,'fire-near':3},
  image:'img/rooms-wide/th-lokan-ice-v2.webp', bounds:[0,0,1000,535], foot:[5,2],
  frontVersion:5, frontAt:'naga-west',
  layers:['cross-west','crosses-back','cross-front','crosses-near','fire-back','ice-small','ice-large','fire-near'],
  floors:[
    floor('court',[[34,333],[131,264],[198,224],[324,218],[678,218],[812,223],
      [881,248],[986,311],[976,356],[879,438],[787,481],[212,481],[126,425]]),
    floor('steps',[[446,447],[554,447],[554,540],[446,540]]),
  ],
  rails:[
    rail('west',[[34,333],[131,264],[198,224]],45),
    rail('east',[[808,221],[893,249],[986,311]],45),
    rail('left',[[36,344],[127,425],[212,481],[441,481]],29),
    rail('right',[[559,481],[787,481],[879,438],[976,356]],29),
  ],
  posts:[
    box('frozen-hall',166,306,119,699,222),
    ...[350,650].map(x=>box('post-'+x,77,x-9,218,x+9,236)),
    ...[38,133,869,962].map(x=>pillar('torch-'+x,x,x===38||x===962?340:x===133?264:439,19,44,16)),
    box('cross-west',53,724,255,740,266),
    box('crosses-back',53,758,249,791,260),
    box('cross-front',42,702,264,720,274),
    box('crosses-near',45,746,261,762,271),box('cross-east',45,797,261,813,271),
    box('fire-back',42,663,270,681,283),box('fire-near',49,673,324,699,339),
    // The two cutouts each end on a common baseline. Keep five separate plinths.
    box('ice-small',32,712,302,729,312),box('ice-2',39,743,302,761,312),
    box('ice-large',59,777,302,807,318),box('ice-4',74,831,301,869,318),
    box('ice-5',99,899,300,945,318),
    pillar('bowl',175,441,21,47,17),
    box('naga-west',123,392,440,448,489),box('naga-east',123,552,440,608,489),
  ],
};

const ngiw={
  sloped:['woodpile','log-west'],
  image:'img/rooms-wide/th-ngiw.webp', bounds:[0,0,1000,535], foot:[5,2],
  frontVersion:4, frontAt:'naga-west',
  layers:['fires','lamp','stump','rack','thorns','log-west','woodpile','log-south'],
  floors:[
    floor('yard',[[36,301],[151,236],[349,230],[360,211],[644,211],[653,230],
      [848,230],[965,295],[945,382],[844,407],[830,455],[594,466],[406,466],
      [202,455],[180,408],[94,380],[84,332],[36,320]]),
    floor('steps',[[437,433],[563,433],[590,540],[410,540]]),
  ],
  rails:[
    rail('west',[[36,301],[151,236]],22),
    rail('back',[[151,230],[349,230],[360,211],[644,211],[653,230],[848,230]],30),
    rail('left',[[93,379],[180,408],[202,455],[410,466]],34),
    rail('right',[[590,466],[830,455],[844,407],[945,382]],34),
  ],
  posts:[
    box('urns',39,154,222,201,243),box('bench',19,201,224,240,236),
    box('training',65,256,358,304,370), // stands where Dam used to (owner 22 Dec)
    box('fires',46,362,245,374,253),box('east-fire',46,632,245,644,253),
    block('lamp',81,[[62,296],[85,295],[90,302],[87,308],[64,308]]),
    block('stump',26,[[842,269],[866,269],[868,282],[860,286],[842,284]]),
    block('rack',80,[[896,268],[906,268],[955,298],[960,317],[939,317],[896,282]]),
    block('thorns',105,[[766,320],[780,306],[803,306],[820,324],[799,329],[766,325]]),
    block('log-west',29,[[716,319],[727,313],[752,327],[750,340],[736,340],[716,329]]),
    block('woodpile',64,[[870,284],[887,278],[945,307],[952,334],[942,340],
      [916,343],[886,338],[882,310],[870,304]]),
    block('log-south',19,[[818,352],[882,349],[890,357],[886,364],[842,370],[818,365]]),
    box('banner-west',106,218,435,239,451),box('banner-east',106,865,380,893,405),
    box('naga-west',85,372,444,442,477),box('naga-east',85,558,444,628,477),
  ],
};

const lan={
  versions:{rack:3,scaffold:3,ascent:3},
  sloped:['rack','scaffold','stone-g'],
  image:'img/rooms-wide/th-lan-v2.webp', bounds:[0,0,1000,535], foot:[5,2],
  frontVersion:4, frontAt:'giant-west',
  layers:['ascent','lights-back','lights-near','scaffold','crates','rack','post','lamp',
    ...'abcdefg'.split('').map(c=>'stone-'+c)],
  floors:[
    floor('yard',[[56,283],[113,249],[198,250],[247,233],[801,239],[906,300],[989,351],
      [989,392],[834,426],[746,444],[710,482],[277,482],[132,425],[129,380],[57,343]]),
    floor('west-ascent',[[110,178],[160,162],[283,242],[216,271]]),
    floor('crane-steps',[[446,185],[496,185],[465,254],[409,254]]),
    floor('entry',[[445,446],[555,446],[555,490],[596,504],[610,540],[390,540],[404,504],[445,490]]),
  ],
  rails:[
    rail('rear-left',[[255,230],[410,237]],33),
    rail('rear-right',[[477,237],[802,239],[906,300],[987,349]],34),
    rail('rise-left',[[110,178],[181,226],[210,258]],35),
    rail('rise-right',[[160,162],[240,218],[278,233]],32),
    rail('front-left',[[57,343],[129,380],[132,425],[277,482],[419,482]],37),
    rail('front-right',[[581,482],[738,482]],37),
  ],
  posts:[
    ...[374,434,467,528,561,620].map((x,i)=>box(i?'back-'+x:'lights-back',17,x-6,247,x+6,253)),
    ...[367,431,465,530,564,627].map((x,i)=>box(i?'near-'+x:'lights-near',16,x-6,272,x+6,279)),
    box('ascent',45,181,241,194,258),
    block('scaffold',96,[[58,300],[110,297],[161,351],[161,362],[134,381],[62,361]]),
    block('crates',49,[[138,396],[171,372],[195,388],[195,402],[172,414],[138,405]]),
    block('rack',60,[[698,315],[870,287],[896,291],[898,310],[895,321],[873,311],[839,311],[699,328]]),
    box('post',63,677,322,696,335),box('lamp',60,734,411,758,428),
    block('stone-a',39,[[726,328],[765,319],[772,339],[740,343],[727,340]]),
    box('stone-b',25,844,314,879,330),box('stone-c',24,742,354,771,368),
    box('stone-d',26,806,347,835,361),
    block('stone-e',45,[[764,376],[805,373],[813,390],[779,400],[764,390]]),
    box('stone-f',33,828,387,864,400),
    block('stone-g',54,[[862,372],[916,363],[932,379],[883,392]]),
    block('cliff-tree',95,[[833,414],[937,397],[973,362],[985,388],[946,407],[839,427]]),
    box('giant-west',129,351,449,452,492),box('giant-east',129,548,449,649,492),
    pillar('west-lamp',209,440,11,40),pillar('east-lamp',963,386,11,51),
  ],
};

const sawan={
  versions:{pavilion:3},
  sloped:['pavilion'],
  image:'img/rooms-wide/th-sawan.webp', bounds:[0,0,1000,535], foot:[5,2],
  frontVersion:4, frontAt:'naga-west', layers:['lamps-outer','lamps-inner','lamp-east','pavilion'],
  floors:[
    floor('court',[[36,401],[105,337],[195,255],[239,248],[248,229],[752,229],
      [791,248],[908,248],[998,308],[998,361],[948,390],[985,438],[985,450],
      [670,480],[330,480],[52,453]]),
    floor('gate',[[450,192],[550,192],[581,260],[419,260]]),
    floor('steps',[[426,438],[574,438],[601,540],[399,540]]),
  ],
  rails:[
    rail('west',[[42,400],[102,340],[195,255]],28),
    rail('back-west',[[238,228],[431,228]],29),
    rail('back-east',[[569,228],[762,228]],29),
    rail('left',[[49,452],[201,466],[421,479]],32),
    rail('right',[[579,479],[799,466],[985,450]],32),
  ],
  posts:[
    box('gate-sill',180,449,126,551,194),
    box('west-column',161,43,294,96,365),box('west-vase',52,95,319,121,348),
    box('planter',106,191,226,240,263),
    box('lamps-outer',60,320,235,340,245),box('east-outer',60,660,235,680,245),
    box('lamps-inner',59,433,240,453,250),box('east-inner',59,548,240,568,250),
    box('lamp-east',64,966,340,994,352),
    block('pavilion',221,[[735,330],[735,318],[758,301],[758,278],[785,265],[878,262],
      [951,291],[969,327],[965,351],[909,351],[884,375],[861,375],[851,365]]),
    ...[99,187,813,951].map(x=>pillar('light-'+x,x,x===99||x===951?449:461,16,49)),
    box('naga-west',133,335,451,430,490),box('naga-east',133,570,451,665,490),
  ],
};

const tarang={
  versions:{'lamp-5':3,'lamp-6':3,'lamp-7':3,'lamp-8':3},
  image:'img/rooms-wide/th-tarang-v2.webp', bounds:[0,0,1000,535], foot:[5,2],
  frontVersion:4, frontAt:'stair-west',
  layers:Array.from({length:8},(_,i)=>'lamp-'+(i+1)),
  floors:[
    floor('prison',[[7,407],[222,275],[306,271],[696,271],[799,289],[800,245],
      [861,245],[998,400],[973,434],[886,458],[594,479],[406,479],[144,461],[7,431]]),
    floor('steps',[[416,451],[584,451],[590,540],[410,540]]),
  ],
  rails:[
    rail('back',[[306,270],[693,270]],155),
    rail('passage',[[861,245],[997,383]],44),
    rail('left',[[2,431],[144,461],[406,479]],28),
    rail('right',[[594,479],[886,458],[975,434]],28),
  ],
  posts:[
    box('wing-west',176,194,199,305,294),box('wing-east',176,695,199,800,294),
    // The desk backs onto the wall. Its painted front and right lantern
    // are the first reachable edges, with no aisle behind the counter.
    block('registry',128,[[0,274],[229,268],[229,343],[151,390],[115,400],[0,400]]),
    box('registry-lamp',74,218,315,251,345),box('east-post',67,920,311,953,350),
    ...[[390,284,295,8],[463,284,295,8],[538,284,295,8],[611,284,295,8],
      [763,335,346,10],[870,334,345,10],[792,386,398,12],[906,382,393,12]]
      .map(([x,t,b,r],i)=>box('lamp-'+(i+1),i<4?40:48,x-r,t,x+r,b)),
    box('stair-west',97,313,461,417,504),box('stair-east',97,583,461,687,504),
    ...[108,212,788,892].map(x=>pillar('rail-'+x,x,x===108||x===892?455:465,11,34)),
  ],
};

const krajok={
  image:'img/rooms-wide/th-krajok.webp?v=20261018-n1b', bounds:[0,0,1000,535], foot:[5,2],
  frontVersion:5, frontAt:'guardian-west', layers:['lamp-nw','lamp-ne','lamp-sw','lamp-se'],
  floors:[
    floor('gallery',[[89,350],[236,226],[340,201],[660,201],[771,218],[912,335],
      [910,410],[810,474],[190,474],[89,409]]),
    floor('east-door',[[797,166],[873,166],[872,226],[825,276],[778,261]]),
    floor('steps',[[441,440],[559,440],[575,540],[425,540]]),
  ],
  rails:[
    rail('west',[[89,350],[236,226]],45),
    rail('east',[[749,204],[792,245]],42),
    rail('door-rail',[[844,279],[850,285],[912,335]],42),
    rail('front-left',[[90,401],[190,476],[438,476]],32),
    rail('front-right',[[562,476],[810,476],[910,401]],32),
  ],
  posts:[
    box('shrine',179,342,142,658,201),
    box('west-column',129,257,188,294,220),box('east-column',129,706,188,743,220),
    box('door-west',102,779,172,800,247),box('door-east',101,864,174,884,232),
    box('sill',121,799,147,865,166),
    box('lamp-nw',30,232,231,244,238),box('lamp-ne',30,758,228,770,235),
    box('lamp-sw',30,113,342,125,350),box('lamp-se',30,876,307,888,315),
    // Project the optical apparatus into the same grid as the terrace.
    block('lens',97,LENS_HOLE.map(([x,y])=>[Math.round(x*1000),Math.round(y*535)])),
    block('mirror',72,Array.from({length:32},(_,i)=>{
      const angle=i*Math.PI/16;
      return [Math.round((MIRROR_FOOT[0]+.0375*Math.cos(angle))*1000),
        Math.round((MIRROR_FOOT[1]+.032*Math.sin(angle))*535)];
    })),
    box('guardian-west',122,375,453,450,501),box('guardian-east',122,550,453,625,501),
  ],
};

const tea={
  sloped:['table'],
  image:'img/tea-th-recovery-v2.webp', bounds:[0,0,1000,535], foot:[5,2],
  frontVersion:5, frontAt:'step-west', layers:['table'], versions:{table:2},
  floors:[
    floor('pavilion',[[35,264],[318,190],[412,165],[532,176],[786,261],[866,256],
      [980,300],[982,364],[852,425],[630,485],[387,474],[165,362],[35,279]]),
    floor('steps',[[391,434],[615,434],[633,540],[374,540]]),
  ],
  rails:[
    rail('back',[[33,264],[316,189],[417,165]],44),
    rail('left',[[34,276],[163,363],[384,471]],48),
    rail('right',[[629,485],[852,425],[980,362]],49),
    rail('stairs-west',[[389,451],[374,539]],38),
    rail('stairs-east',[[615,451],[633,539]],38),
  ],
  posts:[
    box('post-west',177,294,146,332,199),box('planter',50,344,160,381,194),
    box('post-centre',196,408,158,457,206),box('post-bed',157,509,148,552,201),
    box('post-east',142,863,251,916,303),box('vase',53,925,267,977,306),
    block('bed',63,[[571,152],[863,211],[863,269],[788,297],[571,224]]),
    block('table',102,[[184,241],[215,227],[271,217],[299,206],[330,211],[351,224],
      [381,229],[384,245],[364,254],[366,271],[338,280],[300,275],[274,274],
      [254,279],[224,283],[191,274],[193,257],[183,249]]),
    ...[[36,277],[167,362],[285,423],[368,465],[634,485],[722,455],[846,418],[971,360]]
      .map(([x,y])=>box('rail-'+x,56,x-16,y-19,x+16,y+5)),
    box('step-west',61,343,458,373,522),box('step-east',61,634,458,664,522),
  ],
};

// Keep the original survey available separately for the IN1 regressions.
export const rooms={krata,sala,canteen};
export const in2Rooms={dab,lokan,ngiw,lan,sawan,tarang,krajok,tea};
export const allRooms={...rooms,...in2Rooms};
export function roomCuts(key) {
  const {layers,frontVersion,versions={}}=allRooms[key];
  return Object.fromEntries(['front',...layers].map(id=>[
    id,'img/rooms-wide/th-'+key+'-'+id+'-v'+(id==='front'?frontVersion:versions[id]??1)+'.webp',
  ]));
}
