import { t as tr } from '../../i18n.js';
// B8 sawan → บุญ — Breathing training. Hold while the circle breathes in, release when it breathes out; 8 breaths, 32 s.
// A round counts when BOTH the press (near the start of the inhale) and the release (near the start of the exhale)
// land within TOLERANCE seconds of the cue. Score rewards accuracy; 6 of 8 rounds must count.
import { el, clockText } from './kit.js';

export const SECONDS = 32, ROUNDS = 8, LEAD = 1.6, PERIOD = 3.8, INHALE = 1.9, TOLERANCE = .6, CAPTURE = 1.2, NEED = 6;
const EPS = 1e-6;   // frame-step float error must not flip a boundary press
const cueStart = r => LEAD + r * PERIOD;

export function create() {
  let time = 0, holdFrom = null, stray = 0;
  const rounds = Array.from({ length: ROUNDS }, () => null);   // null | { ok, error }
  const phaseAt = t => t < LEAD ? 'ready' : ((t - LEAD) % PERIOD) < INHALE ? 'in' : 'out';
  return {
    step(dt) {
      if (time >= SECONDS || !Number.isFinite(dt) || dt <= 0) return;
      time = Math.min(SECONDS, time + dt);
      if (time >= SECONDS) holdFrom = null;
    },
    input(action) {
      if (time >= SECONDS) return;
      if (action === 'hold') { if (holdFrom == null) holdFrom = time; return; }
      if (action === 'cancel') { holdFrom = null; return; }          // pause / tab hidden / pointer lost: discard the breath
      if (action !== 'release' || holdFrom == null) return;
      const press = holdFrom, release = time; holdFrom = null;
      const r = Math.round((press - LEAD) / PERIOD);
      // a press more than CAPTURE s from any cue is just a stray touch: it neither scores nor uses up a round
      if (r < 0 || r >= ROUNDS || rounds[r] || Math.abs(press - cueStart(r)) > CAPTURE) { stray++; return; }
      const early = Math.abs(press - cueStart(r)), late = Math.abs(release - (cueStart(r) + INHALE));
      rounds[r] = early <= TOLERANCE + EPS && late <= TOLERANCE + EPS ? { ok: true, error: (early + late) / 2 } : { ok: false, error: Math.max(early, late) };
    },
    view() {
      const phase = phaseAt(time), local = time < LEAD ? 0 : (time - LEAD) % PERIOD;
      const round = Math.min(ROUNDS - 1, Math.max(0, Math.floor((time - LEAD) / PERIOD)));
      const progress = phase === 'in' ? local / INHALE : phase === 'out' ? 1 - (local - INHALE) / (PERIOD - INHALE) : 0;
      return { kind: 'breath', time, seconds: SECONDS, phase, round: round + 1, rounds: ROUNDS, progress,
        holding: holdFrom != null, results: rounds.map(x => x == null ? null : x.ok), stray, successes: rounds.filter(x => x?.ok).length,
        done: time >= SECONDS };
    },
    score() { return Math.round(rounds.reduce((sum, x) => sum + (x?.ok ? 70 + 30 * (1 - x.error / TOLERANCE) : 0), 0) / ROUNDS); },
    completed() { return rounds.filter(x => x?.ok).length >= NEED; },
  };
}

export function mount(host, engine, ctx) {
  const info = el('p', { cls: 'tr-info' });
  const cue = el('p', { cls: 'tr-cue' });
  const ring = el('div', { cls: 'tr-breath-ring' });
  const orb = el('div', { cls: 'tr-breath-orb' });
  ring.append(orb);
  const dots = Array.from({ length: ROUNDS }, () => el('span', { cls: 'tr-dot', text: '○' }));
  const row = el('div', { cls: 'tr-dots', attrs: { 'aria-hidden': 'true' } }, ...dots);
  const hold = el('button', { type: 'button', cls: 'tr-hold', text: tr('play.hold') });
  hold.style.touchAction = 'none';
  host.replaceChildren(info, cue, ring, row, hold);
  ctx.listen(hold, 'pointerdown', e => { e.preventDefault(); hold.setPointerCapture?.(e.pointerId); ctx.input('hold'); });
  ctx.listen(hold, 'pointerup', () => { if (ctx.frozen()) engine.input('cancel'); else ctx.input('release'); });
  for (const name of ['pointercancel', 'lostpointercapture', 'blur']) ctx.listen(hold, name, () => engine.input('cancel'));
  ctx.listen(hold, 'keydown', e => { if ([' ', 'Enter'].includes(e.key)) { e.preventDefault(); if (!e.repeat) ctx.input('hold'); } });
  ctx.listen(hold, 'keyup', e => { if ([' ', 'Enter'].includes(e.key)) { e.preventDefault(); ctx.input('release'); } });
  return {
    update(v, pause) {
      const scale = .3 + .7 * v.progress;
      orb.style.transform = `scale(${scale.toFixed(3)})`;
      ring.setAttribute('class', `tr-breath-ring ${v.phase}${v.holding ? ' holding' : ''}`);
      cue.textContent = pause ? tr('play.paused')
        : v.phase === 'ready' ? tr('play.ready')
        : v.phase === 'in' ? tr('play.inhale') : tr('play.exhale');
      info.textContent = clockText(`${v.round}/${v.rounds} · ✓ ${v.successes}/${NEED}`, v.seconds, v.time);
      v.results.forEach((r, i) => {
        const missed = r == null && v.time > cueStart(i) + INHALE + TOLERANCE;
        const state = r === true ? 'ok' : r === false || missed ? 'bad' : '';
        dots[i].textContent = state === 'ok' ? '✓' : state === 'bad' ? '✗' : '○';
        dots[i].setAttribute('class', `tr-dot${state ? ` ${state}` : ''}`);
      });
      hold.disabled = pause;
      hold.setAttribute('aria-pressed', String(v.holding));
    },
  };
}

