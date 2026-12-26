// C1226-FIX (owner 26 Dec): four small fixes before main
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { afterThumbUp, THUMB_LEAD_MS } from '../src/yama-trial-idle.js';
import { fitComicDialog } from '../src/cutscene-presentation.js';
import { BOOK_LABELS, mirrorBookLabel } from '../src/yama-book-label.js';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

// ---- 1. the thumb up is seen before the warrant ----
function desk(frame) {
  const listeners = new Map(), timers = [], host = { name:'trial' };
  const win = { addEventListener:(type, fn) => listeners.set(type, fn), removeEventListener:(type, fn) => { if (listeners.get(type) === fn) listeners.delete(type); } };
  const send = (type, dialog = host) => {
    let blocked = false;
    listeners.get(type)?.({ type, target:{ closest:() => dialog }, preventDefault() {}, stopImmediatePropagation() { blocked = true; } });
    return blocked;
  };
  let issued = 0;
  const press = () => afterThumbUp(host, { dataset:{ yamaIdleFrame:frame } }, () => issued++, { win, later:(fn, ms) => timers.push({ fn, ms }) });
  return { press, send, timers, listeners, host, issued:() => issued, run:() => timers.splice(0).forEach(t => t.fn()) };
}

test('1: with a thumb on screen the warrant waits, and nothing can be pressed or issued twice meanwhile', () => {
  assert.ok(THUMB_LEAD_MS >= 600 && THUMB_LEAD_MS <= 800);
  const d = desk('thumbsUp0');
  d.press();
  assert.equal(d.issued(), 0, 'not yet');
  assert.deepEqual(d.timers.map(t => t.ms), [THUMB_LEAD_MS]);
  d.press(); d.press();
  assert.equal(d.timers.length, 1, 'a second press starts nothing');
  for (const type of ['click', 'keydown', 'keyup', 'change', 'cancel']) assert.ok(d.send(type), `${type} is held back (buttons, Enter, Space, Esc)`);
  assert.ok(!d.send('click', { name:'pause' }), 'the pause window stays usable');
  d.run();
  assert.equal(d.issued(), 1, 'issued once');
  assert.equal(d.listeners.size, 0, 'and the desk is free again');
  d.press(); d.run();
  assert.equal(d.issued(), 2, 'the next warrant works the same way');
});

test('1: no drawn thumb (reduced motion, pictures not loaded) = no wait at all', () => {
  for (const frame of [undefined, '', 'open4', 'pose0']) {
    const d = desk(frame);
    d.press();
    assert.equal(d.issued(), 1, String(frame));
    assert.equal(d.timers.length + d.listeners.size, 0);
  }
});

