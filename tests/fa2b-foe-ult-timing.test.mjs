import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {foeStaysPut, FOE_RUSH_SKILLS, foeCardPoseStart, foeCardTurnMs, foeContactMs} from '../src/foe-combat.js';
import {BOSS_SKILLS, CROWD_SKILLS} from '../src/boss-skills-data.js';
import {createBattleCamera} from '../src/battle-camera.js';

// FA2b: the timing of two enemy moves. (1) a move under a full-screen card is played AFTER the card starts to fade, so the player sees wind-up -> blow -> recover;
// (2) the small foes' howl / spite is a sound that leaves them: they do not dash.
const root = new URL('..', import.meta.url).pathname;
const manifest = JSON.parse(readFileSync(join(root, 'img/combat-animation-v1/manifest.json'), 'utf8')).sprites;
const ACTION_CUT_MS = 1300, FADE = Math.round(ACTION_CUT_MS * .88), bossGroup = manifest['boss:th:zone-boss:group'];
const ui = readFileSync(join(root, 'src/ui.js'), 'utf8');

test('FA2b: only a card-less group move of a drawn foe holds its ground', () => {
  assert.equal(foeStaysPut({ skill:'wailSwarm', noCard:true }, 'group'), true, 'the howl of the small foes');
  assert.equal(foeStaysPut({ skill:'curseChorus', noCard:true }, 'group'), true);
  assert.equal(foeStaysPut({ skill:'blazeBlade' }, 'group'), false, 'a boss move with a card dashes as before');
  assert.equal(foeStaysPut({ skill:'wailSwarm', noCard:true }, 'heavy'), false, 'a heavy blow always dashes');
  assert.equal(foeStaysPut({ skill:'wailSwarm', noCard:true }, 'attack'), false);
  assert.equal(foeStaysPut(null, 'group'), false);
  assert.equal(foeStaysPut(undefined, 'attack'), false);
  for (const id of FOE_RUSH_SKILLS) assert.equal(foeStaysPut({ skill:id, noCard:true }, 'group'), false, `${id} is a rush: it dashes even without a card`);
});

test('FA2b: every move in the data keeps its dash unless it is a card-less group move; the rush skills are real skill ids', () => {
  const all = Object.entries(BOSS_SKILLS).flatMap(([who, list]) => list.map(sk => ({ who, sk })));
  for (const id of FOE_RUSH_SKILLS) assert.ok(all.some(x => x.sk.id === id), `${id} exists in boss-skills-data.js`);
  for (const { who, sk } of all.filter(x => x.sk.kind === 'groupHit')) assert.equal(foeStaysPut({ skill:sk.id, noCard:!!sk.noCard }, 'group'), !!sk.noCard && !FOE_RUSH_SKILLS.includes(sk.id), `${who}.${sk.id}`);
  for (const list of Object.values(CROWD_SKILLS)) for (const sk of list.filter(x => x.kind === 'groupHit')) assert.equal(foeStaysPut({ skill:sk.id, noCard:!!sk.noCard }, 'group'), true, `${sk.id} (mob / soul group move) stays put`);
  for (const list of Object.values(CROWD_SKILLS)) for (const sk of list.filter(x => x.kind === 'heavyHit')) assert.equal(foeStaysPut({ skill:sk.id }, 'heavy'), false, `${sk.id} heavy blow dashes`);
});

test('FA2b: a card move - the wind-up frame appears as the card fades, the blow and the recovery are on the open arena, the turn grows by at most 600 ms', () => {
  assert.ok(bossGroup?.modes?.group, 'the zone boss group sheet is registered');
  const dur = bossGroup.modes.group.durations, total = dur.reduce((a, b) => a + b, 0), contact = foeContactMs(bossGroup, 'group');
  const start = foeCardPoseStart(bossGroup, 'group', FADE);
  assert.equal(start + dur[0], FADE, 'frame 2 (index 1, the wind-up) begins when the card starts to fade');
  const turn = foeCardTurnMs(bossGroup, 'group', FADE, ACTION_CUT_MS + 120);
  assert.ok(turn > ACTION_CUT_MS + 120 && turn <= ACTION_CUT_MS + 120 + 600, `turn ${turn} ms: longer than the old card turn, at most +600 ms`);
  assert.ok(turn - ACTION_CUT_MS >= 600, `at least 600 ms of the move is on the open arena after the card (${turn - ACTION_CUT_MS})`);
  assert.ok(start + contact > ACTION_CUT_MS - 200, 'the blow (contact frame) lands after the card, not under it');
  assert.ok(start + total + 30 <= turn + 1, 'the whole sheet plays before the turn ends');
});

