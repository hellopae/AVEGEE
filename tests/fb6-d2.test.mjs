import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';
import { createGame } from '../src/game.js';
import { WEAPONS, ITEMS, FX_OF } from '../src/data.js';
import { weaponBonusComparison } from '../src/menu-ui.js';
import { baseSwordAttack, baseSwordIconSrc, weaponEffectLines, weaponIconSrc } from '../src/weapons.js';
import { MAGIC_MIRROR_URL, revisedImageUrl } from '../src/asset-preload.js';
import { keepsakeIds } from '../src/keepsakes.js';
import { t, setLang } from '../src/i18n.js';
import { assertModuleRelease, assertStylesheetRelease } from './helpers/release-imports.mjs';

const read = path => readFileSync(new URL('../'+path, import.meta.url), 'utf8');
const ui = read('src/ui.js'), html = read('index.html'), css = read('src/menu-ui.css');
globalThis.document ??= { documentElement:{} };

test('MN12 town and border share one profile without an inventory shortcut', () => {
  assert.match(ui, /#hud-avatar'\).onclick = openHeroProfile/);
  assert.match(ui, /action==='profile'[^}]*openHeroProfile\(\)/);
  assert.doesNotMatch(html+ui+css+read('src/i18n.js'), /hero-profile-(bag|shortcuts)|menu\.openBag|จัดของและอุปกรณ์/);
  assert.match(ui, /#hud-bag'\).onclick = \(\) => openBag/);
});

test('MN3 item, power, effect, room, minigame and preload use the magic mirror', () => {
  const path = 'img/krajok-magic-mirror.webp';
  assert.ok(existsSync(new URL('../'+path,import.meta.url)));
  assert.equal(MAGIC_MIRROR_URL,revisedImageUrl(path));
  assert.match(ui,/powerGlyph = p => p.k === 'mirror' \? MAGIC_MIRROR_URL/);
  for (const def of [ITEMS.mirror, FX_OF.mirror]) assert.equal('img/'+def.img+'.webp',path);
  const catalog = JSON.parse(read('img/preload-catalog.json'));
  assert.ok(catalog.shared.includes(path));
  assert.doesNotMatch(JSON.stringify(catalog), /\/(item|fx)-mirror\.webp/);
  for (const file of ['room','minigames/training/mirror','boss-court-view','ui'])
    assert.match(read('src/'+file+'.js'), /MAGIC_MIRROR_URL/);
});

const cards = ui.slice(ui.indexOf('const weaponImg ='), ui.indexOf('function bagEquipmentPreview'));
for (const lang of ['th','en']) test('MN4a–e '+lang+' shows only owned stats and compares Atk against current gear', () => {
  setLang(lang);
  const g = createGame();
  g.weapons = { equipped:'fang', owned:{fafuen:true,fang:true,cane:true,chain:true} };
  const render = vm.runInNewContext(cards+'\nweaponCards', {g, WEAPONS, t, esc:String, placeholderSrc:()=>'',
    weaponIconSrc, weaponBonusComparison, weaponEffectLines, baseSwordIconSrc, baseSwordAttack});
  const list = render().match(/<article[\s\S]*?<\/article>/g);
  const card = id => list.find(x=>x.includes(id ? weaponIconSrc(id) : baseSwordIconSrc));
  assert.equal(list.length, 1+Object.keys(WEAPONS).length);
  assert.match(card(null), /Atk \d+–\d+/);
  assert.match(card(null), /class="weapon-compare loss">Atk 20% → 0%/);
  assert.ok(card(null).includes('data-bag-weapon="">'+(lang==='th'?'เปลี่ยนอาวุธ':'Change weapon')+'</button>'));
  assert.match(card('fafuen'), /class="loss">Atk \+10%/);
  assert.match(card('fafuen'), /Cri \+3%/);
  assert.match(card('chain'), /class="gain">Atk \+25%/);
  assert.match(card('chain'), /class="weapon-compare gain">Atk 20% → 25%/);
  assert.doesNotMatch(card('cane'), /gain|loss/);
  assert.doesNotMatch(card('fang'), /weapon-compare|data-bag-weapon/);
  for (const id of Object.keys(WEAPONS).filter(k=>!g.weapons.owned[k])) {
    const locked = card(id);
    assert.match(locked,/locked" aria-hidden="true"/);
    assert.match(locked,/alt=""/);
    assert.doesNotMatch(locked,/button|bag-lock|title=|aria-label=/);
    assert.equal(locked.replace(/<[^>]*>/g,'').trim(),'');
  }
  assert.match(css,/\.bag-weapons \.locked [^{]+\{filter:brightness\(0\)/);
  assert.match(css,/\.bag-weapons small\.gain\{color:#87e6a3/);
  assert.match(css,/\.bag-weapons small\.loss\{color:#ff8989/);
  assert.ok(g.equipWeapon(null));
  assert.match(render(),/weapon-compare gain">Atk 0% → 10%/);
});

test('MN5 old sales return once without charges, new notices, or duplicate grants', () => {
  for (const coin of [0,344]) {
    const old = createGame();
    old.coin = coin;
    for (const id of keepsakeIds) old.grantKeepsake(id,true);
    const saved = old.snapshot();
    for (const id of keepsakeIds) saved.keepsakes[id]='sold';
    let data = saved;
    for (let i=0;i<2;i++) {
      const g = createGame();
      assert.ok(g.restore(JSON.parse(JSON.stringify(data))));
      assert.deepEqual(g.keepsakes, old.keepsakes);
      assert.equal(g.coin,coin);
      assert.deepEqual(g.journalNotes,old.journalNotes);
      assert.deepEqual(g.notices,[]);
      for (const id of keepsakeIds) assert.equal(g.grantKeepsake(id),false);
      data = g.snapshot();
      assert.deepEqual(data.keepsakes,old.keepsakes);
    }
  }
  assert.doesNotMatch(ui+read('src/keepsake-ui.js')+css,/keepsake-shop|bindKeepsakeShop|data-(stock|trade|sell-step)=/);
  assert.doesNotMatch(read('src/i18n.js'),/keepsake\.(merchant|sold|noteSold|sell|buyback|warning|state\.sold)/);
});

test('D2 release updates module aliases, entry scripts, CSS and preload catalog',()=>{
  for(const name of ['ui','game','keepsakes','keepsake-ui','i18n','data','preload'])
    assert.match(assertModuleRelease('src/'+name+'.js',html,null,{entry:['ui','preload'].includes(name)}),/-fb6d2\b/);
  assert.match(assertStylesheetRelease('src/menu-ui.css'),/-fb6d2\b/);
  assert.match(read('src/preload.js'),/const CATALOG_VERSION = '[^']*-fb6d2\b/);
});
