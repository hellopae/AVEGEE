import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtempSync, mkdirSync, cpSync, readFileSync, writeFileSync, rmSync, existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const read = readFileSync;
import {foeKoKey, hasKoPose} from '../src/battle-ko.js';
import {teamNeedsMirror, foeNeedsMirror} from '../src/battle-facing.js';
import {MOB, ZONE_EVENTS, ZONES} from '../src/data.js';
import {enemyArt} from '../src/enemy-art.js';
import {artUrl} from '../src/art.js';
import {createGame} from '../src/game.js';

// F8 (owner 15 Nov, a2): a fallen teammate lies in a drawn pose.  Pictures are dropped as img/ko-pose-v1/<zone>/<key>.webp and scripts/add-ko-poses.py writes the `:ko` records.
const root = new URL('..', import.meta.url).pathname;
const py = (cwd, args) => spawnSync('python3', ['-I', join(root, 'scripts/add-ko-poses.py'), ...args], {encoding:'utf8', cwd});
const makeWebp = (file, w, h, box) => spawnSync('python3', ['-I', '-c', `
from PIL import Image
im=Image.new('RGBA',(${w},${h}),(0,0,0,0)); im.paste((200,80,60,255),(${box.join(',')}))
im.save(${JSON.stringify(file)})`], {encoding:'utf8'});

test('F8: every :ko record of the manifest points at a file that exists (none yet = the tilt stays)', () => {
  const m = JSON.parse(read(join(root, 'img/combat-animation-v1/manifest.json'), 'utf8'));
  for (const [k, rec] of Object.entries(m.sprites)) if (k.endsWith(':ko')) assert.ok(existsSync(join(root, rec.src)), `${k}: ${rec.src}`);
});
test('F8: add-ko-poses.py writes scaled records for the pictures that exist and drops the ones whose file is gone', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'ko-'));
  try {
    mkdirSync(join(tmp, 'img/combat-animation-v1'), {recursive:true}); mkdirSync(join(tmp, 'img/ko-pose-v1/th'), {recursive:true}); mkdirSync(join(tmp, 'img/ko-pose-v1/asia'), {recursive:true});
    mkdirSync(join(tmp, 'img/ko-pose-v1/foes'), {recursive:true});
    // FA: a `:ko` record of another folder (img/foe-combat-v1, img/boss-combat-v1) is not this script's - it is left alone - so start from the manifest without them
    const full = JSON.parse(read(join(root, 'img/combat-animation-v1/manifest.json'), 'utf8'));
    for (const k of Object.keys(full.sprites)) if (k.endsWith(':ko') && !full.sprites[k].src.startsWith('img/ko-pose-v1/')) delete full.sprites[k];
    writeFileSync(join(tmp, 'img/combat-animation-v1/manifest.json'), JSON.stringify(full));
    makeWebp(join(tmp, 'img/ko-pose-v1/th/taan.webp'), 512, 256, [100, 180, 400, 250]);
    makeWebp(join(tmp, 'img/ko-pose-v1/th/nira.webp'), 512, 256, [60, 200, 300, 250]);
    makeWebp(join(tmp, 'img/ko-pose-v1/th/yama.webp'), 512, 256, [20, 190, 420, 255]);
    makeWebp(join(tmp, 'img/ko-pose-v1/asia/guard.webp'), 512, 256, [10, 150, 500, 230]);
    makeWebp(join(tmp, 'img/ko-pose-v1/foes/mob-skeleton-west.webp'), 512, 256, [10, 160, 450, 230]);
    const r = py(tmp, ['--root', tmp]); assert.equal(r.status, 0, r.stderr);
    const s = JSON.parse(readFileSync(join(tmp, 'img/combat-animation-v1/manifest.json'), 'utf8')).sprites;
    const base = JSON.parse(read(join(root, 'img/combat-animation-v1/manifest.json'), 'utf8')).sprites;
    assert.deepEqual(Object.keys(s).filter(k => k.endsWith(':ko')).sort(), ['crew:asia:guard:ko', 'crew:th:nira:ko', 'crew:th:taan:ko', 'foe:mob-skeleton-west:ko', 'yama:th:ko']);
    const t = s['crew:th:taan:ko'];
    assert.equal(t.src, 'img/ko-pose-v1/th/taan.webp'); assert.deepEqual([t.frameWidth, t.frameHeight, t.cols, t.rows], [512, 256, 1, 1]);
    assert.deepEqual(t.anchor, [250, 250], 'centre of the visible pixels, bottom of the visible pixels');
    const K = 1.2;   // FB3-BT7: scripts/add-ko-poses.py KO_SCALE
    assert.equal(t.bodyHeight, Math.round(base['crew:th:taan'].bodyHeight / K), 'the standing scale, shown KO_SCALE bigger');
    assert.equal(s['crew:th:nira:ko'].bodyHeight, Math.round(base['nira:th'].bodyHeight / K)); assert.equal(s['yama:th:ko'].bodyHeight, 348);
    assert.equal(s['crew:asia:guard:ko'].bodyHeight, Math.round(base['crew:asia:guard'].bodyHeight / K));
    assert.deepEqual(t.modes.ko, {frames:[0], durations:[1000]});
    assert.equal(hasKoPose('crew:th:taan', s), true, 'battle-ko.js sees the record');
    assert.equal(hasKoPose('crew:th:kan', s), false, 'a figure without a file keeps the tilt');
    const skeleton = foeKoKey('img/West/mob-skeleton-west.webp?v=1');
    assert.equal(hasKoPose(skeleton, s), true);
    assert.deepEqual(s[skeleton + ':ko'].anchor, [230, 230]);
    assert.equal(s[skeleton + ':ko'].bodyHeight, Math.round(440 / 1.08));
    rmSync(join(tmp, 'img/ko-pose-v1/th/taan.webp'));
    rmSync(join(tmp, 'img/ko-pose-v1/foes/mob-skeleton-west.webp'));
    assert.equal(py(tmp, ['--root', tmp]).status, 0);
    const s2 = JSON.parse(readFileSync(join(tmp, 'img/combat-animation-v1/manifest.json'), 'utf8')).sprites;
    assert.ok(!('crew:th:taan:ko' in s2), 'a record whose file is gone is removed'); assert.ok('yama:th:ko' in s2);
    assert.equal(hasKoPose(skeleton, s2), false);
  } finally { rmSync(tmp, {recursive:true, force:true}); }
});

