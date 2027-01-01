import test from 'node:test';
import assert from 'node:assert/strict';
import {setLang} from '../src/i18n.js';
import {tx} from '../src/story-en.js';
import {battleLine, englishEvent} from '../src/gameplay-messages.js';
import {PRON, voice, EVENTS, guardName} from '../src/data.js';
import * as west from '../src/z3g-raw-kin.js';

function english(text) {
  assert.ok(text);
  assert.doesNotMatch(text, /[ก-๛]|undefined|\{[ip]\}/);
}

test('petitions and returned souls work in every voice', async () => {
  await setLang('en');
  for (const sex of Object.keys(PRON)) {
    english(tx(voice('"{i}ขอพูดอะไรสักอย่างได้ไหม{p}ท่าน"',sex)));
    const line = tx(voice('"ท่านให้{i}ไป 3 วาระ แต่{i}ยังไม่สำนึก{p} เลยถูกส่งกลับมา ก่อนจะไปเกิดใหม่"',sex));
    english(line);
    assert.match(line,/3/);
  }
});

test('random events, repairs, seals and cooldowns translate when assembled', async () => {
  await setLang('en');
  for (const ev of EVENTS) {
    english(tx(ev.title));
    english(tx(ev.text));
    english(englishEvent(`【${ev.title}】${ev.text}`));
  }
  for (const worker of ['ทัณฑ์','คนงาน']) english(tx(`เรียก${worker}มาซ่อม`));
  for (const seal of ['ถูกเชือกรัด','ถูกผ้าปิดปาก'])
    english(battleLine(`ทัณฑ์${seal} — ใช้ท่าพิเศษไม่ได้หนึ่งตา`));
  for (const suffix of ['', 'และ'+guardName('asia')])
    english(battleLine(`⏱️ นาฬิกาย้อนคูลดาวน์ — ยมทูต${suffix}พร้อมช่วยอีกครั้ง`));
});

test('six Western kin cases resolve their paired lines and names', async () => {
  await setLang('en');
  const cases = Object.keys(west).filter(key => key.startsWith('RAW_KINCASE_'));
  assert.equal(cases.length,6);
  function check(node) {
    if (!node || typeof node !== 'object') return;
    if (node.t && typeof node.en === 'string') english(tx(node.t));
    for (const [k,v] of Object.entries(node)) {
      if (k.startsWith('en_') && typeof v === 'string' && typeof node[k.slice(3)] === 'string')
        english(tx(node[k.slice(3)]));
      check(v);
    }
  }
  for (const k of cases) {
    assert.equal(tx(west[k].name), west[k].en_name);
    check(west[k]);
  }
});

test('Thai display keeps the original event and combat lines', async () => {
  await setLang('th');
  for (const ev of EVENTS) assert.equal(tx(ev.text),ev.text);
  const sealed = 'ทัณฑ์ถูกเชือกรัด — ใช้ท่าพิเศษไม่ได้หนึ่งตา';
  assert.equal(battleLine(sealed),sealed);
});

test('every zone keeps its event title and wave count in English, including paired bosses', async () => {
  const {ZONE_EVENTS} = await import('../src/data.js');
  const waves = Object.values(ZONE_EVENTS).flat().filter(ev => ev.waves);
  assert.ok(waves.some(ev => ev.k === 'signalTh'));
  assert.ok(waves.some(ev => ev.k === 'signalAsia'));
  for (const lang of ['en','th']) {
    await setLang(lang);
    for (const ev of waves) {
      const count = ev.waves.length - (ev.bossApart ? 1 : 0);
      const title = ev.title.en || tx(ev.title.th);
      for (let i = 1; i <= count; i++) {
        const line = ev.title.th + ' — ระลอก ' + i + '/' + count;
        const expected = lang === 'th' ? line : title + ' · Wave ' + i + '/' + count;
        if (lang === 'en') english(expected);
        assert.equal(battleLine(line), expected);
        assert.equal(tx(line), expected);
      }
    }
  }
});

test('signal battle results keep the event name separate from loot and retry instructions', async () => {
  const {ZONE_EVENTS, MOB, ITEMS} = await import('../src/data.js');
  const {t} = await import('../src/i18n.js');
  const battles = Object.values(ZONE_EVENTS).flat().filter(ev => ev.signal && ev.team === 'frontier');
  assert.equal(battles.length, 4);
  await setLang('en');
  for (const ev of battles) {
    const name = ev.title.en || tx(ev.title.th);
    english(name);
    const win = ev.title.th + 'สำเร็จ';
    assert.equal(battleLine(win), name + ' complete');
    const retry = battleLine(ev.title.th + 'ยังรออยู่ที่ชายแดน — ไปพักศาลาน้ำชาแล้วกลับมาท้าสู้ใหม่');
    english(retry);
    assert.ok(retry.startsWith(name + ' awaits'));
    for (const key of MOB.winLoot) {
      const item = ITEMS[key];
      for (const prefix of [t('loot.got'),'ได้']) {
        const result = battleLine(win + ' · ' + prefix + ' ' + (item.glyph || '🎁') + item.name);
        english(result);
        assert.ok(result.startsWith(name + ' complete · Received '));
      }
    }
  }
  await setLang('th');
  for (const ev of battles) {
    const line = ev.title.th + 'สำเร็จ';
    assert.equal(battleLine(line), line);
  }
});
