// TK1: half-body talk portraits + the new talk box (src/talk-portraits.js, src/talk-box.js, wiring in src/ui.js).
// The browser behaviour (typing, tap, Esc, walking away, quest button, 1920x1080 / 390px layout) is driven for real by
// scripts/tk1-evidence.py; this file locks the logic, the file registry and the wiring so a refactor cannot break them silently.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync, existsSync, statSync} from 'node:fs';
import {imageMeta} from './helpers/image-meta.mjs';
import {importMap, readReleaseFile, assertModuleRelease, assertStylesheetRelease} from './helpers/release-imports.mjs';
import {revisedImageUrl} from '../src/asset-preload.js';
import {TALK_ZONES, TALK_PORTRAIT_FILES, talkPortrait, talkPortraitChain, talkPortraitKey, talkPortraitPath} from '../src/talk-portraits.js';
import {TALK_BOX_MS, TYPE_MS, newTalkSession, advanceSession, talkShouldClose, tapAction, textUnits, createTypewriter} from '../src/talk-box.js';
import {TALK_MAX_LINES, TALK_DISMISS} from '../src/talk.js';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const profile = (key, zone) => `img/${key === 'yama' ? 'hero-yama' : 'crew-' + key}-profile.webp`;

// ---------------------------------------------------------------- registry
test('TK1 files: every registered portrait exists as 640x960 RGBA webp, and nothing else is in the folder', () => {
  const onDisk = readdirSync(new URL('img/talk/', root)).filter(f => !f.startsWith('.')).sort();
  assert.deepEqual(onDisk, [...TALK_PORTRAIT_FILES].map(n => n + '.webp').sort());
  const allowed = new RegExp('^(?:' + [
    `(?:yama|nira|taan|boon|plerng|kan|dam|guard|worker|susanoo|merchant|boatman)-(?:${TALK_ZONES.join('|')})-(?:normal|surprised|worried)`,
    'thanthabodi-th-(?:normal|hurt)', '(?:tanthasura|yomathat|hanuman)-th-normal',
    '(?:zhaowen|liangang|akura|kuroha|wukong)-asia-normal',
    'yamaraja-th-normal', '(?:guanyin|ryujin|musashi)-asia-normal',
    '(?:home67|halvar|valdric|eirlin|severin|loki|jormungandr)-west-normal',
    '(?:nexar|trojan9|lumen|archon|lupin|thor|lucifer|phantom404)-cyberhell-normal',
    '(?:khunphaen|arunadet|kumanthong)-th-normal', 'orochi-asia-normal',
  ].join('|') + ')$');
  for (const name of TALK_PORTRAIT_FILES) {
    assert.match(name, allowed, name);
    const meta = imageMeta(new URL(talkPortraitPath(name), root).pathname);
    assert.deepEqual([meta.format, meta.width, meta.height, meta.hasAlpha], ['webp', 640, 960, true], name);
    assert.ok(statSync(new URL(talkPortraitPath(name), root)).size <= 150 * 1024, `${name} stays <= 150 KB (PT3-5: west files were 445 KB before re-compress)`);
  }
  for (const k of ['yama-th-normal', 'yama-th-surprised', 'nira-th-normal', 'nira-th-worried', 'taan-th-normal', 'boon-th-normal', 'plerng-th-normal', 'kan-th-normal', 'dam-th-normal', 'guard-th-normal']) assert.ok(TALK_PORTRAIT_FILES.has(k), k);
});

