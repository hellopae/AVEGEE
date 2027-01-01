// Event logs can come from an older Thai save. Resolve names at display time.
import {authorityOf, DAD, fmtAuthority, guardName, guardMoveName, ITEMS, YAMA_FIGHT, ZONES, ZONE_EVENTS} from './data.js';
import {t,getLang} from './i18n.js';
import {BOAT_LINES} from './boatman.js';
import {GUARD_LINES} from './z2b-cerberus.js';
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


const titles = new Map(Object.values(ZONE_EVENTS).flat().map(ev=>[ev.title.th,ev.title.en]));
const eventName = title => titles.get(title) || tx(title);
const fightLines = new Map([
  [YAMA_FIGHT.line1,'“I’ve given you enough chances.”'],
  [YAMA_FIGHT.line3,'“Get up. I’m just getting started.” You can’t rise.'],
  [YAMA_FIGHT.taunt[0],'You strike with all your might. Lord Yama doesn’t flinch.'],
  [YAMA_FIGHT.taunt[1],'Your fireball dies in midair before it can reach him.'],
  [YAMA_FIGHT.taunt[2],'You reach into your bag and remember who gave you everything in it.'],
  [DAD.line3,'“Get up. Read the whole file before you pass judgment.” You barely manage to stand.'],
  ...ZONES.map(z=>[z.bossWin.join(' '),z.bossWin])
]);
// Match legacy Thai announcements to the English line for the same event.
for(const ev of Object.values(ZONE_EVENTS).flat()){
  for(const label of [ev.banner,ev.alert,ev.title]){
    if(label?.th && label.en)fightLines.set(label.th,label.en);
  }
  for(const [key,line] of Object.entries(ev.lines||{})){
    if(ev.linesEn?.[key])fightLines.set(line,ev.linesEn[key]);
  }
  for(const outcome of [ev.win,ev.loseText]){
    if(outcome?.text && outcome.en?.text)fightLines.set(outcome.text,outcome.en.text);
  }
}
for(const [zone,name] of Object.entries(heads)){
  fightLines.set(fmtAuthority(DAD.line2,zone),name+' raises one hand without rising from the throne.');
}
export function punishmentText(text) {
  for(const [zone,name] of Object.entries(heads)){
    if(text===fmtAuthority(DAD.punishText,zone))return `The reapers drag you into the Copper Cauldron in front of everyone. “Keep judging carelessly and this is what awaits you,” says ${name}, returning to the throne. Rest at the Tea Pavilion before resuming your duties.`;
  }
  const restored=text?.match(/ยกระเบียบกลับมา (\d+)/);
  if(restored)return `The queue overflowed and order collapsed. You return from the Copper Cauldron with 1 HP. Order has been restored to ${restored[1]}.`;
  if(text?.startsWith('กรรมในบัญชี'))return 'Your karma reached its limit. After serving part of your sentence in the Copper Cauldron, you return with 1 HP and 70 karma.';
  if(text?.startsWith('บารมีหมด'))return 'You ran out of HP. You return from the Copper Cauldron with 1 HP.';
  return t('punish.explanation');
}

