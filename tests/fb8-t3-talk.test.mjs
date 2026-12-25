// FB8-T3 item 8: the owner's corrections to T2's talk scenes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const ui = read('src/ui.js'), css = read('src/talk-box.css');

test('T2a: every talk scene dresses Yama in what he has on (map, interrogation, fight)', () => {
  assert.match(ui, /const talkContext = extra => \(\{ zone:g\.zone, heroZone:battleHeroStyle\(\),/);
  assert.match(ui, /const battleHeroStyle = \(\) => g\.battle\?\.heroOutfit \|\| g\.outfit \|\| g\.zone;/);
  assert.doesNotMatch(ui, /heroZone:g\.zone/);
});

test('T2b: the HUD is put away for the length of a scene window, and only hidden (it comes back untouched)', () => {
  const rule = css.match(/body:has\(dialog\[open\]\.story-talk,\.story-talk #talk-stage\) :is\(([^)]*)\)\{visibility:hidden!important\}/);
  assert.ok(rule, 'the rule');
  for (const part of ['#res', '.hud-top-right', '#coach', '#town-map-panel', '#team-hud', '.hud-bottom-left', '.map-controls', '#town-action'])
    assert.ok(rule[1].split(',').includes(part), part);
});

const { storySteps, testimonyScene } = await import('../src/talk-script.js');
const { STORY } = await import('../src/story.js');
const { ALL_CASES } = await import('../src/cases.js');
const { setLang } = await import('../src/i18n.js');

test('T2c: the beggar deva is the painting first, then a talk with his own drawing', () => {
  globalThis.document ||= { documentElement:{} };
  for (const [lang, name] of [['th', 'ขอทาน'], ['en', 'Beggar']]) {
    setLang(lang);
    const steps = storySteps(STORY['deva-th-warning'], { zone:'th', heroZone:'th', lang });
    assert.ok(steps[0].card, 'painting first');
    const say = steps.filter(s => !s.card);
    assert.equal(say.length, 1); assert.equal(say[0].who, name); assert.equal(say[0].speaker, 'npc'); assert.equal(say[0].npc.url, 'img/soul-deva-v2.webp');
  }
  setLang('th');
});

test('T2c: every known case has opening words the talk scene can play', () => {
  for (const c of ALL_CASES) {
    const scene = testimonyScene([{ text:c.line }], { case:c.k, who:c.who }, { zone:'th', heroZone:'th', lang:'th' });
    assert.ok(scene?.length === 1 && scene[0].speaker === 'npc' && scene[0].who === c.who, c.k);
  }
  assert.match(ui, /if \(s\.case && !s\.openingHeard && s\.said\?\.length && s\.said\.every\(r => r\.kind === 'deny' \|\| r\.kind === 'kin'\)\) \{ s\.openingHeard = true; testimonyNext\(0\); \}/);
});

test('T2c: the punishment shows the picture first, then the talk - nothing of its words is dropped', () => {
  const body = ui.slice(ui.indexOf('function openDadPunish'), ui.indexOf('function guideCards'));
  assert.match(body, /dadPunishTalk\(p\); \}, 2400\)/);
  assert.match(body, /talkWindow\(\[`\$\{head\}: \$\{t\('punish\.quote'\)\}`, en \? t\('punish\.explanation'\) : p\.text\]/);
  assert.match(body, /punish\.recover/);
});

test('T2d: no editor mark is left inside the script data', () => {
  assert.doesNotMatch(read('src/z3d-raw-old.js'), /\[เดิม/);
});

// FB9-T4 (7b): the record line itself now carries the zone holder's name too (an old save's line is rewritten when shown)
test("T2e (found on screen): Kan's clue is told by the zone's own officer, and the record text names the same officer", () => {
  const row = { text:'🔮 กานต์เปิดข้อเท็จจริงหนึ่งประเด็น — ส่งยาให้เด็ก' };
  for (const [zone, name] of [['th', 'กานต์'], ['asia', 'ซาโตริ'], ['west', 'ซิบิล'], ['cyberhell', 'ไซเฟอร์']]) {
    const [line] = testimonyScene([row], { who:'ดวงหนึ่ง' }, { zone, heroZone:zone, lang:'th' });
    assert.equal(line.who, name); assert.equal(line.text, row.text.replace('กานต์', name));
    assert.match(line.npc.url, new RegExp(`kan-${zone}-`));
  }
});
