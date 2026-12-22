import {floor,rail,pillar} from './parts.js';

export const pool={
  bounds:[450,180,780,450],
  replace:['pool-pavilion-front','pool-rail-west-span-front','pool-road-rail-front'],
  floors:[
    floor('pond-road',[[447,284],[485,297],[547,335],[616,363],[661,370],[710,370],[780,357],
      [780,433],[688,443],[612,443],[567,437],[494,407],[475,395],[450,379],[430,337]])
  ],
  rails:[
    rail('pond-west-far',[[449,286],[485,300],[516,312],[547,330],[582,349],[616,362]],[18,19,21,19,19,20]),
    rail('pond-far',[[616,362],[657,369],[695,370],[740,367],[780,357]],17),
    rail('pond-west-near',[[495,408],[532,420],[569,433]],19),
    rail('pond-near',[[569,433],[612,439],[667,441],[696,440],[736,436],[780,432.2]],17)
  ],
  posts:[
    pillar('pond-west-fire',547,334,13,27,21),
    pillar('pond-west-cap',616,363,11,24),
    pillar('pond-far-fire',740,367,12,22,23),
    pillar('pond-near-cap',569,434,12,24),
    pillar('pond-near-fire',736,437,13,26,23),
    // Detached island, no bridge or walkable surface in the source.
    {id:'island-pavilion',at:[611,294],rings:[
      [0,36,6],[16,37,9],[21,37,6],[22,32,5],[51,32,5],[56,42,4],
      [66,48,2],[64,30,2],[77,30,2],[84,13,2],[92,12,1],[96,4,1],[113,0,0]
    ]}
  ]
};
