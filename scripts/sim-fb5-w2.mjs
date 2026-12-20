// Paired first attempts. Each finale encounter starts fresh, as in sim-final-event.
import { WEAPON_OF_ZONE } from '../src/data.js';
import { simulate, finalEncounters, zones } from './sim-balance2.mjs';

const runs = Number(process.argv[2] || 1000);
const cases = [];
function add(zone, eventKey, sizes, team, kind='event', encounter) {
  for (const size of sizes) cases.push({zone, eventKey, size, team, kind, encounter});
}
for (const key of ['westDevaTest','westJorm','Severin'])
  add('west',key,[3,5],undefined,key==='Severin'?'boss':'event');
// setup counts permanent members. HOME-67 joins these encounters as a guest.
for (const key of ['colS9','colS10']) add('west',key,[2],['nira']);
for (const key of ['cyberBreach','cyberSala']) add('cyberhell',key,[3],['nira','guard']);
add('cyberhell','cyberSignal',[3,5,7]);
for (const zone of ['west','asia','th'])
  add(zone,'signal'+zone[0].toUpperCase()+zone.slice(1),[3],['nira','guard']);
for (const id of finalEncounters.filter(id=>id!=='minion:4'))
  add('cyberhell',id,[3,5,7],undefined,'final',id);
for (const [index,zone] of zones.entries())
  add(zone,'challenge',[3,5,7].filter(n=>n<=index+4),undefined,'challenge');

for (const [i,scenario] of cases.entries()) {
  if (i % Number(process.env.PARTS || 1) !== Number(process.env.PART || 0)) continue;
  const {zone,eventKey:key,kind,size}=scenario;
  const late = zone==='cyberhell'||key.startsWith('signal')||kind==='challenge';
  const swords=[null,'fafuen','lokishade',...(late?['lumen']:[]),'fang','chain','cane'];
  if(late && key!=='cyberBreach')swords.push('trojan');
  for (const weapon of swords) {
    if (kind==='challenge' && weapon===WEAPON_OF_ZONE[zone]) continue;
    const sum={win:0,rounds:0,heroHp:0,swings:0,procs:0,weaponHeal:0,healthUsed:0};
    for (let j=0;j<runs;j++) {
      const r=simulate({...scenario,afterWanthong:zone==='th'&&kind==='challenge',level:late?5:4,
        moves:true,attackStyle:'mixed',fullBreach:true,weapon,seed:30000+j});
      if(r.result==='timeout') throw Error(key);
      r.win=r.result==='win'?100:0;
      for(const k in sum)sum[k]+=r[k];
    }
    const mean=Object.fromEntries(Object.entries(sum).map(([k,v])=>[k,+(v/runs).toFixed(3)]));
    console.log(JSON.stringify({zone,key,size:size+Number(key.startsWith('col')||key==='cyberBreach'),weapon:weapon||'base',runs,...mean}));
  }
}
