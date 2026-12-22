import {floor,rail,pillar} from './parts.js';

export const middle={
  bounds:[940,490,1430,740],
  floors:[
    floor('return-road',[[1019,642],[1059,628],[1120,613],[1230,589],[1324,559],[1367,522],
      [1427,548],[1409,616],[1328,644],[1268,657],[1180,679],[1109,699],[1089,694]]),
    floor('court-flight',[[959,674],[1020,641],[1112,691],[1074,734],[958,716]])
  ],
  rails:[
    rail('return-bend',[[1324,558],[1347,545],[1364,533]],20),
    // On the uphill side of the return, the base is flush with the
    // traced sort line. The two-unit lip projects over the paving.
    {...rail('return-far',[[1020,642],[1059,628],[1120,613],[1162,604],[1194,597],
      [1230,589],[1294,569],[1324,558]],[21,20,20,21,22,22,20,21]),frontOverhang:2},
    rail('return-near',[[1109,700],[1143,689],[1180,679],[1228,666],[1270,656],
      [1328,642],[1364,632],[1399,619]],[23,23,23,20,20,20,20,19]),
    rail('return-west',[[960,674],[992,656],[1020,641]],21),
    rail('return-east',[[1078,733],[1109,700]],29)
  ],
  posts:[
    pillar('return-far-fire',1324,557,12,24,21),
    pillar('return-far-post',1230,589,10,25),
    pillar('return-fire',1120,613,12,26,22),
    pillar('return-near-fire',1399,619,13,24,23),
    pillar('return-cap',1328,644,10,22),
    pillar('return-mid',1270,658,11,22),
    pillar('return-low',1180,680,11,24),
    pillar('return-west-top',1020,642,13,28,21),
    pillar('return-west-base',960,673,11,24),
    pillar('return-east-top',1109,698,12,25,22),
    pillar('return-east-base',1078,730,13,26)
  ]
};
