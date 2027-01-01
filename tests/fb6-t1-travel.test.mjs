// FB6-T1 (owner 23 Dec): EV3a border pictures, EV0 / EV1 talk scenes, EV2 join notices.  (EV31-33, the crossing itself: map-travel-handoff.test.mjs; real browser: scripts/verify-fb6-t1-travel.py)
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

const requested = [];
globalThis.document = { documentElement:{} };
globalThis.Image = class { set src(value) { this.url = value; requested.push(this); } get src() { return this.url; } decode() { return new Promise(resolve=>{ this.onload=resolve; }); } };
const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const ui = read('src/ui.js');
const between = (start, end) => ui.slice(ui.indexOf(start), ui.indexOf(end, ui.indexOf(start)));

test('EV3a: the zone gate asks for the loading page until its ground and every occluder are decoded', async () => {
  const { frontierSceneLoad } = await import('../src/frontier.js');
  for (const zone of ['th', 'asia', 'west', 'cyberhell']) {
    requested.length = 0;
    const load = frontierSceneLoad(zone, `img/bg-${zone}.webp`);
    assert.equal(typeof load, 'function', `${zone}: nothing is decoded yet`);
    const steps = []; let settled = false;
    const done = load((n, total) => steps.push([n, total])).then(() => { settled = true; });
    await new Promise(r => setTimeout(r, 20));
    assert.equal(settled, false, `${zone}: not shown while a picture is still downloading`);
    assert.ok(requested.length >= 1);
    for (let i = 0; i < 5 && !settled; i++) { for (const img of requested) img.onload?.(); await new Promise(r => setTimeout(r, 10)); }
    await done;
    assert.equal(steps.at(-1)[0], steps.at(-1)[1], `${zone}: the bar ends full`);
    assert.equal(frontierSceneLoad(zone, `img/bg-${zone}.webp`), null, `${zone}: cached, no loading page the second time`);
  }
});

test('EV3a: both border screens hold the loading page and stay paused under it', () => {
  assert.match(between('function openDungeon(', '\nfunction '), /holdScene\(sceneLoad\)/);
  assert.match(between('function openDungeon(', '\nfunction '), /\|\|!!g\.sceneLoading/);
  assert.match(between('function openFrontierWalk(', '\nfunction '), /holdScene\(sceneLoad\)/);
});

test('EV1: the ferryman menu is the talk scene with the same three choices; the sail list stays in it', () => {
  const source = between('function showHarbourMenu(', '\nfunction openBoatPoem(');
  const seen = [];
  const ctx = vm.createContext({
    g:{ harbourPoint:() => ({ open:true }), atHarbour:() => true, harbourBellAvailable:() => true, zone:'th' },
    t:key => key, tx:value=>value, ZONES:[{ k:'asia', name:'Asia' }], harbourDestinations:() => ['asia'], seizedActive:() => false,
    ferrymanScene:() => view => seen.push(view), dlg:{ close() {} }, sailTo() {}, openBoatPoem() {},
  });
  vm.runInContext(source, ctx);
  ctx.showHarbourMenu();
  assert.equal(seen[0].text, 'harbour.greeting');
  assert.deepEqual([...seen[0].choices].map(c => c.label), ['harbour.talk', 'harbour.sail', 'room.close']);
  seen[0].choices[1].act();
  assert.deepEqual([...seen[1].choices].map(c => c.label), ['Asia', 'harbour.back']);
  for (const fn of ['function openBoatPoem(', 'function openBorderBoatman(']) assert.match(between(fn, '\nfunction '), /ferrymanScene\(/);
});

test('EV0: the hand-over line is the same in the data and in both languages, and a choice box is not tapped through', async () => {
  const { KAN_HANDOFF } = await import('../src/map-travel.js');
  const { t, setLang } = await import('../src/i18n.js');
  setLang('th'); assert.equal(t('travel.handoff'), KAN_HANDOFF); assert.equal(t('travel.setOut'), 'ออกเดินทาง'); assert.equal(t('travel.notYet'), 'ไว้ก่อน');
  setLang('en'); assert.ok(!/[฀-๿]/.test(t('travel.handoff') + t('travel.setOut') + t('travel.notYet'))); setLang('th');
  assert.match(read('src/talk-box.css'), /\.tk-foot:has\(\[data-talk-choice\]\) :is\(\.tk-arrow,\.tk-next\)\{display:none\}/);
});

test('EV2: no join-the-team notice numbers the border', async () => {
  const [{ NOTICES }, { YOMATHAT }, { HARBOR }, { SEV }] = await Promise.all([import('../src/z1-events.js'), import('../src/z1-yomathat.js'), import('../src/z2b-harbor.js'), import('../src/z3f-severin.js')]);
  assert.equal(NOTICES[YOMATHAT.joinNotice].text, 'ยมทัตเข้าร่วมทีมเดินทางไปดินแดนใหม่ ทีมของท่านคือ ยามา นิรา และยมทัต มุ่งหน้าสู่ชายแดน');
  for (const key of [YOMATHAT.joinNotice, HARBOR.joinNotice, SEV.home67JoinNotice])
    for (const text of [NOTICES[key].text, NOTICES[key].en.text]) assert.doesNotMatch(text, /[1-4]\s?[-–]\s?[1-4]/, key);
});

test('a story page started from the border trail closes the emptied trail window first (3 -> 4: cave, colosseum, silent gate)', () => {
  assert.match(between('function playStoryScene(', '\n}'), /if \(dlg\.open && dlg\.querySelector\('#dungeon-root, \.frw-fullscreen'\)\) dlg\.close\(\);[^\n]*\s*g\.queueStory\(key\)/);
});