test('BT3: every wandering or wave mob resolves a KO pose for its regional battle art', () => {
  const {sprites} = JSON.parse(read(join(root, 'img/combat-animation-v1/manifest.json'), 'utf8'));
  for (const zone of ZONES) {
    const kinds = new Set(zone.mobs);
    for (const event of ZONE_EVENTS[zone.k]) {
      for (const foe of (event.waves || []).flat()) if (!foe.sp && Number.isInteger(foe.kind)) kinds.add(foe.kind);
    }
    for (const i of kinds) {
      const art = artUrl(MOB.kinds[i].img, 'webp', zone.k);
      assert.equal(art, enemyArt(MOB.kinds[i].img, zone.k));
      assert.ok(hasKoPose(foeKoKey(art), sprites), art);
    }
  }
  assert.equal(hasKoPose(foeKoKey('img/boss-hanuman-th.webp'), sprites), true, 'FA6a: Hanuman now has a drawn KO (foe:boss-hanuman-th:ko); before it had none');
});

test('BT3: West frontier wave 4 keeps the two defeated skeletons and a living target', () => {
  const {sprites} = JSON.parse(read(join(root, 'img/combat-animation-v1/manifest.json'), 'utf8'));
  const g = createGame();
  g.zone = 'west';
  const random = Math.random;
  let battle;
  try {
    Math.random = () => .95;
    battle = g.startFrontierBattle({level:4, kindIdx:10});
  } finally {
    Math.random = random;
  }
  assert.equal(battle.wave, 4);
  assert.deepEqual(battle.foes.map(foe => foe.sp), Array(3).fill('mob-skeleton'));
  battle.foes.slice(0, 2).forEach(foe => { foe.hp = 0; });
  assert.equal(battle.foes.filter(foe => foe.hp <= 0 && hasKoPose(
    foeKoKey(artUrl(foe.sp, 'webp', battle.zone)), sprites)).length, 2);
  assert.ok(battle.foes[2].hp > 0);
});

test('BT1: the lamp battle sprite faces right and the separate boss sprite is still mirrored', () => {
  assert.equal(teamNeedsMirror('img/summon/battle-hanuman.webp'), false);
  assert.equal(foeNeedsMirror('img/z1-events/boss-hanuman-th.webp'), true);
});
test('F8: Nira and the Guard are looked up under the zone they stand in', () => {
  const ui = read(join(root, 'src/ui.js'), 'utf8');
  assert.match(ui, /`crew:\$\{c\.k === 'nira' \? g\.zone : c\.homeZone \|\| g\.zone\}:\$\{c\.k\}`/);
  assert.match(ui, /c\.k==='nira'&&!\(koInfo\.get\(c\.id\)\?\.pose&&\['fall','down'\]\.includes\(koInfo\.get\(c\.id\)\?\.phase\)\)\)continue/);
});

