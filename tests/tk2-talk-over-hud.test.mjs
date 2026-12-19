// TK2: the half-body talk portraits + box sit above the team ring (#team-hud, "จัดทีม") and the ring is inert while talking.
// Real-browser proof (1920x1080 screenshots + hit-testing) is scripts/tk2-evidence.py; this file locks the layer order and the inert switch.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createTalkBox} from '../src/talk-box.js';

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

test('TK2 inert: opening the box makes #team-hud inert, closing it (destroy) releases it again', () => {
  const hud = el();
  const doc = {createElement: () => el(), getElementById: id => id === 'team-hud' ? hud : null};
  const box = createTalkBox({doc, host: {appendChild() {}}});
  assert.ok(hud.hasAttribute('inert'), 'ring is inert while the talk box is open (no click / Tab reaches จัดทีม)');
  box.destroy();
  assert.ok(!hud.hasAttribute('inert'), 'ring works again after the talk closes');
  box.destroy();
  assert.ok(!hud.hasAttribute('inert'), 'second destroy is harmless');
});

test('TK2 inert: pages without #team-hud still open a talk box', () => {
  const doc = {createElement: () => el(), getElementById: () => null};
  const box = createTalkBox({doc, host: {appendChild() {}}});
  assert.doesNotThrow(() => box.destroy());
});

test('TK2 css: the ring is dimmed (not hidden, not moved) while inert, with the same dim as the silent speaker', () => {
  const css = read('src/talk-box.css');
  const rule = css.match(/#team-hud\[inert\]\{([^}]*)\}/)?.[1];
  assert.ok(rule, 'rule exists');
  assert.match(rule, /filter:brightness\(\.45\) saturate\(\.6\)/);
  assert.doesNotMatch(rule, /display|visibility|opacity|transform|position|width|height/, 'never hidden or resized');
  assert.match(css, /\.tk-fig\{[^}]*height:50vh/, 'portrait size unchanged (50vh)');
});
