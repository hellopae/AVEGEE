import test from 'node:test';
import assert from 'node:assert/strict';
import { easternCourt, fight, reload, win } from './rw2-helpers.mjs';
import { ZONE_EVENTS } from '../src/data.js';
import { skillState, skillDue, planSkill } from '../src/boss-skills.js';
import { simulate } from '../scripts/sim-balance2.mjs';

test('one boss, three telegraphed attacks, one full round to respond', () => {
  const spec = ZONE_EVENTS.asia.find(e => e.k === 'asiaOrochi').foe;
  assert.deepEqual([spec.hp,spec.atk], [380,[14,21]]);
  const g = easternCourt(), b = fight(g), f = b.foes[0];
  assert.equal(b.foes.length, 1);
  const [deluge, maul, sweep] = f.skills;
  const sk = skillState(f);
  for (const [skill, turn] of [[maul,2],[sweep,3],[deluge,5]]) {
    sk.pending = null;
    if (skill === deluge) {
      assert.equal(skillDue(b, f, skill, turn), false);
      f.hp = f.maxHp * .4;
    } else assert.equal(skillDue(b, f, skill, turn - 1), false);
    sk.turns = (turn - 1) * 2;
    const plan = planSkill(b, f, 2);
    assert.equal(plan.mode, 'warn');
    assert.equal(plan.skill.id, skill.id);
    g.announceFoeSkill(b, f, plan, () => {});
    assert.equal(b.skillNotice.text, skill.warnText.th);
    assert.ok(skill.warnText.en);
    sk.turns++;
    assert.equal(planSkill(b, f, 2), null);
    sk.turns++;
    assert.equal(planSkill(b, f, 2).mode, 'run');
    sk.used[skill.id] = 1;
    sk.lastUse[skill.id] = turn + 1;
    assert.equal(skillDue(b, f, skill, turn + 2), false);
  }
  assert.equal(skillDue(b, f, deluge, 25), false);
  const run = simulate({zone:'asia',size:3,kind:'event',eventKey:'asiaOrochi',moves:false,seed:30000});
  assert.deepEqual(Object.keys(run.used).sort(), ['eightFang','eightTailSweep','serpentDeluge']);
});

test('defeat, recovery and retry never replay the trial', () => {
  let g = easternCourt();
  const b = fight(g);
  b.youHp = 1;
  Object.assign(b.foes[0], { hp:99999, atk:[999,999] });
  for (let i = 0; i < 12 && !b.over; i++) g.battleAct('atk');
  assert.equal(b.over, 'lose');
  g.endBattle();
  assert.equal(g.storyQueue[0].key, 'z2-orochi-lose');
  g.completeStory();
  assert.ok(g.pendingRecovery);
  assert.equal(g.startZoneEvent('asiaOrochi'), null);
  g.finishTeaSleep();
  g.completeTeaRecovery();
  g = reload(g);
  assert.ok(!g.weapons.owned.kusanagi);
  assert.ok(g.startZoneEvent('asiaOrochi'));
  win(g);
  assert.equal(g.zoneCases.asia, 9);
  assert.deepEqual(g.storyQueue.map(x => x.key), ['z2-orochi-win','z2-orochi-gift']);
});
