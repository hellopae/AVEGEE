// T4/WN1 - Windows 10 (Segoe UI Emoji, Emoji 12.0 at best) draws an empty box for newer emoji.
// The owner's PC test showed the lotus (U+1FAB7, Emoji 14) as a box on the interrogation page.
// src/ and index.html must not type any emoji newer than the ones below; the lotus goes through src/emoji-safe.js (a picture).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { lotusIcon, iconize, LOTUS_CHAR, LOTUS_SRC } from '../src/emoji-safe.js';

const root = new URL('..', import.meta.url).pathname;
const TEXT = /\.(js|mjs|css|html|json)$/;

// Emoji 13.0+ and 12.0 in the 1FA70-1FAFF block, plus the 12.0 ice cube; every one of these is a box on a Windows 10 that has not got the 2019+ emoji font.
const risky = cp => (cp >= 0x1FA70 && cp <= 0x1FAFF) || cp === 0x1F9CA || (cp >= 0x1F9CB && cp <= 0x1F9CF)
  || (cp >= 0x1F6D6 && cp <= 0x1F6DF) || (cp >= 0x1F6FB && cp <= 0x1F6FF) || (cp >= 0x1F7E0 && cp <= 0x1F7F0)
  || (cp >= 0x1F972 && cp <= 0x1F979) || (cp >= 0x1F90C && cp <= 0x1F90F) || (cp >= 0x1F9A5 && cp <= 0x1F9AF)
  || (cp >= 0x1F9B0 && cp <= 0x1F9BF) || (cp >= 0x1F9C3 && cp <= 0x1F9C9);

// path -> reason. Keep empty unless a risky character is meant to be there.
const ALLOWED = {};

function walk(dir, out = []) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p, out); else if (TEXT.test(f)) out.push(p);
  }
  return out;
}

test('src/ and index.html have no emoji that Windows 10 cannot draw', () => {
  const found = [];
  for (const p of [...walk(join(root, 'src')), join(root, 'index.html')]) {
    if (ALLOWED[p.slice(root.length)]) continue;
    readFileSync(p, 'utf8').split('\n').forEach((line, i) => {
      for (const ch of line) if (risky(ch.codePointAt(0))) found.push(`${ch} U+${ch.codePointAt(0).toString(16).toUpperCase()} ${p.slice(root.length)}:${i + 1}`);
    });
  }
  assert.deepEqual(found, [], 'use img/item-lotus.webp (src/emoji-safe.js) or an older emoji');
});

test('the lotus is a real picture and old log lines with the character are turned into it', () => {
  assert.equal(LOTUS_SRC, 'img/item-lotus.webp');
  assert.ok(statSync(join(root, LOTUS_SRC)).size > 0);
  assert.match(lotusIcon(), /<img class="emoji-lotus" src="img\/item-lotus\.webp"/);
  const out = iconize(`${LOTUS_CHAR} บุญรับดอกบัวไว้`);
  assert.ok(!out.includes(LOTUS_CHAR));
  assert.match(out, /^<img class="emoji-lotus"[^>]*> บุญรับดอกบัวไว้$/);
  assert.equal(iconize('no lotus here'), 'no lotus here');
  assert.match(readFileSync(join(root, 'index.html'), 'utf8'), /\.emoji-lotus\{/);
});

test('the interrogation merit lines and the diagnosis merit row use the lotus picture, not a glyph', () => {
  const ui = readFileSync(join(root, 'src/ui.js'), 'utf8'), diag = readFileSync(join(root, 'src/diagnosis-ui.js'), 'utf8');
  assert.match(ui, /claim:lotusIcon\(\)/);
  assert.match(ui, /\$\{lotusIcon\(\)\} \$\{esc\(tx\(m\.t\)\)\}/);
  assert.match(ui, /iconize\(esc\(eventLogText\(l\.text\)\)\)/);
  assert.match(diag, /\$\{lotusIcon\(\)\}/);
});
