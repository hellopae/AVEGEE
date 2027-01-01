import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { roomBackground } from '../src/zone-rooms.js';

test('station drill CSS receives an absolute room URL under a nested game path', () => {
  const ui = readFileSync(new URL('../src/ui.js', import.meta.url), 'utf8');
  const assignment = ui.match(/ov\.style\.setProperty\(['"]--room-image['"].*?;/)?.[0];
  assert.ok(assignment);
  const baseURI = 'https://example.org/game/index.html';
  for (const zone of ['th', 'asia', 'west', 'cyberhell']) {
    for (const k of ['lan', 'sawan', 'krajok', 'lokan']) {
      const style = new Map();
      style.setProperty = style.set;
      const stBg = key => roomBackground(zone, key);
      assert.ok(stBg(k), zone + '/' + k);
      runInNewContext(assignment, { ov: { style }, k, zone, stBg, URL, document: { baseURI } });
      const floor = k === 'lan' ? `img/minigames/yard-${zone}.webp` : stBg(k);
      assert.equal(style.get('--room-image'), `url("https://example.org/game/${floor}")`);
    }
  }
});
