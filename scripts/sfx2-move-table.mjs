// SFX2: every blow of the game -> the sound it gets (src/battle-sound.js blowSound).  `node scripts/sfx2-move-table.mjs` prints the table; tests/sfx2-battle-fx.test.mjs locks it.
import { blowSound } from '../src/battle-sound.js';
import { recipeFor, ALL_ACTIONS } from '../src/battle-fx-map.js';
import { BOSS_SKILLS, CROWD_SKILLS } from '../src/boss-skills-data.js';
import { SUMMONER_KEYS } from '../src/lamp.js';
import { summonAttack } from '../src/summon-motion.js';
import { BOUTS } from '../src/z4b-colosseum.js';
import { Z4S_VOICE_MOVE } from '../src/z4e-sala.js';
import { Z4L_MOVE } from '../src/z4f-lupin.js';
import { teamPoseKey } from '../src/battle-facing.js';
import { readFileSync } from 'node:fs';

export const ZONE_KEYS = ['th', 'asia', 'west', 'cyberhell'];
export const catalogSheets = () => [...new Set(Object.keys(JSON.parse(readFileSync(new URL('../img/combat-animation-v1/manifest.json', import.meta.url))).sprites)
  .map(k => k.replace(/:(idle|attack|cast|hurt|ko|guard|defend|skill|rage|group|heavy)[a-z0-9-]*$/i, '')))];
export const YAMA_ACTIONS = ALL_ACTIONS.filter(a => ['atk', 'fire', 'flameCharge', 'windFan', 'rage', 'valkyrieSpear', 'cooldownClock', 'hypno', 'ice'].includes(a));
/** actions that hurt nobody (no blow to hear) */
export const NOT_A_BLOW = Object.freeze(['defend', 'flee', 'tea', 'health', 'holyWater', 'healthLarge', 'holyWaterLarge', 'food', 'crew:boon', 'mercySeal', 'lotusSanctuary', 'letterDelivered']);

/** rows: { who, move, sheet, fx, synth } */
export function moveTable() {
  const rows = [];
  const add = (who, move, opts) => rows.push({ who, move, sheet:opts.sheet ?? '', ...blowSound(opts) });
    const named = a => ['laborJudgment', 'shadowCleaver', 'karmaFracture', 'copperInferno'].includes(a) ? a : null;
  // Yama, every zone's blade: his plain blow and his battle powers ('roar' and 'mirror' belong to the interrogation room)
  for (const z of ZONE_KEYS) for (const a of YAMA_ACTIONS) add('yama ' + z, a, { recipe:recipeFor(a, { zone:z, dmg:40 }), sheet:'yama:' + z });
  // the team (crew of every zone, the Gate Guard included): plain strike, own special, own trained skill
  const own = { taan:['crew:taan', 'laborJudgment'], plerng:['crew:plerng', 'copperInferno'], dam:['crew:dam', 'shadowCleaver'], kan:['crew:kan', 'karmaFracture', 'eyeAwaitingPermission'],
    guard:['guard', 'crew:guard', 'abyssGatebreaker', 'gatekeeperStand'], boon:[], nira:[] };
  for (const z of ZONE_KEYS) for (const [k, list] of Object.entries(own)) for (const a of ['strike', ...list, 'teamJudgment']) {
    const sheet = teamPoseKey(`crew:${z}:${k}`, 'attack');
    add(`${z} ${k}`, a, { move:named(a), recipe:recipeFor(a, { zone:z, dmg:40 }), sheet });
  }
  add('team (closing wave)', 'teamJudgment', { move:'teamJudgment', sheet:'yama:th' });
  // lamp helpers: their plain strike and their move
  for (const k of SUMMONER_KEYS) {
    const sheet = summonAttack(k)?.sheet;
    add('helper ' + k, 'helper:attack', { recipe:recipeFor('helper:attack', {}), sheet });
    add('helper ' + k, 'helper:move', { move:k, sheet });
  }
  // bosses and their named moves (the Colosseum included), then the small foes
  const bossMoves = { ...BOSS_SKILLS, ...Object.fromEntries(BOUTS.map(b => ['col-s' + b.n, [{ id:'colMove' + b.n }]])) };
  bossMoves['copied voice'] = [Z4S_VOICE_MOVE]; bossMoves.lupin = [Z4L_MOVE];
  for (const [who, list] of Object.entries(bossMoves)) for (const m of list) add('boss ' + who, m.id, { move:m.id, recipe:'foe_ult', ours:false });
  for (const [who, list] of Object.entries(CROWD_SKILLS)) for (const m of list) add('small foe ' + who, m.id, { move:m.id, recipe:m.noCard ? 'foe_wail' : 'foe_ult', ours:false });
  for (const sheet of catalogSheets().filter(k => k.startsWith('foe:') || k.startsWith('boss:')))
    add('foe / boss drawing', 'plain blow', { recipe:'foe_claw_s', sheet, ours:false });
  return rows;
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  console.log('| who | move | drawing | recorded kind | otherwise (kept / stand-in) |\n|---|---|---|---|---|');
  for (const r of moveTable()) console.log(`| ${r.who} | ${r.move} | ${r.sheet || '-'} | ${r.fx || '-'} | ${r.fx ? '(' + r.synth + ')' : r.synth} |`);
}
