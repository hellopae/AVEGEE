import { revisedImageUrl } from './asset-preload.js?v=yama-live-20261015';
import {getLang,t} from './i18n.js';
import {canteenBuilt,canteenState,canteenActive,canFeedActor,canOrderCanteenMeal} from './canteen.js';
import {CREW_POWER,guardName,ITEMS} from './data.js';
import {actorStanding} from './actor-recovery.js';
import {WORKER_MODES,WORKER_RULES,workerHireCost,workerHireWhy,workerSheet,zoneWorkers} from './workers.js';
import {PLERNG_WARRANT_FOOD} from './interrogation.js';
import {MEDKIT,medkitCount,canUseMedkit,needsMedkit} from './medkit.js';   // B1 round 2: the medicine-box button
import {bossGuideCombatant,bossGuideFollowing} from './boss-guides.js';
import {foremanStarving} from './foreman.js';   // QUEST-DAM-B: a hungry Dam stops the foreman's work and waits for a rice ball (the same words a hungry worker shows)
import { tx, txName, txf } from './story-en.js';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pct=v=>Math.max(0,Math.min(100,Math.round(Number.isFinite(v)?v:100)));
export function teamStatus(g,a,worker=false){
 const hp=pct(a.morale),hunger=pct(worker&&a.supplyRest?0:a.hunger);
 let duty='ว่าง';
 if(worker){
  const j=a.job;
  duty=a.eatOrder?'ไปกินที่โรงอาหาร':a.teaRest?'พักศาลาน้ำชา':a.supplyRest?'รอข้าวปั้น':a.mode==='rest'||a.resting||a.recovering?'นั่งพัก':j?.kind==='escort'?'รับส่งวิญญาณ':j?.kind==='cook'?'พ่อครัว':j?.kind==='food'?(j.phase==='pickup'?'รับอาหาร':'แจกอาหาร'):j?.kind==='gather'?(j.phase==='sell'?'นำของไปขาย':j.material==='dabShards'?'เก็บเศษดาบ':'เก็บกิ่งงิ้ว'):j?.kind==='build'?'ช่วยสร้างอาคาร':j?.kind==='repair'?'ช่วยซ่อมอาคาร':'รอรับงาน';
 }else{
  const st=g.stations.find(s=>s.def.k===(a.buildK||a.at));
  duty=a.eatOrder?'ไปกินที่โรงอาหาร':a.teaRest?'พักศาลาน้ำชา':!actorStanding(a)?'พักฟื้น':a.escort?'รับส่งวิญญาณ':a.buildK?(st?.repair?'ซ่อม/ตรวจงาน':'สร้าง/ตรวจงาน'):a.at?'คุม '+(st?.def.name||'สถานี'):a.cook?'พ่อครัวโรงอาหาร':a.k==='dam'&&foremanStarving(g)?'รอข้าวปั้น':a.reader?'ดูแลสำนวน':a.k==='guard'?'เฝ้าประตู':a.k==='plerng'&&g.food<PLERNG_WARRANT_FOOD?'ว่าง · รอเสบียง':'ว่าง';   // FB2-v3: same rule the warrant picker uses (Plerng needs 2 food per warrant)
 }
 return {hp,hunger,duty,starved:hunger===0,busy:worker?!!(a.eatOrder||a.job||a.resting||a.mode==='rest'||a.supplyRest||a.teaRest):!!(a.eatOrder||!actorStanding(a)||a.at||a.buildK||a.escort||a.cook)};
}
export function teamMembers(g){return [...(g.workers?.()||[]).map(a=>({a,worker:true})),...g.crew.filter(a=>!a.self).map(a=>({a,worker:false})),...(g.guard?[{a:{...g.guard,name:g.guard.name||guardName(g.zone,getLang())},worker:false}]:[])];}
const portrait=(a,worker,art)=>worker?`<span class="team-face worker-face" style="background-image:url('${esc(workerSheet(a.homeZone))}')"></span>`:`<img class="team-face" src="${esc(art(a))}" alt="">`;
// T1: the town HUD shows HP as the green ring round the picture and ONE gold hunger bar under it (the manage dialog keeps both bars via bars())
const ring=(s,face)=>`<span class="hp-ring" style="--hp:${s.hp}">${face}</span>`;
const hungerLabel=()=>getLang()==='en'?'Fullness':'ความอิ่ม';
const hungerBar=(s)=>`<span class="team-meter hunger" role="meter" aria-label="${hungerLabel()}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${s.hunger}"><i style="width:${s.hunger}%"></i></span>`;
const bars=(s)=>`<span class="team-meter hp" role="meter" aria-label="HP" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${s.hp}"><i style="width:${s.hp}%"></i></span>${hungerBar(s)}`;
// Q3: คนงานหนึ่งแถว · ยมทูต(+ผู้เฝ้า)อีกแถว — เดิมเรียง 5 คอลัมน์ต่อกันเป็นสายเดียว คนงานคนที่ 6 ล้นลงไปแถวยมทูตและแถวสุดท้ายถูกตัดทิ้ง
export function teamHudRows(g){const all=teamMembers(g);return [all.filter(m=>m.worker),all.filter(m=>!m.worker)];}
// Keep references to the actors being healed. A waiting or departed guide is not a companion.
export function travelCompanions(g){
 const en=getLang()==='en', nira=g.crewOf?.('nira'), guide=bossGuideCombatant(g);
 const members=[];
 if(nira)members.push({a:nira,kind:'nira',name:en?'Nira':'นิรา'});
 if(guide){
  const [kind,name]={th:['yomathat',en?'Yomathat':'ยมทัต'],asia:['musashi',en?'Musashi':guide.name],west:['home67','HOME-67']}[guide.homeZone];
  members.push({a:guide,kind,name});
 }
 return members;
}
const travelStatus=a=>({hp:pct(a.morale),hunger:pct(a.hunger)});
// Only translate the generated part of a worker name. Keep serials and custom names.
export function displayName(name){
 const match=/^(อสูรผู้ช่วย|โอนิผู้ช่วย|อิมป์ผู้ช่วย|ไซเบอร์อสูร)( [0-9]+)$/.exec(name);
 return match?tx(match[1])+match[2]:txName(name);
}
const modeLabel=(key,label)=>getLang()==='en'&&key==='auto'?'Auto':getLang()==='en'&&key==='gather'?'Gather & sell':tx(label);
const displayDuty=duty=>duty?.startsWith('คุม ')?tx('คุม ')+tx(duty.slice(4)):tx(duty);
export function teamHudHtml(g,art,{travel=false}={}){
 const rows=travel?[travelCompanions(g)]:teamHudRows(g);
 if(travel&&!rows[0].length)return '';
 const cols=Math.max(travel?1:5,...rows.map(r=>r.length));
 const member=({a,worker,name=a.name})=>{
  const s=travel?travelStatus(a):teamStatus(g,a,worker), shown=displayName(name), duty=s.duty&&displayDuty(s.duty);
  const label=esc(`${shown} · HP ${s.hp}/100 · ${hungerLabel()} ${s.hunger}/100${duty?' · '+duty:''}`);
  return `<button type="button" class="team-member${s.busy?' is-busy':''}${s.starved?' is-starved':''}" data-team-actor="${esc(a.id)}"${travel?' data-hud="team"':''} aria-label="${label}" title="${label}">${ring(s,portrait(a,worker,art))}<b>${esc(shown)}</b>${hungerBar(s)}${duty?`<small>${esc(duty)}</small>`:''}</button>`;
 };
 const tools=travel?`<button type="button" class="dungeon-team-button" data-hud="team" data-team-manage>${getLang()==='en'?'Manage team':'จัดทีม'}</button>`
   :`<button type="button" data-team-food aria-label="${getLang()==='en'?'Food packs: '+Math.round(g.food):`เสบียงกลาง ${Math.round(g.food)} ห่อ`}"><img src="img/item-food.webp" alt=""><b>${Math.round(g.food)}</b></button><button type="button" data-team-manage>${tx('จัดทีม')}</button>`;
 return `<div class="team-hud-tools">${tools}</div><div class="team-hud-roster" role="group" aria-label="${travel?(getLang()==='en'?'Travel party':'ทีมเดินทาง'):tx('ทีมประจำโซน')}" style="--cols:${cols};--cols-sm:${Math.min(cols,6)}">${rows.map(row=>row.length?`<div class="team-hud-row">${row.map(member).join('')}</div>`:'').join('')}</div>`;
}

