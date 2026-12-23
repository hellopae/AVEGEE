import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { storyOf } from '../src/story.js';
import { storySteps, scriptLines, noticeLines, testimonyScene, parseScript, hasSpeech, isPainting } from '../src/talk-script.js';
import { NOTICES } from '../src/z1-events.js';
import { QUESTS, questDialogue } from '../src/side-quests.js';
import { QUEST_FIGHTS, fightScene } from '../src/quest-fights.js';
import { ALL_CASES } from '../src/cases.js';
import { createGame } from '../src/game.js';

// FB8-T2: every conversation in the game goes through the one converter. These tests walk all of it.
const NO_ART = new Set(['เจ้าแม่กวนอิม', 'Guanyin', 'ทัณฑบดี', 'Thanthabodi', 'ขอทาน', 'Beggar']);   // no drawing exists: name plate only (listed in the report)
const SOUL_ART = 'img/z4-events/char-worker-lupin.webp';
const ctx = { zone:'th', heroZone:'th', lang:'th' };
const bare = text => String(text).replace(/["“”]/g, '').replace(/\s+/g, ' ').trim();
const LABEL = /^(?:\([^)]*\)\s*)*[^:"“”(\n]{1,48}?(?:\s*\([^)]*\))*\s*:\s*/;

/** Every row of the script, in order, is inside the output (only the "name:" label and quote marks may go). */
function assertKept(rows, shown, where) {
  const all = bare(shown.join(' '));
  let cursor = 0;
  for (const row of rows.map(r => r.replace(/\s*\/\*\s*\[เดิม[^\]]*\]\s*\*\//g, '').trim()).filter(Boolean)) {   // the editor's mark is a comment, not script
    const whole = bare(row), body = bare(row.replace(LABEL, ''));
    let at = all.indexOf(whole, cursor), size = whole.length;
    if (at < 0) { at = all.indexOf(body, cursor); size = body.length; }
    assert.ok(at >= 0, `${where}: text lost or moved: ${row}`);
    cursor = at + size;
  }
}
function assertSpeakers(lines, where) {
  for (const line of lines) {
    for (const fig of [line.hero, line.npc]) if (fig) assert.ok(existsSync(new URL(`../${decodeURI(fig.url.split('?')[0])}`, import.meta.url)), `${where}: missing picture ${fig.url}`);
    if (line.speaker === 'none') { assert.equal(line.who, '', `${where}: narration has no name plate`); continue; }
    assert.ok(!/[()]/.test(line.who.replace(/^(จดหมาย|Letter) \([^)]*\)$/, "")), `${where}: stage direction in the name plate: ${line.who}`);   // "a letter from X" is a name
    if (!NO_ART.has(line.who)) assert.ok(line.speaker === 'hero' ? line.hero : line.npc, `${where}: no picture for ${line.who || '(unnamed)'}`);
  }
}
const sources = readdirSync(new URL('../src/', import.meta.url)).filter(f => f.endsWith('.js')).map(f => readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8')).join('\n');
const ids = new Set([...sources.matchAll(/['"`]([a-z][a-z0-9]*(?:-[a-z0-9]+)*)['"`]/g)].map(m => m[1]));
const stories = [...ids].flatMap(id => { let s; try { s = storyOf(id); } catch { return []; } return s?.pages ? [[id, s]] : []; });

test('FB8-T2: every story with speech is a talk scene - nothing lost, every speaker pictured, every painting shown once', () => {
  assert.ok(stories.length >= 160, `only ${stories.length} stories found`);
  let talk = 0;
  for (const [id, story] of stories) {
    const steps = storySteps(story, ctx);
    const rows = story.pages.flatMap(p => String(p.line || '').split('\n'));
    const spoken = story.pages.some(p => hasSpeech(parseScript(p.line)) || p.voice);
    assert.equal(!!steps, spoken, `${id}: speech ${spoken ? 'left in the old comic' : 'invented'}`);
    if (!steps) continue;
    talk++;
    assertKept(rows, steps.flatMap(s => s.card ? s.card.rows : [s.text]), id);
    assertSpeakers(steps.filter(s => !s.card), id);
    for (const step of steps) assert.ok(!(step.text || '').includes('/*'), `${id}: an editor's comment on screen`);
    const paintings = [...new Set(story.pages.filter(p => p.video || isPainting(p.image)).map(p => p.video || p.image))];
    const shown = steps.filter(s => s.card).map(s => story.pages[s.card.index].video || story.pages[s.card.index].image);
    assert.deepEqual(shown, paintings, `${id}: paintings`);
  }
  assert.ok(talk > 100);
});

test('FB8-T2: every notice in which somebody speaks or arrives keeps its words and has its pictures, both languages', () => {
  let seen = 0;
  for (const [id, notice] of Object.entries(NOTICES)) for (const lang of ['th', 'en']) {
    const n = lang === 'en' && notice.en ? { ...notice, ...notice.en } : notice;
    const rows = [n.text, n.detail].filter(Boolean).join('\n');
    const lines = noticeLines(id, n, { ...ctx, lang });
    if (!n.openWeapons && !n.openKeepsakes && !n.openLamp && hasSpeech(parseScript(rows))) assert.ok(lines, `${id}/${lang}: speech left in a small window`);
    if (!lines) continue;
    seen++;
    assertKept(rows.split('\n'), lines.map(l => l.text), `${id}/${lang}`);
    assertSpeakers(lines, `${id}/${lang}`);
  }
  assert.ok(seen > 20, `only ${seen} notice scenes`);
});

test('FB8-T2: quest talk and quest fight scenes keep their words and have their pictures', () => {
  const plain = text => String(text || '').replace(/\*\*|`/g, '').replace(/\*\([^)]*\)\*/g, '').replace(/ · ผล:.*/g, '');   // = plainQuest in ui.js
  const check = (rows, where) => {
    const clean = rows.map(plain);
    if (!hasSpeech(parseScript(clean.join('\n')))) return;
    const lines = scriptLines(clean.join('\n'), { ...ctx, soul:SOUL_ART });   // ui.js passes the quest's own spirit
    assertKept(clean.flatMap(r => r.split('\n')), lines.map(l => l.text), where);
    assertSpeakers(lines, where);
  };
  for (const q of QUESTS) for (let step = 0; step <= 5; step++) for (const choice of [0, 1]) {
    const g = createGame(); g.zone = q.zone || 'th';
    g.sideQuests = { [q.id]:{ step, choice:step ? choice : null, done:false } };
    check(questDialogue(g, q) || [], `${q.id} step ${step} choice ${choice}`);
  }
  for (const id of Object.keys(QUEST_FIGHTS)) for (const kind of ['pre', 'win', 'lose']) for (const choice of [0, 1]) check(fightScene(id, { choice }, kind), `${id} ${kind} ${choice}`);
});

test('FB8-T2 EV4: every press on a known spirit (and every relative who speaks) is told with nothing lost', () => {
  let scenes = 0;
  for (const c of ALL_CASES) {
    const g = createGame();
    const soul = { case:c.k, kin:c.k, who:c.who, name:c.name, sex:c.sex || 'm', said:[], presses:99, resist:!!c.resist,
      deeds:[...(c.seen || []).map(d => ({ ...d, known:true, visible:false })), ...(c.hidden || []).map(d => ({ ...d, known:false }))],
      merits:(c.merits || []).map(m => ({ ...m })), lines:(c.claims || []).map((l, i) => ({ ...l, i, used:false })),
      ...(c.assist ? { assist:{ ...c.assist } } : {}) };
    const steps = soul.lines.map((l, i) => () => g.press(soul, i));
    if (soul.assist) steps.push(() => { const rows = soul.assist.lines.map((text, i) => ({ kind:i ? 'kin' : 'truth', text })); soul.said.push(...rows); });
    steps.forEach((step, i) => {
      const from = soul.said.length, lead = soul.lines[i]?.t || '';
      step();
      const added = soul.said.slice(from), before = JSON.stringify(added);
      const lines = testimonyScene(added, soul, { lead, ...ctx, soul:SOUL_ART });
      assert.ok(lines, `${c.k}: a known spirit's press plays as a scene`);
      scenes++;
      assertKept([lead, ...added.map(e => e.text)], lines.map(l => l.text), `${c.k} press ${i}`);
      assertSpeakers(lines, `${c.k} press ${i}`);
      assert.equal(JSON.stringify(added), before, 'the record is not rewritten');
    });
  }
  assert.ok(scenes > 250, `only ${scenes} testimony scenes`);
});

test('FB8-T2 EV4: the owner\'s case - the relative and the confession are spoken, a generic spirit alone stays on the page', () => {
  const soul = { case:'deserter', name:'ทหารผู้หนีทัพ' };
  const lines = testimonyScene([
    { kind:'kin', text:'กวนอู: "เสบียงเช้าวันนั้นหายไปจริง"' },
    { kind:'truth', text:'"...เสบียงที่ข้าถือติดตัวไป ข้ากินกับลูกสาวหมดแล้ว"' },
    { kind:'truth', text:'นิราเปิดข้อเท็จจริงในสำนวน — ได้ข่าวว่าลูกสาวป่วย' },
  ], soul, { ...ctx, zone:'asia', soul:SOUL_ART });
  assert.deepEqual(lines.map(l => [l.who, l.speaker]), [['กวนอู', 'npc'], ['ทหารผู้หนีทัพ', 'hero'], ['', 'none']]);
  assert.equal(testimonyScene([{ kind:'hint', text:'↳ เขาพูดเหมือนเดิม' }], { name:'ชายชรา' }, { ...ctx, soul:SOUL_ART }), null);
  assert.equal(testimonyScene([{ kind:'truth', text:'"ข้ายอมรับ" — เรื่องหนึ่ง' }], { name:'ชายชรา' }, { ...ctx, soul:SOUL_ART }), null);
});
