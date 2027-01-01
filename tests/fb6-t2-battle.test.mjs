// FB6 T2 (owner 23 Dec 2569) - battle fixes. One block per code.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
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
  const opening=ui.slice(ui.indexOf('  battleUI = () => {'),ui.indexOf('  battleUI();',ui.indexOf('  battleUI = () => {')));
  assert.match(opening,/staging = true;[\s\S]*openDlg\('rpg battle-staging'\);[\s\S]*requestAnimationFrame[\s\S]*generation !== dlgGen[\s\S]*paint\(\);\s*showWhenReady\(\);/);
  assert.match(opening,/paint\(\);\s*openDlg\('rpg'\);\s*showWhenReady\(\);/);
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
  assert.ok(ui.includes('bookBlowSound(blowKey, Math.max(0, timing.hit - elapsed), blow);'));
  assert.ok(ui.includes("if (!blowBooked) powerSound(side === 'you' ? action : 'foe');"), 'never twice, never lost');
  assert.match(read('src/sfx.js'), /export function sfx\(name, inSeconds = 0\)/);
});

test('BA2: new modules are in the import map with a tag', () => {
  for (const m of ['battle-reveal', 'battle-bitmaps']) assert.match(index, new RegExp(`"\\./src/${m}\\.js": "\\./src/${m}\\.js\\?v=20261223-fb6t2(-[a-z0-9-]+)?"`));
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

test('BA1: the victory and defeat lines wait for the line being said, and are dropped with the page', async () => {
  const timers = []; let id = 1;
  const real = { setTimeout:globalThis.setTimeout, clearTimeout:globalThis.clearTimeout, Audio:globalThis.Audio, window:globalThis.window, document:globalThis.document };
  const made = [];
  globalThis.setTimeout = (fn, ms) => { timers.push({ id, fn, ms }); return id++; };
  globalThis.clearTimeout = t => { const i = timers.findIndex(x => x.id === t); if (i >= 0) timers.splice(i, 1); };
  globalThis.Audio = class { constructor(src) { this.src = src; this.paused = true; this.ended = false; this.pauses = 0; this.duration = 4; this.on = {}; made.push(this); }
    addEventListener(e, fn) { (this.on[e] ||= []).push(fn); } removeEventListener(e, fn) { this.on[e] = (this.on[e] || []).filter(f => f !== fn); }
    play() { this.paused = false; this.ended = false; return Promise.resolve(); } pause() { this.paused = true; this.pauses++; }
    finish() { this.ended = true; this.paused = true; for (const f of [...(this.on.ended || [])]) f(); } };
  globalThis.window = { requestIdleCallback:fn => fn() };
  globalThis.document = { hidden:false, addEventListener() {}, removeEventListener() {} };
  try {
    const S = await import('../src/sfx.js?ba1');
    Object.assign(S.AUDIO, { on:true, sfxOn:true, sfx:.5 });
    const run = () => { const t = timers.shift(); t?.fn(); };
    for (const end of ['win', 'lose']) {
      S.resetYamaVoice(); made.length = 0; timers.length = 0;
      assert.equal(S.playSkillVoice('boss-blazeBlade', 'th'), true);
      const name = made.at(-1); assert.equal(name.paused, false);
      assert.equal(S.playYamaVoice(end, 'th'), true);
      run();   // the line's own start delay
      assert.equal(name.pauses, 0, end + ' does not cut the name');
      assert.equal(made.filter(a => a.src.includes('-' + end)).length, 0);
      name.finish();
      assert.equal(made.filter(a => a.src.includes('-' + end) && !a.paused).length, 1, end + ' follows');
    }
    // page closed before the name is over: dropped
    S.resetYamaVoice(); made.length = 0; timers.length = 0;
    S.playSkillVoice('boss-blazeBlade', 'th'); const name = made.at(-1);
    S.playYamaVoice('win', 'th'); run(); S.dropWaitingVoice(); name.finish();
    assert.equal(made.filter(a => a.src.includes('-win')).length, 0);
    // a browser that never fires `ended`: the stall limit lets the line out
    S.resetYamaVoice(); made.length = 0; timers.length = 0;
    S.playSkillVoice('boss-blazeBlade', 'th'); S.playYamaVoice('win', 'th'); run(); run();
    assert.equal(made.filter(a => a.src.includes('-win')).length, 1);
  } finally { Object.assign(globalThis, real); }
  assert.ok(ui.includes("if (!g.pendingReward && !rewardOpen && typeof dropWaitingVoice === 'function') dropWaitingVoice();"));
});

test('BA4: a ground canvas made during a frame draws at the same scale as the others (the red smear was the lava fall drawn ~2x)', () => {
  const src = read('src/scene-atmosphere.js'), make = src.slice(src.indexOf('const groupCtx=blend=>{'), src.indexOf('const ctx=canvas.getContext'));
  assert.ok(make.indexOf('sizeGroup(g);') > 0 && make.indexOf('g.ctx?.setTransform(fluidDpr,0,0,fluidDpr,0,0);') > make.indexOf('sizeGroup(g);'), 'scale set after the bitmap is sized');
});

test('BA7: after a border / gate fight the live border (not the old painting) stays behind the reward and item windows', () => {
  assert.ok(ui.includes("|| !!r.background && r.background === themeBackground(g.zone, 'frontier'))"));
  assert.ok(ui.includes('makeFrontierWalk(el.querySelector(\'canvas\')'), 'drawn by the same code as the walk: both map modes, every zone');
  assert.ok(ui.includes("if (typeof hideBattlePlace === 'function') hideBattlePlace();"), 'gone when the walk is back');
  assert.ok(index.includes('.battle-place{position:fixed;inset:0;'));
  assert.ok(read('src/frontier.js').includes('const empty=!sess.enemies.length&&!opts.still;'));
});

test('EV20: every frontier sword rests with its own art in every outfit, never the plain golden blade', async () => {
  const sword = await import('../src/yama-sword.js'), { WEAPONS } = await import('../src/data.js'), { weaponSpriteSrc } = await import('../src/weapons.js');
  for (const [id, w] of Object.entries(WEAPONS)) {
    assert.equal(sword.restsOnSlashArt(id), w.source === 'challenge', id);
    for (const style of ['th', 'asia', 'west', 'cyberhell']) {
      if (w.source === 'challenge') assert.ok(existsSync(new URL('../' + weaponSpriteSrc(id, style), import.meta.url)), `${style} ${id} slash art`);
      else assert.ok(existsSync(new URL(`../img/yama-rig-v1/${style}-combat-${id}.webp`, import.meta.url)), `${style} ${id} resting art`);
    }
  }
  assert.equal(sword.restsOnSlashArt(null), false);
  assert.ok(read('src/yama-sword.js').includes('if(drawBattleSwordRest(ctx,style,'));
});

test('EV25: Guan Yu looks left as an enemy (standing and every move), right in our team', async () => {
  const F = await import('../src/battle-facing.js');
  for (const src of ['img/z2-events/boss-guanyu-asia.webp', 'img/Asia/crew-guard-asia-v2.webp']) assert.equal(F.foeFaceClass(src), 'face-flip', src);
  for (const mode of ['attack', 'hurt', 'heavy', 'group', 'ko']) assert.equal(F.foeAtlasFace('foe:boss-guanyu-asia', mode), 1, `boss ${mode}: drawn facing left`);
  assert.equal(F.foeAtlasFace('crew:asia:guard', 'idle'), 1);
  for (const mode of ['attack', 'hurt', 'ko']) assert.equal(F.foeAtlasFace('crew:asia:guard', mode), -1, mode);
  assert.equal(F.teamNeedsMirror('img/Asia/crew-guard-asia-v2.webp'), false);
  assert.equal(F.teamAtlasFace('crew:asia:guard', 'idle'), -1);
});

test('EV10: the enemy tag is above every sprite and placed over the drawn figure, inside the frame', () => {
  assert.ok(index.includes('.arena.combat-arena [data-foe-id] .target-prompt{z-index:60}'));
  assert.ok(ui.includes("const head = poseTop(root.querySelector('canvas.combat-pose-atlas'), camera.rectOf) || still;"));
  assert.ok(ui.includes('Math.max(frame.left + w / 2 + 4, Math.min(frame.right - w / 2 - 4'));
  assert.ok(ui.includes('const place = () => stage._placeTags?.()') && ui.includes('setTimeout(place, 320)'), 'placed again once the pose canvases exist');
});

test('EV13: no boss quote box under a won frontier trial (the line after a loss stays)', () => {
  assert.ok(ui.includes("const challengeLine = b.challenge && b.over === 'lose'"));
  assert.doesNotMatch(ui, /challenge\.\$\{b\.zone\}\.\$\{b\.over === 'win'/);
});
