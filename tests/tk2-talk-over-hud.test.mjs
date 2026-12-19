// TK2: the half-body talk portraits + box sit above the team ring (#team-hud, "จัดทีม") and the ring is inert while talking.
// Real-browser proof (1920x1080 screenshots + hit-testing) is scripts/tk2-evidence.py; this file locks the layer order and the inert switch.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createTalkBox, TALK_UNDER_HUD} from '../src/talk-box.js';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const zOf = (css, selector) => {
  const m = css.match(new RegExp(`${selector.replace(/[.#]/g, '\\$&')}\\{[^}]*?z-index:(\\d+)`));
  assert.ok(m, `${selector} has a z-index`);
  return +m[1];
};

test('TK2 layers: talk stage is above the team ring and the frontier "จัดทีม" button, and the stage is a body child (no parent context to lose in)', () => {
  const talk = zOf(read('src/talk-box.css'), '.tk-stage');
  assert.ok(talk > zOf(read('src/team-hud.css'), '.team-hud'), 'talk > team-hud');
  assert.ok(talk > zOf(read('src/dungeon-view.css'), '.b12-fx .dungeon-team-button'), 'talk > dungeon team button');
  assert.match(read('src/talk-box.css'), /\.tk-stage\{position:fixed;inset:0;/, 'fixed, full-screen');
  assert.match(read('src/talk-box.js'), /host = doc\?\.body/, 'default host is body');
});

// minimal DOM: enough for createTalkBox() to build and tear down
const el = (extra = {}) => {
  const attrs = new Map(), kids = {};
  const node = {
    hidden: false, dataset: {}, textContent: '', innerHTML: '', style: {}, attrs,
    classList: {add() {}, remove() {}, toggle() {}, contains: () => false},
    setAttribute: (k, v) => attrs.set(k, String(v)), removeAttribute: k => attrs.delete(k), hasAttribute: k => attrs.has(k),
    addEventListener() {}, appendChild() {}, remove() {}, closest: () => null,
    querySelector(s) { return kids[s] ||= el(); },
    ...extra,
  };
  return node;
};

test('TK2 inert: opening the box makes every under-portrait HUD inert (ring, Yama card/book/bag, court buttons, town action, fab); closing releases them', () => {
  const sels = TALK_UNDER_HUD.split(',').map(x => x.trim());
  assert.deepEqual(sels, ['#team-hud', '.hud-bottom-left', '.map-controls', '#town-action', '.fabs']);
  const huds = sels.map(() => el());
  const top = [el(), el()];   // money/time bar + pause/settings stay live (not matched by the selector)
  const doc = {createElement: () => el(), querySelectorAll: sel => (assert.equal(sel, TALK_UNDER_HUD), huds)};
  const box = createTalkBox({doc, host: {appendChild() {}}});
  assert.ok(huds.every(h => h.hasAttribute('inert')), 'all inert while talking (no click / Tab goes through)');
  assert.ok(top.every(h => !h.hasAttribute('inert')));
  box.destroy();
  assert.ok(huds.every(h => !h.hasAttribute('inert')), 'all work again after the talk closes');
  box.destroy();
  assert.ok(huds.every(h => !h.hasAttribute('inert')), 'second destroy is harmless');
});

test('TK2 inert: the selector leaves out the top bar, pause/settings and the minimap, and every element in it exists in the page', () => {
  const html = read('index.html');
  for (const sel of TALK_UNDER_HUD.split(',').map(x => x.trim())) {
    const m = sel.startsWith('#') ? `id="${sel.slice(1)}"` : `class="${sel.slice(1)}`;
    assert.ok(html.includes(m), `${sel} exists in index.html`);
  }
  assert.doesNotMatch(TALK_UNDER_HUD, /hud-res|hud-top-right|town-map-panel|minimap|bell/);
});

test('TK2 inert: pages without those HUD elements still open a talk box', () => {
  const doc = {createElement: () => el(), querySelectorAll: () => []};
  const box = createTalkBox({doc, host: {appendChild() {}}});
  assert.doesNotThrow(() => box.destroy());
  const bare = {createElement: () => el()};   // no querySelectorAll at all
  assert.doesNotThrow(() => createTalkBox({doc: bare, host: {appendChild() {}}}).destroy());
});

test('TK2 css: the HUD is dimmed (not hidden, not moved) while inert, with the same dim as the silent speaker', () => {
  const css = read('src/talk-box.css');
  const rule = css.match(/#team-hud\[inert\],\.hud-bottom-left\[inert\],\.map-controls\[inert\],#town-action\[inert\],\.fabs\[inert\]\{([^}]*)\}/)?.[1];
  assert.ok(rule, 'rule exists');
  assert.match(rule, /filter:brightness\(\.45\) saturate\(\.6\)/);
  assert.doesNotMatch(rule, /display|visibility|opacity|transform|position|width|height/, 'never hidden or resized');
  assert.match(css, /\.tk-fig\{[^}]*height:50vh/, 'portrait size unchanged (50vh)');
});
