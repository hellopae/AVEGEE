// TK3: talk box frame B (css + art files) · TK3b: portrait facing (flip) and no map speech bubbles while the box is open.
// Real-browser proof: scripts/tk3-evidence.py (screens at 1920/1280/2560/390/360, flip + bubble checks).
import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync, statSync} from 'node:fs';
import {createTalkBox, isTalkBoxOpen, portraitNeedsFlip, FACE_WANTED} from '../src/talk-box.js';
import {TALK_PORTRAIT_FILES, TALK_PORTRAIT_FACE, talkPortrait} from '../src/talk-portraits.js';

const root = new URL('../', import.meta.url);
const read = p => readFileSync(new URL(p, root), 'utf8');

test('TK3 frame B: the three art files exist, the css points at them (slice values from the art README), the old gold line/diamonds are gone', () => {
  const css = read('src/talk-box.css');
  for (const f of ['talk-frame-b', 'talk-name-b', 'talk-next-b']) {
    assert.ok(existsSync(new URL(`img/ui/${f}.webp`, root)), f + '.webp');
    assert.ok(existsSync(new URL(`art-src/talk-frame/${f}.png`, root)), f + '.png source');
    assert.match(css, new RegExp(`url\\(\\.\\./img/ui/${f}\\.webp\\?v=tk3b\\)`), f + ' referenced');
  }
  assert.match(css, /talk-frame-b\.webp\?v=tk3b\) 168 108 108 108 fill \/ calc\(84 \* var\(--tk-u\)\) calc\(54 \* var\(--tk-u\)\) calc\(54 \* var\(--tk-u\)\) calc\(54 \* var\(--tk-u\)\) stretch/);
  assert.match(css, /talk-name-b\.webp\?v=tk3b\) 0 118 fill \/ 0 calc\(59 \* var\(--tk-u\)\) stretch/);
  assert.doesNotMatch(css, /\.tk-name::before|\.tk-name::after|inset 0 0 0 5px/, 'old diamonds + inset gold line removed');
  assert.match(css, /--tk-u:clamp\(/, 'frame unit is clamped (never too thin/thick)');
  assert.match(css, /\.tk-next\{[^}]*min-height:44px;min-width:84px/, 'hit area >= 84x44');
  for (const f of ['talk-frame-b', 'talk-name-b', 'talk-next-b']) assert.ok(statSync(new URL(`img/ui/${f}.webp`, root)).size < 60 * 1024, f + ' stays small');
});

test('TK3b faces: every portrait file in the manifest has face L or R, with the owner/Claudy table', () => {
  for (const name of TALK_PORTRAIT_FILES) assert.match(TALK_PORTRAIT_FACE[name] || '', /^[LR]$/, name);
  const R = ['yama', 'nira'], L = ['taan', 'guard'];
  for (const z of ['th', 'asia', 'west', 'cyberhell']) {
    for (const k of R) for (const n of TALK_PORTRAIT_FILES) if (n.startsWith(`${k}-${z}-`)) assert.equal(TALK_PORTRAIT_FACE[n], z === 'th' && n.endsWith('-normal') ? 'L' : 'R', n);
    for (const k of L) assert.equal(TALK_PORTRAIT_FACE[`${k}-${z}-normal`], 'L', k + z);
  }
  const want = {R: ['merchant-th', 'boatman-th', 'kan-asia', 'kan-cyberhell', 'plerng-th', 'plerng-asia', 'plerng-cyberhell', 'dam-th', 'dam-cyberhell', 'dam-west', 'boon-west', 'worker-th', 'worker-asia', 'worker-cyberhell'],
    L: ['kan-th', 'boon-th', 'boon-asia', 'boon-cyberhell', 'dam-asia', 'kan-west', 'plerng-west', 'worker-west']};
  for (const [face, list] of Object.entries(want)) for (const k of list) assert.equal(TALK_PORTRAIT_FACE[`${k}-normal`], face, k);
  assert.equal(talkPortrait('plerng', 'th', 'normal').face, 'R', 'talkPortrait() carries face');
});

