// battle-beat.js - one paint beat for the parts of a fight that only idle (FPS58, owner 2 Jan: the machine runs hot and the fight stutters).
// Brave redraws the whole screen for every frame in which anything on it changed. The weather is painted 30 times a second, but the breathing
// of the figures moved on every frame, so a fight that only waited for a command was redrawn 60 times a second. Weather, breathing and the
// idle poses now change on the same frames. Blows, dashes, numbers and the camera are not on the beat: they still run on every frame.
// ?beat=0 puts the old timing back (to compare on one build).
import {nextMotion} from './battle-frame.js';

export const BEAT_MS = 1000 / 30;
export const BEAT_ON = !/[?&]beat=0\b/.test(globalThis.location?.search || '');
const hasFrames = () => typeof requestAnimationFrame === 'function';
let stamp, beating = true, due = -Infinity;
/** Is the animation frame with this timestamp a beat? Every caller in one frame gets the same answer. */
export function onBeat(now) {
  if (!BEAT_ON) return true;
  if (now !== stamp) {
    stamp = now;
    beating = now >= due - 4 || due - now > 2 * BEAT_MS;   // (the second half: a clock that starts again)
    if (beating) due = Math.abs(now - due) > BEAT_MS ? now + BEAT_MS : due + BEAT_MS;
  }
  return beating;
}

/** Run `draw` in the next beat frame, ahead of the sprite and light passes of that frame. */
export function atBeat(draw) {
  if (!BEAT_ON || !hasFrames()) { draw(); return; }
  nextMotion(function run(now) { if (onBeat(now)) draw(); else nextMotion(run); });
}

export const BREATH_ANIMATION = 'battleBreath';
const born = new WeakMap();   // breathing animation -> the frame time at which its own clock read zero
/** Move the breathing of every figure in the arena on the beat. The movement is the stylesheet's own (same curve, same period, same offset);
 *  it is only shown at 30 positions a second instead of 60, which is under half a device pixel between two of them. */
export function breatheOnBeat(stage) {
  if (!BEAT_ON || !hasFrames() || typeof stage?.getAnimations !== 'function') return;
  const dialog = stage.closest?.('dialog');
  nextMotion(function step(now) {
    if (!stage.isConnected || dialog && !dialog.open) return;   // the next opening paints a new arena
    if (onBeat(now)) {
      const frozen = !!stage.querySelector('.cam-frozen');   // a hit-stop holds every animation of the camera world
      for (const a of stage.getAnimations({subtree:true})) {
        if (a.animationName !== BREATH_ANIMATION) continue;
        const shown = a.currentTime || 0;
        if (!born.has(a) || frozen) born.set(a, now - shown);
        a.pause();
        if (!frozen) a.currentTime = now - born.get(a);
      }
    }
    nextMotion(step);
  });
}
