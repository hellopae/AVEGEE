// FB6 BA2 (owner 23 Dec, clip f1): a fight used to open on a bare backdrop for about a second, then show its people at the wrong size and place and jump.
// The arena is now built unseen and shown in one piece: background decoded, pictures in, team placed, standing poses drawn. This module only answers
// "is this arena ready?" - ui.js keeps the box hidden (class battle-staging) until it is, never longer than STAGE_CEILING_MS.
import { stageBackground } from './battle-floor.js';

/** a picture that never arrives must not leave the player in front of an empty box */
export const STAGE_CEILING_MS = 2500;

const backgrounds = new Map();   // url -> true once decoded (or failed: nothing more to wait for)
export const backgroundUrl = value => /url\(\s*["']?([^"')]+)["']?\s*\)/.exec(String(value || ''))?.[1] || null;
function backgroundReady(url) {
  if (!url || typeof Image === 'undefined') return true;
  if (!backgrounds.has(url)) {
    backgrounds.set(url, false);
    const image = new Image(); image.src = url;
    const done = () => backgrounds.set(url, true);
    if (image.decode) image.decode().then(done, done);
    else { image.onload = done; image.onerror = done; }
  }
  return backgrounds.get(url);
}

/** what the arena is still waiting for ('' = ready to be seen). No layout is read. */
export function arenaPending(stage) {
  if (!stage) return '';
  if (!backgroundReady(backgroundUrl(stageBackground(stage)))) return 'background';
  if ([...stage.querySelectorAll('img')].some(image => !image.complete)) return 'picture';
  if (!stage.classList.contains('combat-arena')) return '';
  if (stage.dataset.formation !== 'perspective') return 'formation';
  if (stage.querySelector('.yama-sword-idle:not([data-animated])')) return 'sword';
  if (stage.dataset.combatAtlasMounted !== 'true') return 'atlas';
  if ([...stage.querySelectorAll('.combat-pose-atlas')].some(canvas => !canvas.parentElement?.dataset?.poseKey)) return 'pose';
  return '';
}
