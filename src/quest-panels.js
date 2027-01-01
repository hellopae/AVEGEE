import {QUESTS,questState,questTarget,questUnlocked,questsForActor} from './side-quests.js';
import {activeQuestEntries} from './quest-journal.js';
import {ZONES,ITEMS} from './data.js';
import {questRewardPreview} from './quest-rewards.js';
import {COMBAT_SKILLS} from './combat-skills.js';
import {OAR_NOTE,BOATMAN_TEXT} from './boatman.js';
import {Z2_KIN} from './z2-events.js';
import {PETAL_NOTE,PETAL_NOTE_BEFORE,PETAL_NOTE_EN} from './z2b-guanyin.js';
import {Z3_PHANTOM_NOTE} from './z3c-arrival.js';
import {VH_JOURNAL} from './z3c-frontier.js';
import {SEV_JOURNAL} from './z3f-severin.js';
import {Z4C_JOURNAL} from './z4c-cases.js';
import {Z4T_JOURNAL} from './z4d-trojan.js';
import {parseScript,parseRow,scriptLines} from './talk-script.js';
import {tx,txf,txName} from './story-en.js';
import {getLang,t} from './i18n.js';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const html=(th,vars)=>esc(txf(th,vars));
export function questItemName(k){
 const item=ITEMS[k];
 if(getLang()!=='en')return item?.name||k;
 return item?.nameKey?t(item.nameKey):item?.nameEn||txf(item?.name||k);
}
const tiers={easy:'Easy',mid:'Medium',hard:'Hard',veryHard:'Very Hard'};
const zoneName=z=>ZONES.find(x=>x.k===z)?.name||z;
// Journal saves contain Thai prose, older wording or a keepsake localization key.
const journalEnglish = new Map([
  OAR_NOTE, BOATMAN_TEXT.keepsake, Z3_PHANTOM_NOTE, VH_JOURNAL, SEV_JOURNAL,
  ...Object.values(Z4C_JOURNAL), Z4T_JOURNAL, ...Z2_KIN.map(row=>row.reward?.badge)
].filter(row=>row?.th && row.en).map(row=>[row.th,row.en]));
journalEnglish.set(OAR_NOTE.before,OAR_NOTE.en);
journalEnglish.set(PETAL_NOTE,PETAL_NOTE_EN);
journalEnglish.set(PETAL_NOTE_BEFORE,PETAL_NOTE_EN);
export function noteText(note){
  if (/^keepsake\.[\w-]+\.journal$/.test(note)) return t(note);
  return getLang()==='en' ? journalEnglish.get(note) ?? tx(note) : note;
}
// QUEST-REWARDS: one line for the journal — the tier bonus is known in advance, a move not yet learned shows as ???
export function questRewardText(g,q){
 const p=questRewardPreview(g,q);if(!p)return '';
 const parts=[txf('เบี้ยกรรม +{coin}',{coin:p.coin}),...p.items.map(i=>`${questItemName(i.k)} ×${i.n}`)];
 if(p.skill)parts.push(txf('ท่าไม้ตายใหม่ {skill}',{skill:p.skill.known?txf(p.skill.name):'???'}));
 return txf('ระดับ{tier}{fight} · โบนัส {parts} · ยังได้ของตามทางที่เลือกอีก',{
   tier:getLang()==='en'?tiers[p.tier]:p.label,fight:p.fight?txf(' · ต้องสู้ก่อนปิดภารกิจ'):'',parts:parts.join(' · ')
 });
}
// what the closing paid, as plain text (journal of a finished quest)
export function questReceiptText(q,s){
 const r=s?.reward;if(!r)return '';
 const parts=[];
 if(r.coin)parts.push(txf('เบี้ยกรรม {coin}',{coin:(r.coin>0?'+':'')+r.coin}));
 if(r.exp)parts.push(`EXP +${r.exp}`);
 for(const[k,n]of Object.entries(r.items||{}))if(n>0)parts.push(`${questItemName(k)} ×${n}`);
 if(r.skill)parts.push(txf('ท่าไม้ตายใหม่ {skill}',{skill:txf(COMBAT_SKILLS[r.skill]?.name||'')}));
 return parts.join(' · ');
}
export function questOwnerButtonHtml(g,npc){
 const quests=questsForActor(g,npc);if(!quests.length)return '';
 const label=quests.length===1?html('ภารกิจ · {title}',{title:txf(quests[0].title)}):html('ภารกิจ ({count})',{count:quests.length});
 return `<button type="button" class="quest-owner-button" data-quest-owner="${esc(npc)}">${label}</button>`;
}
export function questTrackerHtml(g,selectedId=''){
 const entries=activeQuestEntries(g);if(!entries.length)return '';
 const entry=entries.find(e=>e.id===selectedId)||entries[0];
 return `<div class="quest-tracker-heading"><b>${html('ภารกิจที่กำลังทำ')}</b><span>${entries.length}</span></div>`
   +`<button type="button" data-tracker-entry="${esc(entry.id)}"><strong>${html(entry.title)}</strong><span>${html(entry.paused?'ดำเนินต่อได้หลังเหตุการณ์หลักจบ':entry.objective)}</span>`
   +`<small>${html(zoneName(entry.zone))} · ${esc(txName(entry.name))}</small></button><button type="button" data-tracker-journal>${html('ดูภารกิจทั้งหมด')}</button>`;
}
export function questJournalHtml(g,selectedId=''){
 const active=activeQuestEntries(g),available=QUESTS.filter(q=>questUnlocked(g,q)&&questState(g,q.id).step===0&&!questState(g,q.id).done),done=QUESTS.filter(q=>questState(g,q.id).done);
 const effectiveId=active.some(e=>e.id===selectedId)?selectedId:active[0]?.id;
 const card=(q,status,objective,track=false)=>{
   const target=questTarget(g,q),state=questState(g,q.id);
   const receipt=state.done&&questReceiptText(q,state);
   const text=state.done?(receipt?txf('ได้รับแล้ว: {receipt}',{receipt}):''):questRewardText(g,q);
   const reward=text?`<p class="quest-reward-line">${esc(text)}</p>`:'';
   const tracking=track?`<button type="button" data-track-quest="${esc(q.id)}" aria-pressed="${q.id===effectiveId}">${html(q.id===effectiveId?'กำลังติดตาม':'ติดตาม')}</button>`:'';
   return `<article class="quest-journal-card" data-journal-id="${esc(q.id)}"><h3>${html(q.title)}</h3>`
     +`<p>${html(status)} · ${html(zoneName(target.zone))} · ${esc(txName(target.name))}</p><p>${html(objective)}</p>${reward}`
     +`<div class="row"><button type="button" data-journal-quest="${esc(q.id)}">${html(state.done?'อ่านบันทึก':'ดูรายละเอียด')}</button>${tracking}</div></article>`;
 };
 const notes=g.journalNotes?.length
   ? `<section class="quest-journal-card"><h3>${html('บันทึกเนื้อเรื่อง')}</h3>${g.journalNotes.map(note=>`<p>${esc(noteText(note))}</p>`).join('')}</section>`
   : '';
 const group=(key,list,title,empty,render)=>`<section data-quest-group="${key}"><h3>${html(title,{count:list.length})}</h3>${list.length?list.map(render).join(''):`<p>${html(empty)}</p>`}</section>`;
 return `<section class="quest-book"><h2>${html('ภารกิจ')}</h2><p>${html('รับเรื่องจากเจ้าของภารกิจเมื่อเดินไปคุยด้วย งานที่รับแล้วบันทึกต่อในช่องเซฟเดิม')}</p>${notes}`
   +group('active',active,'กำลังทำ ({count})','ยังไม่มีภารกิจที่รับไว้',e=>card(QUESTS.find(q=>q.id===e.id),e.paused?'พักระหว่างเหตุการณ์หลัก':'รับแล้ว',e.objective,true))
   +group('available',available,'พร้อมให้ไปคุย ({count})','ยังไม่มีเรื่องใหม่ที่พร้อมให้รับ',q=>card(q,'ยังไม่ได้รับ','เดินไปคุยกับเจ้าของภารกิจเพื่อรับเรื่อง'))
   +group('done',done,'เสร็จแล้ว ({count})','ยังไม่มีภารกิจที่ปิดแล้ว',q=>card(q,'เสร็จแล้ว','ปิดเรื่องและรับรางวัลแล้ว'))
   +'</section>';
}

