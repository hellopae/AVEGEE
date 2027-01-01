// TA4 (owner 23 Dec): A. every Guard has his own battle-move name · B. the old ape of Huaguo (case `apeelder`) reacts in the interrogation room.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createGame } from '../src/game.js';
import { ALL_CASES } from '../src/cases.js';
import { CREW_POWER, GUARD, GUARD_NAMES, GUARD_MOVE_NAMES, guardMoveName, STATIONS } from '../src/data.js';
import { powerName, powerBadgeHtml, powerSheetHtml } from '../src/crew-power-ui.js';
import { actionCutsceneLabel } from '../src/action-cutscene-fx.js';
import { actorFromLegacy } from '../src/roster.js';
import { setLang } from '../src/i18n.js';
import { CASE_POSE_TYPES, soulPoseForPress, soulPoseForScare, soulPoseAssets, powerScares } from '../src/soul-poses.js';
import { trialSoulNeedsMirror } from '../src/battle-facing.js';
import { imageMeta } from './helpers/image-meta.mjs';

globalThis.document ||= { documentElement:{} };
globalThis.Image ||= class { set src(v) {} };

const MOVES = {
  th:        { th:'กระบองพิทักษ์',     en:'Guardian Club' },
  asia:      { th:'ง้าวมังกรพิทักษ์',   en:'Guardian Dragon Blade' },
  west:      { th:'ตะเกียงล่าอสูร',     en:"Demon Hunter's Lantern" },
  cyberhell: { th:'โล่พลังงานพิทักษ์', en:'Guardian Energy Shield' },
};
const ZONES4 = Object.keys(MOVES), LANGS = ['th', 'en'];
const esc = s => s.replace(/'/g, '&#39;');
const game = () => { const g = createGame(); g.save = () => true; g.onChange = () => {}; g.coin = 99999; return g; };
const inLang = (lang, fn) => { setLang(lang); try { return fn(); } finally { setLang('th'); } };
const guardOf = zone => actorFromLegacy({}, zone, 'guard');

test('TA4 A: the four names are written once, beside GUARD_NAMES, and every Guard zone has one', () => {
  assert.deepEqual(Object.keys(GUARD_MOVE_NAMES).sort(), Object.keys(GUARD_NAMES).sort());
  for (const z of ZONES4) for (const lang of LANGS) assert.equal(guardMoveName(z, lang), MOVES[z][lang], `${z} ${lang}`);
  assert.equal(CREW_POWER.guard.name, 'กระบองพิทักษ์');
  const names = ZONES4.flatMap(z => Object.values(MOVES[z]));
  for (const f of ['ui.js', 'i18n.js', 'crew-power-ui.js', 'action-cutscene-fx.js', 'game.js', 'team-hud.js', 'command-wheel.js'])
    for (const n of names) assert.ok(!readFileSync(new URL('../src/' + f, import.meta.url), 'utf8').includes(n), `${n} is typed again in ${f}`);
});

test('TA4 A: badge, detail sheet, cutscene fallback and battle strip name show the right move - 4 zones x 2 languages', () => {
  for (const z of ZONES4) for (const lang of LANGS) inLang(lang, () => {
    const name = MOVES[z][lang], g = game();
    g.zone = z; g.guard = guardOf(z);
    assert.equal(powerName('guard', z), name);
    assert.equal(actionCutsceneLabel('guard', null, z), name);
    assert.ok(powerBadgeHtml('guard', { zone:z, actor:g.guard }).includes(esc(name)), `badge ${z} ${lang}`);
    assert.ok(powerBadgeHtml('guard', { zone:z }).includes(esc(name)), `badge without actor ${z} ${lang}`);
    const sheet = powerSheetHtml(g, 'guard');
    assert.ok(sheet.includes(`<h3>${esc(name)}</h3>`), `sheet ${z} ${lang}`);
    assert.ok(sheet.includes(GUARD_NAMES[z][lang]));
    for (const other of ZONES4) if (other !== z) assert.ok(!sheet.includes(esc(MOVES[other][lang])));
  });
});

test('TA4 A: a Guard standing in another zone keeps his own move name', () => {
  for (const home of ZONES4) for (const here of ZONES4) for (const lang of LANGS) inLang(lang, () => {
    const g = game(); g.zone = here; g.guard = guardOf(home);
    assert.equal(g.guard.homeZone, home);
    const name = esc(MOVES[home][lang]);
    assert.ok(powerBadgeHtml('guard', { zone:here, actor:g.guard }).includes(name), `${home} in ${here}`);
    const sheet = powerSheetHtml(g, 'guard');
    assert.ok(sheet.includes(`<h3>${name}</h3>`) && sheet.includes(GUARD_NAMES[home][lang]), `${home} in ${here}`);
  });
  const ui = readFileSync(new URL('../src/ui.js', import.meta.url), 'utf8');
  assert.match(ui, /cs\?\.kind \? powerName\(cs\.kind, cs\.zone\)/, 'the cutscene card reads the actor\'s own zone');
  assert.match(ui, /powerName\(crew, crew === 'guard' \? g\.guard\?\.homeZone \|\| g\.zone : g\.zone\)/, 'so does the move name over the battle scene');
});

test('TA4 A: only Asian Dam changes move name among the other six; Guard stats, icon and ultimate stay unchanged', () => {
  assert.deepEqual([CREW_POWER.guard.dmg, GUARD.helpCdMs, GUARD.helpMorale, CREW_POWER.guard.icon], [60, 60000, 8, 'img/ui/power-heavy.webp']);
  // v3 รอบ 1: ดำเอเชียใช้ท่อนไม้พิฆาต ชื่อเดิมยังใช้ในอีกสามโซน
  for (const k of Object.keys(CREW_POWER).filter(k => k !== 'guard' && k !== 'dam'))
    for (const z of ZONES4) assert.equal(powerName(k, z), CREW_POWER[k].name);
  for (const z of ZONES4) for (const lang of LANGS) inLang(lang, () => {
    const names = z === 'asia' ? { th:'ท่อนไม้พิฆาต', en:'Crushing Log' } : { th:'คมดาบ', en:'Keen Blade' };
    assert.equal(powerName('dam', z), names[lang]);
    assert.ok(powerBadgeHtml('dam', { zone:z }).includes(names[lang]));
  });
  assert.match(readFileSync(new URL('../src/combat-skills.js', import.meta.url), 'utf8'), /voicedSkill\(\['พลังของ','ผู้พิทักษ์'\], 'Guardian Power'/);
});

// ---- B: the old ape ----
const BASE = 'img/z2-events/soul-ape-elder-asia.webp';
const CRY = 'img/soul-poses/soul-ape-elder-asia-cry-v1.webp', SCARED = 'img/soul-poses/soul-ape-elder-asia-scared-v1.webp';
const station = k => ({ def:STATIONS.find(d => d.k === k), slots:[], wait:[] });
const apeGame = () => {
  const g = game(); g.zone = 'asia'; g.stations.push(station('sawan'), station('krata'), station('lan')); g.refreshZoneEvents('asia');
  g.zoneEvents.asia = { ...g.zoneEvents.asia, asiaDevaTest:'cleared' }; g.zoneCases.asia = 6; g.ensureStoryCase();
  const soul = g.queue.find(s => s.case === 'apeelder'); assert.ok(soul, 'the ape is at the court');
  return { g, soul };
};

test('TA4 B: troop lines (1, 4) and the death-date line (3) make him weep; line 2 leaves him still - every issue of the case', () => {
  const { g, soul } = apeGame();
  assert.equal(CASE_POSE_TYPES.apeelder, 'calm_elder');
  assert.equal(soul.lines.length, 4);
  assert.ok(soul.lines.every(l => l.kind === 'solid'));
  assert.deepEqual(soul.lines.map(l => soulPoseForPress(g, soul, l, BASE)), [CRY, null, CRY, CRY]);
  assert.equal(soul.lines[2].truth, true);
  for (const l of soul.lines) {
    assert.equal(soulPoseForPress(g, soul, { ...l, used:true }, BASE), null, 'a spent line is silent');
    assert.equal(soulPoseForPress(g, { ...soul, presses:0 }, l, BASE), null);
    assert.equal(soulPoseForPress(g, { ...soul, back:{} }, l, BASE), null);
  }
});

test('TA4 B: the room gives his grief lines the same beat and return as a correct press', () => {
  const ui = readFileSync(new URL('../src/ui.js', import.meta.url), 'utf8');
  assert.match(ui, /const weeps = !hit && !!nextSoulPose;/);
  assert.match(ui, /if \(!hit\) \{ if \(weeps\) reaction = 'relief'; else \{ paint\(\); refresh\(\); return; \} \}/);
  assert.match(ui, /activeSoulPose = revealed \|\| weeps \? nextSoulPose : null;/);
  assert.match(ui, /if \(powerScares\(s, k\)\)/);
});

test('TA4 B: the reaction survives a save and reload, and pressing changes no score, verdict data or press count rule', () => {
  const { g, soul } = apeGame();
  const h = game(); h.restore(JSON.parse(JSON.stringify(g.snapshot())));
  const again = h.queue.find(s => s.case === 'apeelder');
  assert.deepEqual(again.lines.map(l => soulPoseForPress(h, again, l, BASE)), [CRY, null, CRY, CRY]);
  const before = { presses:soul.presses, deeds:structuredClone(soul.deeds), merits:structuredClone(soul.merits), deserved:soul.deserved, karma:g.karma };
  const out = g.press(soul, 0);
  assert.equal(soul.presses, before.presses - 1);
  // the first press on any soul opens the ledger's sealed entry (existing rule); the line itself is still "solid" and only holds
  assert.deepEqual(out.map(x => x.kind), ['truth', 'hint']);
  assert.match(out[0].text, /นิราเปิดรายการกรรมชั้นแรก/);
  assert.deepEqual([soul.deeds, soul.merits, soul.deserved, g.karma], [before.deeds.map(d => ({ ...d, visible:true })), before.merits, before.deserved, before.karma]);
});

test('TA4 B: mirror and hypnosis show the scared drawing; roar is wired too but the court refuses it for a pure soul', () => {
  const { g, soul } = apeGame();
  assert.equal(soulPoseForScare(soul, BASE), SCARED);
  for (const k of ['mirror', 'hypno', 'roar']) assert.ok(powerScares(soul, k), k);
  assert.ok(!powerScares(soul, 'ice'));
  assert.equal(g.roarWhy(soul), 'ดวงนี้ไม่มีบาปให้จับ');   // existing rule, unchanged: the roar button is greyed out for him
  assert.equal(g.usePower('roar', soul), null);
  assert.equal(soulPoseForScare({ ...soul, back:{} }, BASE), null);
});

test('TA4 B: no other `other` case changes: no pose on any line or power, and roar switches nobody else\'s drawing', () => {
  const rest = Object.keys(CASE_POSE_TYPES).filter(k => CASE_POSE_TYPES[k] === 'other');
  assert.deepEqual(rest.sort(), ['A11', 'A13', 'A19', 'A5', 'campelder', 'devaMonk', 'nurse', 'scapegoat', 'silentman']);
  const g = game();
  for (const key of rest) {
    const c = ALL_CASES.find(c => c.k === key);
    const soul = { case:key, presses:4, deeds:[...c.seen.map(d => ({ ...d, known:true })), ...(c.hidden || []).map(d => ({ ...d, known:false }))],
      merits:structuredClone(c.merits || []), lines:(c.claims || []).map((l, i) => ({ ...l, i, used:false })) };
    for (const l of soul.lines) assert.equal(soulPoseForPress(g, soul, l, BASE), null, key);
    assert.equal(soulPoseForScare(soul, BASE), null, key);
  }
  for (const key of [...rest, 'pol', 'sergeant', undefined]) assert.ok(!powerScares({ case:key }, 'roar'), String(key));
  assert.ok(powerScares({ case:'pol' }, 'mirror') && powerScares({ case:'pol' }, 'hypno'));
});

test('TA4 B: the two drawings are preloaded, keep the canvas and the facing of the standing picture', () => {
  assert.ok(soulPoseAssets(BASE).includes(CRY) && soulPoseAssets(BASE).includes(SCARED));
  const a = imageMeta(readFileSync(BASE));
  for (const p of [CRY, SCARED]) {
    assert.ok(existsSync(p), p);
    const b = imageMeta(readFileSync(p));
    assert.deepEqual([b.width, b.height, b.format, b.hasAlpha], [a.width, a.height, a.format, true], p);
    assert.equal(trialSoulNeedsMirror(p), trialSoulNeedsMirror(BASE), p);
  }
});