const guardMoves = new Map(Object.keys(heads).map(zone=>[guardMoveName(zone),guardMoveName(zone,'en')]));
const skillName = text => guardMoves.get(text) || tx(text);
const battleMessages = [
  [/^ลูเมน-(\d+)$/, (_,n)=>'Lumen-'+n],
  [/^(.+) — ระลอก (\d+\/\d+)$/, (_,title,n)=>eventName(title)+' · Wave '+n],
  [/^(.+?)ใช้(.+) — เรียก (\d+) ตนลงสนาม$/, (_,who,move,n)=>`${nameOf(who)} uses ${skillName(move)} and summons ${n} allies.`],
  [/^(.+?)ใช้(.+) — ฟื้น (\d+)$/, (_,who,move,n)=>`${nameOf(who)} uses ${skillName(move)} and recovers ${n} HP.`],
  [/^(.+?)ใช้ (.+)$/, (_,who,move)=>`${nameOf(who)} uses ${skillName(move)}`],
  [/^(.+?)(โจมตี|ปล่อยไฟ|เข้าช่วยโจมตี) — (\d+) หน่วย$/, (_,who,move,n)=>`${nameOf(who)} ${move==='โจมตี'?'attacks':move==='ปล่อยไฟ'?'unleashes fire':'joins the attack'} · ${n} damage`],
  [/^⚔️ ท่านฟาดเข้าเต็มแรง — (\d+) หน่วย( \(เข้าเต็ม ๆ\))?$/, (_,n,crit)=>`⚔️ ${crit?'Critical hit':'Direct hit'} · ${n} damage`],
  [/^(.+)ฟื้นบารมีให้ (\d+) หน่วย$/, (_,who,n)=>`${nameOf(who)} restores ${n} HP.`],
  [/^(.+)สะกดจิตศัตรู — ตาถัดไปเขาจะฟาดใส่ตัวเอง$/, (_,who)=>`${nameOf(who)} hypnotizes the enemy. It will strike itself next turn.`],
  [/^(.+?)ใช้(.+) — (\d+) หน่วย$/, (_,who,move,n)=>`${nameOf(who)} uses ${skillName(move)} · ${n} damage`],
  [/^🔥 (ลูกไฟพุ่งเข้ากลางตัว|ยมบาทน้อยพุ่งชนด้วยเพลิงทั่วตัว) — (\d+) หน่วย \(.+? (\d+\/\d+)\)$/, (_,move,n,mp)=>`🔥 ${move.startsWith('ลูก')?'Fireball hits its mark':'Little Yama charges through the flames'} · ${n} damage (MP ${mp})`],
  [/^🌪️ พัดสายลมซัดศัตรูทุกคน — คนละ (\d+) หน่วย$/, (_,n)=>`🌪️ Fan of the Breeze deals ${n} damage to each enemy.`],
  [/^🔱 หอกวาลคีรีกวาดแทงศัตรูทุกคน — คนละ (\d+) หน่วย$/, (_,n)=>`🔱 Valkyrie Spear deals ${n} damage to each enemy.`],
  [/^⏱️ นาฬิกาย้อนคูลดาวน์ — ยมทูต(?:และ(.+))?พร้อมช่วยอีกครั้ง$/, (_,guard)=>`⏱️ Cooldowns reset. The reapers${guard?' and '+nameOf(guard):''} can assist again.`],
  [/^\s*↳ บารมีฟื้น (\d+)$/, (_,n)=>`↳ Restored ${n} HP`],
  [/^\s*↳ (\d+) หน่วย$/, (_,n)=>`↳ ${n} damage`],
  [/^🔥 พลังบ้าคลั่งเพิ่มความเสียหายเป็น (\d+) หน่วย \(เหลือ (\d+) ครั้ง\)$/, (_,n,left)=>`🔥 Rage raises damage to ${n} · Attacks left: ${left}`],
  [/^🔁 ย้อนแพ็กเก็ต — ฟันซ้ำอีก (\d+) หน่วย$/, (_,n)=>`🔁 Packet Replay · Extra strike for ${n} damage`],
  [/^❤️ ดาบดูดเลือด — ฟื้นบารมี (\d+)$/, (_,n)=>`❤️ Lifesteal · Restored ${n} HP`],
  [/^ป้องกันชายแดนสำเร็จ — \+(\d+) เบี้ยกรรม · ได้ (.+?) ×1$/, (_,n,item)=>`Frontier defended · +${n} Karma coins · Received ${itemName(item)} ×1`],
  [/^(.+)สลายเป็นควันไป — \+(\d+) เบี้ยกรรม · ระเบียบ \+2$/, (_,who,n)=>`${nameOf(who)} vanishes in smoke · +${n} Karma coins · Order +2`],
  [/^(.+)ยอมถอย เปิดทางไปสาขาถัดไป$/, (_,who)=>`${nameOf(who)} steps aside. The next branch is open.`],
  [/^เขาทรุดลงกับพื้นแล้วไม่ลุกอีก — \+(\d+) เบี้ยกรรม · ออกหมายได้แล้ว$/, (_,n)=>`The soul collapses · +${n} Karma coins. You can now issue the warrant.`],
  [/^(.+)ถูกไฟลวก — (\d+) หน่วย$/, (_,who,n)=>`${nameOf(who)} takes ${n} burn damage.`],
  [/^🛡️ (.+)ตั้งรับไว้ — ความเสียหายลดจาก (\d+) เหลือ (\d+)$/, (_,who,a,b)=>`🛡️ ${nameOf(who)} defends · Damage reduced from ${a} to ${b}`],
  [/^(.+?)(ถูกเชือกรัด|ถูกผ้าปิดปาก) — ใช้ท่าพิเศษไม่ได้หนึ่งตา$/, (_,who,how)=>`${nameOf(who)} is ${how==='ถูกเชือกรัด'?'bound':'gagged'} and cannot use a special for one turn.`],
  [/^(?:(.+?)ใช้(.+) — )?บารมีท่านหาย (\d+)$/, (_,who,move,n)=>(who?`${nameOf(who)} uses ${skillName(move)}. `:'')+`You lose ${n} HP.`],
  [/^❤️ หัวใจสำรองแตกสลาย — ยมบาทน้อยลุกขึ้นด้วยบารมี (\d+)$/, (_,n)=>`❤️ The Spare Heart shatters. Little Yama rises with ${n} HP.`],
  [/^ท่านถอยออกมา — (.+)ยังอยู่ในโซน · บารมีหาย (\d+)$/, (_,who,n)=>`You retreat. ${nameOf(who)} remains in the zone · HP −${n}`],
  [/^(.+)ยืนรอที่สะพาน — ท่านพร้อมเมื่อไหร่เดินเข้าไปท้าสู้$/, (_,who)=>`${nameOf(who)} awaits at the bridge. Challenge them when ready.`],
  [/^ท่านคุกเข่าลง — เขาหลุดกลับเข้าคิว · บารมีหาย (\d+) · ระเบียบตก 6$/, (_,n)=>`You fall to your knees. The soul escapes back into the queue · HP −${n} · Order −6`],
];

