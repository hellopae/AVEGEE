// FB8 T1 part D (owner, 23 Dec): the blow is shown cell by cell even on a late frame, the runner stops where the drawing meets the target, and a
// team-mate is as tall striking as standing.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { steppedFrame, poseFrame, STEP_MS } from '../src/combat-sprites.js';
import { contactShift, contactFrames, rowEdges, fitted, placed, union, CONTACT_PUSH } from '../src/dash-contact.js';
import { ALLY_BODY_HEIGHT } from '../src/battle-dash.js';

const attack = { frames:[0,1,2,3,4,5], durations:[100,90,100,120,100,140] };

test('a late frame moves the blow on by one cell, never past the contact cell', () => {
  for (const gap of [16, 70, 100, 250, 700]) {                        // ms between two drawn frames: smooth to very slow
    const memo = {}, seen = [];
    for (let now = 0; now < 40 * gap; now += gap) seen.push(steppedFrame(memo, now, attack, now));
    assert.deepEqual([...new Set(seen)], attack.frames, `gap ${gap}`);
    seen.forEach((f, i) => assert.ok(i === 0 || f - seen[i - 1] <= 1, `gap ${gap}: ${seen.join()}`));
  }
  // on time it follows the clock exactly
  const memo = {};
  for (let now = 0; now < 800; now += 10) assert.equal(steppedFrame(memo, now, attack, now), poseFrame(now, attack.frames, attack.durations));
  assert.ok(STEP_MS >= 33, 'a cell is on screen for at least two frames of 60');
});

test('a canvas built again in the middle of a blow goes on from the cell it had', () => {
  const memo = {};
  steppedFrame(memo, 0, attack, 0); steppedFrame(memo, 120, attack, 120);
  assert.equal(steppedFrame(memo, 600, attack, 600), 2, 'the repaint took long: cell 2 is next, not the last one');
});

// rows of a small picture: each string is a row, # = painted
const picture = rows => {
  const w = rows[0].length, data = new Uint8ClampedArray(w * rows.length * 4);
  rows.forEach((row, y) => [...row].forEach((c, x) => { if (c === '#') data[(y * w + x) * 4 + 3] = 255; }));
  return rowEdges(data, w, rows.length);
};
const block = (w, h) => picture(Array.from({ length:h }, () => '#'.repeat(w)));

test('the runner goes on until its drawing meets the body, not the box of a wing', () => {
  // a foe whose box starts at a wing tip (top rows) but whose body is 60 px further right
  const rows = Array.from({ length:40 }, (_, y) => (y < 6 ? '#' : '.').repeat(10) + '.'.repeat(50) + '#'.repeat(40));
  const foe = fitted(picture(rows), { l:300, t:0, r:400, b:40 });
  const runner = fitted(block(20, 20), { l:0, t:20, r:20, b:40 });   // short: level with the body, under the wing
  assert.equal(contactShift(runner, foe, { dir:1 }), 340, 'right edge 20 -> body at 360');
  assert.equal(contactShift(fitted(block(20, 20), { l:700, t:20, r:720, b:40 }), foe, { dir:-1 }), -300, 'from the other side: left edge 700 -> 400');
  assert.equal(contactShift(runner, fitted(block(10, 10), { l:100, t:200, r:110, b:210 }), { dir:1 }), null, 'no shared row');
});

test('one thin tip does not stop the run short, and the push past the first touch is limited', () => {
  const runner = fitted(picture(Array.from({ length:100 }, (_, y) => y === 50 ? '#'.repeat(80) : '#'.repeat(20) + '.'.repeat(60))), { l:0, t:0, r:80, b:100 });
  const foe = placed(block(40, 100), 500, 0, 1);
  const x = contactShift(runner, foe, { dir:1 });
  assert.equal(x, 500 - 80 + 100 * CONTACT_PUSH, 'first touch of the tip + at most 12% of the height');
  assert.deepEqual(union([placed(block(10, 10), 0, 0, 1), placed(block(30, 10), 0, 0, 1)]).at(5), { l:0, r:30 });
});

test('the contact cell and its neighbours decide the reach', () => {
  assert.deepEqual(contactFrames(attack, 260), [1, 2, 3]);
  assert.deepEqual(contactFrames(attack, 0), [0, 1]);
  assert.deepEqual(contactFrames(attack, 5000), [4, 5]);
});

test('Guan Yu and WATSON-03 are scaled by the body, not by a weapon or a larger drawing', () => {
  assert.equal(ALLY_BODY_HEIGHT['foe:boss-guanyu-asia'].attack, 340);
  // measured on the sheet: from the crown of the hat (the columns of the head) to the feet of the three upright cells
  const tops = JSON.parse(execFileSync('python3', ['-I', '-c', `
from PIL import Image
import json
a=Image.open('img/foe-combat-v1/boss-guanyu-asia/attack.webp').convert('RGBA').getchannel('A').point(lambda v:255 if v>40 else 0)
print(json.dumps([484-a.crop((i%4*640+260,i//4*512,i%4*640+440,i//4*512+512)).getbbox()[1] for i in (0,1,5)]))`], { cwd:new URL('../', import.meta.url) }));
  for (const h of tops) assert.ok(Math.abs(h / 340 - 1) < .02, `body ${h}`);
  assert.deepEqual(ALLY_BODY_HEIGHT['crew:cyberhell:guard'], { attack:440, hurt:440 });
});

test('the arena plays both sides through the stepped blow and measures both directions from the drawing', () => {
  const ui = readFileSync(new URL('../src/ui.js', import.meta.url), 'utf8');
  assert.match(ui, /bodyHeights:ALLY_BODY_HEIGHT\[atlasKey\],memo/);
  assert.match(ui, /dash\.side==='foe'&&dash\.key===id/);
  assert.match(ui, /blowReach\(\{ runner, box:src2/);
  assert.match(ui, /restLeft \+ delta\.x - src\.l/, 'a late refit takes back a formation step but never pulls the runner short of the outline stop');
  assert.match(ui, /delta\.x = blowReach\(/);
});

test('no pose cell of any sheet is cut at the edge of its frame', () => {
  const cut = JSON.parse(execFileSync('python3', ['-I', '-c', `
import json
from PIL import Image
m=json.load(open('img/combat-animation-v1/manifest.json'))['sprites']
sheets={};out=[]
for k,r in m.items():
    s=r['src'].split('?')[0]
    a=sheets.get(s)
    if a is None: a=sheets[s]=Image.open(s).convert('RGBA').getchannel('A').point(lambda v:255 if v>40 else 0)
    w,h,c=r['frameWidth'],r['frameHeight'],r['cols']
    for mode,anim in r['modes'].items():
        for f in set(anim['frames']):
            cell=a.crop((f%c*w,f//c*h,f%c*w+w,f//c*h+h))
            if any(cell.crop(b).histogram()[255]>=3 for b in ((0,0,w,1),(0,h-1,w,h),(0,0,1,h),(w-1,0,w,h))): out.append(f'{k} {mode} {f}')
print(json.dumps(out))`], { cwd:new URL('../', import.meta.url) }));
  assert.deepEqual(cut, []);
});
