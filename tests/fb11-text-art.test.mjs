// FB11 (owner's picture comments, 24 Dec): his words in Zone 2, the two Kuroha pages that are gone, who stands on the left, and the pictures that are still being drawn.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createGame } from '../src/game.js';
import { ZONE_EVENTS } from '../src/data.js';
import { storyOf } from '../src/story.js';
import { NOTICES } from '../src/z1-events.js';
import { setLang } from '../src/i18n.js';
import { storySteps, noticeLines, stageLines, parseScript, subjectOf } from '../src/talk-script.js';
import { LATE_ART, lateArt, registerArt, forgetArt } from '../src/late-art.js';
import { towerLensImage } from '../src/mirror-charge.js';
globalThis.document = { documentElement:{} };
globalThis.Image = class { set src(value) { this.url = value; } };

const ctx = { zone:'asia', heroZone:'asia', lang:'th' };
const en = key => { setLang('en'); try { return storyOf(key); } finally { setLang('th'); } };
const face = fig => fig?.url || '';
const steps = key => storySteps(storyOf(key), ctx);

test('KH1 KH4 KH5: the owner\'s words, headings and corner labels', () => {
  const wait = storyOf('z2-kuroha-wait'), win = storyOf('z2-kuroha-win');
  assert.equal(wait.title, 'เทวดาลงมาช่วย'); assert.equal(wait.pages[0].title, 'ข้าเกือบลงมาไม่ทัน');
  const rows = wait.pages[0].line.split('\n');
  assert.equal(rows[0], 'บรรยาย: คุโรฮะบินลงมาจัดการ ปีศาจอีก 2 ตน มายืนหน้าศาล และมองอย่างพินิจ');
  assert.equal(rows[1], 'คุโรฮะ: "ข้าเกือบจะลงมาไม่ทันแล้ว ฝีมือท่านช่างรวดเร็ว ช่างน่าสนใจยิ่งนัก ถ้ามีเวลาว่างมาทดสอบฝีมือกันไหม"');
  assert.equal(rows.length, 4);
  assert.deepEqual(win.pages.map(p => [p.badge, p.title]), [['หยุดมือ', 'ยอมรับฝีมือ'], ['ของขวัญ', 'ของฝากจากวายุ']]);
  assert.ok(win.pages[0].line.startsWith('คุโรฮะ: "ข้าเข้าใจแล้ว ท่านมีฝีมือจริง ๆ แต่ท่านไม่มีความมุ่งร้ายต่อข้าเลยซักนิด ข้ายอมรับในตัวท่าน"\nบรรยาย: คุโรฮะยื่นพัดขนนก'));
});

test('KH2 KH3: the wind-test scene is gone; an old save that still holds it goes on', () => {
  assert.ok(!storyOf('z2-kuroha-open'));
  assert.equal(ZONE_EVENTS.asia.find(e => e.k === 'asiaDevaTest').openStory, undefined);
  const g = createGame(); g.zone = 'asia'; g.zoneEvents.asia = { asiaPrisonFire:'cleared', asiaDevaTest:'pending' }; g.zoneCases.asia = 3;
  g.storyQueue = [{ key:'z2-kuroha-open', stage:'comic' }];
  const loaded = createGame(); loaded.restore(JSON.parse(JSON.stringify(g.snapshot())));
  if (loaded.storyQueue.some(s => s.key === 'z2-kuroha-open')) loaded.completeStory();
  assert.ok(!loaded.storyQueue.some(s => s.key === 'z2-kuroha-open'));
  assert.ok(loaded.startZoneEvent('asiaDevaTest'), 'the fight is still there');
});