// A rendered conversation can advance exactly one quest step, even if its old callback fires again.
export function createQuestAction(g,id,expectedStep){
 let busy=false,finished=false;
 return choice=>{
  if(busy||finished||questState(g,id).step!==expectedStep)return false;busy=true;
  try{const ok=g.advanceQuest(id,choice);if(ok)finished=true;return ok;}finally{busy=false;}
 };
}

// The quest engine strips branch labels before display. Recover the translated
// reply from that quest only, without changing the choice or the saved script.
export function questLine(q,raw){
 const line=String(raw||'').replace(/\*\*|`/g,'').replace(/\*\([^)]*\)\*/g,'').replace(/ · ผล:.*/g,'');
 if(getLang()!=='en')return line;
 const text=tx(line);
 if(text!==line||!q.kin)return text;
 for(const branch of q.dialogue.flat()){
   // questDialogue removes choice labels, including the parenthesized replies.
   const label=/^(?:\*\*\[.*?\]\*\*\s*→|\([^)]+\))\s*/;
   if(!label.test(branch)||branch.replace(label,'')!==raw)continue;
   const reply=tx(branch);
   if(reply!==branch)return reply.replace(label,'');
 }
 return line;
}

// Stage the original script first so translations never change actors, sides or art.
export function localizedTalkLines(rows,ctx,title,translated=rows.map(row=>tx(row))){
 const script=rows.join('\n');
 const lines=scriptLines(script,ctx,title);
 if(getLang()!=='en')return lines;
 const beats=parseScript(script);
 const copy=new Map(rows.map((row,i)=>[row.trim(),translated[i]]));
 return lines.map((line,i)=>{
   const raw=beats[i].raw, english=copy.get(raw);
   if(!english||english===raw)return line;
   const spoken=parseRow(english);
   return line.speaker==='none'?{...line,text:english}:
     {...line,who:spoken.who||txName(line.who),text:spoken.text};
 });
}
