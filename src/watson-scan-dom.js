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
    el.style.cssText = 'position:absolute;pointer-events:none;z-index:'+TRIAL_WATSON.z+';background-repeat:no-repeat;image-rendering:inherit';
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
/** E8 (owner 4 Dec; round 2 the same day, "ขนาดเท่าเดิม อยู่หลังเมนูได้บางส่วน"): where WATSON-03 stands in the interrogation room.  Pure geometry (stage-local px) so it can be tested without a browser.
 *  He is drawn at his old size (s0, 1.0x) on Yama's ground line, right of the command menu, his body (idle width BODY_L..BODY_R around the foot) ending at the owner's line - a point 45 % of the way
 *  from the menu's right edge to the defendant's left edge.  The menu is NOT an obstacle: he stands on the layer behind it (the sprite's z-index is below the menu's, 25) and the menu simply covers
 *  part of him; he never takes a click (pointer-events:none).  He must stay clear of Yama, Yama's card and the defendant (the held tablet, to TABLET_R, may not reach the defendant's box);
 *  if the line is too close to Yama / the defendant he is moved left as far as needed, and null (no scan) only when there is no such spot.
 *  rects are {l,t,r,b}: you (Yama's .fig), foe (the defendant's .fig, optional), menu[] (the command buttons), others[] (e.g. Yama's card), stageW. */
export const TRIAL_WATSON = Object.freeze({ bodyL: 42, bodyR: 42, tabletR: 78, bodyH: 168, lineAt: .45, pad: 3, z: 6 });
const hit = (a, b, p) => a.l < b.r + p && a.r > b.l - p && a.t < b.b + p && a.b > b.t - p;
export function placeTrialWatson({ you, foe, menu = [], others = [], stageW, s0 }) {
  const T = TRIAL_WATSON, ground = you.b, s = s0;
  const menuR = menu.length ? Math.max(...menu.map(m => m.r)) : you.r;
  const foeL = foe ? foe.l : stageW;
  const line = menuR + (foeL - menuR) * T.lineAt;
  const blockers = [you, ...others];
  for (let foot = line - T.bodyR * s; foot - T.bodyL * s > you.l; foot -= 2) {
    const body = { l: foot - T.bodyL * s, r: foot + T.bodyR * s, t: ground - T.bodyH * s, b: ground };
    if (foot + T.tabletR * s > foeL - T.pad) continue;
    if (blockers.some(b => hit(body, b, T.pad))) continue;
    return { scale: s, footX: foot, groundY: ground };
  }
  return null;
}
/** the scan in the interrogation room: WATSON-03 stands on the floor to the right of the command menu (see placeTrialWatson) and scans toward the defendant */
export function playWatsonTrialScan() {
  return playWatsonOverlay(() => {
    const host = document.querySelector('.trial-hud .hud-stage'), you = host?.querySelector('.fig.you');
    if (!host || !you || !you.offsetHeight) return null;
    const hr = host.getBoundingClientRect(), k = host.offsetWidth ? hr.width / host.offsetWidth : 1;
    const R = e => { const b = e.getBoundingClientRect(); return { l: (b.left - hr.left) / k, t: (b.top - hr.top) / k, r: (b.right - hr.left) / k, b: (b.bottom - hr.top) / k }; };
    const vis = e => { const b = e.getBoundingClientRect(); return b.width > 2 && b.height > 2; };
    const foe = host.querySelector('.fig.foe'), card = document.querySelector('.trial-hud .port.you');
    const menu = [...document.querySelectorAll('.trial-hud .comment8-menu button, .trial-hud .comment8-menu .court-options.is-open, .trial-hud .comment8-menu .court-missing')].filter(vis).map(R);   // the menu lives in the second .hud-stage, not the one with the figures
    const at = placeTrialWatson({ you: R(you), foe: foe && vis(foe) ? R(foe) : null, menu, others: card && vis(card) ? [R(card)] : [], stageW: host.offsetWidth, s0: you.offsetHeight * .86 / W.standingHeight });
    if (!at) return null;
    return { host, scale: at.scale, flip: false, left: at.footX - W.footX * at.scale, top: at.groundY - W.footY * at.scale };
  });
}
