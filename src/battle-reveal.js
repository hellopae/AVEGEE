// FB6 BA2 (owner 23 Dec, clip f1): a fight used to open on a bare backdrop for about a second, then show its people at the wrong size and place and jump.
// The arena is now built unseen and shown in one piece: background decoded, pictures in, team placed, standing poses drawn. This module only answers
// "is this arena ready?" - ui.js keeps the box hidden (class battle-staging) until it is, never longer than STAGE_CEILING_MS.
import {decodedArt} from './decoded-art.js';
import {registerGpuLossReset} from './gpu-budget.js';
import { stageBackground } from './battle-floor.js';

/** a picture that never arrives must not leave the player in front of an empty box */
export const STAGE_CEILING_MS = 2500;

const backgrounds = new Map();   // url -> true once decoded (or failed: nothing more to wait for)
export const backgroundUrl = value => /url\(\s*["']?([^"')]+)["']?\s*\)/.exec(String(value || ''))?.[1] || null;
// Keep a single decoded painting across camera cuts. Moving a bitmap
// canvas avoids re-decoding the full CSS background on every phase.
let painting;
export function parkPainting() {
  const world = painting?.canvas?.parentElement;
  world?.classList.remove('arena-painted');
  painting?.canvas?.remove();
}
function resetPainting() {
  parkPainting();
  painting = null;
}
registerGpuLossReset('battle-painting',resetPainting);
export function preparePainting(url) {
  if (!url || typeof createImageBitmap !== 'function' || typeof document==='undefined') return;
  if (painting?.url === url) return painting.pending;
  const entry = painting = {url};
  entry.pending = decodedArt(url).then(image => {
    try {
      if (painting !== entry || !image.close) return;
      const canvas = document.createElement('canvas');
      canvas.width = image.width; canvas.height = image.height;
      canvas.className = 'arena-painting';
      canvas.setAttribute('aria-hidden','true');
      const surface = canvas.getContext('bitmaprenderer');
      if (!surface) return;
      surface.transferFromImageBitmap(image);
      entry.canvas = canvas;
      canvas.addEventListener('contextlost',()=>{ if (painting===entry) resetPainting(); });
    } finally { image.close?.(); }
  }).catch(()=>{ if (painting===entry) painting=null; });
  return entry.pending;
}

export function placePainting(stage) {
  if (!painting?.canvas) return;
  const world=stage.querySelector(':scope > .cam-world');
  if (!world || world.style.backgroundSize || painting.url!==backgroundUrl(world.style.backgroundImage)) return;
  const canvas=painting.canvas;
  canvas.style.objectPosition=world.style.backgroundPosition || '50% 50%';
  world.prepend(canvas);
  world.classList.add('arena-painted');
}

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
  if (!stage.querySelector?.('.arena-painted') && !backgroundReady(backgroundUrl(stageBackground(stage)))) return 'background';
  if ([...stage.querySelectorAll('img')].some(image => !image.complete)) return 'picture';
  if (!stage.classList.contains('combat-arena')) return '';
  if (stage.dataset.formation !== 'perspective') return 'formation';
  if (stage.querySelector('.yama-sword-idle:not([data-animated])')) return 'sword';
  if (stage.dataset.combatAtlasMounted !== 'true') return 'atlas';
  if ([...stage.querySelectorAll('.combat-pose-atlas')].some(canvas => !canvas.parentElement?.dataset?.poseKey)) return 'pose';
  return '';
}