test('TK1 registry: fallback order is requested mood -> normal -> zone th -> old profile -> nothing (every step)', () => {
  const files = new Set(['yama-th-normal', 'yama-th-surprised', 'yama-asia-normal', 'nira-th-normal']);
  const pick = (key, zone, mood, withProfile = true) => talkPortrait(key, zone, mood, {files, profile: withProfile ? profile : null});
  // 1 exact
  assert.deepEqual(pick('yama', 'th', 'surprised'), {kind: 'half', url: 'img/talk/yama-th-surprised.webp', name: 'yama-th-surprised', face: 'L'});
  // 2 mood missing in that zone -> normal of the same zone
  assert.equal(pick('yama', 'asia', 'surprised').name, 'yama-asia-normal');
  // 3 zone missing -> th (with the requested mood first)
  assert.equal(pick('yama', 'west', 'surprised').name, 'yama-th-surprised');
  assert.equal(pick('yama', 'west', 'normal').name, 'yama-th-normal');
  assert.equal(pick('nira', 'cyberhell', 'worried').name, 'nira-th-normal');
  // 4 no half-body at all -> the existing profile picture (small frame), through the injected resolver
  assert.deepEqual(pick('taan', 'th', 'normal'), {kind: 'profile', url: 'img/crew-taan-profile.webp'});
  // 5 nothing -> null (name + text only)
  assert.equal(pick('taan', 'th', 'normal', false), null);
  assert.equal(talkPortrait('taan', 'th', 'normal', {files, profile: () => null}), null);
  assert.equal(talkPortrait(null, 'th', 'normal', {files, profile}), null, 'worker / soul have no key');
  // unknown zone / mood never throw
  assert.equal(pick('yama', 'mars', 'angry').name, 'yama-th-normal');
  assert.deepEqual(talkPortraitChain('yama', 'asia', 'surprised'), ['yama-asia-surprised', 'yama-asia-normal', 'yama-th-surprised', 'yama-th-normal']);
  assert.deepEqual(talkPortraitChain('yama', 'th', 'normal'), ['yama-th-normal']);
  // the real registry (PT3-5): every key has its own picture in every zone (no fall-back to th); worker uses key 'worker'
  assert.equal(talkPortrait('nira', 'asia', 'worried', {profile}).name, 'nira-asia-worried');
  assert.equal(talkPortrait('taan', 'west', 'normal', {profile}).name, 'taan-west-normal');
  for (const z of ['th', 'asia', 'west', 'cyberhell'])
    for (const k of ['yama', 'nira', 'taan', 'boon', 'plerng', 'kan', 'dam', 'guard', 'worker']) {
      assert.equal(talkPortrait(k, z, 'normal', {profile}).name, `${k}-${z}-normal`, `${k}/${z}`);
      assert.equal(talkPortrait(k, z, 'normal', {profile}).kind, 'half', `${k}/${z}`);
    }
  for (const z of ['asia', 'west', 'cyberhell']) {
    assert.equal(talkPortrait('yama', z, 'surprised', {profile}).name, `yama-${z}-surprised`);
    assert.equal(talkPortrait('nira', z, 'worried', {profile}).name, `nira-${z}-worried`);
  }
  assert.equal(TALK_PORTRAIT_FILES.size, 4 + 6 + 3 * 10 + 4 + 3 + 10 + 10 + 12 + 1, 'th 10 + 3 zones x (4 + 6) + 4 workers + Susanoo + merchant + boatman + 10 PT1 + 10 PT2 + 12 PT3 portraits + PHANTOM-404 (FB9-T4)');
  for (const k of ['taan', 'boon', 'plerng', 'kan', 'dam', 'guard']) assert.equal(talkPortrait(k, 'th', 'normal', {profile}).kind, 'half', k);
  assert.equal(talkPortrait('unknown', 'th', 'normal', {profile}).kind, 'profile', 'a key with no half-body still falls back to the profile');
});

test('TK1 registry: which targets have a picture key (crew / guard / Nira) and which do not (soul); worker -> shared worker key (PT3)', () => {
  assert.equal(talkPortraitKey({kind: 'crew', key: 'taan'}), 'taan');
  assert.equal(talkPortraitKey({kind: 'guard', key: 0}), 'guard');
  assert.equal(talkPortraitKey({kind: 'nira'}), 'nira');
  assert.equal(talkPortraitKey({kind: 'worker', key: 'w1'}), 'worker', 'every worker shares the worker-<zone> picture, whatever the id');
  for (const kind of ['merchant','boatman']) assert.equal(talkPortraitKey({kind}), kind);
  assert.equal(talkPortraitKey({kind:'soul',key:1}), null);
  assert.equal(talkPortraitKey(null), null);
});

// ---------------------------------------------------------------- session logic
test('TK1 session: opens on line 1, 3 lines at most, "more" turns false on the last, timeout restarts every line and is >= 20 s', () => {
  assert.ok(TALK_BOX_MS >= 20000, 'the player reads at their own pace (brief: >= 20 s)');
  assert.equal(TALK_MAX_LINES, 3);
  const s = newTalkSession('crew:taan', 1000);
  assert.deepEqual([s.id, s.n, s.until], ['crew:taan', 0, 1000 + TALK_BOX_MS]);
  assert.deepEqual(advanceSession(s, TALK_MAX_LINES, 5000), {n: 1, more: true});
  assert.equal(s.until, 5000 + TALK_BOX_MS);
  assert.deepEqual(advanceSession(s, TALK_MAX_LINES, 6000), {n: 2, more: true});
  assert.deepEqual(advanceSession(s, TALK_MAX_LINES, 7000), {n: 3, more: false});
});

