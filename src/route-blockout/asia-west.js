// B23a. Coordinates are deck units (3 source pixels). The two banks end
// independently at the hand-off to the original east mask.
import {floor,rail} from './parts.js';

const roadBack=[[268,164],[302,185],[341,190],[368,196],[390,204],[416,228],[423,234],[429,254],
  [437,265],[490,274],[544,286],[567,297],[583,307],[599,336],[633,357],[654,370],[686,394],[710,394],[735,391]];
const roadFront=[[110,192],[114,210],[126,226],[143,243],[162,249],[185,257],[224,270],[271,281],
  [313,299],[326,316],[351,345],[380,352],[401,358],[426,364],[454,374],[478,391],[498,405],
  [520,420],[553,439],[595,457]];
const junctionFront=[[639,463],[654,469],[686,474],[714,474],[749,469],[780,461],[808,452]];
const stairBack=[[735,391],[760,375],[783,358],[793,356]];
const stairFront=[[808,452],[839,425],[864,408],[870,407]];
const landingBack=[[842,340],[853,330],[863,313],[870,310]];
const pierBack=[[655,215],[674,223],[697,235],[724,252],[748,269],[772,288],[796,309],[827,332],[842,340]];
const pierFront=[[622,227],[642,236],[668,248],[698,265],[727,284],[755,306],[793,339]];
const restBack=[[267,415],[286,422],[302,432],[320,443],[339,461],[360,475],[382,487],[405,494],
  [423,492],[438,485],[459,476],[477,473],[494,474],[515,479],[529,484],[544,490],[558,489],[577,479],[595,457]];
const restFront=[[224,429],[240,437],[263,446],[280,450],[293,457],[304,467],[327,486],[353,500],[377,508],
  [392,512],[413,515],[439,507],[461,498],[482,495],[504,498],[528,507],[549,512],[565,510],[582,502],
  [607,490],[624,478],[639,463]];
const fallsBack=[[723,700],[754,677],[783,665],[815,655],[835,648],[858,643],[870,643]];
const fallsFront=[[723,700],[738,724],[759,745],[799,759],[834,765],[870,766]];

// The top of the plinth is wider than the shaft. Keep the fire separate
// from the stone so only the illuminated core of the flame clips a sprite.
function fire(id,x,y,w=14,h=27){
  return {id,at:[x,y],flame:h+3,rings:[[0,w,4],[5,w,4],[6,w-2,3],[h-4,w-2,3],
    [h-4,w,3],[h,w,3],[h,7,2],[h+5,7,2],[h+12,5,1],[h+21,1,0]]};
}
function post(id,x,y,w,h){
  return {id,at:[x,y],rings:[[0,w,2],[4,w,2],[5,w*.78,2],[h-3,w*.78,1],[h-3,w,1],[h,w,1]]};
}
function lantern(id,x,y,w,h){
  return {id,at:[x,y],rings:[[0,w,2],[h-13,w,2],[h-12,w+1,2],[h-11,w*.72,1],
    [h-4,w*.72,1],[h-4,w+1,1],[h,w*.3,1]]};
}
function roof(id,depth,outline){
  return {id,at:[0,depth],rings:[],eaves:[outline.map(([x,y])=>[x,depth-y])]};
}
const balusters=(name,points,w,h)=>points.map(([x,y],i)=>post(name+'-'+(i+1),x,y,w,h));