test('WK1-WK4 WK6 WK8-WK10: Wukong and the old ape', () => {
  const open = storyOf('z2-wukong-open'), both = open.pages[0].line;
  assert.ok(both.includes('บรรยาย: เมฆแตกเป็นสองซีก วานรผู้องอาจ') && both.includes('แต่ทั้งแท่นตัดสินสั่นตาม'));
  assert.ok(both.includes('หงอคง: "ข้าคือหงอคง เจ้าแห่งเขาฮวยก๊วย ข้าได้ยินว่าลิงเฒ่าถูกพาตัวมาที่นี่ ทั้งที่เขาไม่เคยทำผิดสักครั้ง ข้ามาพาลิงเฒ่ากลับไป"'));
  assert.ok(open.pages[1].line.includes('ข้าไม่สนใจว่าเจ้าแค่ทำตามหน้าที่ ข้าแค่จะมาพาตัวลิงเฒ่ากลับไปเท่านั้น'));
  assert.ok(open.pages[2].line.includes('ข้าไม่ฟังใครทั้งนั้น! ถ้าเจ้าอยากให้ข้าฟัง จงแสดงให้ข้าเห็นก่อนว่าฝีมือเจ้าไม่เบา'));
  assert.deepEqual([open.pages[1].title, open.pages[2].title, storyOf('z2-wukong-open-b').pages[1].title], ['', '', '']);
  // WK6: his words under the painting, then the talk starts with the staff going into the ground
  const win = steps('z2-wukong-win');
  assert.deepEqual(win[0].card.rows, ['โอเค ข้าเห็นแล้วว่าเจ้าก็พอมีฝีมืออยู่บ้าง ข้าจะฟังเจ้าก่อนก็ได้']);
  assert.ok(win[1].text.startsWith('หงอคงปักไม้เท้าลงพื้น')); assert.equal(win[2].who, 'นิรา');
  assert.ok(!storyOf('z2-wukong-win').pages[0].line.includes('พอ!'));
  // WK8: no painting at all, the talk starts at the first narration
  const home = steps('z2-wukong-return');
  assert.ok(home.every(s => !s.card)); assert.ok(home[0].text.startsWith('นิราจุ่มปากกาลงหมึกแดง'));
  const said = home.map(s => s.text).join('\n');
  assert.ok(said.includes('ขออภัยในความผิดพลาดค่ะ ท่านผู้อาวุโสกลับไปหาฝูงได้แล้ว'));
  assert.ok(said.includes('ผลท้อห่อนี้ ข้าขอมอบให้ท่าน'));
  assert.ok(said.includes('บัญชีกลับมาเหมือนเดิมแล้ว ถือว่าพวกเจ้าใช้ได้เลย ไม่ตัดสินคดีมั่วซั่ว ข้านับถือในเรื่องนั้น'));
  assert.ok(storyOf('z2-wukong-flame').pages.some(p => p.line.includes('เจ้าตัดสินด้วยความถูกต้อง ข้าจะให้เจ้าเป็นของขวัญละกัน')));
  assert.equal(steps('z2-wukong-leave'), null, 'the golden cloud stays a painted page');
});

test('OR2 OR3 OR4: Susanoo comes down, and the sword window breaks before Atk', () => {
  const s = storyOf('z2-orochi-win');
  assert.equal(s.title, 'ซูซาโนโอะ บินลงมา'); assert.equal(s.pages[0].title, 'ซูซาโนโอะ บินลงมา');
  assert.ok(s.pages[1].line.includes('ข้าตามรอยมาจนสุดทางของคนเป็น ลงมาถึงปรโลกนี้เพื่อตามล่าโอโรจิ'));
  assert.ok(!s.pages[1].line.includes('ทะเบียนปรโลก'));
  assert.equal(en('z2-orochi-win').title, 'Susanoo Flies Down');
  const sword = NOTICES['weapon-kusanagi-received'];
  assert.ok(sword.text.includes('\nAtk +{atk}%')); assert.ok(sword.en.text.includes('\nAtk +{atk}%'));
});

test('English follows the Thai on every touched scene, row for row, with a name the cast knows', () => {
  for (const key of ['z2-kuroha-wait', 'z2-kuroha-win', 'z2-wukong-open', 'z2-wukong-open-b', 'z2-wukong-win', 'z2-wukong-return', 'z2-wukong-leave']) {
    const th = storyOf(key), eng = en(key);
    assert.notEqual(eng.title, th.title, `${key}: title`);
    th.pages.forEach((page, i) => {
      const a = parseScript(page.line), b = parseScript(eng.pages[i].line);
      assert.equal(b.length, a.length, `${key} page ${i + 1}: rows`);
      a.forEach((row, n) => assert.equal(b[n].actor?.id, row.actor?.id, `${key} page ${i + 1} row ${n + 1}: speaker`));
      assert.ok(!/[ก-๙]/.test(eng.pages[i].line), `${key} page ${i + 1}: Thai left in the English`);
    });
  }
});

test('PH1 PH2: the notice about PHANTOM-404 - Nira on the left of her own line, the record is nobody\'s speech', () => {
  const lines = noticeLines('z2-ape-phantom', NOTICES['z2-ape-phantom'], ctx);
  assert.match(face(lines[0].hero), /nira/i);
  assert.equal(lines[1].who, ''); assert.equal(lines[1].speaker, 'none'); assert.match(lines[1].text, /^PHANTOM-404 \(ครั้งที่ 2\)/);
  assert.doesNotMatch(face(lines[1].hero), /nira/i);
  assert.match(face(lines[0].npc), /phantom/i);
});

