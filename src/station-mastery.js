// Permanent rewards. Crew morale stays a percentage so existing saves, work and rest
// keep their meaning; combat displays and spends the corresponding hit points.
import {ensureMagic,LAMP_MAX_SLOTS} from './lamp.js';

export const MAX_DRILL_RANK=10;
export const drillRank=(g,k)=>Math.min(MAX_DRILL_RANK,Math.max(0,Math.trunc(Number(g.stationDrills?.[k]))||0));
export const allyHpMax=g=>100+5*drillRank(g,'lan');
export const allyHp=(g,actor)=>(actor.morale??100)*allyHpMax(g)/100;
export const moralePoints=(g,hp)=>hp*100/allyHpMax(g);
export function drillStatus(g,k){
  if(k==='krajok'){
    const l=ensureMagic(g).lamp;
    if(!l.owned)return 'ต้องมีตะเกียงวิเศษก่อน / Obtain the magic lamp first';
    if(l.level>=LAMP_MAX_SLOTS)return 'ตะเกียงเลเวลสูงสุด / Lamp fully upgraded';
    if(l.towers[g.zone])return 'ฝึกผ่านที่หอแห่งนี้แล้ว / Tower cleared';
  }else if(drillRank(g,k)>=MAX_DRILL_RANK)return 'ฝึกถึงขั้นสูงสุด / Mastered';
  return '';
}
export function awardDrill(g,k){
  if(!['lan','lokan','sawan','krajok'].includes(k)||drillStatus(g,k))return '';
  if(k==='krajok'){
    const l=ensureMagic(g).lamp;
    l.level++;l.towers[g.zone]=true;
    return 'วิหารสว่างครบแล้ว · ตะเกียงวิเศษ Lv '+l.level+' / Temple lit · Lamp Lv '+l.level;
  }
  const next=drillRank(g,k)+1;
  (g.stationDrills||={})[k]=next;
  if(k==='sawan'){g.mpMax+=3;g.mp=Math.min(g.mpMax,g.mp+3);return 'ยามา Max MP +3 · '+g.mpMax+' MP';}
  if(k==='lan'){g.hpMax+=5;g.hp=Math.min(g.hpMax,g.hp+5);return 'Max HP +5 ทั้งทีม / Party · ยามา '+g.hpMax+' · พวกพ้อง '+allyHpMax(g);}
  return 'ประสานพิพากษา Lv '+(next+1)+' · ความแรง / Power +'+(next*5)+'%';
}