// Hold during the inhale and release where the rings meet.
export function meditation() {
  const period = 3.5;
  let time = 0, hits = 0, attempted = -1, held = -1;
  const cycle = () => Math.floor(time / period);
  const scale = () => 1 - .8 * ((time % period) / period);
  const aligned = () => Math.abs(scale() - .45) <= .05 + EPS;
  return {
    step(dt) { if (dt > 0 && hits < 5) time = Math.min(SECONDS, time + dt); },
    input(action) {
      if (action === 'cancel') { held = -1; return; }
      if (time >= SECONDS || hits >= 5 || attempted === cycle()) return;
      if (action === 'hold') {
        // A click on the overlap counts immediately. An earlier press still needs a timed release.
        if (held === cycle()) return;
        if (aligned()) { hits++; attempted = cycle(); }
        else if (scale() > .50) held = cycle();
        return;
      }
      if (action !== 'release' || held !== cycle()) return;
      held = -1;
      attempted = cycle();
      if (aligned()) hits++;
    },
    view: () => ({time, seconds:SECONDS, hits, aligned:aligned(), holding:held === cycle(), scale:scale(), attempted:attempted === cycle(), done:hits >= 5 || time >= SECONDS}),
    completed: () => hits >= 5, score: () => hits * 20
  };
}

export function mountMeditation(host,engine,ctx) {
  const info = el('p',{cls:'tr-info'});
  const wave = el('div',{cls:'meditation-wave'});
  const ring = el('div',{cls:'tr-breath-ring meditation-ring'},wave);
  const tap = el('button',{type:'button',cls:'tr-hold',text:tr('play.buddho')});
  const cue = el('p',{cls:'tr-cue'});
  host.replaceChildren(info,ring,cue,tap);
  ctx.listen(tap,'pointerdown',e=>{
    if (!e.isPrimary || e.button !== 0) return;
    e.preventDefault();tap.setPointerCapture?.(e.pointerId);ctx.input('hold');
  });
  ctx.listen(tap,'pointerup',e=>{if(e.isPrimary)ctx.input('release');});
  for(const event of ['pointercancel','lostpointercapture','blur']) ctx.listen(tap,event,()=>engine.input('cancel'));
  ctx.listen(tap,'keydown',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();if(!e.repeat)ctx.input('hold');}});
  ctx.listen(tap,'keyup',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();ctx.input('release');}});
  tap.focus();
  return {update(v,paused) {
    const progress = (1 - v.scale) / .8;
    const inhalePeak = (1 - .45) / .8;
    const breath = progress <= inhalePeak ? progress / inhalePeak : (1 - progress) / (1 - inhalePeak);
    const pose = Math.round(11 * (.5 - .5 * Math.cos(Math.PI * breath)));
    ctx.art?.breathPose?.(pose);
    tap.classList.toggle('ready',v.aligned && !paused && !v.attempted);
    const hint = paused ? tr('play.pause') : v.attempted || v.scale < .4 ? tr('play.wait')
      : v.aligned ? (v.holding ? tr('play.release') : tr('play.press'))
      : v.holding ? tr('play.keep') : tr('play.align');
    if (cue.textContent !== hint) cue.textContent = hint;
    tap.setAttribute('aria-pressed',String(v.holding));
    wave.style.transform = 'scale('+v.scale+')';
    info.textContent = clockText(tr('play.breath')+v.hits+'/5',v.seconds,v.time);
    tap.setAttribute('aria-disabled',String(paused || v.attempted));
  }};
}
