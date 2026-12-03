// E7-4 (owner 3 Dec): WATSON-03's scan in the two places where he stands in a dialog instead of on the map - the case-10 fight against the AI Scammer Robot
// (where he fights beside Yama and Nira) and the interrogation room while Kan's clue (the evidence check) is read.  The map scan (watson-scan.js) is canvas-only;
// these dialogs are DOM, so the same 20 frames (192 px, 80 ms) are shown as a sprite on an absolutely placed <i>, driven by requestAnimationFrame.
// The scan ends by itself after the last frame, or at once if the dialog it stands in goes away; reduced motion never starts it.
import {WATSON_SCAN as W, watsonScanAllowed, watsonScanSheet} from './watson-scan.js?v=scan-v1';
let sess = null;
function unhide() { document.querySelectorAll?.('[data-watson-hidden]').forEach(e => { e.style.visibility = ''; delete e.dataset.watsonHidden; }); }
export function stopWatsonOverlay() {
  if (!sess) return; cancelAnimationFrame(sess.raf); sess.el?.remove(); sess = null; unhide();
}
export const watsonOverlayActive = () => !!sess;
function mount(frame) {
  const box = sess.find();
  if (!box) { sess.el?.remove(); sess.el = null; return ++sess.miss < 40; }   // not laid out yet / mid-repaint: wait a moment (~0.7 s); a dialog that is gone ends the scan
  sess.miss = 0; sess.t0 ??= performance.now();                                  // the clock starts when the sprite can first be placed
  if (!sess.el || sess.el.parentNode !== box.host) {                       // a repaint replaced the dialog's children: put the sprite back
    sess.el?.remove(); const el = document.createElement('i'); el.className = 'watson-scan-fx'; el.setAttribute('aria-hidden', 'true');
    el.style.cssText = 'position:absolute;pointer-events:none;z-index:6;background-repeat:no-repeat;image-rendering:inherit';
    if (getComputedStyle(box.host).position === 'static') box.host.style.position = 'relative';
    box.host.appendChild(el); sess.el = el;
  }
  const sc = box.scale, el = sess.el, size = W.frame * sc;
  el.style.left = box.left + 'px'; el.style.top = box.top + 'px'; el.style.width = el.style.height = size + 'px';
  el.style.backgroundImage = `url(${W.src})`; el.style.backgroundSize = `${W.frame * W.columns * sc}px ${W.frame * W.rows * sc}px`;
  el.style.backgroundPosition = `${-(frame % W.columns) * size}px ${-Math.floor(frame / W.columns) * size}px`;
  el.style.transform = box.flip ? 'scaleX(-1)' : '';
  if (box.hide && !box.hide.dataset.watsonHidden) { box.hide.style.visibility = 'hidden'; box.hide.dataset.watsonHidden = '1'; }
  return true;
}
/** find() -> { host, left, top, scale, flip, hide } | null, called every frame (the dialog repaints freely).  Returns false when the scan did not start. */
export function playWatsonOverlay(find) {
  if (!watsonScanAllowed() || typeof document === 'undefined') return false;
  stopWatsonOverlay();
  const s = sess = { find, t0: null, el: null, raf: 0, miss: 0 };
  watsonScanSheet();                                                          // starts the load on first use; the scan starts when it is ready
  const tick = now => {
    if (sess !== s) return;
    if (!watsonScanSheet()) { s.raf = requestAnimationFrame(tick); return; }
    const frame = s.t0 == null ? 0 : Math.floor((performance.now() - s.t0) / W.frameMs);
    if (frame >= W.frames) { stopWatsonOverlay(); return; }
    if (mount(frame)) s.raf = requestAnimationFrame(tick); else stopWatsonOverlay();
  };
  s.raf = requestAnimationFrame(tick); return true;
}
/** the scan inside the battle arena: over the Guard's own sprite (.formation-member.guard) in the arena */
export function playWatsonBattleScan() {
  return playWatsonOverlay(() => {
    const host = document.querySelector('.combat-arena .formation-member.guard'), img = host?.querySelector('img');
    if (!img || !img.offsetHeight) return null;
    const scale = img.offsetHeight / W.standingHeight;
    return { host, hide: img, scale, flip: getComputedStyle(img).transform.startsWith('matrix(-'),
      left: img.offsetLeft + img.offsetWidth / 2 - W.footX * scale, top: img.offsetTop + img.offsetHeight - W.footY * scale };
  });
}
/** the scan in the interrogation room: WATSON-03 steps in beside Yama while the clue (the evidence check) is read */
export function playWatsonTrialScan() {
  return playWatsonOverlay(() => {
    const host = document.querySelector('.trial-hud .hud-stage'), you = host?.querySelector('.fig.you');
    if (!host || !you || !you.offsetHeight) return null;
    const scale = you.offsetHeight * .86 / W.standingHeight;
    return { host, scale, flip: false, left: you.offsetLeft - W.footX * scale * .2 - W.frame * scale * .45, top: you.offsetTop + you.offsetHeight - W.footY * scale };
  });
}