test('TK1 session: closes when the target is gone, time is up, Yama walked away, a dialog opened, the game ended or a battle started', () => {
  const base = {found: true, now: 100, until: 1000, distance: 50, dismiss: TALK_DISMISS};
  assert.equal(TALK_DISMISS, 140);
  assert.equal(talkShouldClose(base), false);
  assert.equal(talkShouldClose({...base, distance: TALK_DISMISS}), false, 'exactly at the limit stays open');
  assert.equal(talkShouldClose({...base, distance: TALK_DISMISS + 1}), true, 'walking away');
  assert.equal(talkShouldClose({...base, found: false, distance: Infinity}), true, 'the character is gone');
  assert.equal(talkShouldClose({...base, now: 1001}), true, 'timeout');
  assert.equal(talkShouldClose({...base, now: 7000, until: 7000 + TALK_BOX_MS}), false, 'a 6 s old line is NOT closed any more');
  assert.equal(talkShouldClose({...base, dlgOpen: true}), true);
  assert.equal(talkShouldClose({...base, over: true}), true);
  assert.equal(talkShouldClose({...base, battle: {}}), true);
});

test('TK1 tap: typing -> show the whole line first; then next line; the last line closes', () => {
  assert.equal(tapAction({typing: true, more: true}), 'finish');
  assert.equal(tapAction({typing: true, more: false}), 'finish');
  assert.equal(tapAction({typing: false, more: true}), 'next');
  assert.equal(tapAction({typing: false, more: false}), 'close');
});

// ---------------------------------------------------------------- typewriter
const fakeTimers = () => {
  let id = 0; const live = new Map();
  return {setInterval: (fn, ms) => { live.set(++id, {fn, ms}); return id; }, clearInterval: i => { live.delete(i); },
    tick: n => { for (let k = 0; k < n; k++) for (const {fn} of [...live.values()]) fn(); }, get running() { return live.size; }};
};

test('TK1 typewriter: one grapheme per tick, rest stays laid out (hidden), finish shows all, Thai marks never come apart', () => {
  const timers = fakeTimers(), shown = {textContent: ''}, rest = {textContent: ''};
  let done = 0;
  const tw = createTypewriter(shown, rest, {timers, onDone: () => done++});
  const text = 'ข้าทัณฑ์ คุมทัณฑ์หนัก';
  tw.start(text);
  assert.equal(tw.typing, true);
  assert.equal(shown.textContent + rest.textContent, text, 'shown + rest is always the whole line (no layout jump)');
  assert.equal(shown.textContent, '');
  const units = textUnits(text);
  assert.ok(units.length < Array.from(text).length, 'a consonant and its vowel/tone marks form one unit');
  timers.tick(3);
  assert.equal(shown.textContent, units.slice(0, 3).join(''));
  assert.ok(!/^[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]/.test(rest.textContent), 'the rest never starts with a combining mark');
  assert.equal(tw.finish(), true);
  assert.deepEqual([shown.textContent, rest.textContent, tw.typing, done, timers.running], [text, '', false, 1, 0]);
  assert.equal(tw.finish(), false, 'finishing twice does nothing');
  tw.start('ab'); timers.tick(5);
  assert.deepEqual([shown.textContent, tw.typing, done], ['ab', false, 2], 'runs to the end by itself and reports done once');
  const quick = createTypewriter(shown, rest, {timers, reduced: true, onDone: () => done++}).start('xyz');
  assert.deepEqual([shown.textContent, quick.typing, done], ['xyz', false, 3], 'reduced motion: whole line at once');
  assert.ok(TYPE_MS <= 40, 'typing is quick');
});

