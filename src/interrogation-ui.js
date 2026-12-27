import {tx,txf,txName} from './story-en.js';
// Public courtroom presentation only. Never inspect hidden case facts or judge a preview.
import { traitForKeeper, CLUE_HOLDER } from './interrogation.js';
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeColor=color=>/^#[\da-f]{3,8}$/i.test(color||'')?color:'#d4a355';

// The admission template still needs its {d} when looked up. Never replace the saved deed.
export const formatAdmission=(template,deed)=>txf(template,{d:tx(deed)});

export function mountInterrogationStyles(){
  if(typeof document==='undefined'||document.getElementById('interrogation-role-styles'))return;
  const link=document.createElement('link');link.id='interrogation-role-styles';link.rel='stylesheet';
  link.href=new URL('./interrogation-ui.css?v=20261112-fb12b-fb12-spirit-poses-fb3t3-en1',import.meta.url).href;document.head.appendChild(link);
}

/** P2: the trait lives on the spirit's name tag — icon first (never colour alone), colour second. */
export function spiritNameHtml(trait,name){
  name=txName(name);
  const label=trait?txf('ลักษณะ: {trait}', {trait:tx(trait.label)}):'';
  return `<span class="nm spirit-name${/^[\x20-\x7e]{23,}$/.test(name)?' is-long':''}"${trait?` data-spirit-trait="${esc(trait.key)}" style="--trait-color:${safeColor(trait.color)}" aria-label="${esc(`${name} · ${label}`)}" title="${esc(label)}"`:''}>${trait?`<span class="trait-symbol" aria-hidden="true">${esc(trait.icon)}</span>`:''}<span class="spirit-name-text">${esc(name)}</span></span>`;
}

export function keeperCurrentJob(game,keeper){
  if(!keeper)return '';
  if(keeper.morale<=0||keeper.teaRest)return tx('พักฟื้น');
  if(keeper.escort)return tx('กำลังนำส่งวิญญาณ');
  if(keeper.buildK){const station=game.stations?.find(st=>st.def.k===keeper.buildK);return txf(station?.repair?'กำลังซ่อม {station}':'กำลังสร้าง {station}',{station:tx(station?.def.name||'อาคาร')});}
  if(keeper.at){const station=game.stations?.find(st=>st.def.k===keeper.at);return txf('ประจำ {station}', {station:tx(station?.def.name||'สถานี')});}
  return tx('ว่าง · รอรับเวร');
}

/** FB2-v3: why a keeper card in the warrant picker is greyed out. It used to say a bare "ไม่ว่าง" even when the team page said the same person was
 *  "ว่าง" (Plerng needs 2 food per warrant, and a station that already holds souls only takes its own keeper) — now it names the real reason.
 *  `role` = game.keeperTrialInfo(...), `stationKeeper` = the keeper tied to the chosen station (null when it is empty), `why` = the full blocking text. */
export function keeperBlockLabel(game,c,{role=null,stationKeeper=null,why=''}={}){
  if(role?.available===false)return tx(String(role.why||why||'รับหมายนี้ไม่ได้').split(' · ')[0]);
  if(stationKeeper&&stationKeeper.k!==c.k)return txf('สถานีนี้ต้องให้{name}คุม', {name:txName(stationKeeper.name)});
  if(c.morale<=0||c.teaRest||c.escort||c.buildK||c.at)return keeperCurrentJob(game,c);
  return tx(String(why||'รับหมายนี้ไม่ได้').split(' · ')[0]);
}

/** Public suitability only: colour describes behaviour, never guilt. */
export function keeperSuitText(keeper){
  const suit=traitForKeeper(keeper.k),color={concealing:'ม่วง',resisting:'แดง',accepting:'เขียว'}[suit?.key];
  return color?tx(txf('วิญญาณสี{color}',{color:tx(color)})):tx('ไม่ผูกกับสีวิญญาณ');
}
export function keeperCaseGuideHtml(game,soul,stationKey,actors,artOf=()=>''){
  // FB2-15: one card per keeper with his portrait, laid out in a wrapping grid so the wide handbook page has no empty right half
  return `<section class="guide-card keeper-case-guide"><h3>${esc(tx('พลังและต้นทุนผู้คุม'))}</h3><div class="keeper-guide-grid">${actors.map(c=>{
    const role=game.keeperTrialInfo?.(soul,c,stationKey),art=artOf(c);
    return `<article>${art?`<img class="keeper-guide-portrait" src="${esc(art)}" alt="" loading="lazy" onerror="this.remove()">`:''}<div><h4>${esc(txName(c.name||c.k))}</h4><p>${esc(keeperSuitText(c))}<br>${esc(txf('แรง {force} · ระเบียบ {order} · ปัญญา {wisdom} · เมตตา {mercy}',{force:c.raeng,order:c.rabiab,wisdom:c.panya,mercy:c.metta}))}</p><p>${esc(tx('ผลดี:'))} ${esc(tx(role?.benefit||'คุมงานตามปกติ'))}<br>${esc(tx('ต้นทุน:'))} ${esc(tx(role?.cost||'ไม่มี'))}</p></div></article>`;
  }).join('')}</div></section>`;
}

