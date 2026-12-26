// talk-box.js — TK1: กล่องคุยแบบรูปตัวละครครึ่งตัว (แทนบับเบิลเหนือหัวตอนกดคุยตัวละครบนแผนที่)
// เลย์เอาต์ตามภาพจำลองที่คุณเป้อนุมัติ (Output/Review/talk-portrait/mock-*-v2.jpg): ยามาซ้าย · คู่สนทนาขวา · กล่องข้อความล่างกลาง
// ไฟล์นี้: (1) ตรรกะล้วนของ "เซสชันคุย" ที่เทสต์ได้ไม่ต้องมีเบราว์เซอร์ (2) ตัวสร้าง DOM ของกล่อง — ui.js เป็นคนถือสถานะเกม
import { revisedImageUrl } from './asset-preload.js';
import { tx, txName } from './story-en.js';

/** TK3b: รูปครึ่งตัวต้องกลับด้านไหม — hero (ซ้าย) ต้องหัน 'R' · npc (ขวา) ต้องหัน 'L' · ไม่รู้ทิศ/รูปโปรไฟล์ = ไม่กลับ */
export const FACE_WANTED = Object.freeze({ hero: 'R', npc: 'L' });
export const portraitNeedsFlip = (portrait, which) =>
  portrait?.kind === 'half' && (portrait.face === 'L' || portrait.face === 'R') && portrait.face !== FACE_WANTED[which];
export const TALK_BOX_MS = 30000;   // กล่องใหม่ผู้เล่นอ่านเอง: ไม่ปิดใน 6 วิแบบบับเบิลเดิม · ปิดเองเมื่อไม่แตะ 30 วิ (ใบงานให้ ≥ 20 วิ) · นับใหม่ทุกบท
/** TK2: HUD ที่อยู่ใต้รูป/กล่องคุย — inert + หรี่ระหว่างคุย (ไม่รวมแถบบน เงิน/เวลา · พัก/ตั้งค่าขวาบน · มินิแมพ) */
export const TALK_UNDER_HUD = '#team-hud, .hud-bottom-left, .map-controls, #town-action, .fabs';
export const TYPE_MS = 24;          // พิมพ์ทีละตัวอักษร (กลุ่มอักษรไทย) ตัวละ 24 ms ≈ 40 ตัวต่อวินาที

// ---------------------------------------------------------------- ตรรกะเซสชัน (ไม่แตะ DOM)
/** เซสชันคุย: id เป้าหมาย · n = บทที่แสดงแล้ว · until = เวลาหมดอายุ */
export const newTalkSession = (id, now = Date.now()) => ({ id, n: 0, until: now + TALK_BOX_MS });
/** เริ่มบทถัดไป — คืนค่า { n, more } (more = ยังกด "ถัดไป" ได้อีก) · ไม่เกิน maxLines */
export function advanceSession(sess, maxLines, now = Date.now()) {
  sess.n++; sess.until = now + TALK_BOX_MS;
  return { n: sess.n, more: sess.n < maxLines };
}
/** กติกาปิดกล่อง — พฤติกรรมเดิมของบับเบิล ยกเว้นไม่นับ 6 วิ: เป้าหมายหาย · หมดเวลา · เดินห่างเกิน dismiss · เปิด dialog · จบเกม · เข้าศึก */
export function talkShouldClose({ found, now, until, distance, dismiss, dlgOpen = false, over = false, battle = false }) {
  return !found || now > until || distance > dismiss || !!dlgOpen || !!over || !!battle;
}
/** แตะ/E/Space: กำลังพิมพ์ → แสดงครบก่อน · ไม่งั้นไปบทถัดไป (หรือปิดถ้าเป็นบทสุดท้าย) */
export const tapAction = ({ typing, more }) => typing ? 'finish' : more ? 'next' : 'close';

