import {QUESTS,questState,questTarget,questsPaused,questUnlocked,questHandoffNeed} from './side-quests.js';
import {QUEST_CASES} from './quest-cases.js';
import {featherObjective} from './feather-quest.js';

import {getLang} from './i18n.js';
import {txName} from './story-en.js';

export function handoffText(need){
  return getLang()==='en' ? `Hire ${txName(need.name)} in ${txName(need.zoneName)} before making the delivery.` : need.text;
}
export function questObjective(q,state,target) {
  if(q.feather)return featherObjective(state);   // QUEST-DAM-B: Rae's four tracker lines
  if(getLang()==='en'){
    const name=txName(target.name);
    if(q.kin)return state.step===1 ? `Deliver the message to ${name} and ask for a reply.` : `Take the reply back to ${name} to finish the quest.`;
    const file=txName(QUEST_CASES.find(c=>c.k===q.caseId)?.name||q.title);
    if(state.step===1)return `Talk to ${name} to add “${file}” to the queue.`;
    if(state.step===2)return `Judge “${file}” and issue the warrant, then return to ${name}.`;
    if(state.step===3)return `Return to ${name} after the verdict and respond to the request.`;
    return `Give ${name} your answer and collect your reward.`;
  }
  if(q.kin)return state.step===1
    ? `นำคำฝากไปคุยกับ${target.name} เพื่อรับคำตอบ`
    : `นำคำตอบกลับไปให้${target.name} เพื่อปิดภารกิจ`;
  const caseName=QUEST_CASES.find(c=>c.k===q.caseId)?.name||q.title;
  if(state.step===1)return `คุยกับ${target.name} เพื่อเรียกสำนวน “${caseName}” เข้าคิว`;
  if(state.step===2)return `พิจารณาสำนวน “${caseName}” และออกหมายให้เสร็จ แล้วกลับไปหา${target.name}`;
  if(state.step===3)return `กลับไปคุยกับ${target.name} หลังคำตัดสิน เพื่อรับฟังและตอบคำขอ`;
  return `ส่งคำตอบให้${target.name} และรับรางวัลเพื่อปิดภารกิจ`;
}
// Derived journal data only: no initialization, progress writes, or reward side effects.
export function activeQuestEntries(g){
  const paused=questsPaused(g);
  // PART-A: a started quest whose character is not hired (in the zone it points at) is hidden here too, progress untouched
  return QUESTS.filter(q=>{const s=questState(g,q.id);return s.step>0&&!s.done&&questUnlocked(g,q);}).map(q=>{
    const state=questState(g,q.id),target=questTarget(g,q);
    const {zone,npc,name,x,y}=target,need=questHandoffNeed(g,q);
    return {id:q.id,title:q.title,zone,npc,name,x,y,objective:need?handoffText(need):questObjective(q,state,target),paused:!q.kin&&paused};
  });
}
