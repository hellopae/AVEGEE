// Event logs can come from an older Thai save. Resolve names at display time.
import {authorityOf, DAD, fmtAuthority, guardName, ITEMS} from './data.js';
import {t} from './i18n.js';
import {tx,txName} from './story-en.js';

const heads = {th:'Lord Yama',asia:'Zhao Wen',west:'Halvar',cyberhell:'Nexar'};
const warnings = new Map();
for (const [zone, name] of Object.entries(heads)) {
  warnings.set(fmtAuthority(DAD.warn[0],zone), `${name} glances down from the throne without a word.`);
  warnings.set(fmtAuthority(DAD.warn[1],zone), `${name} rises from the throne. “One more case.” A warning fireball flies your way.`);
  warnings.set(fmtAuthority(DAD.line1,zone), '“I’ve watched you judge three cases now.”');
}
function nameOf(name) {
  for (const zone of Object.keys(heads)) {
    if (authorityOf(zone).title === name) return heads[zone];
    if (guardName(zone) === name) return guardName(zone,'en');
  }
  return txName(name);
}
function itemName(name) {
  const item = Object.values(ITEMS).find(x=>x.name===name);
  return item?.nameKey ? t(item.nameKey) : item?.nameEn || tx(name);
}

export function redWarning(w, zone) {
  const remaining = w.of-w.n;
  const message = remaining === 0 ? 'The branch chief will review your verdicts and punish you in person.'
    : `${remaining} more red verdict${remaining===1?'':'s'} in a row and the branch chief will intervene.`;
  return {
    title:`Red verdict ${w.n}/${w.of} · ${heads[zone] || heads.th}`,
    text:(w.text ? (warnings.get(w.text) || tx(w.text))+'\n\n' : '')+message+'\nA green verdict clears your streak of red verdicts.'
  };
}

// Saved logs join benefits with the same separator used inside some benefits.
function reportDetails(text) {
  return text.split(/ · (?=ระเบียบเมือง |กรรมยามา |วิญญาณเข็ด|กานต์เตรียม|ดำประสาน|ใช้เสบียงเพิ่ม|เปลี่ยนผู้คุม|ไม่รับโบนัสจาก)/).map(line=>tx(line)).join(' · ');
}

