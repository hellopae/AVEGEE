// FB6 T2 (owner 23 Dec 2569) - battle fixes. One block per code.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { scanSize, SCAN_SIDE, SCAN_FULL_UP_TO } from '../src/battle-scale.js';
import { arenaPending, backgroundUrl, STAGE_CEILING_MS } from '../src/battle-reveal.js';
import { heldPicture, releaseHeldPictures } from '../src/battle-bitmaps.js';

const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const ui = read('src/ui.js'), index = read('index.html');

test('BA2: a large picture is measured from a small copy, a sprite-sized one as it is', () => {
  assert.deepEqual(scanSize(SCAN_FULL_UP_TO, 300), { w:SCAN_FULL_UP_TO, h:300 });
  const card = scanSize(2560, 1440);
  assert.equal(card.w, SCAN_SIDE);
  assert.equal(card.h, Math.round(1440 * SCAN_SIDE / 2560));
  assert.deepEqual(scanSize(0, 0), { w:0, h:0 });
});

test('BA2: the arena is not shown while the background or a figure is missing', () => {
  assert.equal(arenaPending(null), '');
  assert.equal(backgroundUrl('url("img/a.webp")'), 'img/a.webp');
  assert.ok(STAGE_CEILING_MS <= 3000, 'a failed picture must not hide the fight for long');
  assert.ok(ui.includes('battleUI = () => { staging = true; paint(); openDlg(\'rpg\'); showWhenReady(); };'));
  assert.ok(ui.includes('&&!staging'), 'the foe does not take a turn on a stage nobody can see');
  assert.ok(index.includes('dialog#dlg.battle-staging>:not(.action-cutscene):not(.story-battle-overlay){opacity:.001!important}'));
});

test('BA2: a battle sheet is decoded once, handed out again, and given back at the end', async () => {
  let made = 0, closed = 0;
  globalThis.createImageBitmap = async () => { made++; return { close:() => closed++ }; };
  const realFetch = globalThis.fetch;
  globalThis.fetch = async () => ({ ok:true, blob:async () => ({}) });
  try {
    const img = { complete:true, naturalWidth:5120, src:'img/x.webp' };
    assert.equal(heldPicture(img), img, 'first draw uses the element');
    assert.equal(heldPicture(img), img);
    await new Promise(r => setTimeout(r, 0));
    const copy = heldPicture(img);
    assert.notEqual(copy, img);
    assert.equal(heldPicture(img), copy);
    assert.equal(made, 1);
    releaseHeldPictures();
    assert.equal(closed, 1);
    const broken = { complete:true, naturalWidth:0 };
    assert.equal(heldPicture(broken), broken);
  } finally { delete globalThis.createImageBitmap; globalThis.fetch = realFetch; }
  assert.ok(ui.includes('releaseHeldPictures();'));
});

test('BA2: the sound of a blow is booked ahead on the audio clock, not played by the frame that shows it', () => {
  assert.ok(ui.includes('bookBlowSound(blowKey, Math.max(0, timing.hit - elapsed));'));
  assert.ok(ui.includes("if (!blowBooked) powerSound(side === 'you' ? action : 'foe');"), 'never twice, never lost');
  assert.match(read('src/sfx.js'), /export function sfx\(name, inSeconds = 0\)/);
});

test('BA2: new modules are in the import map with a tag', () => {
  for (const m of ['battle-reveal', 'battle-bitmaps']) assert.match(index, new RegExp(`"\\./src/${m}\\.js": "\\./src/${m}\\.js\\?v=20261223-fb6t2"`));
});

test('BA5: Guan Yu shouts with a man\'s voice as a foe and as the East\'s guard; no monster cue', async () => {
  const S = await import('../src/sfx.js');
  assert.equal(S.foeVoiceGroup({ sp:'boss-guanyu-asia', boss:true }, 'asia'), 'male');
  assert.equal(S.foeVoiceGroup({ sp:'crew-guard' }, 'asia'), 'male');
  assert.equal(S.foeVoiceGroup({ sp:'crew-guard-asia' }, 'th'), 'male');
  assert.equal(S.crewVoiceGroup({ k:'guard', homeZone:'asia' }), 'male');
  assert.equal(S.crewVoiceGroup({ kind:'guard', k:'guard', homeZone:'asia' }), 'male');
  assert.equal(S.crewVoiceGroup({ k:'guard', homeZone:'th' }), 'giant', 'Kumphan is a giant');
  // a voice group means the growl family (foeSoundGroup) is never asked for
  assert.ok(ui.includes('if (voice) playCrewVoice(kind, voice, getLang()); else playFoeSfx(kind, foeSoundGroup(foe));'));
});