export function travelHeroHtml(g,src){
 const hp=pct(100*g.hp/g.hpMax),mp=pct(100*g.mp/g.mpMax);
 return `<span class="hud-ava-row">${ring({hp},icon(src))}
  <span class="hud-rank-stars" aria-hidden="true">${[1,2,3].map(level=>`<i class="rk-star${g.level>=level?' on':''}">★</i>`).join('')}</span></span>
  <span class="hud-hpbar mp" title="${esc(t('battle.mp'))}"><i style="width:${mp}%"></i></span><small>${esc(t('hud.heroName'))}</small>`;
}

export function pavilionVitalHtml(kind,name,src){
 return `<div class="pavilion-vital" data-pavilion-vital="${kind}">
  ${ring({hp:0},icon(src))}
  ${kind==='yama'?'<span class="hud-hpbar mp"><i></i></span>':''}
  <b>${esc(name)}</b><small></small></div>`;
}

export function personnelDialogHtml(active, firstLabel, secondLabel, combat, workers, label) {
 const tabs=[['combat',firstLabel,combat]];
 if(workers!=null)tabs.push(['workers',secondLabel,workers]);
 return `<div class="personnel-dialog">
 <header class="personnel-header"><div class="personnel-tabs" role="tablist" aria-label="${esc(label)}">
 ${tabs.map(([key,name])=>`<button type="button" role="tab" id="personnel-tab-${key}" aria-controls="personnel-panel-${key}" aria-selected="${key===active}" tabindex="${key===active?0:-1}" data-personnel-tab="${key}">${esc(name)}</button>`).join('')}
 </div><button type="button" class="personnel-close" data-close aria-label="${esc(t('common.close'))}"><img src="img/ui/icon-close.webp?v=dr1b1-icons" alt=""></button></header>
 ${tabs.map(([key,,body])=>`<section class="personnel-panel" id="personnel-panel-${key}" role="tabpanel" aria-labelledby="personnel-tab-${key}" ${key!==active?'hidden':''}>${body}</section>`).join('')}
 </div>`;
}

