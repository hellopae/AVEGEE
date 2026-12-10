// FB3-T10 / O3 (owner 21 and 26 Nov): where the open air of each room picture is - the only places the room's weather may be drawn (cloud shadows, falling leaves, lava glints, light shafts,
// snow, rain). Data, not code: every point is [u, v] in 0..1 of the FULL room picture (before any `room.crop`), so one table serves every screen size and crop.
//   floor   = the open floor / plaza / deck (clouds default to this) - null for a room whose floor is indoors
//   cloud   = an optional building silhouette for projected shadows, with openings cut out (even-odd rings)
//   outside = the view past the terrace: sky and mountains at the top, the cliff / lava below the railing, the sides (lava glints, falling snow / rain / leaves)
//   lava    = where the glints of the lava may show (default: `outside`). Wide rooms only use the drop beyond the side railings.
//   leaves  = [x0, y0, x1, y1] boxes along the terrace edge where leaves blow in (Zone 1)
// Precipitation uses the open-air areas. A picture not found here gets no weather.
const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

/** The wide terrace rooms (krata, dab, lokan, ngiw, lan, sawan, tarang, sala, krajok): building across the back, open floor in the middle, railing and the drop in front. */
const WIDE = Object.freeze({
  floor: [[.14, .54], [.86, .54], [.89, .755], [.11, .755]],   // E4: the lower corners sit inside the railing posts / braziers of the front corners (they were on them)
  // The top and side edges cross different roofs and walls in this series. Weather stays on the terrace.
  outside: [],
  lava: [rect(0, .93, .19, 1), rect(.81, .93, 1, 1)],
  leaves: [[0, .45, .12, .95], [.88, .45, 1, .95], [.2, .78, .8, .92]],
});
/** The tea house deck (the picture the room crops into). */
const TEA = Object.freeze({
  floor: [[.07, .47], [.45, .42], [.93, .52], [.93, .80], [.50, .92], [.07, .78]],
  outside: [[[0, 0], [.55, 0], [.35, .14], [0, .30]], rect(0, .30, .04, 1), rect(0, .93, 1, 1)],
  lava: [rect(0, .30, .04, 1), rect(0, .93, 1, 1)],
  leaves: [[0, .4, .15, .95], [.7, .6, 1, .95]],
});
/** The canteen terrace (one picture for Zone 1, another for the rest). */
const CANTEEN = Object.freeze({
  floor: [[.14, .50], [.46, .40], [.80, .58], [.80, .82], [.45, .92], [.14, .70]],
  outside: [[[0, 0], [.50, 0], [.32, .14], [0, .32]], [[0, .32], [.08, .50], [.10, 1], [0, 1]]],
  lava: [[[0, .32], [.08, .50], [.10, 1], [0, 1]]],
  leaves: [[0, .3, .2, .95], [.7, .6, 1, .95]],
});
/** E4 (owner 3 Dec): the deck / terrace floors of the tea houses and the canteen follow the painted floor boards / paving only - the railings, the counter, the bed, the table and the posts are outside the polygon
 *  (the old polygon was one trapezoid for every picture and its edges ran over the rails and the counter). Read from the pictures at 1672 x 941 / 1664 x 936. */
