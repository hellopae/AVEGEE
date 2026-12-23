// FB6-T3 (owner 23 Dec 2026): the story from meeting Tanthasura to entering Zone 2.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../src/game.js';
import { syncSceneZone, CHALLENGE_STORY_KEY, challengeKeyOf, FRONTIER } from '../src/data.js';
import { queueBossJustice, bossJusticeCase, ARENA_STORIES } from '../src/boss-justice.js';
import { beginDungeon, dungeonStatus } from '../src/zone-travel.js';
import { routeMerchant } from '../src/route-merchant.js';
import { existsSync, readFileSync } from 'node:fs';
import { storyOf, storyTalkLines } from '../src/story.js';
import { NOTICES } from '../src/z1-events.js';
import { GATE } from '../src/z2-gate.js';
import { YOMATHAT } from '../src/z1-yomathat.js';
import { speakerName } from '../src/talk-box.js';
import { MERCHANT_STORIES } from '../src/e1-content.js';
import { zoneIntroduction } from '../src/zone-introductions.js';
import { BOSS_ULTIMATE, BOSS_NAMES, BOSS_NAMES_EN } from '../src/data.js';
import { BOSS_ULTIMATE_VOICE, ESCORT_MOVE_VOICE } from '../src/boss-skills-data.js';
import { t, setLang } from '../src/i18n.js';
import { dungeonPoint } from '../src/dungeon-view.js';

globalThis.Image ??= class {};
globalThis.document ??= { documentElement:{} };

const quiet = g => { g.save = () => true; g.onChange = () => {}; return g; };
function arena(zone = 'th') {
  const g = quiet(createGame()); g.zone = zone; syncSceneZone(zone); g.snapshot();
  g.zoneEvents[zone] = { [CHALLENGE_STORY_KEY[zone]]:'cleared' };
  return g;
}
const reload = g => { const h = quiet(createGame()); assert.equal(h.restore(JSON.parse(JSON.stringify(g.snapshot()))), true); return h; };
const courtScenes = g => g.storyQueue.filter(p => /boss-(to-dais|punished|released)$/.test(p.key));
/** A save made before 23 Dec while the court held the boss of the 10-wave trial: the same docket the old build wrote, under its own key. */
function heldByOldBuild(zone, phase) {
  const g = arena(zone); g.stations = [];
  g.zoneTravel = { ...(g.zoneTravel || {}), active:{ route:zone === 'th' ? 'th:asia' : 'asia:west', checkpoint:0, cleared:[], defeated:[], patrolDefeated:[], attempt:0, pending:null } };
  assert.equal(queueBossJustice(g, { kind:zone === 'th' ? 'frontierBreach' : 'zoneEvent', zone, eventKey:CHALLENGE_STORY_KEY[zone], over:'win',
    foes:[{ who:'หัวหน้า', sp:`boss-frontier-${zone}`, boss:true }] }), true);
  const [raidId] = Object.keys(g.bossJustice.ledger), id = `${zone}:${challengeKeyOf(zone)}`;
  const docket = { ...g.bossJustice.ledger[raidId], id, phase };
  g.bossJustice = { version:1, active:id, ledger:{ [id]:docket } };
  g.storyQueue = []; g.storySeen = {};
  const scenes = ARENA_STORIES[zone];
  if (phase === 'capture') g.queueStory(scenes.toDais);
  if (phase === 'aftermath') { g.queueStory(scenes.punished); g.queueStory(scenes.released); }
  return g;
}

for (const zone of ['th', 'asia']) for (const phase of ['capture', 'dais', 'trial', 'aftermath']) {
  test(`EV15 old save (${zone}, held in court at "${phase}"): the court closes by itself - no scene, no temporary chamber, the road comes back`, () => {
    const g = heldByOldBuild(zone, phase);
    assert.equal(g.stations.length, 1, 'the old build requisitioned a chamber');
    const h = reload(g);
    assert.equal(bossJusticeCase(h), null);
    assert.equal(h.bossJustice.active, null);
    assert.deepEqual(courtScenes(h), []);
    assert.equal(h.stations.some(st => st.bossCourtTemporary), false);
    assert.equal(beginDungeon(h, zone === 'th' ? 'asia' : 'west'), true, 'the road opens again');
    assert.ok(dungeonStatus(h));
    assert.equal(reload(h).bossJustice.active, null, 'and stays closed');
  });
}

