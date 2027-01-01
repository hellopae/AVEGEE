// EN1-D: English for the Thai story text that is on screen in Trailer V9.7 (Rae EN1-B + Claudy's final rulings).
// Display only. Call tx() / txName() where a string is DRAWN (DOM or canvas), never on game data or saves.
// In Thai both return their argument untouched, so the Thai game is the same character for character.
import { getLang, lookupEnglish } from './i18n.js';
import {VERDICT_LINES, ADMIT_TPL, PRON, voice, ZONE_EVENTS} from './data.js';
import {clueFact,clueMerit} from './interrogation.js';
import * as z3d from './z3d-raw.js';
import * as z3kin from './z3g-raw-kin.js';
import * as z4c from './z4c-raw.js';

/** Names go through their own table: บุญ is also "merit" and ดำ is also "black". */
const NAMES = new Map([
  ['ยามา', 'Yama'],
  ['อากุระ', 'Akura'],
  ['ลิงเฒ่าแห่งเขาฮวยก๊วย', 'Old Mountain Ape'],
  ['ทัณฑ์', 'Taan'],
  ['เพลิง', 'Plerng'],
  ['บุญ', 'Boon'],
  ['ดำ', 'Dam'],
  ['นิรา', 'Nira'],
  ['กานต์', 'Kan'],
  ['โกคุ', 'Goku'],
  ['คุโร', 'Kuro'],
  ['โพเอน่า', 'Poena'],
  ['อ็อกเนียน', 'Ognien'],
  ['เกรซ', 'Grace'],
  ['นัวร์', 'Noir'],
  ['ซิบิล', 'Sibyl'],
  ['ซิสอ็อป', 'Sysop'],
  ['เทอร์โบ', 'Turbo'],
  ['บัฟเฟอร์', 'Buffer'],
  ['ดาร์กเน็ต', 'Darknet'],
  ['ไซเฟอร์', 'Cipher'],
  ['ยมทัต', 'Yomathat'],
  ['เซเวอริน', 'Severin'],
  ['ยมบาทน้อย', 'Little Yama'],
  ['เหลียนกัง', 'Lian Gang'],
  ['กากิ', 'Gaki'],
  // the two other small ghosts in Wukong's four-foe fight
  ['คาชะ', 'Kasha'],
  ['ดวงไฟวิญญาณ', 'Hitodama'],
  ['โฮมุระ', 'Homura'],
  ['แม่ทัพปีศาจ', 'Demon General'],
  ['อาร์คอน-ศูนย์', 'Archon-Zero'],
  ['เมกุมิ', 'Megumi'],
  ['ซาโตริ', 'Satori'],
  ['กุมภัณฑ์', 'Kumphan'],
]);

/** Lines the story files already carry in English ({t, en}, {reveal, en_reveal}, {face, en_face} ...): read them, do not copy them. */
const FROM_STORY = new Map();
const walk = node => {
  if (!node || typeof node !== 'object') return;
  if (typeof node.t === 'string' && typeof node.en === 'string') FROM_STORY.set(node.t, node.en);
  for (const [key, value] of Object.entries(node)) {
    if (typeof value === 'string' && typeof node[`en_${key}`] === 'string') FROM_STORY.set(value, node[`en_${key}`]);
    else walk(value);
  }
};
walk({ ...z3d, ...z4c, ...z3kin });
// Wave captions embed the full event title, including pairs of controlled bosses.
for (const {title} of Object.values(ZONE_EVENTS).flat()) {
  if (title?.th && title.en) FROM_STORY.set(title.th, title.en);
}

