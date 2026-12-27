// EN1-D: English for the Thai story text that is on screen in Trailer V9.7 (Rae EN1-B + Claudy's final rulings).
// Display only. Call tx() / txName() where a string is DRAWN (DOM or canvas), never on game data or saves.
// In Thai both return their argument untouched, so the Thai game is the same character for character.
import { getLang, lookupEnglish } from './i18n.js';
import {clueFact,clueMerit} from './interrogation.js';
import * as z3d from './z3d-raw.js';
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
walk({ ...z3d, ...z4c });

const WORDS = new Map([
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

const SELF = '(?:ผม|ดิฉัน|หม่อมฉัน|ฉัน|หนู|อาตมา|ข้า)';
const TAIL = '(?:ครับ|ค่ะ|เจ้าค่ะ)?';

/** Sentences the game puts together. Each returns null when a piece has no English, so a line is never half translated. */
const PATTERNS = [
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

/** English of a whole string, or null. */
function english(s, context) {
  const direct = lookupEnglish(s, context) ?? look(s);
  if (direct !== undefined) return direct;
  // testimonyScene removes a single outer quotation pair before the talk box draws.
  if (!s.includes('"')) {
    const quoted = lookupEnglish('"' + s + '"', context);
    if (quoted !== undefined) return quoted.replace(/^"([^"]*)"$/, '$1');
  }
  for (const [pattern, build] of PATTERNS) {
    const hit = s.match(pattern);
    if (!hit) continue;
    const out = build(hit);
    if (out !== null) return out;
  }
  return null;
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
