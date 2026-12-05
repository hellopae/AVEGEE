// Follow the first Western siege, including Van Helsing's guest turn and the hypnosis wave.
import { simulate } from './sim-balance2.mjs';

const count = Number(process.argv[2] ?? 100);
const seedStart = Number(process.argv[3] ?? 62000);
if (!Number.isSafeInteger(count) || count < 1 || !Number.isSafeInteger(seedStart) ||
    !Number.isSafeInteger(seedStart + count)) throw Error('Use a positive trial count and a safe seed range');

const rows = [];
for (const team of [['taan', 'nira'], ['taan', 'nira', 'dam'], ['taan', 'nira', 'dam', 'boon']]) {
  for (const [moves, useLamp] of [[false, false], [true, false], [true, true]]) {
    const samples = Array.from({ length: count }, (_, i) => simulate({
      zone: 'west', kind: 'breach', level: 4, size: 1 + team.length, team, moves, teamJudgment: true,
      useLamp, summonWave: 5, seed: seedStart + i,
    }));
    const wins = samples.filter(battle => battle.result === 'win');
    rows.push({
      team, moves, useLamp,
      wins: wins.length, winRate: 100 * wins.length / count,
      reachedValdric: samples.filter(battle => battle.wave === 5).length,
      summoned: samples.filter(battle => battle.summoned > 0).length,
      timeouts: samples.filter(battle => battle.result === 'timeout').length,
      meanRounds: +(samples.reduce((total, battle) => total + battle.rounds, 0) / count).toFixed(2),
      meanHeroHpWon: wins.length ? +(wins.reduce((total, battle) => total + battle.heroHp, 0) / wins.length).toFixed(2) : null,
    });
  }
}
console.log(JSON.stringify({ count, seedStart, rows }, null, 2));