test('FA2b: card helpers fall back safely', () => {
  assert.equal(foeCardTurnMs(null, 'group', FADE, 1420), 1420, 'no drawing: the old card turn');
  assert.equal(foeCardTurnMs({ modes:{ group:{ durations:[50, 50] } } }, 'group', FADE, 1420), 1420, 'a short sheet never shortens the turn');
  assert.equal(foeCardTurnMs({ modes:{ group:{ durations:[2000, 2000] } } }, 'group', FADE, 1420), 2020, 'a very long sheet is capped at +600 ms');
  assert.equal(foeCardPoseStart({ modes:{ group:{ durations:[5000, 100] } } }, 'group', FADE), 0, 'never negative');
  assert.equal(foeCardPoseStart(null, 'group', FADE), FADE);
});

test('FA2b: the camera can land a drawn move later than 1.1 s only when told to', () => {
  const stage = { isConnected:true, offsetWidth:1440, offsetHeight:900, style:{ setProperty() {}, removeProperty() {} }, classList:{ add() {}, remove() {}, toggle() {}, contains:() => false }, querySelectorAll:() => [], querySelector:() => null, appendChild() {}, getBoundingClientRect:() => ({ left:0, top:0, width:1440, height:900, right:1440, bottom:900 }), addEventListener() {}, removeEventListener() {} };
  const cam = createBattleCamera();
  try { cam.attach(stage); } catch (e) { /* a bare stage is enough for the timing only */ }
  const a = cam.cue('foe-attack', { user:'foe:f1', targets:['you'], impactAt:1500 });
  assert.equal(a.impactAt, 1100, 'no impactMax: the old 1.1 s ceiling');
  const b = cam.cue('foe-attack', { user:'foe:f1', targets:['you'], impactAt:1500, impactMax:2000 });
  assert.equal(b.impactAt, 1500, 'impactMax lifts the ceiling for a move under a card');
  cam.cue('idle'); cam.detach?.();
});

test('FA2b: ui wiring - one rule for the dash, the flinch, the camera and the end of the turn', () => {
  assert.match(ui, /foeStaysPut\(b\.ultimate, pick\.mode\)/, 'the dash decision uses the data rule, no foe name');
  assert.equal((ui.match(/foeHoldsGround\(/g) || []).length, 2, 'used for the group figures and for the single figure');
  assert.match(ui, /counterHit = hp\.dmg\?\.counterFoeId === f\.id && act\?\.lunge === 'foe' && !foeHoldsGround\(hp, f, src\)/);
  assert.match(ui, /cueCardMs = \['group','heavy'\]\.includes\(fp\?\.mode\) && cutMs > 0 \? cutMs : 0/);
  assert.match(ui, /impactMax:cueCardMs > 0 \? 2000 : undefined/);
  assert.equal((ui.match(/foeTurnMs\(/g) || []).length, 2, 'used at the end of both foe-turn paths');
  assert.match(ui, /fp && fp\.mode !== 'attack' && cueImpactDate != null \? Math\.max\(phaseAt, cueImpactDate\) : null/, 'the team flinches when the blow lands');
  assert.match(ui, /const flinchStart=\(\)=>foeFlinchAt\(\)\?\?hurtStart\(\)/);
  assert.match(ui, /mountNiraCombatSprite\(stage,g\.zone,b,phase,fitTeam,\(\)=>\{const at=foeFlinchAt\(\);if\(at!=null\)return at;/, 'Nira flinches with the rest of the team');
  assert.doesNotMatch(ui, /armyCharge|skyDash|simoCharge|blazeBlade|wailSwarm|curseChorus/, 'no skill or foe is named in ui.js');
});
