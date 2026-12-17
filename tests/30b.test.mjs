// 30B — ฉากต่อสู้: ทิศหันหน้า · Rage · MP จำนวนเต็ม · ปุ่มรางวัล/แพ้ · ไอคอนหัวใจ · boon เรืองแสง
import test from 'node:test';
import assert from 'node:assert/strict';
import { spriteKey, teamNeedsMirror, foeNeedsMirror, teamFaceClass, foeFaceClass, mirrorBox,
         TEAM_DRAWN_FACING_RIGHT, ragePoseSrc } from '../src/battle-facing.js';

test('30B-2: spriteKey ตัด path/นามสกุล/-v2/query', () => {
  assert.equal(spriteKey('img/West/crew-guard-west-v2.webp?x=1'), 'crew-guard-west');
  assert.equal(spriteKey('img/Asia/mob-gaki-asia.webp'), 'mob-gaki-asia');
  assert.equal(spriteKey(null), '');
});

test('30B-2: ทีมโซน 3 หันขวามาแล้ว; เทอร์โบโซน 4 ต้องพลิกตามภาพจริง J1', () => {
  for (const k of ['plerng', 'kan', 'boon', 'dam', 'guard'])
    assert.equal(teamNeedsMirror(`img/West/crew-${k}-west.webp`), false, k);
  assert.equal(teamNeedsMirror('img/CyberHell/crew-plerng-cyberhell.webp'), true);
  assert.equal(teamNeedsMirror('img/West/crew-guard-west-v2.webp'), false);
  assert.equal(teamNeedsMirror('img/crew-plerng.webp'), true);
  assert.equal(teamNeedsMirror('img/Asia/crew-guard-asia-v2.webp'), false);
  assert.equal(teamFaceClass('img/West/crew-kan-west.webp'), 'face-native');
  assert.equal(teamFaceClass('img/z3-events/char-home67.webp'), 'face-native');
  assert.equal(teamFaceClass('img/Asia/crew-kan-asia.webp'), '');
  assert.ok(TEAM_DRAWN_FACING_RIGHT.size >= 6);
});

test('30B-2: ศัตรูที่วาดหันขวา (กากิ) ถูกพลิก ตัวอื่นแสดงตามต้นฉบับ', () => {
  assert.equal(foeNeedsMirror('img/Asia/mob-gaki-asia.webp'), true);
  assert.equal(foeFaceClass('img/Asia/mob-gaki-asia.webp'), 'face-flip');
  assert.equal(foeFaceClass('img/West/mob-skeleton-west.webp'), '');
});

test('30B-2: mirrorBox สลับขอบซ้ายตามการพลิก และพลิกซ้ำคืนค่าเดิม', () => {
  const box = { l:.1, t:.2, w:.5, h:.7 };
  const m = mirrorBox(box);
  assert.ok(Math.abs(m.l - .4) < 1e-9);
  assert.deepEqual({ t:m.t, w:m.w, h:m.h }, { t:.2, w:.5, h:.7 });
  assert.ok(Math.abs(mirrorBox(m).l - .1) < 1e-9);
  assert.equal(mirrorBox(null), null);
});

import { readFileSync, existsSync } from 'node:fs';
import { createGame } from '../src/game.js';

test('30B-4: ท่า Rage ของทุกชุดชี้ไฟล์ที่มีจริง (โซน 3-4 ใช้ atk-R ที่หันขวา)', () => {
  for (const style of ['th', 'asia', 'west', 'cyberhell']) {
    const src = ragePoseSrc(style);
    assert.ok(src && existsSync(new URL(`../${src}`, import.meta.url)), `${style} -> ${src}`);
  }
  assert.match(ragePoseSrc('west'), /atk-R/);
  assert.equal(ragePoseSrc('unknown'), null);
});

