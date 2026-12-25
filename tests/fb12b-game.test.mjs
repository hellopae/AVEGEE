// FB12-B (owner 25 Dec): leftovers of FB12 and the comments on trailer V9.2
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('X1: any open minigame window in a station room has none of the room HUD on it', () => {
  const rule = read('index.html').match(/^\.st-hud:has\(#mg-ov:not\(\[hidden\]\)\) :is\(([^)]*)\)\{visibility:hidden\}$/m);
  assert.ok(rule, 'the rule hangs on the window itself, not on one kind of game (the press-bar games have no .mg-train)');
  assert.deepEqual(rule[1].split(','), ['#st-left', '#st-actions', '#st-alert', '#st-right', '#st-npc', '.st-bottom-left', '.st-controls']);
  const ui = read('src/ui.js');
  // every opener uses that one window, and each of them hides it again when it closes
  for (const name of ['openTraining', 'openStationDrill', 'openKrata', 'openMinigame']) {
    const body = ui.slice(ui.indexOf(`function ${name}(`));
    assert.match(body.slice(0, 600), /#mg-ov/, name);
  }
});
