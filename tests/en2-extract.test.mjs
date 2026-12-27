import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { extract, parse, sample } from '../tools/en2/extract.mjs';
import { setLang } from '../src/i18n.js';
import { tx, txName } from '../src/story-en.js';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const groups = Object.fromEntries(['common', 'z1', 'z2', 'z3', 'z4'].map(zone =>
  [zone, JSON.parse(read('tools/en2/strings-' + zone + '.json'))]));
const rows = Object.values(groups).flat();

test('EN2 generated inventory matches the current sources and has unique ids', () => {
  assert.equal(new Set(rows.map(r => r.id)).size, rows.length);
  const actual = extract().rows;
  for (const [zone, list] of Object.entries(groups)) {
    assert.equal(actual[zone].length, list.length, zone);
    list.forEach((r, i) => assert.deepEqual(actual[zone][i], r, r.id));
  }
});

test('EN2 every th is present at its stated file and line', () => {
  // Independent walk without the visibility, pairing or grouping logic.
  for (const file of new Set(rows.map(r => r.file))) {
    const src = read(file);
    const found = new Set();
    function walk(n) {
      if (!n?.type) return;
      const add = text => found.add(n.loc.start.line + '/' + text);
      if (n.type === 'Literal') add(n.value);
      if (n.type === 'TemplateLiteral') add(src.slice(n.start + 1, n.end - 1));
      if (n.callee?.name === 'voicedSkill') add(n.arguments[0].elements.map(x => x.value).join(''));
      for (const child of Object.values(n)) Array.isArray(child) ? child.forEach(walk) : walk(child);
    }
    walk(parse(src));
    for (const r of rows.filter(r => r.file === file)) {
      assert.match(r.th, /[ก-๛]/);
      assert.ok(found.has(r.line + '/' + r.th), file + ':' + r.line);
      assert.equal(r.template, r.variables.length > 0);
      assert.ok(['missing', 'has_en', 'en_not_shown'].includes(r.status));
      assert.equal(typeof r.en === 'string', r.status !== 'missing');
    }
  }
});

test('EN2 neither story-en lookup can be counted as missing', () => {
  globalThis.document ??= { documentElement: {} };
  setLang('en');
  try {
    const covered = rows.filter(r => tx(r.th) !== r.th || txName(r.th) !== r.th);
    assert.ok(covered.length > 0);
    for (const r of covered) assert.notEqual(r.status, 'missing', r.id);
  } finally {
    setLang('th');
  }
});

test('EN2 source sample covers 30 entries from 10 files', () => {
  const picks = sample(rows);
  assert.equal(new Set(picks.map(x => x.file)).size, 10);
  assert.equal(new Set(picks.map(x => x.id)).size, 30);
  const report = read('tools/en2/SUMMARY.md');
  for (const p of picks) {
    assert.ok(p.id, p.file + ':' + p.line);
    assert.ok(report.includes(p.id));
  }
});

test('EN2 handles mapped cases, adjacent dialogue, nested templates and untranslated pairs', () => {
  assert.ok(groups.z1.some(r => r.file === 'src/quest-cases.js' && r.th === 'แพทย์ประจำบ้านผู้เซ็นใบสั่งยา'));
  const first = groups.common.find(r => r.th === 'วันนี้เงียบดี… เงียบจนข้าอยากหาอะไรทุบเล่น');
  assert.equal(first.speaker, 'taan');
  assert.equal(first.context.before, null);
  assert.equal(first.context.after, 'ว่างก็ดี ข้าจะได้ขัดกระบองเสียที');
  const tab = groups.common.find(r => r.th.startsWith('คิววิญญาณ${g.queue.length'));
  assert.ok(tab.variables.some(v => v.includes('${g.queue.length}')));
  assert.ok(groups.common.some(r => r.file === 'src/data.js' && r.th.includes('เลี้ยงหมาจร เพื่อ') && r.status === 'has_en' && r.en.includes('stray dogs')));
  assert.ok(groups.common.some(r => r.file === 'src/data.js' && r.status === 'en_not_shown' && r.en));
  assert.ok(groups.z1.some(r => r.th === 'ดาบเพลิงของพี่ใหญ่' && r.status === 'has_en'));
  assert.ok(!rows.some(r => r.file === 'src/talk.js' && r.th === 'รอค่าจ้าง'));
  assert.ok(!rows.some(r => r.file === 'src/ui.js' && r.th === 'ตรงนั้นเดินไปไม่ถึง'));
});
