import {floor,rail,pillar} from './parts.js';

export const west={
  bounds:[260,350,680,650],
  buildings:['rest-pavilion','rest-pavilion-front'],
  replace:['west-stairs-newel-front','western-terrace-rail','western-terrace-end-rail','west-falls-far-railing'],
  floors:[
    floor('upper-flight',[[356,358],[497,378],[485,414],[445,449],[331,423]]),
    floor('west-court',[[273,454],[307,430],[334,416],[449,442],[524,490],[510,496],[386,528],[308,478]]),
    floor('lower-flight',[[385,497],[519,488],[550,534],[420,570]]),
    floor('rest-landing',[[412,553],[537,518],[549,533],[593,557],[637,574],[609,590],[584,638],[501,614],[418,578]])
  ],
  rails:[
    rail('upper-west',[[273,456],[290,441],[307,434],[335,421],[352,385]],[19,19,19,19,25]),
    rail('upper-east',[[454,454],[495,404]],23),
    rail('terrace-rim',[[273,454],[308,478],[350,500],[386,524]],[19,19,20,25]),
    rail('terrace-falls',[[454,454],[489,469],[524,491]],18),
    rail('lower-west',[[386,524],[419,573]],28),
    rail('lower-east',[[524,491],[549,534]],21),
    rail('rest-rim',[[419,573],[448,588],[501,613],[546,630],[583,640]],19),
    rail('rest-falls',[[549,534],[593,557],[639,574]],18)
  ],
  posts:[
    pillar('upper-west-fire',352,376,15,26,22),
    pillar('upper-east-fire',495,407,17,31,25),
    pillar('upper-west-cap',307,430,14,25),
    pillar('upper-east-cap',454,454,13,26),
    pillar('terrace-cap',273,454,9,15),
    pillar('terrace-fire',308,479,14,24,22),
    pillar('lower-fire',386,526,14,30,21),
    pillar('lower-cap',524,491,13,25),
    pillar('lower-west-cap',419,574,13,24),
    pillar('lower-east-cap',549,534,10,20),
    pillar('falls-fire',593,558,14,23,22),
    pillar('rest-fire',501,614,14,28,19),
    pillar('rest-end',583,639,10,21),
    // The rest pavilion exists only in two separate painted layers. Retain
    // their open doorway and benches, with collision only at the four piers.
    {id:'rest-roof',at:[569,574],rings:[],structureOnly:true,eaves:[
      [[-56,44],[-12,70],[8,89],[29,93],[55,52],[3,34]],
      [[-56,44],[-22,68],[3,34]],[[3,34],[29,93],[55,52]]
    ]},
    ...[[528,580],[557,563],[571,589],[607,575]].map(([x,y],i)=>({
      id:'rest-pier-'+i,at:[x,y],rings:[[0,5,3],[15,5,3],[16,3,2],[49,3,2]],structureOnly:true
    }))
  ]
};