export function bindPersonnelTabs(root, onSelect) {
 const tabs=[...root.querySelectorAll('[data-personnel-tab]')];
 const select=tab=>{
  for (const button of tabs) {
   const selected=button===tab;
   button.tabIndex=selected?0:-1;
   button.setAttribute('aria-selected',String(selected));
   root.querySelector('#'+button.getAttribute('aria-controls')).hidden=!selected;
  }
  onSelect(tab.dataset.personnelTab);
  tab.focus();
  root.scrollTop=0;
 };
 for (const [i,tab] of tabs.entries()) {
  tab.onclick=()=>select(tab);
  tab.onkeydown=e=>{
   const target={ArrowLeft:tabs.at(i-1),ArrowRight:tabs[(i+1)%tabs.length],Home:tabs[0],End:tabs.at(-1)}[e.key];
   if (target){e.preventDefault();select(target);}
  };
 }
}

const done=()=>`<button class="personnel-confirm gold" type="button" data-close>${tx('เสร็จแล้ว')}</button>`;
const footer=()=>`<footer class="personnel-footer">${done()}</footer>`;
const icon=(src)=>`<img src="${esc(revisedImageUrl(src))}" alt="">`;
const lock=()=>'<span class="personnel-lock" aria-hidden="true"></span>';
const workerPortrait=a=>`<img class="personnel-worker-portrait" src="img/workers/worker-${esc(a.homeZone)}-rest-v1.webp" alt="">`;
const wages=()=>getLang()==='en'?`Wages: ${WORKER_RULES.wage} karma coins per ${WORKER_RULES.wageEvery} terms · ${WORKER_RULES.food} food packs per term`:`ค่าจ้าง ${WORKER_RULES.wage} เบี้ยกรรม / ${WORKER_RULES.wageEvery} วาระทำงาน · เสบียง ${WORKER_RULES.food} ห่อ / วาระ`;
const stock=g=>`<div class="personnel-stock" aria-label="${getLang()==='en'?'Food packs: '+Math.floor(g.food):`เสบียงกลาง ${Math.floor(g.food)} ห่อ`}">${icon('img/item-food.webp')}<b>${Math.floor(g.food)}</b></div>`;

