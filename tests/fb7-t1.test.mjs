// FB7-T1 (owner 23 Dec): GU1 the Guard's name · GU2 fire on damaged buildings · GU3 talk scene at the gate courtyard · GU4 start of the border trail · GU5 arrival at the next gate courtyard · GU6 the courtyard's keeper.
import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.Image = class {};
globalThis.document = { documentElement:{} };
const { createGame } = await import('../src/game.js');
const { GUARD_NAMES, GUARD_POST } = await import('../src/data.js');
const { actorFromLegacy, syncRoster, migrateRosterSave } = await import('../src/roster.js');
const { setLang } = await import('../src/i18n.js');
const { talkTargets } = await import('../src/talk.js');
const { talkInteractions } = await import('../src/proximity.js');
const { combatUnits } = await import('../src/battle-turns.js');

const ZONE_KEYS = ['th', 'asia', 'west', 'cyberhell'];
const hireGuardIn = (g, zone) => {
  g.zone = zone;
  g.guard = actorFromLegacy({ x:GUARD_POST[0], y:GUARD_POST[1] }, zone, 'guard');
  syncRoster(g);
  return g.guard;
};

test('GU1: the Guard has a name in every zone and both languages, wherever the actor is read', () => {
  for (const zone of ZONE_KEYS) {
    const g = createGame(), guard = hireGuardIn(g, zone);
    for (const lang of ['th', 'en']) {
      setLang(lang);
      const name = GUARD_NAMES[zone][lang];
      assert.equal(guard.name, name, `${zone} ${lang}: the actor`);
      assert.equal(g.guard.name, name);
      assert.equal({ ...guard }.name, name, 'copies taken for battle cards keep it');
      assert.equal(structuredClone(guard).name, name);
      const target = talkTargets(g).find(t => t.kind === 'guard');
      assert.equal(target.name, name, `${zone} ${lang}: the talk target on the map`);
      const [button] = talkInteractions([target], 60);
      assert.ok(button.label.includes(name) && !button.label.includes('undefined'), button.label);
    }
  }
  setLang('th');
});

test('GU1: an actor that comes out of a save (no stored name) is named too; the turn queue shows that name', () => {
  setLang('th');
  for (const zone of ZONE_KEYS) {
    const g = createGame(); hireGuardIn(g, zone);
    const saved = migrateRosterSave(g.snapshot());
    const back = actorFromLegacy(saved.roster[`${zone}:guard`], zone, 'guard');
    assert.equal(back.name, GUARD_NAMES[zone].th);
    g.battle = { foes:[], team:[] }; g.battleActors = () => [g.guard];
    assert.equal(combatUnits(g)[0].name, GUARD_NAMES[zone].th);
    g.battle = null;
  }
});
