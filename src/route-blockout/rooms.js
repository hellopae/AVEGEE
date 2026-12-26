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

// Zone 2 shares the survey units, foot clearance and layer IDs with TH.
// The maple crowns are part of the paintings. Split their alpha from the
// masonry so a fading branch cannot fade the railing underneath it.
export const asiaRooms={
  dab:{
    image:'img/rooms-wide/asia-dab.webp', bounds:[0,0,1000,535], foot:[5,2],
    frontVersion:1,layers:['stand','rack','lantern','incense','dummy','brazier','lamps','maple'],
    sloped:['stand','rack','incense'],
    fades:{stand:'tall',rack:'tall',lantern:'tall',incense:'tall',dummy:'tall',brazier:'tall',lamps:'tall',maple:'tree'},
    floors:[
      floor('court',[[41,356],[65,291],[137,286],[253,283],[302,232],[684,232],[707,244],
        [879,244],[972,314],[975,370],[698,456],[301,456],[128,401]]),
      floor('stairs',[[422,438],[578,438],[607,540],[393,540]]),
    ],
    rails:[
      rail('west',[[65,292],[155,288],[255,281],[302,233],[695,233]],41),
      rail('east',[[706,245],[876,245],[951,310]],43),
      rail('left',[[42,354],[129,396],[224,430],[304,452],[394,458]],28),
      rail('right',[[605,458],[697,452],[772,430],[939,389],[988,367]],28),
      rail('left-step',[[423,459],[395,540]],27),rail('right-step',[[577,459],[605,540]],27),
    ],
    posts:[
      ...[390,500,610].map(x=>box('swords-'+x,62,x-36,231,x+36,259)),
      box('training',65,256,380,304,392),
      box('west-post',63,238,259,261,284),box('east-post',65,687,227,728,257),
      box('lantern',51,154,275,191,292),
      block('incense',112,[[38,297],[77,289],[109,304],[109,315],[77,333],[37,323]]),
      block('stand',79,[[815,239],[828,230],[866,239],[866,251],[854,262],[815,251]]),
      block('rack',135,[[871,254],[889,246],[954,271],[948,305],[920,298],[873,274]]),
      box('column',165,937,279,991,322),
      block('dummy',84,[[792,337],[803,329],[822,329],[832,337],[823,344],[801,344]]),
      box('brazier',69,962,342,1000,385),box('case',26,906,367,938,389),box('handles',56,934,370,954,386),
      box('west-light',70,10,332,55,365),
      box('lamps',119,368,450,407,513),box('right-lamp',119,593,450,632,513),
      box('step-l',51,408,439,426,472),box('step-r',51,575,439,593,472),
      ...[126,225,305,697,772,873,938].map((x,i)=>pillar('post-'+x,x,[391,422,451,451,422,403,385][i],12,47)),
      pillar('maple',106,479,44,120),
    ],
  },
  lan:{
    image:'img/rooms-wide/asia-lan.webp', bounds:[0,0,1000,535], foot:[5,2],
    frontVersion:1,layers:['tools','shed','quarry','gate','tassel','circle','crossbar','stone','south','hoist','chain','posts','finials','lamps','maple','eaves',
      ...Array.from({length:12},(_,i)=>'rock-'+i)],
    sloped:['tools','shed','quarry','south'],
    fades:{tools:'tall',shed:'tall',quarry:'tall',gate:'tall',stone:'tall',hoist:'tall',chain:'tall',
      posts:'tall',finials:'tall',lamps:'tall',maple:'tree',eaves:'tall'},
    floors:[
      floor('yard',[[25,280],[96,248],[139,240],[221,214],[281,210],[623,210],[693,238],[816,247],
        [951,298],[997,330],[998,394],[837,445],[705,443],[620,414],[363,414],[267,424],[181,424],[42,385]]),
      floor('stairs',[[437,395],[549,395],[577,540],[409,540]]),
    ],
    rails:[
      rail('back',[[136,241],[216,214],[620,210],[688,238]],27),
      rail('east-wall',[[810,246],[956,301],[997,346]],85),
      rail('left',[[44,379],[176,418],[270,418],[366,408],[427,408]],33),
      rail('right',[[554,408],[619,408],[704,438],[831,440],[995,391]],31),
      rail('stair-l',[[437,425],[411,540]],60),rail('stair-r',[[548,425],[575,540]],60),
    ],
    posts:[
      block('tools',57,[[24,287],[34,283],[78,298],[107,334],[110,359],[67,383],[12,358]]),
      block('shed',63,[[76,247],[131,228],[220,215],[275,222],[275,251],[222,246],[184,278],[133,281],[72,265]]),
      ...[[300,224],[345,220],[485,217],[593,216]].map(([x,y])=>box('bench-'+x,42,x-15,203,x+15,y)),
      block('quarry',88,[[633,223],[717,219],[814,235],[822,251],[748,258],[704,246],[690,240],[637,240]]),
      box('east-gate',39,734,265,743,276),box('column',83,846,230,860,268),box('wall',53,864,247,952,300),
      box('gate',94,707,302,726,315),box('tassel',42,689,317,702,326),
      block('crossbar',38,[[710,273],[711,280],[673,302],[666,295]]),
      block('circle',44,[[680,300],[667,334],[677,362],[667,363],[653,336],[664,295]]),
      block('south',34,[[668,352],[684,369],[710,394],[742,408],[774,410],[825,409],
        [827,418],[770,418],[737,412],[704,400],[674,379],[665,362]]),
      block('stone',50,[[785,333],[790,322],[835,322],[847,330],[836,345],[802,348],[788,342]]),
      ...[[743,303,8],[766,290,10],[799,285,12],[834,285,11],[866,294,10],[893,309,10],
        [717,345,15],[737,385,22],[787,397,15],[838,397,16],[877,389,11],[823,258,7]]
        .map(([x,y,r],i)=>box('rock-'+i,Math.round(r*1.7),x-r,y-Math.ceil(r*.76),x+r,y)),
      box('hoist',105,888,373,910,391),box('chain',62,909,379,955,413),
      box('lamps',84,380,414,407,492),box('light-east',84,579,414,605,492),
      box('finials',74,167,408,186,428),box('posts',113,408,406,438,497),box('east-post',113,548,406,578,497),
      ...[57,102,140,178,191,278,331,364,621,652,706,718,817,835,912,962,975].map((x,i)=>
        box('post-'+x,54,x-7,[357,371,390,408,412,412,401,399,399,411,428,430,429,424,406,388,381][i],x+7,
          [385,390,409,428,426,427,418,417,417,427,448,450,452,451,424,412,401][i])),
      pillar('maple',84,450,38,98),box('eaves',162,951,273,984,307),
    ],
  },
  krajok:{
    image:'img/rooms-wide/asia-krajok.webp?v=20261018-n1b', bounds:[0,0,1000,535], foot:[5,2],
    frontVersion:1,layers:['west','east','torch','lights','lions','maple','left','middle','right'],
    fades:{west:'tall',east:'tall',torch:'tall',lights:'tall',lions:'tall',maple:'tree'},
    floors:[
      floor('gallery',[[45,432],[77,386],[158,307],[126,263],[171,249],[177,263],[306,263],[348,210],
        [651,210],[693,263],[828,263],[884,285],[926,284],[985,285],[921,343],[968,391],
        [942,392],[940,443],[822,449],[813,484],[188,484],[183,445]]),
      floor('west-door',[[62,212],[120,215],[183,259],[155,301],[90,229],[61,229]]),
      floor('east-door',[[919,271],[981,267],[979,246],[1005,245],[1005,303],[953,304],[918,340]]),
      floor('steps',[[446,444],[555,444],[586,540],[414,540]]),
    ],
    rails:[
      rail('west-wall',[[66,223],[96,229],[157,311],[71,409]],34),
      rail('west-back',[[117,214],[181,263],[305,263],[349,211]],25),
      rail('east-back',[[651,211],[692,263],[833,263],[887,286],[924,285]],22),
      rail('east-wall',[[1001,305],[956,306],[924,344],[966,390],[941,392],[943,444]],38),
      rail('left',[[66,441],[181,442],[183,470],[337,481]],32),
      rail('right',[[663,481],[816,470],[818,442],[958,441]],32),
      rail('stair-l',[[449,456],[424,540]],32),rail('stair-r',[[551,456],[576,540]],32),
    ],
    posts:[
      box('shrine',190,348,162,652,209),
      ...['left','middle','right'].map((id,i)=>{
        const x=385+i*115;
        return block(id,48,[[x-47,248],[x-42,235],[x+42,235],[x+47,248],[x+40,259],[x-40,259]]);
      }),
      box('door-l',134,42,189,63,236),box('door-r',134,943,251,961,270),
      box('east',117,984,245,1003,282),box('west',57,166,246,180,264),
      box('lantern',48,917,272,931,284),box('torch',78,49,393,86,444),
      box('left-corner',51,176,432,193,455),box('right-corner',51,807,432,824,455),
      box('lions',92,335,465,392,505),box('east-lion',92,608,465,665,505),
      box('lights',88,394,447,439,485),box('right-light',88,561,447,606,485),
      box('l-cap',38,437,443,450,460),box('r-cap',38,550,443,563,460),
      pillar('maple',212,493,25,59),
      block('lens',97,LENS_HOLE.map(([x,y])=>[Math.round(x*1000),Math.round(y*535)])),
      block('mirror',72,Array.from({length:32},(_,i)=>{
        const angle=i*Math.PI/16;
        return [Math.round((MIRROR_FOOT[0]+.0375*Math.cos(angle))*1000),
          Math.round((MIRROR_FOOT[1]+.032*Math.sin(angle))*535)];
      })),
    ],
  },
  sawan:{
    image:'img/rooms-wide/asia-sawan.webp', bounds:[0,0,1000,535], foot:[5,2],
    frontVersion:1,layers:['standards','lotus-lamps','banner','pavilion','lantern','lions','flags','maple','west-post'],
    sloped:['pavilion'],
    fades:{standards:'tall',banner:'tall',pavilion:'tall',lantern:'tall',lions:'tall',flags:'tall',maple:'tree','west-post':'tall'},
    floors:[
      floor('paving',[[41,374],[227,256],[285,240],[349,239],[364,225],[635,225],[674,240],
        [727,237],[863,299],[906,372],[791,438],[674,468],[326,468],[218,438],[114,418]]),
      floor('gate',[[431,243],[440,209],[555,209],[569,243]]),
      floor('west-bridge',[[188,202],[220,202],[280,257],[241,278]]),
      floor('stair',[[439,424],[561,424],[580,540],[420,540]]),
    ],
    rails:[
      rail('west',[[39,375],[107,323],[156,297],[222,277],[236,252],[193,208]],39),
      rail('bridge',[[221,201],[257,236],[303,244],[415,233]],38),
      rail('gate-west',[[412,232],[469,212]],27),rail('gate-east',[[531,212],[586,232],[707,241]],27),
      rail('front-l',[[48,382],[116,419],[225,435],[314,456],[326,463],[417,462]],33),
      rail('front-r',[[582,462],[674,463],[686,456],[775,435],[841,414],[901,378]],33),
      rail('stairs-l',[[439,453],[423,540]],27),rail('stairs-r',[[561,453],[577,540]],27),
    ],
    posts:[
      // The three low soul pads are walkable stone. Only their paired lamps and banners project above them.
      ...[353,416,466,534,585,647].map((x,i)=>box(i?'pad-light-'+i:'lotus-lamps',28,x-6,245,x+6,254)),
      ...[329,426,574,663].map((x,i)=>box(i?'standard-'+i:'standards',54,x-9,233,x+9,249)),
      box('banner',63,160,295,182,310),box('west-post',46,102,317,122,329),
      box('bridge-lamp',26,237,241,247,248),box('east-lamp',30,727,228,739,240),
      block('pavilion',97,[[721,243],[775,235],[897,242],[927,290],[895,327],[834,327],[760,305],[726,280]]),
      box('lantern',62,882,297,907,317),
      box('lions',83,325,454,388,488),box('right-lion',83,612,454,675,488),
      box('flags',99,391,452,417,478),box('right-flag',99,583,452,609,478),
      ...[225,240,312,430,570,688,760,777].map((x,i)=>box('post-'+i,48,x-8,
        [428,430,442,449,449,442,430,428][i],x+8,[451,461,468,476,476,468,461,451][i])),
      pillar('maple',63,436,52,80),
    ],
  },
  tea:{
    image:'img/tea-asia-recovery.webp', bounds:[0,0,1000,535], foot:[5,2],
    frontVersion:1,layers:['table','tray','vase','bed','seat','cushion','tree','pot','front-light','posts','maple'],
    sloped:['table','tray','bed','seat','cushion','pot'],
    fades:{tree:'tree',pot:'tree',vase:'tree','front-light':'tall',posts:'tall',maple:'tree'},
    floors:[
      floor('deck',[[65,250],[302,182],[409,158],[514,166],[949,283],[949,318],
        [748,448],[670,481],[335,481],[152,342],[65,270]]),
      floor('stair',[[407,449],[593,449],[617,540],[383,540]]),
    ],
    rails:[
      rail('back',[[66,253],[278,190],[397,163],[519,164],[873,252],[939,286]],52),
      rail('front-l',[[66,266],[155,331],[279,425],[344,466],[406,484]],44),
      rail('front-r',[[594,484],[665,466],[738,436],[863,366],[941,315]],44),
      rail('stair-l',[[409,465],[388,540]],42),rail('stair-r',[[591,465],[612,540]],42),
    ],
    posts:[
      box('pillar',135,296,163,332,197),box('column',137,419,149,459,190),
      box('east-column',152,786,215,837,284),box('back-table',47,463,149,500,182),
      box('back-light',64,397,156,418,176),box('tree',94,345,170,383,190),
      block('table',57,[[268,238],[318,212],[382,217],[382,245],[319,266],[270,246]]),
      block('tray',23,[[206,248],[226,237],[255,232],[259,247],[221,256],[206,254]]),
      box('vase',52,230,233,251,245),
      block('seat',18,[[246,261],[275,249],[299,258],[299,267],[273,277],[247,269]]),
      block('cushion',19,[[359,254],[386,244],[415,256],[415,264],[388,274],[360,265]]),
      block('bed',92,[[527,213],[575,184],[788,220],[788,257],[725,288],[531,229]]),
      block('pot',80,[[800,288],[823,267],[849,282],[837,300],[817,305],[802,300]]),
      box('front-light',46,846,282,880,317),box('stand',35,847,249,895,286),
      ...[[154,318],[280,404],[348,450],[664,450],[741,413],[862,346]].map(([x,y],i)=>
        box(i===2?'posts':'baluster-'+i,81,x-13,y,x+13,y+34)),
      box('maple',91,357,460,393,491),box('east-tree',91,610,460,648,491),
      box('stair-west',47,395,458,414,490),box('stair-east',47,586,458,605,490),
    ],
  },
  canteen:{
    image:'img/food-art/interior-asia-v1.webp', bounds:[0,0,1000,535], foot:[5,2],
    frontVersion:2,versions:{kitchen:2,counter:2,prep:2,column:2,cask:2,barrel:2,posts:2},
    layers:['kitchen','counter','prep','column','cask','barrel','posts'],
    fades:{column:'tall',posts:'tall'},sloped:['counter','prep'],
    floors:[
      floor('terrace',[[35,275],[303,198],[372,182],[462,191],[546,198],[773,254],
        [858,293],[876,343],[851,391],[710,485],[528,578],[334,476],[165,369]]),
      floor('stairs',[[711,458],[846,381],[973,540],[791,540]]),
    ],
    rails:[
      rail('west',[[36,278],[138,250],[284,205],[319,200]],42),
      rail('front-l',[[39,277],[166,351],[334,452],[525,566]],48),
      rail('front-r',[[525,568],[710,477]],48),
      rail('stairs-l',[[713,466],[794,540]],52),rail('stairs-r',[[854,385],[971,540]],52),
    ],
    posts:[
      box('barrel',26,294,200,315,211),box('shelf',118,316,143,373,197),
      box('kitchen',58,557,156,636,224),
      block('counter',67,[[383,210],[434,222],[522,242],[638,276],[686,291],
        [743,265],[771,273],[771,319],[735,333],[682,318],[646,306],
        [571,280],[502,255],[431,238],[384,226]]),
      block('prep',58,[[749,224],[864,239],[864,292],[840,304],[762,275]]),
      box('column',193,852,288,902,342),box('cask',34,807,293,839,311),
      ...[[35,270],[166,346],[334,446],[526,552],[712,464],[863,379],[802,531],[945,477]].map(([x,y],i)=>
        box(i===3?'posts':'finial-'+i,78,x-14,y,x+14,y+36)),
    ],
  },
  lokan:{
    image:'img/rooms-wide/asia-lokan-ice-v2.webp', bounds:[0,0,1000,535], foot:[5,2],
    frontVersion:1,layers:['bridge','chain-rail','lamp','sample','ice-5','ice-4','ice-3','ice-2','ice-1','weight','lions','lamps','maple'],
    sloped:['bridge','sample','ice-5','ice-4','ice-3','ice-2','ice-1'],
    fades:{lamp:'tall',sample:'tall','ice-5':'tall','ice-4':'tall','ice-3':'tall',lions:'tall',lamps:'tall',maple:'tree'},
    floors:[
      floor('terrace',[[86,351],[199,270],[192,254],[235,222],[300,223],[310,201],
        [667,201],[682,208],[742,223],[991,354],[991,373],[874,419],[790,465],[215,465],[173,437],[84,396]]),
      floor('west-bridge',[[116,159],[157,155],[241,230],[198,274]]),
      floor('east-bridge',[[669,211],[771,163],[842,181],[731,233],[713,263]]),
      floor('steps',[[352,445],[602,445],[608,540],[342,540]]),
    ],
    rails:[
      rail('west',[[80,349],[195,272],[195,256],[123,170]],30),
      rail('west-back',[[161,159],[236,221],[302,221],[310,204]],22),
      rail('back',[[310,203],[670,203],[694,202],[780,163]],29),
      rail('chains',[[739,224],[846,179]],24),
      rail('weights',[[731,227],[766,240],[830,268],[984,342]],65),
      rail('left',[[81,394],[165,450],[298,452]],24),
      rail('right',[[630,452],[725,452],[772,477],[904,404],[998,367]],24),
      rail('step-west',[[344,463],[326,539]],37),rail('step-east',[[605,463],[624,539]],37),
    ],
    posts:[
      block('bridge',30,[[121,166],[140,185],[191,246],[193,263],[179,257],[125,191]]),
      ...[326,436,546,657].map(x=>box('stand-'+x,63,x-13,200,x+13,233)),
      box('west-lamp',41,270,211,284,225),box('bridge-lamp',55,747,218,766,240),
      block('chain-rail',58,[[735,221],[832,180],[835,185],[755,241],[735,228]]),
      box('lamp',39,718,262,735,275),
      block('sample',38,[[686,285],[695,279],[720,279],[726,289],[706,297],[689,293]]),
      block('ice-5',85,[[740,288],[758,274],[812,277],[818,292],[776,311],[746,301]]),
      block('ice-4',56,[[790,310],[812,300],[838,304],[839,322],[814,333],[791,325]]),
      block('ice-3',45,[[832,335],[856,325],[878,328],[880,344],[854,353],[833,346]]),
      block('ice-2',29,[[869,353],[886,346],[899,351],[898,360],[883,366],[870,362]]),
      block('ice-1',22,[[894,368],[909,360],[918,363],[917,371],[904,376],[895,373]]),
      pillar('weight',925,346,7,28),box('right-lamp',61,974,341,998,373),
      pillar('corner',947,407,22,48),pillar('left-lamp',179,454,12,45),
      box('lamps',108,299,451,333,495),box('right-light',108,608,451,642,495),
      box('lions',95,346,444,397,509),box('right-lion',95,559,444,607,509),
      pillar('maple',43,464,34,119),
    ],
  },
  ngiw:{
    image:'img/rooms-wide/asia-ngiw.webp', bounds:[0,0,1000,535], foot:[5,2],
    frontVersion:1,layers:['pot','tree','stump','billet','stack','log','east','gate-0','gate-1','maple'],
    sloped:['tree','east','stack'],
    fades:{pot:'tall',stump:'tall',tree:'tall',east:'tall','gate-0':'tall','gate-1':'tall',maple:'tree'},
    floors:[
      floor('terrace',[[81,383],[87,356],[135,295],[215,295],[255,242],[645,242],
        [663,256],[748,256],[763,228],[857,228],[972,289],[1000,304],[1000,388],
        [956,416],[757,416],[707,440],[293,440],[244,416],[105,408]]),
      floor('entry',[[439,414],[561,414],[591,540],[409,540]]),
    ],
    rails:[
      rail('west',[[91,352],[134,297],[219,297],[253,242]],37),
      rail('back',[[252,242],[644,242],[661,256],[752,256]],21),
      rail('east',[[752,228],[853,228],[931,262],[998,301]],42),
      rail('left',[[82,396],[169,412],[244,413],[293,436],[407,436]],26),
      rail('right',[[593,436],[707,436],[754,413],[955,413],[999,393]],26),
      rail('step-west',[[440,466],[414,540]],28),rail('step-east',[[560,466],[586,540]],28),
    ],
    posts:[
      box('west-pillar',85,210,237,248,291),box('east-pillar',74,749,230,783,268),
      box('pot',45,783,259,817,275),box('weapon-rack',79,934,239,978,286),
      ...[401,500,599].map(x=>box('thorns-'+x,70,x-31,239,x+31,256)),
      box('training',65,256,380,304,392),
      block('tree',122,[[825,317],[844,295],[888,295],[913,325],[873,342],[836,334]]),
      block('stump',47,[[773,325],[791,318],[811,325],[818,341],[783,347],[770,339]]),
      block('billet',19,[[735,324],[771,313],[778,320],[772,330],[739,334]]),
      block('east',51,[[899,323],[912,307],[974,316],[986,335],[973,352],[921,365],[899,353]]),
      block('stack',42,[[795,360],[832,342],[858,341],[864,356],[823,378],[795,373]]),
      box('log',44,887,343,908,354),
      ...[0,1].flatMap(i=>{
        const x=v=>i?1000-v:v;
        return [
          box('gate-'+i,105,x(383),434,x(443),488),
          pillar('lamp-'+i,x(232),409,10,36),pillar('post-'+i,x(295),432,10,35),
          pillar(i?'east-tree':'maple',x(172),472,24,90),
        ];
      }),
    ],
  },
  tarang:{
    image:'img/rooms-wide/asia-tarang.webp', bounds:[0,0,1000,535], foot:[5,2],
    frontVersion:1,sloped:['desk','table','rack'],layers:['pillar-0','pillar-1','table','desk','cabinet','rack','lamp','east-lamp','maple'],
    fades:{'pillar-0':'tall','pillar-1':'tall',rack:'tall',lamp:'tall','east-lamp':'tall',maple:'tree'},
    floors:[
      floor('court',[[0,359],[93,293],[219,239],[788,239],[846,221],[908,305],
        [981,400],[963,418],[852,465],[205,465],[57,410],[0,403]]),
      floor('entry',[[413,435],[589,435],[604,540],[401,540]]),
    ],
    rails:[
      rail('rear',[[212,244],[784,244]],23),
      rail('east-return',[[786,223],[848,223],[848,253],[901,299],[974,383]],38),
      rail('west',[[0,350],[104,307],[211,253]],87),
      rail('front-left',[[0,391],[59,409],[181,445],[215,466],[402,466]],31),
      rail('front-right',[[598,466],[851,466],[912,442],[975,412]],31),
      rail('steps-west',[[413,455],[403,540]],44),
      rail('steps-east',[[590,455],[602,540]],44),
    ],
    posts:[
      pillar('southeast',893,443,10,48),pillar('southwest',177,445,10,48),
      box('west-gate',146,200,197,244,252),box('east-gate',146,756,197,793,250),
      ...[401,502,603].map(x=>box('portal-'+x,49,x-38,238,x+38,265)),
      block('table',55,[[227,265],[259,251],[288,254],[288,277],[259,289],[225,282]]),
      block('desk',68,[[139,308],[230,269],[252,276],[252,299],[167,337],[139,327]]),
      box('cabinet',46,100,311,142,339),box('pillar',120,77,262,107,314),
      block('rack',88,[[813,329],[888,329],[907,338],[905,347],[815,340]]),
      box('lamp',42,787,325,805,335),
      box('east-lamp',52,910,359,926,368),
      ...[0,1].flatMap(i=>{
        const x=v=>i?1004-v:v;
        return [
          pillar('pillar-'+i,x(401),455,14,80),pillar('post-'+i,x(217),461,11,48),
          // The lamp stands past the rail but shares the pillar's cut: keep feet off its glass.
          box('gate-lamp-'+i,40,x(385)-7,460,x(385)+7,466),
          pillar('guard-'+i,x(302),462,14,41),
          pillar(i?'east-tree':'maple',x(53),474,24,83),
        ];
      }),
    ],
  },
  krata:{
    image:'img/rooms-wide/asia-krata.webp', bounds:[0,0,1000,535], foot:[5,2],
    frontVersion:1, layers:['central-0','lamp-0','back-fence','lever','forge','bellows','coal','lamps','fence','lions','post-0','maple'],
    fades:{forge:'tall',bellows:'tall',lions:'tall','post-0':'tall',maple:'tree'},
    floors:[
      floor('foundry',[[20,336],[177,207],[256,204],[275,176],[725,176],[744,204],
        [824,207],[934,324],[992,366],[992,411],[853,457],[734,466],[266,466],
        [81,418],[20,377]]),
      floor('entry',[[423,438],[577,438],[594,540],[406,540]]),
    ],
    rails:[
      rail('west',[[20,336],[177,207]],40),rail('east',[[824,207],[934,324],[992,366]],46),
      rail('back',[[274,178],[726,178]],18),
      rail('left',[[20,377],[77,420],[158,448],[257,464],[390,464]],28),
      rail('right',[[610,464],[743,464],[845,456],[909,441],[992,411]],28),
      rail('steps-west',[[422,457],[411,539]],32),rail('steps-east',[[578,457],[589,539]],32),
    ],
    posts:[
      box('pots',149,308,91,692,175),
      box('jars',45,0,215,127,269),pillar('last-jar',61,276,15,32),
      box('lever',65,710,313,729,330),
      block('forge',116,[[739,318],[751,308],[823,308],[836,329],[828,352],[756,352]]),
      block('bellows',94,[[822,303],[929,303],[938,342],[885,342],[874,331],[824,330]]),
      box('coal',41,823,350,871,369),
      box('fence',42,886,362,951,375),box('back-fence',37,685,295,749,304),
      box('lamp-rear',35,670,305,684,318),
      box('lamps',38,696,368,710,376),box('east-lamp',38,981,368,997,376),
      ...[0,1].flatMap(i=>{
        const x=v=>i?1000-v:v;
        return [
          box('corner-'+i,87,x(171),178,x(207),211),
          box('pillar-'+i,170,x(236),122,x(275),181),
          pillar('lamp-'+i,x(273),208,8,26),
          box('platform-'+i,36,x(293),199,x(307),215),
          pillar('central-'+i,x(432),210,7,52),
          pillar('stair-lamp-'+i,x(428),462,10,43),
          pillar('post-'+i,x(338),459,11,53),
          box(i?'lion-east':'lions',70,x(378),446,x(416),482),
          pillar(i?'east-maple':'maple',x(42),479,20,97),
        ];
      }),
    ],
  },
  sala:{
    image:'img/rooms-wide/asia-sala.webp', bounds:[0,0,1000,535], foot:[5,2],
    frontVersion:1,sloped:['desk'],layers:['altar-0','lantern-0','lamps','desk','vase','maple'],
    fades:{'altar-0':'tall',lamps:'tall',vase:'tree',maple:'tree'},
    floors:[
      floor('hall',[[55,329],[84,258],[135,207],[249,193],[285,134],[715,134],
        [751,193],[865,207],[916,258],[945,329],[945,386],[866,386],[866,411],[762,411],[762,436],
        [238,436],[238,411],[134,411],[134,386],[55,386]]),
      floor('entry',[[435,408],[565,408],[581,540],[419,540]]),
    ],
    rails:[
      rail('front-west',[[36,379],[134,379],[134,404],[222,404],[238,432],[402,432]],30),
      rail('front-east',[[598,432],[762,432],[778,404],[866,404],[866,379],[964,379]],30),
      rail('step-west',[[433,434],[417,539]],38),
      rail('step-east',[[567,434],[583,539]],38),
    ],
    posts:[
      box('registry',85,371,118,629,174),
      block('desk',100,[[704,283],[710,276],[820,276],[837,296],[862,305],
        [894,335],[893,342],[860,341],[858,346],[730,346]]),
      block('vase',67,[[879,302],[895,301],[902,309],[898,321],[885,321]]),
      ...[0,1].flatMap(i=>{
        const x=v=>i?1000-v:v;
        return [
          block('archive-'+i,124,[[0,135],[290,132],[286,166],[259,166],[259,184],
            [244,184],[244,204],[173,211],[173,218],[139,260],[121,263],[119,279],
            [104,282],[102,301],[79,301],[69,336],[0,336]].map(([a,b])=>[x(a),b])),
          pillar('altar-'+i,x(339),146,10,55),
          pillar('lantern-'+i,x(364),170,7,26),
          pillar(i?'east-lamp':'lamps',x(216),209,12,56),
          pillar('outer-'+i,x(121),378,9,33),
          pillar('post-'+i,x(224),408,13,45),
          pillar('pier-'+i,x(279),434,12,49),
          box('entry-'+(i?'east':'west'),52,x(414),423,x(433),462),
          pillar(i?'east-maple':'maple',x(96),472,18,105),
        ];
      }),
    ],
  },
};