test('TK2: a narration row about Nira or another of the crew shows that one; a row about Yama still shows Yama', () => {
  const left = (text, zone = 'th') => face(stageLines(parseScript(text), { zone, heroZone:zone, lang:'th' })[0].hero);
  const yama = left('บรรยาย: ยามาเดินเข้ามา');
  assert.match(left('📂 นิราเปิดรายการกรรมชั้นแรก — ขโมยข้าว'), /nira/i);
  assert.match(left('นิราพบหลักฐานในสำนวน — หมึกซ้อน', 'west'), /nira/i);
  assert.notEqual(left('บรรยาย: ซาโตริเดินมาหยุดหน้าโต๊ะ', 'asia'), left('บรรยาย: ยามาเดินเข้ามา', 'asia'));
  for (const row of ['บรรยาย: ยมบาทน้อยมองนิรา', 'บรรยาย: คุโรฮะหุบพัด', 'ทัณฑ์ของคนโลภ ทอดจนกว่าจะรู้สึกตัว', 'บุญข้อนี้ไม่นับ']) assert.equal(left(row), yama, row);
  assert.equal(subjectOf("Nira's brush hangs on the wall"), null);
  assert.equal(subjectOf('Nira opens the file')?.id, 'nira');
});

test('pictures still being drawn: the older one until the manifest lists them, never a request for a missing file', () => {
  const manifest = JSON.parse(readFileSync(new URL('../img/manifest.json', import.meta.url)));
  const listed = new Set([...manifest.critical, ...manifest.rest, ...Object.values(manifest.zones || {}).flat()]);
  for (const path of Object.values(LATE_ART)) {
    const there = existsSync(new URL(`../${path}`, import.meta.url));
    assert.equal(listed.has(path.replace(/^img\//, '')), there, `${path}: ${there ? 'saved but not listed (scripts/manifest-add.py)' : 'listed but not saved'}`);
  }
  forgetArt();
  try {
    assert.equal(lateArt(LATE_ART.kurohaYields, 'old.webp'), 'old.webp');
    assert.ok(!storyOf('z2-kuroha-win').pages[0].image.includes('cut-kuroha-yields'));
    for (const zone of ['asia', 'west', 'cyberhell']) assert.equal(towerLensImage(zone), null);
    registerArt([LATE_ART.kurohaYields.slice(4), LATE_ART.lensAsia.slice(4)]);
    assert.equal(storyOf('z2-kuroha-win').pages[0].image, LATE_ART.kurohaYields);
    assert.equal(towerLensImage('asia').url, LATE_ART.lensAsia); assert.equal(towerLensImage('west'), null);
  } finally { forgetArt(); }
});

test('BT1 the fire power is thrown from the caster\'s own spot: no run, no ram, a fireball that travels', async () => {
  const { isMeleeAction, isFlameCharge } = await import('../src/battle-dash.js');
  const { recipeFor } = await import('../src/battle-fx-map.js');
  assert.equal(isMeleeAction('crew:plerng'), false);
  assert.equal(isFlameCharge('crew:plerng'), false);
  for (const dmg of [1, 60, 400]) assert.match(recipeFor('crew:plerng', { dmg }), /^fire_[sml]$/);
  // every other move made from a distance stays on the spot too; the blows that are real blows still run in
  for (const a of ['fire', 'hypno', 'ice', 'crew:kan', 'crew:boon', 'crew:nira', 'tea']) assert.equal(isMeleeAction(a), false, a);
  for (const a of ['atk', 'strike', 'flameCharge', 'crew:taan', 'crew:dam']) assert.equal(isMeleeAction(a), true, a);
});

test('BT1 the West Guard shoots from his place; the other Guards still strike up close', async () => {
  const { isMeleeAction } = await import('../src/battle-dash.js');
  assert.equal(isMeleeAction('guard', 'west'), false);
  for (const zone of ['th', 'asia', 'cyberhell']) assert.equal(isMeleeAction('guard', zone), true, zone);
});

test('WK5 Wukong\'s clones are sized as Wukong himself, and nothing shrinks them as summoned helpers', async () => {
  const { readFileSync } = await import('node:fs');
  const { foeUnits, FOE_TIER } = await import('../src/battle-foe-size.js');
  assert.equal(foeUnits('img/boss-wukong-asia.webp'), FOE_TIER.boss);
  assert.equal(foeUnits('img/boss-wukong-clone-asia.webp'), FOE_TIER.boss);
  const css = readFileSync(new URL('../src/battle-result.css', import.meta.url), 'utf8');
  assert.match(css, /\.fig\.foe\.summoned img\[src\*="boss-wukong-clone"\]\{scale:1\}/);
});
