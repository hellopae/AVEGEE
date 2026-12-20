// RW2 · Rae, 20 Dec 2026. Keep the human file separate from the reveal.
export const OROCHI_CASE = Object.freeze({
  k: "orochiman",
  zone: "asia",
  sex: "m",
  sp: "soul-orochi-man-asia",
  kind: "twist",
  calm: true,
  z2: true,
  story: true,
  name: "ผู้เฝ้าท่าข้ามแห่งหมู่บ้านเชิงเขา",
  who: "คนพายเรือประจำท่าน้ำ ชื่อ \"ยาโซคิจิ\" ตามแฟ้ม",
  face: "ชายวัยกลางคนในเสื้อคลุมสีครามเก่าที่ชื้นอยู่เสมอ ผมเปียกหยดน้ำทั้งที่ในโถงไม่มีฝน ปกเสื้อซ้อนเป็นชั้นคล้ายเกล็ด ดวงตาแดงจาง ๆ เหมือนแสงไฟสะท้อนผิวน้ำ มือขวากำไม้พายที่ไม่มีอยู่จริงไว้ไม่ยอมปล่อย",
  seen: [
    {
      t: "ตามแฟ้ม พบเขายืนอยู่ที่ท่าน้ำในคืนที่หญิงสาวหายตัวครบทั้งเจ็ดคืน และเป็นคนสุดท้ายที่เห็นพวกนางมีชีวิต",
      s: "kha",
      w: 5
    },
    {
      t: "ตามแฟ้ม พบปิ่นและเครื่องประดับผมของหญิงสาวอย่างน้อยห้าชิ้นในกระท่อมริมท่าที่เขาอาศัยอยู่",
      s: "bian",
      w: 2
    }
  ],
  hidden: [
    {
      t: "รอยลากกว้างเท่าลำเรือแยกออกเป็นแปดทางจากท่าน้ำลงสู่แม่น้ำ ไม่ใช่รอยเท้าคนและไม่ใช่รอยท้องเรือ",
      s: "kha",
      w: 1
    },
    {
      t: "พยานเจ็ดคนให้การตรงกันว่า ทุกคืนที่มีคนหาย เมื่อตะโกนเรียกที่ท่า จะมีเสียงตอบรับพร้อมกันหลายเสียง ทั้งที่มีคนอยู่ที่ท่าเพียงคนเดียว",
      s: "kha",
      w: 1
    },
    {
      t: "เกล็ดสีเขียวเข้มขนาดเท่าฝ่ามือติดอยู่ที่ราวสะพานท่าน้ำ ข้างรอยบากเก่าบนไม้ซึ่งเกิดจากคมดาบที่มีพลังเทพ",
      s: "kha",
      w: 1
    }
  ],
  merits: [
    {
      t: "ช่วยพาชาวบ้านข้ามแม่น้ำในฤดูน้ำหลากทุกปีโดยไม่คิดค่าข้ามสักครั้ง",
      v: 2,
      fake: false
    },
    {
      t: "อ้างว่าเฝ้าท่าเพื่อปกป้องหมู่บ้านจากภัยริมน้ำมาตลอด",
      v: 1,
      fake: true
    }
  ],
  line: "\"ข้าเป็นแค่คนพายเรือ มือที่จับไม้พายมาทั้งชีวิตจะไปทำร้ายใครเป็นที่ไหน\"",
  claims: [
    {
      kind: "deny",
      t: "ข้าไม่เคยพบหญิงสาวคนสุดท้ายเลย ข้าไม่รู้จักนาง",
      reveal: "ยมบาทน้อยวางปิ่นเงินจากกระท่อมลงบนแฟ้ม แล้วถามว่าทำไมปิ่นของคนที่ไม่รู้จักถึงอยู่ใกล้ที่นอนของเขา ชายผู้เฝ้าท่าเงียบไป มือที่กำไม้พายล่องหนสั่นเบา ๆ"
    },
    {
      kind: "deny",
      t: "ที่พยานบอกว่าได้ยินเสียงตอบหลายเสียง พวกเขาหูแว่วไปเอง ข้ามีเสียงเดียว",
      reveal: "\"...ก็พวกข้า— ข้าหมายถึงข้า ข้าคนเดียว ข้าคนเดียวเท่านั้น\""
    },
    {
      kind: "boast", truth:true,
      t: "ท่านดูบุญของข้าด้วย ข้าพาคนข้ามน้ำมาทุกปี ไม่เคยคิดเงินสักแดง",
      merit: "ช่วยพาชาวบ้านข้ามแม่น้ำในฤดูน้ำหลากทุกปีโดยไม่คิดค่าข้ามสักครั้ง",
      reveal: "ท่านถามว่า ในบรรดาคนนับไม่ถ้วนที่เขาพาข้ามน้ำ มีหญิงสาวเจ็ดคนที่ลงเรือกับเขาแล้วไม่เคยขึ้นถึงฝั่งตรงข้ามกี่คน เขาไม่ตอบ เสียงน้ำหน้าท่าดังขึ้นเหมือนมีบางอย่างขยับอยู่ใต้ผิว"
    },
    {
      kind: "solid",
      truth: true,
      t: "ข้ากลัวกลิ่นสาเก ได้กลิ่นทีไรก็ไม่สบายทุกที อย่าถามเลยว่าทำไม",
      reveal: "นิราจุดธูปกลิ่นข้าวหมักที่ใช้ดับกลิ่นชื้นในโถงขึ้นหนึ่งดอก เขาเบือนหน้าหนีทันทีและกลั้นหายใจ ยมบาทน้อยสังเกตว่านี่เป็นข้อเดียวที่เขาพูดโดยไม่หลบสายตา"
    }
  ],
  secret: "ส่องกระจกแล้ว ไม่พบเงาของชายพายเรือ พบเพียงผืนน้ำดำนิ่ง ใต้ผิวน้ำมีบางอย่างขดอยู่ใหญ่เกินกว่าจะเป็นคน และมีเสียงหญิงสาวหลายคนสะอื้นเบา ๆ อยู่ข้างใน",
  reward: "ชายผู้เฝ้าท่ารับคำตัดสินโดยไม่เถียงสักคำ ยิ้มบาง ๆ แล้วก้มมองเงาของตัวเองบนพื้นโถง เงานั้นยาวเกินกว่าที่ควรจะเป็น",
  fail: "ชายผู้เฝ้าท่ารับคำตัดสินโดยไม่เถียงสักคำ ยิ้มบาง ๆ แล้วก้มมองเงาของตัวเองบนพื้นโถง เงานั้นยาวเกินกว่าที่ควรจะเป็น"
});

