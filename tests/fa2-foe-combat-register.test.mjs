import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtempSync, mkdirSync, cpSync, readFileSync, writeFileSync, rmSync, existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {foeCombatKeys, resolveFoePose} from '../src/foe-combat.js';
import {RECIPE_IDS, RECIPE_META} from '../src/battle-fx-map.js';
import {IMPLEMENTED_RECIPES} from '../src/battle-fx.js';

// FA2: scripts/add-foe-combat.py registers drawn enemy sheets without touching any other record; the arena then finds them.
const root = fileURLToPath(new URL('..', import.meta.url));
const py = (cwd, args) => spawnSync('python3', ['-I', join(root, 'scripts/add-foe-combat.py'), ...args], {encoding:'utf8', cwd});
const sheet = (file, w, h) => { mkdirSync(join(file, '..'), {recursive:true}); spawnSync('python3', ['-I', '-c', `
from PIL import Image
im=Image.new('RGBA',(${w},${h}),(0,0,0,0)); im.paste((200,80,60,255),(10,10,60,60))
im.save(${JSON.stringify(file)})`], {encoding:'utf8'}); };
const rec = (cols, rows, modes, extra = {}) => ({frameWidth:512, frameHeight:512, cols, rows, anchor:[256, 484], bodyHeight:350, modes, ...extra});
const D6 = [100, 90, 100, 120, 100, 140], D8 = [120, 120, 110, 120, 140, 120, 110, 120], KO = [70, 70, 80, 80, 1000];
function workspace() {
  const tmp = mkdtempSync(join(tmpdir(), 'fc-'));
  for (const f of ['img/combat-animation-v1/manifest.json', 'src/combat-sprites.js', 'index.html']) { mkdirSync(join(tmp, f, '..'), {recursive:true}); cpSync(join(root, f), join(tmp, f)); }
  // the repo now holds the registered FA1/FA3/FA4 sheets; these tests register their own fixtures, so start from the manifest without the script's records
  const mp = join(tmp, 'img/combat-animation-v1/manifest.json'), m = JSON.parse(readFileSync(mp, 'utf8'));
  for (const [k, v] of Object.entries(m.sprites)) if (/^img\/foe-combat-v1\//.test(v.src) || /^img\/boss-combat-v1\/[^/]+\/[^/]+-(group|heavy|ko)\.webp$/.test(v.src)) delete m.sprites[k];
  writeFileSync(mp, JSON.stringify(m));
  mkdirSync(join(tmp, 'docs/art-reviews/fa1'), {recursive:true});
  return tmp;
}
const manifestOf = tmp => JSON.parse(readFileSync(join(tmp, 'img/combat-animation-v1/manifest.json'), 'utf8')).sprites;

test('FA2 script: sheets become one record per mode, other records stay byte-identical, the manifest query is bumped, and the arena finds them', () => {
  const tmp = workspace();
  try {
    sheet(join(tmp, 'img/foe-combat-v1/mob-pret/attack.webp'), 2048, 1024);        // attack 0-5 + hurt 6-7
    sheet(join(tmp, 'img/foe-combat-v1/mob-pret/group.webp'), 2048, 1024);
    sheet(join(tmp, 'img/foe-combat-v1/mob-pret/ko.webp'), 2560, 512);
    sheet(join(tmp, 'img/foe-combat-v1/soul-pol/ko.webp'), 2560, 512);
    sheet(join(tmp, 'img/boss-combat-v1/th/zone-boss-group.webp'), 2048, 1024);
    writeFileSync(join(tmp, 'docs/art-reviews/fa1/records.json'), JSON.stringify({
      'foe:mob-pret:attack': rec(4, 2, {attack:{frames:[0, 1, 2, 3, 4, 5], durations:D6}, hurt:{frames:[6, 7], durations:[200, 220]}}),
      'foe:mob-pret:group': rec(4, 2, {group:{frames:[0, 1, 2, 3, 4, 5, 6, 7], durations:D8, contact:4}}),
      'foe:mob-pret:ko': rec(5, 1, {ko:{frames:[0, 1, 2, 3, 4], durations:KO}}),
      'foe:soul-pol:ko': rec(5, 1, {ko:{frames:[0, 1, 2, 3, 4], durations:KO}}, {face:'right'}),
      'boss:th:zone-boss:group': rec(4, 2, {group:{frames:[0, 1, 2, 3, 4, 5, 6, 7], durations:D8}}),
    }));
    const before = manifestOf(tmp), r = py(tmp, ['--root', tmp]); assert.equal(r.status, 0, r.stdout + r.stderr);
    const s = manifestOf(tmp);
    for (const [k, v] of Object.entries(before)) if (!['foe:mob-pret:ko'].includes(k)) assert.deepEqual(s[k], v, `${k} is not the script's`);   // (foe:mob-pret:ko existed? see below)
    assert.deepEqual(Object.keys(s).filter(k => !(k in before)).sort(),
      ['boss:th:zone-boss:group', 'foe:mob-pret:attack', 'foe:mob-pret:group', 'foe:mob-pret:hurt', 'foe:mob-pret:ko', 'foe:soul-pol:ko'].sort());
    assert.deepEqual(s['foe:mob-pret:attack'].modes, {attack:{frames:[0, 1, 2, 3, 4, 5], durations:D6, contact:4}}, 'contact written: ~55% frame by default');
    assert.deepEqual(s['foe:mob-pret:hurt'].modes, {hurt:{frames:[6, 7], durations:[200, 220]}});
    assert.equal(s['foe:mob-pret:hurt'].src, 'img/foe-combat-v1/mob-pret/attack.webp', 'the same sheet');
    assert.equal(s['foe:mob-pret:group'].modes.group.contact, 4, 'a named contact frame is kept');
    assert.equal(s['boss:th:zone-boss:group'].modes.group.contact, 4, 'group default = the middle frame');
    assert.equal(s['foe:soul-pol:ko'].face, -1); assert.equal(s['foe:mob-pret:ko'].face, undefined, 'face 1 (left) is the default and is not written');
    assert.deepEqual(s['foe:soul-pol:ko'].modes.ko, {frames:[0, 1, 2, 3, 4], durations:KO});
    assert.equal(s['boss:th:zone-boss'].modes.attack.frames.length, 6, 'the boss own sheet is untouched');
    // what the arena sees
    assert.equal(resolveFoePose(s, foeCombatKeys('img/mob-pret.webp', 'th'), ['group', 'heavy', 'attack']).mode, 'group');
    assert.equal(resolveFoePose(s, foeCombatKeys('img/mob-pret.webp', 'th'), ['heavy', 'attack']).mode, 'attack', 'no heavy sheet: falls back to attack');
    assert.equal(resolveFoePose(s, foeCombatKeys('img/mob-pret.webp', 'th'), ['hurt']).mode, 'hurt');
    assert.equal(resolveFoePose(s, foeCombatKeys('img/souls-named/soul-pol-v2.webp', 'th'), ['ko']).key, 'foe:soul-pol');
    assert.equal(resolveFoePose(s, foeCombatKeys('img/zone-boss-v2.webp', 'th'), ['group', 'attack']).mode, 'group');
    // cache busting
    const cs = readFileSync(join(tmp, 'src/combat-sprites.js'), 'utf8'), ix = readFileSync(join(tmp, 'index.html'), 'utf8');
    const tag = cs.match(/manifest\.json\?v=[\w.-]*?(-fc[0-9a-f]{8})'/)?.[1];
    assert.ok(tag, 'the manifest URL carries the new tag');
    assert.equal((ix.match(new RegExp(`combat-sprites\\.js\\?v=[^"]*${tag}"`, 'g')) || []).length, 2, 'both import-map entries of combat-sprites.js');
    assert.match(cs, /manifest\.json\?v=night-v1-p9[\w-]+-fc[0-9a-f]{8}'/);
    // a second run changes nothing and does not stack tags
    const again = py(tmp, ['--root', tmp]); assert.equal(again.status, 0);
    assert.deepEqual(manifestOf(tmp), s); assert.equal(readFileSync(join(tmp, 'src/combat-sprites.js'), 'utf8').match(/-fc[0-9a-f]{8}/g).length, 1);
  } finally { rmSync(tmp, {recursive:true, force:true}); }
});

test('FA2 script: a sheet with no measurements, or one that does not fit them, stops the run and writes nothing', () => {
  const tmp = workspace();
  try {
    const manifest = readFileSync(join(tmp, 'img/combat-animation-v1/manifest.json'), 'utf8');
    sheet(join(tmp, 'img/foe-combat-v1/mob-pret/attack.webp'), 2048, 1024);
    sheet(join(tmp, 'img/foe-combat-v1/soul-pol/ko.webp'), 2560, 400);         // wrong height
    writeFileSync(join(tmp, 'docs/art-reviews/fa1/records.json'), JSON.stringify({'foe:soul-pol:ko': rec(5, 1, {ko:{frames:[0, 1, 2, 3, 9], durations:KO}})}));
    const r = py(tmp, ['--root', tmp]); assert.equal(r.status, 1);
    assert.match(r.stdout, /PROBLEM .*mob-pret\/attack\.webp: no measurements for foe:mob-pret:attack/);
    assert.match(r.stdout, /PROBLEM .*soul-pol\/ko\.webp: picture is 2560x400/);
    assert.match(r.stdout, /frame 9 is outside/);
    assert.equal(readFileSync(join(tmp, 'img/combat-animation-v1/manifest.json'), 'utf8'), manifest, 'nothing written');
    assert.equal(py(tmp, ['--root', tmp, '--check']).status, 1);
  } finally { rmSync(tmp, {recursive:true, force:true}); }
});

test('FA2 script: no sheets = nothing to do, the manifest is not even rewritten', () => {
  const tmp = workspace();
  try {
    const before = readFileSync(join(tmp, 'img/combat-animation-v1/manifest.json'), 'utf8'), r = py(tmp, ['--root', tmp]);
    assert.equal(r.status, 0); assert.match(r.stdout, /^0 record\(s\)/); assert.equal(readFileSync(join(tmp, 'img/combat-animation-v1/manifest.json'), 'utf8'), before);
  } finally { rmSync(tmp, {recursive:true, force:true}); }
});

test('FA: the real manifest holds the registered pilot / zone-1 sheets on top of the 125 older records, and the foe_wail effect is a complete recipe', () => {
  const real = JSON.parse(readFileSync(join(root, 'img/combat-animation-v1/manifest.json'), 'utf8')).sprites;
  assert.equal(Object.keys(real).length, 125 + 71 + 84 + 132 + 30 + 74 + 63 + 14 + 5 + 2 + 5, '125 older records + 71 new keys (FA1/FA3/FA4: 77 registered, 6 replace an old single-picture KO) + 84 new keys (FA5-FA7: 165 registered in all, 4 more replace an old asia-mob KO under the same key) + 132 new keys (FA8-FA10: 133 registered, 1 more replaces the old skeleton KO under the same key) + 30 new keys (FA11a/FA11b: 18 foe:boss-{cerberus-gate,cerberus,loki,jormungandr}-west + 12 boss:west:*) + 74 new keys (FA12a-FA12d: 80 registered, 6 more replace the old single-picture KO of mob-bot-cyberhell, mob-bug-cyberhell, mob-cyber-{brute,guard,lancer}-cyberhell and mob-worm-cyberhell under the same key; includes the road pictures foe:mob-bot and foe:mob-bug, which had no KO at all before) + 63 new keys (FA13a/FA13b/FA14a/FA14b: 5 foe:boss-phantom404-cyberhell + 4 foe:char-lupin + 11 boss:cyberhell:* + 40 foe:col-s1..s10 + 3 foe:sword-practice-dummy; no old record replaced) + 14 new keys (FA15: foe:boss-frontier-{th,asia,west}-signal-idle, th/asia 5 modes + west 4 modes) + 5 PG1 keys (three HOME-67 poses and two Kuman Thong poses) + 2 F4B idle sheets + 5 Orochi modes');
  for (const stem of ['mob-pret', 'mob-pret2', 'mob-krahang', 'mob-pop', 'mob-tanee', 'mob-werewolf', 'soul-pol', 'spirit-business-th', 'spirit-clerk-th', 'spirit-elder-woman-th', 'spirit-executive-th', 'spirit-girl-th', 'spirit-officer-th', 'spirit-woman-th', 'spirit-worker-th'])
    for (const mode of ['attack', 'hurt', 'heavy', 'group', 'ko']) assert.ok(real[`foe:${stem}:${mode}`]?.modes?.[mode], `foe:${stem}:${mode}`);
  assert.ok(real['boss:th:zone-boss:group'].modes.group && real['boss:th:zone-boss:ko'].modes.ko);
  // FA5-FA7: named souls, spirit7, graduate, Hanuman / Khun Phaen, the zone-2 mobs: all five modes; the quest foes only attack / hurt / ko; the zone-1 bosses' extra sheets
  for (const stem of ['soul-gen', 'soul-lord', 'soul-nun', 'soul-star', 'spirit7', 'spirit-graduate-west', 'boss-hanuman-th', 'boss-khunphaen-th', 'mob-gaki-asia', 'mob-kasha-asia', 'mob-nukekubi-asia', 'mob-hitodama-asia'])
    for (const mode of ['attack', 'hurt', 'heavy', 'group', 'ko']) assert.ok(real[`foe:${stem}:${mode}`]?.modes?.[mode], `foe:${stem}:${mode}`);
  for (const stem of ['mob-q-tale', 'mob-q-tale-big', 'mob-q-debtor', 'mob-q-collector', 'mob-q-ashsmoke', 'mob-q-ashsmoke-big'])
    for (const mode of ['attack', 'hurt', 'ko']) assert.ok(real[`foe:${stem}:${mode}`]?.modes?.[mode], `foe:${stem}:${mode}`);
  for (const k of ['zone-boss:heavy', 'boss-frontier:group', 'boss-frontier:heavy', 'boss-frontier:ko', 'boss-tester:group', 'boss-tester:ko', 'hero-boss:group', 'leader-possessed:group', 'leader-possessed:heavy', 'leader-possessed:ko'])
    assert.ok(real[`boss:th:${k}`]?.modes?.[k.split(':')[1]], `boss:th:${k}`);
  // FA8-FA10: zone-2 / zone-3 spirits, the zone-2 event bosses and main bosses, the zone-3 skeleton / gauze mobs and the commander
  for (const zone of ['asia', 'west']) for (const stem of ['worker', 'executive', 'officer', 'woman', 'clerk', 'girl', 'business', 'elder-woman', ...(zone === 'asia' ? ['cleric'] : [])])
    for (const mode of ['attack', 'hurt', 'heavy', 'group', 'ko']) assert.ok(real[`foe:spirit-${stem}-${zone}:${mode}`]?.modes?.[mode], `foe:spirit-${stem}-${zone}:${mode}`);
  for (const stem of ['boss-guanyu-asia', 'boss-ryujin-asia', 'boss-orochi-asia', 'mob-skeleton-west', 'soul-commander-asia'])
    for (const mode of ['attack', 'hurt', 'heavy', 'group', 'ko']) assert.ok(real[`foe:${stem}:${mode}`]?.modes?.[mode], `foe:${stem}:${mode}`);
  for (const mode of ['attack', 'hurt', 'group', 'ko']) assert.ok(real[`foe:boss-wukong-asia:${mode}`]?.modes?.[mode], `foe:boss-wukong-asia:${mode}`);
  for (const stem of ['boss-wukong-clone-asia', 'char-musashi-asia', 'mob-q-gauze', 'mob-q-gauze-big'])
    for (const mode of ['attack', 'hurt', 'ko']) assert.ok(real[`foe:${stem}:${mode}`]?.modes?.[mode], `foe:${stem}:${mode}`);
  for (const k of ['zone-boss:group', 'zone-boss:heavy', 'zone-boss:ko', 'boss-frontier:group', 'boss-frontier:heavy', 'boss-frontier:ko', 'boss-tester:group', 'boss-tester:ko', 'hero-boss:group', 'leader-possessed:group', 'leader-possessed:heavy', 'leader-possessed:ko'])
    assert.ok(real[`boss:asia:${k}`]?.modes?.[k.split(':')[1]], `boss:asia:${k}`);
  assert.ok(RECIPE_IDS.includes('foe_wail') && IMPLEMENTED_RECIPES.includes('foe_wail') && RECIPE_META.foe_wail.hit > 0);
  assert.deepEqual([...RECIPE_IDS].sort(), [...IMPLEMENTED_RECIPES].sort());
});

test('FA2: ui wiring: the move / camera / effect / picture all ask the same foeActionPose, and only a DRAWN group howl gets the wave', () => {
  const ui = readFileSync(join(root, 'src/ui.js'), 'utf8');
  assert.equal((ui.match(/foeActionPose\(/g) || []).length, 10, 'FB8: the dash reach + the pixel-row warm-up, + ultimate wind-up, effect, camera cue, solo dash, + FA2b: the team\'s flinch, the length of a card turn, + FB5-BV4: the two releases of the hurt (impact fallback)');
  assert.match(ui, /foeActionPose\(attacker\.id, \{ plain:true \}\)/, 'before the foe acts, last turn\'s ultimate must not leak in');
  assert.match(ui, /recipe:b\.ultimate \? \(wail \? 'foe_wail' : 'foe_ult'\)/);
  assert.match(ui, /const wail = fp\?\.mode === 'group' && !!b\.ultimate\?\.noCard && !cutMs/, 'no drawn group sheet = the old burst, a card move keeps its card');
  assert.match(ui, /foeCardPoseStart\(fp\.rec, fp\.mode, ACTION_CUT_FADE_MS\) \+ strike/, 'a card move (FA2b): the camera lands at the contact frame of a move that starts as the card fades (the picture follows it through cueImpactDate)');
  assert.match(ui, /foeActionStart\(pick,wail\)/);
  assert.match(ui, /mine=b\.dmg\?\.counterFoeId===id/, 'a skill / ultimate belongs to the foe that just acted');
  const css = readFileSync(join(root, 'src/battle-turns.css'), 'utf8');
  assert.match(css, /\.fig\.foe\.foe-ko-atlas > img:not\(\.fx\)\{opacity:1;translate:none;animation:none!important\}/);
  assert.ok(css.indexOf('foe-ko-atlas') > css.indexOf('.fig.foe.down > img:not(.fx)'), 'later than the dim rule: it wins at equal weight');
});
