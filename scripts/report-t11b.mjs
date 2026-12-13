// Run from the repository root. Only encounter-balance.js differs between the
// paired runs. Load the original module in memory without touching the checkout.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { registerHooks } from 'node:module';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const baseline = '5ed624124115f363894202861e949206ad3d74b6';
const balance = new URL('../src/encounter-balance.js', import.meta.url);
const output = new URL('../docs/balance/2026-12-13-t11b/results.json', import.meta.url);
const original = process.argv[2] === '--original';
if (original) {
  const source = execFileSync('git', ['show', baseline+':src/encounter-balance.js'], {encoding:'utf8'});
  registerHooks({
    load(url, context, next) {
      if (url === balance.href) return {format:'module',source,shortCircuit:true};
      return next(url,context);
    },
  });
}
const {scenarios,measure,seedStarts,blockSize,count} = await import('./sim-t11b.mjs');
const rows = scenarios();
if (original) {
  process.stdout.write(JSON.stringify(rows.map(row => measure(row))));
} else {
  assert.ok(count >= 48);
  const before = JSON.parse(execFileSync(process.execPath,[fileURLToPath(import.meta.url),'--original']));
  assert.equal(before.length,rows.length);
  const results = rows.map((row,i) => {
    const {zone,id,level,target,noCombo} = row;
    const after = measure(row);
    const {team,size} = after;
    assert.deepEqual(team,before[i].team);
    assert.equal(size,before[i].size);
    const stats = ({team,size,...data}) => data;
    const inBand = v => !target || (v.rate >= target[0] && v.rate <= target[1]);
    if (!target) assert.deepEqual(after,before[i]);
    else if (!inBand(after)) {
      console.warn('Outside target',zone,id,team,after.rate);
      process.exitCode = 1;
    }
    return {zone,id,level,team,scalingSize:size,...(noCombo ? {noCombo} : {}),target,
      before:stats(before[i]),after:stats(after)};
  });
  writeFileSync(output,JSON.stringify({baseline,seedStarts,blockSize,count,rows:results},null,2)+'\n');
  console.log(results.length+' rows × '+count+' seeds × 2');
}