const WORDS = new Map([
  ['พญายม: "แค่นี้ยังคุมไม่ได้ จะไปคุมอเวจีได้ยังไง"','Lord Yama: "If you can’t manage this much, how will you ever run Avici?"'],
  ['พญายม: "...พอใช้ได้" (ท่านไม่ชมใครอยู่แล้ว)','Lord Yama: "…Acceptable." (That’s as close as he gets to praise.)'],
  ['🌀 ในใจเขามี: {fact}', '🌀 Hidden thought: {fact}'],
  ['🌀 "{merit}" เป็นเรื่องที่เขาแต่งขึ้น', '🌀 The soul made up this claim: "{merit}"'],
  ['❄️ ความกลัวสงบลง เขาพูดช้าลง: “{line}”', '❄️ The soul’s fear subsides. They speak slowly. “{line}”'],
  ['⚖️ ท่านถามกลับสองคำ เขาก็ตอบไม่ได้ — "{merit}" ไม่เคยเกิดขึ้น', '⚖️ Two questions leave the soul speechless. “{merit}” never happened.'],
  ['นิราพบหลักฐานในสำนวน','Nira finds evidence in the file'],
  ['⚖️ เขาเล่าต่อจนจบ','⚖️ The soul tells the rest of the story'],
  ['⚖️ นิราตรวจพบเพิ่มเติม','⚖️ Nira uncovers more evidence'],
  ['เรื่องนี้เขายังไม่ได้อนุญาตให้ใครรู้ · กรรมท่าน +6','They never gave permission to share this. · Your karma +6'],
  ['🔮 ยังไม่มีสถานีที่ตรงกรรมของดวงนี้','🔮 No station matches this soul’s deeds yet.'],
  ['❄️ เขาสงบลง แต่ไม่มีคำให้การใหม่เหลือแล้ว','❄️ The soul calms down. There is no new testimony.'],
  ['🌀 ในใจเขาไม่มีอะไรมากไปกว่าที่พูดออกมาแล้ว','🌀 The soul has already told you everything.'],
  ["เรื่องล่าสัตว์คุ้มครองข้ายอมรับ ข้าทำจริง และไม่คิดว่าจะมีใครกล้าเอาผิดข้าได้","The hunting, I admit. I did it, and I never thought anyone would dare hold me to account."],
  ['พ่อว่าตรงกรรม','Father says the sentence fits the deed'],
  ['พ่อว่าใช้ได้','Father finds the verdict acceptable'],
  ['พ่อว่าลงเกินกรรม','Father says the sentence was too harsh'],
  ['พ่อว่าเดา ไม่ได้อ่าน','Father says you guessed without reading the file'],
  ['พ่อตีกลับทั้งเรื่อง','Father rejects the entire verdict'],
  ['พักฟื้น / Recovering','Recovering'],
  ['กำลังใจไม่พอ / Low morale','Low morale'],
  ['ท่าไม้ตาย','Ultimate'],
  ['ปิดห้องสอบสวน','Close the hearing'],
  ['ม่วง','Purple'],
  ['แดง','Red'],
  ['🍙 เสบียงหมด — ยมทูตที่กำลังทำงานอยู่ช้าลง (ยังไม่หยุดงาน)','🍙 Out of supplies. Reapers keep working at a slower pace.'],
  ['คุยกับ{name}', 'Talk to {name}'],
  ['กลับแผนที่', 'Return to map'],
  ['ตวาดข่มขู่ — พร้อมใช้ — ไม่ต้องใช้ item', 'Intimidating Roar · Ready · No item needed'],
  ['ตวาดข่มขู่ — รออีก {time}', 'Intimidating Roar · Wait {time}'],
  ['เล็กน้อย','Light'],
  ['หนักมาก','Very heavy'],
  ['บรรเทาโทษ','Mitigating factor'],
  ['ไว้คราวหน้า','Maybe later'],
  ['⚔️ ประลองใหม่','⚔️ Rematch'],
  ['เขายืนดูแลท่าเรืออยู่','He stands watch at the pier.'],
  ["กำลังไปตะราง", "Heading to the holding cells"],
  ["กำลังไปประตูสวรรค์", "Heading to Heaven’s Gate"],
  ["กำลังกลับคิว", "Returning to the queue"],
  ["กำลังออกจากประตูสวรรค์", "Leaving Heaven’s Gate"],
  ["สำนวน #{id} · {state}", "Case #{id} · {state}"],
  ["กลับมาตัดสินใหม่หลังรับทัณฑ์", "Returning for another hearing after serving a sentence"],
  ["กำลังเดินบนฉาก", "In transit"],
  ["{name} · สำนวน #{id}", "{name} · Case #{id}"],
  ["ผู้ตายเป็น", "The deceased was a "],
  ["สำนวนว่างเปล่า ดิฉันเองก็ยังไม่รู้ว่าเขาทำอะไรมา", "The file is empty. I don’t know what this soul did yet."],
  ["กำลังพักฟื้น", "Recovering"],
  ["กำลังสร้างหรือซ่อมอาคาร", "Building or repairing a station"],
  ["กำลังคุมงานที่สถานีอื่น", "Supervising another station"],
  ["พร้อม — ไม่ต้องใช้ item", "Ready · No item needed"],
  ["📁 คดีที่ปิดแล้ว", "📁 Closed cases"],
  ["พลังไต่สวน/ต่อสู้", "Court and combat powers"],
  ["เรียกยมทูตช่วยในฉากต่อสู้", "Call a reaper into battle"],
  ["ฉากต่อสู้ทุกโซน", "Battles in all zones"],
  ["ยมบาท (ตัวท่าน)", "Yama (you)"],
  ["วิญญาณที่หลุดออกมาก่อกวน", "A roaming spirit causing trouble"],
  ["ยังรับหมายนี้ไม่ได้", "Cannot accept this warrant yet"],
  ["เสบียงไม่พอ", "Not enough supplies"],
  ["โปรดตัดสินคดี{name}ก่อน", "Rule on {name}’s case first."],
  ["เพลิงต้องใช้เสบียงเพิ่ม 2 หน่วยก่อนรับหมาย", "Plerng needs 2 extra rations to accept the warrant."],
  ["ล็อก (ขั้น {rank})", "Locked (rank {rank})"],
  ["ล็อก ({hint})", "Locked ({hint})"],
  ["รออีก {time}", "Wait {time}"],
  ["รอ {n} คดี", "Cases remaining: {n}"],
  ["พร้อม ×{n}", "Ready ×{n}"],
  ["ย้ายไป{name}", "Travel to {name}"],
  ["  ↳ เบาไป วิญญาณยังไม่สำนึก จดไว้ในทะเบียนกลับมาใหม่", "  ↳ Too lenient. The soul feels no remorse and has been listed for a return hearing."],
  ["  ↳ ทัณฑ์ไม่ตรงชนิดกรรมของเขา", "  ↳ The punishment did not fit the deed."],
  ["⚔️ กดเพื่อเข้าสู้", "⚔️ Enter battle"],
  ["🏃 ไปหาเปรต", "🏃 Approach the spirit"],
  ["แท่นพิพากษา", "Judgment dais"],
  ["เลือกตัวละครหรือวิญญาณเพื่อดูข้อมูล", "Select a character or soul to view details."],
  ["เปรตตนนั้นถูกปราบไปแล้ว", "That spirit has already been defeated."],
  ["จ้างและให้พักฟื้นก่อน", "Hire the reaper and allow time to recover."],

  ['วาลดริก ถูกคำสั่งจากระบบครอบงำ ไปที่ชายแดนเพื่อช่วยเขา','The system has taken control of Valdric. Go to the border to free him.'],
  ['โทรจัน-9 ถูกคำสั่งจากระบบครอบงำ ไปที่ชายแดนเพื่อช่วยเขา','The system has taken control of Trojan-9. Go to the border to free him.'],
  ['กลับมาปิดประตูหลังจากข้างใน','Return and close the back door from inside.'],
  ["เปรต", "Hungry Ghost"],
  ["เปรตปากเท่ารูเข็ม", "Needle-Mouthed Ghost"],
  ["สุนัขนรก", "Hellhound"],
  ["ผีกระหัง", "Krahang"],
  ["ผีปอบ", "Pop Spirit"],
  ["ผีตานี", "Tani Spirit"],
  ["นุเคะคุบิ", "Nukekubi"],
  ["โครงกระดูก", "Skeleton"],
  ["บอต", "Bot"],
  ["บั๊ก", "Bug"],
  ["หนอน", "Worm"],
  ["อสูรโล่ม่วง", "Violet Shield Demon"],
  ["อสูรหอกม่วง", "Violet Spear Demon"],
  ["อสูรค้อนม่วง", "Violet Hammer Demon"],
  ["\"หิว... หิว...\"", "“Hungry… so hungry…”"],
  ["\"กินไม่ได้... กินไม่ได้สักที...\"", "“I can’t eat… I can never eat…”"],
  ["\"เกรอก...\" (มันไม่พูดภาษาคน)", "“Grrr…” It cannot speak a human language."],
  ["\"ข้าบินได้ ท่านไล่ข้าไม่ทันหรอก\"", "“I can fly. You’ll never catch me!”"],
  ["\"ตับ... ขอตับหน่อย...\"", "“Liver… just a little liver…”"],
  ["\"ท่านมายืนใต้ต้นข้าทำไมล่ะคะ\"", "“Why are you standing under my tree?”"],
  ["\"คอเท่านี้ จะกินให้ทันท้องได้ยังไง\"", "“How can I fill my belly with a throat this narrow?”"],
  ["\"ศพนี้ข้าจองไว้แล้ว ท่านมาทีหลัง\"", "“I claimed this body first. You’re too late.”"],
  ["\"หัวมาเข้าคิวก่อน ตัวนอนรออยู่บ้าน\"", "“My head came to queue. My body’s asleep at home.”"],
  ["\"วูบ...\" (มันไม่มีปาก มีแต่แสง)", "A flicker. It has no mouth, only light."],
  ["\"กึก... กัก...\"", "“Click… clack…”"],
  ["\"กำลังประมวลผล\"", "“Processing…”"],
  ["\"ระบบผิดพลาด\"", "“System error.”"],
  ["\"กำลังแพร่กระจาย\"", "“Spreading…”"],
  ["\"ไม่มีใครผ่านกองทัพนายท่านไปได้\"", "“No one gets past our master’s army.”"],
  ["\"ชายแดนนี้อยู่ใต้อำนาจนายท่าน\"", "“Our master rules this border.”"],
  ["\"ข้าจะบดขยี้ผู้บุกรุก\"", "“I’ll crush any intruder!”"],
  ["กวนอูผู้เฝ้าประตูบูรพายอมรับท่านแล้ว ประตูเปิดให้ท่านผ่าน", "Guan Yu, guardian of the Eastern Gate, accepts you. The gate swings open."],
  ["กวนอูลดง้าวลงก่อน ท่านตั้งหลักแล้วลองอีกครั้งได้", "Guan Yu lowers his blade. Regroup and try again."],
  ["ริวจิน: \"จงเห็นความโกรธของสายน้ำ\"", "Ryujin: “Behold the river’s wrath!”"],
  ["ริวจิน: \"ข้าไม่ได้โกรธที่เจ้ามา ข้าโกรธเพราะไม่มีใครถาม\"", "Ryujin: “Your coming didn’t anger me. What angered me was that no one asked.”"],
  ["ริวจินฝากไฟไว้ในตะเกียงวิเศษ ท่านเรียกมังกรสายน้ำมาช่วยในศึกได้ เรียกได้ 1 ครั้ง อยู่ในทีม 3 ตา หมดแล้วเติมไฟที่หอส่องกรรม", "Ryujin leaves a flame in the Magic Lamp. Summon the water dragon once to fight alongside you for three turns. Recharge the lamp at the Mirror Tower."],
  ["ริวจินลดตัวลงสู่ผิวน้ำ ท่านตั้งหลักแล้วลองอีกครั้งได้", "Ryujin settles back onto the water. Regroup and try again."],
  ["สามเศียรสูดลมหายใจพร้อมกัน แล้วก้าวมาหนึ่งก้าวเพื่อให้ผู้ที่ยืนอยู่ตรงหน้าเห็นว่ามันไม่ได้ถอย", "All three heads inhale at once. Cerberus steps forward, making it clear he will stand his ground."],
  ["เศียรกลางเอียงคอ เหมือนกำลังตัดสินใจบางอย่าง", "The middle head tilts, as if weighing a decision."],
  ["เซอร์เบอรัสยอมรับท่านเป็นนายและเปิดประตูให้ผ่าน มันจะยืนเฝ้าประตูปัจฉิมต่อไป ศัตรูที่เดินมาใกล้ประตูจะถูกปราบ", "Cerberus accepts you as his master and opens the gate. He will guard the Western Gate and defeat enemies who approach."],
  ["สามเศียรหยุดอยู่กับที่ ท่านตั้งหลักแล้วลองอีกครั้งได้", "All three heads fall still. Regroup and try again."],
  ["โพเอน่า: \"ทุกดวงกลับเข้าคิวแล้ว ข้านับให้ ขอบใจ\"", "Poena: “Every soul is back in line. I counted them myself. Thank you.”"],
  ["โลกิหัวเราะแล้วโค้งให้ท่านหนึ่งครั้งก่อนหายไปในเงาของตัวเอง", "Loki laughs, bows once and vanishes into his own shadow."],
  ["โลกิถอยหนึ่งก้าวและรอ ท่านตั้งหลักแล้วลองอีกครั้งได้", "Loki steps back and waits. Regroup and try again."],
  ["สัญญาณครอบงำ · วาลดริก", "Control Signal · Valdric"],
  ["สัญญาณครอบงำ · โทรจัน-9", "Control Signal · Trojan-9"],
  ["ปลายสายของสัญญาณ", "The Source of the Signal"],
  ["\"เจ้ามีสิทธิ์อะไรมาตัดสินวิญญาณและปกครองโซนนี้\"", "“What gives you the right to judge souls and rule this zone?”"],
  ["\"สิทธิ์ของคุณยังไม่ผ่านการตรวจสอบ ลองใหม่อีกครั้ง\"", "“Your credentials could not be verified. Try again.”"],
  ["\"ข้อมูลไม่โกหก คุณมีสิทธิ์จริงอย่างที่อ้าง\"", "“The data confirms your claim. You do have the authority.”"],
  ["\"นรกเครือข่ายนี้ยกให้คุณปกครองต่อจากนี้\"", "“From now on, this network of Hell is yours to govern.”"],
  ["นรกล้มละลาย", "Hell is bankrupt"],
  ["ยมทูตไม่ได้ค่าแรงสามวาระติด ทุกคนวางเครื่องมือแล้วเดินออกไปพร้อมกัน", "After three turns without pay, the reapers put down their tools and walk out together."],
  ["ผู้ติดตามบอส", "Boss minion"],
  ["ร่างแยก", "Double"],
  ["ลูกน้อง", "Minion"],
  ["อีเวนต์", "Event"],
  ["ปลดทางไปโซนถัดไป", "The next zone is open."],
  ["เขาเฝ้าสะพานอยู่ เดินเข้าไปท้าสู้เมื่อพร้อม", "He guards the bridge. Challenge him again when you’re ready."],
  ["\"ท่านจะลากข้าไปได้ก็ต่อเมื่อข้าล้มเท่านั้น\"", "“You’ll have to knock me down before you can drag me away.”"],
  ["\"กรรมของเจ้าเต็มบัญชีแล้ว ถึงเวลารับผลด้วยตัวเอง\"", "“Your ledger is full. It’s time to answer for your own karma.”"],
  ["\"ข้าเตือนเรื่องคิวล้นครบแล้ว คราวนี้เจ้าต้องรับผลเอง\"", "“You’ve had your last warning about the queue. Now face the consequences.”"],
  ["\"แม้แต่บารมีของตนเองยังรักษาไว้ไม่ได้หรือ\"", "“Can’t you even keep yourself standing?”"],
  ["\"ตั้งสตินะคะท่าน ดิฉันจะช่วยฟื้นบารมีให้ค่ะ\"", "“Steady, my lord. I’ll restore your HP.”"],
  ["\"ตั้งสติก่อนนะครับท่าน ผมช่วยฟื้นบารมีให้แล้ว\"", "“Steady, my lord. I’ve restored your HP.”"],
  ["\"ผมสะกดให้เขาหลงตัวเองแล้ว ท่านลงมือได้เลย\"", "“My spell has confused them. Strike now!”"],
  ["\"ท่านถอยไปก่อน เดี๋ยวผมจัดการเอง\"", "“Step back, my lord. Leave this to me.”"],
  ["\"ถอยไปเถอะท่าน ข้าจัดการเอง\"", "“Stand back, my lord. I’ll handle this.”"],
  ["บันทึกศึกสุดท้ายไม่สำเร็จ กรุณาลองบันทึกอีกครั้งก่อนดำเนินต่อ", "Could not save the final battle. Try saving again before continuing."],
  ["แฟ้มยังว่างเปล่า ท่านยังไม่ได้ตัดสินอะไรเลย", "Your file is empty. You haven’t passed a single verdict yet."],
  ["ทั้งเล่มไม่มีคดีไหนที่ท่านลงเกินกรรมเลยสักคดี — หน้าสุดท้ายว่างเปล่า และนั่นคือคำชมที่พ่อไม่เคยพูดออกมา", "Not one excessive sentence in the entire file. The last page is blank. That’s the praise your father never spoke aloud."],
  ["แฟ้มของท่านหนากว่าสำนวนของคนส่วนใหญ่ที่ท่านตัดสินไปทั้งวัน", "Your file is thicker than most of the case files you read today."],
  ["ไม่หนามาก แต่ก็ไม่ใช่แฟ้มเปล่า — ทุกบรรทัดในนี้ท่านเขียนเอง", "A thin file, but there’s something in it. You wrote every line yourself."],

  ['นำส่งประตูสวรรค์เสร็จแล้ว','Escort to Heaven’s Gate complete.'],
  ['ลงทัณฑ์ครบวาระแล้ว · ส่งต่อให้ตะรางตรวจการสำนึก','Sentence served. The soul is now in the holding cells for a remorse check.'],
  ['วิญญาณเข็ดจากทัณฑ์ · ยังต้องตรวจการสำนึกที่ตะราง','The punishment had a deterrent effect. A remorse check is still required in the holding cells.'],
  ['กานต์เตรียมเบาะแสคดีถัดไป 1 ครั้ง · ไม่เสียพลังเวท แต่ยังใช้กำลังใจและพักพลัง','Kan prepared one clue for the next case. It costs no MP. Morale cost and cooldown still apply.'],
  ['เปลี่ยนผู้คุมระหว่างงาน · ไม่รับโบนัสผู้คุมเดิม','The warden changed during the shift. The original warden’s bonus no longer applies.'],
  ['ไม่รับโบนัสจากคำตัดสินที่ผิดหรือระดับทัณฑ์ไม่ตรงกรรม','No bonus. The verdict or the sentence intensity did not match the deed.'],
  ['คุมงานได้ตามปกติ','Shift completed normally.'],
  ['กำลังใจไม่พอ','Low morale'],
  ['พลังเวทไม่พอ','Not enough MP'],
  ['ต้องจัดเข้าทีมก่อนต่อสู้','Add to the party before battle'],
  ['ถูกเชือกรัด ใช้ท่าพิเศษไม่ได้','Bound by rope. Special moves blocked.'],
  ['ถูกผ้าปิดปาก ใช้ท่าพิเศษไม่ได้','Silenced by gauze. Special moves blocked.'],
  ['ไม่อยู่ในสนาม','Not on the battlefield'],
  ['ชนะฝ่าชายแดนไทยเพื่อปลดล็อก','Clear the Suvarnabhumi border to unlock'],
  ['ได้จากการสู้ท้ายภารกิจ','Earned in the final quest battle'],
  ['ฝึกเฉพาะตัว 2 ครั้ง ≥60 และมีครั้ง ≥80','Score 60 or more in two individual drills, with at least one score of 80 or more.'],
  ['พร้อม','Ready'],
  ['โล่','Shield'],
  ['โจมตี','Attack'],
  ['เข้ามาช่วย','Joined the fight'],
  ['ใช้แล้ว · รอชุดการต่อสู้ใหม่','Used · Available next battle sequence'],
  ['ประสานพิพากษา','Team Judgment'],
  ['ทุกเป้าหมาย','All targets'],
  ['เข้าสู้หัวหน้าทั้ง 4 โซน','Fight all four zone chiefs'],
  ['เข้าสู้บอสใหญ่','Fight the final boss'],
  ['ยังไม่ปลดล็อกสาขา','Branch still locked'],
  ['กำลังใจหมด','Out of morale'],
  ["\"กระทะใบนั้นข้าเปลี่ยนก้นมาสองรอบแล้ว\"","\"I’ve replaced the bottom of that cauldron twice.\""],
  ["\"สำนวนเลขคี่ยังไม่เข้าแฟ้มนะคะ\"","\"The odd-numbered files still need sorting.\""],
  ["\"เมื่อไหร่จะมีคดีมัน ๆ บ้าง\"","\"When do we get an exciting case?\""],
  ["\"ผมคุมความดื้อให้ ตามระดับในหมายเท่านั้น\"","\"I can handle defiance. I’ll stick to the warrant.\""],
  ["\"ไฟใต้กระทะอ่อนไป เดี๋ยวผมจัดให้\"","\"That fire is getting low. Let me see to it.\""],
  ["\"สำนวนนี้มีอะไรที่ยังไม่ได้เขียนลงไป\"","\"There’s something missing from this file.\""],
  ["\"ท่านอ่านบรรทัดสุดท้ายหรือยังครับ\"","\"Have you read the last line, sir?\""],
  ["\"คนโกหกจะเล่าเรียงลำดับเป๊ะเกินไปเสมอ\"","\"A liar tells everything in a suspiciously perfect order.\""],
  ["\"วันนี้ท่านพักบ้างไหมครับ\"","\"Have you taken a break today, sir?\""],
  ["\"วาระที่เกินมา มันไม่ได้หายไปไหนนะครับ\"","\"Those extra terms don’t just disappear.\""],
  ["\"ผมจุดธูปให้ดวงที่เพิ่งไปแล้วครับ\"","\"I lit incense for the soul who just left.\""],
  ["\"เสบียงหมดอีกแล้ว\"","\"Out of supplies again.\""],
  ["\"ขอพักสิบนาทีได้ไหมครับ\"","\"Can I take ten minutes?\""],
  ["\"ผมทำได้ทุกอย่าง ขอแค่ได้นอน\"","\"I can do anything if I get some sleep.\""],
  ["ผมไม่ได้ตั้งใจครับ มันเป็นอุบัติเหตุ","It was an accident. I never meant to do it."],
  ["เขาเล่ามาผิดครับ ผมโดนใส่ร้าย","They got the story wrong. I was framed."],
  ["ตอนนั้นผมไม่มีทางเลือกจริง ๆ ท่าน","I had no choice at the time, sir."],
  ["ใคร ๆ เขาก็ทำกันทั้งนั้นครับ","Everyone did it."],
  ["ผมทำแค่ครั้งเดียวเองครับ ครั้งเดียวจริง ๆ","Just once. Only once, I swear."],
  ["ท่านครับ... จริง ๆ แล้วยังมีอีกเรื่องหนึ่ง","Sir... there’s something else."],
  ["ผมขอสารภาพครับ ผมกลัวท่านโกรธเลยไม่กล้าพูด","I confess. I was afraid you’d be angry."],
  ["ที่นิราอ่านไปยังไม่หมดครับ","There’s more to it than what Nira read."],
  ["ผมทำครับ ผมทำทุกอย่างที่ท่านว่าเลย ปล่อยผมเถอะ","I did it! Everything you said! Please let me go."],
  ["ใช่ครับ ๆ ผมผิดหมด อย่าเพิ่งตวาดครับ","Yes, yes, it’s all my fault. Please don’t shout."],
  ["ดิฉันไม่ได้ตั้งใจค่ะ มันเป็นอุบัติเหตุ","It was an accident. I never meant to do it."],
  ["เขาเล่ามาผิดค่ะ ดิฉันโดนใส่ร้าย","They got the story wrong. I was framed."],
  ["ตอนนั้นดิฉันไม่มีทางเลือกจริง ๆ ท่าน","I had no choice at the time, sir."],
  ["ใคร ๆ เขาก็ทำกันทั้งนั้นค่ะ","Everyone did it."],
  ["ดิฉันทำแค่ครั้งเดียวเองค่ะ ครั้งเดียวจริง ๆ","Just once. Only once, I swear."],
  ["ท่านค่ะ... จริง ๆ แล้วยังมีอีกเรื่องหนึ่ง","Sir... there’s something else."],
  ["ดิฉันขอสารภาพค่ะ ดิฉันกลัวท่านโกรธเลยไม่กล้าพูด","I confess. I was afraid you’d be angry."],
  ["ที่นิราอ่านไปยังไม่หมดค่ะ","There’s more to it than what Nira read."],
  ["ดิฉันทำค่ะ ดิฉันทำทุกอย่างที่ท่านว่าเลย ปล่อยดิฉันเถอะ","I did it! Everything you said! Please let me go."],
  ["ใช่ค่ะ ๆ ดิฉันผิดหมด อย่าเพิ่งตวาดค่ะ","Yes, yes, it’s all my fault. Please don’t shout."],
  ["หนูไม่ได้ตั้งใจค่ะ มันเป็นอุบัติเหตุ","It was an accident. I never meant to do it."],
  ["เขาเล่ามาผิดค่ะ หนูโดนใส่ร้าย","They got the story wrong. I was framed."],
  ["ตอนนั้นหนูไม่มีทางเลือกจริง ๆ ท่าน","I had no choice at the time, sir."],
  ["หนูทำแค่ครั้งเดียวเองค่ะ ครั้งเดียวจริง ๆ","Just once. Only once, I swear."],
  ["หนูขอสารภาพค่ะ หนูกลัวท่านโกรธเลยไม่กล้าพูด","I confess. I was afraid you’d be angry."],
  ["หนูทำค่ะ หนูทำทุกอย่างที่ท่านว่าเลย ปล่อยหนูเถอะ","I did it! Everything you said! Please let me go."],
  ["ใช่ค่ะ ๆ หนูผิดหมด อย่าเพิ่งตวาดค่ะ","Yes, yes, it’s all my fault. Please don’t shout."],
  ["อาตมาไม่ได้ตั้งใจ มันเป็นอุบัติเหตุ","It was an accident. I never meant to do it."],
  ["เขาเล่ามาผิด อาตมาโดนใส่ร้าย","They got the story wrong. I was framed."],
  ["ตอนนั้นอาตมาไม่มีทางเลือกจริง ๆ ท่าน","I had no choice at the time, sir."],
  ["ใคร ๆ เขาก็ทำกันทั้งนั้น","Everyone did it."],
  ["อาตมาทำแค่ครั้งเดียวเอง ครั้งเดียวจริง ๆ","Just once. Only once, I swear."],
  ["ท่าน... จริง ๆ แล้วยังมีอีกเรื่องหนึ่ง","Sir... there’s something else."],
  ["อาตมาขอสารภาพ อาตมากลัวท่านโกรธเลยไม่กล้าพูด","I confess. I was afraid you’d be angry."],
  ["ที่นิราอ่านไปยังไม่หมด","There’s more to it than what Nira read."],
  ["อาตมาทำ อาตมาทำทุกอย่างที่ท่านว่าเลย ปล่อยอาตมาเถอะ","I did it! Everything you said! Please let me go."],
  ["ใช่ ๆ อาตมาผิดหมด อย่าเพิ่งตวาด","Yes, yes, it’s all my fault. Please don’t shout."],
  ["กระจกวิเศษ","Magic Mirror"],
  ["เฉลยที่ไหน ความแรง และยมทูตที่เหมาะบนวงคำสั่ง พร้อมชี้ข้อที่นำไปสู่บาปหลัก","Reveals the station, intensity and keeper on the command wheel, and highlights a clue to the main sin."],
  ["ในห้องสอบสวน กดกระจกวิเศษเพื่อดูคำเฉลยบนวงคำสั่ง","Choose Magic Mirror in court to see the answers on the command wheel."],
  ["ผนึกน้ำแข็ง","Ice Seal"],
  ["น้ำแข็งซัดศัตรูทุกคน เลือดลด 30 และหยุดนิ่งตลอดหนึ่งรอบเต็ม","Deals 30 damage to every enemy and freezes them for a full round."],
  ["ในฉากต่อสู้ กดผนึกน้ำแข็งบนวงคำสั่ง ใช้พลังเวท","Choose Ice Seal on the battle command wheel. Costs MP."],
  ["สะกดจิต","Hypnosis"],
  ["สารภาพครบทุกเรื่องทันที 100% + เฉลยที่ไหนบนวงคำสั่ง ไม่เฉลยความแรงหรือยมทูต — การรื้อใจคนทำให้กรรมของท่านเพิ่ม · ได้จากการชนะบอสชายแดนโซน 3","Forces a full confession and reveals the station, leaving the keeper and intensity up to you. Intruding on a mind increases your karma. Defeat the Zone 3 border lord to learn it."],
  ["ในห้องสอบสวนหรือฉากต่อสู้ กดสะกดจิตบนวงคำสั่ง ใช้พลังเวท","Choose Hypnosis on the command wheel in court or battle. Costs MP."],
  ["เพื่อนร่วมทีมพุ่งทีละคน แล้วยามาปิดท้าย · พลังเวท 24 · คูลดาวน์ 5 เทิร์นยามา","Each ally strikes in turn before Yama finishes the attack. Costs 24 MP. Cooldown 5 Yama turns."],
  ["พลัง → ประสานพิพากษา → เลือกศัตรู · นาฬิกาไม่รีเซ็ตท่านี้","Choose Power → Team Judgment and select an enemy. The Magic Clock can’t reset this move."],
  ["ลูกไฟใหญ่","Big Fireball"],
  ["พลังลูกไฟแรงขึ้น 20 หน่วย","Fireball deals 20 extra damage."],
  ["ในฉากต่อสู้ กดลูกไฟ (แรงขึ้นอัตโนมัติ)","Select Fireball in battle. The extra damage applies automatically."],
  ["จรวดเพลิง","Flame Rocket"],
  ["ห่อหุ้มตัวด้วยไฟแล้วพุ่งชนศัตรู · ใช้พลังเวท 18 · ความเสียหายเริ่มต้น 65 หน่วย","Charge into the enemy cloaked in fire. Costs 18 MP. Base damage 65."],
  ["ในฉากต่อสู้ กดจรวดเพลิงบนวงคำสั่ง ใช้พลังเวท","Choose Flame Rocket on the battle command wheel. Costs MP."],
  ["พลังบ้าคลั่ง","Rage"],
  ["เพิ่มความเสียหาย 50% สำหรับการโจมตี 3 ครั้ง · คูลดาวน์ 3 เทิร์น · ใช้พลังเวท 20","Deal 50% more damage for three attacks. Cooldown 3 turns. Costs 20 MP."],
  ["ในฉากต่อสู้ กดบ้าคลั่งบนวงคำสั่ง ใช้พลังเวท","Choose Rage on the battle command wheel. Costs MP."],
  ["โจมตีศัตรูทุกคน คนละ 30 หน่วยและหยุดนิ่งตลอดหนึ่งรอบเต็ม · ใช้พลังเวท 12","Deal 30 damage to all enemies and freeze them for a full round. Costs 12 MP."],
  ["พัดสายลม","Fan of the Breeze"],
  ["โจมตีศัตรูทุกคนด้วยลม","Strike every enemy with a gust of wind."],
  ["ในฉากต่อสู้ กดพัดสายลมบนวงคำสั่ง ใช้พลังเวท","Choose Fan of the Breeze on the battle command wheel. Costs MP."],
  ["ให้ศัตรูแต่ละตัวโจมตีฝ่ายตัวเองในเทิร์นถัดไป","Each enemy attacks its own side on its next turn."],
  ["ในฉากต่อสู้ กดสะกดจิตบนวงคำสั่ง ใช้พลังเวท","Choose Hypnosis on the battle command wheel. Costs MP."],
  ["หอกวาลคีรี","Valkyrie Spear"],
  ["กวาดแทงศัตรูทุกคนด้วยหอก ความเสียหายต่อคนเท่าเดิม","Sweep through all enemies with a spear. Each target takes full damage."],
  ["ในฉากต่อสู้ กดหอกวาลคีรีบนวงคำสั่ง ใช้พลังเวท","Choose Valkyrie Spear on the battle command wheel. Costs MP."],
  ["นาฬิกาย้อนเวลา","Magic Clock"],
  ["คืนคูลดาวน์ให้ทีม ยกเว้นประสานพิพากษา","Refreshes all party cooldowns except Team Judgment."],
  ["ในฉากต่อสู้ เลือกไอเท็ม → นาฬิกาย้อนเวลา ไม่ใช้พลังเวท · ใช้ได้ครั้งเดียวต่อชุดการต่อสู้","In battle, choose Items → Magic Clock. Costs no MP. Once per battle sequence."],
  ["ตั้งแก๊งคอลเซ็นเตอร์หลอกคนแก่", "Ran a call centre that scammed older people"],
  ["ขายอาหารเสริมปลอมอ้างว่ารักษามะเร็ง", "Sold fake supplements as a cure for cancer"],
  ["โกงตาชั่งที่ตลาดมาสามสิบปี", "Rigged the market scales for thirty years"],
  ["มีอีกบ้านโดยที่ทางบ้านไม่รู้ทั้งชีวิต", "Kept a second family secret for life"],
  ["หลอกเด็กว่าจะแต่งงานเพื่อเอาเงิน", "Tricked a youngster out of money with a promise of marriage"],
  ["ขับรถชนแล้วหนี ทิ้งคนเจ็บไว้กลางถนน", "Fled a crash and left the victim in the road"],
  ["ทารุณหมาแมวจรแล้วถ่ายคลิปลงโซเชียล", "Abused stray animals and posted videos online"],
  ["ตีลูกจนต้องเข้าโรงพยาบาลหลายครั้ง", "Beat a child so badly they repeatedly needed hospital care"],
  ["ใส่ความเพื่อนร่วมงานจนเขาตกงาน", "Framed a colleague and cost them their job"],
  ["ปั่นข่าวปลอมจนมีคนฆ่าตัวตาย", "Spread lies that drove someone to suicide"],
  ["นินทาจนครอบครัวเขาแตกกัน", "Broke up a family through gossip"],
  ["ตั้งวงพนันในหมู่บ้านจนคนเสียบ้าน", "Ran a gambling ring that cost villagers their homes"],
  ["ส่งยาให้เด็กมัธยมหน้าโรงเรียน", "Delivered drugs to pupils outside a secondary school"],
  ["ทิ้งของเสียโรงงานลงคลองชุมชน", "Dumped industrial waste into the village canal"],
  ["ตัดไม้ป่าต้นน้ำไปขาย", "Logged a protected watershed for profit"],
  ["จอดรถขวางประตูบ้านคนอื่นสิบปี", "Blocked a neighbour’s driveway for ten years"],
  ["เผาหญ้าจนควันเข้าโรงพยาบาล", "Burned grass and filled a hospital with smoke"],
  ["ทิ้งพ่อแม่ไว้ที่บ้านพักคนชราแล้วไม่กลับไปอีก", "Left elderly parents in a care home and never visited"],
  ["เอาเงินที่แม่เก็บไว้ไปใช้จนหมด", "Spent all of Mother’s savings"],
  ["ยักยอกเงินกองบุญของหมู่บ้าน", "Stole the village’s religious donations"],
  ["ขโมยฐานข้อมูลคนไข้ไปขายในตลาดมืด", "Sold stolen patient records on the black market"],
  ["สร้างแอปกู้เงินปลอมดูดรายชื่อทั้งโทรศัพท์", "Used a fake lending app to steal phone contacts"],
  ["ปล่อยข่าวปลอมด้วยภาพตัดต่อจนคนบริสุทธิ์ถูกไล่ออกจากงาน", "Used doctored images to spread lies that cost an innocent person their job"],
  ["สั่งฝูงบัญชีอัตโนมัติรุมข่มขู่เด็กจนไม่กล้าไปโรงเรียน", "Used bots to intimidate a child into staying home from school"],
  ["เจาะระบบโรงพยาบาลแล้วล็อกเครื่องช่วยชีวิตเรียกค่าไถ่", "Held hospital life support equipment to ransom"],
  ["เปิดเว็บพนันให้เยาวชนและซ่อนเส้นทางเงินด้วยคริปโต", "Ran an online gambling site for minors and concealed payments with cryptocurrency"],
  ["ตัดต่อเสียงพ่อแม่เพื่อหลอกเอาเงินจากลูกของเขา", "Faked parents’ voices to swindle their children"],
  ["เคยบวชให้แม่หนึ่งพรรษา", "Spent a rainy season as a monk in honour of Mother"],
  ["บริจาคเลือดครบ 40 ครั้ง", "Donated blood forty times"],
  ["เคยกระโดดลงคลองช่วยเด็กจมน้ำ", "Jumped into a canal to save a drowning child"],
  ["ส่งเสียหลานเรียนจนจบทั้งที่ไม่ใช่ลูก", "Paid for a relative’s education through graduation"],
  ["ปล่อยปลาทุกวันเกิดมาตลอดชีวิต", "Released fish on every birthday"],
  ["ชายวัยกลางคน", "Middle-aged Man"],
  ["หญิงวัยกลางคน", "Middle-aged Woman"],
  ["หญิงวัยเกษียณ", "Retired Woman"],
  ["คนขับรถรับจ้าง", "Taxi Driver"],
  ["แม่ค้าตลาดนัด", "Market Vendor"],
  ["พนักงานออฟฟิศ", "Office Worker"],
  ["นายหน้าที่ดิน", "Land Broker"],
  ["เจ้าของหอพัก", "Dormitory Owner"],
  ["แม่ค้าออนไลน์", "Online Seller"],
  ["นักศึกษาเพิ่งจบ", "Recent Graduate"],
  ["ใครเป็นคนเล่าเรื่องนี้ให้ท่านฟัง ขอให้เขามายืนตรงนี้ด้วย", "Who told you this? Bring them here to face me."],
  ["อ่านช้า ๆ ทีละข้อสิท่าน รีบอ่านอย่างนั้นจะให้ทักตรงไหนทัน", "Read it slowly, one charge at a time. How can I object if you rush?"],
  ["ท่านถามมาสองเรื่องในคำเดียว จะให้ตอบเรื่องไหนก่อน", "That was two questions. Which should I answer first?"],
  ["ฟังจนจบก่อนสิท่าน ปลายปากกาของนิราจ่ออยู่แล้ว", "Hear me out. Nira already has her pen poised."],
  ["ที่จำได้แม่นคือหลังจากนั้น ส่วนก่อนหน้านั้นมันเลือน ๆ", "I remember what came after. What came before is hazy."],
  ["คำที่นิราอ่านฟังดูคุ้นอยู่ จะให้ยืนยันตอนนี้ก็เร็วไป", "What Nira read sounds familiar. It’s too early to say for sure."],
  ["มีเรื่องอื่นในเล่มด้วยนี่ท่าน จะถามแต่หน้านี้หรือ", "There’s more in that book. Why keep asking about this page?"],
  ["ถ้าถามว่ารู้จักไหม ก็รู้จัก แต่รู้จักกับรู้เห็นมันคนละอย่าง", "Yes, I knew them. That doesn’t mean I knew what happened."],
  ["ขอตอบเฉพาะที่ท่านถามดีกว่า เดี๋ยวจะพาคนอื่นเดือดร้อน", "I’ll stick to your question. I don’t want anyone else in trouble."],
  ["ท่านปิดชื่อในบัญชีไว้ก่อน แล้วให้คนกล่าวหาชี้เองว่าเงินถึงมือใคร", "Cover the name in the ledger. Let my accuser point out who got the money."],
  ["ตอนนั้นเราคุยกันไว้ยังไงหรือ… เรื่องนี้ให้เจ้าตัวเล่าเองดีกว่า", "What did we agree on? Perhaps they should tell you themselves."],
  ["เอาคำคนที่เห็นกับตามาอ่าน คนที่ได้ยินทีหลังจะไปรู้อะไร", "Read the eyewitness account. What would anyone else know?"],
  ["อ่านทั้งประโยคสิท่าน ตัดมาแค่ครึ่งเดียวใครก็เสียคน", "Read the whole sentence. Half a sentence can ruin anyone."],
  ["กลิ่นเหล้าอย่างเดียวบอกได้ด้วยหรือว่าใครทำอะไร", "Can the smell of drink tell you who did what?"],
  ["เรื่องของใครก็ให้คนนั้นมาพูด อย่าเอาคำคนอื่นมาแทนเขา", "Let those involved speak for themselves."],
  ["คนในบ้านยังพูดกันไม่จบ คนนอกชิงเขียนสำนวนเสียแล้ว", "Outsiders wrote their report before our family even finished talking."],
  ["ดื้อและต่อต้าน", "Defiant"],
  ["ยอมรับและพร้อมแก้ไข", "Ready to make amends"],
  ["ใช้กล่องยา", "Use medkit"],
  ["ไม่มีกล่องยาในกระเป๋า", "No medkits in your bag"],

  ["ชี้ข้อในสำนวนที่นำไปสู่บาปหลัก ถ้าไม่มีจะบอกตรง ๆ · คูลดาวน์ 2 นาที", "Highlights a clue to the main sin, or tells you if there is none. Cooldown 2 minutes."],
  ["ใช้ทำอะไร:", "What it does"],
  ["ในห้องสอบสวน กดตวาดข่มขู่ แล้วกดสอบสวนข้อที่มี 💢", "In court, use Intimidating Roar, then question the statement marked 💢."],
  ["วิธีใช้:", "How to use it"],
  ["เข้าใจแล้ว", "Got it"],
  ["ซูมเข้า / Zoom in", "Zoom in"],
  ["บุคลากรและเสบียง", "Crew and supplies"],
  ["ทีมประจำโซน", "Zone crew"],
  ["สถานะยมบาทน้อย", "Yama’s status"],
  ["ยศยมบาท", "Rank"],
  ["นักเรียนหญิง", "Schoolgirl"],
  ["คำสั่งออกหมาย", "Issue a warrant"],
  ["คำสั่งคดี", "Case actions"],
  ["ต้องมีที่ว่างในตะราง", "You need a free cell."],
  ["เบี้ยวหนี้เพื่อนแล้วบล็อกทุกช่องทาง", "Defaulted on a loan from a friend and blocked all contact"],
  ["ปล่อยเงินกู้นอกระบบ ทวงจนคนหนีออกจากบ้าน", "Hounded borrowers out of their homes over illegal loans"],
  ["สีของวิญญาณ", "Spirit colours"],
  ["ดูสีที่ชื่อวิญญาณ", "Check the colour beside the name"],
  ["สีและไอคอนหน้าชื่อวิญญาณบอกพฤติกรรมของเขา ไม่เปลี่ยนแม้สอบสวนแล้ว (คนละเรื่องกับสีตัวเลขในสำนวน)", "The colour and icon beside a spirit’s name show its behaviour. They stay the same after questioning. The numbers in the file use a different colour code."],
  ["ถัดไป", "Next"],
  ["จัดทีมต่อสู้ เพื่อเตรียมรับมือศัตรูที่กำลังมาถึง", "Choose your fighters before the enemy arrives."],
  ["เสร็จแล้ว", "Done"],
  ["ให้ข้าวปั้น", "Give rice ball"],
  ["ให้ข้าวปั้น ทัณฑ์", "Give Taan a rice ball"],
  ["พักศาลาน้ำชา", "Rest at the Tea Pavilion"],
  ["พักศาลาน้ำชา ทัณฑ์", "Send Taan to rest"],
  ["ออกจากทีมต่อสู้", "Remove from party"],
  ["หนังสือคู่มือ", "Handbook"],
  ["วิธีเล่น", "How to play"],
  ["ภารกิจ", "Quests"],
  ["รับเรื่องจากเจ้าของภารกิจเมื่อเดินไปคุยด้วย งานที่รับแล้วบันทึกต่อในช่องเซฟเดิม", "Talk to a quest giver to get started. Accepted quests stay in this save slot."],
  ["ยังไม่มีภารกิจที่รับไว้", "No active quests."],
  ["ยังไม่มีเรื่องใหม่ที่พร้อมให้รับ", "No new quests available."],
  ["ยังไม่มีภารกิจที่ปิดแล้ว", "No completed quests."],
  ["บารมี", "HP"],
  ["ระเบียบ", "Order"],
  ["กรรมท่าน", "Your karma"],
  ["เกมบันทึกเองอัตโนมัติทุกไม่กี่วินาที ปิดแล้วเปิดใหม่เล่นต่อได้", "The game saves automatically every few seconds. Reopen it to continue."],
  ["ได้รับเมื่อผู้ตรวจการพาไปถึงประตูโซนบูรพา", "Unlocked when the inspector takes you to the Eastern Gate."],
  ["เปลี่ยนภาษา / change language", "Change language"],
  ["วิญญาณขัดขืน", "Defiant spirit"],
  ["ผู้ที่กำลังลงมือ", "Acting now"],
  ["ลำดับถัดไป", "Up next"],
  [" · กระจกเฉลย", " · Mirror’s answer"],
  ["กระจกวิเศษ ✓", "Magic Mirror ✓"],
  ["ใช้แล้ว", "Used"],
  ["จำเป็น", "Required"],
  ["คดีสุดท้าย", "Final case"],
  ["คดีนี้", "This case"],
  ["เลือกครบตามกระจกแล้ว · ออกหมายได้", "All choices match the mirror. Issue the warrant."],
  ["เลือก ที่ไหน ใครคุม และความแรง ตามตัวเลือกที่มีเครื่องหมาย ✓", "Choose the location, keeper and intensity marked ✓."],
  ["ปิด · บันทึกคดีไว้", "Close and save case"],
  ["บอสโซน 4", "Zone 4 boss"],
  ["สอบสวน", "Question"],
  ["ข้อกล่าวหา", "Charges"],
  ["คำแนะนำ", "Hints"],
  ["บอสพ่ายแพ้แล้ว ถูกพันธนาการและนำมาต่อหน้าศาล", "The defeated boss has been bound and brought to court."],
  ["กระจกวิเศษเปิดเผยคำตัดสิน", "The Magic Mirror reveals the verdict"],
  ["✓ สถานที่:", "✓ Location"],
  ["✓ ผู้คุม:", "✓ Keeper"],
  ["ความแรงสูงสุด", "Maximum intensity"],
  ["เปิดเมนูแต่ละหัวข้อ แล้วเลือกตัวเลือกที่มี ✓", "Open each menu and select the option marked ✓."],
  ["เปิดเมนูพลัง", "Open powers"],
  ["กระจกวิเศษเปิดเผยความจริงครบแล้ว · รอคำตัดสินจากยามา", "The mirror has revealed the truth. Awaiting judgment."],
  ["นิราอ่านข้อกล่าวหาต่อหน้าศาลแล้ว · รอใช้พลังกระจกวิเศษ", "Nira has read the charges. Use the Magic Mirror."],
  ["ตำแหน่ง · ยมบาทน้อย", "Rank · Junior Judge"],
  ["เลือกพลังกระจกวิเศษ", "Select the Magic Mirror"],
  ["นิรา: คดีนี้ต้องใช้กระจกวิเศษค่ะ", "Nira: We need the Magic Mirror for this case, sir."],
  ["เลือก พลัง → กระจกวิเศษ แล้วเลือกสถานที่ ผู้คุม และความแรงตามคำเฉลย", "Choose Power → Magic Mirror, then match the location, keeper and intensity to its answer."],
  ["กำลังทำ ({count})", "Active ({count})"],
  ["พร้อมให้ไปคุย ({count})", "Available ({count})"],
  ["เสร็จแล้ว ({count})", "Completed ({count})"],
  ["บันทึกเนื้อเรื่อง", "Story notes"],
  ["พักระหว่างเหตุการณ์หลัก", "Paused during a story event"],
  ["รับแล้ว", "Accepted"],
  ["ยังไม่ได้รับ", "Not accepted"],
  ["เดินไปคุยกับเจ้าของภารกิจเพื่อรับเรื่อง", "Talk to the quest giver to accept."],
  ["ปิดเรื่องและรับรางวัลแล้ว", "Quest complete. Rewards collected."],
  ["หน้า {page} จาก {total}", "Page {page} of {total}"],
  ["เลือกผู้คุมให้ตรงสี", "Match the keeper to the colour"],
  ["🔮 ม่วง → กานต์ · 🔥 แดง → เพลิง · 🍃 เขียว → บุญ ผู้คุมที่ตรงสีจะมีป้าย \"เหมาะกับลักษณะนี้\"", "🔮 Purple → Kan · 🔥 Red → Plerng · 🍃 Green → Boon. Look for the matching trait badge."],
  ["สีไม่ใช่ความผิด", "Colour shows behaviour"],
  ["สีบอกพฤติกรรม ไม่ได้บอกว่ากรรมหนักหรือเบา ดูรายละเอียดผู้คุมทุกคนได้ในหนังสือคู่มือด้านบน", "Colour tells you how a spirit behaves. Check the file to judge the severity of the offence. See the handbook above for keeper details."],
  ["ลักษณะ: {trait}", "Trait · {trait}"],
  ["ปิดบังความจริง", "Concealing the truth"],
  ["ทีมต่อสู้", "Battle party"],
  ["ทีมคนงาน", "Workers"],
  ["หน้าที่", "Duty"],
  ["พร้อมช่วยรบ", "Ready to fight"],
  ["เข้าทีมต่อสู้", "Add to party"],
  ["ไปกินที่โรงอาหาร", "Eat at the canteen"],
  ["เลิกจ้าง", "Dismiss"],
  ["พักฟื้น", "Recovering"],
  ["รอข้าวปั้น", "Waiting for food"],
  ["นั่งพัก", "Resting"],
  ["พ่อครัว", "Cook"],
  ["ซ่อม/ตรวจงาน", "Repairs"],
  ["สร้าง/ตรวจงาน", "Construction"],
  ["กำหนดหน้าที่ของคนงานในโซนนี้", "Assign duties to workers in this zone."],
  ["ความอิ่ม", "Satiety"],
  ["ผู้นำทาง · เดินไปกับทีม", "Guide · Travels with the party"],
  ["ท่านคะ ตรานี้ยังไม่ได้ประทับ", "Sir, this document still needs your seal."],
  ["ตวาดข่มขู่", "Intimidating Roar"],
  ["คำสั่งต่อสู้", "Battle commands"],
  ["เลือก / Select", "Select"],
  ["ยักษ์ทวารบาล", "Gate Guard"],
  ["ลุงแจว", "Lung Chaew"],
  ["วาลดริก", "Valdric"],
  ["ทัณฑสูร", "Tanthasura"],
  ["โทรจัน-9", "Trojan-9"],

  ['ท่านดูบุญของผมด้วยนะครับ — ช่วยงานศพคนในหมู่บ้านไม่เคยเว้นสักงาน', 'Count my merit too: I never missed helping at a single funeral in the village.'],
  ['จำช่วงหัวค่ำได้ดีทีเดียว ท่านเริ่มถามจากตรงนั้นก่อนได้ไหม', 'The early evening I remember just fine. Could you start your questions there?'],
  ['หม่อมฉันไม่เคยมีใจให้ใครนอกจากพี่ขุนแผนเลยเจ้าค่ะ', 'I have never given my heart to anyone but Khun Phaen, my lord.'],
  ['ท่านดูบุญของหม่อมฉันด้วยเจ้าค่ะ หม่อมฉันซื่อสัตย์ต่อสามีทั้งสองตลอดมา', 'Please count my merit too, my lord. I was always faithful to both my husbands.'],
  ['เรื่องที่ผู้คนเดือดร้อนเพราะการแย่งชิงหม่อมฉัน หม่อมฉันรับเจ้าค่ะ ไม่ว่าหม่อมฉันตั้งใจหรือไม่', 'People suffered because of the fight over me. That I accept, my lord, whether I meant it or not.'],
  ['หม่อมฉันไม่ขอให้ท่านเมตตาเพราะหม่อมฉันเป็นหญิง หรือเพราะผู้คนเล่าเรื่องหม่อมฉันด้วยความสงสาร ขอเพียงให้ท่านเขียนความจริงลงหมาย', 'I do not ask for mercy just because I am a woman, or because people tell my story with pity. I ask only that you write the truth in the warrant.'],
  ['ข้าเคยหยิบผลไม้จากสวนใต้เขาจริงท่าน ปีเดียวคือปีแล้งจัดที่ฝูงข้ากำลังจะหิวตาย แต่ข้าวางผลท้อที่ดีที่สุดไว้แทนทุกครั้ง', 'I did take fruit from the orchards below the mountain, my lord. Only one year, the great drought, when my troop was about to starve. But every time, I left the troop\'s best peach in its place.'],
  ['บัญชีว่าข้าลักซ้ำซาก ข้าไม่รู้ว่าซ้ำซากของท่านนับจากตรงไหน ข้านับได้แค่ปีเดียว', 'The ledger says I stole repeatedly. I don\'t know where your ‘repeatedly’ starts counting. I count only one year.'],
  ['ข้าจำได้แค่ว่าข้านอนหลับกลางวันอยู่หลังม่านน้ำ ตื่นมาก็ยืนอยู่หน้าศาลนี้แล้ว ไม่มีลิงตัวไหนมานั่งเฝ้าข้าเลยสักตัว', 'All I remember is taking a midday nap behind the waterfall. I woke up standing before this court. Not a single ape had sat watch over me.'],
  ['ข้าไม่ขออะไรจากศาลนี้ ขอแค่ให้ลิงตัวเล็กในฝูงรู้ว่าข้าไม่ได้ทิ้งพวกเขาไป', 'I ask nothing of this court. Only let the little ones in my troop know I did not abandon them.'],
  ['ฉันไม่เคยล่าตัวที่ไม่ได้ทำร้ายใคร', 'I never hunted a wolf that had not harmed anyone.'],
  ['ท่านดูบุญของฉันด้วย ฉันล่าแต่ตัวที่เป็นอันตราย', 'Count my merit too: I hunted only the wolves that were dangerous.'],
  ['เลี้ยงหมาจรมาทั้งชีวิต 14 ตัว', 'Raised 14 stray dogs over a lifetime'],
  ['ช่วยงานศพคนในหมู่บ้านไม่เคยเว้นสักงาน', 'Never missed helping at a single funeral in the village'],
  ['เมาแล้วขับ แต่รอดมาได้ทุกครั้ง', 'Drove drunk and got away with it every time'],
  ['โกงที่ดินที่ญาติยกให้วัด', 'Cheated a temple out of land a relative had donated'],
  ['ผิดกาม : มีสามี 2 คน สุดท้ายเลือกไม่ได้จนทำให้ถูกประหาร', 'Sexual misconduct: had 2 husbands, could not choose between them in the end, and was executed for it'],
  ['เสียสละ เพื่อลูกชายทุกอย่าง ทั้งๆที่เจอเหตุร้ายและพลัดพรากหลายครั้ง', 'Sacrificed everything for her son, despite repeated misfortune and separation'],
  ['ซื่อสัตย์ต่อสามีทั้งสองตลอดมา', 'Was always faithful to both husbands'],
  ['ใจเอนเอียงไปทั้งสองฝ่าย ไม่เลือกให้ชัดว่าจะอยู่กับใคร', 'Her heart leaned toward both men. She never clearly chose which one to be with'],
  ['การแย่งชิงตัวนางก่อให้เกิดความบาดหมางและเดือดร้อนหลายครั้ง', 'The fight over her caused bad blood and suffering many times'],
  ['ถูกบังคับให้ไปอยู่เรือนขุนช้างหลังมีข่าวว่าขุนแผนตายในศึก โดยไม่มีโอกาสเลือกด้วยตนเอง', 'Forced to move into Khun Chang\'s house after news that Khun Phaen had died in battle, with no chance to choose for herself'],
  ['ขนหงอกทั้งตัว หลังโกงเล็กน้อย นั่งยอง ๆ กอดห่อผลท้อแห้งไว้แน่น สายตาสงบ ไม่เหมือนผู้ถูกเรียกมารับโทษ', 'Gray from head to toe, back slightly bent, he squats hugging a bundle of dried peaches tight. His eyes are calm, not those of one called in for punishment'],
  ['พาฝูงข้ามปีแล้งจัดจนหาน้ำเจอ ไม่มีลิงตัวใดในฝูงอดตาย', 'Led the troop through a great drought until they found water. Not one of them starved'],
  ['ทุกครั้งที่ต้องหยิบผลไม้ในสวนชาวบ้าน วางผลท้อที่ดีที่สุดของฝูงไว้ตรงประตูสวนแทนเสมอ', 'Every time he had to take fruit from a villager\'s orchard, he left the troop\'s best peach at the orchard gate in its place'],
  ['ไม่เคยแย่งอาหารจากลิงตัวเล็กในฝูง', 'Never took food from the little ones in the troop'],
  ['ตามบัญชี ระบุว่าลักผลไม้จากสวนชาวบ้านใต้เขาซ้ำซาก กำหนดรับโทษเก้าวาระ', 'By the ledger, repeatedly stole fruit from villagers\' orchards below the mountain. Sentence: nine terms'],
  ['หม่อมฉันรู้ว่าหม่อมฉันผิดเจ้าค่ะ จะให้ผิดมากหรือน้อย หม่อมฉันขอฟังจากท่าน', 'I know I did wrong, my lord. As for how great a wrong, I would hear it from you.'],
  ['นางนิ่งไปนาน แล้วพูดเบา ๆ ว่า "...หม่อมฉันเสียดายเรือนหลังนั้นอยู่บ้างเจ้าค่ะ ท่านถามตรง ๆ หม่อมฉันก็ไม่กล้าโกหก"', 'She is silent a long while, then says softly, "...Part of me hated to give up that house, my lord. You ask me directly, so I dare not lie."'],
  ['ข้าไม่ได้มาขอให้ใครช่วยหรอกท่าน แต่ข้ายังไม่ได้ลาฝูงเลย ข้านอนหลับอยู่หลังม่านน้ำแท้ ๆ', 'I did not come to ask for anyone\'s help, my lord. But I never said goodbye to my troop. I was only asleep behind the waterfall.'],
  ['เขาถอนหายใจเบา ๆ แล้วพูดเรื่องเดิมซ้ำด้วยน้ำเสียงราบเรียบ', 'A soft sigh, and the same words again in an even voice.'],
  ['ข้าวสารที่ขาด', 'The Missing Rice'],
  ['ผมไม่ได้หลับสนิทมานานแล้วครับ ไม่ได้พูดเล่นนะ เพราะเรื่องที่จะเล่านี่แหละ', 'I haven\'t slept soundly in a long time. No joke. It\'s because of what I\'m about to tell you.'],
  ['ตรวนที่ไม่ได้ตีเอง', 'Shackles Forged by Another'],
  ['ท่านมาจริง ๆ ข้าตีตรวนตามหมายมาสามสิบปี ไม่เคยถามชื่อคนที่ถูกล่าม ลูกมือของข้าเคยถูกสั่งให้ตีตรวนใส่คนที่ใคร ๆ ก็รู้ว่าไม่ผิด เขารู้ว่าคนนั้นไม่ผิด แต่ก็เงียบ', 'You really came. For thirty years I\'ve forged shackles by warrant and never asked a prisoner\'s name. My apprentice was once ordered to shackle someone everyone knew was innocent. He knew it too, and he kept quiet.'],
  ['ไฟที่ไม่มีใครขอโทษ', 'The Fire No One Apologized For'],
  ['ผมไม่ได้ตั้งใจให้น้องเอาอย่างครับ ตอนนั้นผมก่อไฟแรงเกินจนโรงนาข้างบ้านลุกทั้งหลัง แต่ไม่มีใครเอาผิดผม น้องเลยคิดว่าไฟไม่มีโทษ', 'I never meant for my brother to copy me. Back then I built a fire so big that the neighbor\'s whole barn went up, but no one held me to account. So he figured there\'s no punishment for fire.'],
  ['อย่าใส่แรงเกินนะท่าน เดี๋ยวมันไม่จำ มันแค่เกลียด', 'Too hard, and all they learn is hate.'],
  ['สมัยก่อนคิวยาวกว่านี้สามเท่า', 'Back then, the line was triple this.'],
  ['ดิฉันไม่ออกหมายให้ถ้าเอกสารไม่ครบค่ะ', 'No complete file, no warrant.'],
  ['เจ้าของกิจการ', 'Business Owner'],
  ['นางวันทอง', 'Wanthong'],
  ['ลิงเฒ่าแห่งเขาฮวยก๊วย', 'Old Mountain Ape'],
  ['หญิงชราผู้ถูกเรียกว่าหนูน้อยหมวกแดง', 'Old Red Riding Hood'],
  ['ครูเกษียณผู้ถูกเขียนบัญชีทับ', 'Retired Teacher, Altered Ledger'],
  ['คนงาน', 'Worker'],
  ['อดีตข้าราชการ', 'Former Official'],
  ['เสมียน', 'Clerk'],
  ['ผู้บริหาร', 'Executive'],
  ['หญิงชรา', 'Old Woman'],
  ['บอสโซนสุวรรณภูมิ', 'Suvarnabhumi Zone Boss'],
  ['ยมราชพี่ใหญ่ · พี่ชายของยมบาทน้อย · ผู้ตรวจการสาขาสุวรรณภูมิ', 'Eldest Yama · Little Yama\'s big brother · Inspector, Suvarnabhumi Branch'],
  ['บอสโซนปัจฉิม', 'West Zone Boss'],
  ['บอสโซนบูรพา', 'East Zone Boss'],
  ['บอสนรกเครือข่าย', 'Cyberhell Boss'],
  ['จอมข้อมูลไซเบอร์ · ผู้ตรวจการระบบประจำนรกเครือข่าย', 'Cyber Data Overlord · System Inspector of Cyberhell'],
  ['ผีบุกเข้าโซน', 'Ghosts Storm the Zone'],
  ['บัญชาการประสานยมทูตพิพากษา', 'Team Judgment'],
  ['กระทะทองแดง', 'Cauldron'],
  ['ดงต้นงิ้ว', 'Silk-Cotton Grove'],
  ['ป่าดาบอสิปัตตะ', 'Sword Forest'],
  ['ลานตรากตรำ', 'Toil Yard'],
  ['เพลิง', 'Plerng'],
  ['ว่ากล่าว', 'Reprimand'],
  ['เบา', 'Light'],
  ['ปานกลาง', 'Medium'],
  ['หนัก', 'Heavy'],
  ['มหันต์', 'Extreme'],
  ['โซนบูรพา', 'The East'],
  ['โซนปัจฉิม', 'The West'],
  ['นรกเครือข่าย', 'Cyberhell'],
  ['ศาลาน้ำชา', 'Tea Pavilion'],
  ['มัวเมา', 'Intoxication'],
  ['ฉ้อโกง', 'Fraud'],
  ['ข้ออ้างของเขา — เลือกข้อที่ขัดกับสำนวน', 'Their claims — pick the one that contradicts the file'],
  ['ผิดกาม', 'Sexual misconduct'],
  ['เบียดเบียน', 'Exploitation'],
  // the fifth station card, peeking under the list in the trailer's "where" panel
  ['โลกันตนรก', 'Lokantara Hell'],
  ['อกตัญญู', 'Ingratitude'],
  ['ฆ่า/ทำร้าย', 'Violence'],
  ['วจีทุจริต', 'Harmful speech'],
  ['ไม่ผูกกับสีวิญญาณ', 'Not tied to a soul color'],
  ['ว่าง', 'Idle'],
  ['วิญญาณสีแดง', 'Red souls'],
  ['วิญญาณสีเขียว', 'Green souls'],
  ['จัดทีมยมทูต', 'Manage reapers'],
  ['จัดทีม', 'Manage team'],
  ['ดูแลสำนวน', 'Files'],
  ['เฝ้าประตู', 'Gate'],
  ['⚠ ท่าไม้ตาย', '⚠ Ultimate'],
  ['รับส่งวิญญาณ', 'Escort'],
  ['พัก / Pause', 'Pause'],
  ['ฝึกความสามัคคี / Team rope jump', 'Team rope jump'],
  ['กระโดด! / JUMP!', 'JUMP!'],
  ['กระโดด / Jump', 'Jump'],
  ['เตรียม / READY', 'READY'],
  ['ลำดับถัดไป / Next', 'Next'],
  ['ยามา / Yama', 'Yama'],
  // wording changed by Claudy after the translation (they replace the story file's own English)
  ['ในวัยเด็ก หมาป่าตัวหนึ่งหลอกให้เธอเดินออกนอกทางจนไปถึงบ้านยายช้า เธอกลัวและโทษตัวเองมาตลอดชีวิต', 'When she was a child, a wolf tricked her off the path so that she reached her grandmother’s house late. She was afraid, and has blamed herself all her life.'],
  ['"ฉันแค่ปกป้องหมู่บ้าน ไม่มีใครในนั้นต้องกลัวป่าอีกเพราะฉัน"', '"I only protected the village. Because of me, no one there has to fear the forest anymore."'],
  ['ท่านถามว่าเมื่อครู่ท่านบอกว่าโอนเงินเพราะเสียงลูกสาว ท่านเชื่อคนแปลกหน้าแล้ว ไม่ใช่หรือ เขานิ่งไป — มีแต่เสียงที่เหมือนคนที่ท่านรัก ที่เขาเชื่อ', 'You ask: he said he sent the money because of his daughter’s voice, so didn’t he believe a stranger after all? He goes still. All he believed was a voice like that of someone he loved.'],
]);

