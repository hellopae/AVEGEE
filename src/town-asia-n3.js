// N3 (4 Dec 2026): zone 2 city drawn by the owner on screen photos IMG_0654-0662 (Output/Review/2026-12-04-n3/).
// Every number below is a WORLD unit of the 3840x2560 painted ground. Method: each photo was matched to the ground painting
// (SIFT + RANSAC homography, 700-3000 inlier points per photo) and the owner's blue frames / green-orange-white tree marks were warped into the world.
// Buildings: one uniform scale k per building (never one axis) so the SPRITE'S VISIBLE shape (alpha box) fills the blue frame; the foot (bx,by) is chosen so
// the visible box is centred on the frame and sits on its bottom edge.  Trees: the foot is the bottom of the two trunk strokes.
// Art is never touched; only where / how big existing sprites are drawn.
export const ASIA_N3_STATIONS = Object.freeze({
  sawan:Object.freeze({k:1.14,bx:2536.9,by:393.0}),   // was foot 2536,412
  lokan:Object.freeze({k:1.027,bx:3548.0,by:495.8}),   // was foot 3534,507
  lan:Object.freeze({k:0.917,bx:3218.5,by:921.0}),   // was foot 3232,912
  tea:Object.freeze({k:1.315,bx:1536.8,by:1412.6}),   // was foot 1527,1398
  sala:Object.freeze({k:1.397,bx:2270.1,by:1412.3}),   // was foot 2252,1382
  krajok:Object.freeze({k:1.588,bx:3553.8,by:1518.0}),   // was foot 3482,1499
  krata:Object.freeze({k:1.129,bx:470.0,by:580.4}),   // was foot 470,565
  dab:Object.freeze({k:0.83,bx:446.0,by:1062.0}),   // was foot 465,1038
  ngiw:Object.freeze({k:0.861,bx:560.0,by:1523.9}),   // was foot 551,1496
});
// TOWN_HOUSE_SITES index -> new foot centre (x,y) and drawn width w.  Index 3 is the canteen slot (m3 + IMG_0657: lower and ~1.5x).
export const ASIA_N3_HOUSES = Object.freeze({
  0:Object.freeze({x:1945,y:687,w:130}), // full-width two-storey sprite on the upper landing
  3:Object.freeze({x:1548.4,y:695.0,w:178.4}),   // canteen: the owner's frame centre was x 1572.4; moved 24 left so the lip in front of the door stays connected (see town-layout doorDx)
  1:Object.freeze({x:2115.7,y:771.0,w:192.0}),   // front-one was 2118,766 w129
  2:Object.freeze({x:1541.6,y:1083.0,w:203.0}),   // front-one was 1546,1073 w129
  5:Object.freeze({x:2005.1,y:1303.0,w:204.6}),   // front-one was 2010,1294 w138
  6:Object.freeze({x:1514.7,y:1677.6,w:215.0}),   // right-two was 1551,1661 w120 (N3b: 215 = zone 1's visible size)
  4:Object.freeze({x:2183.5,y:1014,w:283.3}),   // right-one, N3b: canvas width so its VISIBLE house equals zone 1's (169 x .985 / .595), visible centre = zone 1's x 2239 (the canvas of this art is half empty, so the foot moves 56 left; the old foot would put the house over the bridge D landing)
  7:Object.freeze({x:2331,y:1588,w:229}),   // right-two, N3b: same rule (zone 1: 103.7 canvas = 102 visible; visible centre = zone 1's x 2283)
  8:Object.freeze({x:643.6,y:761.0,w:205.4}),   // front-one was 639,751 w142
  9:Object.freeze({x:721.3,y:1247.5,w:249.7}),   // right-one was 710,1204 w149.  N3b (owner 4 Dec): the pentagon houses are as big on screen as the same house of zone 1 (see ASIA_N3B_PENTAGON); N3 had 315.9 = the frame
});
// Owner tree marks (world foot x,y).  `mark` = where he drew it, present only when the foot was moved (at most ~30 units, the least that clears the painted foliage: scripts/n3-z2-match.py --nudge).  kind: green = pine, red = maple (lava side), white = snow tree.
export const ASIA_N3_TREES = Object.freeze([
  Object.freeze({kind:'green',x:2396,y:369}),
  Object.freeze({kind:'green',x:2677,y:379}),
  Object.freeze({kind:'green',x:2622,y:516,mark:[2628,521]}),   // moved 8 from the owner's mark: his trunk foot stood on a painted bush / foliage of the ground
  Object.freeze({kind:'white',x:3318,y:477}),
  Object.freeze({kind:'white',x:3380,y:453}),
  Object.freeze({kind:'white',x:3654,y:448}),
  Object.freeze({kind:'white',x:3708,y:563,mark:[3723,558]}),   // moved 16 from the owner's mark: his trunk foot stood on a painted bush / foliage of the ground
  Object.freeze({kind:'green',x:2645,y:1013}),
  Object.freeze({kind:'green',x:2764,y:1063}),
  Object.freeze({kind:'green',x:3022,y:935}),
  Object.freeze({kind:'green',x:3092,y:780,mark:[3079,795]}),   // moved 20 from the owner's mark: his trunk foot stood on a painted bush / foliage of the ground
  Object.freeze({kind:'green',x:3022,y:1103}),
  Object.freeze({kind:'green',x:3387,y:806}),
  Object.freeze({kind:'green',x:3397,y:946,mark:[3415,967]}),   // moved 28 from the owner's mark: his trunk foot stood on a painted bush / foliage of the ground
  Object.freeze({kind:'green',x:3512,y:802,mark:[3520,803]}),   // moved 8 from the owner's mark: his trunk foot stood on a painted bush / foliage of the ground
  Object.freeze({kind:'green',x:3184,y:1135}),
  Object.freeze({kind:'green',x:3246,y:1190,mark:[3279,1181]}),   // moved 12 from the owner's mark: his trunk foot stood on a painted bush / foliage of the ground
  Object.freeze({kind:'green',x:3108,y:1212,mark:[3108,1228]}),   // moved 16 from the owner's mark: his trunk foot stood on a painted bush / foliage of the ground
  Object.freeze({kind:'green',x:1488,y:397}),
  Object.freeze({kind:'green',x:1565,y:478,mark:[1565,506]}),   // moved 28 from the owner's mark: his trunk foot stood on a painted bush / foliage of the ground
  Object.freeze({kind:'green',x:1662,y:639}),
  Object.freeze({kind:'green',x:1832,y:667,mark:[1840,658]}),   // moved 12 from the owner's mark: his trunk foot stood on a painted bush / foliage of the ground
  Object.freeze({kind:'green',x:1383,y:1387}),
  Object.freeze({kind:'green',x:1736,y:1269}),
  Object.freeze({kind:'green',x:1993,y:1197}),
  Object.freeze({kind:'green',x:2247,y:1266,mark:[2268,1248]}),   // moved 28 from the owner's mark: his trunk foot stood on a painted bush / foliage of the ground
  Object.freeze({kind:'green',x:1573,y:1478,mark:[1576,1498]}),   // moved 20 from the owner's mark: his trunk foot stood on a painted bush / foliage of the ground
  Object.freeze({kind:'green',x:1754,y:1566,mark:[1764,1554]}),   // moved 16 from the owner's mark: his trunk foot stood on a painted bush / foliage of the ground
  Object.freeze({kind:'green',x:1805,y:1637,mark:[1820,1650]}),   // moved 20 from the owner's mark: his trunk foot stood on a painted bush / foliage of the ground
  Object.freeze({kind:'green',x:2121,y:1552,mark:[2107,1544]}),   // moved 16 from the owner's mark: his trunk foot stood on a painted bush / foliage of the ground
  Object.freeze({kind:'green',x:2073,y:1705,mark:[2092,1698]}),   // moved 20 from the owner's mark: his trunk foot stood on a painted bush / foliage of the ground
  Object.freeze({kind:'green',x:2994,y:1203,mark:[2987,1222]}),   // moved 20 from the owner's mark: his trunk foot stood on a painted bush / foliage of the ground
  Object.freeze({kind:'green',x:3152,y:1200,mark:[3147,1215]}),   // moved 16 from the owner's mark: his trunk foot stood on a painted bush / foliage of the ground
  Object.freeze({kind:'green',x:3232,y:1295,mark:[3256,1299]}),   // moved 24 from the owner's mark: his trunk foot stood on a painted bush / foliage of the ground
  Object.freeze({kind:'green',x:2945,y:1599,mark:[2929,1599]}),   // moved 16 from the owner's mark: his trunk foot stood on a painted bush / foliage of the ground
  Object.freeze({kind:'green',x:3015,y:1575,mark:[3011,1568]}),   // moved 8 from the owner's mark: his trunk foot stood on a painted bush / foliage of the ground
  Object.freeze({kind:'green',x:3438,y:1258,mark:[3461,1266]}),   // moved 24 from the owner's mark: his trunk foot stood on a painted bush / foliage of the ground
  Object.freeze({kind:'green',x:3588,y:1467,mark:[3616,1467]}),   // moved 28 from the owner's mark: his trunk foot stood on a painted bush / foliage of the ground
  Object.freeze({kind:'green',x:3558,y:1650}),
  Object.freeze({kind:'green',x:1511,y:907,mark:[1508,904]}),   // moved 4 from the owner's mark: his trunk foot stood on a painted bush / foliage of the ground
  Object.freeze({kind:'green',x:1646,y:873,mark:[1634,863]}),   // moved 16 from the owner's mark: his trunk foot stood on a painted bush / foliage of the ground
  Object.freeze({kind:'green',x:1765,y:841,mark:[1765,829]}),   // moved 12 from the owner's mark: his trunk foot stood on a painted bush / foliage of the ground
  Object.freeze({kind:'green',x:1945,y:836,mark:[1943,824]}),   // moved 12 from the owner's mark: his trunk foot stood on a painted bush / foliage of the ground
  Object.freeze({kind:'green',x:2069,y:902}),
  Object.freeze({kind:'green',x:2343,y:954,mark:[2342,950]}),   // moved 4 from the owner's mark: his trunk foot stood on a painted bush / foliage of the ground
  Object.freeze({kind:'green',x:1388,y:1168}),
  Object.freeze({kind:'red',x:308,y:399,mark:[308,391]}),   // moved 8 from the owner's mark: his trunk foot stood on a painted bush / foliage of the ground
  Object.freeze({kind:'red',x:306,y:478}),
  Object.freeze({kind:'red',x:572,y:423}),
  Object.freeze({kind:'red',x:630,y:430}),
  Object.freeze({kind:'red',x:699,y:524}),
  Object.freeze({kind:'red',x:388,y:866}),
  Object.freeze({kind:'red',x:546,y:869,mark:[555,861]}),   // moved 12 from the owner's mark: his trunk foot stood on a painted bush / foliage of the ground
  Object.freeze({kind:'red',x:696,y:929,mark:[697,925]}),   // moved 4 from the owner's mark: his trunk foot stood on a painted bush / foliage of the ground
  Object.freeze({kind:'red',x:762,y:1189,mark:[770,1188]}),   // moved 8 from the owner's mark: his trunk foot stood on a painted bush / foliage of the ground
  Object.freeze({kind:'red',x:881,y:1400}),
]);
// Indices of ASIA_TREE_POINTS the owner's marks replace (a mark within 100 units = the same tree, moved to where he drew it).
export const ASIA_N3_REPLACED_OLD = Object.freeze([0, 3, 4, 5, 6, 7, 10, 12, 14, 17]);
// N3b (owner 4 Dec: "pentagon houses = the size of zone 1"): zone 2's pentagon houses (right-one / right-two sprites) have ~40 % transparent canvas, so their canvas width `w` is NOT their size on screen.
// Rule: canvas width w2 = (zone 1 canvas width x zone 1 art's visible fraction) / zone 2 art's visible fraction, averaged over width and height.  Zone 1 widths = base width x town-zone1-g1.js k.
// The VISIBLE house keeps its centre: slots 6 and 9 the centre of the owner's blue frame (what N3 fitted), slots 4 and 7 zone 1's x - so the foot x moves when the canvas grows (the empty part of the canvas is on one side).
// slot -> [zone 1 canvas width, sprite]; the alpha boxes are in town-layout.js HOUSE_VIS (zone 2) and were measured on house-*-v1.webp for zone 1 ([.985,.970] right-one, [.987,.980] right-two).
export const ASIA_N3B_PENTAGON = Object.freeze({4:['right-one',147*1.15],6:['right-two',120*1.09],7:['right-two',114*.91],9:['right-one',149]});
// FB11 MP1-MP3 (owner 24 Dec, screenshots e29-e31; matched to the ground painting the same way as N3).  By tree id, so no other tree is renumbered.
// MP1: the maple standing on the thorn stump of the lava landing (the stump stays).  MP2: the three crossed pines round the right-hand stairs.
export const ASIA_FB11_GONE = Object.freeze(['asia-tree-19', 'asia-n3-tree-38', 'asia-tree-18', 'asia-n3-tree-15', 'asia-n3-tree-33', 'asia-n3-tree-36']);
// MP3: two pines beside the red bridge stand with the middle of their roots on the owner's red line (same y).
// The left pine stands where the road is narrowest: its blocking oval (`block`) is small and sits behind the trunk, off the road - at the trunk itself it shuts the way (keys and click routes, checked in the game).
export const ASIA_FB11_MOVED = Object.freeze({ 'asia-n3-tree-44':Object.freeze({x:2311,y:954,block:Object.freeze({x:2300,y:945,rx:9,ry:7})}), 'asia-n3-tree-8':Object.freeze({x:2715,y:1063}) });