test('30B-4: Rage ยังเพิ่มดาเมจ 3 ครั้งเหมือนเดิม และตัวมันเองไม่ทำดาเมจ', () => {
  const g = createGame();
  g.abilities.rage = true; g.mp = g.mpMax;
  g.battle = { kind:'mob', youHp:100, youMax:100, over:null, log:[], turn:1, dmg:null, talk:'',
    foes:[{ id:'f', who:'x', hp:9999, maxHp:9999, atk:[0, 0], stun:0, confuse:0 }], selectedFoeId:'f' };
  assert.equal(g.battleAct('rage'), true);
  assert.equal(g.battle.rageTurns, 3);
  assert.equal(g.battle.dmg.foe, 0, 'Rage ไม่ใช่การโจมตี');
  g.battleAct('fire');
  assert.equal(g.battle.rageTurns, 2);
  assert.ok(g.battle.dmg.foe >= 60, 'ลูกไฟ ×1.5');
});

test('30B-4: ui.js — Rage แสดงฝั่งเรา ไม่ขึ้นที่ศัตรู และไม่ทำให้ศัตรูสะดุ้ง', () => {
  const ui = readFileSync(new URL('../src/ui.js', import.meta.url), 'utf8');
  assert.match(ui, /effect === 'health' \|\| effect === 'tea' \|\| effect === 'rage'\) \? 'you' : 'foe'/);
  assert.match(ui, /fxNow\?\.key === 'rage' \? null/);
});

import { regenMp } from '../src/mp-regen.js';

test('30B-5: regenMp เติมเป็นจำนวนเต็ม ไม่เกิน mpMax และเก็บเศษข้ามเฟรม', () => {
  const g = { mp: 6.4219999999995, mpMax: 72 };
  const acc = { frac: 0 };
  for (let i = 0; i < 60; i++) { regenMp(g, acc, 16.7); assert.ok(Number.isInteger(g.mp), `frame ${i}: ${g.mp}`); }
  assert.ok(g.mp >= 11 && g.mp <= 12, `หนึ่งวินาทีเติม ~5: ${g.mp}`);
  const full = { mp: 71, mpMax: 72 };
  regenMp(full, { frac: 0 }, 10000);
  assert.equal(full.mp, 72);
});