export const OROCHI_CASE_EN = Object.freeze({
  k: "orochiman",
  zone: "asia",
  sex: "m",
  sp: "soul-orochi-man-asia",
  kind: "twist",
  calm: true,
  z2: true,
  story: true,
  name: "The Ferryman of the Foothill Village",
  who: "The ferryman of the village crossing, named \"Yasokichi\" in the file",
  face: "A middle-aged man in an old indigo robe that is always damp. Water drips from his hair though there is no rain in the hall. His collar lies in overlapping layers like scales. His eyes are faintly red, like lamplight on water. His right hand grips an oar that is not there and will not let go.",
  seen: [
    {
      t: "By the file, he was found standing at the crossing on all seven nights a young woman vanished, and was the last to see each of them alive.",
      s: "kha",
      w: 5
    },
    {
      t: "By the file, at least five hairpins and hair ornaments belonging to the women were found in the hut by the crossing where he lived.",
      s: "bian",
      w: 2
    }
  ],
  hidden: [
    {
      t: "Drag marks as wide as a boat split into eight trails from the crossing down into the river. They are neither footprints nor keel marks.",
      s: "kha",
      w: 1
    },
    {
      t: "Seven witnesses agree: on every night someone vanished, when they called out at the crossing, many voices answered at once, though only one man stood there.",
      s: "kha",
      w: 1
    },
    {
      t: "A dark green scale the size of a palm is caught on the pier rail, beside an old gash in the wood cut by a blade with divine power.",
      s: "kha",
      w: 1
    }
  ],
  merits: [
    {
      t: "Every flood season, ferried villagers across the river without ever charging a fare.",
      v: 2,
      fake: false
    },
    {
      t: "Claims to have guarded the crossing all along to protect the village from the dangers of the river.",
      v: 1,
      fake: true
    }
  ],
  line: "\"I am only a ferryman. How would hands that held an oar all their lives know how to hurt anyone?\"",
  claims: [
    {
      kind: "deny",
      t: "I never met the last young woman. I did not know her.",
      reveal: "Yama lays the silver hairpin from the hut on the file and asks why the hairpin of a woman he never knew lay so close to where he slept. The ferryman falls silent. The hand that grips the unseen oar trembles faintly."
    },
    {
      kind: "deny",
      t: "The witnesses say they heard many voices answer. They imagined it. I have only the one voice.",
      reveal: "\"...But we— I mean, I. Just me. I alone. Only I.\""
    },
    {
      kind: "boast", truth:true,
      t: "Count my merit too: I carried people across every year and never took a coin.",
      merit: "Every flood season, ferried villagers across the river without ever charging a fare.",
      reveal: "You ask how many of the countless people he ferried were the seven young women who stepped into his boat and never reached the far bank. He does not answer. The water at the crossing grows loud, as if something beneath the surface has shifted."
    },
    {
      kind: "solid",
      truth: true,
      t: "The smell of sake makes me ill every time. Please do not ask me why.",
      reveal: "Nira lights a stick of rice-wine incense, the kind used to mask the damp in the hall. He turns his face away at once and holds his breath. Yama notes that this is the only claim he made without looking away."
    }
  ],
  secret: "In the mirror there is no ferryman's reflection. There is only still black water. Something coils beneath its surface, far too large to be a man, and many young women can be heard weeping softly inside it.",
  reward: "The ferryman accepts the verdict without a word of argument. He smiles faintly and looks down at his own shadow on the hall floor. It is longer than it should be.",
  fail: "The ferryman accepts the verdict without a word of argument. He smiles faintly and looks down at his own shadow on the hall floor. It is longer than it should be."
});