const look = s => WORDS.get(s) ?? NAMES.get(s) ?? FROM_STORY.get(s);

// The game substitutes the speaker's pronouns before the court draws a line.
for (const [template, englishLine] of [
  [
    "จะจดก็จดไป แต่เว้นที่ไว้ให้คำของ{i}ด้วย",
    "Write it down, but leave room for my side."
  ],
  [
    "คำเดียวที่{i}ทัก ทำไมคนจดถึงข้ามไปเสียล่ะ",
    "Why did the clerk skip the one word I disputed?"
  ],
  [
    "นิราวางสำนวนลงก่อนเถอะ {i}พูดกับท่านอยู่",
    "Put the file down, Nira. I’m speaking to the judge."
  ],
  [
    "รู้ไหมว่า{i}รอฟังอะไรอยู่ คำของคนที่อยู่ตรงนั้นจริง ๆ",
    "I’m still waiting to hear from someone who was actually there."
  ],
  [
    "ถ้า{i}พยักหน้าแค่เพราะอยากกลับ ท่านจะเอาไปนับว่าจริงหรือ",
    "If I nod just to go home, will you take that as the truth?"
  ],
  [
    "เดี๋ยวก่อน ใครพูดว่า “ตั้งใจ” คำนั้นไม่ได้ออกจากปาก{i}",
    "Wait, who said “deliberately”? I never said that."
  ],
  [
    "ขออ่านบรรทัดเมื่อกี้อีกที {i}ติดใจอยู่คำหนึ่ง",
    "Read that line again. One word bothers me."
  ],
  [
    "ตราศาลประทับได้บนกระดาษ จะให้ประทับลงบนปาก{i}ด้วยหรือ",
    "You can put the court’s seal on paper. Are you going to seal my lips too?"
  ],
  [
    "คราวนั้นหรือ… ท่านหมายถึงคราวไหนนะ{i}กลัวจะเล่าคนละเรื่อง",
    "That time… which time? I’d hate to tell you the wrong story."
  ],
  [
    "ขอให้อ่านท่อนท้ายก่อน เผื่อ{i}จะนึกต้นเรื่องออก",
    "Read the end first. It might remind me of the beginning."
  ],
  [
    "ตอนนั้นใคร ๆ ก็เล่ากันอย่างนี้ {i}แยกไม่ออกแล้วว่าฟังมาจากใคร",
    "Everyone was saying it then. I can’t remember who told me."
  ],
  [
    "ที่เล่าไปเมื่อครู่เป็นส่วนที่{i}จำได้ ส่วนที่เหลือ… ขอคิดก่อน",
    "I told you what I remember. Give me a moment for the rest."
  ],
  [
    "นิราลองอ่านวันให้ฟังอีกทีสิ บางที{i}อาจจำสลับกัน",
    "Read the date again, Nira. I may have mixed up the days."
  ],
  [
    "ฟังจากปาก{i}คงได้เท่าที่ท่านจดไว้แล้วล่ะ",
    "I doubt I can tell you more than you’ve written down."
  ],
  [
    "ถ้าจะจดชื่อใครเพิ่ม ขอให้เว้นชื่อ{i}ไว้ก่อนจนกว่าจะถามคนอื่น",
    "Leave my name out until you’ve questioned the others."
  ],
  [
    "ตัวเลขพวกนี้{i}จำไม่แม่น ให้พูดคร่าว ๆ จะได้ไหม",
    "I don’t remember the figures. Can I give you an estimate?"
  ],
  [
    "เรื่องในบ้าน ถ้าจะฟังเขาก็ต้องฟัง{i}จนจบเหมือนกัน",
    "If you’ll hear their side of a family matter, hear mine all the way through."
  ],
  [
    "จำได้ว่าตกใจกันหมด ใครยืนตรงไหนบ้าง{i}เรียงให้ท่านฟังไม่ถูกแล้ว",
    "Everyone panicked. I can’t remember who stood where."
  ],
  [
    "คำมันผ่านมาหลายปากแล้วนะท่าน {i}เองยังจำถ้อยคำเป๊ะ ๆ ไม่ได้",
    "The story has passed through many mouths. Even I forget the exact words."
  ],
  [
    "ตอนนั้น{i}นึกว่าเขาไม่ถือสา เขาเล่าให้ท่านฟังอีกอย่างหรือ",
    "I thought they didn’t mind. Did they tell you otherwise?"
  ],
  [
    "ถ้าถามเรื่องที่บ้าน {i}จำแต่วันที่เรายังคุยกันดี ๆ ได้ชัด",
    "What I remember best is when we still spoke kindly at home."
  ],
  [
    "{i}ยอมรับ เรื่อง{d}เป็นฝีมือ{i}เอง",
    "I admit it. That entry is mine: “{d}.”"
  ],
  [
    "เรื่อง{d} จดตามนั้นได้เลย{p} คราวนี้{i}จะไม่หลบตาแล้ว",
    "Leave “{d}” on the record. This time I’ll look you in the eye."
  ],
  [
    "ตอนทำ{i}หาเหตุผลเข้าข้างตัวเองได้สารพัด พอมาฟังคำว่า “{d}” ถึงรู้ว่ามันฟังยังไง",
    "I had so many excuses then. Now I hear how it sounds: “{d}.”"
  ],
  [
    "นิราอ่านถูกแล้ว{p} เรื่อง{d}ไม่ต้องแก้สักคำ",
    "Nira read it correctly. Don’t change a word of “{d}.”"
  ],
  [
    "ถ้าจะให้เล่าตรง ๆ {i}เป็นคนทำเอง{p} เรื่อง{d}",
    "The plain truth is I did it. The entry reads “{d}.”"
  ],
  [
    "ตอนมีคนถามเรื่อง{d} {i}เคยเดินหนี วันนี้จะนั่งตอบตรงนี้",
    "I used to walk away when asked about “{d}.” Today I’ll answer."
  ],
  [
    "เรื่อง{d}นี่แหละที่{i}อยากพูดก่อน มันค้างอยู่ในใจมานาน",
    "Let me start with “{d}.” It’s been weighing on me for a long time."
  ],
  [
    "ขอให้ลงชื่อ{i}กำกับไว้ตรงเรื่อง{d} คนอื่นไม่ต้องรับแทน",
    "Put my name beside “{d}.” No one else should answer for it."
  ],
  [
    "{i}ยังเล่าไม่หมด ขอเวลารวบรวมใจก่อน{p}",
    "There’s more. Give me a moment to find the courage."
  ],
  [
    "{i}พร้อมเล่าตามจริง{p}",
    "I’m ready to tell the truth."
  ],
  [
    "{i}จะเล่าตามที่เกิดขึ้นทุกอย่าง{p}",
    "I’ll tell you exactly what happened."
  ],
  [
    "เรื่องนั้นศาลบนโลกยกฟ้องไปแล้ว{p}",
    "The court already dismissed that charge."
  ]
]) {
  for (const [subject, ending] of [['ผม','ครับ'],['ดิฉัน','ค่ะ'],['หนู','ค่ะ'],['อาตมา','']]) {
    WORDS.set(template.replaceAll('{i}',subject).replaceAll('{p}',ending), englishLine);
  }
}
const SELF = '(?:ผม|ดิฉัน|หม่อมฉัน|ฉัน|หนู|อาตมา|ข้า)';
const TAIL = '(?:ครับ|ค่ะ|เจ้าค่ะ)?';

