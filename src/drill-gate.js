// R11 (owner 23 Dec): a one-time minigame that cannot be played shows one small window in the middle of the screen
// instead of the how-to line, the reward line and the reason stacked on the room picture. The same window serves the
// other locks of that minigame (no lamp yet, lamp at max) with their own words. Today only the Mirror Tower drill
// is one-time (drillStatus); every zone's tower goes through here.
import { t, getLang } from './i18n.js';

/** The words of the window. `cleared` = this tower's drill has been won; `reason` = drillStatus text "ไทย / English". */
export function drillGateText(reason, cleared) {
  if (cleared) return { title:'ฝึกที่หอนี้ผ่านไปแล้ว', sub:'Tower Cleared' };
  const [title, sub = ''] = String(reason).split(' / ');
  return { title, sub };
}

export function drillGateHtml(reason, cleared) {
  const copy = drillGateText(reason, cleared);
  const english = getLang()==='en';
  const title = english && copy.sub ? copy.sub : copy.title;
  const sub = english ? '' : copy.sub;
  const lamp = cleared ? 'item-magic-lamp-lit' : 'item-magic-lamp';
  return `<div class="drill-gate-card">
    <div class="drill-gate-seal${cleared ? ' cleared' : ''}" aria-hidden="true">
      ${cleared ? '<img class="drill-gate-glow" src="img/ui/result-glow-v1.webp?v=dr1b1-icons" alt="">' : ''}
      <span class="drill-gate-stamp"><img src="img/ui/${lamp}.webp?v=dr1b1-icons" alt=""></span>
      ${cleared ? '<svg class="drill-gate-tick" viewBox="0 0 32 32"><circle cx="16" cy="16" r="14"/><path d="M9 16.5l5 5 9-10"/></svg>' : ''}
    </div>
    <div class="drill-gate-banner"><img src="img/ui/result-banner-v1.webp?v=dr1b1-icons" alt="" aria-hidden="true"><h2 id="drill-gate-title">${title}</h2></div>
    <p id="drill-gate-sub">${sub}</p>
    <button type="button" class="gold drill-gate-close">${t('room.close')}</button>
  </div>`;
}

/** Open the window over everything. Esc, the button and a click outside close it; focus returns to where it was. */
export function showDrillGate({ reason, cleared, onClose = () => {} }) {
  const back = document.activeElement;
  const gate = document.createElement('dialog');
  gate.className = 'drill-gate';
  gate.setAttribute('aria-labelledby', 'drill-gate-title');
  gate.setAttribute('aria-describedby', 'drill-gate-sub');
  gate.innerHTML = drillGateHtml(reason, cleared);
  let done = false;
  const close = () => {
    if (done) return;
    done = true;
    if (gate.open) gate.close();
    gate.remove();
    if (back?.isConnected) back.focus?.({ preventScroll:true });
    onClose();
  };
  gate.addEventListener('close', close);
  gate.addEventListener('cancel', e => { e.preventDefault(); close(); });
  // a press that starts and ends on the dimmed area (the dialog itself, not its card)
  let pressed = false;
  gate.addEventListener('pointerdown', e => { pressed = e.target === gate; });
  gate.addEventListener('click', e => { if (pressed && e.target === gate) close(); pressed = false; });
  document.body.append(gate);
  gate.querySelector('.drill-gate-close').onclick = close;
  gate.showModal();
  gate.querySelector('.drill-gate-close').focus({ preventScroll:true });
  return { close, element:gate };
}
