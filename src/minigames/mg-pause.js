// FB12C-Y3 (owner 25 Dec): the pause button of a minigame window that had none (the two press bars and the fire QTE, both forms).
// It stands in the window's own head, left of its close button, with the game's own pause / play icons and the words the document puzzle uses.
import { t } from '../i18n.js';

const ICON = name => `img/ui/icon-${name}.webp?v=dr1b1-icons`;

/**
 * head = the window's .mg-head · hold(on) = stop / give back whatever runs outside the minigame (the game, the room).
 * -> { paused(), end() }. The minigame reads paused() every frame and ignores its own buttons while it is true;
 * end() (result shown, window closed, room gone) releases the hold and takes the button away.
 */
export function mountMgPause(head, { hold = () => {} } = {}) {
  let paused = false, ended = false;
  const window_ = head.parentElement;
  const button = document.createElement('button');
  button.type = 'button'; button.className = 'mg-pause st-icon-btn';
  const icon = document.createElement('img'); icon.alt = ''; button.append(icon);
  const paint = () => {
    icon.src = ICON(paused ? 'play' : 'pause');
    button.setAttribute('aria-label', t(paused ? 'doc.resume' : 'doc.pause'));
    button.setAttribute('aria-pressed', String(paused));
  };
  const set = on => {
    if (ended || on === paused) return;
    paused = on; window_?.classList.toggle('mg-held', on); hold(on); paint();
  };
  // a mouse or finger press must not leave the focus here: Space / Enter right after would pause again instead of playing
  button.onclick = e => { set(!paused); if (e?.detail) button.blur(); };
  paint();
  head.insertBefore(button, head.querySelector('.mg-x'));
  return { paused:() => paused, end() { if (ended) return; set(false); ended = true; button.remove(); } };
}