test('1: both courts go through the wait, and issue what was chosen at the press', () => {
  const ui = read('src/ui.js'), go = ui.slice(ui.indexOf('if (go) go.onclick'), ui.indexOf('function trialCameraAttach'));
  assert.ok(go.indexOf('const st = pick.st, cr = pick.cr, inten = pick.inten') < go.indexOf('afterThumbUp('), 'choices are read at the press');
  for (const act of ['resolveSitaCase', 'startBattle', 'doVerdict']) assert.ok(go.indexOf(act) > go.indexOf('afterThumbUp('), `${act} is inside the wait`);
  assert.match(go, /if \(gen !== dlgGen \|\| !dlg\.open\) return;/, 'a desk closed or replaced meanwhile issues nothing');
  assert.match(ui, /lead:act=>\{const gen=dlgGen;afterThumbUp\(dlg,/);
  const court = read('src/boss-court-view.js');
  assert.match(court, /const pick=\{\.\.\.docket\.pick\};\s*\(hooks\.lead\|\|\(act=>act\(\)\)\)\(\(\)=>\{if\(active\(\)&&sentenceBoss\(g,pick\)\)/);
  assert.match(court, /if\(keepYama\)dialog\.querySelector\('\.fig\.you img'\)\?\.replaceWith\(keepYama\);/, 'the live picture survives a repaint');
});

// ---- 2. the comic window stays on screen ----
function comic({ screen, caption, width = 1000 }) {
  const style = new Map(), classes = new Set();
  const dialog = {
    scrollTop:32,
    classList:{ add:c => classes.add(c), remove:c => classes.delete(c), contains:c => classes.has(c) },
    style:{ setProperty:(k, v) => style.set(k, v) },
    get offsetWidth() { return classes.has('comic-fitted') ? parseInt(style.get('--comic-fit'), 10) : width; },
    get scrollHeight() { return Math.round(this.offsetWidth * 9 / 16 + caption); },
    get clientHeight() { return Math.min(Math.round(screen * .95), this.scrollHeight); },
    querySelector:() => ({ get offsetWidth() { return dialog.offsetWidth; }, get offsetHeight() { return Math.round(dialog.offsetWidth * 9 / 16); } }),
  };
  return dialog;
}

test('2: a comic taller than the screen is narrowed until all of it fits, the painting keeping its ratio', () => {
  const d = comic({ screen:768, caption:196 });   // 562 + 196 = 758 > 730: what the Zone 4 border boss scenes did at 1366x768
  fitComicDialog(d);
  assert.ok(d.classList.contains('comic-fitted'));
  assert.ok(d.scrollHeight <= d.clientHeight && d.offsetWidth < 1000 && d.offsetWidth > 900, String(d.offsetWidth));
  assert.equal(d.scrollTop, 0, 'back at its top edge');
});

test('2: a window that fits (1920x1080, 1440x900) is not touched, and a phone held sideways behaves as before', () => {
  for (const screen of [1080, 900]) { const d = comic({ screen, caption:196 }); fitComicDialog(d); assert.equal(d.offsetWidth, 1000); assert.ok(!d.classList.contains('comic-fitted')); }
  const low = comic({ screen:390, caption:196, width:810 });
  fitComicDialog(low);
  assert.ok(!low.classList.contains('comic-fitted'));
  assert.match(read('index.html'), /dialog\.intro-comic-dialog\.comic-fitted\{width:var\(--comic-fit\)\}/);
});

// ---- 3. the lettering on the Zone 2 book ----
const names = ['book-idle', 'trial-think', 'trial-scratch', 'trial-thumbsUp', 'trial-doze'];
const { frame:FRAME_LABEL, painting:PAINTING_LABEL } = BOOK_LABELS.asia;
// the shipped pictures, decoded here: the label's rectangle of all 20 frames and of the still painting
const crops = JSON.parse(execFileSync('python3', ['-c', `
import base64, json
from PIL import Image
out = []
def cut(path, ox, rect, name):
    x, y, w, h = rect
    out.append({'name': name, 'data': base64.b64encode(Image.open(path).convert('RGBA').crop((ox + x, y, ox + x + w, y + h)).tobytes()).decode()})
for n in ${JSON.stringify(names)}:
    for f in range(4): cut(f'img/yama-animation-v1/asia/{n}.webp', f * 320, ${JSON.stringify(FRAME_LABEL.rect)}, f'{n} {f}')
cut('img/Asia/hero-yama-asia.webp', 0, ${JSON.stringify(PAINTING_LABEL.rect)}, 'painting')
print(json.dumps(out))
`], { cwd:new URL('..', import.meta.url), encoding:'utf8', maxBuffer:1 << 26 }));

const isGilt = (d, i) => d[i] >= 150 && d[i + 1] >= 100 && d[i] - d[i + 2] >= 40 && d[i + 1] <= d[i] * .87 && d[i + 1] >= d[i] * .54;
const isHand = (d, i) => d[i] >= 130 && d[i + 1] < d[i] * .4;

test('3: every Zone 2 picture gets its lettering turned round; hands and everything outside the cover stay as drawn', () => {
  assert.equal(crops.length, 21);
  for (const { name, data } of crops) {
    const label = name === 'painting' ? PAINTING_LABEL : FRAME_LABEL, [ox, oy, w, h] = label.rect;
    const before = new Uint8ClampedArray(Buffer.from(data, 'base64')), after = Uint8ClampedArray.from(before);
    const changed = mirrorBookLabel(after, w, h, label, ox, oy);
    assert.ok(changed > 300, `${name}: ${changed}`);
    let left = w, right = 0;
    const gilt = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4, moved = [0, 1, 2].some(c => before[i + c] !== after[i + c]);
      assert.equal(after[i + 3], before[i + 3], `${name}: the outline is the same`);
      if (moved) {
        assert.ok(!isHand(before, i), `${name}: a hand pixel was written at ${x + ox},${y + oy}`);
        assert.ok(x + ox >= label.box[0] - 2 && x + ox <= label.box[2] + 2, `${name}: outside the cover at x ${x + ox}`);
      }
      if (x + ox >= label.box[0] && x + ox < label.box[2] && y + oy >= label.box[1] && y + oy < label.box[3] - 2 && isGilt(before, i)) {
        gilt.push([x, y]); left = Math.min(left, x); right = Math.max(right, x);
      }
    }
    // each gilt pixel is now found at its mirror place (within a pixel), not where it was drawn
    const near = (data2, x, y) => [-2, -1, 0, 1, 2].some(dy => y + dy >= 0 && y + dy < h && isGilt(data2, ((y + dy) * w + x) * 4));
    const share = gilt.filter(([x, y]) => near(after, left + right - x, y)).length / gilt.length;
    assert.ok(share > .75, `${name}: ${share.toFixed(2)} of the lettering arrived mirrored`);
  }
});

test('3: only the Zone 2 outfit has a lettering to turn, and a different drawing is left alone', () => {
  assert.deepEqual(Object.keys(BOOK_LABELS), ['asia']);
  const plain = new Uint8ClampedArray(52 * 68 * 4).fill(255), copy = Uint8ClampedArray.from(plain);
  assert.equal(mirrorBookLabel(plain, 52, 68, FRAME_LABEL, 116, 300), 0);
  assert.deepEqual(plain, copy);
  const src = read('src/yama-trial-idle.js');
  assert.match(src, /if \(!label\) return sheet;/);
  assert.match(src, /img\.addEventListener\('load', still/, 'reduced motion: the still painting is turned too');
  assert.match(read('index.html'), /yama-book-label\.js\?v=20261226-c1226fix"/);
});
