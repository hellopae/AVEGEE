import './helpers/old-town.mjs';
import {readReleaseFile,assertModuleRelease,assertStylesheetRelease} from './helpers/release-imports.mjs';
// N1 — ท่าเรือ (ขอบเดิน/ปุ่ม Fast Travel/ป้ายบอส) + หอส่องกรรม (จุดฝึก/กระจก) · ใบงาน Output/Claudy/briefs/2026-10-16-avegee-n1-harbour-krajok.md
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { townFloorAt, TOWN_SPOTS, TOWN_STAIRS } from '../src/town-layout.js';
import { wideStationRoom } from '../src/room-art-assets.js';
const read = readReleaseFile;

test('N1-1 dock: feet cannot leave the painted pier (front face, right post and open water are blocked)', () => {
  // painted pier v4: stone top x≈2200-2305, front edge y≈1800; stairs above it
  for (const [x,y] of [[2250,1810],[2250,1830],[2300,1790],[2312,1800],[2330,1780],[2180,1790],[2200,1800],[2250,1900]]) assert.equal(townFloorAt(x,y), false, `water/rim at ${x},${y}`);
  for (const [x,y] of [[2250,1790],[2225,1780],[2284,1760],[2220,1790],[2224,1724],[2230,1700],[2240,1680]]) assert.equal(townFloorAt(x,y), true, `pier/stairs at ${x},${y}`);
  assert.ok(townFloorAt(TOWN_SPOTS.ferry.from[0], TOWN_SPOTS.ferry.from[1]), 'the Fast Travel standing point stays on the pier');
  assert.ok(TOWN_STAIRS.filter(s => s.key === 'dock').every(s => townFloorAt(...s.point)));
  // sweep: nothing walkable below the pier front or right of the right post, anywhere in the dock box
  for (let y = 1700; y < 1860; y += 4) for (let x = 2150; x < 2350; x += 4) {
    if (!townFloorAt(x,y)) continue;
    assert.ok(y <= 1796 && x <= 2292 && x >= 2188, `walkable cell outside pier footprint at ${x},${y}`);
  }
});

test('N1-2 Fast Travel button sits at the pier standing point (below the feet), not floating over the water', () => {
  const ui = read('src/ui.js');
  assert.match(ui, /id:'harbour',kind:'harbour',x:point\.x,y:point\.y,bx:point\.x,by:point\.y\+\d+,label:bell \? t\('harbour\.ring'\) : t\('harbour\.title'\)/);
});

test('N1-3 cleared zone boss: no black "คุยกับ…" tag; the yellow button is anchored over the head', () => {
  const scene = read('src/scene.js'), ui = read('src/ui.js');
  assert.match(scene, /if \(!cleared\) tag\(ctx, x, y - 92 \* CHAR_SCALE_MAP \* 1\.12 - 15, t,/);
  assert.doesNotMatch(scene, /cleared \? `คุยกับ/);
  assert.match(ui, /f\.dataset\.sy = SPOTS\.bossPier\.y - 92 \* 1\.12 \* CHAR_SCALE_MAP - 12;/);
});

test('N1-root map buttons keep their screen size and their anchor as the overlay grows', () => {
  const html = read('index.html');
  for (const kind of ['bossfab', 'mobfab', 'frontierfab']) {
    assert.match(html, new RegExp(`#ov \\.${kind}\\{[^}]*transform:translate\\(-50%,-100%\\);`));
  }
  assert.match(html, /#ov \.repairfab\{[^}]*transform:translate\(-50%,-50%\);/);
  assert.match(html, /#ov \.repairfab\.anchor-top\{transform:translate\(-50%,-100%\);/);
  assert.doesNotMatch(read('src/town-map.css'), /--map-label-scale/);
});

test('N1-4 krajok room: the floor "จุดฝึก" ring/label is gone and cannot come back', () => {
  for (const zone of ['th','asia','west','cyberhell']) {
    const room = wideStationRoom(zone, 'krajok');
    assert.ok(!room.training, `${zone}: no floor training spot`);
  }
  // the drawing/trigger code only runs when room.training exists, and krajok never has one (other rooms keep theirs)
  assert.match(read('src/room-art-assets.js'), /training:!\['krata','ngiw','dab','sawan','krajok'\]\.includes\(key\)/);
  assert.doesNotMatch(read('src/room.js'), /ellipse\(px\(x\),py\(y\),U\*\.065/);   // owner 22 Dec: no floor rings in any room
  assert.doesNotMatch(read('src/ui.js'), /ฝึกตัวละคร \/ Train character/);
});

test('N1-5 krajok room: adjustable-mirror stand is always in the room; magic mirror appears only after "วางกระจก"', () => {
  const room = read('src/room.js'), ui = read('src/ui.js');
  assert.match(room, /if \(def\.k === 'krajok'\) \{\n(?:      if\(g\.zone!=='th'\)acts\.push\(\{y:\.218,fn:\(\)=>\{[\s\S]*?\n      \}\}\);\n)?      acts\.push\(\{ y: MIRROR_SORT_Y/, 'stand + pane drawn without waiting for placed');
  assert.match(room, /if \(def\.k === 'krajok' && api\.mirrorState\?\.\(\)\.placed\) \{\n\s+acts\.push\(\{ y: MIRROR_ROOM_LAYOUT\.target\[1\]/, 'magic mirror only when placed');
  assert.match(room, /if \(def\.k === 'krajok' && mirrorObstacle\(P\.x,P\.y\)\)/, 'stand is solid from the start');
  // "ปรับองศา" disabled until placed (and until Yama stands next to the stand)
  assert.match(ui, /\['room\.krajok\.adjust', null, \(\) => mirrorCharge\?\.adjust\(\), !mirrorCharge\?\.placed\(\) \|\| !nearMirror/);
  assert.ok(fs.existsSync(new URL('../img/krajok-magic-mirror.webp', import.meta.url)), 'N1b magic-mirror art exists');
  assert.match(room, /magicMirror.el.src = MAGIC_MIRROR_URL/, 'the room uses the revision shared with training and profile');
  const art = read('src/room-art-assets.js');
  for (const zone of ['th','asia','cyberhell']) assert.match(art, new RegExp(`img/rooms-wide/${zone}-krajok\\.webp\\?v=20261018-n1b`));
});

test('N1 release entries, module aliases and direct imports use coherent versioned URLs', () => {
  const html=read('index.html'),review=read('output/game-review/index.html');
  assert.equal(assertModuleRelease('src/ui.js',html,null,{entry:true}),assertModuleRelease('src/ui.js',review,null,{entry:true}));
  assertModuleRelease('src/scene.js',html,'src/ui.js');
  assertModuleRelease('src/town-layout.js',html,'src/scene.js');
  assertModuleRelease('src/room.js',html,'src/ui.js');
  assertModuleRelease('src/mirror-charge.js',html,'src/ui.js');
  assertModuleRelease('src/mirror-charge.js',html,'src/room.js');
  assert.equal(assertStylesheetRelease('src/town-map.css',html),assertStylesheetRelease('src/town-map.css',review));
  assertModuleRelease('src/town-walkmask.js',html,'src/town-layout.js');
  assertModuleRelease('src/room-art-assets.js',html,'src/ui.js');
});
