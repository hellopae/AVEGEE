// T8b/2 (Rae R2 part D, section 4): case 7 of Zone 4 - the demons break through the lower frontier, Trojan-9 (the wooden horse) waits, HOME-67 comes from the harbour and calls the Guard of Zone 4 (WATSON-03, a robot - the log-keeping assistant of
// HOME-67's future detective office). 4 waves of demons (then the boss row), the team in the fight = Yama + Nira + HOME-67 (the guest of the fight, he goes back to the pier afterwards) + WATSON-03 (the guest Guard; he stays if it is won).
// Rae's scenes / windows / lines are copied VERBATIM by scripts/extract-rae-z4b.py (z4c-raw.js). Keys: `cyberBreach` (data.js) · `z4-troj-run` (HOME-67's one line when he runs in) · `z4-troj-pre` · `z4-wat-join` · windows N7-1 N7-2 NV-W.
// The existing scene of Trojan-9 (narrative-cutscenes.js `frontier-cyberhell-intro-v1`) plays first, as before (Rae: used verbatim).
import { RAW_Z4C_SCENES, RAW_Z4C_NOTICES, RAW_Z4C_TROJ_LINES, RAW_Z4C_JOURNAL } from './z4c-raw.js';
import { fromRae } from './z3d-cases.js';
const A = n => `img/z4-events/${n}.webp`;
export const Z4T = Object.freeze({ eventKey:'cyberBreach', runStory:'z4-troj-run', preStory:'z4-troj-pre', joinStory:'z4-wat-join', guardNotice:'z4-wat-guard' });
export const Z4T_ART = Object.freeze({ assist:A('cut-wat-assist'), guard:'guard-watson03', guardProfile:A('guard-watson03-profile'),
  toDais:A('cut-frontier-boss-to-dais-cyberhell-bound'), punished:A('cut-frontier-boss-punished-cyberhell'), released:A('cut-frontier-boss-released-cyberhell'),
});
const L2 = (th, en) => ({ th, en });
const N = RAW_Z4C_NOTICES;
/** N7-1 (the event alert) · N7-2 (the wave banners: Rae's one banner "wave 1 / 2 / 3 / 4 · Zone 4 frontier · Trojan-9" cut into one line per wave and one for the boss) */
const bannerParts = lang => N['N7-2'].banner[lang].split(' · ');
const waveBanner = (lang, k) => { const p = bannerParts(lang); return `${p[0].replace('1 / 2 / 3 / 4', String(k))} · ${p[1]}`; };
export const Z4T_TEXT = Object.freeze({
  title:L2(N['N7-1'].th.title, N['N7-1'].en.title), alert:L2(N['N7-1'].th.text, N['N7-1'].en.text), ack:L2(N['N7-1'].th.button, N['N7-1'].en.button),
  banners:{ th:[1, 2, 3, 4].map(k => waveBanner('th', k)), en:[1, 2, 3, 4].map(k => waveBanner('en', k)) },
  boss:L2(bannerParts('th').slice(1).join(' · '), bannerParts('en').slice(1).join(' · ')),
  /** lines between the waves, keyed by the wave that has just fallen (1..4) and `run` (HOME-67 running in) */
  between:Object.freeze(Object.fromEntries(Object.entries(RAW_Z4C_TROJ_LINES).map(([k, v]) => [k, L2(`${v.sp.th}: "${v.th}"`, `${v.sp.en}: "${v.en}"`)]))),
});
/** the 1-page scene of HOME-67 running in (his one line is Rae's; the page title is a label of the game) + her two scenes */
const runScene = { title:{ th:'HOME-67 มาสมทบ', en:'HOME-67 Joins' }, pages:[{ title:{ th:'เสียงเตือนบนกระจก', en:'The Alert on the Pane' }, line:{ th:Z4T_TEXT.between.home67Run.th, en:Z4T_TEXT.between.home67Run.en } }] };
export const Z4T_STORIES = Object.freeze({
  [Z4T.runStory]:fromRae(runScene, Z4T_ART.assist),
  [Z4T.preStory]:fromRae(RAW_Z4C_SCENES['z4-troj-pre'], Z4T_ART.assist),
  [Z4T.joinStory]:fromRae(RAW_Z4C_SCENES['z4-wat-join'], Z4T_ART.assist),
  'frontier-cyberhell-boss-to-dais':{
    title:'พาไปแท่นตัดสิน', en:{ title:'To the Dais' }, pages:[{
      image:Z4T_ART.toDais, title:'ล้อของตัวเอง', line:
      'บรรยาย: โทรจัน-9 กลิ้งล้อไปตามถนนโลหะเปียกที่สะท้อนแสงม่วง ไม่มีโซ่ล่าม ไม่มีเชือกลาก ฝาท้องยังหย่อนค้างครึ่งหนึ่ง แสงวงจรสีม่วงแดงข้างในกะพริบเบา ๆ ยมบาทน้อยกับนิราเดินนำ WATSON-03 กับ HOME-67 เดินประกบข้างล้อสองฝั่ง คนงานของโซนออกมายืนใต้โคมสีเขียวมิ้นต์สองข้างทาง ไม่มีใครขว้างปา ไม่มีใครหลบสายตา\n'
      + 'โทรจัน-9: "ข้า ... ขอกลิ้งไปเอง ข้าเป็นทางให้คนอื่นผ่านมานานพอแล้ว ขอให้ข้าไปถึงแท่นด้วยล้อของข้าเอง"\n'
      + 'WATSON-03: "กระผมเสนอไว้แล้วว่าไม่ควรลงหนักครับ แต่กระผมไม่ขอให้ท่านตัดสินตามกระผม ท่านอ่านบัญชีเองก่อน"\n'
      + 'ยมบาทน้อย: "ผมจะอ่านให้จบก่อนครับ"',
      en:{ title:'On His Own Wheels', line:
      'Narration: Trojan-9 rolls along the wet metal road, violet light shimmering in the plates beneath his wheels. There are no chains on him and no rope to tow him. The hatch of his belly hangs half-lowered, the magenta circuit light inside flickering faintly. Yama and Nira walk ahead; WATSON-03 and HOME-67 walk at his wheels, one on each side. The workers of the zone have come out to stand under the mint-green lanterns along both sides of the road. Nobody throws anything. Nobody looks away.\n'
      + 'Trojan-9: "I ... ask to roll there myself. I have been a way for others to pass long enough. Let me reach the dais on my own wheels."\n'
      + 'WATSON-03: "I have already proposed that the sentence not be heavy, sir. But I do not ask you to judge as I propose. Read the ledger yourself first."\n'
      + 'Yama: "I will read it to the end first."' },
    }],
  },
  'frontier-cyberhell-boss-punished':{
    title:'ลงโทษเรียบร้อย', en:{ title:'Sentence Served' }, pages:[{
      image:Z4T_ART.punished, title:'ท้องที่บรรทุกหิน', line:
      'บรรยาย: ที่ลานตรากตรำ ธารลาวาไหลล้อมสามด้าน โทรจัน-9 หย่อนฝาท้องลงเป็นทางลาดบนพื้นหิน ซิสอ็อป ยมทูตผู้คุมทัณฑ์ ช่วยกลิ้งหินขึ้นไปเรียงในที่ที่ปีศาจเคยยืนเป็นแถว ล้อไม้ลั่นเอี๊ยดทุกครั้งที่เขาลากของหนักออกจากลาน ไปวางที่ประตูหลังชายแดนล่างแล้ววนกลับมาเอาก้อนใหม่ แสงวงจรสีม่วงแดงในท้องวูบดับไปครั้งหนึ่ง แล้วไม่กลับมากะพริบอีกจนครบวาระ\n'
      + 'โทรจัน-9: "หนัก ... แต่ข้ารู้ว่าข้ากำลังแบกอะไร ครั้งก่อนข้าแบกของที่ข้าไม่ได้เลือก"\n'
      + 'นิรา: "ท่านคะ กรอบประตูหลังชายแดนล่างตั้งขึ้นครบแล้วค่ะ ดิฉันจดไว้ในแฟ้มแล้ว"',
      en:{ title:'A Belly Full of Stone', line:
      'Narration: At the exercise yard, with rivers of lava running on three sides, Trojan-9 lowers his hatch to the stone floor as a ramp. Sysop, the reaper who keeps the sentence, helps roll stone after stone up into the place where the demons once stood in rows. His wooden wheels groan each time he drags the load out of the yard to the back door of the lower frontier, sets it down, and circles back for the next. The magenta circuit light in his belly goes out once, and does not flicker again until the sentence is done.\n'
      + 'Trojan-9: "Heavy ... but I know what I am carrying. Last time I carried what I had not chosen."\n'
      + 'Nira: "Sir, the frame of the lower frontier\'s back door now stands complete. I have noted it in the file."' },
    }],
  },
  'frontier-cyberhell-boss-released':{
    title:'ปล่อยกลับชายแดน', en:{ title:'Returned to the Frontier' }, pages:[{
      image:Z4T_ART.released, title:'ประตูที่ร้องก่อน', line:
      'บรรยาย: เมื่อครบวาระ ยมบาทน้อยเปิดทางให้โทรจัน-9 กลิ้งกลับลงไปชายแดนล่างเอง ประตูหลังที่เคยเปิดค้างตอนนี้มีกรอบหินตั้งเต็มแล้ว เขาถอยหลังเข้าไปยืนเป็นบานประตูในกรอบนั้น หนุนล้อด้วยหินก้อนสุดท้ายที่แบกมา แล้วยกฝาท้องขึ้นปิดจนสนิทด้วยตัวเอง ไม่มีแสงเล็ดรอดออกมาแม้เส้นเดียว\n'
      + 'โทรจัน-9: "ข้าไม่รับรองว่าจะไม่มีใครมาเคาะอีก ท่านผู้ถือบัญชี ข้ารับรองได้อย่างเดียว ถ้ามีมือเอื้อมเข้ามาอีก ข้าจะร้องเรียกท่านก่อนจะเปิดให้ใคร"\n'
      + 'WATSON-03: "กระผมจะบันทึกทุกครั้งที่ฝาท้องขยับครับ ไม่ใช่เพราะไม่เชื่อ แต่เพราะพยานที่ไม่ลืมไม่ควรอยู่ห่างประตู"\n'
      + 'HOME-67: "ประตูที่บอกได้ว่ามีคนเคาะ ดีกว่าประตูที่ไม่รู้ว่าตัวเองถูกเปิดไปแล้วครับ"\n'
      + 'ยมบาทน้อย: "ผมจะฟังเสียงเรียกครับ"',
      en:{ title:'The Door That Calls First', line:
      'Narration: When the sentence is done, Yama opens the way and Trojan-9 rolls back down to the lower frontier on his own. The back door that once stood open now has a full stone frame. He backs into it and stands as the door within it, wedges his wheels with the last stone he carried, then raises the hatch of his belly and shuts it tight by himself. Not one thread of light escapes.\n'
      + 'Trojan-9: "I cannot promise that no one will knock again, keeper of the ledger. I can promise one thing. If a hand reaches in again, I will call out to you before I open for anyone."\n'
      + 'WATSON-03: "I will record every time the hatch moves, sir. Not because I disbelieve, but because a witness who does not forget should not stand far from the door."\n'
      + 'HOME-67: "A door that can tell you someone knocked is better than a door that does not know it has already been opened."\n'
      + 'Yama: "I will listen for the call."' },
    }],
  },
});
export const Z4T_NOTICES = Object.freeze({
  [Z4T.guardNotice]:{ title:N['NV-W'].th.title, text:N['NV-W'].th.text, button:N['NV-W'].th.button, art:Z4T_ART.guardProfile, en:N['NV-W'].en },
});
/** the Gate Guard of Zone 4 (Rae NV-W "the label under the name": Gate Guard of the Network Hell) */
export const Z4T_GUARD = Object.freeze({ th:'WATSON-03', en:'WATSON-03', title:L2('ผู้เฝ้าด่านนรกเครือข่าย', 'Gate Guard of the Network Hell') });
export const Z4T_JOURNAL = RAW_Z4C_JOURNAL.watson;