// ---------------------------------------------------------------- ตัวพิมพ์ทีละตัว
/** ตัดข้อความเป็นกลุ่มอักษร (สระ/วรรณยุกต์ไทยต้องไม่ลอยก่อนพยัญชนะ) */
export function textUnits(text) {
  try { return Array.from(new Intl.Segmenter('th', { granularity: 'grapheme' }).segment(String(text)), s => s.segment); }
  catch { return Array.from(String(text)); }
}
/** พิมพ์ข้อความลง `shown` (ส่วนที่พิมพ์แล้ว) และ `rest` (ส่วนที่เหลือ ซ่อนไว้ให้ตัดบรรทัดไม่กระโดด) · reduced = แสดงครบทันที */
export function createTypewriter(shown, rest, { ms = TYPE_MS, reduced = false, timers = globalThis, onDone = () => {} } = {}) {
  let units = [], i = 0, id = null;
  const paint = () => { shown.textContent = units.slice(0, i).join(''); rest.textContent = units.slice(i).join(''); };
  const stop = () => { if (id != null) { timers.clearInterval(id); id = null; } };
  const api = {
    start(text) {
      stop(); units = textUnits(text); i = 0;
      if (reduced || !units.length) { i = units.length; paint(); onDone(); return api; }
      paint();
      id = timers.setInterval(() => { i = Math.min(units.length, i + 1); paint(); if (i >= units.length) { stop(); onDone(); } }, ms);
      return api;
    },
    finish() { if (!api.typing) return false; stop(); i = units.length; paint(); onDone(); return true; },
    get typing() { return id != null; },
    destroy: stop,
  };
  return api;
}

/** FB6-ZB4a: the name plate carries the speaker's name only. A stage direction in brackets before or after it - "(เสียงนอกจอ ก่อนเห็นตัว) พ่อค้า",
 *  "พ่อค้า (หอบ)" - is not part of the name; "จดหมาย (โกคุ)" (a letter from someone) is. */
export function speakerName(who) {
  const name = String(who || '').trim().replace(/^(\([^)]*\)\s*)+/, '');
  return /^(จดหมาย|Letter)\b|^จดหมาย/.test(name) ? name : name.replace(/(\s+\([^)]*\))+$/, '');
}

// ---------------------------------------------------------------- DOM
/** TK3b: มีกล่องคุยเปิดอยู่กี่ใบ — แผนที่ (scene.js) ซ่อนบทพูดบนหัวตัวละครตอนเปิด · createTalkBox +1 · destroy -1 (ทุกทางปิดผ่าน destroy ตัวเดียว) */
let openBoxes = 0;
export const isTalkBoxOpen = () => openBoxes > 0;

const prefersReduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * กล่องคุย 1 ใบ (สร้างตอนเปิดคุย · ทิ้งตอนปิด)
 * view = { who, text, speaker:'npc'|'hero'|'none', hero:{url,kind}|null, npc:{url,kind}|null, nextLabel, actionsHtml, extraHtml? }
 * handlers = { onTap() } — แตะกล่อง/ปุ่มถัดไป · ปุ่มเควสต์ (data-quest-owner) ไม่นับเป็นการแตะ ui.js ผูกเอง
 */
