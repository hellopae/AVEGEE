import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { imageMeta } from './helpers/image-meta.mjs';
import { assertModuleRelease } from './helpers/release-imports.mjs';
import { revisedImageUrl } from '../src/asset-preload.js';
import { foeUnits, FOE_TIER, orochiLayout } from '../src/battle-foe-size.js';
import { foeCombatKeys, foeModeChain, resolveFoePose } from '../src/foe-combat.js';
import { ZONE_EVENTS, WEAPONS } from '../src/data.js';
import { storyOf } from '../src/story.js';
import { setLang } from '../src/i18n.js';
import { keepsakeNotice } from '../src/keepsake-ui.js';
import { OROCHI_NOTICES, OROCHI_STORIES } from '../src/z2b-orochi.js';

const json = path => JSON.parse(readFileSync(path, 'utf8'));
const boss = ZONE_EVENTS.asia.find(e => e.k === 'asiaOrochi').foe;
const maul = boss.skills.find(s => s.id === 'eightFang');

test('EV1a/b — enlarged standing art anchors every pose and the strongest single hit owns its card', () => {
  const src = revisedImageUrl('img/z2-events/' + boss.sp + '.webp');
  assert.equal(foeUnits(src), FOE_TIER.giant * 1.8);
  assert.equal(maul.kind, 'heavyHit');
  assert.equal(maul.power, Math.max(...boss.skills.map(s => s.power)));
  assert.equal(maul.image, 'img/z2-events/cut-orochi-maul-asia.webp');
  assert.ok(boss.skills.every(s => s === maul || s.image !== maul.image));
  const catalog = json('img/combat-animation-v1/manifest.json').sprites;
  const keys = foeCombatKeys(src, 'asia');
  for (const [mode, state] of Object.entries({
    attack:{attacking:true}, hurt:{struck:true}, ko:{down:true},
    heavy:{attacking:true, skill:{...maul, phase:'use'}}, group:{attacking:true, skill:{...boss.skills[0], phase:'use'}}
  })) {
    const pose = resolveFoePose(catalog, keys, foeModeChain(state));
    assert.equal(pose.mode, mode);
    assert.equal(pose.rec.bodyHeight, 401);
  }
});

test('EV1a — room for the outermost pixels of attack, hurt, heavy, group and KO above the boss HUD', () => {
  for (const [width,height,hud,queue] of [[1312,738,580,175],[390,844,688,150],[844,390,282,108],[667,375,245,100]]) {
    const { center, feet, maxHeight } = orochiLayout(width,height,hud,queue);
    assert.ok(feet < hud);
    assert.ok(maxHeight > 0);
    assert.ok(feet - maxHeight * 419 / 401 > queue);
    assert.ok(center + maxHeight * 297 / 401 < width);
    assert.ok(center - maxHeight * 309 / 401 > 0);
    if (width === 1312) assert.ok(maxHeight > height * .38);
  }
});

test('EV1b/23a — four new full-size images are reachable with fresh cache IDs', () => {
  const rest = json('img/manifest.json').rest;
  const asia = json('img/preload-catalog.json').zones.asia;
  const images = new Set([maul.image, ...['reveal','win','gift'].flatMap(id =>
    OROCHI_STORIES['z2-orochi-' + id].pages.map(p => p.image).filter(path => path.includes('/cut-')))]);
  assert.equal(images.size, 4);
  for (const path of images) {
    const { format, width, height } = imageMeta(path);
    assert.deepEqual([format,width,height], ['webp',1672,941], path);
    assert.ok(rest.includes(path.slice(4)) && asia.includes(path), path);
    assert.equal(revisedImageUrl(path), path + '?v=fb6d4');
  }
  for (const name of ['battle-foe-size','battle-scale','boss-skills-data','z2b-orochi','z3d-raw','z4a-raw','i18n','asset-preload','preload','art'])
    assert.match(assertModuleRelease('src/' + name + '.js', undefined, null, { entry:name === 'preload' }), /-fb6d4/);
});

for (const lang of ['th','en']) test('EV23b/47 — e2–e7 in ' + lang, t => {
  globalThis.document = { documentElement:{} };
  t.after(() => { setLang('th'); delete globalThis.document; });
  setLang(lang);
  const th = lang === 'th';
  const scene = (id, i=0) => storyOf(id).pages[i];
  const wind = scene('z2-orochi-win', 1).line;
  assert.match(wind, th ? /ลมพายุพัด เมฆบนฟ้าแยกออกเป็นสองซีก.*ลงมายืนเบื้องหน้า/ : /clouds in the sky.*lands before them/);
  assert.match(wind, th ? /ครั้งนี้ข้ามาพาวิญญาณของหญิงสาวทั้งเจ็ดกลับบ้าน ให้ครบทุกคน/ : /I have come to bring the souls of all seven young women home/);
  const gift = scene('z2-orochi-gift').line;
  assert.match(gift, th ? /ผมรับไว้ด้วยความเคารพครับ"/ : /I accept it with respect."/);
  assert.doesNotMatch(gift, /อามาเทราสึ|Amaterasu|มุราคุโมะ|Murakumo|จำชื่อ|remember/);
  assert.doesNotMatch([wind,gift,scene('z2-orochi-reveal',1).line,scene('z2-orochi-win').line].join(' '), /โถง|เพดาน|\bhall\b|ceiling/);
  const receipt = OROCHI_NOTICES['weapon-kusanagi-received'];
  const w = WEAPONS.kusanagi;
  assert.match((th ? receipt : receipt.en).text.replace('{atk}', Math.round(100*w.atk)).replace('{crit}', Math.round(100*w.effect.bonus)), /Atk \+11%.*Cri \+3%/);
  const notice = keepsakeNotice('keepsake-ryujinDew-received');
  assert.match(notice.text, th ? /เปิดดูได้ในกระเป๋ายามา$/ : /View it in Yama’s bag\.$/);
  assert.match(scene('z3-loki-win').line, th ? /เพื่อเป็นรางวัลที่ทำให้ข้าสนุกได้ขนาดนี้ เอาดาบเล่มนี้ไปสิ/ : /Take this sword as a reward/);
  assert.equal(storyOf('z4-lumen-win').title, th ? 'นาฬิกาที่หมุนกลับ' : 'The Clock Turned Back');
  const apology = scene('z4-lumen-win');
  assert.equal(apology.title, th ? 'ข้าขออภัย' : 'I Apologise');
  assert.match(apology.line, th ? /ข้าเพิ่งตรวจพบว่าป้ายของทั้งสอง/ : /I have just discovered that the tags/);
});
