// T5'/4-5 · The gate of Zone 2 (Rae R2 A sections 7 and 8): Guan Yu will not let Yama pass until he has seen him fight; he then keeps the eastern gate as Zone 2's Guard;
// Yomathat hands over the Zone 2 robes and 800 coins, leaves the team ("the east is not his district") and leaves a flame in the lamp (helper no. 3).
// Text: Rae R2 part A (Output/Rae/2026-11-19-avegee-r2a-zone1-2.md). Thai lines as written; windows carry her English. Keys: `z2-guanyu-open` · `z2-guanyu-win` · `z2-guanyu-lose` · `guanyu` (boss moves) ·
// `boss-guide-th-farewell` = Rae's `z2-yomathat-gift` (the guide system's own key for Zone 1's farewell, so the grant / outfit / "he leaves the team" rules of src/boss-guides.js stay in use).
/** FB12C-Y4 (owner 25 Dec): what Guan Yu says when Yama stops to talk in the gate court - his own sentence from `z2-guanyu-win`, nothing new. */
export const KEEPER_TALK = Object.freeze({
  th:'ข้าจะเฝ้าประตูบูรพาตามหน้าที่ต่อไป ท่านจะเรียกข้าเมื่อใด ข้าจะมา สู้เพื่อท่านเสมอ',
  en:'I will go on keeping the eastern gate, as is my duty. Whenever you call me I will come, and I will always fight for you.',
});
export const GATE = Object.freeze({ eventKey:'z2Gate', arriveNotice:'z2-guanyu-gate', guardNotice:'z2-guanyu-guard', giftNotice:'z2-yomathat-gift-received', flameNotice:'z2-yomathat-flame', giftStory:'boss-guide-th-farewell' });
export const GATE_GRANT = 800;
export const ART = Object.freeze({
  gate:'img/z2-events/cut-guanyu-gate-asia.webp', yields:'img/z2-events/cut-guanyu-yields-asia.webp', sweep:'img/z2-events/cut-guanyu-sweep-asia.webp',
  sprite:'img/z2-events/boss-guanyu-asia.webp', portrait:'img/z2-events/boss-guanyu-asia-profile.webp', guard:'img/z2-events/boss-guanyu-asia-guard.webp',
  gift:'img/z2-events/cut-yomathat-gift-asia.webp', lamp:'img/z2-events/cut-yomathat-flame-lamp-asia.webp', flameCut:'img/summon/cut-yomathat-flame-guard.webp',
});
const page = (image, title, line) => ({ image, title, line, fallback:'📜' });

