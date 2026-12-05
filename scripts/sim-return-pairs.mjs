// Exercise both waves of each A7 return battle with the mandatory expedition team.
import { SIGNAL_KEYS } from '../src/signal-arc.js';
import { simulate } from './sim-balance2.mjs';

const count = Number(process.argv[2] ?? 100);
if (!Number.isSafeInteger(count) || count < 1) throw Error('Trials per scenario must be a positive integer');

const seedStart = Number(process.argv[3] ?? 42000);
if (!Number.isSafeInteger(seedStart) || !Number.isSafeInteger(seedStart + count)) throw Error('Seed range must use safe integers');
const rows = [];
for (const zone of ['west', 'asia', 'th']) {
  for (const level of [4, 5]) {
    for (const signalChoice of ['rush', 'call']) {
      for (const [moves, useLamp] of [[false, false], [false, true], [true, false], [true, true]]) {
        const scenario = { zone, level, signalChoice, moves, useLamp };
        const battles = Array.from({ length: count }, (_, i) => simulate({
          ...scenario,
          seed: seedStart + i,
          kind: 'event',
          eventKey: SIGNAL_KEYS[zone],
          size: 3,
          team: ['nira', 'guard'],
          teamJudgment: true,
          fullBreach: true,
        }));
        const wins = battles.filter(battle => battle.result === 'win');
        const mean = (samples, key) => samples.length
          ? +(samples.reduce((total, battle) => total + battle[key], 0) / samples.length).toFixed(2)
          : null;
        rows.push({
          ...scenario,
          wins: wins.length,
          winRate: +(100 * wins.length / count).toFixed(1),
          summoned: battles.filter(battle => battle.summoned > 0).length,
          timeouts: battles.filter(battle => battle.result === 'timeout').length,
          meanRounds: mean(battles, 'rounds'),
          meanBossRoundsWon: mean(wins, 'bossRounds'),
          meanHeroHpWon: mean(wins, 'heroHp'),
        });
      }
    }
  }
}
console.log(JSON.stringify({ count, seedStart, rows }, null, 2));