test('EV15 the court after the raid is untouched', () => {
  const g = arena('th');
  assert.equal(queueBossJustice(g, { kind:'frontierBreach', zone:'th', eventKey:'frontierBreach', over:'win', foes:[{ who:'ทัณฑสูร', sp:'boss-frontier-th', boss:true }] }), true);
  const h = reload(g);
  assert.equal(bossJusticeCase(h)?.phase, 'capture');
  assert.equal(courtScenes(h).length, 1);
});

test('EV14b beaten once, Tanthasura is gone from the arena - also in a save that already won; the other borders keep their rematch', () => {
  const g = arena('th');
  assert.equal(g.challengeUnlocked(), true);
  g.challenge = { th:{ checkpoint:0, paidWave:10, wins:1 } };
  assert.equal(g.challengeUnlocked(), false);
  assert.equal(g.startChallenge(), null);
  assert.equal(reload(g).challengeUnlocked(), false);
  const lost = arena('th'); lost.challenge = { th:{ checkpoint:5, paidWave:5, wins:0 } };
  assert.equal(lost.challengeUnlocked(), true, 'the player who lost finds him still there');
  for (const zone of ['asia', 'west', 'cyberhell']) {
    const o = arena(zone); o.challenge = { [zone]:{ checkpoint:0, paidWave:10, wins:1 } };
    assert.equal(o.challengeUnlocked(), true, zone);
  }
});

test('EV14b walked past the arena: Tanthasura waits until the cave shows him in the cage, then he is gone from the arena, also after a reload', () => {
  const g = arena('th');
  g.challenge = { th:{ checkpoint:5, paidWave:5, wins:0 } };
  assert.equal(g.challengeUnlocked(), true, 'before the cave');
  g.queueNotice(YOMATHAT.caveNotice); g.ackNotice(YOMATHAT.caveNotice);
  assert.ok(drain(g).includes(YOMATHAT.fatherStory));
  assert.equal(g.challengeUnlocked(), false, 'he sits in the cage now');
  assert.equal(g.startChallenge(), null);
  assert.equal(reload(g).challengeUnlocked(), false);
  for (const zone of ['asia', 'west', 'cyberhell']) {
    const o = arena(zone); o.storySeen[YOMATHAT.fatherStory] = true;
    assert.equal(o.challengeUnlocked(), true, zone);
  }
});

test('EV14b freed at the end of the story he is back in the arena, only for the player who never beat him, and the blade can be won', () => {
  const g = arena('th'); g.storySeen[YOMATHAT.fatherStory] = true;
  for (const state of ['pending', 'active']) { g.zoneEvents.th.signalTh = state; assert.equal(g.challengeUnlocked(), false, state); }
  g.zoneEvents.th.signalTh = 'cleared';
  assert.equal(g.challengeUnlocked(), true, 'freed');
  assert.equal(reload(g).challengeUnlocked(), true, 'also after a reload');
  assert.ok(g.startChallenge()); winFight(g); g.endBattle();
  assert.ok(g.weapons.owned.fang); assert.equal(g.challengeUnlocked(), false, 'beaten, he leaves for good');
  const won = arena('th'); won.storySeen[YOMATHAT.fatherStory] = true; won.zoneEvents.th.signalTh = 'cleared';
  won.challenge = { th:{ checkpoint:0, paidWave:10, wins:1 } };
  assert.equal(won.challengeUnlocked(), false);
});

test('EV14b Nira says once that he is back: after the harbour notice, or on loading a save already past it; not to the player who beat him', () => {
  const id = 'z1-tanthasura-back', n = NOTICES[id];
  assert.equal(n.talk.portrait, 'nira'); assert.ok(n.text && n.en.text && n.button && n.en.button);
  const late = () => { const g = arena('th'); g.storySeen[YOMATHAT.fatherStory] = true; g.zoneEvents.th.signalTh = 'cleared'; return g; };
  const old = reload(late()); assert.ok(old.notices.includes(id)); old.ackNotice(id);
  assert.ok(!reload(old).notices.includes(id), 'once');
  const won = late(); won.challenge = { th:{ checkpoint:0, paidWave:10, wins:1 } }; assert.ok(!reload(won).notices.includes(id));
  const early = arena('th'); assert.ok(!reload(early).notices.includes(id), 'not before the end');
});

test('EV9b the hell merchant of border 1-2 waits on the road just before the turn to the arena; the other borders are where they were', () => {
  assert.deepEqual(routeMerchant('th:asia'), [.551, .336]);
  assert.deepEqual(routeMerchant('asia:west'), [.48, .74]);
});

