// B1 (owner 3 Dec, battle scene): one short test per item.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { planDash, isMeleeAction } from '../src/battle-dash.js';
const ui = readFileSync(new URL('../src/ui.js', import.meta.url), 'utf8');

test('B1-BT1a: the flame charge is a melee run (it was a fire effect thrown from where Yama stood) and its own card plays before he launches', () => {
  assert.equal(isMeleeAction('flameCharge'), true);
  assert.match(ui, /\['guard', 'flameCharge'\]\.includes\(action\)/);
  assert.match(ui, /!\(k === 'flameCharge' && g\.battle\.breachFinale\)/, 'the case-15 closing move keeps its own scene');
});

test('B1-BT2b: every runner stops at the near visible edge of the foe, whatever the foe size or side', () => {
  for (const foeW of [30, 49, 120, 300]) for (const srcW of [28, 54, 80]) {
    const src = { l:100, r:100 + srcW, t:500, b:600 }, foe = { l:900, r:900 + foeW, t:480, b:620 };
    const d = planDash(src, foe);
    assert.equal(src.r + d.x, foe.l - 8, `foe ${foeW} runner ${srcW}: stops 8px before the foe's near edge, not at its centre`);
  }
});

test('B1-BT2a/b: the distance is measured again after the repaint that gives the runner .turn-forward (the step it was missing made it stop inside the foe, under its picture)', () => {
  assert.match(ui, /const aim = tgtFoeId \? foeImg\(tgtFoeId\)/);
  assert.match(ui, /delta2 = planDash\(src2, tgt2, gap, ally, battleFloorY\(\)\)/);   // T3 BT2: + the floor line
  assert.match(ui, /createDashSequence\(\{ timing, delta:delta2,/);
});

test('B1-BT2c: the escort guide runs in with the team combo as a hit with no number of his own', () => {
  assert.match(ui, /a => a\.guestGuide\), aim = hits\.find/);
  assert.match(ui, /dealt:0, visualOnly:true/);
});

test('B1-BT1b: the escort guide has a cutscene card for his special (zone 1 = the full-frame flame-blade card)', () => {
  const ui = readFileSync(new URL('../src/ui.js', import.meta.url), 'utf8');
  assert.match(ui, /GUIDE_CUTSCENE = Object\.freeze\(\{ th:'img\/zone-boss-cutscene\.webp' \}\)/);
  assert.doesNotMatch(ui, /if\(k==='guide'\)return null;/);
});

test('B1-BT3a: our crew standing pictures drawn facing left are mirrored to face right; attack / hurt untouched; a hypnotised crew member keeps facing our team', async () => {
  const f = await import('../src/battle-facing.js');
  assert.equal(f.teamAtlasFace('crew:asia:plerng', 'idle'), -1);
  assert.equal(f.teamAtlasFace('crew:asia:plerng', 'attack'), 1);
  assert.equal(f.teamAtlasFace('crew:asia:plerng', 'hurt'), 1);
  assert.equal(f.teamAtlasFace('crew:th:boon', 'idle'), 1);   // stands square to the camera: left alone
  assert.equal(f.foeAtlasFace('crew:asia:plerng', 'idle'), 1);   // enemy side: the left-facing standing picture already looks at our team
  assert.equal(f.foeAtlasFace('crew:asia:plerng', 'attack'), -1);
  assert.match(ui, /teamAtlasFace\(atlasKey,mode\)/);
  assert.equal(f.teamAtlasFace('boss:th:zone-boss', 'idle'), 1);
  assert.equal(f.teamAtlasFace('boss:th:zone-boss', 'attack'), -1);
  assert.equal(f.teamAtlasFace('guide:home67', 'attack'), 1);
  assert.equal(f.foeAtlasFace('boss:th:zone-boss', 'idle'), -1);
  assert.equal(f.foeAtlasFace('boss:th:zone-boss', 'attack'), 1);
  assert.equal(f.teamNeedsMirror('img/zone-boss-guide-v2.webp'), false);
});

test('B1-BT3b: the zone 2 Guard (Guan Yu) card is drawn facing right, so the default mirror is switched off for that one file', async () => {
  const { ACTION_CUTSCENE_PRESENTATION: P } = await import('../src/cutscene-presentation.js');
  assert.equal(P['img/Asia/crew-guard-asia-cutscene.webp']?.flip, false);
});

test('B1-BT6: Yomathat (guide) and Hanuman are enlarged in battle after the team fit, so nobody else shrinks', async () => {
  const { fitAllySizes, battleBoost } = await import('../src/character-scale.js');
  assert.equal(battleBoost('guide'), 1.3);
  assert.equal(battleBoost('summon-hanuman'), 1.78);
  assert.equal(battleBoost('taan'), 1);
  const slots = [{ x:100, y:300, scale:1 }, { x:200, y:300, scale:1 }, { x:300, y:300, scale:1 }];
  const box = { l:.1, t:.05, w:.8, h:.9 };
  const plain = fitAllySizes(100, [{ key:'taan', box, aspect:1 }, { key:'nira', box, aspect:1 }, { key:'yama', box, aspect:1 }], slots, { width:600, height:400 });
  const boosted = fitAllySizes(100, [{ key:'guide', box, aspect:1 }, { key:'nira', box, aspect:1 }, { key:'yama', box, aspect:1 }], slots, { width:600, height:400 });
  assert.ok(Math.abs(boosted[0].h / plain[0].h - 1.3) < 1e-9);
  assert.equal(boosted[1].h, plain[1].h);
  assert.equal(boosted[2].h, plain[2].h);
});

test('B1-BT7: the escort guide who fell comes back after his recovery (the leftover tea rest no longer keeps him out of every later fight)', async () => {
  const { bossGuideCombatant } = await import('../src/boss-guides.js');
  const { actorStanding } = await import('../src/actor-recovery.js');
  const combat = { morale:0, helpRemainingMs:0, recoverUntil:Date.now() + 120000, teaRest:{ phase:'rest', recovery:true, zone:'th', seat:0, until:Date.now() + 120000, returnAt:[0, 0] } };
  const g = { zone:'th', bossGuides:{ version:2, zones:{ th:{ won:true, praised:true, welcomed:true, following:true, farewell:false, combat } } } };
  assert.equal(actorStanding(bossGuideCombatant(g)), false);   // still resting: out of the fight, as the rule says
  combat.recoverUntil = Date.now() - 1;                          // the two minutes are over
  const back = bossGuideCombatant(g);
  assert.equal(back.morale, 50);
  assert.equal(actorStanding(back), true);
  combat.teaRest = { phase:'rest', recovery:true };              // a save that was already stuck (morale 50, no deadline, rest left over)
  assert.equal(actorStanding(bossGuideCombatant(g)), true);
});

test('B1-BT8: the enemy being chosen glows along its drawn shape - no rectangle outline / box-shadow on the target box any more', () => {
  const wheel = readFileSync(new URL('../src/command-wheel.css', import.meta.url), 'utf8');
  const result = readFileSync(new URL('../src/battle-result.css', import.meta.url), 'utf8');
  const rule = wheel.match(/\.arena\.combat-arena \[data-foe-id\]\.choose-target\{[^}]*\}/)[0];
  assert.doesNotMatch(rule, /outline:\s*[1-9]/);
  assert.match(rule, /outline:0/);
  assert.match(wheel, /choose-target :is\(img:not\(\.fx\),canvas\.combat-pose-atlas\)\{\s*filter:drop-shadow/);
  assert.match(result, /\.fig\.foe\.is-target\{outline:0!important;box-shadow:none\}/);
  assert.doesNotMatch(wheel, /@keyframes[^{]*foeGlow/);   // static glow: nothing to switch off for reduced motion
});

test('B1-BT1b: both moves of the zone 1 boss (Yomathat) have the full-frame card', async () => {
  const { BOSS_SKILLS } = await import('../src/boss-skills-data.js');
  assert.deepEqual(BOSS_SKILLS.yomathat.map(s => s.image), ['img/zone-boss-cutscene.webp', 'img/zone-boss-cutscene.webp']);
});

test('B1-BT4/BT5: the zone 2 deva boss (Kuroha) uses the redrawn sheet whose frames stay inside their cells (Codex C9, 3 Dec)', () => {
  const m = JSON.parse(readFileSync(new URL('../img/combat-animation-v1/manifest.json', import.meta.url), 'utf8'));
  const e = m.sprites || m.entries || m;
  assert.equal(e['boss:asia:boss-tester'].src, 'img/boss-combat-v1/asia/boss-tester-v2.webp');
  assert.equal(e['boss:asia:boss-tester'].frameWidth, 576);
});

test('B1 round 2: the escort guide deals real damage in the team judgment - his own blow x the same crew multiplier, nobody else changes', async () => {
  const { teamCombo, COMBO_CREW_MULT } = await import('../src/combat-skills.js');
  const { effectiveAllyStats } = await import('../src/progression.js');
  const training = {};
  const taan = { id:'th:taan', k:'taan', kind:'taan', homeZone:'th' };
  const guide = { id:'guide:th', k:'guide', kind:'guide', guestGuide:true, homeZone:'th' };
  const stub = actors => ({ zone:'th', level:1, training, battleActors:() => actors,
    allyStats: a => a?.guestGuide ? { ...effectiveAllyStats('taan', a.homeZone, training) } : effectiveAllyStats(a, 'th', training) });
  const without = teamCombo(stub([{ id:'you' }, taan]));
  const withGuide = teamCombo(stub([{ id:'you' }, taan, guide]));
  const hit = withGuide.find(h => h.actorId === 'guide:th');
  assert.equal(hit.damage, COMBO_CREW_MULT * effectiveAllyStats('taan', 'th', training).dmg);
  assert.ok(hit.damage > 0);
  assert.deepEqual(withGuide.filter(h => h.actorId !== 'guide:th'), without);   // everybody else's hit is exactly as before
});

test('B1 round 2: the medicine-box button fills HP, ends the recovery rest, spends one box, and works for the escort guide', async () => {
  const { useMedkit, canUseMedkit, MEDKIT, medkitKey } = await import('../src/medkit.js');
  const { teamManageHtml } = await import('../src/team-hud.js');
  const taan = { id:'th:taan', k:'taan', kind:'taan', homeZone:'th', morale:0, hunger:100, recoverUntil:Date.now() + 90000,
    teaRest:{ phase:'rest', recovery:true, zone:'th', returnAt:[10, 20], until:Date.now() + 90000 } };
  const nira = { id:'global:nira', k:'nira', kind:'nira', homeZone:'global', morale:40, hunger:100, reader:true };
  const combat = { morale:0, recoverUntil:Date.now() + 90000, teaRest:{ phase:'rest', recovery:true, returnAt:[0, 0] } };
  const g = { zone:'th', battle:null, over:false, inventory:{ healthLarge:1, health:2 }, roster:{ [taan.id]:taan, [nira.id]:nira }, crew:[taan, nira], guard:null,
    stations:[], party:{ members:['taan'] }, partyMax:() => 2, workers:() => [], finalTeamSelection:() => false,
    bossGuides:{ version:2, zones:{ th:{ won:true, praised:true, welcomed:true, following:true, farewell:false, combat } } } };
  assert.equal(MEDKIT.cost, 1);
  assert.equal(medkitKey(g), 'health');                       // the plain box is spent first
  // the card shows the button on a hurt teammate, on Nira, and on the guide
  const html = teamManageHtml(g, a => 'a.webp', '', 'combat');
  assert.equal((html.match(/data-team-medkit=/g) || []).length, 3);
  assert.match(html, /data-team-medkit="guide:th"/);
  assert.equal(useMedkit(g, 'th:taan'), true);
  assert.equal(taan.morale, 100); assert.equal(taan.recoverUntil, 0); assert.equal(taan.teaRest, null);
  assert.deepEqual([g.inventory.health, g.inventory.healthLarge], [1, 1]);
  assert.equal(useMedkit(g, 'guide:th'), true);
  assert.equal(combat.morale, 100); assert.equal(combat.recoverUntil, 0); assert.equal(combat.teaRest, null);
  assert.equal(useMedkit(g, 'th:taan'), false);               // full HP: nothing to do, nothing spent
  assert.equal(g.inventory.health, undefined);
  assert.equal(canUseMedkit({ ...g, battle:{} }, 'global:nira'), false);   // never inside a fight
  assert.equal(useMedkit(g, 'global:nira'), true);
  assert.equal(g.inventory.healthLarge, undefined);           // the large box went last
  assert.equal(useMedkit({ ...g, inventory:{} }, 'global:nira'), false);
});