export const GATE_TEXT = Object.freeze({
  title:{ th:'ผู้เฝ้าประตูบูรพา', en:'The Keeper of the Eastern Gate' },
  alert:{ th:'ประตูบูรพามีผู้เฝ้าอยู่ เขายืนหันหน้าเข้าหาท่านและไม่ขยับหลบ ยมทัตกระซิบว่าเขาไม่ฟังคำของใครทั้งนั้น ยึดมั่นแค่หน้าที่ของตนเอง', en:'The eastern gate has a keeper. He faces you and does not step aside. Yomathat whispers that he listens to no one at all, and holds only to his own duty.' },
  go:{ th:'เข้าไปพบ', en:'Approach' }, retry:{ th:'สู้อีกครั้ง', en:'Try again' },
  banner:{ th:'ศึกประตูบูรพา · กวนอู', en:'Battle at the Eastern Gate · Guan Yu' },
  win:{ title:'กวนอูยอมรับ', text:'กวนอูผู้เฝ้าประตูบูรพายอมรับท่านแล้ว ประตูเปิดให้ท่านผ่าน', button:'ต่อ',
    en:{ title:'Guan Yu Accepts You', text:'Guan Yu, keeper of the eastern gate, has accepted you. The gate opens.', button:'Continue' } },
  lose:{ title:'กวนอูรอท่านอยู่', text:'กวนอูลดง้าวลงก่อน ท่านตั้งหลักแล้วลองอีกครั้งได้', button:'สู้อีกครั้ง',
    en:{ title:'Guan Yu Waits', text:'Guan Yu lowers his blade. Steady yourself and try again.', button:'Try again' } },
  guard:{ title:'กวนอูเป็นผู้เฝ้าด่านบูรพา', text:'กวนอูจะยืนเฝ้าด่านบูรพาในนามของท่าน เรียกใช้ได้เหมือนผู้เฝ้าด่านของโซนอื่น เวลาพักระหว่างการเรียกคือ 1 นาที', button:'รับทราบ',
    en:{ title:'Guan Yu Keeps the East for You', text:'Guan Yu will guard the east in your name. Call on him like the gate guards of other zones. The wait between calls is 1 minute.', button:'Understood' } },
  lines:{ start:'กวนอู: "ข้าไม่ลดมือ เพราะข้าไม่อยากให้ท่านคิดว่าข้าออมแรง"', half:'กวนอู: "ท่านยืนได้นานกว่าที่ข้านึก ฟันที่สองข้าไม่ถอยแล้ว"' },
  yomathatLine:'ยมทัต: "ลุยเลยน้อง พี่อยู่ข้างหลัง"',
});
export const GATE_VICTORY = Object.freeze({
  art:ART.portrait,
  th:'กวนอูกลับไปยืนเฝ้าประตูบูรพาตามเดิม และพร้อมเข้าทีมเพื่อมาช่วยสู้ศึก',
  en:'Guan Yu returns to guard the Eastern Gate and is ready to join your team in battle.',
});
export const GATE_NOTICES = Object.freeze({
  // NG-1 (the notice that comes with the alert before the scene) - FB6-EV21: shown as a talk scene (`talk` = the keeper's drawing, which way it looks)
  [GATE.arriveNotice]:{ borderGate:true, talk:{ url:ART.sprite, face:'R', whole:'high' }, title:GATE_TEXT.title.th, text:GATE_TEXT.alert.th, button:GATE_TEXT.go.th, art:ART.portrait, en:{ title:GATE_TEXT.title.en, text:GATE_TEXT.alert.en, button:GATE_TEXT.go.en } },
  // NG-4 (comes on the first day in Zone 2, when he stands at the gate as the Guard)
  [GATE.guardNotice]:{ ...GATE_TEXT.guard, art:ART.portrait },
  // NY-4 (after the gift scene; NY-3 "A gift from your brother" is the grant receipt of src/boss-guides.js - Thai text there, the receipt window has no English yet)
  [GATE.flameNotice]:{ title:'ยมทัตฝากไฟไว้ในตะเกียง', text:'ยมทัตออกจากทีมเพราะสาขาบูรพาไม่ใช่เขตของเขา เขาฝากไฟไว้ในตะเกียงวิเศษ ท่านเรียกเขาในศึกได้', button:'ดูตะเกียง', openLamp:true, art:ART.lamp,
    en:{ title:'Yomathat Leaves a Flame in the Lamp', text:'Yomathat leaves the team because the eastern branch is not his jurisdiction. He leaves a flame in the Magic Lamp. You can call him in battle.', button:'See the Lamp' } },
});