// ---------------------------------------------------------------- the whole chain, in the owner's order
globalThis.Image = class { set src(v) {} };
const drain = g => { const seen = []; for (let i = 0; i < 20 && g.storyQueue.length; i++) { seen.push(g.storyQueue[0].key); g.completeStory(); } return seen; };
function winFight(g) {
  for (let i = 0; i < 400 && g.battle && !g.battle.over; i++) {
    const b = g.battle; b.youHp = b.youMax;
    if (b.pendingWave) { assert.equal(g.zoneEventRestReady(), false, 'no halfway stop'); assert.equal(g.advanceZoneEventWave(), true); continue; }
    for (const f of b.foes) f.atk = [0, 0];
    const f = b.foes.find(f => f.hp > 0); f.hp = 1; g.selectFoe(f.id); g.battleAct('atk'); g.finishBattleCommand();
  }
  assert.equal(g.battle?.over, 'win');
}
/** the invitation at the harbor done, Yama and Yomathat on the road to the eastern land */
function onTheRoad() {
  const g = quiet(createGame()); g.snapshot();
  g.zoneEvents.th = { prisonBreak:'cleared', devaTest:'cleared', frontierBreach:'cleared', sitaHanuman:'cleared', khunPhaen:'cleared', thBorderBoss:'cleared' };
  g.bossCleared.th = true; g.zoneCases.th = 15; g.hpMax = g.hp = 500;
  g.queueStory('boss-guide-th-praise'); drain(g); g.inviteBossGuide(); drain(g); g.notices = [];
  g.player.x = FRONTIER.x; g.player.y = FRONTIER.y; assert.equal(g.beginBorderDungeon('asia'), true);
  return g;
}

test('the chain: meeting Tanthasura -> ten waves (a loss and a win) -> gone from the arena -> the cave -> the gate -> Guan Yu -> the gift -> Zone 2', () => {
  let g = onTheRoad();
  const chain = [];
  // meeting: he is there, the two of them talk
  assert.equal(g.challengeUnlocked(), true); assert.equal(g.bossGuideFollowing(), true); chain.push('meet');
  // a lost bout first: he stays, the progress is kept
  assert.ok(g.startChallenge());
  for (let i = 0; i < 400 && g.challenge.th.checkpoint < 5; i++) {
    const b = g.battle; b.youHp = b.youMax;
    if (b.pendingWave) { g.advanceZoneEventWave(); continue; }
    for (const f of b.foes) f.atk = [0, 0];
    const f = b.foes.find(f => f.hp > 0); f.hp = 1; g.selectFoe(f.id); g.battleAct('atk'); g.finishBattleCommand();
  }
  assert.equal(g.advanceZoneEventWave(), true, 'wave 6 follows wave 5 with no page');
  // a save made now (the old halfway page was here) starts again at wave 6
  const again = reload(g); assert.equal(again.battle, null); assert.equal(again.challengeStartWave('th'), 6); assert.equal(again.challengeUnlocked('th'), true);
  g.battle.over = 'lose'; g.endBattle(); g.pendingRecovery = null; g.hp = g.hpMax;
  assert.equal(g.challengeUnlocked(), true, 'after a lost bout he is still in the arena'); chain.push('lose');
  g.startChallenge(); winFight(g); g.endBattle(); chain.push('win');
  assert.deepEqual(drain(g).filter(k => k.startsWith('weapon-')), ['weapon-fang']);
  assert.equal(bossJusticeCase(g), null, 'no court'); assert.equal(g.challengeUnlocked(), false, 'he has left the arena');
  // the cave
  g.pendingReward = null;
  assert.equal(g.caveSceneDue(2), true); g.queueNotice(YOMATHAT.caveNotice); g.ackNotice(YOMATHAT.caveNotice);
  assert.deepEqual(drain(g), [YOMATHAT.fatherStory]); chain.push('cave');
  // the gate
  assert.equal(g.gateFightDue(), true); g.queueNotice(GATE.arriveNotice); g.ackNotice(GATE.arriveNotice);
  assert.deepEqual(drain(g), ['z2-guanyu-open']); chain.push('gate');
  assert.ok(g.startGateFight()); winFight(g); g.endBattle(); assert.deepEqual(drain(g).filter(k => k.startsWith('z2-guanyu')), ['z2-guanyu-win']); chain.push('guanyu');
  g.pendingReward = null;
  assert.equal(g.farewellBossGuide(), true); assert.ok(drain(g).includes(GATE.giftStory)); chain.push('gift');
  const a = g.zoneTravel.active, r = dungeonStatus(g).route; a.checkpoint = r.checkpoints.length; a.cleared = r.checkpoints.map(c => c.id); const e = dungeonPoint(1, r.id); a.position = { x:e[0], y:e[1] };
  assert.equal(g.moveZone('asia'), true); assert.equal(g.zone, 'asia'); chain.push('zone2');
  assert.deepEqual(chain, ['meet', 'lose', 'win', 'cave', 'gate', 'guanyu', 'gift', 'zone2']);
  assert.equal(reload(g).bossJustice?.active || null, null);
});

