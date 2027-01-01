import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync, readdirSync} from 'node:fs';
import {join} from 'node:path';
import {koRestMs, koResultWaitMs, FOE_KO_PAUSE_MS} from '../src/battle-ko.js';
import {foeUnits, KHUNPHAEN_UNITS} from '../src/battle-foe-size.js';

// FA2c: four things Dale saw in the game after FA5-FA7.
//  1 the result button of a won fight waits for the last enemy's drawn KO (fall frames + a short pause)
//  2 Khun Phaen's size is the owner's EV12 rule ("an ordinary man, as tall as Boon / Kan"), not a FA effect
//  3 a drawn enemy move returns to idle when its sheet has played (it used to hold the last frame until the turn timer ran out)
//  4 every img/crew-nira*.webp path in the code points to a file that exists
const root = new URL('..', import.meta.url).pathname;
const manifest = JSON.parse(readFileSync(join(root, 'img/combat-animation-v1/manifest.json'), 'utf8')).sprites;
const ui = readFileSync(join(root, 'src/ui.js'), 'utf8'), cs = readFileSync(join(root, 'src/combat-sprites.js'), 'utf8');

test('FA2c 1: koRestMs is the fall (every duration but the held last frame); reduced motion has no fall; no record = 0', () => {
  assert.equal(koRestMs({ modes:{ ko:{ durations:[70, 70, 80, 80, 1000] } } }), 300);
  assert.equal(koRestMs({ modes:{ ko:{ durations:[70, 70, 80, 80, 1000] } } }, true), 0);
  assert.equal(koRestMs({ modes:{ ko:{ durations:[500] } } }), 0);
  assert.equal(koRestMs(null), 0); assert.equal(koRestMs({ modes:{} }), 0);
});

test('FA2c 1: the wait is the latest fall end + the pause, never negative, 0 with no drawn KO', () => {
  assert.equal(FOE_KO_PAUSE_MS, 400);
  assert.equal(koResultWaitMs([], 5000), 0, 'no foe with a drawn KO: the button shows at once, as before');
  assert.equal(koResultWaitMs([{ since:1000, restMs:300 }], 1000), 700, 'KO has just begun: 300 fall + 400 pause');
  assert.equal(koResultWaitMs([{ since:1000, restMs:300 }], 1500), 200);
  assert.equal(koResultWaitMs([{ since:1000, restMs:300 }], 1700), 0);
  assert.equal(koResultWaitMs([{ since:1000, restMs:300 }], 9000), 0);
  assert.equal(koResultWaitMs([{ since:1000 - 1e6, restMs:300 }, { since:2000, restMs:300 }], 2100), 600, 'the last one to fall decides; a foe that was already down is no wait');
});

test('FA2c 1: every drawn foe KO in the manifest has a short fall (the wait is its fall + the pause)', () => {
  const kos = Object.entries(manifest).filter(([k, r]) => k.startsWith('foe:') && r.modes?.ko);
  assert.ok(kos.length > 30, `many foe KO sheets (${kos.length})`);
  for (const [k, r] of kos) { const d = r.modes.ko.durations; assert.ok(d.length >= 1, k);   // the 7 old single-picture KOs (a lying picture, one 1000 ms frame) wait only the pause
    assert.ok(koRestMs(r) < 1500, `${k}: its fall is shorter than 1.5 s (${koRestMs(r)})`); }
});