function travelTeamHtml(g,art){
 const en=getLang()==='en',title=en?'Travel party':'จัดทีมเดินทาง';
 const meals=Math.floor(g.food)+(canteenActive(g)?canteenState(g).meals:0);
 const cards=travelCompanions(g).map(({a,name})=>{
  const s=travelStatus(a),id=a.guestGuide?a.id:'nira';
  const care=['food','health','healthLarge'].map(k=>{
   const count=k==='food'?meals:g.inventory[k]||0;
   const available=g.canGiveBorderItem(a,k);
   const label=esc(`${t(ITEMS[k].nameKey)} ×${count} · ${name}`);
   return `<button type="button" data-border-actor="${esc(id)}" data-border-medicine="${k}" title="${label}" aria-label="${label}" ${available?'':'disabled'}>${icon('img/'+ITEMS[k].img+'.webp')}<b>×${count}</b></button>`;
  }).join('');
  return `<article class="personnel-member" data-team-card="${esc(a.id)}">
    ${ring(s,portrait(a,false,art))}
    <div class="personnel-member-copy"><h3>${esc(name)}</h3>${bars(s)}
    <div class="personnel-readings">HP ${s.hp}/100 · ${hungerLabel()} ${s.hunger}/100</div>
    <div class="personnel-care">${care}</div></div></article>`;
 }).join('');
 const body=`<div class="personnel-roster">${cards}</div><footer class="personnel-footer"><button class="personnel-confirm gold" type="button" data-close>${en?'Done':'เสร็จแล้ว'}</button></footer>`;
 return personnelDialogHtml('combat',title,null,body,null,title);
}

// FB8 MN1 (owner 23 Dec, menu1): each zone's guard stands in the last slot as tall as the helpers beside him (hat to feet, weapons not
// counted).  Painted bounds of each guard drawing as fractions of its square: left, right, top of the BODY, bottom.  `flip` turns him
// to face left (owner: Guan Yu); his blade rises above the body and is allowed to leave the slot, never cut.
export const GUARD_LINEUP = Object.freeze({
  th:{l:.172,r:.81,t:.006,b:.997}, asia:{l:.208,r:.837,t:.278,b:1,flip:true,blade:.096},
  west:{l:.365,r:.932,t:.059,b:.973}, cyberhell:{l:.314,r:.773,t:.059,b:.973},
});
// a helper's body in the same slot: the picture is as wide as the slot, scaled 1.15, and stands .092 slot-widths above its floor
const SLOT_BODY=.998*1.15, SLOT_FOOT=.092, SLOT_TALL=4/3;
/** CSS of the guard picture inside his slot; `reach` = how far (slot widths) anything of his rises above the slot */
export function guardLineupFit(zone){
  const f=GUARD_LINEUP[zone]||GUARD_LINEUP.th, size=SLOT_BODY/(f.b-f.t), bottom=SLOT_FOOT-(1-f.b)*size;
  const centre=(f.l+f.r)/2, left=.5-(f.flip?1-centre:centre)*size;
  const reach=f.blade==null?0:Math.max(0,SLOT_FOOT+(f.b-f.blade)*size-SLOT_TALL);
  const pct=v=>(v*100).toFixed(1)+'%';
  return {size,left,bottom,reach,style:`--guard-size:${pct(size)};--guard-left:${pct(left)};--guard-bottom:${pct(bottom/SLOT_TALL)};--guard-flip:${f.flip?-1:1}`};
}

