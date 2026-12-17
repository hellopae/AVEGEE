// T4/WN1 - emoji that Windows 10 cannot draw.
// Segoe UI Emoji on Windows 10 stops at Emoji 12.0 (2019); Emoji 13+ shows an empty box. Mac and Windows 11 draw them, so the bug only shows on a PC test.
// Rule: src/ never types an Emoji 12+ character on screen. The lotus is the real game picture (img/item-lotus.webp); everything else uses an older emoji of the same meaning.
// tests/emoji-win10.test.mjs scans src/ for the risky ranges so a new one cannot slip back in.

/** U+1FAB7 (Emoji 14). Written as an escape on purpose: only game text that is turned into HTML through iconize() may carry it, and old saves keep it in their logs. */
export const LOTUS_CHAR = '\u{1FAB7}';
export const LOTUS_SRC = 'img/item-lotus.webp';

/** The lotus as a small picture the height of the text line (see .emoji-lotus in index.html). */
export function lotusIcon() {
  return `<img class="emoji-lotus" src="${LOTUS_SRC}" alt="" aria-hidden="true" draggable="false">`;
}

/** Turn every lotus character left in an already escaped HTML string into the picture (game log lines, saves from before this fix). */
export function iconize(html) {
  return String(html ?? '').split(LOTUS_CHAR).join(lotusIcon());
}