export function createTalkBox({ doc = globalThis.document, host = doc?.body, onTap = () => {} } = {}) {
  const root = doc.createElement('div');
  root.className = 'tk-stage entering'; root.id = 'talk-stage'; root.dataset.speaker = 'npc';
  root.innerHTML = `
    <div class="tk-fig tk-hero" hidden><img alt="" draggable="false"></div>
    <div class="tk-fig tk-npc" hidden><img alt="" draggable="false"></div>
    <div class="tk-box" role="dialog" aria-live="polite">
      <div class="tk-name"><span></span></div>
      <div class="tk-line"><p class="tk-text"><span class="tk-shown"></span><span class="tk-rest" aria-hidden="true"></span></p><div class="tk-extra" hidden></div></div>
      <div class="tk-foot">
        <div class="tk-actions"></div>
        <span class="tk-arrow" aria-hidden="true"></span>
        <button type="button" class="tk-next"></button>
      </div>
    </div>`;
  host.appendChild(root); openBoxes++;
  // TK2: the HUD under the portraits (team ring + "จัดทีม", Yama card / book / bag, court buttons, town action, fab) stays visible but is inert while
  // talking — no click/Tab reaches it (it would open dialogs through the stage) — and talk-box.css dims it. Released again in destroy().
  const underHud = [...(doc.querySelectorAll?.(TALK_UNDER_HUD) || [])];
  underHud.forEach(e => e.setAttribute('inert', ''));
  const q = s => root.querySelector(s);
  const figs = { hero: q('.tk-hero'), npc: q('.tk-npc') };
  const nameEl = q('.tk-name span'), line = q('.tk-text'), extra = q('.tk-extra'), actions = q('.tk-actions'), nextBtn = q('.tk-next');
  let typer = null, destroyed = false, enterTimer = 0;
  root.addEventListener('animationend', e => { if (e.target === root) root.classList.remove('entering'); });
  enterTimer = setTimeout(() => root.classList.remove('entering'), 400);

  const setFig = (which, portrait) => {
    const fig = figs[which], img = fig.querySelector('img');
    if (!portrait?.url) { fig.hidden = true; img.removeAttribute('src'); delete fig.dataset.src; return; }
    fig.hidden = false; fig.classList.toggle('profile', portrait.kind === 'profile');
    fig.classList.toggle('whole', !!portrait.whole); fig.classList.toggle('high', portrait.whole === 'high'); fig.style.scale = portrait.size || '';      // a whole standing figure: drawn larger, legs behind the box, so its face matches the half portraits
    // TK3b: ยามา (ซ้ายจอ) ต้องหันขวา · คู่สนทนา (ขวาจอ) ต้องหันซ้าย — รูปที่หันผิดฝั่งกลับด้วย CSS scaleX(-1) ที่ <img> · รูปโปรไฟล์ไม่กลับ
    fig.classList.toggle('flip', portraitNeedsFlip(portrait, which));
    if (fig.dataset.src !== portrait.url) {                 // รูปเดิมไม่โหลดซ้ำ/ไม่เด้งเข้าใหม่ระหว่างบท
      fig.dataset.src = portrait.url; fig.classList.remove('ready');
      img.onload = () => { if (fig.dataset.src === portrait.url) fig.classList.add('ready'); };
      img.onerror = () => { if (fig.dataset.src === portrait.url) { fig.hidden = true; } };   // ไฟล์หาย = ไม่แสดงรูป (ชื่อ+ข้อความยังอยู่)
      img.src = revisedImageUrl(portrait.url);
      if (img.complete && img.naturalWidth) fig.classList.add('ready');
    }
  };

  // ZB4a: a long name gets smaller letters until it sits inside its plate (12 px at least)
  const fitName = plate => {
    plate.style.fontSize = '';
    if (plate.hidden || typeof getComputedStyle !== 'function') return;
    for (let size = parseFloat(getComputedStyle(plate).fontSize); size > 12 && plate.scrollWidth > plate.clientWidth; size--) plate.style.fontSize = `${size - 1}px`;
  };

  const handleTap = ev => {
    // A choice can replace its own button before the click bubbles here.  A form under the line (extraHtml) is not a tap either.
    const path = ev.composedPath();
    if (path.includes(actions) || path.includes(extra)) return;
    ev.stopPropagation(); onTap();
  };
  q('.tk-box').addEventListener('click', handleTap);

  const api = {
    el: root,
    get typing() { return !!typer?.typing; },
    get actionsEl() { return actions; },
    show(view) {
      if (destroyed) return api;
      root.dataset.speaker = view.speaker === 'hero' || view.speaker === 'none' ? view.speaker : 'npc';     // 'none' = narration: both dim
      setFig('hero', view.hero); setFig('npc', view.npc);
      const who = txName(speakerName(view.who)), words = tx(view.text);   // EN1-D: display only
      nameEl.textContent = who;
      q('.tk-name').hidden = !who;
      fitName(q('.tk-name'));
      nextBtn.textContent = view.nextLabel || '';
      nextBtn.setAttribute('aria-label', view.nextLabel || '');
      actions.innerHTML = view.actionsHtml || '';
      actions.hidden = !view.actionsHtml;
      extra.innerHTML = view.extraHtml || '';
      extra.hidden = !view.extraHtml;
      root.classList.remove('done');
      line.setAttribute('aria-label', words);
      typer?.destroy();
      typer = createTypewriter(q('.tk-shown'), q('.tk-rest'), { reduced: prefersReduced(), onDone: () => root.classList.add('done') }).start(words);
      return api;
    },
    /** แสดงข้อความครบ (ถ้ากำลังพิมพ์) */
    finish() { return typer ? typer.finish() : false; },
    destroy() {
      if (destroyed) return; destroyed = true; openBoxes = Math.max(0, openBoxes - 1);
      typer?.destroy(); clearTimeout(enterTimer); root.remove();
      underHud.forEach(e => e.removeAttribute('inert'));
    },
  };
  return api;
}