export const OROCHI_TEXT = Object.freeze({
  title: {
    th: "ศึกปราบยามาตะโนะโอโรจิ",
    en: "Battle · Yamata no Orochi"
  },
  retry: {
    th: "สู้อีกครั้ง",
    en: "Try again"
  },
  name: {
    th: "สำนวนเจ็ดนางผู้หายไป",
    en: "The Seven Missing Women"
  },
  text: {
    th: "นิรา: \"ท่านคะ ดิฉันพบแฟ้มเก่าจากสาขาบูรพาที่ยังไม่เคยถูกเปิด ว่าด้วยหญิงสาวเจ็ดคนที่หายไปจากหมู่บ้านเชิงเขา ท่านจะรับไว้พิจารณาตอนนี้หรือไม่คะ\"",
    en: "Nira: \"Sir, I found an old file from the Eastern Branch that has never been opened. It concerns seven young women who vanished from a village at the foot of the mountain. Will you take it up now?\""
  },
  travel: {
    th: "นิราหยิบแฟ้มจากสาขาบูรพามาวางบนโต๊ะ ผู้ต้องหาถูกเรียกข้ามมาที่นี่ผ่านทะเบียนปรโลก",
    en: "Nira brings the file from the Eastern Branch and sets it on the desk. The suspect has been summoned across through the underworld registry."
  },
  lines: {
    start: "ยามาตะโนะโอโรจิ: \"แปดเศียร แปดหาง เจ้านับทันหรือ ข้าจะกลืนบัญชีของเจ้าเสียให้หมด!\"",
    half: "ยามาตะโนะโอโรจิ: \"ฟังสิ ฟังเสียงของพวกนาง ทุกครั้งที่เจ้าฟันข้า พวกนางก็เจ็บด้วย หยุดมือเสียเถอะ!\"\nบรรยาย: เสียงหญิงสาวหลายคนดังแผ่วออกมาจากในวงขนด \"...ท่านคะ... ช่วยด้วย... หนาวเหลือเกิน...\"\nนิรา: \"ท่านคะ อย่าหยุดค่ะ! ฟังให้ดีค่ะ พวกนางไม่ได้ขอให้ท่านหยุด พวกนางกำลังขอให้ท่านช่วยเปิดทางออกค่ะ!\"\nยมบาทน้อย: \"ผมไม่หยุดครับ รอสักครู่นะครับ ผมจะพาพวกคุณออกไปเอง\""
  },
  linesEn: {
    start: "Yamata no Orochi: \"Eight heads, eight tails. Can you even count them in time? I will swallow your ledger whole!\"",
    half: "Yamata no Orochi: \"Listen. Listen to their voices. Every time you strike me, they hurt too. Stay your hand!\"\nNarration: The faint voices of many young women drift out from within the coils: \"...Sir... help us... it is so cold...\"\nNira: \"Sir, do not stop! Listen closely. They are not asking you to stop. They are asking you to open a way out for them!\"\nYama: \"I will not stop. Please wait a little longer. I will bring you out myself.\""
  }
});