export const CYBER_TRIAL = Object.freeze({
  name:'โทรจัน-9 — แม่ทัพม้าไม้แห่งชายแดนล่าง', who:'ม้าไม้ปีศาจผู้เฝ้าประตูหลังของชายแดนนรกเครือข่าย',
  face:'ม้าไม้ตัวสูง เหล็กรัดตัวเป็นปล้อง ล้อไม้ซี่ใหญ่ ก้มหัวเล็กน้อย ฝาท้องหย่อนค้างมีแสงกะพริบข้างใน ล้อสั่นนิดเดียวเวลาถูกเอ่ยถึงมือที่เอื้อมเข้ามา',
  line:'"ข้าเป็นแค่ประตู ... ประตูไม่ได้เลือกว่าใครจะผ่าน แต่ข้าเลือกยืนขวางท่านเอง ข้ายอมรับข้อนั้น"',
  reading:'ความผิดของโทรจัน-9 คือปล่อยให้ฝาท้องเปิดค้างจนปีศาจสี่ระลอกไหลผ่านชายแดนล่างเข้ามาในโซน 4 และเลือกยืนนำทัพขวางผู้ถือบัญชีเสียเอง ทั้งที่ประตูมีหน้าที่แค่เปิดปิดตามผู้มีสิทธิ์ แต่ข้อที่ทำให้เบาลงคือฝาท้องถูกเปิดจากภายนอกด้วยรหัสสิทธิ์ที่ WATSON-03 ตรวจย้อนไม่พบเจ้าของ ผู้ถูกเปิดไม่ใช่ผู้เปิด ความดีที่นำมาหักได้ คือยอมแพ้ทันทีที่ทรุดเข่า ขอโทษที่เป็นทางให้ปีศาจ และไม่ขัดขวางการตรวจฝาท้องค่ะ',
  readingEn:'Trojan-9\'s offences are these: letting the hatch of his belly stand open until four waves of demons poured through the lower frontier into Zone 4, and choosing to lead the host against the keeper of the ledger himself, when a door has no duty but to open and close for those with the right. What lightens it is that the hatch was opened from outside with an authority code whose owner WATSON-03 could not trace. The one who was opened is not the one who opened. The good that may be set against it is that he yielded the moment he fell to his knees, apologised for being the way the demons came, and did not hinder the inspection of his hatch.',
  verdict:['ยมบาทน้อย: "ผมสั่งทัณฑ์ระดับเบาที่ลานตรากตรำครับ ให้แบกหินก่อกรอบประตูหลังชายแดนล่างที่เปิดค้าง โดยใช้ท้องที่เคยเป็นทางของปีศาจเป็นรถบรรทุกเอง ผมไม่ยกข้อที่เลือกยืนนำทัพให้ แต่เขาถูกเปิดจากข้างนอก ผมจึงไม่สั่งหนัก"',
    'โทรจัน-9: "ให้ท้องข้าบรรทุกหินแทนปีศาจ ข้ารับ ... โทษนี้ ข้ามองฝาท้องของตัวเองได้"'],
  verdictEn:['Yama: "I pass a light sentence at the exercise yard. He is to haul stone and raise the frame of the lower frontier\'s back door, which has stood open, using the belly that once served as the demons\' road as his own cart. I do not excuse his choice to lead the host. But he was opened from outside, so I will not make it heavy."',
    'Trojan-9: "Let my belly carry stone in place of demons. I accept. ... This sentence lets me look at my own hatch."'],
  en:{ name:'Trojan-9 — Wooden-Horse General of the Lower Frontier', who:'The demonic wooden horse who keeps the back door of the Network Hell frontier',
    face:'A tall wooden horse banded with iron, on great spoked wooden wheels. He stands with his head slightly bowed, the belly hatch hanging open with a light flickering inside. A wheel shivers a little whenever the hand that reached into him is mentioned.',
    line:'"I am only a door ... A door does not choose who passes. But I chose to stand in your way myself. I admit that much."' },
  station:'lan', intensity:2,
});
