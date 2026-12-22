// BP1. World units, half-open tile bounds. Ground (gx, gy, h) projects
// to (gx, gy - h). The deck is the local zero, below it h is negative.
import {thaiTips,thaiRims,thaiCaps,thaiProfiles} from './rail-profiles.js';
export const junction = {
  tips:thaiTips,rims:thaiRims,caps:thaiCaps,profiles:thaiProfiles,
  bounds: [780, 230, 1150, 470],
  clip:['pool-road-rail-front','west-bridge-pier','bridge-near-rail'],
  foot: [6, 3],
  floors: [
    {id:'causeway', height:0, polygon:[
      [780,357],[813,350],[848,337],[875,324],[927,294],[956,278],
      [959,260],[920,230],[1057,230],[1070,250],[1067,279],[1058,296],
      [1040,310],[1000,332],[991,355],[950,378],[900,401],[850,420],[780,429]
    ]},
    {id:'bridge', height:0, polygon:[
      [991,300],[1031,292],[1040,312],[1071,315],[1111,330],[1150,347],
      [1150,393],[1111,380],[1096,371],[1096,353],[1040,347],[1006,336],[991,342]
    ]}
  ],

  // Ground centre lines. Thickness measured along gy at fixed gx.
  rails: [
    {id:'pool', thickness:4, height:20, line:[[780,432.2],[816,425.5],[851,416.5],[891,405.3]]},
    {id:'approach', thickness:4, height:20, line:[[891,404.5],[922,392.5],[948,380],[978,365.5],[1005,352.5]]},
    {id:'turn', thickness:4, height:18, line:[[1006,334],[1031,342.7],[1068,356.5]]},
    {id:'bridge-front', thickness:4, height:19, line:[[1068,366],[1086,373.5],[1112,384.8],[1150,401.5]]},
    // Behind the tower, the visible masonry hangs below the walking deck.
    // Keep the BP1 projection while following the deck for collision and sort.
    {id:'bridge-back', thickness:4, height:11.5, skirt:[6], line:[[1040,309],[1068,315],[1091,322],[1116,332],[1150,345]]},
    {id:'pond', thickness:4, height:15.8, line:[[780,357],[817,348],[848,335],[875,322],[904,306],[926,295],[949,281]]},
    {id:'north', thickness:4, height:18, line:[[916,230],[950,265]]}
  ],

  // Diamond cross sections [height, half width, half depth, optional x offset].
  // The section at height 0 is the collision footprint, independent of eaves.
  posts: [
    {id:'pond-lotus', at:[818,349], rings:[[0,11,5],[18,10,3],[23,12,2],[23,5,2],[29,7,1],[31,3,1],[37,0,0]]},
    {id:'pond-middle', at:[875,324], rings:[[0,11,5],[20,10,3],[25,11,2],[25,5,1],[31,7,1],[34,3,1],[41,0,0]]},
    {id:'north-brazier', at:[950,280], flame:44, rings:[[0,11.5,4],[29,11.5,4],[29,13,3],[36,13,3],[36,6,1],[43,9,2],[44,7,1],[55,1,0]]},
    {id:'pool-lotus', at:[816,423], rings:[[0,10,4],[15,9,3],[15,10.5,3],[20,10.5,2],[20,4,1],[25.5,5.5,1],[27,2,1],[31,0,0]]},
    {id:'pool-cap', at:[853,415], rings:[[0,5,3],[18,4,2],[22.5,5.3,1.3],[23.5,5,1.5],[24,2.5,1,1.2]]},
    {id:'pool-brazier', at:[891,403], flame:32,
      rings:[[0,12,5],[17,11,3],[17,12,3],[24.5,12,2],[24.5,5,1],[30,7.6,1],[32,7,1],[32,6,1],[46,1,0,-1]]},
    {id:'approach-cap', at:[921,390], rings:[[0,5,2],[18,4,2],[22,4.5,1]]},
    {id:'approach-lotus', at:[948,377], rings:[[0,11,5],[17,9,3],[17,10,3],[21,10,2],[21,4,1],[26,5,1],[27.5,1.5,1],[30,0,0]]},
    {id:'approach-end', at:[977.5,364], rings:[[0,5,2],[18,4,2],[22,4.5,1]]},
    {id:'corner-brazier', at:[1006,335], flame:30,
      rings:[[-21,8,3],[-4,8,3],[-1,14,4],[0,15,5],[15,14,4],[15,15,4],[23,14.5,3],[23,6,1],[28,8.5,1],[30,8,1],[30,6,1],[45,1,0]]},
    {id:'turn-cap', at:[1033,343], rings:[[0,5,2],[18,4,2],[21,5,1],[24,0,0]]},
    {id:'bridge-far-lotus', at:[1040,308], rings:[[-7,7,3],[6,7.5,2],[9.5,7.5,2],[9.5,3,1],[12.5,4,1],[16,0,0]]},
    {id:'bridge-cap', at:[1112.5,384.5], rings:[[0,5,2],[18,4,2],[23,4,1],[25,0,0]]},
    {id:'bridge-end', at:[1131.5,392.5], rings:[[0,5,2],[18,4,2],[22,4,1],[24,0,0]]},
    {id:'gold-tower', goldFrom:64, at:[1068,355], rings:[
      [-116,22,6],[-49,21,6],[-49,23,6],[-46,23,6],[-46,21,6],
      [0,22,7],[20,22,6],[20,26,6],[23,26,6],[23,22,6],
      [34,22,6],[34,27,6],[37,27,6],[37,23,6],
      [50,23,6],[50,27,6],[53,27,6],[53,17,5],[70,17,5],
      [72,20,5],[79,28,2],[79,17,2],[81,13,2],[84,10,2],[89,8,2],
      [93,9,2],[96,12,1],[96,5,1],[100,3,1],[102,4,1],[104,2,1],[119,0,0]
    ], // Raised tips at the four roof corners (local x, height).
      eaves:[[[-28,78],[-28,86],[-26,81],[-18,79]],
             [[28,78],[28,85],[26,81],[18,79]],
             [[-12,95],[-13,101],[-10,97],[-5,95]],
             [[12,95],[13,101],[10,97],[5,95]]]}
  ]
};
