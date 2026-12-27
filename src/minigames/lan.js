import { t as tr } from '../i18n.js';
// src/minigames/lan.js — ลานตรากตรำ: "แบกหิน" (ชุดที่ 9 คุณเป้ 24 ก.ย. 2569)
// ที่มา: Minnie 6A (Output/Minnie/2026-09-18-avegee-station-minigames.md)
//
// แก้ตาม FIX LIST ของ Dale (Output/Dale/2026-09-24-avegee-batch9-review.md, FIX-2):
// เดิมขั้น 4 ต้องการอัตรากดรัว >6.25 ครั้ง/วิทางทฤษฎีแค่จะไม่ถอยหลัง ชนะได้จริงก็ต่อเมื่อกด 9 ครั้ง/วิ
// ต่อเนื่อง (เกินคนทั่วไป) — ลด decay ลง/เพิ่ม perTap ที่ขั้นสูง ให้อัตราที่ต้องการสุทธิไม่เกิน ~5-6
// ครั้ง/วิ และให้เวลารวมที่ขั้นสูงมีระยะพอ (18 วิ แทน 16 วิ)
import { makePowerControl } from './lan-controls.js';
import { clamp, el, lerpByLevel, rafLoop } from './util.js';

export default {
  name: 'แบกหิน',
  icon: '⛏️',
  tip: 'แตะรัว ๆ ที่ปุ่มเพื่อแบกหินไปให้ถึงธง — หยุดแตะแล้วแรงจะค่อย ๆ ลด',
  run(host, { zone="th", traineeArt, level, alive, onWin, onLose, held = () => false }) {
    const total = lerpByLevel(level, 19000, 18000);
    const perTap = lerpByLevel(level, 5.6, 4.2);      // เดิมเหลือ 3.2 ต่ำไป
    const decay = lerpByLevel(level, 0.010, 0.014);   // เดิมสูงสุด 0.020 แรงไป
    let prog = 0, done = false;
    const liftCycle = 1100;
    let liftStarted = null, repeatLift = false;

    const wrap = el('div', 'mg-lan');
    const lifter = el('div', 'mg-lan-lifter');
    wrap.style.backgroundImage='url("img/minigames/yard-'+zone+'.webp")';
    const custom=traineeArt||zone!=='th';
    if(custom){
      lifter.style.background='center bottom / contain no-repeat url("'+(traineeArt||'img/minigames/carry-'+zone+'.webp')+'")';
      if(traineeArt)lifter.classList.add('ally-lift');
    }
    lifter.setAttribute('aria-hidden', 'true');
    const track = el('div', 'mg-lan-track');
    const rock = el('div', 'mg-lan-rock', '🗿');
    const flag = el('div', 'mg-lan-flag', '🚩');
    rock.textContent='';
    const count=el('b','lift-count','0%');
    track.append(rock, flag,count);
    const timeBar = el('div', 'mg-bar'); const timeFill = el('div', 'mg-bar-fill'); timeBar.appendChild(timeFill);
    const power = makePowerControl(tr('play.strength'));
    const tapBtn = power.button;
    tapBtn.classList.add('mg-lan-tap');
    tapBtn.textContent = tr('play.tap');
    tapBtn.setAttribute('aria-label',tr('play.carry'));
    const stand = el('div', 'mg-lan-stand');   // FB12-MG1: the floor shadow is the stand's, the sprite sheet slides inside it
    stand.append(lifter);
    wrap.append(stand, track, timeBar, power.element);
    host.appendChild(wrap);

    function finish(won) { if (done) return; done = true; stop(); won ? onWin() : onLose(); }

    tapBtn.onclick = () => {
      if (done || held()) return;
      if (liftStarted === null) liftStarted = performance.now();
      else repeatLift = true;
      prog = Math.min(100, prog + perTap);
      rock.style.left = `${prog}%`;
      power.update(prog);
      if (prog >= 100) finish(true);
    };

    let start = performance.now();
    let last = start;
    const stop = rafLoop(now => {
      const dt = now - last; last = now;
      // FB12C-Y3: paused - the clock, the lift in progress and the slide back all wait, and go on from where they stood
      if (held()) { start += dt; if (liftStarted !== null) liftStarted += dt; return; }
      if (prog > 0) { prog = Math.max(0, prog - decay * dt); rock.style.left = `${prog}%`; }
      count.textContent=Math.floor(prog)+'%';
      track.style.setProperty('--fill',prog+'%');
      power.update(prog);
      if (liftStarted !== null) {
        const cycleProgress = clamp((now - liftStarted) / liftCycle, 0, 1);
        const raised = cycleProgress < .5 ? 2 * cycleProgress : 2 * (1 - cycleProgress);
        if(custom)lifter.style.transform='scaleY('+(.88+.12*raised)+') rotate('+(-3+raised*3)+'deg)';
        else lifter.style.backgroundPositionX = `${Math.round(raised * 7) * 100 / 7}%`;
        if (cycleProgress >= 1) {
          liftStarted = repeatLift ? now : null;
          repeatLift = false;
        }
      }
      const t = now - start;
      const p = Math.min(1, t / total);
      timeFill.style.width = `${100 * (1 - p)}%`;
      if (p >= 1) finish(false);
    }, alive);

    return () => { done = true; stop(); };
  },
};