// FB6-EV22..EV28 (owner 23 Dec): the words of the gate are the owner's, letter for letter. The page "ประตูที่ถูกเปิดจากข้างใน" is cut (EV23).
export const GATE_STORIES = Object.freeze({
  'z2-guanyu-open':{ borderGate:true, title:'ผู้เฝ้าประตูบูรพา', en:{ title:'The Keeper of the Eastern Gate' }, pages:[
    { ...page(ART.gate, 'ข้าชื่อกวนอู',
      'บรรยาย: ประตูไม้แดงบานสูงของบูรพาตั้งตระหง่านอยู่กลางหมอกบาง ๆ หน้าประตูมีชายร่างสูงใหญ่ใบหน้าแดงเข้ม เคราดำยาวเกือบถึงอก สวมเกราะและเสื้อคลุมสีเขียวเข้มลายมังกร มือหนึ่งถือง้าวด้ามยาวปลายโค้งตั้งตรงกับพื้น เขาไม่ขยับแม้ลมจะพัดชายเสื้อคลุม\n'
      + 'กวนอู: "ผู้มาจากดินแดนสุวรรณภูมิ ข้าชื่อกวนอู ข้าเฝ้าประตูบูรพานี้ ผู้ใดจะผ่าน ต้องผ่านข้าก่อน"\n'
      + 'ยมทัต: "ท่านกวนอู ข้าขออนุญาตพาน้องชายผ่านไปได้ไหม"\n'
      + 'กวนอู: "ท่านยมทัต ข้าให้เกียรติท่าน แต่ข้าต้องทำตามหน้าที่ของข้า"'),
      en:{ title:'My Name Is Guan Yu', line:
        'Narration: The tall red wooden gate of the East rises out of a thin mist. Before it stands a towering man with a deep red face, a black beard down to his chest, armour and a dark green robe worked with dragons. One hand holds a long curved glaive upright on the ground. He does not move, even as the wind tugs at his robe.\n'
        + 'Guan Yu: "You who come from the land of Suvarnabhumi. My name is Guan Yu. I keep this eastern gate. Whoever would pass must pass me first."\n'
        + 'Yomathat: "Lord Guan Yu, may I take my little brother through?"\n'
        + 'Guan Yu: "Lord Yomathat, I honour you, but I must do my duty."' } },
    { ...page(ART.gate, 'จงแสดงให้ข้าเห็น',
      'กวนอู: "ข้ายังไม่เชื่อใจใครทั้งนั้น จงแสดงให้ข้าเห็นความแน่วแน่ของท่าน"\n'
      + 'บรรยาย: กวนอูยกง้าวขึ้นจากพื้นหนึ่งชั่วลมหายใจ เสียงลมแหวกอากาศดังขึ้นก่อนที่ใครจะเห็นใบมีด เขาตั้งท่าแล้ว ยืนนิ่งเหมือนภูเขา\n'
      + 'กวนอู: "ข้าจะตัดสินเองว่าท่านมีเจตนาร้ายหรือไม่"'),
      en:{ title:'Show Me', line:
        'Guan Yu: "I trust no one yet. Show me your resolve."\n'
        + 'Narration: In a single breath Guan Yu lifts the glaive from the ground. The air splits before anyone sees the blade. He has taken his stance, as still as a mountain.\n'
        + 'Guan Yu: "I will judge for myself whether you mean harm."' } },
  ] },
  'z2-guanyu-win':{ borderGate:true, title:'กวนอูยอมรับ', en:{ title:'Guan Yu Accepts You' }, pages:[
    { ...page(ART.yields, 'ข้าเห็นแล้ว',
      'บรรยาย: กวนอูหยุดง้าวกลางอากาศ ลดปลายลงช้า ๆ แล้วปักด้ามลงที่พื้น เขาประสานมือหน้าอก ก้มศีรษะให้ยามาหนึ่งครั้ง\n'
      + 'กวนอู: "โอเค.. ข้าเห็นแล้ว ท่านไม่มีเจตนาร้ายด้วยซ้ำแม้ตอนข้าฟันแรงที่สุด ข้าแพ้แล้ว ข้ายอมรับท่าน"'),
      en:{ title:'I Have Seen', line:
        'Narration: Guan Yu halts the glaive in mid-air, lowers the tip slowly and plants the shaft in the ground. He clasps his hands before his chest and bows his head to Yama once.\n'
        + 'Guan Yu: "Okay ... I have seen it. Even when I struck my hardest you meant no harm at all. I am beaten. I accept you."' } },
    { ...page(ART.yields, 'ข้าจะเฝ้าให้ท่าน',
      'กวนอู: "ท่านผ่านเข้าไปได้ ข้าจะเฝ้าประตูบูรพาตามหน้าที่ต่อไป ท่านจะเรียกข้าเมื่อใด ข้าจะมา สู้เพื่อท่านเสมอ"\n'
      + 'ยมบาทน้อย: "ขอบคุณมากครับ"\n'
      + 'บรรยาย: กวนอูถอยไปยืนข้างประตู ใช้ง้าวผลักบานประตูไม้แดงให้เปิดออกเพียงพอให้คนเดินผ่านได้ ลมจากบูรพาพัดเข้ามา กลิ่นไม้ไผ่และดินชื้น'),
      en:{ title:'I Will Keep It for You', line:
        'Guan Yu: "You may pass. I will go on keeping the eastern gate, as is my duty. Whenever you call me I will come, and I will always fight for you."\n'
        + 'Yama: "Thank you so much."\n'
        + 'Narration: Guan Yu steps back beside the gate and pushes the red door with his glaive, just wide enough to walk through. The wind of the East drifts in, smelling of bamboo and damp earth.' } },
  ] },
  'z2-guanyu-lose':{ title:'กวนอูรอท่านอยู่', pages:[
    page(ART.yields, 'ลุกเถิด', 'กวนอู: "ลุกเถิด ข้าไม่ฟันผู้ที่ล้ม ตั้งหลักแล้วมาใหม่ ข้ายืนรออยู่ที่ประตู"'),
  ] },
});
/** 8.3 the gift scene. The guide system plays it as Zone 1's farewell (`boss-guide-th-farewell`); `z2-yomathat-gift` is Rae's own key for the same scene. */
const giftStory = Object.freeze({ borderGate:true, title:'ของฝากจากพี่', en:{ title:'A Gift from Your Brother' }, pages:[
  { ...page(ART.gift, 'ก่อนเข้าประตู',
    'บรรยาย: ประตูแดงบานสูงเปิดออกครึ่งหนึ่ง ลมกลิ่นไผ่พัดผ่านช่องว่าง ยมทัตหยิบห่อผ้าและถุงเงินใบเล็กออกมาจากอกเสื้อ ยื่นให้ยามาด้วยสองมือ\n'
    + 'ยมทัต: "ชุดบูรพาของน้อง พี่เตรียมไว้ตั้งแต่ก่อนออกเดินทาง กับเงินแปดร้อยเบี้ย ที่นั่นไม่มีใครรู้จักน้อง น้องต้องซื้อทุกอย่างด้วยมือตัวเอง"\n'
    + 'ยมบาทน้อย: "พี่ ขอบคุณครับ"\n'
    + 'ยมทัต: "ทำให้เต็มที่ละน้องชาย"'),
    en:{ title:'Before the Gate', line:
      'Narration: The tall red gate stands half open and a bamboo-scented wind passes through. Yomathat takes a cloth bundle and a small pouch of coins from his robe and holds them out to Yama with both hands.\n'
      + 'Yomathat: "Your eastern robes. I had them ready before we even set out, along with eight hundred coins. No one there knows you. You will have to buy everything with your own hands."\n'
      + 'Yama: "Brother, thank you."\n'
      + 'Yomathat: "Give it everything you have, little brother."' } },
  { ...page(ART.gift, 'ที่นี่ไม่ใช่เขตพี่',
    'ยมทัต: "พี่ไปต่อไม่ได้ น้องจำเรื่องสาขาได้ใช่ไหม ผู้ตรวจการมีเขตที่ตนดูแล บูรพาเป็นเขตอื่น ถ้าพี่เดินเข้าไป พี่จะกลายเป็นผู้บุกรุกในสายตาคนที่นั่น"\n'
    + 'ยมทัต: "พี่ต้องกลับไปรายงานพ่อ ตรวจสาขา และเรื่องทัณฑสูรที่ถ้ำนั้น พี่ยังไม่ลืม พี่จะหาทางเอง ตามที่บอกไว้"\n'
    + 'นิรา: "ดิฉันจะดูแลท่านยมบาทน้อยให้ค่ะ ท่านยมทัต"\n'
    + 'ยมทัต: "ฝากด้วย แม่นิรา"'),
    en:{ title:'This Is Not My District', line:
      'Yomathat: "I cannot go on. You remember how the branches work? An inspector has the district he looks after. The East is another district. If I walk in, the people there will see an intruder."\n'
      + 'Yomathat: "I must go back to report to Father and inspect the branch. And that matter of Tanthasura in the cave, I have not forgotten it. I will find my own way, as I told you."\n'
      + 'Nira: "I will look after young Yama, Lord Yomathat."\n'
      + 'Yomathat: "I leave him with you, Miss Nira."' } },
  { ...page(ART.lamp, 'เรียกพี่เมื่อต้องการ',
    'บรรยาย: ยมทัตวางฝ่ามือเหนือตะเกียงวิเศษที่ห้อยข้างเอวยามา เปลวสีแดงส้มของดาบเพลิงไหลลงมาจากข้อมือ จุดไส้ตะเกียงอีกดวงหนึ่ง เปลวสีแดงนิ่งสนิท ไม่ร้อนกับมือใครเลย\n'
    + 'ยมทัต: "อันนี้เปลวไฟของพี่ ถ้าน้องจุดตะเกียงนี้แล้วเรียกพี่ พี่จะมา ไม่ว่าน้องจะอยู่ที่ใดของเมืองนรก"\n'
    + 'ยมทัต: "พี่มาส่งเจ้าได้เพียงเท่านี้หละ ข้ามีงานที่ต้องไปทำต่อ"\n'
    + 'ยมบาทน้อย: "ครับพี่ ผมจะใช้อย่างระวัง"\n'
    + 'บรรยาย: ยามากับนิราเดินผ่านประตูเข้าสู่บูรพา ยมทัตยืนมองตามจนประตูแดงปิดลงช้า ๆ ด้านหลังทั้งสอง'),
    en:{ title:'Call Me When You Need Me', line:
      'Narration: Yomathat holds his palm over the Magic Lamp at Yama\'s hip. The red-orange fire of his flame blade runs down from his wrist and lights a second wick. The red flame stands perfectly still and burns no one\'s hand.\n'
      + 'Yomathat: "This is my flame. Light this lamp and call me, and I will come, wherever you are in the city of the underworld."\n'
      + 'Yomathat: "This is as far as I can see you off. I have work to get on with."\n'
      + 'Yama: "Yes, brother. I will use it with care."\n'
      + 'Narration: Yama and Nira walk through the gate into the East. Yomathat watches them until the red gate closes slowly behind them.' } },
] });
export const GATE_ALL_STORIES = Object.freeze({ ...GATE_STORIES, [GATE.giftStory]:giftStory, 'z2-yomathat-gift':giftStory });

