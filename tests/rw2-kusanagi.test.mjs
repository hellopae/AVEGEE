import test from 'node:test';
import assert from 'node:assert/strict';
import { easternCourt, reload, fight, win } from './rw2-helpers.mjs';
import { BATTLE, WEAPONS, WEAPON_OF_ZONE } from '../src/data.js';
import { meleeSwing, weaponEffectLines } from '../src/weapons.js';
import { OROCHI_STORIES } from '../src/z2b-orochi.js';

test('Susanoo presents Kusanagi only at the end of the gift scene, retaining the equipped weapon', () => {
  let g = easternCourt();
  g.weapons.owned.chain = true;
  g.weapons.equipped = 'chain';
  fight(g);
  win(g);
  g = reload(g);
  assert.ok(!g.weapons.owned.kusanagi);
  g.completeStory();
  g = reload(g);
  assert.ok(!g.weapons.owned.kusanagi);
  assert.equal(g.storyQueue[0].key, 'z2-orochi-gift');
  g.completeStory();
  assert.ok(g.weapons.owned.kusanagi);
  assert.equal(g.weapons.equipped, 'chain');
  assert.equal(g.startZoneEvent('asiaOrochi'), null);
  g = reload(g);
  assert.equal(g.notices.filter(n => n === 'weapon-kusanagi-received').length, 1);
  g.ackNotice('weapon-kusanagi-received');
  assert.ok(!g.grantEventWeapon('kusanagi'));
  assert.ok(!reload(g).notices.includes('weapon-kusanagi-received'));
  delete g.weapons.owned.kusanagi;
  assert.ok(reload(g).weapons.owned.kusanagi);
});

test('event stats, challenge reward and bilingual account of the gift', () => {
  assert.equal(WEAPON_OF_ZONE.asia, 'chain');
  assert.equal(WEAPONS.kusanagi.source, 'event');
  assert.equal(meleeSwing(100,100,.99,'kusanagi').dmg,111);
  assert.ok(meleeSwing(100,100,BATTLE.crit + .029,'kusanagi').proc);
  assert.ok(!meleeSwing(100,100,BATTLE.crit + .03,'kusanagi').proc);
  assert.match(weaponEffectLines('kusanagi').join(' '),/11.*3/);
  const [seven, descent] = OROCHI_STORIES['z2-orochi-win'].pages;
  assert.match(seven.en.line,/Haru, Natsu, Aki, Fuyu, Hana, Midori, Shizuka/);
  assert.match(descent.en.line,/bring the souls of all seven young women home/);
  const gift = OROCHI_STORIES['z2-orochi-gift'].pages[0].en.line;
  assert.match(gift,/middle tail.*I give you this Kusanagi/s);
});
