// Permanent rewards. Crew morale stays a percentage so existing saves, work and rest
// keep their meaning; combat displays and spends the corresponding hit points.
import {ensureMagic,LAMP_MAX_SLOTS} from './lamp.js';

export const MAX_DRILL_RANK=10;
export const drillRank=(g,k)=>Math.min(MAX_DRILL_RANK,Math.max(0,Math.trunc(Number(g.stationDrills?.[k]))||0));
export const allyHpMax=g=>100+5*drillRank(g,'lan');
export const allyHp=(g,actor)=>(actor.morale??100)*allyHpMax(g)/100;
export const moralePoints=(g,hp)=>hp*100/allyHpMax(g);
export const itemRewardText='ห่อเสบียง ×1 / Supply pack ×1';
export const zoneClaimed=(g,key)=>g.zoneRewards?.[g.zone]?.[key]===true;
export function recordZoneWin(g,key){
  const zones=g.zoneRewards||={};
  (zones[g.zone]||={})[key]=true;
}
export function giveReplayItem(g){
  g.inventory.food=(g.inventory.food||0)+1;
  return itemRewardText;
}
// Older builds saved totals without the zones. Preserve earned stats and count the
// current zone first, followed by earlier zones for which the save has enough wins.
export function loadZoneRewards(d){
  if(d.zoneRewards)return structuredClone(d.zoneRewards);
  const zones=['th','asia','west','cyberhell'],index=zones.indexOf(d.zone||'th');
  const visited=zones.slice(0,index+1).reverse(), result={};
  const ranks={...d.stationDrills,attack:(d.training?.shared?.['global:yama']?.level||1)-1,
    fire:Math.max(0,...Object.values(d.fireControl?.actors||{}).map(a=>a.level||0))};
  for(const key of ['lan','sawan','lokan','attack','fire']){
    for(const zone of visited.slice(0,Math.max(0,ranks[key]||0)))(result[zone]||={})[key]=true;
  }
  return result;
}
export function drillStatus(g,k){
  if(k==='krajok'){
    const l=ensureMagic(g).lamp;
    if(!l.owned)return 'ต้องมีตะเกียงวิเศษก่อน / Obtain the magic lamp first';
    if(l.level>=LAMP_MAX_SLOTS)return 'ตะเกียงเลเวลสูงสุด / Lamp fully upgraded';
    if(l.towers[g.zone])return 'ฝึกผ่านที่หอแห่งนี้แล้ว / Tower cleared';
  }
  return '';
}
export function awardDrill(g,k){
  if(!['lan','lokan','sawan','krajok'].includes(k)||drillStatus(g,k))return '';
  if(k==='krajok'){
    const l=ensureMagic(g).lamp;
    l.level++;l.towers[g.zone]=true;
    return 'วิหารสว่างครบแล้ว · ตะเกียงวิเศษ Lv '+l.level+' / Temple lit · Lamp Lv '+l.level;
  }
  if(zoneClaimed(g,k)||drillRank(g,k)>=MAX_DRILL_RANK)return giveReplayItem(g);
  recordZoneWin(g,k);
  const next=drillRank(g,k)+1;
  (g.stationDrills||={})[k]=next;
  if(k==='sawan'){g.mpMax+=3;g.mp=Math.min(g.mpMax,g.mp+3);return 'ยามา Max MP +3 · '+g.mpMax+' MP';}
  if(k==='lan'){g.hpMax+=5;g.hp=Math.min(g.hpMax,g.hp+5);return 'Max HP +5 ทั้งทีม / Party · ยามา '+g.hpMax+' · พวกพ้อง '+allyHpMax(g);}
  return 'ประสานพิพากษา Lv '+(next+1)+' · ความแรง / Power +'+(next*5)+'%';
}

export function saveDrillWin(g,k){
  const before={hp:g.hp,hpMax:g.hpMax,mp:g.mp,mpMax:g.mpMax,stationDrills:{...g.stationDrills},
    zoneRewards:structuredClone(g.zoneRewards),inventory:{...g.inventory},magic:structuredClone(g.magic)};
  const prize=awardDrill(g,k);
  if(prize&&!g.save()){
    Object.assign(g,before);
    return {prize:'',message:'บันทึกไม่สำเร็จ · กรุณาลองอีกครั้ง / Could not save reward'};
  }
  return {prize,message:prize};
}
