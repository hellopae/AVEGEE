// Survey grids in picture space. The walk surface follows the projected
// steps, so a change of elevation doesn't move an actor's painted feet.
// Only the baker needs the mesh. The art already supplies the silhouettes.
import {floor,rail,pillar} from './parts.js';

function block(id,h,footprint) {
  return {id,footprint,extrude:h};
}
function box(id,h,l,t,r,b) {
  return block(id,h,[[l,t],[r,t],[r,b],[l,b]]);
}

const krata={
  frontAt:'naga-397', frontVersion:2, layers:['jars','forge','shed'],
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
  frontAt:'front-0', frontVersion:1, layers:['desk'],
  image:'img/rooms-wide/th-sala.webp', bounds:[0,0,1000,535], foot:[5,2],
  floors:[
    floor('hall',[[33,382],[137,262],[229,202],[771,202],[863,262],[967,382],
      [966,411],[874,446],[126,446],[34,411]]),
    floor('steps',[[427,427],[573,427],[583,540],[417,540]]),
  ],
  rails:[
    rail('left',[[32,411],[126,446],[414,446]],23),
    rail('right',[[586,446],[874,446],[968,411]],23),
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
  // The back rail and the outer stair rail share the front cutout.
  // They are behind the aisle. Retain only the near edge and finials.
  frontClip:[[0,160],[39,160],[39,207],[124,258],[136,230],[151,248],
    [170,265],[695,265],[695,468],[0,468]],
  frontVersion:2, layers:['kitchen','shelf','counter-1','counter-2','counter-3','counter-4','counter-5'],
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

export const rooms={krata,sala,canteen};
export function roomCuts(key) {
  const {layers,frontVersion}=rooms[key];
  return Object.fromEntries(['front',...layers].map(id=>[
    id,'img/rooms-wide/th-'+key+'-'+id+'-v'+(id==='front'?frontVersion:1)+'.webp',
  ]));
}