/** Sentences the game puts together. Each returns null when a piece has no English, so a line is never half translated. */
const PATTERNS = [
  [/^💬 คุยกับ(.+)$/, ([,name])=>'💬 Talk to '+txName(name)],
  [/^(.+)เดินมาท้าสู้$/, ([,name])=>txName(name)+' approaches to challenge you'],
  [/^(.+)เฝ้าสะพาน$/, ([,name])=>txName(name)+' guards the bridge'],
  [/^ลูกน้องระลอก (\d+\/\d+)$/, ([,n])=>'Minions · Wave '+n],
  [/^ลูเมน-(\d+)$/, ([,n])=>'Lumen-'+n],
  [/^(.+) — ระลอก (\d+\/\d+)$/, ([,title,n])=>en(title,x=>x+' · Wave '+n)],
  [new RegExp('^"?' + SELF + 'ขอพูดอะไรสักอย่างได้ไหม' + TAIL + 'ท่าน"?$'), ()=>'May I say something, Your Honor?'],
  [new RegExp('^"?' + SELF + 'ยอมรับเรื่องนี้' + TAIL + '"?$'), ()=>'I admit it.'],
  [new RegExp('^"ท่านให้' + SELF + 'ไป (\\d+) วาระ แต่' + SELF + 'ยังไม่สำนึก' + TAIL + ' เลยถูกส่งกลับมา ก่อนจะไปเกิดใหม่"$'),
    ([,n])=>`"You sentenced me to ${n} ${n === '1' ? 'turn' : 'turns'}, but I felt no remorse. They sent me back before I could be reborn."`],
  [/^"(.+)" — (?!เรื่อง)(.+)$/s, ([,said,fact])=>en(said,s=>en(fact,f=>`"${s}" — ${f}`))],
  [/^💢 ข้อ (\d+) นำไปสู่บาปหลัก — กดสอบสวนข้อที่มี 💢$/, ([,n])=>`💢 Statement ${n} points to the main sin. Question the statement marked 💢.`],
  [/^💢 “ยอมแล้ว… ถามเรื่องข้อ (\d+) เถอะ” — ข้อนี้นำไปสู่บาปหลัก กดสอบสวนข้อที่มี 💢$/, ([,n])=>`💢 “All right… ask me about statement ${n}.” It points to the main sin. Question the statement marked 💢.`],
  [/^🔮 กระจกเผยสถานี ความแรง และผู้คุม( — ต้องสร้างสถานีก่อน)?$/, ([,build])=>'🔮 The mirror reveals the station, intensity and keeper.'+(build?' Build the station first.':'')],
  [/^การรื้อใจคนเป็นกรรมของเราด้วย — กรรมท่าน \+([\d.]+)$/, ([,n])=>`Reading a soul’s mind has a cost. Your karma +${n}`],
  [/^เมื่อนิราถามต่อจึงพบว่า — (.+)$/s, ([,fact])=>en(fact,f=>'Nira questions the soul further and uncovers this fact — '+f)],
  [/^เรื่อง(.+) ข้ายอมรับว่าเกิดจากการตัดสินใจของข้า$/s, ([,fact])=>en(fact,f=>`“${f}” I admit that was my decision.`)],
  [/^ได้รับเมื่อผู้ตรวจการพาไปถึงประตู(.+)$/, ([,zone])=>en(zone,z=>`Unlocked when the inspector escorts you to the gate of ${z}.`)],
  [/^(.+) · ถูกพันธนาการ$/, ([,name])=>`${txName(name)} · Bound`],
  [/^สัญญาณครอบงำ · (.+)$/, ([,name])=>en(name, translated => `Signal control · ${translated}`)],
  [/^(.+) ถูกคำสั่งจากระบบครอบงำ ไปที่ชายแดนเพื่อช่วยเขา$/, ([,name])=>`The system has taken control of ${txName(name)}. Go to the frontier to rescue them.`],
  [/^(.+)ให้ความเห็น$/, ([,name])=>`Comments from ${txName(name)}`],
  [/^เติม HP (\d+)% ของค่าสูงสุด( และเติมแถบหิวของยมทูต)?$/, ([,n,food])=>`Restores ${n}% of max HP${food?' and feeds the reaper':''}.`],
  [/^เติมพลังเวท (\d+)% ของค่าสูงสุด$/, ([,n])=>`Restores ${n}% of max MP.`],
  [/^(.+)ยังไม่พร้อม · ต้องจ้างและให้พักฟื้นก่อน$/, ([,who]) => `Hire ${txName(who)} and allow time to recover first.`],
  [/^(.+)กำลังทำงาน · ต้องว่างจากงานคุม สร้าง ซ่อม หรือนำส่งก่อน$/, ([,who]) => `${txName(who)} is busy. Wait until supervision, construction, repairs or escort duties are complete.`],
  [/^(.+)พักพลัง · รออีก (\d+) วินาที$/, ([,who,n]) => `${txName(who)} · Cooldown ${n}s`],
  [/^พลังเวทไม่พอ · ต้องใช้พลังเวท (\d+)$/, ([,n]) => `Not enough MP · Requires ${n} MP`],
  [/^กำลังใจ(.+)ไม่พอ · ต้องมีมากกว่า (\d+) เพื่อเปิดเบาะแส$/, ([,who,n]) => `${txName(who)} needs more than ${n} morale to reveal a clue.`],
  [/^เสบียงไม่พอ · เพลิงใช้เพิ่ม (\d+) หน่วยต่อหมาย$/, ([,n]) => `Not enough supplies. Plerng uses ${n} extra rations per warrant.`],
  [/^(.*) · คนงานถึงสถานีที่เลือก (\d+) คน; ว่าง (\d+) คน$/, ([,cost,there,free]) => `${tx(cost)} · Workers at this station: ${there} · Available: ${free}`],
  [/^โปรดตัดสินคดี(.+)ก่อน$/, ([,name]) => txf('โปรดตัดสินคดี{name}ก่อน',{name:txName(name)})],

  [/^ระลอก (\d+\/\d+)$/, ([,wave]) => 'Wave '+wave],
  [/^ผู้บุกรุกระลอกที่ (\d+)$/, ([,wave]) => 'Invaders · Wave '+wave],
  [/^ระเบียบเมือง \+([\d.]+)$/, ([,n]) => `Order +${n}`],
  [/^กรรมยามา −([\d.]+)$/, ([,n]) => `Yama’s karma −${n}`],
  [/^ดำประสานคนงานช่วยคุมหมู่ (\d+) วาระ$/, ([,n]) => `Dam coordinated group supervision for ${n} turn${n==='1'?'':'s'}.`],
  [/^ใช้เสบียงเพิ่ม ([\d.]+) หน่วยเมื่อรับหมาย$/, ([,n]) => `Extra supplies used when the warrant was accepted · ${n}`],
  [/^รออีก (\d+) วินาที$/, ([,n]) => `Ready in ${n}s`],
  [/^กำลังใจ (\d+) · (\d+) วินาที$/, ([,n,seconds]) => `Morale ${n} · ${seconds}s`],
  [/^พลังผู้ตรวจการ · โจมตี (\d+)$/, ([,n]) => `Inspector’s power · Attack ${n}`],
  [/^([\d.]+) วินาที$/, ([, n]) => n + ' sec'],
  [/^([\d.]+) นาที$/, ([, n]) => n + ' min'],
  ...Object.values(VERDICT_LINES).flatMap(lines => [...lines.praise, ...lines.blame.flat()])
    .filter(line => line.includes('{soul}')).map(line => {
      const pattern = line.split(/\{(?:soul|station)\}/).map(part => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('(.+?)');
      return [new RegExp('^' + pattern + '$'), ([, soul, station]) => txf(line, {soul:txName(soul), station:tx(station)})];
    }),
  [/^บารมีสูงสุดขึ้นเป็น (\d+)$/, ([,n]) => `Max HP increased to ${n}`],
  [/^พลังเวทสูงสุดขึ้นเป็น (\d+)$/, ([,n]) => `Maximum MP increased to ${n}`],
  [/^เบี้ยกรรม \+(\d+)$/, ([,n]) => `Karma coins +${n}`],
  [/^🎮 (.+) — ชนะมินิเกม เร่งการทำงานขึ้นขั้น (\d+)$/, ([,station,n]) => `🎮 ${tx(station)} — Won! Work speed increased to level ${n}`],
  [/^🎮 (.+) — ชนะมินิเกม แต่เร่งเต็มขั้นแล้ว$/, ([,station]) => `🎮 ${tx(station)} — Won! Work speed is already at maximum`],
  [/^🎮 (.+) — แพ้มินิเกม ลองใหม่ได้อีกครั้งหลังพักสักครู่$/, ([,station]) => `🎮 ${tx(station)} — Lost. Take a short break and try again.`],
  [/^📚 จัดเอกสารครบหมวด — ระเบียบ \+(\d+) \((\d+)\/100\)$/, ([,gain,total]) => `📚 All documents sorted — Order +${gain} (${total}/100)`],
  [/^💰 ระเบียบเต็มแล้ว — ได้เบี้ยกรรมแทน \+(\d+)$/, ([,n]) => `💰 Order is full — Karma coins +${n} instead`],
  [/^📜 ตรวจการรอบที่ (\d+) — ผ่าน \(ระเบียบ (\d+) · คะแนนเฉลี่ย ([\d.]+)\) \+150 เบี้ย$/, ([,n,order,avg]) => `📜 Inspection ${n} passed (Order ${order} · Average score ${avg}) +150 coins`],
  [/^📜 ตรวจการ — ไม่ผ่าน \(ระเบียบ (\d+) · คะแนนเฉลี่ย ([\d.]+)\) ระเบียบถูกหัก 10$/, ([,order,avg]) => `📜 Inspection failed (Order ${order} · Average score ${avg}) Order −10`],
  [/^วิญญาณเข้าคิว — (.+) \(สำนวน #(\d+)\)$/, ([,role,id])=>en(role,x=>`Soul queued — ${x} (Case #${id})`)],
  [/^📁 สำนวนมีชื่อเข้าคิว — (.+) \((.+)\)$/, ([,name,role])=>en(name,n=>en(role,r=>`📁 Named case queued — ${n} (${r})`))],
  [/^⚖️ สำนวน #(\d+) หนา\u200b?ผิดปกติ — นิราวางไว้แล้วไม่พูดอะไร$/, ([,id])=>`⚖️ Case #${id} is unusually thick. Nira sets it down without a word.`],
  [new RegExp(`^เรื่อง(.+) ${SELF}ไม่ได้ทำอย่างที่สำนวนเขียน${TAIL}$`), ([,d])=>en(d,x=>`‘${x}.’ That isn’t how it happened.`)],
  [new RegExp(`^เรื่อง(.+) ${SELF}เลิกมานานแล้ว${TAIL} ท่านไปถามคนที่บ้านก็ได้$`), ([,d])=>en(d,x=>`‘${x}.’ I stopped long ago. Ask my family.`)],
  [new RegExp(`^เรื่อง(.+) ${SELF}โดนใส่ความ${TAIL} คนอื่นเป็นคนทำ$`), ([,d])=>en(d,x=>`‘${x}.’ I was framed. Someone else did it.`)],
  [new RegExp(`^ใครว่ามา${TAIL}ว่า${SELF}(.+) ขอฟังจากปากเขาเองสักครั้ง$`), ([,d])=>en(d,x=>`‘${x}.’ Who said that? Let me hear it from them.`)],
  [new RegExp(`^ตอนนิราอ่านว่า “(.+)” ${SELF}ยังนึกว่าท่านหยิบสำนวนผิดเล่ม$`), ([,d])=>en(d,x=>`When Nira read “${x},” I thought you had the wrong file.`)],
  [new RegExp(`^ถ้าจะจดเรื่อง(.+) ขอให้จดด้วยว่า${SELF}ค้านตั้งแต่วันแรก$`), ([,d])=>en(d,x=>`If you write “${x},” note that I objected from day one.`)],
  [new RegExp(`^คนเล่าเรื่อง(.+)ให้ท่านฟัง เคยถาม${SELF}สักคำหรือยัง$`), ([,d])=>en(d,x=>`‘${x}.’ Did the person who told you that ever ask me?`)],
  [new RegExp(`^ส่วนเรื่อง(.+) ${SELF}ไม่เกี่ยวข้องด้วย${TAIL}$`), ([,d])=>en(d,x=>`‘${x}.’ I had nothing to do with that.`)],
  [new RegExp(`^เดี๋ยวก่อน${TAIL} เรื่อง(.+) ใครเอามาปนกับเรื่องของ${SELF}$`), ([,d])=>en(d,x=>`‘${x}.’ Wait, who put that in my file?`)],
  [new RegExp(`^จะให้${SELF}เล่าเรื่อง(.+)ได้ยังไง ในเมื่อ${SELF}เพิ่งได้ยินที่ศาลนี้เอง$`), ([,d])=>en(d,x=>`‘${x}.’ How could I explain it? This is the first I’ve heard of it.`)],
  [new RegExp(`^ถ้ามีใครบอกว่า${SELF}(.+) ก็เรียกเขามาถามเถอะ${TAIL} ${SELF}ไม่เคยบอกอย่างนั้น$`), ([,d])=>en(d,x=>`‘${x}.’ Ask whoever said that. It wasn’t me.`)],
  [/^"(.+)" — เรื่อง(.+)$/, ([,line,d])=>en(line,l=>en(d,x=>`"${l}" — ${x}`))],

  [/^🔥 (.+)ถูกเผาจนใช้การไม่ได้ — ระเบียบตก 8 · ไล่เปรตแล้วเรียก(คนงาน|ทัณฑ์)มาซ่อม$/,
    ([, station, who]) => `🔥 ${tx(station)} is out of service after the fire. Order −8. Drive off the hungry ghost, then call ${who === 'คนงาน' ? 'the workers' : 'Taan'} for repairs.`],
  [/^เรียก(.+)มาซ่อม$/, ([, who]) => `Call ${who === 'คนงาน' ? 'the workers' : txName(who)} to repair`],
  // a soul's claims and answers, in any of the voices of data.js PRON
  [new RegExp(`^“(.+)” หรือ${TAIL} ชื่อเป็นชื่อ${SELF}จริง แต่เรื่องที่ต่อท้ายนั่นไม่ใช่$`), ([, charge]) =>
    en(charge, c => `‘${c},’ you say? The name is mine, all right. What comes after it isn't.`)],
  [new RegExp(`^ท่านดูบุญของ${SELF}ด้วย(?:นะครับ|นะคะ|นะ|เจ้าค่ะ|ครับ|ค่ะ)? — (.+)$`), ([, merit]) =>
    en(merit, m => `Count my merit too. It's in the file: "${m.replace(/\.$/, '')}."`)],
  [new RegExp(`^ที่เล่าไปเมื่อครู่เป็นส่วนที่${SELF}จำได้ ส่วนที่เหลือ… ขอคิดก่อน$`), () =>
    'What I just told you is the part I remember. The rest… let me think.'],
  [new RegExp(`^${SELF}คืนเขาไปหมดแล้ว(?:นะครับ|นะคะ|นะ)?$`), () => 'I already gave it all back, you know.'],
  // the interrogation log
  [/^"(.+)" — เรื่อง(.+)$/s, ([, said, charge]) => en(said, s => en(charge, c => `"${s}" — Charge: ${c}`))],
  [/^"(.+)" \(เขาอ้างเอง ยังไม่มีใครยืนยัน\)$/s, ([, merit]) => en(merit, m => `"${m}" (their own claim, not yet confirmed)`)],
  [/^นิราเปิดข้อเท็จจริงในสำนวน — (.+)$/s, ([, charge]) => en(charge, c => `Nira reveals from the file — ${c}`)],
  [/^📂 นิราเปิดรายการกรรมชั้นแรก — (.+)$/s, ([, charge]) => en(charge, c => `📂 Nira opens the first layer of the file — ${c}`)],
  [/^(.+) · บรรเทาโทษ$/s, ([, text]) => en(text, t => `${t} · Mitigating`)],
  [/^(.+?) \/ (.+)$/, ([, a, b]) => en(a, x => en(b, y => `${x} / ${y}`))],
  // Saved logs keep the original Thai. Translate known evidence even while its frame awaits copy.
  [/^(⚖️ (?:เขาเล่าต่อจนจบ|นิราตรวจพบเพิ่มเติม)|นิราพบหลักฐานในสำนวน) — (.+)$/s,
    ([, prefix, fact]) => en(fact, value => tx(prefix) + ' — ' + value)],
  [/^🌀 ในใจเขามี: (.+)$/s, ([, fact]) => en(fact, value => txf('🌀 ในใจเขามี: {fact}', {fact:value}))],
  [/^🌀 "(.+)" เป็นเรื่องที่เขาแต่งขึ้น$/s, ([, merit]) => en(merit, value => txf('🌀 "{merit}" เป็นเรื่องที่เขาแต่งขึ้น', {merit:value}))],
  [/^❄️ ความกลัวสงบลง เขาพูดช้าลง: “(.+)”$/s, ([, line]) => en(line, value => txf('❄️ ความกลัวสงบลง เขาพูดช้าลง: “{line}”', {line:value}))],
  [/^🔮 (กานต์|ซาโตริ|ซิบิล|ไซเฟอร์)เปิดข้อเท็จจริงหนึ่งประเด็น — (.+)$/s,
    ([, name, fact]) => en(fact, value => txf(clueFact, {name:txName(name),fact:value}))],
  [/^🔮 (กานต์|ซาโตริ|ซิบิล|ไซเฟอร์)ตรวจคำอ้างหนึ่งประเด็น — “(.+)” เป็นเรื่องแต่งขึ้น$/s,
    ([, name, merit]) => en(merit, value => txf(clueMerit, {name:txName(name),merit:value}))],
  [/^⚖️ ท่านถามกลับสองคำ เขาก็ตอบไม่ได้ — "(.+)" ไม่เคยเกิดขึ้น$/s,
    ([, merit]) => en(merit, value => txf('⚖️ ท่านถามกลับสองคำ เขาก็ตอบไม่ได้ — "{merit}" ไม่เคยเกิดขึ้น', {merit:value}))],
  // court, team and battle counters
  [/^โดดพร้อมกัน \/ In sync (\d+\/\d+)(.*)$/, ([, n, rest]) => `In sync ${n}${rest}`],
  [/^ข้า(.+?) คุมทัณฑ์หนักที่นี่มานาน อย่าเพิ่งมาสอนข้า$/, ([, name]) =>
    en(name, n => `I'm ${n}. I've run heavy punishments here for ages, so don't go teaching me yet.`)],
  [/^รอบ (\d+) \/ Turn$/, ([, n]) => `Turn ${n}`],
  [/^กำลังใจ (\d+) \/ (\d+)$/, ([, n, max]) => `Morale ${n} / ${max}`],
  [/^กำลังใจ (\d+) · ฝึก (\d+)$/, ([, n, lv]) => `Morale ${n} · Drill ${lv}`],
  [/^กำลังใจ$/, () => 'Morale'],
  [/^คุม (.+)$/, ([, place]) => en(place, () => 'On duty')],
  [/^อีก (\d+) เทิร์นยามา$/, ([, n]) => `Yama turns to go: ${n}`],
  [/^(💬 )?Talk to (.+)$/, ([, icon = '', name]) => /[ก-๛]/.test(name) ? en(name, n => `${icon}Talk to ${n}`) : null],
  [/^(.+) (\d+\/\d+)$/, ([, name, n]) => NAMES.has(name) ? `${NAMES.get(name)} ${n}` : null],
  // marks the screen puts round a line
  [/^"(.+)"$/s, ([, inner]) => en(inner, x => `"${x}"`)],
  [/^“(.+)”$/s, ([, inner]) => en(inner, x => `“${x}”`)],
  [/^(✓ |✗ |↳ |💢 |🔒 |★ |⚖️ )(.+)$/s, ([, mark, inner]) => en(inner, x => mark + x)],
];

// Court statements already contain the deed by the time they reach the screen.
// Recover it only from a complete, known admission in the speaker's voice.
let admissionFrames;
function admissionEnglish(line) {
  if (!/[ก-๛]/.test(line)) return null;
  admissionFrames ??= [...new Set(ADMIT_TPL.flatMap(t=>Object.keys(PRON).map(k=>voice(t,k))))]
    .map(template=>[template,...template.split('{d}')]);
  for(const [template,before,after] of admissionFrames) {
    if(!line.startsWith(before)||!line.endsWith(after)||line.length<=before.length+after.length)continue;
    const deed=line.slice(before.length,line.length-after.length);
    const meaning=lookupEnglish(deed)??look(deed);
    const translation=lookupEnglish(template);
    if(meaning && translation)return translation.replace('{d}',()=>meaning.replace(/\.$/,''));
  }
  return null;
}

/** English of a whole string, or null. */
function english(s, context) {
  const direct = lookupEnglish(s, context) ?? look(s);
  if (direct !== undefined) return direct;
  // testimonyScene removes a single outer quotation pair before the talk box draws.
  if (!s.includes('"')) {
    const original = '"' + s + '"';
    const quoted = lookupEnglish(original, context) ?? look(original);
    if (quoted !== undefined) return quoted.replace(/^"([^"]*)"$/, '$1');
  }
  for (const [pattern, build] of PATTERNS) {
    const hit = s.match(pattern);
    if (!hit) continue;
    const out = build(hit);
    if (out !== null) return out;
  }
  return admissionEnglish(s);
}
function en(s, build) {
  const x = english(s);
  return x === null ? null : build(x);
}

/** Story text for the screen: English when the game is in English and the line has one, else exactly what was passed in. */
export function tx(th, context) {
  if (getLang() !== 'en' || typeof th !== 'string') return th;
  const result = english(th, context);
  if (result === null && globalThis.__EN2_TEST_MISSES__ instanceof Set && /[\u0e00-\u0e7f]/u.test(th))
    globalThis.__EN2_TEST_MISSES__.add(context ? context + ':' + th : th);
  return result ?? th;
}

/** A character's name for the screen (บุญ → Boon, not "merit"). */
export function txName(name) {
  if (getLang() !== 'en' || typeof name !== 'string') return name;
  return NAMES.get(name) ?? tx(name, 'name');
}

/** Substitute once, before the caller escapes the result for its output medium. */
export function txf(th, vars, context) {
  const template = tx(th, context);
  if (!vars || typeof template !== 'string') return template;
  return template.replace(/\{([\w.]+)\}/g, (slot, key) => Object.hasOwn(vars, key) ? vars[key] : slot);
}

// Verdict scenes persist the rendered Thai line. Match its original frame so
// changing languages never rerolls the choice or re-applies a reward.
export function verdictText(text) {
  if (getLang() !== 'en' || !text) return text;
  const direct = tx(text);
  if (direct !== text) return direct;
  // A station explanation can contain its own separator. Retain that key
  // when the court appends another finding or reward.
  const last = text.lastIndexOf(' · ');
  if (last >= 0) return verdictText(text.slice(0, last)) + ' · ' + verdictText(text.slice(last + 3));
  const coins = text.match(/^(?:ได้รับ )?เบี้ยกรรม \+(\d+)$/);
  if (coins) return 'Received ' + coins[1] + ' Karma coins';
  return text.replace(/^ได้รับ (.+)$/, (_, item) => 'Received ' + tx(item))
    .replace(/^กรรมท่าน (.+)$/, 'Karma $1').replace(/^บารมี (.+)$/, 'HP $1')
    .replace(/^เบี้ยพิเศษ (.+)$/, 'Bonus coins $1');
}