/** Compact keeper picker for the interrogation page (the long explanations live in the handbook: keeperTeamGuide). */
export function keeperBarHtml(game,soul,selected,stationKey,artOf=()=>''){
  const candidates=(game.crew||[]).filter(c=>!c.reader&&!c.self);
  const workers=game.workers?.()||[],busy=workers.filter(w=>w.job).length;
  const notes=[];
  const chips=candidates.map(c=>{
    const info=game.keeperTrialInfo?.(soul,c,stationKey)||{};
    const block=stationKey?game.assignBlock?.(soul.id,stationKey,c.k):null;
    const why=tx(block?.text||info.why||(block?'ยังรับหมายนี้ไม่ได้':''));
    const ok=info.available!==false&&!block,on=c.k===selected?.k,match=!!info.matching,suit=traitForKeeper(c.k);
    const name=txName(c.name), matchLabel=match?tx('เหมาะกับลักษณะนี้'):'';
    if(why)notes.push(`${name}: ${why}`);
    const tip=[name,matchLabel,tx(info.benefit),info.cost?txf('ภาระ: {cost}',{cost:tx(info.cost)}):'',why].filter(Boolean).join(' · ');
    return `<button type="button" class="keeper-chip${match?' is-trait-match':''}${on?' is-selected':''}" data-keeper-role="${esc(c.k)}" data-pickkey="cr" data-k="${esc(c.k)}"
      ${suit?`style="--trait-color:${safeColor(suit.color)}"`:''} ${ok?'':'disabled'} aria-pressed="${on}" title="${esc(tip)}"
      aria-label="${esc(`${name}${match?' · '+matchLabel:''}${why?' · '+why:''}`)}">
      ${artOf(c)?`<img src="${esc(artOf(c))}" alt="">`:''}<b>${esc(txName(c.name||c.k))}</b>${suit?`<span class="keeper-chip-suit" aria-hidden="true">${esc(suit.icon)}</span>`:''}</button>`;
  }).join('');
  return `<section class="hud-card keeper-bar" aria-label="${esc(tx('เลือกผู้คุม'))}"><h4>${esc(tx('เลือกผู้คุม'))} <small>${esc(tx('ดูผลดีและต้นทุนในคู่มือ'))}</small></h4>
    <div class="keeper-bar-row" role="group">${chips||`<p class="hint">${esc(tx('ยังไม่มียมทูตในสังกัด'))}</p>`}</div>
    <p class="worker-impact">${esc(txf('อสูรผู้ช่วยในโซน {total} คน · มีงานแล้ว {busy} คน · ว่าง {free} คน',{total:workers.length,busy,free:workers.length-busy}))}</p>
    ${notes.length?`<small class="keeper-role-why">${esc(notes.join(' · '))}</small>`:''}</section>`;
}

/** Texts by Rae; {who} = the zone's file examiner. Prices come from game.kanClueCost(); disabled reasons come from game.kanClueWhy() (the fuller original set). */
export const KAN_BUTTON_COPY=Object.freeze({
  label:'ช่วยเปิดความจริง',
  ariaLabel:'ช่วยเปิดความจริง · {who}เปิดข้อเท็จจริง 1 ประเด็น',
  tipLine1:'{who}ช่วยเปิดข้อเท็จจริงที่ยังซ่อนอยู่ 1 ประเด็น อาจเป็นข้อกล่าวหา เหตุบรรเทาโทษ บุญที่แต่งขึ้น หรือความลับของคดี',
  tipPriceMp:'ใช้พลังเวท {mp} · กำลังใจ{who} {morale} · พักพลัง {cooldownSeconds} วินาที',
  tipPriceInsight:'ใช้เบาะแสที่สะสม 1 ประเด็น · กำลังใจ{who} {morale} · พักพลัง {cooldownSeconds} วินาที',
});
export const KAN_BUTTON_COPY_EN=Object.freeze({
  label:'Reveal the truth',
  ariaLabel:'Reveal the truth · {who} opens 1 fact',
  tipLine1:'{who} opens 1 fact that is still hidden: a charge, a mitigating cause, an invented merit or the secret of the case',
  tipPriceMp:"Costs {mp} MP · {who}'s morale {morale} · rest {cooldownSeconds} seconds",
  tipPriceInsight:"Uses 1 saved clue · {who}'s morale {morale} · rest {cooldownSeconds} seconds",
});
/** The button's words with this zone's examiner in them (กานต์ / ซาโตริ / ซิบิล / ไซเฟอร์). */
export function kanButtonCopy(zone,lang='th'){
  const en=lang==='en',who=(CLUE_HOLDER[zone]||CLUE_HOLDER.th)[en?1:0];
  return Object.fromEntries(Object.entries(en?KAN_BUTTON_COPY_EN:KAN_BUTTON_COPY).map(([k,v])=>[k,v.replaceAll('{who}',who)]));
}
const fill=(text,v)=>text.replace(/\{(\w+)\}/g,(_,k)=>v[k]);
/** Round Kan icon beside Yama; only exists once Kan is hired. Pressing it does exactly what the old box button did. */
export function kanOrbHtml(game,soul,src='',result='',lang='th'){
  if(!game.kanClueWhy)return '';
  if(game.crewOf&&!game.crewOf('kan'))return '';
  return renderClue(clueDisplay(game,soul,lang),src,result);
}