// Read the recorded line without choosing another random response or changing the battle.
export function battleLine(line) {
  if(getLang()!=='en'||typeof line!=='string'||!/[ก-๛]/.test(line))return line;
  const fixed=fightLines.get(line)||warnings.get(line);
  if(fixed)return Array.isArray(fixed)?fixed.map(s=>tx(s)).join(' '):fixed;
  if(line.includes('\n'))return line.split('\n').map(battleLine).join('\n');
  const direct=tx(line);
  if(direct!==line)return direct;
  for(const [pattern,render] of battleMessages){
    const match=line.match(pattern);
    if(match)return render(...match);
  }
  const loot=line.match(/^(.*) · (?:ได้(?:รับ)?|got) (.+)$/);
  if(loot){
    const drop=Object.values(ITEMS).find(item=>loot[2].endsWith(item.name));
    if(drop)return battleLine(loot[1])+' · Received '+loot[2].slice(0,-drop.name.length)+itemName(drop.name);
  }
  const power=' — ได้พลังใหม่';
  if(line.endsWith(power))return battleLine(line.slice(0,-power.length))+' · New power unlocked';
  if(line.endsWith('สำเร็จ'))return eventName(line.slice(0,-'สำเร็จ'.length))+' complete';
  const retry=line.match(/^(.+)ยังรออยู่ที่ชายแดน — ไปพักศาลาน้ำชาแล้วกลับมาท้าสู้ใหม่$/);
  if(retry)return eventName(retry[1])+' awaits at the border. Rest at the Tea Pavilion, then try again.';
  const actor=line.match(/^(.+?): (".*")$/);
  if(actor)return nameOf(actor[1])+': '+tx(actor[2]);
  const charge=line.match(/^(.+?)(?:กับพวกอีก (\d+) ตน)?(กระโจนเข้าใส่|ฝ่าประตูชายแดนเข้ามา)\s*(.*)$/);
  if(charge)return [nameOf(charge[1]),charge[2]?'and '+charge[2]+' more break through the border gate!':charge[3]==='กระโจนเข้าใส่'?'lunges at you!':'breaks through the border gate!',tx(charge[4])].filter(Boolean).join(' ');
  const defend=line.match(/^(.+)ตั้งรับ — ลดความเสียหายจนถึงเทิร์นถัดไป$/);
  if(defend)return nameOf(defend[1])+' defends and takes less damage until the next turn.';
  const move=line.match(/^(.+?)ใช้(.+)!$/);
  if(move)return nameOf(move[1])+' uses '+tx(move[2])+'!';
  if(line.startsWith('ชนะ'))return 'Victory · '+eventName(line.slice(3));
  return line;
}