export const westRooms={
  sala:{
    image:'img/rooms-wide/west-sala.webp', bounds:[0,0,1000,535], foot:[5,2],
    frontVersion:1, layers:['column','basket','lantern','desk','chest','banner','dragons','cups'],
    sloped:['desk','chest','basket'],
    fades:{column:'tall',lantern:'tall',banner:'tall',dragons:'tall',cups:'tall'},
    floors:[
      floor('hall',[[38,408],[69,363],[76,269],[118,252],[155,221],[228,183],[271,135],[729,135],
        [788,190],[926,275],[956,365],[973,408],[950,447],[673,485],[327,485],[52,447]]),
      floor('entry',[[369,448],[631,448],[631,540],[369,540]]),
    ],
    rails:[
      rail('left',[[25,437],[102,449],[174,462],[322,479],[355,479]],45),
      rail('right',[[645,479],[678,479],[826,462],[898,449],[975,437]],45),
      rail('step-left',[[371,540],[372,479]],68),rail('step-right',[[628,479],[629,540]],68),
    ],
    posts:[
      box('registry',82,366,140,635,182),
      block('desk',59,[[672,312],[705,311],[871,304],[887,328],[886,344],[736,355],[726,362],[711,362],[710,356],[695,356],[672,319]]),
      block('chest',37,[[851,342],[892,340],[900,348],[899,362],[863,365],[851,354]]),
      block('basket',36,[[90,314],[127,312],[128,325],[107,342],[90,340]]),
      block('scrolls',38,[[854,252],[900,248],[914,275],[907,291],[881,280],[879,271],[870,274],[854,266]]),
      block('ink',45,[[818,213],[865,222],[865,250],[840,253],[817,237]]),
      block('rack',58,[[80,227],[151,213],[165,238],[110,268],[80,267]]),
      block('stand',44,[[136,190],[165,213],[184,214],[190,231],[169,244],[136,237]]),
      ...[0,1].flatMap(i=>{
        const x=a=>i?1000-a:a;
        return [
          block('bookcase-'+i,168,[[0,90],[366,90],[366,142],[345,155],[313,156],[312,164],[293,164],
            [291,153],[274,174],[257,174],[245,185],[240,185],[237,199],[225,211],[218,211],
            [214,222],[184,224],[136,207],[100,270],[0,304]].map(([a,b])=>[x(a),b])),
          box(i?'right-column':'column',214,x(155),185,x(202),224),
          box('wall-'+i,121,x(0),257,x(85),350),
          box('books-'+i,51,x(19),328,x(68),371),
          box(i?'right-lantern':'lantern',103,x(46),320,x(94),357),
          box(i?'right-banner':'banner',104,x(118),444,x(182),473),
          box('wing-'+i,61,x(0),374,x(42),431),
          box('peg-'+i,44,x(40),397,x(62),422),
          box('pier-'+i,69,x(70),429,x(102),458),
          box('post-'+i,68,x(294),466,x(323),505),
          box(i?'right-dragon':'dragons',136,x(348),468,x(420),507),
          box(i?'right-cup':'cups',85,x(318),469,x(372),538),
        ];
      }),
    ],
  },
  krata:{
    image:'img/rooms-wide/west-krata.webp', bounds:[0,0,1000,535], foot:[5,2],
    frontVersion:1,layers:['tools','crates','pots','beam','bellows','valve','forge','coal','anvil','fence','fence-end','posts','entry-0','bowls','pine'],
    fades:{tools:'tall',crates:'tall',beam:'tall',bellows:'tall',forge:'tall',posts:'tall','entry-0':'tall',bowls:'tall',pine:'tree'},
    sloped:['valve','forge','coal','fence','fence-end'],
    floors:[
      floor('foundry',[[11,345],[73,291],[177,154],[213,142],[235,129],[766,129],[794,154],[834,222],
        [920,309],[954,392],[905,448],[829,488],[151,488],[19,422]]),
      floor('steps',[[435,452],[565,452],[576,540],[424,540]]),
    ],
    rails:[
      rail('wall',[[8,349],[88,279],[135,226],[179,183],[232,142]],41),
      rail('parapet',[[771,131],[807,177],[850,236],[907,294],[942,365]],56),
      rail('left',[[21,417],[102,452],[145,483],[317,483]],49),
      rail('right',[[683,483],[855,483],[898,452],[979,417]],49),
      rail('step-left',[[426,539],[442,481]],42),rail('step-right',[[558,481],[574,539]],42),
    ],
    posts:[
      block('pots',119,[[241,215],[261,152],[283,105],[717,105],[739,152],[755,215],[730,215],
        [729,210],[596,210],[596,215],[575,215],[575,210],[424,210],[424,215],[402,215],[402,210],[275,210],[275,215]]),
      box('tools',107,97,157,165,224),
      block('crates',62,[[0,158],[234,130],[229,165],[214,185],[180,183],[159,208],[119,246],[113,265],[80,276],[91,299],[0,334]]),
      box('left-stock',78,3,275,61,318),
      box('beam',127,813,284,844,296),
      block('bellows',96,[[834,299],[890,295],[936,327],[927,353],[897,345],[850,327]]),
      block('valve',74,[[719,300],[748,299],[761,310],[749,324],[720,313]]),
      block('forge',177,[[756,317],[777,304],[804,310],[830,326],[831,333],[803,351],[751,333],[751,326]]),
      block('coal',50,[[821,341],[858,326],[890,335],[891,357],[857,371],[821,359]]),
      block('hammer',21,[[859,375],[884,353],[894,354],[894,368],[864,381]]),
      box('anvil',36,690,318,733,339),
      block('fence',45,[[678,348],[691,344],[756,368],[755,379],[676,356]]),
      block('fence-end',45,[[786,381],[797,377],[859,399],[901,371],[906,378],[861,415],[786,392]]),
      block('drift',39,[[895,372],[962,326],[978,421],[916,424],[889,407]]),
      ...[0,1].flatMap(i=>{
        const x=v=>i?1000-v:v;
        return [
          box('back-cup-'+i,31,x(246),118,x(268),133),
          box('corner-'+i,86,x(0),404,x(48),454),
          box(i?'right-bowl':'bowls',126,x(86),451,x(148),525),
          box('short-'+i,52,x(248),477,x(282),509),
          box(i?'right-post':'posts',109,x(314),472,x(390),516),
          box('entry-'+i,84,x(377),481,x(441),538),
          pillar(i?'east-pine':'pine',x(57),514,20,121),
        ];
      }),
    ],
  },
  tarang:{
    image:'img/rooms-wide/west-tarang.webp', bounds:[0,0,1000,535], foot:[5,2],
    frontVersion:1, layers:['shed','desk','ring','crates','rack','post-0','flank','flags','wolves','cups'],
    sloped:['desk','ring'],
    fades:{shed:'tall',rack:'tall','post-0':'tall',flank:'tall',flags:'tall',wolves:'tall',cups:'tall'},
    floors:[
      floor('yard',[[33,335],[98,295],[207,281],[286,275],[719,275],[878,285],[937,364],
        [930,442],[826,483],[174,483],[70,442]]),
      floor('steps',[[421,451],[579,451],[604,539],[396,539]]),
    ],
    rails:[
      {...rail('back',[[194,275],[226,279],[779,279],[867,293]],38),thickness:10},
      rail('left',[[72,440],[168,473],[291,478],[364,482]],46),
      rail('right',[[636,482],[709,478],[832,473],[928,440]],46),
      rail('step-left',[[396,539],[419,484]],49),
      rail('step-right',[[581,484],[604,539]],49),
    ],
    posts:[
      block('shed',145,[[0,218],[233,218],[233,283],[208,288],[208,301],[163,306],
        [139,311],[127,310],[124,319],[75,343],[0,342]]),
      block('desk',53,[[43,333],[117,335],[195,285],[210,289],[215,306],[113,366],[60,357]]),
      block('ring',46,[[737,337],[743,332],[763,326],[790,318],[827,315],[864,318],[886,329],[907,341],
        [916,391],[898,391],[886,382],[873,381],[872,389],[858,389],[855,384],[800,384],
        [796,386],[780,386],[778,379],[769,379],[736,356]]),
      box('crates',48,799,288,852,305),
      block('rack',103,[[780,239],[961,239],[967,377],[912,397],[886,380],[887,335],[851,310],
        [827,310],[826,301],[804,303],[789,292],[777,292]]),
      box('side-wall',112,0,322,79,414),box('side-cup',112,919,344,995,417),
      box('plinths',11,371,270,628,291),
      ...[371,457,543,629].map(x=>box('blue-'+x,46,x-6,273,x+6,286)),
      ...[0,1].flatMap(i=>{
        const x=v=>i?1000-v:v;
        return [
          box('rear-'+i,43,x(227),273,x(259),290),
          box(i?'right-flank':'flank',94,x(21),396,x(80),446),
          box(i?'right-flag':'flags',78,x(98),456,x(136),484),
          box('post-'+i,69,x(158),456,x(183),483),
          box('pier-'+i,68,x(271),470,x(293),501),
          box(i?'right-wolf':'wolves',102,x(363),466,x(420),504),
          box(i?'right-cup':'cups',76,x(296),476,x(362),538),
        ];
      }),
    ],
  },
  ngiw:{
    image:'img/rooms-wide/west-ngiw.webp', bounds:[0,0,1000,535], foot:[5,2],
    frontVersion:1,layers:['smith','lodge','runestone','training-log','axe','thorns','wood','logs','round','crates','barrels','posts','wolves','cups','bowl'],
    fades:{smith:'tall',lodge:'tall',runestone:'tall',thorns:'tree',axe:'tall',crates:'tall',posts:'tall',wolves:'tall',cups:'tall',bowl:'tall'},
    sloped:['smith','lodge','logs','barrels','crates'],
    floors:[
      floor('yard',[[38,333],[115,211],[375,228],[608,228],[860,246],[978,300],[964,398],[715,482],[250,481],[41,395]]),
      floor('steps',[[414,449],[573,449],[609,539],[402,539]]),
    ],
    rails:[
      rail('wall',[[277,253],[371,236],[609,236],[719,259]],38),
      rail('left',[[20,384],[118,414],[181,437],[282,469],[356,479]],49),
      rail('right',[[629,479],[710,469],[803,440],[879,414],[980,386]],49),
      rail('step-left',[[410,539],[424,479]],49),rail('step-right',[[567,479],[577,507],[598,539]],49),
    ],
    posts:[
      block('smith',173,[[0,172],[303,172],[292,251],[277,255],[233,249],[180,249],[161,257],
        [158,276],[122,284],[108,297],[94,298],[94,321],[0,364]]),
      block('lodge',177,[[751,199],[996,199],[996,335],[946,326],[910,315],[904,301],[802,275],[778,268],[751,266]]),
      box('runestone',84,718,251,748,266),
      box('training',65,256,380,304,392),
      ...[402,490,580].map(x=>block('disc-'+x,10,[[x-34,249],[x-29,238],[x+28,238],[x+34,249],[x+26,258],[x-25,258]])),
      box('training-log',26,695,368,716,377),box('handle',35,730,358,750,365),
      block('axe',53,[[753,370],[766,362],[800,362],[810,370],[810,382],[794,388],[765,388],[753,382]]),
      block('thorns',132,[[809,359],[825,348],[853,348],[874,359],[906,368],[911,381],[844,384],[812,372]]),
      box('wood',27,883,392,906,403),
      block('logs',35,[[664,388],[693,383],[728,385],[732,397],[714,401],[711,413],[686,411],[663,406]]),
      box('round',29,728,414,759,425),
      block('crates',51,[[35,374],[79,363],[145,381],[145,406],[129,417],[37,395]]),
      block('barrels',41,[[142,385],[158,375],[188,375],[188,389],[170,400],[142,397]]),
      box('bowl',49,911,372,936,391),
      box('drift',39,920,383,987,433),
      box('west-post',73,0,344,41,417),box('east-post',76,956,358,988,419),
      box('posts',87,113,404,142,449),box('east',87,849,404,882,449),
      box('left-pier',73,266,450,298,485),box('right-pier',73,691,450,721,485),
      box('wolves',124,357,463,424,508),box('right-wolf',124,561,463,629,508),
      box('cups',77,329,468,359,509),box('right-cup',77,628,468,657,509),
    ],
  },
  lokan:{
    image:'img/rooms-wide/west-lokan-ice-v2.webp', bounds:[0,0,1000,535], foot:[5,2],
    frontVersion:1,layers:['bracket','supply','ice-5','ice-4','ice-3','ice-2','ice-1','barrel','spears','corner','east-corner','posts','cups','wolves','lamps'],
    fades:{'ice-5':'tall','ice-4':'tall','ice-3':'tall',spears:'tall',corner:'tall','east-corner':'tall',posts:'tall',cups:'tall',wolves:'tall'},
    sloped:['ice-5','ice-4','ice-3','ice-2','ice-1'],
    floors:[
      floor('terrace',[[21,347],[128,264],[215,228],[790,228],[991,340],[970,396],
        [907,436],[724,495],[278,495],[113,449],[36,400]]),
      floor('steps',[[437,448],[563,448],[573,539],[427,539]]),
    ],
    rails:[
      rail('left-wall',[[23,344],[132,280],[218,252],[281,246]],48),
      rail('right-wall',[[728,246],[792,257],[865,281],[969,342]],48),
      rail('rear',[[268,247],[333,246],[346,252],[651,252],[666,246],[732,247]],12),
      rail('left',[[39,408],[150,461],[239,487],[331,491],[395,485]],49),
      rail('right',[[605,485],[669,491],[761,487],[850,461],[961,408]],49),
      rail('step-left',[[428,539],[439,489]],42),rail('step-right',[[561,489],[572,539]],42),
    ],
    posts:[
      // Low engraved step up to the weights. Only their wooden feet are solid.
      block('ice-1',18,[[686,350],[700,348],[703,354],[688,358]]),
      block('ice-2',25,[[707,347],[724,344],[731,352],[711,357]]),
      block('ice-3',34,[[735,341],[762,340],[770,351],[743,356]]),
      block('ice-4',50,[[770,333],[811,328],[823,350],[781,355]]),
      block('ice-5',71,[[820,323],[875,313],[894,344],[841,352],[820,335]]),
      box('bracket',52,854,285,896,307),box('supply',56,889,288,914,309),
      box('barrel',30,924,390,958,405),
      block('snow-left',31,[[373,502],[438,502],[426,539],[373,539]]),
      block('snow-right',31,[[627,502],[562,502],[574,539],[627,539]]),
      box('corner',71,36,393,84,425),box('east-corner',71,925,434,991,471),
      box('spears',62,84,403,112,438),box('east-rack',62,889,411,921,436),
      ...[0,1].flatMap(i=>{
        const x=v=>i?1000-v:v;
        return [
          box('sconce-'+i,63,x(204),238,x(256),259),
          box('tub-'+i,32,x(263),239,x(284),257),
          box('gate-'+i,64,x(0),296,x(85),318),
          box('post-'+i,52,x(85),271,x(116),303),
          box('stock-'+i,32,x(118),272,x(158),292),
          box('side-'+i,87,x(0),328,x(45),417),
          box('corner-post-'+i,59,x(113),432,x(149),465),
          box(i?'right-post':'posts',67,x(220),471,x(252),498),
          box('end-'+i,53,x(313),479,x(329),506),
          box(i?'right-cup':'cups',80,x(336),472,x(385),507),
          box(i?'right-wolf':'wolves',135,x(383),472,x(438),512),
          box(i?'right-lamp':'lamps',36,x(438),469,x(462),485),
        ];
      }),
    ],
  },
  dab:{
    image:'img/rooms-wide/west-dab.webp', bounds:[0,0,1000,535], foot:[5,2],
    frontVersion:1,layers:['spears','flank','rack','dummy','shield','stool','rocks','dragons','cups'],
    fades:{spears:'tall',flank:'tall',rack:'tall',shield:'tall',dummy:'tall',rocks:'tall',dragons:'tall',cups:'tall'},
    sloped:['rack','dummy'],
    floors:[
      floor('court',[[12,314],[94,263],[269,216],[733,216],[982,284],[999,419],[717,490],[311,490],[26,421]]),
      floor('stairs',[[406,469],[595,469],[612,539],[391,539]]),
    ],
    rails:[
      rail('back',[[0,328],[109,278],[203,254],[266,229],[323,229],[427,229],[460,213],
        [546,213],[578,229],[736,229],[805,258],[999,296]],38),
      rail('left',[[17,382],[178,437],[234,473],[303,489],[372,490]],43),
      rail('right',[[620,490],[694,490],[778,472],[936,455],[998,430]],43),
      rail('stair-left',[[410,485],[401,540]],42),rail('stair-right',[[590,485],[596,540]],42),
    ],
    posts:[
      ...[373,501,628].map(x=>block('disc-'+x,24,[[x-55,219],[x+55,219],[x+55,244],[x+41,253],[x+24,257],[x-24,257],[x-45,253],[x-55,244]])),
      box('training',65,256,380,304,392),
      box('barrel',32,81,255,117,285),box('snow',22,42,262,88,303),
      box('stone',31,173,234,197,263),box('right-post',53,808,233,834,268),
      block('spears',130,[[0,344],[91,369],[102,387],[102,422],[0,437]]),
      box('flank',59,96,399,143,433),box('case',40,140,408,173,449),box('pail',29,172,423,201,454),
      block('rack',102,[[836,328],[848,305],[921,325],[929,352],
        [916,356],[909,341],[851,328]]),
      block('dummy',105,[[776,346],[788,339],[823,339],[833,349],[832,362],[793,366],[780,364]]),
      block('shield',84,[[927,312],[1001,286],[1001,391],[963,389],[963,363],[929,356]]),box('stool',32,928,370,967,389),
      box('rocks',112,957,410,1002,488),box('boulder',78,142,438,210,503),
      box('left-post',58,255,473,281,514),box('right-rail',57,832,450,853,490),
      box('dragons',138,363,470,407,537),box('east-dragon',138,592,470,637,537),
      box('cups',82,311,470,363,537),box('east-cup',82,637,470,689,537),
      box('step-left',64,407,455,434,497),box('step-right',64,568,455,592,497),
    ],
  },
  lan:{
    image:'img/rooms-wide/west-lan.webp', bounds:[0,0,1000,535], foot:[5,2],
    frontVersion:1,layers:['shed','sled','hoist','palisade','pans','flanks','wheel','braziers','beasts','cups',
      'back-chain','west-chain','east-chain','end-chain','near-chain','gate','south','core','west-rock','east-rock','round','cube','small','pebble','ball'],
    fades:{shed:'tall',sled:'tall',hoist:'tall',palisade:'tall',wheel:'tall',braziers:'tall',beasts:'tall',cups:'tall',core:'tall'},
    sloped:['shed','sled','hoist','wheel','core','east-rock','ball','back-chain','near-chain','south'],
    floors:[
      floor('quarry',[[23,274],[104,190],[284,175],[651,175],[832,212],[985,298],[994,415],[762,474],[323,484],[43,413]]),
      floor('entry',[[409,440],[592,440],[595,539],[402,539]]),
    ],
    rails:[
      rail('shed-wall',[[24,247],[125,190],[179,189],[286,171]],52),
      rail('rear',[[278,178],[645,178],[699,189],[828,214],[916,267],[974,316]],33),
      rail('left',[[18,398],[143,429],[248,464],[348,476],[403,474]],54),
      rail('right',[[596,474],[677,474],[769,451],[975,396]],54),
    ],
    posts:[
      block('shed',215,[[0,48],[260,48],[272,198],[247,214],[193,205],[132,196],[69,235],[0,264]]),
      block('sled',51,[[99,222],[140,208],[214,227],[181,256],[152,253],[98,236]]),
      box('box',20,246,221,275,232),box('blocks',31,191,207,225,222),
      box('tools',36,282,196,316,220),
      ...[388,501,616].map(x=>box('load-'+x,60,x-32,168,x+32,220)),
      ...[349,421,466,537,583,655].map((x,i)=>box(i?'pan-'+x:'pans',16,x-7,230,x+7,241)),
      box('flanks',24,295,231,315,245),box('pan-east',24,685,231,705,245),
      ...[357,446,565,646].map(x=>box('torch-'+x,24,x-8,173,x+8,192)),
      block('hoist',227,[[668,4],[858,4],[857,208],[820,223],[789,237],[774,222],[729,195],[682,182]]),
      box('stone',36,732,215,775,231),box('winch',47,801,212,862,247),
      box('lamp',37,903,236,926,254),box('palisade',169,921,237,1000,328),
      box('tower',64,27,249,120,305),box('pail',26,118,271,135,294),
      box('barrel',28,77,301,100,319),box('column',55,41,296,78,352),
      block('wheel',85,[[14,354],[81,356],[101,368],[102,397],[74,411],[31,399]]),
      box('braziers',73,120,408,166,449),box('drum',32,170,412,195,445),
      box('beasts',136,348,453,418,532),box('right-beast',136,582,453,652,532),
      box('cups',60,407,475,444,531),box('east-cup',60,556,475,592,531),
      box('gate-l',28,424,463,448,490),box('gate-r',28,552,463,576,490),
      ...[213,313,688,782,945].map((x,i)=>box('pier-'+x,64,x-13,[437,455,455,435,399][i],x+13,468)),
      block('back-chain',39,[[694,286],[724,274],[783,264],[835,275],[871,292],[866,299],
        [840,287],[831,287],[831,295],[818,295],[817,282],[805,278],[804,281],[771,281],[765,274],[729,281],[703,294]]),
      block('west-chain',45,[[636,303],[676,295],[683,300],[683,331],[671,340],[659,346],[636,332]]),
      block('link',32,[[671,299],[696,283],[704,294],[676,307]]),
      block('east-chain',44,[[865,287],[906,301],[909,317],[896,311],[863,298]]),
      block('end-chain',56,[[900,302],[948,326],[948,347],[933,342],[897,311]]),
      block('near-chain',39,[[661,355],[676,354],[698,369],[729,383],[792,395],[811,391],
        [811,403],[794,403],[720,391],[681,376],[661,367]]),
      block('south',44,[[836,392],[887,385],[931,365],[931,378],[887,397],[836,404]]),
      box('gate',48,809,389,847,414),box('east-fire',50,929,368,963,388),
      block('core',68,[[752,325],[765,307],[815,307],[828,323],[827,332],[813,345],[788,346],[753,334]]),
      box('west-rock',33,667,342,702,359),
      block('east-rock',45,[[866,324],[898,317],[911,322],[911,334],[884,342],[866,336]]),
      box('round',32,705,299,738,311),box('cube',32,829,297,858,311),
      box('small',32,705,347,735,360),box('pebble',26,747,363,774,374),
      block('ball',38,[[836,353],[875,349],[883,362],[853,371],[836,365]]),
    ],
  },
  krajok:{
    image:'img/rooms-wide/west-krajok.webp', bounds:[0,0,1000,535], foot:[5,2],
    frontVersion:1,layers:['portal','left','middle','right','posts','shields','bench','lamps','wolves','cups'],
    fades:{portal:'tall',posts:'tall',shields:'tall',bench:'tall',lamps:'tall',wolves:'tall',cups:'tall'},
    floors:[
      floor('gallery',[[34,274],[150,201],[314,199],[469,186],[673,199],[916,202],
        [1000,302],[994,409],[826,475],[155,476],[48,405]]),
      floor('doorway',[[806,150],[875,150],[910,223],[785,223]]),
      floor('entry',[[421,449],[579,449],[592,539],[408,539]]),
    ],
    rails:[
      rail('back',[[109,235],[210,213],[315,211],[435,200],[585,200],[701,213],[771,214]],48),
      rail('gateway',[[774,219],[808,156],[876,156],[911,217],[962,231]],48),
      rail('left',[[61,421],[125,445],[209,466],[356,464]],54),
      rail('right',[[641,462],[802,466],[882,441],[1002,388]],54),
    ],
    posts:[
      box('portal',154,888,130,932,220),box('door-west',142,756,137,804,218),
      box('altar',97,411,165,590,201),
      ...['left','middle','right'].map((id,i)=>{
        const x=394+i*107;
        return block(id,39,[[x-37,233],[x-30,225],[x-14,223],[x+18,223],[x+34,226],
          [x+37,235],[x+25,244],[x-24,244]]);
      }),
      ...[347,443,559,655].map((x,i)=>box(i?'pier-'+i:'posts',50,x-10,237,x+10,249)),
      ...[247,310,395,605,690].map(x=>box('brazier-'+x,86,x-16,176,x+16,217)),
      block('shields',119,[[106,214],[182,197],[198,222],[198,239],[144,273],[104,281]]),
      block('bench',110,[[912,223],[967,204],[1000,221],[998,294],[948,287],[909,247]]),
      box('lamps',89,53,322,126,377),box('east-lamp',89,963,321,1000,382),
      box('pennants',64,10,274,85,403),
      box('corner-l',38,72,426,99,464),box('corner-r',38,899,424,929,464),
      box('wolves',131,344,452,383,519),box('wolf-east',131,617,452,656,519),
      box('cups',90,377,471,426,533),box('cup-east',90,574,471,623,533),
      box('step-left',64,424,464,452,502),box('step-right',64,548,464,576,502),
      block('lens',97,LENS_HOLE.map(([x,y])=>[Math.round(x*1000),Math.round(y*535)])),
      block('mirror',72,Array.from({length:32},(_,i)=>{
        const angle=i*Math.PI/16;
        return [Math.round((MIRROR_FOOT[0]+.0375*Math.cos(angle))*1000),
          Math.round((MIRROR_FOOT[1]+.032*Math.sin(angle))*535)];
      })),
    ],
  },
  sawan:{
    image:'img/rooms-wide/west-sawan.webp', bounds:[0,0,1000,535], foot:[5,2],
    frontVersion:1,layers:['lodge','lamps','platform','birch','tree','outcrop','braziers','side-fire','birds','flags','cups','pine'],
    sloped:['lodge','platform'],
    fades:{lodge:'tall',platform:'tall',birch:'tree',tree:'tree',outcrop:'tall',braziers:'tall','side-fire':'tall',birds:'tall',flags:'tall',cups:'tall',pine:'tree'},
    floors:[
      floor('terrace',[[14,304],[189,219],[712,220],[956,271],[937,395],[821,450],
        [547,451],[278,451],[128,448],[83,448],[76,413]]),
      floor('bridge',[[472,196],[544,196],[565,254],[454,254]]),
      floor('entry',[[402,433],[587,433],[601,539],[394,539]]),
    ],
    rails:[
      rail('rear',[[118,260],[259,244],[347,228],[457,228],[481,197],[545,197],[559,229],[725,237]],40),
      rail('step-left',[[432,448],[407,539]],33),rail('step-right',[[549,448],[563,539]],33),
    ],
    posts:[
      block('lodge',166,[[0,131],[272,131],[281,227],[251,240],[188,251],[179,267],[115,289],[61,304],[0,302]]),
      box('stone',30,252,232,285,251),box('bench',20,289,237,311,248),
      box('sconce',44,325,211,362,240),box('lamp',44,658,211,695,240),
      // Soul pads are walkable. The four lights on their corners have their own feet.
      ...[366,461,541,653].map((x,i)=>box(i?'lamp-'+i:'lamps',27,x-7,i===1||i===2?245:238,x+7,i===1||i===2?256:245)),
      block('platform',104,[[698,216],[977,218],[996,360],[930,353],[913,341],
        [794,341],[781,330],[747,274],[738,260],[700,252]]),
      box('birch',107,778,222,814,246),box('tree',110,928,306,967,342),
      box('side-fire',53,880,393,934,436),box('braziers',76,917,354,978,394),
      block('outcrop',71,[[0,327],[89,325],[95,364],[117,370],[129,409],[121,418],[91,430],[0,430]]),
      block('cliff-l',60,[[80,446],[116,446],[133,433],[201,441],[241,439],[262,422],[305,415],[368,425],[368,475],[82,475]]),
      block('cliff-r',60,[[604,430],[652,439],[686,435],[726,425],[813,446],[848,422],[875,391],[930,404],[933,465],[604,465]]),
      box('birds',119,363,416,411,490),box('east-bird',119,572,416,620,490),
      box('flags',107,324,440,365,506),box('east-flag',107,619,440,658,506),
      box('cups',62,406,454,438,488),box('east-cup',62,542,454,576,488),
      block('step-plinth',58,[[554,480],[592,480],[603,539],[564,539]]),
      box('pine',98,85,449,117,478),
    ],
  },
  tea:{
    image:'img/tea-west-recovery.webp', bounds:[0,0,1000,535], foot:[5,2],
    frontVersion:1,layers:['tray','table','seat','cushion','bed','vase','wood','posts','wolves','pine'],
    sloped:['tray','table','seat','cushion','bed'],
    fades:{bed:'tall',vase:'tree',wood:'tall',posts:'tall',wolves:'tall',pine:'tree'},
    floors:[
      floor('deck',[[38,265],[163,206],[388,142],[476,140],[856,205],[986,283],
        [975,368],[671,512],[325,503],[47,362]]),
      floor('entry',[[404,443],[597,443],[608,539],[392,539]]),
    ],
    rails:[
      rail('rear',[[38,270],[162,217],[362,162],[411,149],[535,151],[766,182],[850,201],[939,256],[995,299]],61),
      rail('west',[[34,300],[122,411],[320,486]],76),
      rail('east',[[673,491],[901,428],[991,361]],77),
      rail('step-l',[[410,463],[393,539]],44),rail('step-r',[[589,463],[606,539]],44),
    ],
    posts:[
      ...[[184,224],[299,185],[442,158],[772,190],[895,246]].map(([x,y])=>box('column-'+x,182,x-18,y-37,x+18,y)),
      box('pot',88,382,136,415,163),box('cabinet',82,463,122,537,162),
      box('fireplace',151,569,131,750,183),
      box('vase',90,813,177,849,204),box('wood',41,849,194,884,213),
      block('tray',20,[[343,207],[383,193],[426,205],[426,213],[389,227],[347,220]]),
      block('table',69,[[225,221],[305,196],[394,212],[394,231],[312,262],[301,262],[225,241]]),
      block('seat',27,[[190,252],[231,240],[282,253],[282,260],[238,275],[190,260]]),
      block('cushion',27,[[339,250],[380,235],[427,246],[427,252],[385,268],[339,256]]),
      block('bed',85,[[492,195],[580,169],[844,224],[848,251],[768,285],[748,281],[492,216]]),
      block('wall-left',65,[[105,390],[208,429],[323,468],[336,535],[105,535]]),
      block('wall-right',70,[[662,488],[810,435],[918,395],[917,535],[662,535]]),
      box('posts',95,107,375,146,457),box('right-post',98,874,396,914,464),
      box('near-post',98,34,312,73,386),box('east-rail',74,959,337,1002,423),
      box('wolves',149,317,461,409,535),box('east-wolf',149,591,461,683,535),
      box('pine',109,951,363,997,486),
    ],
  },
  // The snowy rails and the counter plinth extend past the Asia footprint.
  canteen:{
    image:'img/food-art/interior-west-v1.webp', bounds:[0,0,1000,535], foot:[5,2],
    frontVersion:1,layers:['kitchen','counter','prep','column','cask','barrel','posts'],
    fades:{front:'tall',counter:'tall',prep:'tall',column:'tall',posts:'tall'},sloped:['counter','prep'],
    floors:[
      floor('terrace',[[35,279],[304,204],[371,183],[462,190],[548,198],[773,254],
        [862,294],[880,344],[853,393],[714,485],[526,579],[333,474],[166,369]]),
      floor('stairs',[[713,457],[846,379],[975,540],[793,540]]),
    ],
    rails:[
      rail('west',[[36,279],[140,253],[282,210],[317,205]],48),
      rail('front-l',[[36,276],[166,351],[333,453],[526,566]],54),
      rail('front-r',[[526,568],[715,476]],54),
      rail('stairs-l',[[715,469],[794,540]],55),rail('stairs-r',[[855,386],[969,540]],55),
    ],
    posts:[
      box('barrel',25,293,200,313,212),box('shelf',118,314,143,374,197),
      box('kitchen',60,559,156,635,221),
      block('counter',68,[[382,209],[435,222],[522,242],[638,276],[688,291],
        [742,264],[772,273],[772,320],[735,334],[696,322],[686,322],[659,313],
        [648,307],[575,283],[504,260],[446,240],[433,241],[409,234],[383,227]]),
      block('prep',60,[[752,224],[865,239],[865,291],[841,305],[761,275]]),
      box('column',193,852,286,907,337),box('cask',36,808,293,839,311),
      ...[[36,267],[166,343],[333,444],[526,551],[715,463],[865,378],[802,530],[946,478]].map(([x,y],i)=>
        box(i===3?'posts':'finial-'+i,84,x-17,y,x+17,y+36)),
      block('terrace-face',54,[[36,276],[166,351],[333,453],[526,566],[36,566]]),
      block('stair-face',55,[[526,568],[715,476],[715,469],[794,540],[794,568]]),
    ],
  },
};