const events = [
  [/^🔧 (.+)มาถึง(.+)แล้ว — เริ่มซ่อม$/, (_,who,where)=>`🔧 ${nameOf(who)} has begun repairs at ${tx(where)}.`],
  [/^🔧 ซ่อม(.+)เสร็จแล้ว$/, (_,where)=>`🔧 Repairs complete · ${tx(where)}`],
  [/^🔧 เรียก(?:คนงานเริ่มซ่อม|(.+)มาซ่อม)(.+) — ฟรี ใช้เวลา ([\d.]+) วินาทีหลังถึงไซต์$/, (_,who,where,n)=>`🔧 ${who?nameOf(who):'Workers'} assigned to repair ${tx(where)} · Free · ${n}s after arrival`],
  [/^🔥 (.+)ถูกเผาจนใช้การไม่ได้ — ระเบียบตก 8 · ไล่เปรตแล้วเรียก(คนงาน|ทัณฑ์)มาซ่อม$/, (_,where,who)=>`🔥 Fire disabled ${tx(where)} · Order −8. Drive off the hungry ghost, then send ${who==='คนงาน'?'workers':nameOf(who)} to repair it.`],
  [/^🏗️ อัปเกรด(.+) · (ช่องรับวิญญาณ|ความเร็ว) ขั้น (\d+)$/, (_,where,what,n)=>`🏗️ ${tx(where)} · ${what==='ความเร็ว'?'Speed':'Capacity'} upgraded to level ${n}`],
  [/^🎮 (.+) — ชนะมินิเกม เร่งการทำงานขึ้นขั้น (\d+)$/, (_,where,n)=>`🎮 ${tx(where)} · Minigame won. Speed increased to level ${n}.`],
  [/^🎮 (.+) — ชนะมินิเกม แต่เร่งเต็มขั้นแล้ว$/, (_,where)=>`🎮 ${tx(where)} · Minigame won. Speed is already at maximum.`],
  [/^🎮 (.+) — แพ้มินิเกม ลองใหม่ได้อีกครั้งหลังพักสักครู่$/, (_,where)=>`🎮 ${tx(where)} · Minigame lost. Try again after a short rest.`],
  [/^🔮 หอส่องกรรมเติม(?:MP|พลังเวท)ให้ 5$/, ()=>'🔮 Mirror Tower restored 5 MP.'],
  [/^🕊️ ส่ง(.+)จากตะรางไปประตูสวรรค์ ให้บุญตรวจกรรม$/, (_,who)=>`🕊️ ${nameOf(who)} left the holding cells for a karma check with Boon at Heaven’s Gate.`],
  [/^(.+) บูชาดอกบัวที่ศาลาน้ำชา — กรรมท่าน −([\d.]+) \(เหลือ ([\d.]+)\)$/, (_,icon,cut,left)=>`${icon} Lotus offering at the Tea Pavilion · Your karma −${cut} (${left} remaining)`],
  [/^🍵 ยามาปลุกนิราที่ศาลาน้ำชา นิราลุกขึ้นเดินกลับไปทำงาน$/, ()=>'🍵 Yama woke Nira at the Tea Pavilion. She got up and walked back to work.'],
  [/^หมดแรงในการต่อสู้ — กลับไปพักที่ศาลาน้ำชา$/, ()=>'Exhausted from battle. Rest at the Tea Pavilion.'],
  [/^รายงานทีม #(\d+) · (.+?) · (.+)$/, (_,id,keeper,details)=>`Team report #${id} · ${nameOf(keeper)} · ${reportDetails(details)}`],
  [/^⭐⭐⭐⭐⭐ ห้าดาว! \((\d+) ครั้งแล้ว\) \+60 เบี้ยกรรม(?: · กรรมท่าน −([\d.]+))?( · กรรมท่านสูงเกินกว่าที่พ่อจะคืนบารมีให้)?$/, (_,count,cut,blocked)=>`⭐⭐⭐⭐⭐ Five stars! Total ${count} · +60 Karma coins`+(cut?` · Your karma −${cut}`:'')+(blocked?' · Your karma is too high for Father to restore HP.':'')],
  [/^🔒 (.+)รับทัณฑ์ครบแล้ว — ส่งเข้าตะรางรอการสำนึก$/, (_,who)=>`🔒 ${nameOf(who)} has served the sentence and will reflect in jail.`],
  [/^(การส่งตัว|ทัณฑ์)ของ (.+) ครบวาระแล้ว · \+([\d.]+) เบี้ยกรรม(?: \(.+? \+([\d.]+) .+?\))?$/, (_,type,who,n,bonus)=>`${type==='ทัณฑ์'?'Sentence':'Transfer'} complete · ${nameOf(who)} · +${n} Karma coins`+(bonus?` (match bonus +${bonus} coins)`:'')],
  [/^↩️ (.+)ยังไม่สำนึกหลัง (\d+) วาระ — ถูกส่งกลับเข้าคิวก่อนเกิดใหม่ \(เดิมสำนวน #(\d+)\)$/, (_,who,n,id)=>`↩️ ${nameOf(who)} showed no remorse after ${n} terms. Back in the queue before rebirth (original case #${id}).`],
  [/^📜 ตรวจการรอบที่ (\d+) — ผ่าน \(ระเบียบ (\d+) · คะแนนเฉลี่ย ([\d.]+)\) \+150 เบี้ย$/, (_,n,order,avg)=>`📜 Inspection ${n} passed · Order ${order} · Average score ${avg} · +150 coins`],
  [/^📜 ตรวจการ — ไม่ผ่าน \(ระเบียบ (\d+) · คะแนนเฉลี่ย ([\d.]+)\) ระเบียบถูกหัก 10$/, (_,order,avg)=>`📜 Inspection failed · Order ${order} · Average score ${avg} · Order −10`],
  [/^🏗️ สั่งสร้าง(.+) — เข้าคิวรอช่างว่าง$/, (_,where)=>`🏗️ ${tx(where)} queued for the next available builder`],
  [/^🏗️ สั่งสร้าง(.+) — (.+)กำลังเดินไปเริ่มงาน$/, (_,where,who)=>`🏗️ ${nameOf(who)} is on the way to build ${tx(where)}.`],
  [/^🔨 (.+)มาถึง(.+)แล้ว — เริ่มลงมือก่อสร้าง$/, (_,who,where)=>`🔨 ${nameOf(who)} has started building ${tx(where)}.`],
  [/^🏗️ สร้าง(.+)เสร็จแล้ว$/, (_,where)=>`🏗️ Construction complete · ${tx(where)}`],
  [/^🔎 (.+)เฉลยเอง · ไม่ต้องสะกดจิต ไม่เสียกรรม$/, (_,who)=>`🔎 ${nameOf(who)} revealed the truth voluntarily · No hypnosis or karma cost`],
  [/^วิญญาณเข้าคิว — (.+) \(สำนวน #(\d+)\)$/, (_,who,id)=>`Soul joined the queue · ${nameOf(who)} (case #${id})`],
  [/^📁 สำนวนมีชื่อเข้าคิว — (.+) \((.+)\)$/, (_,file,who)=>`📁 New case · ${tx(file)} (${nameOf(who)})`],
  [/^⚖️ สำนวน #(\d+) หนา\u200b?ผิดปกติ — นิราวางไว้แล้วไม่พูดอะไร$/, (_,id)=>`⚖️ Case #${id} is unusually thick. Nira puts it down without a word.`],
  [/^🔓 ปลดล็อก(.+) — สร้างได้แล้ว$/, (_,station)=>`🔓 You can now build ${tx(station)}.`],
  [/^ขัง(.+) \(สำนวน #(\d+)\) ไว้ในตะรางก่อน — ค่าข้าว ([\d.]+) เบี้ยต่อวาระ$/, (_,who,id,n)=>`${nameOf(who)} (case #${id}) is in jail. Food costs ${n} coins per turn.`],
  [/^🔓 เบิกตัว(.+)ออกจากตะรางมาขึ้นแท่น$/, (_,who)=>`🔓 ${nameOf(who)} brought from jail to the bench`],
  [/^ให้(.+)ขึ้นแทน — สำนวน #(\d+) เลื่อนไปท้ายคิว$/, (_,who,id)=>`${nameOf(who)} is next. Case #${id} moved to the back of the queue.`],
  [/^🔒 ตะรางขังอยู่ (\d+) ดวง — ค่าข้าว ([\d.]+) เบี้ยต่อวาระ$/, (_,n,cost)=>`🔒 Souls in jail · ${n} · Food costs ${cost} coins per turn`],
  [/^(.+) รับสำนวน #(\d+) เข้า(.+) · วาระ (\d+)(?: \(คุมอยู่ (\d+) ดวง\))?$/, (_,who,id,station,n,total)=>`${nameOf(who)} took case #${id} to ${tx(station)} · Intensity ${n}`+(total?` · Souls supervised ${total}`:'')],
  [/^คำตัดสิน #(\d+) — ธรรม (\d+) · เข็ด (\d+) · รวม (\d+)$/, (_,id,a,b,c)=>`Verdict #${id} · Justice ${a} · Deterrence ${b} · Total ${c}`],
  [/^⚠️ (.+) \(คำตัดสินแดง (\d+\/\d+)\)$/, (_,line,n)=>`⚠️ ${warnings.get(line) || tx(line)} (red verdict ${n})`],
  [/^🔥 (.+)ปล่อยลูกไฟลงมาเตือน — บารมีเหลือ (\d+)$/, (_,who,n)=>`🔥 ${nameOf(who)} sent a warning fireball · ${n} HP remaining`],
  [/^\s*↳ เกินกรรมไป (\d+) วาระ · กรรมตกที่ท่าน \+([\d.]+)$/, (_,n,k)=>`↳ Excess terms · ${n} · Your karma +${k}`],
  [/^🌟 (.+)ขึ้นสวรรค์ — ประตูสวรรค์เปิดรับจากแท่นพิพากษา · \+(\d+) เบี้ยกรรม$/, (_,who,n)=>`🌟 Heaven’s Gate welcomed ${nameOf(who)} straight from the bench · +${n} Karma coins`],
  [/^📜 เปิดโปงความจริงครบ 3 สำนวน — \+90 เบี้ยกรรม และหลักฐานช่วยเตรียมศึกบอสโซนนี้$/, ()=>'📜 Truth uncovered in three cases · +90 Karma coins and evidence for this zone’s boss battle'],
  [/^ซื้อเสบียง (\d+) ห่อ — (\d+) เบี้ยกรรม$/, (_,n,c)=>`Bought ${n} food packs · ${c} Karma coins`],
  [/^🧳 ขาย(.+) ×(\d+) — \+(\d+) เบี้ยกรรม$/, (_,item,n,c)=>`🧳 Sold ${itemName(item)} ×${n} · +${c} Karma coins`],
  [/^🛍️ ซื้อ(.+?)(จากบุญ)? — (\d+) เบี้ยกรรม$/, (_,item,boon,c)=>`🛍️ Bought ${itemName(item)}${boon?' from Boon':''} · ${c} Karma coins`],
  [/^💸 จ่ายค่าแรง(.+) — (\d+) เบี้ยกรรม$/, (_,who,n)=>`💸 Paid ${nameOf(who)} · ${n} Karma coins`],
  [/^🎶 (แต่งกลอนครบสี่ท่า|ลุงแจวฟังเพลงจนจบ) ·?—? ?ได้ (\d+) เบี้ยกรรม ?และ ?ไม้แจวเพลงเรือ$/, (_,what,n)=>`🎶 ${what.startsWith('แต่ง')?'Verses completed at all four piers':'Lung Chaew heard the whole song'} · ${n} Karma coins and the Boat Song Oar`],
  [/^⏳ ระหว่างที่ท่านไม่อยู่ ยมทูตคุมงานต่อ · \+(\d+) เบี้ยกรรม$/, (_,n)=>`⏳ The reapers kept working while you were away · +${n} Karma coins`],
  [/^💾 โหลดเกมที่บันทึกไว้ — วาระที่ (\d+) · ปิดคดีแล้ว (\d+)$/, (_,turn,n)=>`💾 Save loaded · Turn ${turn} · Cases closed ${n}`],
  [/^เดินไป(?:หา)?(.+) — เข้าได้เมื่อยืนใกล้(?:ซุ้มประตู|ทางเข้า)$/, (_,where)=>`Walk to ${tx(where)} and approach the entrance to go in.`],
  [/^เดินไปหา(.+) — ซื้อขายได้เมื่อยืนใกล้$/, (_,who)=>`Walk closer to ${nameOf(who)} to trade.`],
  [/^(.+)อยู่ในจุดที่เดินไปไม่ถึง$/, (_,where)=>`You cannot reach ${tx(where)} on foot.`],
  [/^ตรงนั้นเดินไปไม่ถึง( — ต้องข้ามลาวาหรือแม่น้ำวิญญาณ)?$/, (_,water)=>water?'You cannot walk across lava or the River of Souls.':'You cannot walk there.']
];

export function englishEvent(line) {
  if (typeof line !== 'string' || !/[ก-๛]/.test(line)) return line;
  for (const [pattern,render] of events) {
    const match = line.match(pattern);
    if (match) return render(...match);
  }
  return tx(line);
}

const merchantGreetings = new Map([
  ['มาแล้วหรือท่าน นั่งพักก่อน ควันทองยังไม่หมด','There you are. Sit a while. There’s still some golden smoke left.'],
  ['ข้าซื้อของที่ไม่มีใครอยากเก็บ ขายของที่ทุกคนอยากได้','I buy what nobody wants to keep and sell what everybody wants.'],
  ['ชาร้อน ยาแรง เสบียงอุ่น ท่านเลือกตามใจ ข้าไม่เร่ง','Hot tea, potent medicine, warm provisions. Take your pick. No rush.'],
  ['ของดีมีไม่มาก ใครมาก่อนได้ก่อน วันนี้ท่านมาก่อน','The good stuff goes quickly. First come, first served. Today you’re first.'],
  ['เบี้ยกรรมไม่พอหรือ ไม่เป็นไร ข้ายังอยู่ตรงนี้ ไปหามาใหม่','Short on Karma coins? Go earn a few more. I’ll be right here.'],
  ['ชิ้นนี้ยังเร็วไปสำหรับท่าน เลื่อนขั้นก่อนค่อยมาใหม่','A little early for that one. Come back after your next promotion.']
]);
export const merchantGreeting = line => merchantGreetings.get(line) ?? tx(line);