test('FA2c 1: the arena hides the result button until the wait is over, repaints when it ends, and drops the timer when the fight closes', () => {
  assert.match(ui, /const foeKoResultWait = \(b, view\) =>/);
  assert.match(ui, /const done = b\.over && !finaleBusy && !skillView && !koWait/, 'the result row needs koWait = 0');
  assert.match(ui, /koWaitTimer = setTimeout\(\(\) => \{ if \(g\.battle === b && dlg\.open\) \{ paint\(\); holdFinaleExit\(b\); \} \}, koWait \+ 30\)/, 'repaint when the wait ends');
  assert.match(ui, /clearTimeout\(phaseTimer\); clearTimeout\(koWaitTimer\);/, 'finish() drops the timer');
  const fn = ui.slice(ui.indexOf('const foeKoResultWait'), ui.indexOf('const fxRect = async'));
  assert.match(fn, /if \(b\.over !== 'win'\) return 0;/, 'only a won fight waits (a lost fight / a flee shows its button at once)');
  assert.match(fn, /if \(!pick\) continue;/, 'a foe with no drawn KO never waits');
  assert.ok(!/koPhase\(/.test(fn.replace(/\/\/.*$/gm, '').replace(/\/\*\*[\s\S]*?\*\//g, '')), 'read-only: the arena\'s own koPhase() call starts the fall (a second first-call would mark it "already down" and skip the fall)');
});

test('FA2c 2: Khun Phaen is "an ordinary man" by the owner\'s EV12 rule - the same tier as before FA, smaller than the boss-tier Hanuman by design', () => {
  assert.equal(KHUNPHAEN_UNITS, 1.04);   // T3 BT1 (owner 17 Dec: too small next to the team): was 0.965
  assert.equal(foeUnits('img/z1-events/boss-khunphaen-th.webp', { boss:true }), KHUNPHAEN_UNITS);
  assert.ok(foeUnits('img/z1-events/boss-hanuman-th.webp', { boss:true }) > foeUnits('img/z1-events/boss-khunphaen-th.webp', { boss:true }) * 1.5);
  // the drawn sheets follow the standing picture's size (combat-sprites.js: scale = standing visible height / bodyHeight), so FA did not change his size
  for (const m of ['attack', 'group', 'heavy', 'ko']) assert.ok(manifest[`foe:boss-khunphaen-th:${m}`], `foe:boss-khunphaen-th:${m}`);
  assert.match(cs, /const s=a\.foot\.h\/\(a\.frameHeights\?\.\[atlasFrame\]\|\|rec\.frameHeights\?\.\[atlasFrame\]\|\|a\.bodyHeights\?\.\[a\.mode\]\|\|rec\.bodyHeight\)/);
});

test('FA2c 3: an enemy\'s drawn move settles back to idle; our side and KO / hurt / idle entries never settle', () => {
  assert.match(cs, /if\(a\.settle!=null&&a\.mode!=='ko'&&!anim\.loop&&elapsed>=anim\.durations\.reduce\(\(x,y\)=>x\+y,0\)\+a\.settle\)/);
  assert.match(cs, /if\(recordFor\(a\.key,'idle'\)\?\.modes\?\.idle\)\{a\.mode='idle'/, 'an idle sheet when the record has one');
  assert.match(cs, /a\.canvas\.style\.display='none';a\.image\.style\.opacity=a\.opacity/, 'else the standing picture comes back');
  // only the foe entries carry `settle`, and not the idle / hurt ones
  const entriesWithSettle = ui.match(/settle:0/g) || [];
  assert.equal(entriesWithSettle.length, 1, 'one place sets settle');
  assert.match(ui, /\.\.\.\(mode==='idle'\|\|mode==='hurt'\?\{\}:\{settle:0\}\)/);
  const foeBlock = ui.slice(ui.indexOf("for(const root of stage.querySelectorAll('.fig.foe'))"), ui.indexOf('const camRoot=el=>'));
  assert.match(foeBlock, /settle:0/);
  const teamBlock = ui.slice(ui.indexOf('for(const c of poseActors){'), ui.indexOf("for(const root of stage.querySelectorAll('.fig.foe'))"));
  assert.ok(!/settle/.test(teamBlock), 'our side is not touched');
});

test('FA2c 3: the Yomathat heavy sheet is 780 ms and the settle returns him to the idle sheet he already has', () => {
  const heavy = manifest['boss:th:zone-boss:heavy'];
  assert.equal(heavy.modes.heavy.durations.reduce((a, b) => a + b, 0), 780);
  assert.ok(manifest['boss:th:zone-boss']?.modes?.idle, 'the zone boss has an idle loop in the catalog (found with recordFor(key, "idle"))');
});

test('FA2c 4: every img/crew-nira*.webp path written in src/ exists', () => {
  const missing = [];
  for (const f of readdirSync(join(root, 'src')).filter(x => x.endsWith('.js'))) {
    const text = readFileSync(join(root, 'src', f), 'utf8');
    for (const m of text.matchAll(/['"`](img\/[A-Za-z0-9_\/.-]*crew-nira[A-Za-z0-9_.-]*\.webp)['"`]/g)) if (!existsSync(join(root, m[1]))) missing.push(`${f}: ${m[1]}`);
  }
  assert.deepEqual(missing, []);
  assert.ok(existsSync(join(root, 'img/crew-nira.webp')) && existsSync(join(root, 'img/crew-nira-profile.webp')));
});