// ---------------------------------------------------------------- wiring
test('TK1 wiring: ui.js talk path uses the new box, keeps every old behaviour, and leaves the soul pin bubble alone', () => {
  const ui = read('src/ui.js');
  const block = ui.slice(ui.indexOf('let talkSess = null;'), ui.indexOf('function greetLine('));
  assert.match(block, /createTalkBox\(\{ onTap: advanceTalk \}\)/);
  assert.match(block, /talkPortrait\('yama', battleHeroStyle\(\)/, 'Yama on the left, in the outfit he wears');
  assert.match(block, /talkPortrait\(npcKey, g\.zone/);
  assert.match(block, /bindOwnerQuestButtons\(talkBox\.actionsEl\)/, 'quest button still wired');
  assert.match(block, /questOwnerButtonHtml\(g,owner\)/);
  assert.match(block, /startWatsonScan\(g\.guard\)/, 'cyberhell guard rule');
  assert.match(block, /stopWatsonScan\(g\.guard\)/);
  assert.match(block, /talkBox\?\.typing\) \{ talkBox\.finish\(\)/, 'first tap completes the line');
  assert.match(block, /advanceSession\(talkSess, TALK_MAX_LINES\)/, 'three lines at most');
  assert.match(block, /closeTalk\(\)/);
  assert.doesNotMatch(block, /pauseForDlg|g\.paused\s*=/, 'talk never pauses the game');
  assert.match(ui, /talkShouldClose\(\{ found: !!tg,[^}]*dismiss: TALK_DISMISS, dlgOpen: dlg\.open, over: g\.over, battle: g\.battle \}\)/, 'walk away / dialog / battle / game over close');
  assert.match(ui, /e\.key === 'Enter' \|\| e\.key === ' ' \|\| e\.key\.toLowerCase\(\) === 'e'\) \{ advanceTalk\(\)/, 'E / Enter / Space');
  assert.match(ui, /followSoul/, 'the speech pin of the soul in front of the queue (FB3-MP2) is untouched');
  assert.doesNotMatch(ui, /talkId|clampTalk|mark\.talk/, 'no leftover of the retired bubble');
  assert.match(ui, /import \{ createTalkBox, [^}]*\} from '\.\/talk-box\.js'/);
});

test('TK1 release: new modules and stylesheet are in the import map / page, the picture folder has its own cache id and stays out of the startup catalog', () => {
  const html = readReleaseFile('index.html'), map = importMap(html);
  for (const name of ['talk-box', 'talk-portraits']) {
    assert.match(map[`./src/${name}.js`], new RegExp(`^\\./src/${name}\\.js\\?v=[^"?]*tk3b$`), name);
    assertModuleRelease(`src/${name}.js`);
  }
  assert.match(assertStylesheetRelease('src/talk-box.css'), /tk3b$/);
  assert.match(assertStylesheetRelease('src/crew-power.css'), /tk1$/, 'the stylesheet that lost the old bubble rules got a new id');
  for (const name of TALK_PORTRAIT_FILES) {
    const revision = /^(merchant|boatman)-/.test(name) ? 'fb5a4'
      : /^(susanoo|orochi)-asia-normal$/.test(name) ? 'fb5k1'
      : name === 'halvar-west-normal' ? 'fb9pt3'
      : name === 'yomathat-th-normal' ? 'sth26' : 'pt345';
    const path = talkPortraitPath(name);
    assert.equal(revisedImageUrl(path), path + '?v=' + revision, name);
  }
  assert.equal(revisedImageUrl('img/hero-yama-profile.webp'), 'img/hero-yama-profile.webp', 'other pictures keep their ids');
  const catalog = JSON.parse(read('img/preload-catalog.json'));
  const all = [...catalog.shared, ...Object.values(catalog.zones).flat()];
  assert.deepEqual(all.filter(p => p.startsWith('img/talk/')), [], 'talk portraits load when a talk opens, not at startup');
  assert.match(read('scripts/make-preload-catalog.mjs'), /startsWith\('img\/talk\/'\)\) continue/, 'regenerating the catalog keeps them out');
  assert.ok(existsSync(new URL('src/talk-box.css', root)));
});

test('TK1 css: gold set only (no new colours), picture is 50vh, box ~22vh, dim = brightness .45 saturate .6, entry <= 200 ms, narrow rule exists', () => {
  const css = read('src/talk-box.css');
  assert.match(css, /\.tk-fig\{[^}]*height:50vh;aspect-ratio:2\/3/);
  assert.match(css, /--tk-box-min:22vh/);
  assert.match(css, /brightness\(\.45\) saturate\(\.6\)/);
  assert.match(css, /animation:tkInL \.18s/);
  assert.match(css, /@media\(max-width:820px\),\(max-aspect-ratio:4\/3\)/);
  assert.match(css, /prefers-reduced-motion/);
  const colours = new Set((css.match(/#[0-9a-fA-F]{3,8}\b/g) || []).map(c => c.toLowerCase()));
  const known = read('index.html') + readdirSync(new URL('src/', root)).filter(f => f.endsWith('.css') && f !== 'talk-box.css').map(f => read('src/' + f)).join('\n');
  for (const c of colours) assert.ok(known.toLowerCase().includes(c), `${c} is already part of the game's palette`);
});
