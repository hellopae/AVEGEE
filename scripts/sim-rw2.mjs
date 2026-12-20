// Seeded pre-Akura fight. Compare the same parties with and without trained moves.
import { simulate } from './sim-balance2.mjs';

const samples = 500, eventKey = 'asiaOrochi';
for (const moves of [false, true]) for (const size of [3, 4, 5]) {
  for (const weapon of [null, 'fafuen', 'chain']) {
    const runs = Array.from({ length:samples }, (_, i) =>
      simulate({ zone:'asia', kind:'event', eventKey, size, moves, weapon, seed:30000 + i }));
    const wins = runs.filter(r => r.result === 'win');
    const count = id => wins.filter(r => r.used[id]).length;
    console.log(JSON.stringify({ size, moves, weapon, samples, wins:wins.length,
      winPct:+(100 * wins.length / samples).toFixed(1), timeouts:runs.filter(r => r.result === 'timeout').length,
      winsWithMaul:count('eightFang'), winsWithSweep:count('eightTailSweep'), winsWithDeluge:count('serpentDeluge'),
      winsWithAllThree:wins.filter(r => Object.keys(r.used).length === 3).length }));
  }
}
