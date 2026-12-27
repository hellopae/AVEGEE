import { t as tr } from '../../i18n.js';
import { TRAINING_GAMES, createTrainingGame } from './index.js?v=minigame-review-20261011-fire-theme-v2';
import { runPanel } from './panel-host.js?v=minigame-review-20261011-fire-theme-v2';
import { drawYamaSword, drawYamaSwordIdle, SWORD_DURATION_MS } from '../../yama-sword.js?v=20261009-f2-merge-f3-f4-sala-books';

// Own every listener/frame. Pausing and hidden tabs freeze both clock and input.
export function runTraining(host, { station, session, paused, alive, onResult, onAbandon,
  heroStyle = null, zone = 'th', weapon = () => null, onSword = () => {},
  raf = requestAnimationFrame, caf = cancelAnimationFrame }) {
  const engine = createTrainingGame(station, session.seed);
  if (TRAINING_GAMES[station].ui) return runPanel(host, TRAINING_GAMES[station], engine, { session, paused, alive, onResult, onAbandon, raf, caf, heroStyle, zone, weapon, onSword });
  let stopped = false, frame = 0, previous = null;
  const controller = new AbortController();
  const text = document.createElement('p'); text.setAttribute('aria-live', 'polite');
  const gauge = document.createElement('progress'); gauge.max = 100; gauge.setAttribute('aria-label', tr('play.power'));
  const action = document.createElement('button'); action.type = 'button';
  action.className = 'gold training-action'; action.style.touchAction = 'none';
  action.style.minHeight = '100px'; action.style.fontSize = '1.2rem';
  gauge.style.width = '100%'; gauge.style.height = '24px';
  const cool = document.createElement('button'); cool.type = 'button'; cool.textContent = tr('play.cool'); cool.style.minHeight = '48px';
  host.replaceChildren(text, gauge, action);
  let swordCanvas = null, swordAt = -Infinity;
  if (station === 'dab' && heroStyle) {
    swordCanvas = document.createElement('canvas'); swordCanvas.width = 360; swordCanvas.height = 240;
    swordCanvas.className = 'training-sword-animation'; swordCanvas.setAttribute('aria-label', tr('play.training'));
    Object.assign(swordCanvas.style, { display:'block', maxWidth:'100%', height:'180px', flex:'0 0 auto', margin:'0 auto', objectFit:'contain' });
    host.insertBefore(swordCanvas, action);
  }
  if (TRAINING_GAMES[station].kind === 'fire') host.append(cool);
  const frozen = () => paused() || document.hidden;
  const input = a => {
    if (stopped || frozen()) return;
    const before = engine.view();
    engine.input(a);
    if (swordCanvas && a === 'hit' && !before.used && !before.done) { swordAt = before.time; onSword(); }
  };
  const listen = (el, name, fn) => el.addEventListener(name, fn, { signal:controller.signal });
  listen(document, 'visibilitychange', () => { previous = null; if (document.hidden) engine.input('cancel'); });
  if (TRAINING_GAMES[station].kind === 'stone') {
    listen(action, 'pointerdown', e => { e.preventDefault(); action.setPointerCapture(e.pointerId); input('hold'); });
    listen(action, 'pointerup', () => { if (frozen()) engine.input('cancel'); else input('release'); });
    listen(action, 'pointercancel', () => engine.input('cancel'));
    listen(action, 'lostpointercapture', () => engine.input('cancel'));
    listen(action, 'blur', () => engine.input('cancel'));
    listen(action, 'keydown', e => { if ([' ', 'Enter'].includes(e.key)) { e.preventDefault(); input('hold'); } });
    listen(action, 'keyup', e => { if ([' ', 'Enter'].includes(e.key)) { e.preventDefault(); input('release'); } });
  } else listen(action, 'click', () => input('hit'));
  listen(cool, 'click', () => input('cool'));
  const stop = () => { if (stopped) return; stopped = true; caf(frame); controller.abort(); };
  const loop = now => {
    if (stopped) return;
    if (!alive()) { stop(); onAbandon(); return; }
    const dt = previous == null ? 0 : Math.max(0, Math.min(.1, (now - previous) / 1000));
    previous = now;
    const pause = frozen();
    if (pause) engine.input('cancel');
    else engine.step(dt);
    const v = engine.view();
    if (swordCanvas) {
      const ctx = swordCanvas.getContext('2d'); ctx.clearRect(0, 0, swordCanvas.width, swordCanvas.height);
      const elapsed = (v.time - swordAt) * 1000;
      if(elapsed>=0 && elapsed<SWORD_DURATION_MS)drawYamaSword(ctx,heroStyle,145,230,175,elapsed,1,weapon());
      else if(!drawYamaSwordIdle(ctx,heroStyle,145,230,175,v.time*1000,1,weapon()))drawYamaSword(ctx,heroStyle,145,230,175,0,1,weapon());
    }
    action.disabled = cool.disabled = pause;
    gauge.value = v.kind === 'fire' ? v.heat : v.kind === 'stone' ? v.lift : v.green ? 100 : 0;
    text.textContent = pause ? tr('play.paused') : `${Math.ceil(30 - v.time)}s · ${v.kind === 'fire' ? `🔥 ${Math.round(v.heat)} / 40–60` : `${v.round}/${v.rounds} · ✓ ${v.successes}${v.kind === 'stone' ? ` · ${Math.round(v.lift)} / 55–75` : ''}`}`;
    action.textContent = v.kind === 'fire' ? tr('play.fan') : v.kind === 'stone' ? tr('play.lift') : v.decoy ? tr('play.decoy') : tr('play.strike');
    action.style.background = v.green && !v.decoy ? '#247747' : '#674b38';
    if (v.done) {
      const score = engine.score();
      const completed = v.kind === 'fire' ? score >= 60 : v.successes >= (v.kind === 'sword' ? 8 : 6);
      stop(); onResult({ sessionId:session.id, score, completed }); return;
    }
    frame = raf(loop);
  };
  frame = raf(loop);
  return stop;
}