// ---------------------------------------------------------------- the owner's words
test('the owner\'s words, letter for letter', () => {
  setLang('th');
  assert.equal(t('challenge.th.talk'), 'อ้าว.. ยมทัตเจ้าเองเหรอ มาส่งน้องชายสินะ');
  assert.equal(t('challenge.th.invite'), 'ข้าว่างอยู่พอดี ถ้าพวกเจ้าอยากประลองอีกครั้งก็เข้ามาได้เลย');
  assert.equal(t('challenge.later'), 'ไว้คราวหน้า'); assert.equal(t('challenge.start'), 'เริ่มประลอง');
  assert.equal(t('weapon.cutscene.title'), 'อาวุธใหม่');
  assert.equal(t('challenge.th.win'), 'ฮ่าฮ่า.. ข้าแพ้อีกแล้ว ข้ายอมรับว่าสู้ไม่ได้จริงๆ ส่วนนี้เป็นของขวัญที่ให้ข้าได้ลองแก้มืออีกครั้ง');
  const line = (key, i) => storyOf(key).pages[i].line.split('\n');
  assert.deepEqual(line(YOMATHAT.fatherStory, 0).slice(0, 2), [
    'บรรยาย: ลึกเข้าไปในถ้ำ แสงคบไฟสีส้มส่องให้เห็นกรงเหล็กสนิมที่ตั้งอยู่กลางลานหิน ทัณฑสูรนั่งขัดสมาธิอยู่ข้างใน รอยช้ำเรียงบนไหล่และแขน เขาไม่เงยหน้าเมื่อเห็นยามาและยมทัต',
    'ทัณฑสูร: "พวกเจ้าอีกแล้วเหรอ.. ไปซะ นี่ไม่ใช่เรื่องของพวกเจ้า"']);
  assert.deepEqual(line(YOMATHAT.fatherStory, 1), [
    'ทัณฑบดี: "ผู้ที่ถือบัญชีแห่งสุวรรณภูมิ ข้าไม่ได้ขวางทางท่าน นี่เป็นเรื่องในบ้านของข้า พวกเจ้าไม่เกี่ยว"',
    'ทัณฑบดี: "ข้าแค่ลงโทษ ที่มันทำงานที่ข้าสั่งไม่สำเร็จเท่านั้น"',
    'ยมบาทน้อย: "แต่ว่า.."',
    'ทัณฑบดี: "ที่นี่ ไม่ใช่ดินแดนสุวรรณภูมิ เจ้าไม่มีอำนาจที่นี่ พวกเจ้าจงไปซะ"']);
  assert.equal(NOTICES[GATE.arriveNotice].text, 'ประตูบูรพามีผู้เฝ้าอยู่ เขายืนหันหน้าเข้าหาท่านและไม่ขยับหลบ ยมทัตกระซิบว่าเขาไม่ฟังคำของใครทั้งนั้น ยึดมั่นแค่หน้าที่ของตนเอง');
  assert.deepEqual(line('z2-guanyu-open', 0).slice(1), [
    'กวนอู: "ผู้มาจากดินแดนสุวรรณภูมิ ข้าชื่อกวนอู ข้าเฝ้าประตูบูรพานี้ ผู้ใดจะผ่าน ต้องผ่านข้าก่อน"',
    'ยมทัต: "ท่านกวนอู ข้าขออนุญาตพาน้องชายผ่านไปได้ไหม"',
    'กวนอู: "ท่านยมทัต ข้าให้เกียรติท่าน แต่ข้าต้องทำตามหน้าที่ของข้า"']);
  assert.equal(line('z2-guanyu-open', 1)[0], 'กวนอู: "ข้ายังไม่เชื่อใจใครทั้งนั้น จงแสดงให้ข้าเห็นความแน่วแน่ของท่าน"');
  assert.equal(line('z2-guanyu-open', 1)[2], 'กวนอู: "ข้าจะตัดสินเองว่าท่านมีเจตนาร้ายหรือไม่"');
  assert.equal(line('z2-guanyu-win', 0)[1], 'กวนอู: "โอเค.. ข้าเห็นแล้ว ท่านไม่มีเจตนาร้ายด้วยซ้ำแม้ตอนข้าฟันแรงที่สุด ข้าแพ้แล้ว ข้ายอมรับท่าน"');
  assert.deepEqual(line('z2-guanyu-win', 1).slice(0, 2), [
    'กวนอู: "ท่านผ่านเข้าไปได้ ข้าจะเฝ้าประตูบูรพาตามหน้าที่ต่อไป ท่านจะเรียกข้าเมื่อใด ข้าจะมา สู้เพื่อท่านเสมอ"', 'ยมบาทน้อย: "ขอบคุณมากครับ"']);
  assert.equal(line(GATE.giftStory, 0)[1], 'ยมทัต: "ชุดบูรพาของน้อง พี่เตรียมไว้ตั้งแต่ก่อนออกเดินทาง กับเงินแปดร้อยเบี้ย ที่นั่นไม่มีใครรู้จักน้อง น้องต้องซื้อทุกอย่างด้วยมือตัวเอง"');
  assert.deepEqual(line(GATE.giftStory, 2).slice(1, 3), [
    'ยมทัต: "อันนี้เปลวไฟของพี่ ถ้าน้องจุดตะเกียงนี้แล้วเรียกพี่ พี่จะมา ไม่ว่าน้องจะอยู่ที่ใดของเมืองนรก"',
    'ยมทัต: "พี่มาส่งเจ้าได้เพียงเท่านี้หละ ข้ามีงานที่ต้องไปทำต่อ"']);
  assert.equal(zoneIntroduction('asia').guidance, 'ข้ายินดีต้อนรับยมบาทน้อยจากสุวรรณภูมิ ข้าจะช่วยให้คำแนะนำท่านพิจารณาคดีของบูรพา จัดสถานีและทีมยมทูตให้พร้อม แล้วเริ่มงานได้เลย');
  assert.equal(MERCHANT_STORIES.asia.split('\n')[0], 'พ่อค้า: "ท่านยมบาทน้อย! ข้ามาแล้ว!"');
  setLang('en');
  for (const key of [YOMATHAT.fatherStory, 'z2-guanyu-open', 'z2-guanyu-win', GATE.giftStory])
    for (const page of storyOf(key).pages) assert.doesNotMatch(page.title + page.line, /[\u0E00-\u0E7F]/, `${key} has English`);
  setLang('th');
});

