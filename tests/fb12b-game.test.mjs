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

test('X2: the jump rope counter stops at 7/7; beats, score, reward condition and finish time are what they were', async () => {
  const context = new Proxy({}, { get:(o, k) => k in o ? o[k] : (() => {}), set:(o, k, v) => (o[k] = v, true) });
  const element = tag => ({ tag, dataset:{}, style:{}, textContent:'', className:'', focus() {}, getContext:() => context,
    getBoundingClientRect:() => ({ left:700, top:520, width:520, height:195 }) });
  const before = { document:globalThis.document, Image:globalThis.Image };
  globalThis.document = { createElement:element, documentElement:{}, querySelector:() => null, querySelectorAll:() => [], addEventListener() {} };
  globalThis.Image = class { naturalWidth = 0; };
  try {
    const { drills, createExercise } = await import('../src/minigames/station-drills.js');
    let parts = [];
    const host = { replaceChildren:(...c) => { parts = c; }, parentElement:{ getBoundingClientRect:() => ({ left:0, top:0, width:1900, height:1010 }) } };
    const engine = createExercise('lokan');
    const panel = drills.lokan.ui(host, engine, { art:{ zone:'th', hero:'img/hero-yama.webp' }, listen() {}, input() {} });
    const status = parts[2], counted = [];
    let next = 1.5, doneAt = 0;
    for (let i = 1; i <= 1600 && !doneAt; i++) {
      const view = engine.view();
      if (view.time >= next - 1e-9 && next <= 1.5 + 1.25 * 9 + 1e-9) { engine.input('tap'); next += 1.25; }
      engine.step(.01);
      panel.update(engine.view(), false);
      counted.push(Number(status.textContent.match(/In sync (\d+)\/7/)[1]));
      if (engine.view().done) doneAt = engine.view().time;
    }
    assert.deepEqual([...new Set(counted)], [0, 1, 2, 3, 4, 5, 6, 7], 'one by one up to the target, never past it');
    assert.equal(engine.view().hits, 10, 'every beat still counts for the score');
    assert.equal(engine.score(), 100);
    assert.equal(engine.completed(), true);
    assert.ok(Math.abs(doneAt - 13.45) < .02, `the game still ends at 13.45 s, not at the seventh pass (${doneAt})`);
  } finally { Object.assign(globalThis, before); }
});
