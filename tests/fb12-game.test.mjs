// FB12-G (owner 25 Dec, trailer V9.1 comments)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('MP1: the marker over a soul does not wear the queue card panel', () => {
  const html = read('index.html');
  assert.match(html, /^\.soul\{background:/m, 'the queue card rule that leaked onto the marker is still there');
  assert.match(html, /#ov \.mark\.soul \{ background:none; border-color:transparent; \}/);
});
