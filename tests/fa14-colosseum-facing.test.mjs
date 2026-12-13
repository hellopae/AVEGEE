// FA14 (Dale merge6): the standing picture of every colosseum fighter faces the same way as the new fight poses (drawn facing LEFT), so a move does not snap the figure round.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {foeNeedsMirror, foeFaceClass} from '../src/battle-facing.js';
const man = JSON.parse(readFileSync(new URL('../img/combat-animation-v1/manifest.json', import.meta.url), 'utf8')).sprites;

test('FA14: col-s2 / col-s5 / col-s10 standing pictures are mirrored (drawn facing right) like col-s1/3/6/7/8/9', () => {
  for (const n of [1, 2, 3, 5, 6, 7, 8, 9, 10]) {
    assert.equal(foeNeedsMirror(`img/z4-events/col-s${n}.webp`), true, `col-s${n}`);
    assert.equal(foeFaceClass(`img/z4-events/col-s${n}.webp`), 'face-flip', `col-s${n}`);
  }
  assert.equal(foeNeedsMirror('img/z4-events/col-s4.webp'), false, 'the minotaur stands square on: unchanged');
});

test('FA14: every colosseum fight pose is registered as drawn facing left (face 1 / unset) - so the mirrored standing picture matches it', () => {
  for (let n = 1; n <= 10; n++) for (const mode of ['attack', 'ko']) {
    const r = man[`foe:col-s${n}:${mode}`];
    assert.ok(r, `foe:col-s${n}:${mode}`);
    assert.ok(r.face === undefined || r.face === 1, `col-s${n} ${mode} face`);
  }
});
