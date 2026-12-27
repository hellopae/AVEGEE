// BN1 (owner 26 Dec 2026) - Boon, Megumi and Buffer are three orphans of the demon people whom Lady Guanyin saved: not relatives, not monks.
// The three talk scenes E1-E3 (src/boon-events.js, script: AGAPAE Agent Output/Rae/2026-12-26-avegee-boon-bio-v2.md section 6) and the old texts.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { createGame } from '../src/game.js';
import { BOON_EVENTS, BOON_STORIES, BOON_ART, boonEventDue, boonSceneBusy, resolveBoonEvent } from '../src/boon-events.js';
import { storyOf } from '../src/story.js';
import { storySteps } from '../src/talk-script.js';
import { sceneRule } from '../src/talk-stage.js';
import { refreshGranaryText, Z2_STORY_CASES } from '../src/z2-events.js';
import { CHARACTER_HISTORY } from '../src/e1-content.js';
import { zoneSeized } from '../src/seized.js';
import { setLang } from '../src/i18n.js';
globalThis.document = { documentElement:{} };
globalThis.Image = class { set src(value) {} };

/** A game where the screen is free: nothing queued, nothing to open. */
function game(zone = 'th') {
  const g = createGame(); g.save = () => true; g.onChange = () => {}; g.coin = 100000;
  g.zone = zone; settle(g);
  return g;
}
function settle(g) {
  g.storyQueue.length = 0; g.notices.length = 0; g.discoveryQueue = [];
  for (const k of ['pendingZone', 'mapTravel', 'bossWalk', 'bossPending', 'pendingReward', 'pendingVerdict', 'pendingVerdictScene', 'pendingWarn',
    'pendingRecovery', 'pendingDadPunish', 'pendingLevel', 'pendingZoneOpen', 'pendingOrderWarn', 'pendingKpi', 'pendingEvent', 'battle', 'dadFight', 'over']) g[k] = null;
}
function hireBoon(g) {
  g.zoneEvents[g.zone] ||= {};
  assert.ok(g.crew.some(c => c.k === 'boon') || g.hire('boon'), 'Boon is in the team');
  settle(g);
  return g;
}
const boon = g => g.crew.find(c => c.k === 'boon');
const due = g => boonEventDue(g)?.key ?? null;
/** Zone 1, frontier breach beaten, Boon hired. */
function readyE1() { const g = game('th'); g.zoneEvents.th = { frontierBreach:'cleared' }; return hireBoon(g); }
/** Zone 2, E1 seen, Guanyin's scene seen, Megumi hired. */
function readyE2(ending = 'ok') {
  const g = game('asia'); g.zoneEvents.asia = {}; hireBoon(g);
  g.storySeen['boon-e1'] = true; g.storySeen[`z2-guanyin-thanks-${ending}`] = true;
  return g;
}
/** Zone 4, E1-E2 seen, case 9 judged, both errands done, Buffer hired. */
function readyE3() {
  const g = game('cyberhell'); g.zoneEvents.cyberhell = {}; hireBoon(g);
  g.storySeen['boon-e1'] = g.storySeen['boon-e2'] = true; g.storyCaseDone.kin9 = true;
  g.sideQuests.kinBoonGrand = { ...g.sideQuests.kinBoonGrand, done:true }; g.sideQuests.kinBoonCousin = { ...g.sideQuests.kinBoonCousin, done:true };
  g.finalEventOnMap = () => false;
  return g;
}

test('E1: due after the frontier breach (or the Zone 1 boss) with Boon in the team', () => {
  assert.equal(due(readyE1()), 'boon-e1');
  const viaBoss = readyE1(); viaBoss.zoneEvents.th = {}; viaBoss.bossCleared.th = true;
  assert.equal(due(viaBoss), 'boon-e1');
});

test('E1: not due before the breach, without Boon, with Boon or Nira unable to come, or in another zone', () => {
  const early = readyE1(); early.zoneEvents.th = {}; early.bossCleared.th = false; assert.equal(due(early), null, 'no breach yet');
  const alone = game('th'); alone.zoneEvents.th = { frontierBreach:'cleared' }; alone.crew = alone.crew.filter(c => c.k !== 'boon'); assert.equal(due(alone), null, 'no Boon');
  const down = readyE1(); boon(down).recoverUntil = Date.now() + 60000; assert.equal(due(down), null, 'Boon knocked down');
  const spent = readyE1(); boon(spent).morale = 0; assert.equal(due(spent), null, 'Boon has no heart left');
  const rest = readyE1(); rest.niraRest = { until:Date.now() + 60000 }; assert.equal(due(rest), null, 'Nira resting');
  const away = readyE1(); away.zone = 'west'; assert.equal(due(away), null, 'only in Zone 1');
});

