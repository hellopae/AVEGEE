import {floor,rail,pillar} from './parts.js';

// The east pier continues below the deck. Only its section at deck level
// blocks the road. The back tower is smaller in the painted perspective.
function tower(id,x,y,s,drop){
  const rings=[[-drop,22,6],[0,22,6],[14,22,6],[16,26,6],[20,26,6],
    [20,22,5],[32,22,5],[34,26,5],[38,26,4],[38,18,5],[54,18,5],
    [57,21,4],[65,28,2],[65,17,2],[68,12,2],[75,9,2],[79,15,2],
    [80,6,1],[84,4,1],[88,5,1],[95,2,1],[105,0,0]];
  return {id,at:[x,y],goldFrom:52*s,rings:rings.map(r=>r.map(n=>n*s)),
    eaves:[-1,1].flatMap(sign=>[[[28,64],[27,73],[25,68],[18,66]],
      [[15,79],[16,85],[13,81],[8,80]]].map(face=>face.map(([u,h])=>[u*s*sign,h*s])))};
}

export const east={
  bounds:[1150,290,1540,640],
  replace:['west-bridge-pier','east-bridge-pier-front','bridge-near-rail'],
  floors:[
    floor('east-deck',[[1150,345],[1249,389],[1342,435],[1367,508],[1295,480],
      [1258,446],[1190,419],[1150,402]]),
    floor('east-bend',[[1300,423],[1340,437],[1444,479],[1490,505],[1515,540],
      [1490,592],[1400,620],[1310,646],[1316,557],[1365,524],[1361,508],[1314,487]])
  ],
  rails:[
    rail('east-deck-back',[[1150,345],[1160,353],[1194,367],[1216,375],
      [1249,389],[1309,418],[1342,435]],[11.5,15,15,15,15,16,16]),
    rail('east-deck-front',[[1150,401.5],[1189,418],[1235,438],[1264,451]],19),
    rail('east-inner',[[1299,486],[1324,497],[1350,510],[1364,520]],[21,20,18,18]),
    rail('east-back',[[1342,437],[1380,453],[1407,464],[1444,479],[1471,494],
      [1490,507],[1504,521],[1515,539]],[18,20,21,18,19,19,20,20]),
    rail('east-outer',[[1399,619],[1429,610],[1460,600],[1490,586],[1503,575],
      [1511,565],[1516,554]],18)
  ],
  posts:[
    pillar('east-back-fire',1161,352,15,29,24),
    pillar('east-back-cap',1249,391,7,18),
    pillar('east-front-cap',1175,411,6,20),
    pillar('east-front-post',1210,428,6,21),
    tower('east-tower',1283,469,1,51),
    tower('east-watch',1341,435,.84,2),
    pillar('east-bend-fire',1444,478,12,24,21),
    pillar('east-end-fire',1515,541,12,23,22),
    pillar('east-outer-cap',1490,590,11,23),
    pillar('east-inner-fire',1364,523,12,24,21)
  ]
};