export function teamManageHtml(g,art,selected='',active='combat',{stand=art,ability=()=>'',travel=false,frontier=null}={}){
 if(travel)return travelTeamHtml(g,art);
 const [workers,regional]=teamHudRows(g),tea=g.stations.some(s=>s.def.k==='tea'&&!s.build&&!s.repair);
 const fixed=frontier?.forcedTeam,final=!frontier&&g.finalTeamSelection?.();
 const party=fixed?['nira']:frontier?g.frontierOf().team:(final?g.party?.finalMembers:g.party?.members)||[];
 const max=fixed?1:g.partyMax();
 const order=['taan','nira','plerng','boon','dam','kan','guard'];
 const rank=a=>{const i=order.indexOf(a.k);return i<0?order.length:i;};
 const eligible=({a})=>{
  if(!frontier)return true;
  if(fixed)return a.k==='nira'||(a.k==='guard'&&actorStanding(a));
  return actorStanding(a);
 };
 const reapers=final
  ?[...g.finalTeamCandidates().map(a=>({a,worker:false})),...regional.filter(({a})=>a.k==='guard')]
  :regional.filter(eligible).sort((a,b)=>rank(a.a)-rank(b.a));
 // B1 round 2 (owner 4 Dec): the escort guide (a guest, not on the roster) has his own card here while he walks with the team, so he can be given a medicine box too
 const guideActor=!frontier&&!final&&bossGuideFollowing(g)?bossGuideCombatant(g):null;
 if(guideActor)reapers.push({a:guideActor,worker:false});
 const guard=reapers.find(({a})=>a.k==='guard')?.a;
 const memberKey=a=>final?a.id:a.k;
 const inParty=a=>party.includes(memberKey(a));
 const slots=Array.from({length:max},(_,i)=>{
  const a=reapers.find(({a})=>a.k!=='guard'&&memberKey(a)===party[i])?.a;
  return a?`<div class="personnel-slot" aria-label="${esc(displayName(a.name))}">${icon(stand(a)||art(a))}</div>`
    :`<div class="personnel-slot is-empty" aria-label="${esc(t('frontier.empty'))}"></div>`;
 });
 const fit=guard&&!final?guardLineupFit(guard.homeZone||g.zone):null;
 if(fit)slots.push(`<div class="personnel-slot is-guard" style="${fit.style}" aria-label="${esc(txName(guard.name))}">${icon(stand(guard)||art(guard))}</div>`);
 const renderCard=({a,worker})=>{
  const s=teamStatus(g,a,worker),isGuard=a.k==='guard',isGuide=!!a.guestGuide,picked=!isGuide&&inParty(a);
  const why=final&&!isGuard?g.finalTeamWhy(a):'';
  const canRest=worker?tea&&!a.teaRest:tea&&!(frontier&&(picked||isGuard))&&!a.reader&&actorStanding(a)&&(s.hp<100||s.hunger<100);
  return `<article class="personnel-member${a.id===selected?' is-selected':''}" data-team-card="${esc(a.id)}">
   <div class="personnel-portrait${picked&&!worker&&!isGuard?' is-picked':''}${isGuard&&GUARD_LINEUP[a.homeZone||g.zone]?.flip?' is-turned':''}">
   ${worker?workerPortrait(a):icon(art(a))}${worker?'':`<span class="personnel-duty-tag">${esc(displayDuty(s.duty))}</span>`}</div>
   <div class="personnel-member-copy"><h3>${esc(displayName(a.name))}</h3>${bars(s)}
   <div class="personnel-readings">HP ${s.hp}/100<br>${tx('ความอิ่ม')} ${s.hunger}/100</div>
   ${worker?`<label class="personnel-duty">${tx('หน้าที่')} <select data-team-mode="${esc(a.id)}" title="${esc(tx(WORKER_MODES[a.mode]))}">${Object.entries(WORKER_MODES).map(([key,label])=>`<option value="${key}" ${key===a.mode?'selected':''} title="${esc(tx(label))}">${esc(modeLabel(key,label))}</option>`).join('')}</select></label><small>${esc(displayDuty(s.duty))}</small>`
   :`<p class="personnel-ability">${CREW_POWER[a.k]?.icon?icon(CREW_POWER[a.k].icon):''}${esc(tx(ability(a)))}</p>`}
   <div class="personnel-care">
    ${worker||!needsMedkit(a)?'':`<button data-team-medkit="${esc(a.id)}" aria-label="${tx('ใช้กล่องยา')} ${esc(displayName(a.name))}" title="${medkitCount(g)>0?(getLang()==='en'?`Medkit (${medkitCount(g)} left) · Restore all HP`:`กล่องยา (เหลือ ${medkitCount(g)}) · เติมเลือดเต็ม`):tx('ไม่มีกล่องยาในกระเป๋า')}" ${canUseMedkit(g,a.id)?'':'disabled'}>${icon('img/item-health.webp')}</button>`}
    ${isGuide?'':`<button data-team-feed="${esc(a.id)}" aria-label="${tx('ให้ข้าวปั้น')} ${esc(displayName(a.name))}" title="${tx('ให้ข้าวปั้น')}" ${canFeedActor(g,a.id)?'':'disabled'}>${icon('img/item-food.webp')}</button>
    <button data-team-rest="${esc(a.id)}" aria-label="${tx('พักศาลาน้ำชา')} ${esc(displayName(a.name))}" title="${tx('พักศาลาน้ำชา')}" ${canRest?'':'disabled'}>${icon('img/st-tea.webp')}</button>
    <button class="personnel-secondary" data-team-eat="${esc(a.id)}" ${canOrderCanteenMeal(g,a.id)?'':'disabled hidden'}>${tx('ไปกินที่โรงอาหาร')}</button>`}
   </div>
   ${worker?`<button class="personnel-secondary" data-team-dismiss="${esc(a.id)}">${tx('เลิกจ้าง')}</button>`:isGuide?`<b class="personnel-guard-status">${tx('ผู้นำทาง · เดินไปกับทีม')}</b>`:isGuard?`<b class="personnel-guard-status">${g.guardActive?.()?tx('พร้อมช่วยรบ'):tx('เฝ้าประตู')}</b>`:
   fixed?'':`<button class="personnel-pill${picked?'':' gold'}" data-team-party="${esc(memberKey(a))}" aria-pressed="${picked}" ${!picked&&(party.length>=max||why)?'disabled':''} title="${esc(tx(why))}">${picked?tx('ออกจากทีมต่อสู้'):tx('เข้าทีมต่อสู้')}</button>`}
   </div></article>`;
 };
 const event=frontier?.event;
 const intro=frontier&&!event?`<div class="personnel-intro personnel-intro-action">
   <div><strong>${esc(tx(g.zoneDef().name))} · ${esc(t('frontier.wave',{wave:(g.frontierOf().clears||0)+1}))}</strong>
   <div>${esc(t('frontier.loot'))}</div></div>
   <div class="personnel-event-actions">
     ${frontier.fromWalk?'':`<button data-close data-frontier-back>${esc(t('event.frontierBreach.back'))}</button>`}
     <button class="gold" data-frontier-start ${!frontier.fromWalk&&!party.length?'disabled':''}>${esc(t(frontier.fromWalk?'frontier.resume':'frontier.enter'))}</button>
   </div>
 </div>`:event?`<div class="personnel-intro personnel-intro-action">
   <div><strong>${esc(event.title[getLang()]||event.title.th)} · ${esc(t('event.frontierBreach.wave',{wave:1,total:event.waves.length}))}</strong>
   <div>${esc(t('event.frontierBreach.reward',{coin:event.reward.coin}))}</div></div>
   <div class="personnel-event-actions"><button data-close data-frontier-back>${esc(t('event.frontierBreach.back'))}</button>
   <button class="gold" data-frontier-start ${!party.length&&event.k==='frontierBreach'?'disabled':''}>${esc(t('event.frontierBreach.start'))}</button></div>
 </div>${fixed?frontier.fixedInfo():''}`:`<div class="personnel-intro personnel-intro-action"><p>${tx('จัดทีมต่อสู้ เพื่อเตรียมรับมือศัตรูที่กำลังมาถึง')}</p>${done()}</div>`;
 const combat=`${intro}
 <div class="personnel-lineup" style="--lineup-columns:${Math.max(4,slots.length)};--lineup-reach:${(fit?.reach||0).toFixed(3)}">${slots.join('')}</div>
 <div class="personnel-roster">${reapers.map(renderCard).join('')}</div>`;
 if(frontier){
  const label=fixed?frontier.fixedLabel():`${t('event.frontierBreach.team')} ${party.length}/${max}`;
  return personnelDialogHtml('combat',label,null,combat,null,label);
 }
 const staff=`<div class="personnel-intro"><p>${tx('กำหนดหน้าที่ของคนงานในโซนนี้')}</p><p>${wages()}</p>${stock(g)}
 ${canteenBuilt(g)?`<small>${esc(txf('อาหารพร้อมเสิร์ฟ {count} ชุด',{count:canteenState(g).meals}))}</small>`:''}</div>
 <div class="personnel-grid worker-manage-grid">${workers.map(renderCard).join('')}
 ${Array.from({length:Math.max(0,WORKER_RULES.capacity-workers.length)},(_,i)=>`<div class="personnel-worker-empty" aria-label="${esc(txf('ช่องคนงาน {slot} ยังไม่ได้จ้าง',{slot:workers.length+i+1}))}">${lock()}</div>`).join('')}</div>${footer()}`;
 return personnelDialogHtml(active,`${tx('ทีมต่อสู้')} ${party.length}/${max}`,`${tx('ทีมคนงาน')} ${workers.length}/${WORKER_RULES.capacity}`,combat,staff,tx('จัดทีม'));
}