export const asiaWest={
  bounds:[0,0,870,790],foot:[6,3],
  // Both legacy crops include bits of pavement around the flames.
  backdrop:['stair-post','snow-fir-bend'],
  floors:[
    floor('asia-gate',[[115,193],[119,157],[148,144],[194,140],[238,148],[268,159],[291,208],[167,223]]),
    floor('procession',[...roadFront,...junctionFront,[807,416],[735,391],
      ...roadBack.slice(0,-1).toReversed(),[234,157],[150,167]]),
    floor('stair-flight',[...stairBack,[858,380],[864,408],...stairFront.slice(0,2).toReversed(),[730,413]]),
    floor('upper-landing',[[790,360],[799,333],[842,340],...landingBack.slice(1),[870,401],[864,408],[818,403]]),
    floor('pier-ramp',[...pierFront,[800,356],[842,355],...pierBack.toReversed()]),
    floor('boat-house',[[604,220],[607,210],[627,201],[648,189],[666,183],[677,192],[655,215],[640,224],[622,227]]),
    floor('rest-steps',[[216,412],[242,405],[268,415],[271,439],[225,427]]),
    floor('rest-path',[...restFront,[646,442],[590,438],...restBack.toReversed()]),
    floor('falls-court',[...fallsBack,[870,754],[860,760],...fallsFront.slice(1,-1).toReversed()])
  ],
  rails:[
    rail('gate-back',[[119,159],[149,144],[194,140],[238,148],[268,163]],10),
    rail('road-back',roadBack,14),rail('road-front',roadFront,14),
    rail('junction-front',junctionFront,13),rail('stair-back',stairBack,15),
    rail('stair-front',stairFront,17),rail('landing-back',landingBack,14),
    rail('pier-back',pierBack,14),rail('pier-front',pierFront,14),
    rail('pier-deck-edge',[[663,197],[685,190]],12),
    rail('rest-back',restBack,10),
    rail('rest-front',restFront.slice(0,10),9),
    rail('bridge-left-lip',restFront.slice(9,12),1),
    rail('bridge-arch',restFront.slice(11,16),12),
    rail('bridge-right-lip',restFront.slice(15,19),1),
    rail('rest-rise',restFront.slice(18),10),
    rail('falls-back',fallsBack,14),rail('falls-front',fallsFront,14)
  ],
  posts:[
    roof('gate-eaves',170,[[85,112],[104,105],[134,104],[125,80],[141,72],[132,64],[151,60],[163,47],
      [201,45],[217,61],[235,60],[226,75],[242,85],[240,99],[280,104],[271,116],[227,122],
      [209,122],[203,113],[174,115],[164,129],[137,132],[97,137]]),
    post('gate-west',158,166,12,54),post('gate-east',216,160,14,56),
    ...balusters('gate-wing',[[108,170],[139,164],[239,159],[263,151]],5,37),
    roof('gate-maple',213,[[94,169],[102,173],[107,184],[100,189],[105,199],[106,208],[98,212],[92,190]]),
    fire('gate-bowl',117,192,12,26),post('gate-lamp',269,164,8,22),
    fire('back-maple',303,185,13),fire('back-turn',417,229,13),post('back-corner',436,265,9,20),
    fire('back-falls',599,337),fire('back-stair',686,392),fire('stair-west',735,394,13,25),
    fire('stair-north',793,358,12,26),fire('stair-south',809,456,15,28),fire('stair-east',864,411,16,26),
    fire('front-gate',144,244,14,26),fire('front-court',224,271,15,27),fire('front-turn',314,300,16,28),
    fire('front-falls',352,346,14,26),fire('front-mid',454,375,15,28),fire('front-fork',553,440,15,28),
    fire('front-junction',749,472,14,25),
    ...balusters('road-near',[[114,210],[123,224],[162,250],[185,258],[271,281],[326,317],
      [380,353],[401,359],[426,365],[478,392],[498,406],[520,421],[654,470],[686,475],[714,475],[780,462]],5,17),
    ...balusters('road-far',[[286,175],[314,187],[341,191],[368,197],[390,205],[424,245],[464,270],
      [492,275],[521,282],[544,287],[567,298],[583,308],[610,343],[633,358],[654,371],[710,394],[760,376],[839,426]],4,17),
    fire('landing-bowl',842,339,10,21),post('landing-cap',853,331,5,22),
    roof('pier-eaves',218,[[552,172],[572,147],[606,157],[637,141],[657,136],[678,149],
      [670,160],[647,165],[641,182],[598,191],[560,181]]),
    {id:'boat-wall',footprint:[[562,194],[627,181],[627,201],[599,214],[562,204]],extrude:20},
    post('boat-pier',610,212,3,29),post('boat-oar',611,219,2,18),
    post('rear-pier',651,181,2,22),post('pier-wall-cap',684,190,5,15),post('boat-door',632,204,3,23),post('pier-corner',664,187,3,28),
    roof('hanging-lamp',203,[[637,179],[642,179],[644,188],[641,194],[640,200],[639,194],[635,190],[635,185]]),
    lantern('pier-lamp-near',622,228,6,21),lantern('pier-lamp-far',655,215,5,20),
    ...[[642,237],[668,249],[698,266],[727,285],[755,307],[793,340],
      [674,224],[697,236],[724,253],[748,270],[772,289],[796,310],[827,333]]
      .map(([x,y],i)=>({id:'pier-finial-'+(i+1),at:[x,y],
        rings:[[0,5,2],[3,5,2],[4,3,1],[13,3,1],[14,4,1],[15,4,1],
          [15,2,1],[17,3,1],[19,2,1],[20,0,0]]})),
    roof('rest-eaves',415,[[181,367],[197,370],[201,352],[227,349],[242,365],[259,362],[253,374],[203,386],[185,378]]),
    post('rest-bench',216,405,14,10),post('rest-west',204,414,4,34),post('rest-east',246,407,4,33),
    lantern('rest-hanging-west',185,393,3,13),lantern('rest-hanging-east',252,389,3,14),
    roof('flower-west',421,[[170,405],[175,398],[185,395],[196,401],[193,410],[188,412],[188,421],[182,421],[181,413],[171,410]]),
    roof('flower-east',417,[[256,402],[258,397],[266,392],[276,396],[274,405],[267,408],[262,406]]),
    lantern('rest-stair',224,425,3,14),lantern('rest-flower',267,416,6,23),
    lantern('rest-west-lamp',263,446,4,17),lantern('rest-turn-lamp',304,467,5,19),
    lantern('rest-bank',302,433,4,20),lantern('rest-bend',339,462,4,22),lantern('rest-water',392,512,4,22),
    lantern('bridge-back-left',438,484,6,29),lantern('bridge-back-right',515,479,6,24),
    lantern('bridge-front-left',439,507,9,38),lantern('bridge-front-right',528,507,8,37),
    lantern('fork-left',595,458,8,20),lantern('fork-right',639,464,8,22),
    ...balusters('rest-near',[[327,485],[353,499],[582,502],[607,490],[624,478]],3,13),
    ...balusters('rest-far',[[360,475],[382,487],[405,494],[558,489],[577,479]],3,13),
    fire('falls-west',723,700,17,31),fire('falls-south',759,746,17,31),// The eastern shoulder of this bowl is behind the cave threshold.
    {...fire('falls-cave',858,648,13,25),footprint:[[845,646],[855,642],[862,643],[860,647],[853,650]]},
    ...balusters('falls-near',[[738,725],[799,760],[834,766],[868,766]],5,20),
    ...balusters('falls-far',[[754,677],[783,665],[815,655],[835,648]],5,18)
  ]
};