// ---- FA2 ----
import {foeCombatKeys, resolveFoePose} from '../src/foe-combat.js';
test('FA2: all 17 old enemy KO pictures are still picked up through the new key chooser (mobs, regional art, v2 files)', () => {
  const {sprites} = JSON.parse(read(join(root, 'img/combat-animation-v1/manifest.json'), 'utf8'));
  const old = ['foe:mob-bot-cyberhell:ko', 'foe:mob-bug-cyberhell:ko', 'foe:mob-cyber-brute-cyberhell:ko', 'foe:mob-cyber-guard-cyberhell:ko', 'foe:mob-cyber-lancer-cyberhell:ko', 'foe:mob-gaki-asia:ko', 'foe:mob-hitodama-asia:ko', 'foe:mob-kasha-asia:ko', 'foe:mob-krahang:ko', 'foe:mob-nukekubi-asia:ko', 'foe:mob-pop:ko', 'foe:mob-pret2:ko', 'foe:mob-pret:ko', 'foe:mob-skeleton-west:ko', 'foe:mob-tanee:ko', 'foe:mob-werewolf:ko', 'foe:mob-worm-cyberhell:ko'];   // the 17 that existed before FA2 (six are now replaced by a many-frame fall under the same key)
  assert.equal(old.length, 17);
  for (const k of old) assert.ok(sprites[k], k);
  for (const zone of ZONES) for (const i of new Set(zone.mobs)) {
    const art = artUrl(MOB.kinds[i].img, 'webp', zone.k), pick = resolveFoePose(sprites, foeCombatKeys(art, zone.k), ['ko']);
    assert.equal(pick?.key + ':ko', foeKoKey(art) + ':ko', art);
    assert.ok(hasKoPose(pick.key, sprites), art);
  }
});
test('FA2: add-ko-poses.py never deletes or overwrites a :ko record that came from another folder (a many-frame enemy fall)', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'ko-keep-'));
  try {
    mkdirSync(join(tmp, 'img/combat-animation-v1'), {recursive:true}); mkdirSync(join(tmp, 'img/ko-pose-v1/foes'), {recursive:true}); mkdirSync(join(tmp, 'img/foe-combat-v1/mob-pret'), {recursive:true});
    const m = JSON.parse(read(join(root, 'img/combat-animation-v1/manifest.json'), 'utf8'));
    const fall = {src:'img/foe-combat-v1/mob-pret/ko.webp', frameWidth:512, frameHeight:512, cols:5, rows:1, anchor:[256, 484], bodyHeight:300, modes:{ko:{frames:[0, 1, 2, 3, 4], durations:[70, 70, 80, 80, 1000]}}};
    m.sprites['foe:mob-pret:ko'] = fall;                                                              // a record of another source
    m.sprites['boss:th:zone-boss:ko'] = {...fall, src:'img/boss-combat-v1/th/zone-boss-ko.webp'};
    // FA10a drew a many-frame fall for the skeleton, so the real manifest no longer holds its old lying picture: put one back to prove the script still clears an old record of its own folder
    m.sprites['foe:mob-skeleton-west:ko'] = {src:'img/ko-pose-v1/foes/mob-skeleton-west.webp', frameWidth:512, frameHeight:176, cols:1, rows:1, anchor:[256, 171], bodyHeight:461, modes:{ko:{frames:[0], durations:[1000]}}};
    writeFileSync(join(tmp, 'img/combat-animation-v1/manifest.json'), JSON.stringify(m));
    makeWebp(join(tmp, 'img/ko-pose-v1/foes/mob-pret.webp'), 512, 133, [10, 20, 480, 130]);      // the old single lying picture of the same key
    makeWebp(join(tmp, 'img/ko-pose-v1/foes/mob-pho.webp'), 512, 133, [10, 20, 480, 130]);
    const r = py(tmp, ['--root', tmp]); assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /left alone: foe:mob-pret:ko/);
    const s = JSON.parse(readFileSync(join(tmp, 'img/combat-animation-v1/manifest.json'), 'utf8')).sprites;
    assert.deepEqual(s['foe:mob-pret:ko'], fall, 'the fall stays');
    assert.equal(s['boss:th:zone-boss:ko'].src, 'img/boss-combat-v1/th/zone-boss-ko.webp', 'a boss KO is not the script\'s to delete');
    assert.equal(s['foe:mob-pho:ko'].src, 'img/ko-pose-v1/foes/mob-pho.webp', 'its own pictures are still registered');
    assert.ok(!Object.keys(s).some(k => /^foe:mob-skeleton-west:ko$/.test(k)), 'an old record of its own folder whose file is not here is still cleared');
  } finally { rmSync(tmp, {recursive:true, force:true}); }
});