test('it never cuts into another scene, fight, court or unfinished event', () => {
  const busy = { battle:{ kind:'x' }, dadFight:true, pendingZone:'asia', mapTravel:{}, bossWalk:{}, bossPending:true, pendingReward:{}, pendingVerdict:{}, pendingVerdictScene:{},
    pendingWarn:{}, pendingRecovery:{}, pendingDadPunish:true, pendingLevel:2, pendingZoneOpen:'asia', pendingOrderWarn:{}, pendingKpi:{}, pendingEvent:{}, over:{} };
  for (const [k, v] of Object.entries(busy)) { const g = readyE1(); g[k] = v; assert.equal(due(g), null, k); }
  for (const list of ['storyQueue', 'notices', 'discoveryQueue']) { const g = readyE1(); g[list].push('x'); assert.equal(due(g), null, list); }
  const running = readyE1(); running.zoneEvents.th.prisonBreak = 'active'; assert.equal(due(running), null, 'a zone event is running');
  const waiting = readyE1(); waiting.zoneEvents.th.prisonBreak = 'pending'; assert.equal(due(waiting), null, 'a zone event waits to be fought');
  const deva = readyE1(); deva.zoneEvents.th.devaTest = 'active'; assert.equal(due(deva), null, 'a heavenly visit is on');
  const after = readyE1(); after.zoneEvents.th.devaTest = 'cleared'; after.devaVisits.th = { phase:'fighting' }; assert.equal(due(after), 'boon-e1', 'the won test leaves its phase behind: not a block');
});

test('an optional trial that waits for the player does not block the scene', () => {
  const g = readyE2(); g.zoneEvents.asia.asiaGuardTest = 'pending';
  assert.equal(boonSceneBusy(g), false); assert.equal(due(g), 'boon-e2');
  g.zoneEvents.asia.asiaGuardTest = 'active'; assert.equal(due(g), null, 'but not while it runs');
});

test('E2: after Guanyin\'s thanks (either ending) even without E1, with Megumi in the team', () => {
  assert.equal(due(readyE2('ok')), 'boon-e2'); assert.equal(due(readyE2('off')), 'boon-e2');
  const noThanks = readyE2(); delete noThanks.storySeen['z2-guanyin-thanks-ok']; assert.equal(due(noThanks), null);
  const noE1 = readyE2(); delete noE1.storySeen['boon-e1']; assert.equal(due(noE1), 'boon-e2');
  const noMegumi = readyE2(); noMegumi.crew = noMegumi.crew.filter(c => c.k !== 'boon'); assert.equal(due(noMegumi), null);
});

test('E2 waits for the white petal notice on both routes without requiring a return to Zone 1', () => {
  for (const ending of ['ok', 'off']) {
    const g = hireBoon(game('asia'));
    g.storyCaseDone.guanyinfather = ending;
    g.queueNotice('z2-guanyin-after');
    g.ackNotice('z2-guanyin-after');
    assert.equal(due(g), null);
    g.completeStory();
    assert.ok(g.notices.includes('z2-guanyin-petal'));
    assert.equal(due(g), null);
    g.ackNotice('z2-guanyin-petal');
    assert.equal(due(g), 'boon-e2');
  }
});

test('E3: after case 9, both errands, E1 and E2, with Buffer in the team and Zones 1-2 not seized', () => {
  assert.equal(due(readyE3()), 'boon-e3');
  const cases = {
    'case 9 not judged':g => { delete g.storyCaseDone.kin9; },
    'Megumi errand open':g => { g.sideQuests.kinBoonGrand = { done:false }; },
    'Buffer errand open':g => { g.sideQuests.kinBoonCousin = { done:false }; },
    'E1 not seen':g => { delete g.storySeen['boon-e1']; },
    'E2 not seen':g => { delete g.storySeen['boon-e2']; },
    'no Buffer':g => { g.crew = g.crew.filter(c => c.k !== 'boon'); },
  };
  for (const [name, spoil] of Object.entries(cases)) { const g = readyE3(); spoil(g); assert.equal(due(g), null, name); }
  const taken = readyE3(); taken.zoneEvents.cyberhell.cyberSala = 'cleared';
  assert.ok(zoneSeized(taken, 'th') && zoneSeized(taken, 'asia'), 'fixture: the lower zones are held');
  assert.equal(due(taken), null, 'seized zones');
  taken.zoneEvents.cyberhell.signalClose = 'cleared'; assert.equal(due(taken), 'boon-e3', 'it comes once they are free');
});