test('TK3b flip: left side needs R, right side needs L; unknown face and profile pictures never flip', () => {
  assert.deepEqual(FACE_WANTED, {hero: 'R', npc: 'L'});
  const half = face => ({kind: 'half', url: 'x', face});
  assert.equal(portraitNeedsFlip(half('R'), 'hero'), false, 'Yama faces right on the left: keep');
  assert.equal(portraitNeedsFlip(half('L'), 'hero'), true);
  assert.equal(portraitNeedsFlip(half('R'), 'npc'), true, 'a right-side NPC that faces right is flipped (plerng)');
  assert.equal(portraitNeedsFlip(half('L'), 'npc'), false, 'taan faces left on the right: keep');
  assert.equal(portraitNeedsFlip(half(undefined), 'npc'), false);
  assert.equal(portraitNeedsFlip({kind: 'profile', url: 'x', face: 'R'}, 'npc'), false);
  assert.equal(portraitNeedsFlip(null, 'hero'), false);
  assert.match(read('src/talk-box.css'), /\.tk-fig\.flip img\{transform:scaleX\(-1\)\}/, 'flip is on the <img> (the figure owns the slide-in animation)');
  assert.doesNotMatch(read('src/talk-box.css').match(/\.tk-stage\.entering[^}]*\}/g).join(''), /scaleX/);
});

const el = () => {
  const attrs = new Map(), kids = {};
  const classes = new Set();
  return {hidden: false, dataset: {}, textContent: '', innerHTML: '', style: {}, attrs,
    classList: {add: c => classes.add(c), remove: c => classes.delete(c), toggle: (c, on) => (on ?? !classes.has(c)) ? classes.add(c) : classes.delete(c), contains: c => classes.has(c)},
    setAttribute: (k, v) => attrs.set(k, String(v)), removeAttribute: k => attrs.delete(k), addEventListener() {}, appendChild() {}, remove() {}, closest: () => null,
    removeClassSet: classes, querySelector(s) { return kids[s] ||= el(); }};
};

test('TK3b flip applies per figure in the box (hero stays, npc flips), no flip on profile, and the open counter follows create/destroy (every close path = destroy)', () => {
  assert.equal(isTalkBoxOpen(), false);
  const doc = {createElement: () => el(), querySelectorAll: () => []};
  const box = createTalkBox({doc, host: {appendChild() {}}});
  assert.equal(isTalkBoxOpen(), true);
  const figs = {};
  const q = box.el.querySelector.bind(box.el);
  box.show({who: 'x', text: 'y', speaker: 'npc', hero: {kind: 'half', url: 'a.webp', face: 'R'}, npc: {kind: 'half', url: 'b.webp', face: 'R'}, nextLabel: 'n'});
  assert.equal(q('.tk-hero').classList.contains('flip'), false);
  assert.equal(q('.tk-npc').classList.contains('flip'), true);
  box.show({who: 'x', text: 'y', speaker: 'npc', hero: {kind: 'half', url: 'a.webp', face: 'R'}, npc: {kind: 'half', url: 'b.webp', face: 'L'}, nextLabel: 'n'});
  assert.equal(q('.tk-npc').classList.contains('flip'), false, 'taan-like picture on the next line: no flip');
  box.show({who: 'x', text: 'y', speaker: 'npc', hero: {kind: 'profile', url: 'a.webp'}, npc: {kind: 'profile', url: 'b.webp', face: 'R'}, nextLabel: 'n'});
  assert.equal(q('.tk-npc').classList.contains('flip'), false, 'profile fallback never flips');
  const box2 = createTalkBox({doc, host: {appendChild() {}}});
  box.destroy(); box.destroy();
  assert.equal(isTalkBoxOpen(), true, 'second box still open; double destroy counts once');
  box2.destroy();
  assert.equal(isTalkBoxOpen(), false);
  void figs;
});

test('TK3b map bubbles: scene.js draws no crew bubble while the box is open and drops barks that were pending', () => {
  const scene = read('src/scene.js');
  assert.match(scene, /import \{isTalkBoxOpen\} from '\.\/talk-box\.js'/);
  const block = scene.slice(scene.indexOf('const talking = isTalkBoxOpen()'), scene.indexOf('// ---- ลูกไฟที่เพิ่งฟาด'));
  assert.match(block, /if \(talking\) \{ if \(c\.say\) \{ c\.say = null; c\.sayUntil = 0; \} continue; \}/);
  assert.match(block, /bubble\(ctx,/, 'bubbles still drawn when no talk box');
  assert.match(scene, /\n {2}const talking = isTalkBoxOpen\(\);\n {2}for \(const c of \(rescue \? \[\] : g\.crew\)\) \{/);
});