function clueDisplay(game,soul,lang){
  const why=tx(game.kanClueWhy(soul)),cost=game.kanClueCost?.()||{mp:4,morale:4,cooldownSeconds:30};
  const copy=kanButtonCopy(game.zone,lang);
  const price=fill(cost.insight?copy.tipPriceInsight:copy.tipPriceMp,cost);
  return {why,copy,price};
}

// Keep the same button and focus as the countdown and availability change.
export function refreshClueButton(button,game,soul,lang){
  const {why,copy,price}=clueDisplay(game,soul,lang);
  const orb=button.closest('[data-kan-orb]');
  if(!orb)return;
  const title=[copy.tipLine1,price,why].filter(Boolean).join('\n');
  if(button.title===title && button.disabled===!!why)return;
  button.title=title;
  button.disabled=!!why;
  button.setAttribute('aria-label',copy.ariaLabel+(why?' · '+why:''));
  orb.classList.toggle('is-off',!!why);
  const note=orb.querySelector('[data-kan-clue-why]');
  note.textContent=why;
  note.hidden=!why;
  orb.querySelector('#kan-orb-tip').innerHTML=title.split('\n').map(esc).join('<br>');
}

function renderClue({why,copy,price},src,result){
  return `<div class="kan-orb${why?' is-off':''}" data-kan-orb>
    <button type="button" class="kan-orb-btn" data-kan-clue ${why?'disabled':''} aria-label="${esc(copy.ariaLabel+(why?' · '+why:''))}" aria-describedby="kan-orb-tip" title="${esc(copy.tipLine1+'\n'+price+(why?'\n'+why:''))}">${src?`<img src="${esc(src)}" alt="" onerror="this.remove()">`:'🔮'}</button>
    <b class="kan-orb-label">${esc(copy.label)}</b>
    <small class="keeper-role-why kan-orb-why" data-kan-clue-why ${why?'':'hidden'}>${esc(why)}</small>
    <span class="kan-orb-tip" id="kan-orb-tip" role="tooltip">${esc(copy.tipLine1)}<br>${esc(price)}${why?`<br>${esc(why)}`:''}</span>
    ${result?`<span class="sr-only" role="status">${esc(tx(result))}</span>`:''}</div>`;
}

export function bindKanClue(root,game,soul,onReveal){
  const button=root.querySelector('[data-kan-clue]');if(!button)return;
  button.onclick=()=>{
    if(game.kanClueWhy(soul))return;
    const clue=game.kanRevealClue(soul);if(clue)onReveal(clue);
  };
}

export function teamReportsHtml(game,limit=5){
  const reports=(game.teamReports||[]).filter(r=>!r.zone||r.zone===game.zone).slice(0,limit);
  if(!reports.length)return '';
  const unread=reports.filter(r=>!r.seen).length;
  return `<details class="team-reports" ${unread?'open':''}><summary>${esc(tx('รายงานผลงานทีม'))}${unread?esc(txf(' · ใหม่ {count}',{count:unread})):''}</summary>
    <p class="team-report-note">${esc(tx('ผลหลังงานเสร็จ ไม่ตัดสินคดีหรือลงโทษซ้ำ'))}</p>${reports.map(r=>`<article data-team-report="${esc(r.id)}" class="team-report${r.seen?' is-seen':''}">
      <b>${esc(txName(r.keeperName))} · ${esc(txName(r.soulName))}</b><p>${esc(tx(r.summary))}</p>
      ${r.benefits?.length?`<ul>${r.benefits.map(line=>`<li>${esc(tx(line))}</li>`).join('')}</ul>`:`<small>${esc(tx('ไม่มีโบนัสเพิ่มเติมจากทีม'))}</small>`}
      ${r.seen?'':`<button type="button" data-team-report-ack="${esc(r.id)}">${esc(tx('อ่านแล้ว'))}</button>`}</article>`).join('')}</details>`;
}

export function bindTeamReports(root,game,onChange){
  root.querySelectorAll('[data-team-report-ack]').forEach(button=>button.onclick=()=>{
    const report=game.teamReports?.find(r=>String(r.id)===button.dataset.teamReportAck);
    if(report&&game.acknowledgeTeamReport(report.id))onChange?.();
  });
}

/** UI dismissal is deliberately separate from judgment, payment and sanctions. */
export function onceFeedbackDismiss(onDismiss){
  let done=false;
  return ()=>{if(done)return false;done=true;onDismiss();return true;};
}

export {pressReaction} from './interrogation.js';