test('ZB4a: a name plate carries the name only', () => {
  assert.equal(speakerName('(เสียงนอกจอ ก่อนเห็นตัว) พ่อค้า'), 'พ่อค้า');
  assert.equal(speakerName('พ่อค้า (หอบ)'), 'พ่อค้า');
  assert.equal(speakerName('Van Helsing (low, to Yama)'), 'Van Helsing');
  assert.equal(speakerName('จดหมาย (โกคุ)'), 'จดหมาย (โกคุ)', 'whose letter it is belongs to the name');
  assert.equal(speakerName('ยมบาทน้อย'), 'ยมบาทน้อย'); assert.equal(speakerName(undefined), '');
});

test('the old-style ultimate cards and Yomathat\'s card have a recording that exists in both languages', () => {
  const ids = [...Object.values(BOSS_ULTIMATE).map(m => BOSS_ULTIMATE_VOICE[m.name]), ESCORT_MOVE_VOICE];
  assert.equal(ids.length, 5);
  for (const id of ids) for (const lang of ['th', 'en']) assert.ok(id && existsSync(`audio/voice/skill-${lang}-${id}.mp3`), `${lang} ${id}`);
});

test('every border boss has an English name for the talk plate', () => {
  for (const zone of Object.keys(BOSS_NAMES)) assert.match(BOSS_NAMES_EN[zone] || '', /^[A-Za-z][A-Za-z0-9 -]+$/, zone);
});

test('EV8/EV21: standing figures are drawn as large as the half portraits, and windows opened on the border road keep the road behind them', () => {
  const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8'), ui = read('src/ui.js'), css = read('src/talk-box.css');
  assert.equal((ui.match(/\{ kind:'half', whole:true,/g) || []).length, 3, 'arena captain, gate keeper, Yomathat at the pier');
  assert.match(css, /\.tk-fig\.whole\{height:72vh;aspect-ratio:1/);
  assert.equal(NOTICES[GATE.arriveNotice].talk.whole, 'high');
  const fn = name => ui.slice(ui.indexOf(`function ${name}(`), ui.indexOf('\nfunction ', ui.indexOf(`function ${name}(`) + 10));
  for (const name of ['showPendingStory', 'openStoryNotice']) assert.match(fn(name), /keepRoadBehind\(\)/, name);
  assert.match(fn('openBattleReward'), /onBorderRoad\(\)/);
  assert.match(fn('openDungeon'), /standOnRoad\(\)/);
  assert.match(fn('openFrontierWalk'), /offRoad\(\)/);
});