const TEA_TH = Object.freeze({
  floor: [[.13, .53], [.40, .52], [.43, .40], [.56, .40], [.60, .53], [.80, .55], [.93, .58], [.88, .64], [.73, .77], [.63, .84], [.39, .84], [.34, .78], [.20, .64]],
  outside: [[[0, 0], [.26, 0], [.28, .12], [.26, .26], [.10, .34], [0, .40]]],
  lava: [[[0, .08], [.2, .08], [.2, .32], [.03, .32]]],
  leaves: [[.14, .5, .3, .7], [.7, .6, .9, .75]],
});
// Traced on tea-th-recovery-v2.webp at 1254×706. The inner rings follow the views
// between the curtains, lanterns, plants and rear rails.
const TH_TEA_CLOUD = [
  [[30,360],[30,307],[35,301],[34,290],[40,282],[44,273],[49,281],[47,291],[55,301],
   [55,307],[168,273],[169,262],[174,257],[172,250],[181,237],[184,244],[186,253],[192,263],
   [192,268],[362,219],[361,210],[365,205],[364,200],[372,190],[375,197],[375,100],[363,97],
   [359,115],[365,122],[370,133],[370,147],[364,154],[360,157],[360,180],[353,180],[353,156],
   [345,151],[341,144],[341,126],[348,116],[353,114],[353,99],[346,97],[346,80],[337,77],
   [328,68],[326,56],[331,46],[333,36],[330,27],[334,15],[339,10],[349,5],[341,15],
   [339,22],[341,29],[348,36],[347,45],[354,49],[352,57],[371,53],[377,48],[380,39],
   [385,46],[384,51],[407,42],[434,28],[458,12],[476,0],[979,0],[1002,5],[1032,15],
   [1070,26],[1115,39],[1145,47],[1146,43],[1152,38],[1154,47],[1161,51],[1174,54],
   [1175,49],[1182,44],[1181,36],[1189,27],[1196,15],[1197,6],[1192,0],[1200,1],
   [1207,12],[1211,22],[1211,33],[1207,40],[1210,45],[1204,54],[1207,66],[1202,76],
   [1216,93],[1230,108],[1244,120],[1248,117],[1248,108],[1254,103],[1254,522],
   [1244,530],[1244,548],[1237,554],[1226,558],[1224,565],[1211,570],[1210,562],[1199,567],
   [1188,565],[1185,571],[1165,580],[1158,596],[1147,600],[1145,619],[1137,625],[1131,648],
   [1147,654],[1169,667],[1189,679],[1192,674],[1190,662],[1197,656],[1196,651],[1203,642],
   [1210,653],[1208,659],[1216,666],[1219,676],[1215,685],[1223,694],[1223,700],[1230,706],
   [317,706],[315,700],[296,696],[286,694],[276,686],[261,688],[251,680],[229,681],
   [213,672],[203,675],[192,668],[178,666],[179,653],[186,646],[181,634],[187,626],
   [181,619],[189,610],[183,602],[192,591],[189,585],[196,578],[207,585],[215,576],
   [210,567],[218,557],[228,557],[235,547],[242,545],[223,531],[209,517],[192,506],
   [180,506],[170,498],[156,492],[148,481],[133,475],[127,464],[114,461],[109,450],
   [95,442],[80,434],[77,446],[64,455],[56,450],[56,430],[43,440],[33,436],[33,413],
   [22,402],[23,385],[14,376],[13,368]],
  [[423,174],[432,156],[444,137],[453,111],[463,127],[479,148],[491,156],[499,158],
   [499,174],[510,178],[488,184],[472,189],[468,176],[480,172],[474,164],[457,157],
   [459,151],[447,140],[437,141],[434,150],[443,159],[448,168],[448,179],[439,175]],
  [[407,177],[421,170],[432,172],[440,182],[443,191],[424,200],[413,201],[413,190]],
  [[568,154],[585,134],[597,110],[604,112],[611,115],[614,123],[620,138],[630,155],
   [638,165],[645,174],[639,176],[639,192],[618,184],[625,176],[615,174],[613,166],
   [601,164],[601,155],[588,150],[583,144],[580,154],[567,148]],
  [[564,179],[570,168],[583,173],[589,182],[578,189]],
  [[695,181],[717,161],[733,134],[746,131],[762,139],[763,152],[773,172],[792,195],
   [795,202],[782,200],[781,192],[768,181],[762,178],[754,178],[750,170],[741,175],
   [741,184],[727,188],[723,201],[699,201],[689,199]],
  [[829,204],[832,186],[840,159],[851,158],[857,171],[868,191],[883,205],[886,224]],
  [[935,213],[952,195],[968,171],[975,167],[985,170],[996,172],[1008,176],[1021,183],
   [1034,185],[1039,195],[1047,203],[1054,207],[1066,231],[1079,250],[1090,269],
   [1094,290],[1024,271],[1019,263],[1009,265],[987,259],[973,253],[977,246],[967,242],
   [956,239],[949,232],[942,233],[936,222],[927,219]],
  [[1154,254],[1171,228],[1182,207],[1191,204],[1199,226],[1214,248],[1227,258],
   [1226,269],[1214,270],[1213,260],[1201,255],[1195,263],[1187,256],[1182,249],
   [1169,251],[1167,258]],
  [[1149,286],[1159,276],[1169,273],[1177,282],[1182,295],[1172,307],[1157,306]],
];
const TH_TEA_V2 = Object.freeze({
  ...TEA_TH,
  cloud: TH_TEA_CLOUD.map(ring => ring.map(([x, y]) => [x / 1254, y / 706])),
});
const TEA_ASIA = Object.freeze({
  floor: [[.22, .60], [.35, .61], [.50, .56], [.55, .55], [.78, .55], [.92, .59], [.74, .76], [.64, .83], [.40, .83], [.30, .72]],
  outside: [[[0, 0], [.28, 0], [.30, .20], [.10, .32], [0, .36]], [[.90, 0], [1, 0], [1, .30], [.93, .26]]],
  lava: [],
  leaves: [[.14, .5, .3, .7], [.7, .6, .9, .75]],
});
const TEA_CYBER = Object.freeze({
  floor: [[.16, .58], [.35, .60], [.48, .56], [.58, .52], [.80, .52], [.92, .56], [.84, .66], [.62, .73], [.60, .78], [.42, .78], [.40, .72], [.28, .66]],
  outside: [[[0, 0], [.19, 0], [.19, .22], [.06, .30], [0, .34]]],
  lava: [],
  leaves: [],
});
const CANTEEN_TH = Object.freeze({
  floor: [[.15, .50], [.30, .41], [.44, .46], [.58, .53], [.68, .59], [.82, .60], [.85, .66], [.85, .73], [.75, .76], [.62, .84], [.53, .88], [.42, .80], [.36, .73], [.25, .61]],
  outside: [[[0, 0], [.25, 0], [.27, .12], [.26, .30], [.10, .36], [0, .42]]],
  lava: [[[0, .12], [.2, .12], [.2, .34], [.03, .38]]],
  leaves: [[.12, .5, .3, .7]],
});
const CANTEEN_OTHER = Object.freeze({
  floor: [[.15, .49], [.29, .41], [.43, .44], [.60, .52], [.69, .58], [.77, .60], [.85, .62], [.86, .72], [.75, .75], [.62, .83], [.53, .88], [.41, .79], [.36, .72], [.25, .60]],
  outside: [[[0, 0], [.25, 0], [.27, .12], [.26, .30], [.10, .36], [0, .42]]],
  lava: [],
  leaves: [],
});
/** Per-picture corrections (file stem -> areas); everything else falls back on its family above. */
const OVERRIDES = Object.freeze({
  'tea-th-recovery-v2': TH_TEA_V2, 'tea-th-recovery': TEA_TH, 'tea-asia-recovery': TEA_ASIA, 'tea-cyberhell-recovery': TEA_CYBER,
  'interior-th': CANTEEN_TH, 'interior': CANTEEN_OTHER,
  // Zone 3's tea house is a closed log hall with a fireplace: only the window at the top-left looks outside, the floor is indoors - no snow on it
  'tea-west-recovery': Object.freeze({ floor:null, outside:[[[0, 0], [.18, 0], [.10, .15], [0, .21]]], lava:[], leaves:[] }),
});

/** The file stem of a room picture: 'img/rooms-wide/th-krata-v2.webp?v=3' -> 'th-krata-v2'. */
export const roomPictureStem = src => String(src || '').split('?')[0].split('/').pop().replace(/\.\w+$/, '');
const FAMILY = [[/^(th|asia|west|cyberhell)-(krata|dab|lokan|ngiw|lan|sawan|tarang|sala|krajok)(-|$)/, WIDE], [/^tea-/, TEA], [/^interior(-th)?$/, CANTEEN]];
/** The open areas of a room picture, or null (no weather). */
export function openAreasOf(bgSrc) {
  const stem = roomPictureStem(bgSrc);
  if (OVERRIDES[stem]) return OVERRIDES[stem];
  const hit = FAMILY.find(([re]) => re.test(stem));
  return hit ? hit[1] : null;
}
export const ROOM_AREA_FAMILIES = Object.freeze({ WIDE, TEA, CANTEEN, TEA_TH: TH_TEA_V2, TEA_ASIA, TEA_CYBER, CANTEEN_TH, CANTEEN_OTHER });