export const OROCHI_NOTICES = Object.freeze({
  "z2-orochi-arrive": {
    title: "เจ็ดนางผู้หายไป",
    text: "นิรานำแฟ้มผู้ต้องหาวางลงบนแท่นพิจารณา\nนิรา: \"ท่านคะ สำนวนนี้ว่าด้วยหญิงสาวเจ็ดคนจากหมู่บ้านเชิงเขาแห่งเดียวกัน หายตัวไปปีละคนติดต่อกันเจ็ดปี ทุกครั้งในคืนที่ฝนตกหนัก คนสุดท้ายที่พบพวกนางคือผู้เฝ้าท่าข้ามคนนี้ค่ะ\"\nนิรา: \"แฟ้มยืนยันว่าทั้งเจ็ดเสียชีวิตแล้ว แต่ในทะเบียนผู้มาถึงปรโลก ดิฉันยังไม่พบชื่อของพวกนางเลยสักคนค่ะ\"",
    button: "เปิดแฟ้ม",
    art: "img/z2-events/soul-orochi-man-asia-profile.webp",
    en: {
      title: "The Seven Missing Women",
      text: "Nira lays the suspect's file on the dais.\nNira: \"Sir, this case concerns seven young women from one village at the foot of the mountain. One vanished each year for seven years running, always on a night of heavy rain. The last person to see each of them was this ferryman.\"\nNira: \"The file confirms that all seven are dead. But in the register of arrivals in the underworld, I cannot find even one of their names.\"",
      button: "Open the file"
    }
  },
  "weapon-kusanagi-received": {
    title: "ได้รับดาบคุซานางิ",
    text: "ซูซาโนโอะมอบดาบคุซานางิแห่งปรโลกให้ยมบาทน้อย เป็นเงาวิญญาณของดาบที่ฝังอยู่ในหางงูใหญ่ ฟาดแรงขึ้น {atk}% และ \"คมวายุ\" เพิ่มโอกาสฟาดคริติคอล {crit} จุดเปอร์เซ็นต์ สวมได้ที่เมนูอาวุธ",
    button: "ดูอาวุธ",
    openWeapons: true,
    art: "img/weapons/weapon-icon-kusanagi.webp",
    en: {
      title: "Kusanagi Received",
      text: "Susanoo has given Yama the Kusanagi of the underworld, the spirit-shadow of the blade buried in the great serpent's tail. Normal strikes hit {atk}% harder, and \"Wind's Edge\" adds {crit} percentage points to critical chance. Equip it from the weapons menu.",
      button: "View Weapon"
    }
  }
});