test('30B-5: เซฟเก่าที่ MP เป็นทศนิยมโหลดแล้วเป็นจำนวนเต็ม + ui ปัดตัวเลขทุกจุด', () => {
  const g = createGame();
  g.mp = 6.4219999999995; g.mpMax = 72;
  const g2 = createGame();
  assert.equal(g2.restore(g.snapshot()), true);
  assert.equal(g2.mp, 6);
  const ui = readFileSync(new URL('../src/ui.js', import.meta.url), 'utf8');
  assert.match(ui, /<small>\$\{Math\.round\(mp\)\}\/\$\{g\.mpMax\}<\/small>/);
  assert.doesNotMatch(ui, /MP \$\{g\.mp\}\//);
});

import { setLang, t } from '../src/i18n.js';

test('30B-6/7: ปุ่ม "รับรางวัล" / "ฟังคำตัดสิน" มี TH+EN และไม่มีข้อความเก่าเหลือ', () => {
  globalThis.document ||= { documentElement:{} };
  for (const [lang, reward, verdict] of [['th', 'รับรางวัล', 'ฟังคำตัดสิน'], ['en', 'Collect reward', 'Hear the verdict']]) {
    setLang(lang);
    assert.equal(t('battle.reward'), reward);
    assert.equal(t('battle.verdict'), verdict);
  }
  setLang('th');
  const ui = readFileSync(new URL('../src/ui.js', import.meta.url), 'utf8');
  assert.doesNotMatch(ui, /ฟังคำตัดสินของพ่อ|รับรางวัลและกลับแผนที่/);
  assert.match(ui, /\['mob', 'zoneEvent'\]\.includes\(b\.kind\) && b\.over === 'win'/, 'ปุ่มรางวัลศึกอีเวนต์อยู่กลางจอ');
});

test('30B-7: โปรไฟล์หัวหน้าโซน 3 ต่อโค้ดไว้ มีไฟล์เมื่อไหร่ใช้เมื่อนั้น ไม่มีก็ใช้ภาพเดิม', () => {
  const ui = readFileSync(new URL('../src/ui.js', import.meta.url), 'utf8');
  assert.match(ui, /BOSS_PROFILE_ART = \{ west:'img\/West\/hero-boss-west-profile\.webp' \}/);
  assert.match(ui, /bossProfileOverride\(f\.sp, g\.zone\) \|\| /, 'override ก่อน แล้วถอยไปภาพเดิม');
});

import { ITEMS } from '../src/data.js';

test('30B-8: หัวใจสำรองไม่ใช้ภาพกล่องยาแล้ว (ชี้ item-heart + glyph ❤️) และยังชุบชีวิตเหมือนเดิม', () => {
  assert.equal(ITEMS.spareHeart.img, 'item-heart');
  assert.notEqual(ITEMS.spareHeart.img, ITEMS.health.img);
  assert.equal(ITEMS.spareHeart.glyph, '❤️');
  assert.equal(ITEMS.spareHeart.revive, true);
});

test('30B-9: บุญและนิราเติมบารมีมีแสง 0.6–1 วิ และเคารพ reduced-motion', () => {
  const ui = readFileSync(new URL('../src/ui.js', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const ms = Number(ui.match(/const HEAL_GLOW_MS = (\d+)/)[1]);
  assert.ok(ms >= 600 && ms <= 1000, `HEAL_GLOW_MS=${ms}`);
  // L2: the effect now covers every heal (items, boon, drain ...) through vitalGains(), not just crew:boon -> Yama
  assert.match(ui, /showHeals\(vitalsBefore, \(k\.startsWith\('crew:'\) \|\| k === 'guard'\) \? ACTION_CUT_MS \+ 80 : 120(, k === 'crew:boon')?\)/);   // FX1: the third argument tells the heal it is Boon's lotus
  assert.match(css, /\.arena \.fig\.you\.healing::after/);
  assert.match(css, /@media\(prefers-reduced-motion:reduce\)\{\s*\.arena \.fig\.you\.healing::after\{animation:none/);
});

test('30B-9: บุญเติมบารมีจริงตามเดิม (ตัวเลขสมดุลไม่ถูกแตะ)', () => {
  const g = createGame();
  g.battle = { kind:'mob', youHp:40, youMax:100, over:null, log:[], turn:1, dmg:null, talk:'',
    foes:[{ id:'f', who:'x', hp:9999, maxHp:9999, atk:[0, 0], stun:0, confuse:0 }], selectedFoeId:'f' };
  g.coin = 9999; assert.equal(g.hire('boon'), true);
  g.party = { members:['boon'], guard:false };
  assert.equal(g.battleAct('crew:boon'), true);
  assert.ok(g.battle.youHp > 40);
});

import { planCutsceneCover } from '../src/battle-scale.js';

test('30B-10: คัตซีนยมทูต เต็มกรอบเมื่อจอกว้าง · แถบดำหายไป · จอแนวตั้งถอยไป contain ไม่ตัดหน้าตัวละคร', () => {
  const nat = { nw:1672, nh:941 };          // 16:9 ภาพทึบ
  const full = { l:0, t:0, w:1, h:1 };
  for (const [cw, ch] of [[1254, 774], [1414, 874]]) {
    const p = planCutsceneCover({ cw, ch }, nat, full);
    assert.ok(p, `${cw}x${ch}`);
    assert.ok(p.width >= cw - 0.5 && p.height >= ch - 0.5, 'ภาพคลุมกรอบทั้งหมด = ไม่มีแถบดำ');
    assert.ok(p.crop <= 0.15);
    assert.ok(Math.abs(p.left + p.width / 2 - cw / 2) < 0.5, 'ตัดสองข้างเท่ากัน');
  }
  assert.equal(planCutsceneCover({ cw:390, ch:844 }, nat, full), null, 'มือถือแนวตั้ง: ตัดเกินเกณฑ์ → contain');
  assert.equal(planCutsceneCover({ cw:1254, ch:774 }, { nw:512, nh:512 }, { l:0, t:.5, w:1, h:.5 }), null, 'ภาพโปร่งใสบางส่วน (ครึ่งล่าง) ไม่ใช้ cover');
});