test('the case 9 that E3 waits for is the story case of the game', () => {
  assert.ok(Z2_STORY_CASES.every(r => r.k !== 'kin9'));
  assert.match(readFileSync(new URL('../src/z4c-cases.js', import.meta.url), 'utf8'), /k:'kin9'/);
});

test('each scene plays once and pays once, both choices with the script\'s rewards', () => {
  const want = { 'boon-e1':[40, [{ tea:1 }, { lotus:1 }]], 'boon-e2':[40, [{ lotus:1 }, { holyWater:1 }]], 'boon-e3':[60, [{ tea:2 }, { lotus:2 }]] };
  const ready = { 'boon-e1':readyE1, 'boon-e2':readyE2, 'boon-e3':readyE3 };
  for (const [key, [coin, items]] of Object.entries(want)) for (const [i, got] of items.entries()) {
    const g = ready[key](); let exp = 0; g.gainExp = n => { exp += n; };
    const coinBefore = g.coin, bag = { ...g.inventory };
    assert.deepEqual(resolveBoonEvent(g, key, i), { coin, exp:30, items:got });
    assert.equal(g.coin, coinBefore + coin); assert.equal(exp, 30);
    for (const [k, n] of Object.entries(got)) assert.equal(g.inventory[k], (bag[k] || 0) + n, `${key} ${k}`);
    assert.equal(resolveBoonEvent(g, key, i), null, 'not twice'); assert.equal(resolveBoonEvent(g, key, 1 - i), null, 'not the other one either');
    assert.equal(g.coin, coinBefore + coin); assert.equal(exp, 30); assert.equal(due(g), null, 'never replayed');
  }
  const g = readyE1(); assert.equal(resolveBoonEvent(g, 'boon-e1', 2), null, 'no such choice'); assert.equal(due(g), 'boon-e1', 'still waiting');
});

test('save: an old save past the point gets the scene; a seen scene stays seen after loading', () => {
  const load = g => { const h = createGame(); h.save = () => true; h.onChange = () => {}; assert.equal(h.restore(JSON.parse(JSON.stringify(g.snapshot()))), true); return h; };
  const past = readyE2('off'); delete past.storySeen['boon-e1'];
  const asia = load(past); settle(asia); assert.equal(due(asia), 'boon-e2');
  resolveBoonEvent(asia, 'boon-e2', 0);
  const replay = load(asia); settle(replay);
  assert.equal(due(replay), null); assert.ok(!replay.storySeen['boon-e1']);
  assert.equal(resolveBoonEvent(replay, 'boon-e2', 1), null);
  const old = readyE1(); assert.equal(old.storySeen['boon-e1'], undefined);
  const loaded = load(old); settle(loaded); assert.equal(due(loaded), 'boon-e1');
  resolveBoonEvent(loaded, 'boon-e1', 0); const again = load(loaded); settle(again); assert.equal(again.storySeen['boon-e1'], true); assert.equal(due(again), null);
});

test('stories: Thai and English for every scene and every answer, four pictures in the script order, the files exist', () => {
  for (const ev of BOON_EVENTS) for (const key of [ev.key, `${ev.key}-r0`, `${ev.key}-r1`]) {
    const s = storyOf(key); assert.ok(s, key);
    for (const p of s.pages) { assert.equal(p.line.split('\n').length, p.en.line.split('\n').length, `${key}: same rows in both languages`); assert.match(p.en.line, /^(Narration|Yama|Nira|Boon|Megumi|Buffer):/); }
  }
  for (const lang of ['th', 'en']) {
    setLang(lang);
    for (const key of Object.keys(BOON_STORIES)) assert.equal(/[฀-๿]/.test(storyOf(key).pages.map(p => p.title + p.line).join('')), lang === 'th', `${key} ${lang}`);
  }
  setLang('th');
  assert.deepEqual(storyOf('boon-e2').pages.map(p => p.image || null), [null, BOON_ART.bow, BOON_ART.smile, null], 'talk, he bows, she smiles, talk');
  assert.equal(storyOf('boon-e1').pages[0].image, BOON_ART.incense);
  assert.equal(storyOf('boon-e3').pages[1].image, BOON_ART.three);
  for (const url of Object.values(BOON_ART)) assert.ok(existsSync(new URL('../' + url, import.meta.url)), url);
});