const shadow = {
  title: "เงาที่มีแปดเศียร",
  line: "บรรยาย: เสื้อคลุมสีครามหลุดเป็นผืนผ้าเปียกร่วงลงบนแท่น ร่างชายพายเรือแตกร้าวเหมือนเปลือกไข่ แล้วเงาแปดสายก็พุ่งขึ้นเป็นงูแปดเศียร ดวงตาแดงก่ำราวผลโฮซูกิสุก หางแปดเส้นฟาดกวาดพื้นโถงจนกระเบื้องแตกกระจาย ตะไคร่และกิ่งไม้เล็ก ๆ เกาะอยู่ทั่วแผ่นหลังกว้างจนเต็มโถง และในวงขนดของมันมีแสงริบหรี่เจ็ดดวงถูกรัดไว้แน่น\nนิรา: \"ท่านคะ ดิฉันพบชื่อของพวกนางแล้วค่ะ ทั้งเจ็ดดวงอยู่ในตัวมัน! มันกักพวกนางไว้ ไม่ให้ไปถึงทะเบียนของเรา!\"\nยามาตะโนะโอโรจิ: \"ผู้ถือบัญชีเอ๋ย เจ้าตัดสินเปลือกที่ข้ายืมมา ตัวข้าอยู่ตรงนี้ ข้าหิวมานานนัก แปดเศียรของข้ายังไม่เคยอิ่ม!\"\nยมบาทน้อย: \"คำตัดสินออกไปแล้วครับ ต่อให้ท่านมีอีกกี่เศียร ผมก็จะนำตัวท่านมารับโทษ และพาพวกนางกลับออกมาให้ได้ครับ\"",
  image: "img/z2-events/cut-orochi-reveal-asia.webp",
  fallback: "📜",
  en: {
    title: "The Eight-Headed Shadow",
    line: "Narration: The indigo robe falls from him as a sodden cloth onto the dais. The ferryman's body cracks like an eggshell, and the eight shadows surge up as eight serpent heads, their eyes red as ripe winter-cherry fruit. Eight tails lash the hall floor until the tiles shatter. Moss and small branches cling across a back so broad it fills the hall, and within the coils of its body seven faint lights are bound tight.\nNira: \"Sir, I have found their names! All seven are inside it! It has been holding them back from our register!\"\nYamata no Orochi: \"Keeper of the ledger, you judged only the husk I borrowed. I am right here. I have been hungry for a very long time. My eight heads have never once been full!\"\nYama: \"The verdict has been given. However many heads you have, I will bring you to account, and I will bring them back out, please be sure of that.\""
  }
};
export const OROCHI_STORIES = Object.freeze({
  "z2-orochi-reveal": {
    title: "โซ่เส้นเดียว",
    en: {
      title: "A Single Chain"
    },
    pages: [
      {
        title: "โซ่เส้นเดียว",
        line: "บรรยาย: ชายผู้เฝ้าท่ายืนนิ่งนานกว่าที่ควรจะนิ่งได้ รอยยิ้มบนหน้าร้าวเป็นเส้นบางเหมือนเคลือบกระเบื้องที่แตก\nผู้เฝ้าท่า: \"ท่านมองทะลุได้ลึกกว่าที่ข้าคิดไว้ ดีนัก แต่เจ้ายังคิดว่าโซ่เส้นเดียวจะล่ามพวกข้าได้อีกหรือ\"\nบรรยาย: เงาใต้เท้าของเขาแยกออกเป็นแปดสาย แต่ละสายยกหัวขึ้นช้า ๆ เหมือนตื่นจากหลับ น้ำที่ไม่มีที่มาซึมออกมาท่วมพื้นแท่นพิจารณา\nนิรา: \"ท่านคะ ถอยหลังค่ะ นั่นไม่ใช่เงาของคนค่ะ!\"",
        image: "img/z2-events/soul-orochi-man-asia.webp",
        fallback: "📜",
        en: {
          title: "A Single Chain",
          line: "Narration: The ferryman stands still for longer than anyone should be able to. The smile on his face cracks into thin lines like glaze on broken porcelain.\nThe Ferryman: \"You see deeper than I expected. Good. But do you still think a single chain can bind us?\"\nNarration: The shadow beneath his feet splits into eight. Each strand lifts its head slowly, as if waking from sleep. Water with no source seeps across the floor of the dais.\nNira: \"Sir, step back, please! That is not a man's shadow!\""
        }
      },
      shadow
    ]
  },
  "z2-orochi-reveal-b": {
    title: "โซ่เส้นเดียว",
    en: {
      title: "A Single Chain"
    },
    pages: [
      {
        title: "โซ่เส้นเดียว",
        line: "บรรยาย: ชายผู้เฝ้าท่าหัวเราะเบา ๆ ในลำคอ ไหล่สั่น รอยยิ้มบนหน้าแตกออกเป็นเส้นบางเหมือนเคลือบกระเบื้องที่ร้าว\nผู้เฝ้าท่า: \"ฮ่า ๆ ๆ แม้แต่บัญชีของปรโลกยังหลอกได้ ท่านจะตัดสินพวกข้าให้ถูกได้ที่ไหน แต่ไม่เป็นไร เจ้ายังคิดว่าโซ่เส้นเดียวจะล่ามพวกข้าได้อีกหรือ\"\nบรรยาย: เงาใต้เท้าของเขาแยกออกเป็นแปดสาย แต่ละสายยกหัวขึ้นช้า ๆ เหมือนตื่นจากหลับ น้ำที่ไม่มีที่มาซึมออกมาท่วมพื้นแท่นพิจารณา\nนิรา: \"ท่านคะ ถอยหลังค่ะ นั่นไม่ใช่เงาของคนค่ะ!\"",
        image: "img/z2-events/soul-orochi-man-asia.webp",
        fallback: "📜",
        en: {
          title: "A Single Chain",
          line: "Narration: The ferryman gives a soft laugh in his throat, shoulders trembling. The smile on his face cracks into thin lines like glaze on broken porcelain.\nThe Ferryman: \"Ha ha ha. Even the underworld's ledger can be fooled. How could you ever judge us rightly? But never mind. Do you still think a single chain can bind us?\"\nNarration: The shadow beneath his feet splits into eight. Each strand lifts its head slowly, as if waking from sleep. Water with no source seeps across the floor of the dais.\nNira: \"Sir, step back, please! That is not a man's shadow!\""
        }
      },
      shadow
    ]
  },
  "z2-orochi-lose": {
    title: "โอโรจิถอยหลังม่านหมอก",
    en: {
      title: "Orochi Withdraws Behind the Mist"
    },
    pages: [
      {
        title: "โอโรจิถอยหลังม่านหมอก",
        line: "บรรยาย: แปดเศียรถอยกลับไปขดตัวอยู่หลังม่านหมอกที่ลอยเข้ามาจากไหนไม่รู้ เสียงน้ำไหลเอื่อยแผ่วจนเกือบเงียบ\nยามาตะโนะโอโรจิ: \"ข้ารอได้ ข้ารอมานานกว่าที่เจ้าจะนับได้เสียอีก\"\nนิรา: \"ท่านคะ บัญชีของพวกนางยังอยู่กับดิฉันค่ะ พักให้พร้อมแล้วเราค่อยกลับมาพาพวกนางออกไปด้วยกันนะคะ\"\nยมบาทน้อย: \"ครับ ผมขอโทษที่ยังพาพวกนางออกมาไม่ได้ แต่ผมจะกลับมาแน่ครับ\"",
        image: "img/z2-events/cut-orochi-reveal-asia.webp",
        fallback: "📜",
        en: {
          title: "Orochi Withdraws Behind the Mist",
          line: "Narration: The eight heads draw back to coil behind a curtain of mist that drifted in from nowhere. The sound of slow water dwindles almost to silence.\nYamata no Orochi: \"I can wait. I have waited far longer than you can count.\"\nNira: \"Sir, their names are still with me. Rest until you are ready, and then we will come back and bring them out together.\"\nYama: \"Yes. I am sorry I could not bring them out yet. But I will be back, I promise.\""
        }
      }
    ]
  },
  "z2-orochi-win": {
    title: "ครบเจ็ดชื่อ",
    en: {
      title: "Seven Names"
    },
    pages: [
      {
        title: "ครบเจ็ดชื่อ",
        line: "ยามาตะโนะโอโรจิ: \"ไม่... เป็นไปไม่ได้... ข้าหนีมาไกลถึงขนาดนี้...\"\nบรรยาย: แปดเศียรทรุดลงทีละเศียร ขนดที่รัดอยู่คลายออกช้า ๆ แสงริบหรี่เจ็ดดวงลอยออกมา สว่างขึ้นทีละดวงจนเต็มโถง เสียงสะอื้นหายไปจนไม่เหลือแม้แต่เสียงเดียว\nนิรา: \"ฮารุ นัตสึ อากิ ฟุยุ ฮานะ มิโดริ ชิซูกะ ครบเจ็ดชื่อแล้วค่ะท่าน ดิฉันขอลงทะเบียนพวกนางทีละคน คราวนี้ไม่มีใครต้องรออยู่ในความมืดอีกแล้วค่ะ\"\nบรรยาย: ดวงแสงเจ็ดดวงหมุนวนรอบยมบาทน้อยหนึ่งรอบอย่างแผ่วเบา แล้วลอยขึ้นไปทางสถานีรับวิญญาณทีละดวง\nยมบาทน้อย: \"ขอให้พวกคุณหลับสบายนะครับ\"",
        image: "img/z2-events/cut-susanoo-descends-asia.webp",
        fallback: "📜",
        en: {
          title: "Seven Names",
          line: "Yamata no Orochi: \"No... it cannot be... I fled so far...\"\nNarration: The eight heads sink down one by one. The coils that bound the lights loosen slowly. Seven faint lights drift out and brighten one after another until they fill the hall. The weeping fades until not a single sound is left.\nNira: \"Haru, Natsu, Aki, Fuyu, Hana, Midori, Shizuka. Seven names, sir. I will register each of them in turn. This time no one has to wait in the dark any longer.\"\nNarration: The seven lights circle Yama once, gently, and then drift up toward the soul station one by one.\nYama: \"Please rest well.\""
        }
      },
      {
        title: "ลมจากชั้นฟ้า",
        speakerPortrait: "img/talk/susanoo-asia-normal.webp",
        line: "บรรยาย: ลมพายุพัดเข้าโถงจนม่านกระดาษปลิวและธงตามเสาสะบัด เมฆบนเพดานแยกออกเป็นสองซีก ชายร่างสูงผมยาวในชุดขาว คราม และทอง ลงมายืนบนยอดเสาเบื้องหน้า ผ้าคลุมพลิ้วตามลม มือข้างหนึ่งจับด้ามดาบที่ปลายบิ่นเล็กน้อย\nซูซาโนโอะ: \"ในที่สุดก็พบเจ้าเสียที โอโรจิ\"\nซูซาโนโอะ: \"ข้าซูซาโนโอะ ครั้งหนึ่งข้าเคยตั้งสาเกแปดไหไว้หน้าประตูแปดบาน ล่อให้เจ้าสอดหัวทั้งแปดลงดื่มจนเมา แล้วฟันร่างของเจ้าจนสิ้นฤทธิ์ แต่ดวงวิญญาณของเจ้าหลบหนีไปได้ ข้าตามรอยมาจนสุดทางของคนเป็น ส่วนทะเบียนปรโลกนั้นข้าอ่านไม่ได้ ต้องรอผู้ถือบัญชีเป็นผู้เปิด\"\nนิรา: \"ท่านคือเทพซูซาโนโอะที่ตำนานเล่าว่าปราบอสรพิษแปดเศียรหรือคะ\"\nซูซาโนโอะ: \"ตำนานเล่าเกินบ้างขาดบ้าง แต่ส่วนที่ข้าตามมันมานานนั้นเป็นความจริง ครั้งก่อนข้าไปถึงทันช่วยได้เพียงคุชินาดะฮิเมะ ลูกสาวคนที่แปดของบ้านหนึ่ง ครั้งนี้ท่านมาถึงทัน พาเจ็ดนางจากอีกหมู่บ้านกลับมาได้ครบ\"\nซูซาโนโอะ: \"ข้าตามจับมันมานานนัก วันนี้ท่านช่วยข้ายุติการหลบหนีของมัน และนำดวงวิญญาณทั้งเจ็ดกลับคืนมาได้ ข้าขอบใจท่าน ยมบาทน้อย\"\nยมบาทน้อย: \"ผมเพียงทำหน้าที่ครับ แต่ผมดีใจที่พวกนางได้กลับไปครับ\"",
        image: "img/z2-events/cut-susanoo-descends-asia.webp",
        fallback: "📜",
        en: {
          title: "Wind from the Heavens",
          line: "Narration: A storm wind sweeps through the hall, blowing the paper screens loose and snapping the banners on the pillars. The clouds on the ceiling part in two. A tall man with long hair, in white, indigo and gold, lands on the top of the pillar ahead. His cloak streams in the wind and one hand rests on the hilt of a sword whose tip is slightly chipped.\nSusanoo: \"At last I find you, Orochi.\"\nSusanoo: \"I am Susanoo. Once I set eight jars of sake before eight gates and lured you to put all eight heads into them and drink yourself drunk, and I cut your body down until its strength was gone. But your spirit slipped away. I followed its trail to the very end of the road of the living. The registers of the underworld I cannot read. They open only to the Keeper of the Ledger.\"\nNira: \"Are you Susanoo, the god whom legend says slew the eight-headed serpent?\"\nSusanoo: \"The legends tell too much in places and too little in others. But the part about my hunting it all this time is true. Last time I arrived in time to save only Kushinada-hime, the eighth daughter of one household. This time you arrived in time and brought all seven from another village back.\"\nSusanoo: \"I have hunted it for a very long time. Today you ended its flight and brought the seven souls home. I thank you, Yama.\"\nYama: \"I only did my duty. But I am glad they can go home.\""
        }
      }
    ]
  },
  "z2-orochi-gift": {
    title: "คมดาบใต้เกล็ดอสรพิษ",
    en: {
      title: "The Blade Beneath the Scales"
    },
    pages: [
      {
        title: "คมดาบใต้เกล็ดอสรพิษ",
        line: "บรรยาย: ซูซาโนโอะเดินไปที่หางกลางของงูยักษ์ เกล็ดตรงนั้นมีรอยร้าวเก่าลึกอยู่ เขาแหวกเกล็ดออกด้วยมือเดียว แล้วค่อย ๆ ดึงดาบเรืองแสงสีเงินอมเขียวออกจากเนื้อวิญญาณ ลมรอบตัวเขาสงบลงทันที\nซูซาโนโอะ: \"ดาบที่ข้าพบในหางของมันครั้งนั้น คมของมันทำให้ดาบสิบฝ่ามือของข้าบิ่น ข้าได้ถวายเล่มนั้นแด่เทพีอามาเทราสึไปแล้ว แต่รอยของคมดาบนั้นยังฝังอยู่ในวิญญาณของงู เล่มที่ท่านเห็นนี้คือเงาวิญญาณของมัน ไม่ใช่ตัวจริงของเทพี แต่คมของมันคมจริงทุกส่วน\"\nซูซาโนโอะ: \"ชื่อแรกของมันคืออาเมะโนะมุราคุโมะ ดาบกลุ่มเมฆ คนรุ่นหลังจะเรียกมันว่าคุซานางิ ดาบตัดหญ้า ในปรโลกนี้ข้าขอเรียกด้วยชื่อหลัง\"\nซูซาโนโอะ: \"ข้าขอมอบดาบคุซานางิแห่งปรโลกเล่มนี้ให้ท่าน ยมบาทน้อย จงใช้มันตัดพันธนาการของผู้ที่ไม่มีแรงจะปลดปล่อยตนเอง\"\nยมบาทน้อย: \"ผมรับไว้ด้วยความเคารพครับ ผมจะจำชื่อทั้งเจ็ดไว้ ทุกครั้งที่ผมชักดาบเล่มนี้ครับ\"\nบรรยาย: ซูซาโนโอะยิ้มบาง ๆ ลมพายุม้วนตัวพาเขาขึ้นไปบนเมฆ ทิ้งไว้เพียงโถงที่เงียบและกลิ่นฝนจาง ๆ\nนิรา: \"ท่านคะ ดิฉันขอบันทึกว่านี่เป็นครั้งแรกที่ดิฉันเห็นเทพมอบของขวัญโดยไม่มีเงื่อนไขเลยค่ะ\"",
        image: "img/z2-events/cut-kusanagi-gift-asia.webp",
        fallback: "📜",
        en: {
          title: "The Blade Beneath the Scales",
          line: "Narration: Susanoo walks to the middle tail of the great serpent. The scales there hold an old, deep crack. He parts them with one hand and slowly draws out a sword of silver-green light from the flesh of the spirit. The wind around him falls still at once.\nSusanoo: \"The blade I found in its tail that day was so keen it chipped my own ten-hand-breadth sword (Totsuka-no-tsurugi). I presented that one to the goddess Amaterasu long ago. But the mark of its edge still lay buried in the serpent's spirit. What you see here is its spirit-shadow, not the goddess's true blade. But its edge is keen in every part.\"\nSusanoo: \"Its first name was Ame-no-Murakumo, the Gathering Clouds Sword. In later ages men will call it Kusanagi, the Grass-Cutter. In this underworld, I ask that it be called by the later name.\"\nSusanoo: \"I give you this Kusanagi of the underworld, Yama. Use it to cut the bonds of those who have no strength to free themselves.\"\nYama: \"I accept it with respect. I will remember the seven names every time I draw this sword.\"\nNarration: Susanoo smiles faintly. A storm wind curls around him and bears him up into the clouds, leaving only a quiet hall and a faint smell of rain.\nNira: \"Sir, I note for the record that this is the first time I have seen a god give a gift with no conditions at all.\""
        }
      }
    ]
  }
});
