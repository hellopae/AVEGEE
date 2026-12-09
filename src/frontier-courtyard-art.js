import { FN1_COURTYARD_RAILS } from './frontier-border-rails.js';

const asset = path => `img/frontier-courtyards/${path}`;
export const FRONTIER_COURTYARD_SIZE = [1672, 941];
const piece = (zone, name, x, y, sortY) => ({src: asset(`${zone}/${name}.webp`), x, y, sortY});

export const FRONTIER_COURTYARD_ART = {
  th: {
    background: asset('th/courtyard.webp'),
    foreground: [
      piece('th', 'west-shrine', 236, 209, 0.366548),
      piece('th', 'west-fence', 233, 348, 0.446619),
      piece('th', 'east-fence-v2', 1247, 352, 0.4474),
      piece('th', 'southeast-fence', 1128, 604, 0.701068),
      piece('th', 'southwest-post', 576, 683, 0.94484),
      piece('th', 'southeast-post-v2', 936, 683, 0.94484),
      ...FN1_COURTYARD_RAILS.th,
    ],
  },
  asia: {
    background: asset('asia/courtyard.webp'),
    foreground: [
      piece('asia', 'left-roof', 205, 187, 0.418478),
      piece('asia', 'right-roof', 1280, 187, 0.434783),
      piece('asia', 'right-fence', 1147, 630, 0.737319),
      piece('asia', 'southwest-post', 610, 668, 0.898551),
      piece('asia', 'southeast-post', 932, 669, 0.898551),
      ...FN1_COURTYARD_RAILS.asia,
    ],
  },
  west: {
    background: asset('west/courtyard.webp'),
    foreground: [
      piece('west', 'supply-rack', 251, 259, 0.391304),
      piece('west', 'east-fence', 1238, 393, 0.494565),
      piece('west', 'east-marker', 1374, 455, 0.570652),
      piece('west', 'southwest-guardian', 572, 709, 0.891304),
      piece('west', 'southeast-guardian', 948, 707, 0.891304),
      ...FN1_COURTYARD_RAILS.west,
    ],
  },
  cyberhell: {
    background: asset('cyberhell/courtyard.webp'),
    foreground: [
      piece('cyberhell', 'west-station', 226, 251, 0.430605),
      piece('cyberhell', 'west-pylons', 225, 405, 0.512456),
      piece('cyberhell', 'east-reactor', 1126, 207, 0.430605),
      piece('cyberhell', 'east-gate', 1303, 274, 0.510676),
      piece('cyberhell', 'southwest-post', 668, 649, 0.848754),
      piece('cyberhell', 'southeast-post', 929, 652, 0.848754),
      ...FN1_COURTYARD_RAILS.cyberhell,
    ],
  },
};
