// Follow the first Western siege, including Van Helsing's guest turn and the hypnosis wave.
import { simulate } from './sim-balance2.mjs';

const count = Number(process.argv[2] ?? 100);
const seedStart = Number(process.argv[3] ?? 62000);
if (!Number.isSafeInteger(count) || count < 1 || !Number.isSafeInteger(seedStart) ||
    !Number.isSafeInteger(seedStart + count)) throw Error('Use a positive trial count and a safe seed range');

const standardTeams = [['taan', 'nira'], ['taan', 'nira', 'dam'], ['taan', 'nira', 'dam', 'boon']];
const tacticalTeams = [['taan', 'nira', 'kan'], ['taan', 'nira', 'kan', 'dam']];
const policies = [
  { useJudgment: false, useStoryPowers: false },
  { useJudgment: false, useStoryPowers: true },
  { useJudgment: true, useStoryPowers: false },
];
const loadouts = [
  { moves: false, useLamp: false },
  { moves: true, useLamp: false },
  { moves: true, useLamp: true },
];
const scenarios = [
  ...standardTeams.flatMap(team => policies.flatMap(policy => loadouts.map(loadout => ({
    team, ...policy, ...loadout, preferAdds: false,
  })))),
  ...tacticalTeams.flatMap(team => [false, true].map(preferAdds => ({
    team, moves: true, useLamp: true, useJudgment: false, useStoryPowers: true, preferAdds,
  }))),
];

const rows = scenarios.map(scenario => {
  const samples = Array.from({ length: count }, (_, i) => simulate({
    ...scenario, zone: 'west', kind: 'breach', level: 4, size: 1 + scenario.team.length,
    teamJudgment: true, summonWave: 5, seed: seedStart + i,
  }));
  const wins = samples.filter(battle => battle.result === 'win');
  const mean = (battles, key) => battles.length
    ? +(battles.reduce((total, battle) => total + battle[key], 0) / battles.length).toFixed(2)
    : null;
  return {
    ...scenario,
    wins: wins.length, winRate: +(100 * wins.length / count).toFixed(2),
    reachedValdric: samples.filter(battle => battle.wave === 5).length,
    summoned: samples.filter(battle => battle.summoned > 0).length,
    timeouts: samples.filter(battle => battle.result === 'timeout').length,
    meanRounds: mean(samples, 'rounds'),
    meanHeroHpWon: mean(wins, 'heroHp'),
  };
});
console.log(JSON.stringify({ count, seedStart, rows }, null, 2));
