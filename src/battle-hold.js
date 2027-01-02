// FX2 (owner 2 Jan, "the picture freezes when Yama hits"): paint() builds a whole new arena, and its figures are only fitted, posed and lit some
// frames later (battleSpriteRect, the pose catalog, image decoding). Those frames used to be shown: Yama missing, his ground shadow a dark block,
// rim lights standing alone. The last arena that was READY now stays on screen, over the new one, until the new one is ready too.
export const HOLD_CLASS = 'repaint-hold';
/** never hold longer than this, ready or not */
export const HOLD_MAX_MS = 700;

/** Put `html` into the dialog. With `keep` the arena on screen stays, laid over the new one, and is returned (null = plain replacement).
 *  The new markup goes BEFORE the held arena, so every `querySelector` finds the new elements first. */
export function paintKeepingArena(dlg, html, keep, now = Date.now()) {
  // a held arena is the newest one that was ready: a second repaint before the first new one is ready keeps it and drops the unfinished one
  const held = keep ? dlg.querySelector?.(':scope > .' + HOLD_CLASS) || dlg.querySelector?.(':scope > .combat-arena') : null;
  const plain = () => { dlg.innerHTML = html; return null; };
  if (!held?.insertAdjacentHTML || held.dataset.heldAt && now - held.dataset.heldAt > HOLD_MAX_MS) return plain();
  if (!held.classList.contains(HOLD_CLASS)) {
    // read the place it has now, before anything changes
    const { offsetTop:top, offsetLeft:left, offsetWidth:width, offsetHeight:height } = held;
    if (!width || !height) return plain();
    held.classList.add(HOLD_CLASS);
    held.dataset.heldAt = String(now);
    held.inert = true;
    held.setAttribute('aria-hidden', 'true');
    // under the action card (40) and the pick windows (60), over everything inside the arena being built
    for (const [name, value] of [['position','absolute'], ['top',top + 'px'], ['left',left + 'px'], ['width',width + 'px'], ['height',height + 'px'],
      ['margin','0'], ['z-index','39'], ['pointer-events','none']]) held.style.setProperty(name, value, 'important');
  }
  for (const node of [...dlg.childNodes]) if (node !== held) node.remove();
  held.insertAdjacentHTML('beforebegin', html);
  return held;
}

/** The held arena `element` is part of, if it is still on screen. */
export const heldArena = element => { const held = element?.closest?.('.' + HOLD_CLASS); return held?.isConnected ? held : null; };

/** Lights, weather and effect layers travel from one arena to the next. A layer that is still part of the held picture stays there - moving it
 *  at once made the lights of the fight jump for as long as the picture was held - and moves in the very task that takes that picture off.
 *  The latest move asked for an element wins. */
export function moveWhenShown(element, move) {
  const held = heldArena(element);
  if (!held) move();
  else (held._moves ||= new Map()).set(element, move);
}

/** Take the held arena off once `ready` settles, the new arena's pictures are decoded and two frames have been drawn with them. */
export function releaseWhenReady(held, stage, ready, { frame = cb => requestAnimationFrame(cb), wait = (ms, cb) => setTimeout(cb, ms) } = {}) {
  if (!held) return;
  // while both are on the page the new arena keeps its own layers to itself, so none of them shows through the held one
  stage.style.isolation = 'isolate';
  let done = false;
  const release = () => {
    // another repaint has taken over (and keeps the held arena): that one releases it
    if (done || !stage.isConnected) return;
    done = true;
    const moves = held._moves; held._moves = null;
    for (const [element, move] of moves || []) if (element.parentNode) move();   // not a layer that has been taken away meanwhile
    held.remove();
    stage.style.isolation = '';
  };
  wait(HOLD_MAX_MS, release);
  Promise.resolve(ready)
    .then(() => Promise.all([...stage.querySelectorAll('img')].map(img => img.decode?.().catch(() => {}))))
    .then(() => frame(() => frame(release)), () => release());
}