export function hireWorkerCardsHtml(g) {
 const workers=zoneWorkers(g),why=workerHireWhy(g),cost=workerHireCost(g);
 const cards=workers.map(a=>`<article class="personnel-recruit-card">
  <div class="personnel-recruit-identity"><div class="personnel-portrait">${workerPortrait(a)}</div><h3>${esc(displayName(a.name))}</h3></div>
  <div class="personnel-recruit-details"><p><b class="personnel-role-label">${tx('หน้าที่')}</b> <span class="personnel-role">${esc(tx(WORKER_MODES[a.mode]))}</span></p>
  <p>${tx('ค่าจ้าง')} ${icon('img/ui/icon-coin.webp?v=dr1b1-icons')} ${WORKER_RULES.wage} / ${WORKER_RULES.wageEvery} ${tx('วาระ')}</p>
  <p>${icon('img/item-food.webp')} ${WORKER_RULES.food} ${tx('ห่อ / วาระ')}</p></div>
  <div class="personnel-recruit-action"><span class="personnel-pill">${tx('จ้างแล้ว')}</span></div></article>`);
 for(let i=workers.length;i<WORKER_RULES.capacity;i++){
  const next=i===workers.length,reason=next?why:'จ้างผู้ช่วยช่องก่อนหน้าก่อน';
  cards.push(`<article class="personnel-recruit-card personnel-recruit-empty">
   ${lock()}<h3>${tx('อสูรผู้ช่วย')} ${i+1}</h3>
   <div class="personnel-recruit-action"><span class="personnel-price">${icon('img/ui/icon-coin.webp?v=dr1b1-icons')} ${cost+(i-workers.length)*WORKER_RULES.hireExtra}</span>
   <button type="button" class="personnel-pill gold" ${next?'data-hire-worker':''} ${reason?'disabled':''} title="${esc(tx(reason))}">${tx('จ้าง')}</button></div>
   ${next&&why?`<small class="personnel-hire-reason">${esc(tx(why))}</small>`:''}</article>`);
 }
 return `<div class="personnel-intro"><p>${tx('สมุดบันทึกของนิรา สำหรับจ้างคนงานมาช่วย')}</p></div><div class="personnel-grid">${cards.join('')}</div>${footer()}`;
}
