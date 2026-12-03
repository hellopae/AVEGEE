// FB3-T10 / O3 (owner 21 and 26 Nov): where the open air of each room picture is - the only places the room's weather may be drawn (cloud shadows, falling leaves, lava glints, light shafts,
// snow, rain). Data, not code: every point is [u, v] in 0..1 of the FULL room picture (before any `room.crop`), so one table serves every screen size and crop.
//   floor   = the open floor / plaza / deck (cloud shadows and light fall on it) - null for a room whose floor is indoors
//   outside = the view past the terrace: sky and mountains at the top, the cliff / lava below the railing, the sides (lava glints, falling snow / rain / leaves)
//   lava    = where the glints of the lava may show (default: `outside`). Wide rooms only use the drop beyond the side railings.
//   leaves  = [x0, y0, x1, y1] boxes along the terrace edge where leaves blow in (Zone 1)
// Buildings, roofs and indoors are in none of them, so nothing falls through a roof. A picture not found here gets no weather (never a guess).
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
  'tea-th-recovery-v2': TEA_TH, 'tea-th-recovery': TEA_TH, 'tea-asia-recovery': TEA_ASIA, 'tea-cyberhell-recovery': TEA_CYBER,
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
export const ROOM_AREA_FAMILIES = Object.freeze({ WIDE, TEA, CANTEEN, TEA_TH, TEA_ASIA, TEA_CYBER, CANTEEN_TH, CANTEEN_OTHER });
