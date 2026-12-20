// Compare matched seeds via the production command queue. No historical report writes.
import { simulate } from './sim-balance2.mjs';
const runs = Number(process.argv[2] || 1000);
const encounters = [
  { zone:'th', kind:'boss', size:3 },
  { zone:'th', kind:'boss', moves:true },
  { zone:'th', kind:'challenge', fullBreach:true },
  { zone:'asia', kind:'frontier' },
];
console.log('| Encounter | Style | Sword | Win % | Swings | Commands | End HP | Extra crits (total) |');
console.log('|---|---|---|---:|---:|---:|---:|---:|');
for (const encounter of encounters) for (const attackStyle of ['melee','mixed','magic']) {
  for (const weapon of [null,'fafuen','fang']) {
    let wins=0, swings=0, commands=0, hp=0, extra=0;
    for (let i=0; i<runs; i++) {
      const r=simulate({afterWanthong:true,size:4,moves:false,...encounter,weapon,attackStyle,seed:30000+i});
      if (r.result==='timeout') throw Error('timeout');
      wins+=Number(r.result==='win');
      swings+=r.swings; commands+=r.commands; hp+=r.heroHp; extra+=r.extraCrit;
    }
    const mean=n=>(n/runs).toFixed(2);
    console.log('| '+[encounter.moves?'boss 4 trained':encounter.kind,attackStyle,weapon||'base',mean(100*wins),mean(swings),mean(commands),mean(hp),extra].join(' | ')+' |');
  }
}
