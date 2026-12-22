import {floor,rail,pillar} from './parts.js';

export const dock={
  bounds:[720,760,1000,920],
  replace:['landing-near-rail'],
  floors:[
    floor('dock-flight',[[767,765],[910,765],[915,840],[773,840]]),
    floor('wharf',[[741,858],[773,833],[915,831],[977,870],[823,911],[742,875]])
  ],
  rails:[
    rail('dock-west',[[767,790],[774,833]],[16,24]),
    rail('dock-east',[[910,790],[916,833]],[16,24]),
    rail('dock-back-left',[[741,854],[774,833]],20),
    rail('dock-back-right',[[915,835],[977,867]],[17,15]),
    rail('dock-left',[[741,870],[789,894],[823,910]],23),
    rail('dock-front',[[823,910],[904,890],[977,873]],24)
  ],
  posts:[
    pillar('dock-west-top',767,791,13,25,18),
    pillar('dock-east-top',910,792,12,26,21),
    pillar('dock-west-base',774,833,9,20),
    pillar('dock-east-base',915,835,9,22),
    pillar('dock-fire',741,869,14,33,22),
    pillar('dock-corner',823,913,15,29,24),
    pillar('dock-cap',977,874,12,26)
  ]
};