// Keep the original survey available separately for the IN1 regressions.
export const rooms={krata,sala,canteen};
export const cyberhellRooms={
  sala:{
    image:'img/rooms-wide/cyberhell-sala.webp', bounds:[0,0,1000,535], foot:[5,2],
    frontVersion:1,layers:['cups','left','lamp','desk','bench','stool','near','far','columns','demons'],
    sloped:['desk','left'],fades:{cups:'tall',columns:'tall',demons:'tall',lamp:'tall'},
    floors:[
      floor('hall',[[36,276],[209,205],[790,205],[969,270],[969,410],[827,480],[173,480],[36,410]]),
      floor('entry',[[396,460],[604,460],[604,540],[396,540]]),
    ],
    rails:[
      rail('edge',[[43,383],[174,466],[329,466]],21),rail('edge-r',[[671,466],[826,466],[957,383]],21),
      rail('step',[[446,455],[432,540]],48),rail('step-r',[[554,455],[568,540]],48),
    ],
    posts:[
      box('registry',87,402,164,598,217),box('shelf',90,279,170,721,209),
      box('charts',40,294,204,319,223),box('globe',49,655,204,687,221),
      block('left',36,[[48,322],[99,306],[151,310],[172,319],[172,333],[106,366],[52,350]]),
      box('footrest',21,129,344,154,358),box('lamp',38,67,373,93,391),
      block('desk',53,[[699,338],[824,317],[876,354],[876,373],[745,400],[699,358]]),
      block('bench',29,[[708,321],[853,307],[888,341],[888,358],[875,360],[833,325],[708,352]]),
      box('desk-light',41,682,345,697,362),box('desk-end',42,852,320,865,343),
      box('stool',29,693,360,725,384),box('near',31,776,392,808,411),box('far',30,835,380,866,399),
      block('cabinet',72,[[806,196],[962,228],[967,347],[935,339],[935,313],[899,306],[891,277],[870,287],[813,264]]),
      block('books',81,[[28,211],[180,194],[195,246],[183,263],[138,289],[104,310],[45,334]]),
      ...[0,1].flatMap(i=>{
        const x=a=>i?1000-a:a;
        return [
          box('post-'+i,177,x(246),175,x(292),215),
          box('rolls-'+i,54,x(182),195,x(222),249),
          block(i?'cup-r':'cups',85,[[203,247],[239,230],[281,240],[264,270],[238,271],[203,259]].map(([a,b])=>[x(a),b])),
          box(i?'column-r':'columns',119,x(0),332,x(65),404),
          block('parapet-'+i,28,[[43,383],[174,466],[174,498],[43,419]].map(([a,b])=>[x(a),b])),
          box('corner-'+i,35,x(165),453,x(197),485),
          block(i?'demon-r':'demons',109,[[320,465],[357,452],[402,452],[445,464],[433,540],[316,540]].map(([a,b])=>[x(a),b])),
        ];
      }),
    ],
  },
  krata:{
    image:'img/rooms-wide/cyberhell-krata.webp', bounds:[0,0,1000,535], foot:[5,2],
    frontVersion:1,layers:['lamps','rack','forge','tools','seat','coal','wheel','barrel','stand','spires','horns'],
    fades:{forge:'tall',wheel:'tall',stand:'tall',spires:'tall',horns:'tall',barrel:'tall'},
    sloped:['forge','coal','wheel'],
    floors:[
      floor('hall',[[44,334],[135,231],[864,231],[956,334],[947,384],[887,483],[113,483],[53,384]]),
      floor('entry',[[394,457],[606,457],[606,540],[394,540]]),
    ],
    rails:[
      rail('rear',[[161,253],[237,253],[237,237],[305,237],[306,230],[694,230],[695,237],[763,237],[763,253],[839,253]],49),
      rail('front-l',[[87,472],[404,472]],22),rail('front-r',[[596,472],[913,472]],22),
      rail('step-l',[[434,462],[434,539]],62),rail('step-r',[[566,462],[566,539]],62),
    ],
    posts:[
      box('cauldrons',143,286,125,714,231),
      ...[330,437,563,670].map((x,i)=>box(i?'lamp-'+i:'lamps',45,x-10,239,x+10,254)),
      box('jars',40,86,275,139,312),box('pitcher',39,138,272,158,301),
      box('stand',76,96,413,143,454),box('barrel',44,143,425,181,451),
      block('forge',107,[[741,326],[777,314],[826,329],[829,359],[794,371],[747,368],[728,360],[728,341]]),
      box('tools',58,689,353,722,370),box('rack',77,721,332,743,360),
      box('seat',16,700,370,732,384),
      block('wheel',139,[[831,318],[876,317],[903,352],[897,379],[846,386],[826,354]]),
      block('coal',46,[[806,350],[835,341],[872,361],[872,380],[846,392],[806,377]]),
      ...[0,1].flatMap(i=>{
        const x=a=>i?1000-a:a;
        return [
          box('bowl-'+i,129,x(127),204,x(180),270),
          box('pillar-'+i,113,x(77),220,x(135),301),
          box('end-'+i,59,x(37),272,x(80),341),
          box('back-'+i,68,x(299),220,x(319),247),
          block(i?'spire-r':'spires',86,[[0,333],[76,360],[99,391],[99,481],[0,481]].map(([a,b])=>[x(a),b])),
          box('point-'+i,47,x(202),466,x(224),491),box('torch-'+i,48,x(302),466,x(322),490),
          box(i?'horn-r':'horns',105,x(387),461,x(436),538),
        ];
      }),
    ],
  },
  tarang:{
    image:'img/rooms-wide/cyberhell-tarang.webp', bounds:[0,0,1000,535], foot:[5,2],
    frontVersion:1,layers:['pedestal','end','counter','ring-back','ring-front','lamp','coil','bowls','posts','beasts','entry'],
    sloped:['counter'],fades:{lamp:'tall',coil:'tall',posts:'tall',beasts:'tall',entry:'tall',bowls:'tall'},
    floors:[
      floor('hall',[[20,279],[171,225],[830,225],[990,319],[990,380],[869,438],[666,466],[334,466],[119,435],[20,382]]),
      floor('exit',[[401,427],[599,427],[599,540],[401,540]]),
    ],
    rails:[
      rail('back',[[173,255],[228,230],[772,230],[920,308],[994,340]],42),
      rail('west',[[9,362],[118,416],[205,431],[320,458],[420,467]],31),
      rail('east',[[580,467],[680,458],[795,431],[891,416],[992,362]],31),
      rail('stair-w',[[444,452],[420,539]],70),rail('stair-e',[[556,452],[580,539]],70),
    ],
    posts:[
      box('cells',229,180,48,820,228),
      box('cabinet',107,32,213,113,295),box('shelves',92,112,221,162,269),
      box('pedestal',47,123,273,155,300),box('corner',47,148,234,188,256),
      block('counter',51,[[21,322],[78,300],[198,277],[263,271],[264,316],[250,318],[90,355],[70,354],[43,358],[19,350]]),
      box('end',54,252,277,285,305),box('lamp',76,75,393,105,416),
      box('coil',92,884,374,925,408),box('coil-end',50,918,379,945,414),
      box('east-tower',125,940,261,1001,345),box('east-cup',55,895,258,933,315),
      // Level rune disc. Only the four raised lights interrupt the walking surface.
      box('ring-back',16,739,294,753,303),box('ring-ne',16,826,294,840,303),
      box('ring-front',21,735,329,751,341),box('ring-se',21,841,329,857,341),
      ...[0,1].flatMap(i=>{
        const x=a=>i?1000-a:a;
        return [
          box('posts-rear-'+i,72,x(226),222,x(246),248),
          box('gate-'+i,51,x(342),218,x(354),237),
          box('edge-'+i,85,x(0),308,x(25),385),
          box(i?'bowl-r':'bowls',68,x(101),415,x(138),458),
          box('chain-'+i,71,x(186),425,x(227),455),
          box(i?'post-r':'posts',76,x(313),446,x(344),494),
          box(i?'entry-r':'entry',79,x(364),450,x(404),505),
          block(i?'beast-r':'beasts',110,[[393,439],[445,439],[445,476],[426,540],[393,540]].map(([a,b])=>[x(a),b])),
        ];
      }),
    ],
  },
  ngiw:{
    image:'img/rooms-wide/cyberhell-ngiw.webp', bounds:[0,0,1000,535], foot:[5,2],
    frontVersion:1,layers:['chests','chest-r','back','vials','twig','log','stumps','thorns','wood','trunk','sprout',
      'rail','chips','kindling','short','bulbs','columns','spires','horns','entry'],
    sloped:['log','wood','trunk','thorns'],
    fades:{thorns:'tree',trunk:'tree',short:'tree',sprout:'tree',bulbs:'tall',columns:'tall',spires:'tall',horns:'tall',entry:'tall'},
    floors:[
      floor('hall',[[0,279],[207,210],[796,210],[1000,279],[997,393],[839,452],[594,498],[405,498],[157,452],[0,393]]),
      floor('exit',[[408,475],[594,475],[594,540],[408,540]]),
    ],
    rails:[
      rail('back',[[51,272],[196,226],[282,216],[717,216],[804,226],[949,272]],34),
      rail('front-l',[[0,367],[116,423],[227,453],[387,489]],33),
      rail('front-r',[[613,489],[773,453],[884,423],[1000,367]],33),
      rail('stair-l',[[458,484],[448,540]],46),rail('stair-r',[[542,484],[552,540]],46),
    ],
    posts:[
      // School props sit on the three flush stone pads and at the sword stand.
      ...[400,500,600].map(x=>box('briars-'+x,42,x-45,221,x+45,245)),
      box('stand',54,260,382,300,392),
      box('chests',32,200,229,265,247),box('chest-r',27,799,236,853,258),
      box('back',37,808,266,842,282),box('vials',33,679,272,695,290),
      box('twig',29,656,285,677,298),
      block('log',31,[[695,279],[720,268],[729,277],[726,289],[694,290]]),
      box('stumps',23,844,290,868,299),
      block('thorns',110,[[708,307],[737,289],[759,281],[787,293],[806,309],[791,318],[761,326],[730,317]]),
      block('wood',36,[[876,297],[889,292],[931,311],[929,325],[908,327],[876,306]]),
      block('trunk',51,[[810,330],[830,319],[860,323],[867,334],[865,343],[846,346],[818,340],[810,338]]),
      box('sprout',49,664,354,683,367),box('rail',49,888,363,918,376),
      box('chips',10,719,363,750,371),box('kindling',9,835,380,851,388),
      box('short',36,782,373,821,386),box('bulbs',43,684,367,716,382),box('light-r',43,868,367,890,382),
      ...[0,1].flatMap(i=>{
        const x=a=>i?1000-a:a;
        return [
          box('wall-'+i,120,x(230),151,x(272),222),
          box('pylon-'+i,85,x(167),176,x(205),226),
          box('jars-'+i,29,x(146),226,x(179),246),box('side-'+i,46,x(104),221,x(158),263),
          box('box-'+i,59,x(0),264,x(56),353),box('crystal-'+i,55,x(34),301,x(82),327),
          box(i?'column-r':'columns',73,x(35),379,x(68),407),
          box('bars-'+i,26,x(85),398,x(108),415),
          box(i?'entry-r':'entry',77,x(114),419,x(149),447),
          box(i?'spire-r':'spires',76,x(223),438,x(276),471),
          box('gate-'+i,65,x(378),478,x(415),521),
          block(i?'horn-r':'horns',117,[[412,474],[452,474],[460,490],[449,540],[392,540]].map(([a,b])=>[x(a),b])),
        ];
      }),
    ],
  },
  lokan:{
    image:'img/rooms-wide/cyberhell-lokan-ice-v2.webp', bounds:[0,0,1000,535], foot:[5,2],
    frontVersion:1,layers:['north','east','ice-1','ice-2','ice-3','ice-4','ice-5',
      'post','bolt','near','bowls','horns','towers','lamps','links'],
    sloped:['ice-1','ice-2','ice-3','ice-4','ice-5'],
    fades:{'ice-1':'tall','ice-2':'tall','ice-3':'tall','ice-4':'tall','ice-5':'tall',
      north:'tall',east:'tall',post:'tall',near:'tall',bowls:'tall',towers:'tall',horns:'tall',lamps:'tall'},
    floors:[
      floor('hall',[[10,317],[106,236],[210,224],[796,224],[894,236],[990,317],[969,397],[862,423],
        [553,454],[446,454],[145,423],[31,397]]),
      floor('exit',[[408,414],[592,414],[592,540],[408,540]]),
    ],
    rails:[
      rail('back',[[16,317],[106,248],[201,242],[790,242],[894,248],[984,317]],49),
      rail('rim-l',[[6,372],[102,371],[106,416],[203,419],[330,432],[399,450]],33),
      rail('rim-r',[[601,450],[670,431],[750,425],[792,408],[849,415],[894,415],[898,371],[994,372]],33),
      rail('stair-l',[[455,449],[449,539]],56),rail('stair-r',[[545,449],[551,539]],56),
    ],
    posts:[
      box('cells',146,343,98,654,248),
      // Five different elevated plinths. The brass inlay between them and the posts is level.
      block('ice-1',24,[[684,320],[693,315],[703,319],[703,330],[692,333],[684,329]]),
      block('ice-2',33,[[710,318],[722,314],[735,318],[735,330],[722,333],[711,330]]),
      block('ice-3',46,[[743,316],[760,310],[773,315],[773,330],[753,334],[743,328]]),
      block('ice-4',58,[[780,316],[796,308],[817,314],[817,328],[800,335],[783,331]]),
      block('ice-5',91,[[824,315],[836,304],[858,298],[884,302],[895,315],[894,330],[881,340],
        [855,344],[831,339],[822,327]]),
      block('ledge-l',20,[[183,420],[330,433],[330,452],[183,452]]),
      block('ledge-r',20,[[670,432],[752,426],[793,410],[832,415],[832,452],[670,452]]),
      box('lamps',38,229,424,250,436),
      box('north',37,657,298,676,313),box('east',36,893,294,913,307),
      box('near',47,666,353,692,376),box('bolt',28,747,363,759,373),
      box('post',43,931,351,953,369),
      ...[0,1].flatMap(i=>{
        const x=a=>i?1000-a:a;
        return [
          box('edge-'+i,52,x(92),212,x(113),263),
          box('lamp-'+i,61,x(282),206,x(316),251),
          box('side-'+i,71,x(42),256,x(75),301),
          box('wall-'+i,119,x(0),312,x(43),368),
          box(i?'bowl-r':'bowls',79,x(26),394,x(71),474),
          box(i?'tower-r':'towers',57,x(182),i?409:422,x(206),433),
          box(i?'link-r':'links',41,x(315),421,x(342),450),
          block(i?'horn-r':'horns',122,[[398,440],[446,440],[455,483],[445,539],[398,539]].map(([a,b])=>[x(a),b])),
        ];
      }),
    ],
  },
  dab:{
    image:'img/rooms-wide/cyberhell-dab.webp', bounds:[0,0,1000,535], foot:[5,2],
    frontVersion:1,layers:['flags','dummy','rack','cases','pillars','posts','caps','horns'],
    fades:{flags:'tall',dummy:'tall',rack:'tall',pillars:'tall',posts:'tall',caps:'tall',horns:'tall'},
    sloped:['rack','dummy'],
    floors:[
      floor('court',[[0,317],[131,252],[869,252],[1000,316],[1000,425],[708,492],[294,492],[0,419]]),
      floor('exit',[[385,460],[615,460],[615,540],[385,540]]),
    ],
    rails:[
      rail('rear',[[0,321],[129,256],[871,256],[1000,322]],48),
      rail('left',[[0,389],[73,421],[187,443],[305,466],[383,473]],34),
      rail('right',[[617,473],[725,468],[863,445],[961,414],[1000,394]],34),
      rail('west-step',[[401,460],[391,540]],43),rail('east-step',[[599,460],[609,540]],43),
    ],
    posts:[
      box('training',65,256,380,304,392),
      // The painted circle is level with the floor. Only the post has a foot.
      block('dummy',90,[[785,331],[796,325],[817,325],[827,332],[827,341],[817,348],[793,348],[785,343]]),
      block('rack',77,[[847,282],[858,275],[876,278],[945,335],[946,355],[925,355],[918,343],[847,296]]),
      block('cases',44,[[897,363],[921,349],[965,347],[970,408],[939,405],[931,397],[912,398],[896,387]]),
      box('crate',34,907,356,938,381),box('tower',110,850,230,891,265),
      ...[0,1].flatMap(i=>{
        const x=a=>i?1000-a:a;
        return [
          box('back-'+i,53,x(315),240,x(337),262),
          block(i?'flag-r':'flags',180,[[24,320],[44,307],[62,309],[79,318],[60,339],[34,336]].map(([a,b])=>[x(a),b])),
          box(i?'pillar-r':'pillars',118,x(0),345,x(40),436),
          box(i?'post-r':'posts',64,x(70),409,x(102),449),
          box('chain-'+i,73,x(i?106:181),433,x(i?137:215),475),
          box(i?'cap-r':'caps',81,x(296),454,x(326),494),
          box(i?'horn-r':'horns',83,x(355),456,x(405),497),
        ];
      }),
      box('short-post',53,790,453,815,488),
    ],
  },
  lan:{
    image:'img/rooms-wide/cyberhell-lan.webp', bounds:[0,0,1000,535], foot:[5,2],
    frontVersion:1,layers:['bench','tools','west-wall','east-wall','forge','cart','stool','small-post','beasts',
      'nw','north','ne','prop','peg','west-rock','brace','east-rock','south','pebble','stone'],
    fades:{'west-wall':'tall','east-wall':'tall',forge:'tall',beasts:'tall',north:'tall','west-rock':'tall','east-rock':'tall',south:'tall',brace:'tall'},
    sloped:['bench','cart','nw','north','ne','prop','west-rock','brace','east-rock','south','pebble','stone'],
    floors:[
      floor('yard',[[10,295],[186,246],[823,246],[990,295],[995,381],[805,470],[174,470],[5,378]]),
      floor('exit',[[401,434],[599,434],[599,540],[401,540]]),
    ],
    rails:[
      rail('rear',[[0,317],[100,278],[184,256],[819,256],[904,276],[1000,320]],48),
      rail('west',[[0,351],[80,401],[147,431],[213,455],[345,456],[408,456]],25),
      rail('east',[[592,456],[789,455],[860,431],[938,396],[1000,356]],25),
      rail('stairs-w',[[459,439],[459,516],[428,540]],81),rail('stairs-e',[[541,439],[541,516],[572,540]],81),
    ],
    posts:[
      // The three soul pads are flush. Their lit side runners stand proud.
      ...[387,452,462,526,536,609].map((x,i)=>box('runner-'+i,28,x-2,249,x+2,274)),
      box('tools',61,224,237,268,261),box('pail',33,180,243,218,267),
      block('bench',32,[[121,267],[166,252],[174,275],[139,289],[120,286]]),
      box('stand',59,92,250,126,299),box('bin',24,80,294,106,320),
      block('west-wall',76,[[0,274],[101,223],[102,283],[45,330],[35,362],[0,367]]),
      block('east-wall',76,[[885,264],[951,237],[1000,298],[1000,371],[957,360],[950,334],[914,321]]),
      block('easel',54,[[798,234],[885,251],[885,282],[798,265]]),box('chest',30,956,342,985,364),box('kegs',34,723,241,789,264),
      box('forge',66,36,352,74,379),box('stool',23,72,359,88,385),
      block('cart',35,[[89,351],[114,344],[124,349],[124,364],[104,371],[89,366]]),
      box('small-post',31,84,385,108,397),
      // Individual trestles and cradles leave two entrances to the centre.
      block('nw',33,[[667,302],[692,291],[702,302],[680,316],[665,313]]),
      block('north',41,[[731,283],[742,278],[766,278],[778,286],[779,300],[751,307],[732,302]]),
      block('ne',33,[[817,302],[826,292],[843,299],[850,309],[837,314],[815,307]]),
      block('prop',23,[[856,317],[859,310],[873,312],[878,325],[860,325]]),
      box('peg',35,635,344,659,353),
      block('west-rock',41,[[671,335],[684,327],[705,327],[720,333],[720,344],[701,351],[671,347]]),
      block('brace',43,[[665,366],[689,357],[707,366],[708,376],[686,383],[665,373]]),
      block('east-rock',43,[[870,354],[883,346],[907,346],[920,354],[920,364],[896,370],[870,363]]),
      block('south',43,[[723,375],[738,367],[764,367],[778,374],[779,390],[749,396],[724,389]]),
      block('pebble',33,[[846,380],[855,374],[875,376],[878,389],[858,395],[846,391]]),
      block('stone',32,[[797,385],[807,379],[830,381],[833,395],[813,400],[798,396]]),
      ...[0,1].flatMap(i=>{
        const x=a=>i?1000-a:a;
        return [
          block('stringer-'+i,41,[[395,502],[460,502],[460,517],[428,540],[379,540]].map(([a,b])=>[x(a),b])),
          box('bowl-'+i,74,x(194),237,x(219),262),
          box('side-'+i,62,x(18),338,x(39),364),
          box('corner-'+i,50,x(48),381,x(75),427),
          box('lower-'+i,62,x(127),411,x(154),463),
          box('cap-'+i,35,x(201),445,x(219),490),box('bolt-'+i,34,x(334),446,x(353),487),
          block(i?'beast-r':'beasts',108,[[379,445],[392,434],[453,434],[461,440],[460,508],[392,508]].map(([a,b])=>[x(a),b])),
        ];
      }),
    ],
  },
  krajok:{
    image:'img/rooms-wide/cyberhell-krajok.webp?v=20261018-n1b', bounds:[0,0,1000,535], foot:[5,2],
    frontVersion:1,layers:['shards','portal','gateposts','diagonal','bridge','basins','lamps','sides','outer','tips','horns'],
    fades:{portal:'tall',gateposts:'tall',basins:'tall',sides:'tall',outer:'tall',tips:'tall',horns:'tall'},
    floors:[
      floor('gallery',[[4,433],[132,318],[216,280],[241,229],[325,186],[674,186],[776,212],
        [820,296],[878,322],[1003,430],[1003,492],[797,534],[600,482],[385,482],[191,534],[4,475]]),
      floor('doorway',[[812,155],[892,155],[892,237],[774,237],[701,268],[701,215]]),
      floor('stairs',[[380,451],[620,451],[620,540],[380,540]]),
    ],
    rails:[
      rail('rear',[[225,249],[278,246],[295,221],[319,206],[361,191],[405,213],
        [464,213],[500,220],[541,213],[597,213],[636,192],[678,205],[700,202],[744,197],[806,168]],60),
      rail('threshold',[[804,169],[834,164],[870,164],[895,170]],105),
      rail('chain',[[777,227],[837,242],[895,241]],34),
      rail('left',[[0,440],[41,393],[95,367],[134,325],[213,305],[246,244]],46),
      rail('right',[[764,245],[793,304],[863,323],[926,366],[1000,426]],46),
      rail('front-l',[[0,439],[95,476],[175,516],[193,517],[323,475]],32),
      rail('front-r',[[677,475],[807,517],[825,516],[905,476],[1000,439]],32),
      rail('stair-w',[[396,464],[381,539]],55),rail('stair-e',[[604,464],[619,539]],55),
    ],
    posts:[
      box('basins',108,75,291,139,316),box('basin-r',108,885,226,947,271),
      box('portal',164,871,95,909,175),box('door-jamb',164,795,89,832,174),
      box('diagonal',41,205,283,223,311),box('inner-r',41,777,283,795,311),
      box('bridge',35,803,229,819,249),
      box('dais',68,392,125,606,210),
      // The three violet discs are level. Only the raised crystals block feet.
      ...[391,500,609].map(x=>box(x===500?'shards':'shard-'+x,24,x-5,239,x+5,248)),
      block('lens',97,LENS_HOLE.map(([x,y])=>[Math.round(x*1000),Math.round(y*535)])),
      block('mirror',72,Array.from({length:32},(_,i)=>{
        const angle=i*Math.PI/16;
        return [Math.round((MIRROR_FOOT[0]+.0375*Math.cos(angle))*1000),
          Math.round((MIRROR_FOOT[1]+.032*Math.sin(angle))*535)];
      })),
      ...[0,1].flatMap(i=>{
        const x=a=>i?1000-a:a;
        return [
          box(i?'gatepost-r':'gateposts',91,x(218),224,x(248),254),
          box(i?'lamp-r':'lamps',48,x(321),248,x(343),264),
          box('glass-'+i,125,x(270),153,x(327),209),
          block('step-'+i,20,[[266,211],[302,211],[325,223],[325,231],[295,231],[277,224]].map(([a,b])=>[x(a),b])),
          block(i?'side-r':'sides',82,[[175,297],[203,288],[223,291],[213,319],[177,323]].map(([a,b])=>[x(a),b])),
          box(i?'outer-r':'outer',100,x(0),412,x(42),472),
          box(i?'tip-r':'tips',78,x(160),490,x(206),540),
          box('point-'+i,40,x(81),461,x(100),500),box('knob-'+i,32,x(248),483,x(268),531),
          block(i?'horn-r':'horns',128,[[316,463],[327,455],[393,455],[396,471],[385,540],[343,540],[343,484],[314,475]].map(([a,b])=>[x(a),b])),
        ];
      }),
      block('west-rail',43,[[111,307],[201,261],[239,218],[235,267],[213,310],[126,330]]),
      block('east-rail',43,[[758,235],[781,241],[806,295],[789,304],[765,260]]),
    ],
  },
  sawan:{
    image:'img/rooms-wide/cyberhell-sawan.webp', bounds:[0,0,1000,535], foot:[5,2],
    frontVersion:1,layers:['pads','platform','lotus','plum','blossom','lanterns','light','trees','dragons','pillar','posts'],
    sloped:['platform'],
    fades:{lotus:'tall',plum:'tree',blossom:'tree',light:'tall',trees:'tree',dragons:'tall',pillar:'tall',lanterns:'tall'},
    floors:[
      floor('court',[[8,367],[126,277],[257,232],[823,232],[990,329],[999,378],[855,441],
        [211,441],[74,399]]),
      floor('threshold',[[386,214],[481,213],[482,189],[579,189],[581,213],[680,214],[680,246],[386,246]]),
      floor('entry',[[430,416],[628,416],[628,539],[430,539]]),
    ],
    rails:[
      rail('rear',[[12,367],[126,291],[219,266],[264,243],[377,243],[412,219],[481,219],
        [489,197],[572,197],[581,219],[650,219],[682,243],[815,243],[985,337]],49),
      rail('left',[[0,367],[95,379],[162,415],[223,432],[369,436],[409,439]],42),
      rail('right',[[665,436],[856,436],[941,389],[992,388]],42),
      rail('stair-w',[[461,452],[467,540]],70),rail('stair-e',[[596,452],[590,540]],70),
    ],
    posts:[
      box('lamp-left',37,116,278,141,297),box('lamp-arch',45,198,246,226,271),
      box('gold',46,291,224,312,246),box('gold-east',46,746,224,770,246),
      box('bonsai',74,348,202,389,236),box('bonsai-r',86,672,202,714,236),
      ...[392,463,495,566,598,670].map((x,i)=>box(i?'pad-'+i:'pads',26,x-5,268,x+5,277)),
      ...[405,462,500,560,600,658].map(x=>box('finial-'+x,12,x-3,246,x+3,254)),
      // The arch, cushion and two pots stand on the same raised terrace.
      block('platform',27,[[765,314],[802,295],[880,294],[935,312],[953,335],[953,351],
        [911,377],[855,372],[774,349]]),
      box('lotus',134,816,291,895,333),box('plum',53,787,299,813,313),box('blossom',61,902,316,932,338),
      box('lanterns',45,769,310,785,324),box('lamp-front',46,898,359,919,378),
      box('light',37,747,316,761,327),
      box('trees',86,942,384,1000,483),box('tree-w',86,0,383,98,486),
      box('pillar',80,826,423,860,517),box('post-lamp',58,889,404,912,448),
      box('post-light',56,185,411,213,457),box('post-low',48,39,369,59,407),
      box('sill',22,216,431,375,464),
      box('post-west',31,90,374,115,419),box('post-e',39,157,399,181,433),
      box('posts',33,288,426,311,472),box('guard-l',39,354,425,376,473),
      box('guard-r',39,681,425,704,473),box('post-east',34,740,426,761,472),
      box('dragons',116,373,426,439,543),box('dragon-r',116,619,426,685,543),
      box('step-w',59,438,437,463,542),box('step-e',59,595,437,620,542),
    ],
  },
  tea:{
    image:'img/tea-cyberhell-recovery.webp', bounds:[0,0,1000,535], foot:[5,2],
    frontVersion:1,layers:['lantern','vase','rear','bed','table','west-seat','east-seat','seat','columns','posts','lamps'],
    sloped:['bed','table','west-seat','east-seat','seat','rear'],
    fades:{lantern:'tall',vase:'tree',bed:'tall',columns:'tall',posts:'tall',lamps:'tall'},
    floors:[
      floor('deck',[[52,230],[469,115],[953,233],[979,259],[957,307],[851,389],
        [658,405],[567,426],[422,426],[276,398],[163,370],[62,281]]),
      floor('stairs',[[339,397],[661,397],[661,541],[339,541]]),
    ],
    rails:[
      rail('rear',[[60,248],[225,206],[390,154],[459,133],[511,134],[677,167],[854,206],[984,242]],48),
      rail('west',[[61,248],[116,305],[192,357],[226,389],[399,407],[433,418]],71),
      rail('east',[[567,418],[611,406],[818,394],[858,368],[959,286]],71),
      rail('steps-l',[[431,415],[413,482],[360,499],[339,544]],46),rail('steps-r',[[569,415],[587,482],[640,499],[661,544]],46),
    ],
    posts:[
      box('column-rear',220,354,136,399,170),box('corner',203,470,100,508,149),
      box('far-east',214,802,158,844,216),box('pot',96,322,150,369,176),box('jar',69,497,116,538,147),
      box('lantern',64,431,149,479,166),box('lantern-r',66,834,218,870,241),
      box('vase',89,872,217,910,241),
      block('bed',90,[[495,182],[581,149],[818,199],[818,236],[736,270],[495,211]]),
      block('rear',24,[[342,218],[385,208],[430,218],[430,228],[387,241],[345,231]]),
      block('table',77,[[255,232],[343,201],[407,218],[407,241],[320,273],[255,255]]),
      block('west-seat',22,[[210,243],[240,233],[270,245],[269,253],[239,261],[210,252]]),
      block('east-seat',22,[[382,253],[411,238],[443,250],[443,259],[413,269],[381,260]]),
      block('seat',25,[[321,274],[355,261],[386,271],[386,280],[353,293],[321,281]]),
      box('columns',222,187,198,239,223),box('column-r',235,951,240,1001,296),
      box('pillar',93,45,235,76,295),box('edge',89,942,278,984,337),
      box('posts',99,174,352,217,439),box('post-r',94,806,375,860,449),
      box('rail-l',81,105,292,136,359),box('rail-r',81,880,333,912,399),
      box('lamps',91,336,401,393,473),box('lamp-r',92,608,401,666,473),
      block('parapet-w',75,[[103,299],[224,388],[391,401],[433,420],[407,492],[103,499]]),
      block('parapet-e',75,[[567,420],[607,405],[836,391],[863,370],[865,500],[590,500]]),
    ],
  },
  canteen:{
    image:'img/food-art/interior-cyberhell-v1.webp', bounds:[0,0,1000,535], foot:[5,2],
    frontVersion:1,layers:['kitchen','counter','prep','column','cask','barrel','posts'],
    fades:{front:'tall',counter:'tall',prep:'tall',column:'tall',posts:'tall'},sloped:['counter','prep'],
    floors:[
      floor('terrace',[[36,277],[301,202],[372,181],[463,191],[547,198],[772,253],
        [861,293],[879,345],[851,392],[713,483],[525,579],[334,475],[166,368]]),
      floor('stairs',[[711,456],[845,377],[976,540],[792,540]]),
    ],
    rails:[
      rail('west',[[36,277],[139,252],[283,208],[318,204]],44),
      rail('front-l',[[36,275],[166,350],[334,451],[525,566]],49),
      rail('front-r',[[525,567],[713,474]],49),
      rail('stairs-l',[[712,466],[792,540]],52),rail('stairs-r',[[854,383],[970,540]],52),
    ],
    posts:[
      box('pillar',156,293,165,335,212),box('shelf',118,335,145,375,198),
      box('kitchen',59,558,155,635,221),
      block('counter',68,[[382,209],[434,222],[522,241],[637,275],[686,290],
        [742,264],[772,273],[772,320],[734,335],[684,319],[657,311],[645,307],
        [571,283],[501,259],[445,239],[430,240],[407,234],[382,226]]),
      block('prep',59,[[752,224],[865,238],[865,291],[841,304],[761,275]]),
      box('column',193,862,286,905,338),box('cask',36,807,292,838,311),
      box('barrel',28,851,292,866,314),
      ...[[36,268],[166,344],[334,445],[525,550],[713,462],[865,376],[802,529],[945,476]].map(([x,y],i)=>
        box(i===3?'posts':'finial-'+i,81,x-14,y,x+14,y+36)),
      block('terrace-face',49,[[36,275],[166,350],[334,451],[525,566],[36,566]]),
      block('stair-face',52,[[525,567],[713,474],[713,466],[792,540],[792,567]]),
    ],
  },
};

export const in2Rooms={dab,lokan,ngiw,lan,sawan,tarang,krajok,tea};
export const allRooms={...rooms,...in2Rooms};
export function roomCuts(key,zone='th') {
  const {layers,frontVersion,versions={}}=(zone==='cyberhell'?cyberhellRooms:zone==='west'?westRooms:zone==='asia'?asiaRooms:allRooms)[key];
  return Object.fromEntries(['front',...layers].map(id=>[
    id,'img/rooms-wide/'+zone+'-'+key+'-'+id+'-v'+(id==='front'?frontVersion:versions[id]??1)+'.webp',
  ]));
}
