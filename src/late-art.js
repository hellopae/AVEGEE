// late-art.js - FB11: pictures that are drawn in a separate run and land after the code (Codex FB11-C1).
// A path that img/manifest.json lists is drawn; until then the older picture is used and the game never asks for the missing file.
// To switch one on after the file is saved: python3 scripts/manifest-add.py <path under img/>  (tests/fb11-text-art.test.mjs fails while a saved file is not listed).
export const LATE_ART = Object.freeze({
  kurohaYields:'img/z2-events/cut-kuroha-yields-asia.webp',
  kurohaFanGift:'img/z2-events/cut-kuroha-fan-gift-asia.webp',
  lensAsia:'img/rooms-wide/asia-krajok-lens-v1.webp',
  lensWest:'img/rooms-wide/west-krajok-lens-v1.webp',
  lensCyberhell:'img/rooms-wide/cyberhell-krajok-lens-v1.webp',
});
const listed = new Set();
const rel = path => String(path).replace(/^img\//, '');
/** art.js hands over every path of the manifest once it has been read. */
export const registerArt = paths => { for (const p of paths || []) listed.add(rel(p)); };
export const isDrawn = path => listed.has(rel(path));
/** The new picture when it is drawn, else `fallback`. */
export const lateArt = (path, fallback) => isDrawn(path) ? path : fallback;
/** Tests only: forget what was registered. */
export const forgetArt = () => listed.clear();