/** 8.4 helper no. 3 - Yomathat. A heavy single hit, then he stands before the team: every teammate takes less damage until their next turn (the existing "defend" rule). */
export const YOMATHAT_HELPER = Object.freeze({
  name:{ th:'ยมทัต', en:'Yomathat' },
  move:{ name:{ th:'ดาบเพลิงพิฆาต', en:"Flame Blade" },
    desc:{ th:'ยมทัตชักดาบเพลิงฟันเดี่ยวหนักใส่ศัตรูตัวหนึ่ง แล้วยืนบังหน้าทีม ลดความเสียหายที่ทีมได้รับ 1 รอบ', en:'Yomathat cuts one foe with a heavy flame-blade strike, then stands before the team, reducing the damage they take for one round.' } },
  say:{ call:{ th:'ยมทัต: "น้อง พี่มาแล้ว หลบหลังพี่"', en:'Yomathat: "Brother, I am here. Get behind me."' },
    use:{ th:'ยมทัต: "พี่ไม่ออมมืออีกแล้ว!"', en:'Yomathat: "I will not hold back any more!"' },
    end:{ th:'ยมทัต: "ไฟพี่เหลือเท่านี้ ดูแลตัวเอง"', en:'Yomathat: "That is all my flame allows. Look after yourself."' } },
});