const expSources = new Map([
  ['ภารกิจ','a quest'], ['สอบสวน','an interrogation'], ['ต่อสู้','battle'],
  ['ปิดสัญญาณ','closing a signal'], ['เรื่องราว','a story event'],
]);

// Logs are saved as rendered strings. Reuse the original bilingual dialogue on reload.
const travelSpeech = new Map([
  ...Object.values(BOAT_LINES).flat().map(row=>['🚣 '+row.th,'🚣 '+row.en]),
  ...GUARD_LINES.map(row=>['🐕 '+row.th,'🐕 '+row.en]),
]);
const outfitZone = name => {
  const zone = ZONES.find(z=>z.name.replace(/^โซน/,'')===name);
  return zone ? tx(zone.name) : tx(name);
};

const events = [
  [/^🎖️ เลื่อนขั้นเป็น "(.+)" — (.+)$/, (_,rank,bonus)=>'🎖️ Promoted to '+tx(rank)+' — '+tx(bonus)],
  [/^⚖️ ออกหมาย (.+) → (.+) · ผู้คุม (.+) · ความแรง (\d+)$/, (_,who,where,keeper,level)=>
    '⚖️ Warrant issued for '+nameOf(who)+' → '+tx(where)+' · Keeper: '+nameOf(keeper)+' · Intensity '+level],
  [/^✓ (.+) รับทัณฑ์ครบแล้ว ผู้คุมปล่อยกลับไปประจำชายแดน$/, (_,who)=>
    '✓ '+nameOf(who)+' served the full sentence. The keeper released them to return to border duty.'],
  [/^💰 เหลียนกังมอบเงิน (\d+) เบี้ยกรรม และชุดประจำปัจฉิม$/, (_,n)=>
    '💰 Lian Gang gave you '+n+' Karma coins and the western robes.'],
  [/^พญายม: "โซนนี้เละมาสามร้อยปีแล้ว นี่เบี้ยกรรม (\d+) ไปสร้างที่ลงทัณฑ์กับหาคนเอาเอง"$/, (_,coins)=>
    `Lord Yama: “This zone’s been a mess for three hundred years. Here are ${coins} Karma coins. Build your own punishment stations and hire your own crew.”`],
  [/^👘 ซื้อชุด(.+)จากพ่อค้านรกแล้ว$/, (_,name)=>`👘 Bought the ${outfitZone(name)} outfit from the merchant.`],
  [/^👘 เปลี่ยนชุด Yama เป็นชุด(.+)แล้ว$/, (_,name)=>`👘 Yama changed into the ${outfitZone(name)} outfit.`],
  [/^🗺️ (กลับมาที่|ย้ายมา)(.+?)(?: — (.+?))?(?: · (?:สถานีและยมทูตที่ทิ้งไว้ยังอยู่ครบ|งบตั้งต้น \+(\d+) เบี้ยกรรม · ยังไม่มียมทูตประจำสาขา ต้องจ้างใหม่))?$/,
    (line,action,zone,sub,coins)=>`🗺️ ${action==='ย้ายมา'?'Moved to':'Returned to'} ${tx(zone)}`+(sub?' — '+tx(sub):'')+
      (coins?` · Starting funds +${coins} Karma coins · Hire reapers for this branch.`:line.endsWith('ยังอยู่ครบ')?' · Your stations and reapers are still here.':'')],
  [/^👹 (.+?)บุกมาจากชายฝั่งแม่น้ำ — (?:มันจะเดินไปเผาอาคาร ถ้าไม่ไปหยุด|(.+)กำลังไปปราบ)$/,
    (_,mob,guard)=>'👹 '+nameOf(mob)+(guard?t('mob.spawnRiverGuard',{guard:nameOf(guard)}):t('mob.spawnRiver'))],
  [/^👹 (.+?) (invaded from the riverbank .+)$/, (_,mob,alert)=>'👹 '+nameOf(mob)+' '+alert],
  [/^【(.+?)】(.+)$/, (_,title,body)=>`【${tx(title)}】${tx(body)}`],
  [/^⚠️ (.+) หลุดจาก(.+)$/, (_,who,where)=>`⚠️ ${nameOf(who)} escaped from ${tx(where)}.`],
  [/^💰 (.+) มอบเงิน (\d+) เบี้ยกรรม ให้ดูแลดินแดนใหม่$/, (_,who,n)=>`💰 ${nameOf(who)} gave you ${n} Karma coins to manage the new region.`],
  [/^🏗️ สร้าง(.+)เสร็จแล้ว — คิวรับได้ถึง (\d+) ดวงแล้วระเบียบถึงจะเริ่มตก$/, (_,where,n)=>`🏗️ ${tx(where)} complete. The queue can now hold ${n} souls before Order drops.`],
  [/^🏗️ สร้าง(.+)เสร็จแล้ว — จะเติมพลังให้เองทุก (\d+) วาระ$/, (_,where,n)=>`🏗️ ${tx(where)} complete. Recharges automatically every ${n} turns.`],
  [/^🏗️ สร้าง(.+)เสร็จแล้ว — ต่อจากนี้จะมีสำนวน "(.+)" ส่งเข้าคิวด้วย$/, (_,where,list)=>`🏗️ ${tx(where)} complete. New cases can now join the queue: ${list.split(' · ').map(x=>tx(x)).join(' · ')}`],
  [/^🎶 ลุงแจวจำกลอนบทนี้ไว้ร้องระหว่างพายเรือ$/, ()=>'🎶 Lung Chaew will sing this verse as he rows.'],
  [/^💰 HOME-67 มอบเงิน (\d+) เบี้ยกรรม และชุดประจำโซน 4$/, (_,n)=>`💰 HOME-67 gave you ${n} Karma coins and the Zone 4 outfit.`],
  [/^✨ ได้ EXP (\d+) จาก(.+)$/, (line,n,source)=>expSources.has(source) ? `✨ Earned ${n} EXP from ${expSources.get(source)}` : line],
  [/^รับภารกิจ: (.+)$/, (_,title)=>`Quest accepted: “${tx(title)}”`],
  [/^✓ (.+) · (-?\d+) เบี้ยกรรม · EXP (\d+)( · ได้ของเพิ่ม)?$/, (_,title,coins,exp,items)=>
    `✓ ${tx(title)} · ${coins} Karma coins · ${exp} EXP${items?' · Bonus items':''}`],
  [/^🎁 ภารกิจ “(.+)” ที่ปิดไปแล้ว ได้รางวัลเพิ่มย้อนหลัง$/, (_,title)=>`🎁 Extra rewards for completing “${tx(title)}”`],
  [/^🧳 ส่งเถ้าให้พ่อค้าควันทอง — ได้ห่อเซ่นมาถือไว้$/, ()=>'🧳 Gave the ashes to the Golden Smoke Merchant and received an offering bundle.'],
  [/^✓ ได้ขนนกฟีนิกซ์ ×(\d+)$/, (_,n)=>`✓ Received Phoenix Feather ×${n}`],
  [/^⚔️ (.+) ยังไม่สงบ — ตั้งหลักแล้วกลับไปวางห่อเซ่นใหม่ได้$/, (_,foe)=>`⚔️ ${tx(foe)} is still restless. Regroup and place the offering bundle again.`],
  [/^⚔️ ทำให้(.+)สงบแล้ว$/, (_,foe)=>`⚔️ Put ${tx(foe)} to rest.`],
  [/^⚔️ (.+) ยังไม่ยอมไป — ตั้งหลักแล้วกลับไปคุยเพื่อสู้ใหม่ได้$/, (_,foe)=>`⚔️ ${tx(foe)} is still here. Regroup and talk again for a rematch.`],
  [/^⚔️ ปราบ(.+)ได้แล้ว$/, (_,foe)=>`⚔️ Defeated ${tx(foe)}`],
  [/^([^:]+): (".*")$/, (line,who,quote)=>{
    const spoken=tx(quote);
    return spoken===quote ? tx(line) : `${nameOf(who)}: ${spoken}`;
  }],
  [/^🤝 (.+?) เข้าประจำการ (.+)$/, (_,who,line)=>`🤝 ${nameOf(who)} joined the team. ${tx(line)}`],
  [/^🛡️ จ้าง(.+?)แล้ว (.+)$/, (_,who,line)=>`🛡️ Hired ${nameOf(who)}. ${tx(line)}`],
  [/^(.+)เปิดข้อเท็จจริง 1 ประเด็น · (?:ใช้เบาะแสที่เตรียมไว้|พลังเวท −(\d+)) · กำลังใจ(.+) −(\d+) · พักพลัง (\d+) วินาที$/, (_,who,mp,keeper,morale,seconds)=>`${nameOf(who)} uncovered one fact · ${mp?'MP −'+mp:'Prepared clue used'} · ${nameOf(keeper)} morale −${morale} · Cooldown ${seconds}s`],
  [/^(.+)ส่ายหน้า — บารมีหายไป (\d+)$/, (_,who,hp)=>`${nameOf(who)} shakes his head · HP −${hp}`],
  [/^⚔️ (.+)ฟาด(.+)เข้าเต็ม ๆ — มันยังไม่ล้ม$/,(_,by,who)=>`⚔️ ${nameOf(by)} lands a solid hit on ${nameOf(who)}, but it’s still standing.`],
  [/^📚 จัดเอกสารครบหมวด — ระเบียบ \+(\d+) \((\d+)\/100\)$/,(_,n,total)=>`📚 Documents sorted · Order +${n} (${total}/100)`],
  [/^💰 ระเบียบเต็มแล้ว — ได้เบี้ยกรรมแทน \+(\d+)$/,(_,n)=>`💰 Order is full · Received ${n} Karma coins instead`],
  [/^🎁 ได้(.+) \+(\d+)$/,(_,item,n)=>`🎁 Received ${itemName(item)} +${n}`],
  [/^🛡️ ฝึก(.+) — (แรง|ระเบียบ)เพิ่มเป็น (\d+)$/,(_,who,stat,n)=>`🛡️ ${nameOf(who)} · ${stat==='แรง'?'Strength':'Discipline'} increased to ${n}`],
  [/^⚔️ ชนะ(.+?)( — ได้พลังใหม่)?$/,(_,title,power)=>'⚔️ Victory · '+eventName(title)+(power?' · New power unlocked':'')],
  [/^⚔️ แพ้(.+) — ศัตรูรอให้กลับมาท้าอีกครั้ง$/,(_,title)=>'⚔️ Defeat · '+eventName(title)+' · Challenge the enemy again when ready.'],
  [/^⚔️ ปราบ(.+)ลงได้( — ลากเข้าสถานีได้แล้ว)?$/,(_,who,station)=>'⚔️ Defeated '+nameOf(who)+(station?' · Take the soul to the station.':'')],
  [/^⚔️ (.+)สลัดหลุดไปได้ — กลับเข้าคิวไปยืนรออีกครั้ง$/,(_,who)=>'⚔️ '+nameOf(who)+' broke free and returned to the queue.'],
  [/^⚔️ (.+)ยังอยู่ — ปล่อยไว้ระเบียบจะตกไปเรื่อย ๆ$/,(_,who)=>'⚔️ '+nameOf(who)+' is still here. Order will keep falling until you intervene.'],
  [/^👑 ปราบ(.+)ได้ — เปิดทางไปโซนถัดไป$/,(_,who)=>'👑 Defeated '+nameOf(who)+' · The next zone is open.'],
  [/^👑 (ชนะ|แพ้)(.+?) — (.+)$/,(_,result,who,line)=>`👑 ${result==='ชนะ'?'Victory':'Defeat'} · ${nameOf(who)} — ${battleLine(line)}`],
  [/^🏯 ป้องกันชายแดนระลอกที่ (\d+) สำเร็จ — ได้ (\d+) เบี้ยกรรมและของจากสนามรบ$/,(_,wave,n)=>`🏯 Border defended · Wave ${wave} · ${n} Karma coins and battlefield loot`],
  [/^🏯 ทีมถอยจากชายแดนระลอกที่ (\d+) — จัดทีมแล้วกลับไปลองใหม่ได้$/,(_,wave)=>`🏯 Retreated from border wave ${wave}. Regroup and try again.`],
  [/^💥 (.+)ปราบ(.+)ได้หนึ่งตน \+(\d+) เบี้ยกรรม · ระเบียบ \+3(.*)$/,(_,by,who,n,loot)=>`💥 ${nameOf(by)} defeated ${nameOf(who)} · +${n} Karma coins · Order +3${battleLine(loot)}`],
  [/^🍳 กรรมเต็มบัญชี — แพ้(.+)และถูกลงกระทะทองแดง · บารมีเหลือ 1 · กรรมลดเหลือ 70$/,(_,who)=>`🍳 Karma limit reached · Defeated by ${nameOf(who)} · Copper Cauldron · 1 HP · Karma reduced to 70`],
  [/^🍳 ระเบียบพัง — ถูกลงกระทะทองแดง · บารมีเหลือ 1 · ระเบียบกลับมา (\d+)$/,(_,n)=>`🍳 Order collapsed · Copper Cauldron · 1 HP · Order restored to ${n}`],
  [/^🍳 บารมีหมด — ถูกลงกระทะทองแดงและกลับมาด้วยบารมี 1$/,()=>'🍳 HP depleted · Returned from the Copper Cauldron with 1 HP'],
  [/^🍳 (.+)ลงมาตบจริง — ลงทัณฑ์ในกระทะทองแดงแล้วปล่อยกลับไปคุมโซนต่อ$/,(_,who)=>`🍳 ${who==='พ่อ'?'Father':nameOf(who)} intervened. You can return to duty after serving your sentence in the Copper Cauldron.`],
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
  if (travelSpeech.has(line)) return travelSpeech.get(line);
  for (const [pattern,render] of events) {
    const match = line.match(pattern);
    if (match) return render(...match);
  }
  // Saved case notes retain the dove prefix. Check the note itself after
  // the more specific prison and travel messages above.
  if (line.startsWith('🕊️ ')) return '🕊️ ' + tx(line.slice('🕊️ '.length));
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