test('talk layout: the reaper of the scene stands left, Yama and everybody else right; E3 keeps Boon and Megumi on the screen only', () => {
  for (const [key, left] of [['boon-e1', 'th'], ['boon-e2', 'asia'], ['boon-e3', 'cyberhell']]) {
    const steps = storySteps(storyOf(key), { zone:'asia', heroZone:'asia' });
    for (const s of steps.filter(x => !x.card)) {
      assert.match(s.hero.url, new RegExp(`boon-${left}-`), `${key}: ${s.text}`);
      if (/^ยมบาท/.test(s.who || '')) { assert.equal(s.speaker, 'npc'); assert.match(s.npc.url, /yama/); }
    }
  }
  for (const key of ['boon-e3', 'boon-e3-r0', 'boon-e3-r1']) assert.deepEqual(sceneRule(key).absent, ['boon-th', 'boon-asia'], key);
});

test('the granary keeper of a save made before BN1 gets today\'s words', () => {
  const who = 'พี่สาวของเมกุมิ ผู้ให้ยืมข้าวโดยไม่เคยปฏิเสธใคร';
  const soul = () => ({ case:'granarysister', who, lines:[{ i:0, t:'คำเก่า', done:true }] });
  const g = { queue:[soul()], held:[soul()], ledger:[{ who }, { who:'คนอื่น', archiveSoul:{ who } }] };
  refreshGranaryText(g);
  for (const s of [...g.queue, ...g.held]) { assert.doesNotMatch(s.who, /เมกุมิ/); assert.notEqual(s.lines[0].t, 'คำเก่า'); assert.equal(s.lines[0].done, true); }
  assert.doesNotMatch(JSON.stringify(g.ledger), /พี่สาวของเมกุมิ/);
});

test('no old kinship of the three is left in the game text', () => {
  const files = dir => readdirSync(new URL('../' + dir + '/', import.meta.url)).flatMap(n => { const p = `${dir}/${n}`; return statSync(new URL('../' + p, import.meta.url)).isDirectory() ? files(p) : p.endsWith('.js') ? [p] : []; });
  const old = [/พี่สาวของเมกุมิ(?! ผู้ให้ยืมข้าว)/, /ตาของบุญ|ตาของผม|บอกตา|ตาของคุณ(บุญ)?/, /ลูกพี่ลูกน้อง(ของ)?(บุญ|เมกุมิ|บัฟเฟอร์)/, /หลาน(บุญ|บัฟเฟอร์)/, /ลุงของบัฟเฟอร์เคย|Buffer's Uncle/,
    /(Megumi|Boon|Buffer)('s)?,? (is )?(my|your|his) (grandfather|grandson|cousin|uncle|sister)/i, /(Megumi|Boon|Buffer)'s (grandfather|grandson|cousin|elder sister|sister)/i, /ค่าโลง/];
  const hits = [];
  for (const f of files('src')) readFileSync(new URL('../' + f, import.meta.url), 'utf8').split('\n').forEach((row, i) => {
    if (f === 'src/z2-events.js' && /GRANARY_OLD_WHO =/.test(row)) return;   // kept on purpose: how an old save is recognised
    for (const re of old) if (re.test(row)) hits.push(`${f}:${i + 1} ${re}`);
  });
  assert.deepEqual(hits, []);
  const bios = CHARACTER_HISTORY.filter(c => /^crew:boon@(th|asia|cyberhell)$/.test(c.id));   // the Zone 3 card of this slot is Grace
  assert.equal(bios.length, 3);
  for (const c of bios) { assert.match(c.text, /กวนอิม/); assert.match(c.text, /ไม่ใช่พระหรือเณร/); assert.doesNotMatch(c.text, /ลูกพี่ลูกน้อง|หลาน|ค่าโลง/); }
  assert.doesNotMatch(readFileSync(new URL('../src/e1-content.js', import.meta.url), 'utf8'), /รอยยิ้มก็เหมือน|smiles as I do/, 'Megumi does not look like the other two');
});
