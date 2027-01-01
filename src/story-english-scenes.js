// Exact source lines only. A changed line falls back to the original text for review.
const lines = new Map([
  ["ยามาได้ท่าไม้ตายใหม่","Yama learns a new finishing move"],
  ["บัญชาการประสานยมทูตพิพากษา","Team Judgment"],
  ["เพื่อนร่วมทีมพุ่งทีละคน แล้วยามาปิดท้าย · พลังเวท 24 · คูลดาวน์ 5 เทิร์นยามา\nใช้ท่านี้ปิดฉากบอสชายแดน","Your allies charge in one by one, then Yama delivers the final blow. Costs 24 MP. Cooldown lasts 5 of Yama’s turns.\nUse this move to finish off the border boss."],
  ["พ่อค้าควันทองตามมาถึงแล้ว","The Golden Smoke Merchant Catches Up"],
  ["พ่อค้าควันทอง","Golden Smoke Merchant"],
  ["พ่อค้า: \"ท่านยมบาทน้อย! ข้ามาแล้ว!\"\nนิรา: \"ท่านคะ นั่นพ่อค้าควันทองจริง ๆ ค่ะ เขาข้างเดียว ตะเกียงควันสีทอง ไม่มีใครเหมือน\"\nพ่อค้า (หอบ): \"เรือลำเมื่อวานข้าตกไปแล้ว ข้าเลยต้องวิ่ง ...\"\nยามา: \"พ่อค้าครับ ที่นี่มีพ่อค้าของที่นี่อยู่แล้วไม่ใช่เหรอครับ\"\nพ่อค้า: \"ไม่มีหรอก ข้าคนเดียวที่ขายท่านทุกโซน ข้าไม่มีแฝด ไม่มีญาติ ถ้าท่านเจอพ่อค้าหน้าเดียวกับข้าที่ไหน ก็คือข้านี่แหละ\"\nพ่อค้า: \"ส่วนราคา ข้าปรับตามค่าเรือ ท่านอย่าบ่น ข้าวิ่งมาจนข้อเท้าบวม\"","Merchant: “Young Lord Yama! I made it!”\nNira: “My lord, it really is the Golden Smoke Merchant. One horn, a lantern trailing golden smoke. There’s no mistaking him.”\nMerchant (panting): “I missed yesterday’s boat. Had to run all the way…”\nYama: “Surely they have their own merchant here?”\nMerchant: “Nope. I’m the one who sells to you in every realm. No twin, no relatives. If you see someone with my face, that’s me.”\nMerchant: “And yes, my prices go up with the boat fare. No complaints, please. My ankles are twice their usual size.”"],
  ["พ่อค้า: \"ขอบใจ ๆ! ข้าวิ่งตามท่านมาตั้งแต่ท่าเรือ ท่านเดินเร็วเกินไปแล้ว ข้าถูกโครงกระดูกดักก่อนเห็นหลังท่านเสียอีก\"\nนิรา: \"นี่เป็นครั้งที่สามที่เราพบท่านค่ะ สุวรรณภูมิ บูรพา แล้วก็ที่นี่ ทุกครั้งตะเกียงดวงเดิม เขาข้างเดียวกัน\"\nพ่อค้า: \"ก็บอกแล้วไง ข้าคนเดียว ... แต่ที่นี่หนาว ราคาน้ำชากับน้ำมนต์ข้าขอปรับขึ้นอีกนิด\"","Merchant: “Thank you, thank you! I’ve been chasing you since the pier. You walk so fast! A skeleton jumped me before I even caught sight of you.”\nNira: “This is our third meeting. Suvarnabhumi, the East and now here. Same lantern every time. Same single horn.”\nMerchant: “Told you, there’s only one of me… But it’s cold here. I’ll have to charge a little more for tea and holy water.”"],
  ["พ่อค้า: \"ข้าวิ่งตามท่านมาถึงประตูแสงของที่นี่ เทวดาผู้คุมเรียกตรวจของข้า ของข้าข้ามแดนมาสามโซน ตรวจไม่ผ่านสักชิ้น\"\nนิรา: \"คนที่ผ่านครบสี่โซนมีแค่ท่านยามา ดิฉัน แล้วก็ท่านค่ะ\"\nพ่อค้า: \"ถูกต้อง หลายคนที่ท่านเจอหน้าเหมือนกัน บ้างเป็นญาติกัน บ้างโตมาด้วยกัน ส่วนข้ากับแม่นางนี่แหละที่เดินมาเองทั้งหมด\"\nพ่อค้า: \"เรื่องหนี้ที่ข้าติดท่าน ข้าจำไว้นะ\"","Merchant: “I followed you all the way to the Gate of Light. The celestial guards inspected my wares. Three borders those goods have crossed, and not one item passed inspection.”\nNira: “Only three of us have made it through all four realms. Lord Yama, you and me.”\nMerchant: “Exactly. Some of the familiar faces you’ve seen belong to relatives, others to people who grew up together. You and I, miss, we walked every step ourselves.”\nMerchant: “And I haven’t forgotten what I owe you.”"],
  ["ผู้ตรวจการยอมรับฝีมือ","The Inspector’s Approval"],
  ["เหลียนกัง","Lian Gang"],
  ["เหลียนกัง: “มีฝีมือเก่งมาก เจ้าน่าจะดูแลโซนนี้ได้”","Lian Gang: “Well fought. I think you’re ready to take charge of this realm.”"],
  ["เซเวอริน","Severin"],
  ["เซเวอริน: “มีฝีมือเก่งมาก เจ้าน่าจะดูแลโซนนี้ได้”","Severin: “Impressive. I believe this realm would be in good hands with you.”"],
  ["ออกเดินทางสู่ดินแดนใหม่","On to the Next Realm"],
  ["เซเวอริน: “ข้ายอมรับฝีมือเจ้าแล้ว ดินแดนข้างหน้ายังรอเจ้าอยู่ มาเถอะ ข้าจะเดินไปส่งเจ้ากับนิราถึงประตูดินแดนใหม่”","Severin: “You’ve proved yourself. The next realm awaits. Come, I’ll escort you and Nira to the gate.”"],
  ["คำฝากฝังหน้าประตู","Parting Words at the Gate"],
  ["เซเวอริน: “พามาส่งถึงที่แล้ว ที่เหลือฝากดินแดนนี้ด้วย”","Severin: “Here we are, at the gate. I leave this realm in your care.”"],
  ["ของฝากสำหรับดินแดนใหม่","A Gift for the Journey"],
  ["เซเวอรินมอบเงิน 1200 เบี้ยกรรม และชุดประจำดินแดนใหม่ให้ยามา","Severin gives Yama 1,200 karma coins and an outfit for the next realm."],
  [
    "ยักษ์ทวารบาลเข้าร่วมทีม",
    "The Gate Guard Joins"
  ],
  [
    "ทีม 4 คน",
    "A Team of Four"
  ],
  [
    "ยักษ์ทวารบาลเข้าช่วยทีมแล้ว ปลดล็อกบัญชาการประสานยมทูตพิพากษา",
    "The Gate Guard joins your team. You can now command the Reapers to use Team Judgment."
  ],
  [
    "โซน 2 · เพื่อคนที่ปกป้องเรา",
    "Zone 2 · For Those Who Protect Us"
  ],
  [
    "โจมตีทีเผลอ",
    "A Surprise Attack"
  ],
  [
    "บอสบูรพาใกล้หมดแรง แต่แอบปล่อยท่าไม้ตายใส่ยมบาทน้อยในจังหวะที่ไม่ทันระวัง\nเหลียนกัง: \"ข้าเตือนแล้วว่ายังมีอีกหนึ่งท่า สนามรบไม่เคยมีเวลาให้ใครตั้งตัว\"",
    "The Eastern lord is nearly spent. Just as Yama lowers his guard, the general unleashes his ultimate move.\nLian Gang: \"I warned you I had one move left. No one gives you time to get ready on a battlefield.\""
  ],
  [
    "นิราเข้ารับแทน",
    "Nira Steps In"
  ],
  [
    "นิรากระโดดเข้ามาขวาง รับการโจมตีแทนและบาดเจ็บต่อหน้ายมบาทน้อย\nนิรา: \"ท่านคะ ... ดิฉันยังไม่เป็นไรค่ะ\"",
    "Nira leaps between them and takes the blow meant for Yama. He watches her fall, wounded.\nNira: \"Sir... I'm all right.\""
  ],
  [
    "พลังบ้าคลั่ง",
    "Rage"
  ],
  [
    "ความโกรธปลุกพลัง Rage ให้ตื่นขึ้น ยมบาทน้อยลุกขึ้นปกป้องนิรา\nยมบาทน้อย: \"ไม่มีใครทำร้ายเธออีก ไม่ว่าเขามีเหตุผลอะไรก็ตาม\"",
    "Anger awakens a new power in Yama. He rises to protect Nira.\nYama: \"No one will hurt you again. I don't care what reasons they give.\""
  ],
  [
    "ไม่มีใครทำร้ายเธออีก",
    "No One Will Hurt You Again"
  ],
  [
    "ยมบาทน้อยพุ่งเข้าโจมตีด้วยพลังบ้าคลั่ง จนบอสและปีศาจทั้งสองพ่ายแพ้\nเหลียนกัง: \"ข้าไม่ได้ตั้งใจให้แม่นางผู้นั้นบาดเจ็บ ข้าขออภัย\"",
    "Yama charges in a fury, defeating the general and both demons.\nLian Gang: \"I never meant to hurt her. Forgive me.\""
  ],
  [
    "พักก่อนนะ นิรา",
    "Rest Now, Nira"
  ],
  [
    "นิราไปพักที่ศาลาน้ำชา แวะไปเยี่ยมเธอได้ พัก 3 วาระก็จะหายและกลับมาช่วยงานตามเดิม\nยมบาทน้อย: \"พักก่อนนะ นิรา\"\nนิรา: \"ค่ะ ท่านคะ ดิฉันฝากแฟ้มไว้กับท่านสามวาระเท่านั้นนะคะ\"",
    "Nira is resting at the Tea Pavilion. You can visit her there. She'll recover and return to work in three terms.\nYama: \"Get some rest, Nira.\"\nNira: \"Yes, sir. I'm leaving these files with you for just three terms, mind you.\""
  ],
  [
    "โซน 3 · ของขวัญจากผู้พ่ายแพ้",
    "Zone 3 · A Gift from a Fallen Foe"
  ],
  [
    "ผู้ท้าชิงยอมรับ",
    "The Challenger Concedes"
  ],
  [
    "เซเวอริน คู่แข่งของฮาลวาร์ที่เคยคิดยึดอำนาจ ยอมรับฝีมือยมบาทน้อยหลังพ่ายแพ้ และยอมให้ปกครองโซน 3",
    "Severin, Halvar's rival, once tried to seize power. Defeat has convinced him of Yama's skill. He accepts Yama as the ruler of Zone 3."
  ],
  [
    "ผนึกน้ำแข็ง",
    "Ice Seal"
  ],
  [
    "ความเย็นรวมตัวในฝ่ามือ ยมบาทน้อยได้รับพลังน้ำแข็งไว้ใช้ในการต่อสู้",
    "Frost gathers in Yama's palm. He can now wield ice in battle."
  ],
  [
    "ชื่อของผู้เฝ้าด่าน",
    "The Gatekeeper's Name"
  ],
  [
    "ข้าชื่อกุมภัณฑ์",
    "My Name Is Kumphan"
  ],
  [
    "บรรยาย: ยักษ์ร่างเขียวคล้ำผู้เพิ่งก้าวออกมาช่วยสู้ ยกมือเกาท้ายทอย มืออีกข้างยังกำกระบองไว้แน่น\nยักษ์เขียว: \"เอ่อ ... ท่านยังไม่ทันถามชื่อข้าเลยนะ ข้าชื่อกุมภัณฑ์ (กระแอม) เพิ่งตามมาถึงด่านนี้ แต่ข้ายินดีช่วยท่านเต็มที่\"\nนิรา: \"บันทึกชื่อแล้วค่ะ กุมภัณฑ์ ผู้เฝ้าด่านสุวรรณภูมิ\"\nกุมภัณฑ์: \"ฮะ ฮะ ฟังแล้วเหมือนข้ามียศเลย\"",
    "Narration: The green giant who came to your aid scratches the back of his head. His other hand still grips his club.\nKumphan: \"Er... you never asked my name. I'm Kumphan. Ahem. I've only just arrived at this gate, but I'll give you all the help I can.\"\nNira: \"Duly recorded. Kumphan, Gatekeeper of Suvarnabhumi.\"\nKumphan: \"Ha! That makes me sound like someone important.\""
  ],
  [
    "หนุมานหยุดมือ",
    "Hanuman Stays His Hand"
  ],
  [
    "หนุมานหยุดกำปั้นไว้กลางอากาศ",
    "A Fist Poised in Midair"
  ],
  [
    "บรรยาย: ยมบาทน้อยทรุดลงบนแท่นตัดสิน เสียงนางสีดาเอ่ยห้าม หนุมานชะงักแล้วหันไปตามเสียง\nหนุมาน: \"พระนาง...\"",
    "Narration: Yama sinks to his knees on the dais. Sita cries out for Hanuman to stop. He freezes and turns toward her voice.\nHanuman: \"My lady...\""
  ],
  [
    "รอยหมึกจากข้างนอก",
    "Ink from Beyond"
  ],
  [
    "แฟ้มเล่มนี้ไม่ถูกต้อง",
    "Something Is Wrong with This File"
  ],
  [
    "บรรยาย: ศึกสงบ ฝุ่นบนแท่นตัดสินยังไม่ทันตก นิราก้าวออกมากางแฟ้มต้นฉบับบนแท่น แล้วไล่นิ้วตามเลขกำกับทีละบรรทัด\nนิรา: \"ท่านคะ ขออภัยที่ขัดจังหวะ แฟ้มเล่มนี้ไม่ถูกต้องค่ะ ช่องอายุขัยของพระนางระบุว่ายังไม่ถึงกำหนด ตามระเบียบ วิญญาณที่ยังไม่ถึงกำหนดไม่ต้องลงมาถึงสถานพิพากษาเลยค่ะ\"",
    "Narration: Before the dust settles, Nira spreads the original file on the dais and traces the reference numbers one by one.\nNira: \"Forgive the interruption, sir. There's a mistake in this file. Her allotted lifespan hasn't run out. By law, she shouldn't even be here.\""
  ],
  [
    "ถูกแก้จากข้างนอก",
    "An Outsider Changed It"
  ],
  [
    "นิรา: \"ช่อง ผู้กระทำ กับ ผู้ถูกกระทำ ถูกสลับกันด้วยหมึกที่ใหม่กว่าส่วนอื่นของแฟ้ม ไม่มีเลขรับรองจากฝ่ายคัดกรรมสักบรรทัด ดิฉันไล่รอยแก้ย้อนกลับไปทุกโต๊ะในสำนักแล้วค่ะ ไม่มีโต๊ะไหนเป็นผู้แก้ คนที่แก้ไม่ได้อยู่ในนี้ค่ะ เขาแก้จากข้างนอก\"\nยมบาทน้อย: \"ใครจะแก้บัญชีของยมโลกจากข้างนอกได้ครับ\"",
    "Nira: \"Someone switched the perpetrator and the victim in fresher ink. Not a single change bears a registry number. I've checked every desk in the Bureau of Karma. No one here did it. The changes came from outside.\"\nYama: \"Who could alter the ledger of the dead from outside?\""
  ],
  [
    "นิรา: \"ท้ายบรรทัดที่แก้ มีรหัสผู้แก้ติดอยู่ค่ะ [PHANTOM-404] ดิฉันค้นทะเบียนทุกสาขาแล้ว ไม่มีรหัสนี้ ในรหัสของสำนักคัดกรรม เลขท้ายสี่ศูนย์สี่ หมายถึง ไม่พบต้นทาง ค่ะ\"\nนิรา: \"คนที่เลือกแก้ชื่อพระนาง ไม่ได้เลือกเพราะบังเอิญนะคะ เขาเลือกชื่อที่รู้อยู่แล้วว่าต้องมีคนตามลงมาทวงถามแน่ ๆ ดิฉันขอเก็บแฟ้มเล่มนี้เป็นหลักฐาน และขอตรวจแฟ้มเก่าย้อนหลังต่อ เล่มนี้อาจไม่ใช่เล่มแรกค่ะ\"",
    "Nira: \"There's an editor's code at the end of the line. [PHANTOM-404]. I've checked every branch. No such code exists. In our bureau, 404 means the source could not be found.\"\nNira: \"They chose her name deliberately, sir. They knew someone would come looking for her. I'll keep this file as evidence and go through the archives. This may not be the first.\""
  ],
  [
    "ส่งพระนางกลับ",
    "Send Sita Home"
  ],
  [
    "คืนบัญชี",
    "Restoring the Record"
  ],
  [
    "บรรยาย: นิราประทับตรายกเลิกข้อหา แล้วเขียนกำกับท้ายแฟ้มว่า \"ผู้ถูกเรียกก่อนกำหนด คืนอายุขัยเต็ม\" ประตูสวรรค์เปิดออกช้า ๆ\nนางสีดา: \"หม่อมฉันไม่ถือโทษท่านเจ้าค่ะ ท่านทำตามบัญชีที่ท่านได้รับ\"",
    "Narration: Nira stamps the charges void. At the foot of the file she writes, “Summoned before her time. Restore her full lifespan.” Heaven's Gate slowly opens.\nSita: \"I bear you no ill will. You followed the ledger you were given.\""
  ],
  [
    "ขอบคุณที่ไม่ตัดสินจากบัญชี",
    "Thank You for Looking Beyond the Ledger"
  ],
  [
    "ยมบาทน้อย: \"ผมต่างหากที่ต้องขออภัยพระนางครับ ที่เกือบออกหมายโดยไม่ตรวจก่อน\"\nหนุมาน: \"ข้าค้อมศีรษะให้ศาลแห่งนี้ ข้าขอพระนางกลับไปหาพระรามเจ้า เจ้านายของข้าคงรออยู่\"\nบรรยาย: หนุมานประคองพระนางขึ้นไปตามแสงทอง ประตูสวรรค์ปิดลงเบา ๆ นิรายังยืนมองแฟ้มเล่มนั้นอยู่อีกครู่",
    "Yama: \"I'm the one who owes you an apology, my lady. I nearly signed the warrant without checking.\"\nHanuman: \"I bow to this court. Allow me to take her back to Lord Rama. My master must be waiting.\"\nNarration: Hanuman helps Sita up into the golden light. Heaven's Gate closes softly. Nira stands looking at the file a little longer."
  ],
  [
    "บรรยาย: นิราประทับตรายกเลิกข้อหา แล้วเขียนกำกับท้ายแฟ้มว่า \"ผู้ถูกเรียกก่อนกำหนด คืนอายุขัยเต็ม\" ประตูสวรรค์เปิดออกช้า ๆ\nนางสีดา: \"ขอบพระคุณที่ท่านไม่ตัดสินจากบัญชีเพียงอย่างเดียวเจ้าค่ะ\"",
    "Narration: Nira stamps the charges void. At the foot of the file she writes, “Summoned before her time. Restore her full lifespan.” Heaven's Gate slowly opens.\nSita: \"Thank you for looking beyond the ledger when you judged me.\""
  ],
  [
    "ยมบาทน้อย: \"ผมต่างหากที่ต้องขอบคุณครับ ที่พระนางใจเย็นพอให้ผมตรวจ\"\nหนุมาน: \"ข้าค้อมศีรษะให้ศาลแห่งนี้ ข้าขอพระนางกลับไปหาพระรามเจ้า เจ้านายของข้าคงรออยู่\"\nบรรยาย: หนุมานประคองพระนางขึ้นไปตามแสงทอง ประตูสวรรค์ปิดลงเบา ๆ นิรายังยืนมองแฟ้มเล่มนั้นอยู่อีกครู่",
    "Yama: \"I should thank you, my lady, for giving me time to check.\"\nHanuman: \"I bow to this court. Allow me to take her back to Lord Rama. My master must be waiting.\"\nNarration: Hanuman helps Sita up into the golden light. Heaven's Gate closes softly. Nira stands looking at the file a little longer."
  ],
  [
    "บรรยาย: นิราประทับตรายกเลิกข้อหา แล้วเขียนกำกับท้ายแฟ้มว่า \"ผู้ถูกเรียกก่อนกำหนด คืนอายุขัยเต็ม\" ประตูสวรรค์เปิดออกช้า ๆ\nนางสีดา: \"ขอบพระคุณที่ท่านฟังหม่อมฉันก่อนอ่านบัญชีเจ้าค่ะ\"",
    "Narration: Nira stamps the charges void. At the foot of the file she writes, “Summoned before her time. Restore her full lifespan.” Heaven's Gate slowly opens.\nSita: \"Thank you for hearing me before you read the ledger.\""
  ],
  [
    "กุมภัณฑ์เข้าช่วย",
    "Kumphan Comes to Help"
  ],
  [
    "ข้าชื่อ \"กุมภัณฑ์\" เดี๋ยวข้าช่วยจัดการเจ้าพวกนี้เอง",
    "My name's Kumphan. Leave these fellows to me!"
  ],
  [
    "พาไปแท่นตัดสิน",
    "To the Dais"
  ],
  [
    "พาบอสชายแดนไปที่แท่นตัดสิน",
    "The border lord is escorted to the judgment dais."
  ],
  [
    "ลงโทษเรียบร้อย",
    "Sentence Served"
  ],
  [
    "พาบอสชายแดนไปลงโทษเรียบร้อย",
    "The border lord has served his sentence."
  ],
  [
    "ปล่อยกลับชายแดน",
    "Back to the Frontier"
  ],
  [
    "ปล่อยบอสชายแดนกลับไปที่ชายแดน · เขาไปยืนอยู่ในถ้ำ",
    "The border lord is free to return to the frontier. You'll find him in the cave."
  ],
  [
    "ขุนแผนรอท่านอยู่",
    "Khun Phaen Is Waiting"
  ],
  [
    "ขุนแผน: \"ลุกเถอะ ข้าไม่ฟันผู้ที่ล้ม ตั้งหลักแล้วมาใหม่\"",
    "Khun Phaen: \"Get up. I won't strike a fallen opponent. Catch your breath and try again.\""
  ],
  [
    "พี่รอที่ท่าเรือ",
    "I'll Wait at the Pier"
  ],
  [
    "พี่รอน้องที่ท่าเรือ",
    "I'll Meet You at the Pier, Little Brother"
  ],
  [
    "บรรยาย: ยมทัต เก็บดาบและยืนมองน้องชายด้วยความภูมิใจ\nยมทัต: \"เก่งขึ้นมากเลยนะ แบบนี้เจ้าน่าจะดูแลโซนนี้ได้สบาย\"\nยมทัต: \"แต่ยังมีดินแดนอื่นที่โหดร้ายกว่านี้ เมื่อเจ้าพร้อมจะเดินทางแล้ว มาหาพี่ที่ท่าเรือนะ\"",
    "Narration: Yomathat sheathes his sword and looks at his younger brother with pride.\nYomathat: \"You've come a long way. I think you can manage this realm with ease now.\"\nYomathat: \"There are harsher lands out there. When you're ready to travel, come find me at the pier.\""
  ],
  [
    "ไปด้วยกัน",
    "Let's Go Together"
  ],
  [
    "ไปด้วยกันครับ พี่",
    "Together, Brother"
  ],
  [
    "ยามา: \"ไปด้วยกันครับ พี่\"\nยมทัต: \"ดี แต่พี่ขอไว้ข้อเดียว ข้างนอกมีอันตรายมากมาย ถ้าพี่ห้ามอะไร ขอให้น้องฟังซักนิด\"\nนิรา: \"รับทราบค่ะ\"",
    "Yama: \"Let's go together, brother.\"\nYomathat: \"Good. Just promise me one thing. It's dangerous out there. When I warn you, please listen.\"\nNira: \"Understood.\""
  ],
  [
    "กวนอูรอท่านอยู่",
    "Guan Yu Is Waiting"
  ],
  [
    "ลุกเถิด",
    "Rise"
  ],
  [
    "กวนอู: \"ลุกเถิด ข้าไม่ฟันผู้ที่ล้ม ตั้งหลักแล้วมาใหม่ ข้ายืนรออยู่ที่ประตู\"",
    "Guan Yu: \"Rise. I will not strike a fallen opponent. Regain your footing and try again. I'll be at the gate.\""
  ],
  [
    "ลุงแจว",
    "Lung Chaew"
  ],
  [
    "ลุงแจว: \"ขึ้นมาเถิด ข้าไม่ถามชื่อใคร ท่านก็ไม่ต้องถามชื่อข้า เรียกลุงแจวก็พอ น้ำสายนี้ไปได้ทุกท่า ท่านนั่งเฉย ๆ ข้าพาไปเอง\"",
    "Lung Chaew: \"Hop in. I don't ask names, so there's no need to ask mine. Just call me Lung Chaew. This river reaches every pier. Sit back and I'll take you there.\""
  ],
  [
    "ลุงแจวเรียกให้หยุด",
    "Lung Chaew Calls You Back"
  ],
  [
    "ท่านนั่งเรือข้ามาสองหนแล้ว",
    "Twice You've Taken My Boat"
  ],
  [
    "ลุงแจว: \"ท่านผู้ถือบัญชี ข้าไม่ชอบขอ แต่ท่านนั่งเรือข้ามาสองหนแล้ว ข้ามีเรื่องจะบอก\"\nลุงแจว: \"เมียข้าร้องเพลงเรือให้ข้าฟังทุกค่ำ วันสุดท้ายข้าเหนื่อย ข้าบอกให้เธอเงียบ เธอหยุดร้องกลางเพลง คืนนั้นเธอไม่ตื่นอีก ข้าจำได้แค่ท่อนแรก ท่อนอื่นข้าไม่เคยฟังจนจบ\"\nลุงแจว: \"บางคืนมีเสียงเพลงลอยมากับน้ำ ท่อนที่ข้าไม่เคยได้ยิน ข้าไปตามฟังไม่ได้ เพราะข้าลงจากเรือไม่ได้ ท่านไปฟังแทนข้าได้ไหม ที่ปลายท่าของแต่ละโซน\"",
    "Lung Chaew: \"Keeper of the ledger, I hate to ask a favor. But you've ridden with me twice now. There's something I'd like to tell you.\"\nLung Chaew: \"My wife sang a boat song to me every night. That last night I was tired. I told her to hush. She stopped halfway through and never woke up again. I remember the first verse. I never listened to the rest.\"\nLung Chaew: \"Some nights the river carries verses I've never heard. I can't go after them. I can't leave this boat. Would you listen for me at the far end of each realm's pier?\""
  ],
  [
    "เสียงที่ปลายท่า",
    "A Voice at the End of the Pier"
  ],
  [
    "บทที่ 2",
    "Verse Two"
  ],
  [
    "บรรยาย: ลมเย็นพัดผ่านปลายท่า เสียงน้ำกระทบเสาไม้เบาลง ใต้เสียงน้ำมีเสียงผู้หญิงร้องแผ่ว ๆ เป็นทำนองเพลงเรือ: \"ฝั่งเอ๋ยฝั่งไกล ใจไม่ไกลจากกัน / มีคนนั่งรอท่า แม้ฟ้ามืดค่ำลง\" แล้วเสียงก็จางหาย\nนิรา: \"ดิฉันจดทำนองไว้แล้วค่ะ ท่านคะ\"",
    "Narration: A cool breeze passes over the pier. The water laps more softly against the pilings. Beneath it a woman's voice rises in a boat song. “Far, far shore, our hearts stay near / Someone waits as dusk draws here.” Her voice fades.\nNira: \"I've written down the tune, sir.\""
  ],
  [
    "บทที่ 3",
    "Verse Three"
  ],
  [
    "บรรยาย: ที่ปลายท่าบูรพา โคมแดงเล็กลอยเอื่อยอยู่กลางน้ำ เสียงผู้หญิงคนเดิมร้องต่อจากที่ฟังมา: \"ถึงฝั่งเอ๋ยถึงฝั่ง จงวางพายอย่าหันหลัง / ขอบใจผู้ที่ฟังจนจบบทเพลง\" เสียงหยุดตรงคำสุดท้าย แล้วโคมแดงดับไป\nยมบาทน้อย: \"เธอร้องจบแล้วครับ\"",
    "Narration: A little red lantern drifts past the Eastern pier. The same woman sings on. “Home, home ashore, lay down your oar / My thanks to you who heard it through.” On the last word the lantern goes dark.\nYama: \"She finished her song.\""
  ],
  [
    "ร้องให้ลุงแจวฟัง",
    "Sing for Lung Chaew"
  ],
  [
    "ท่านร้องให้ข้าฟังได้ไหม",
    "Would You Sing It for Me?"
  ],
  [
    "ลุงแจว: \"ท่านได้ยินแล้วหรือ ช้า ๆ ข้าไม่เคยร้อง ท่านร้องให้ข้าฟังได้ไหม\"\nบรรยาย: ยามาและนิราร้องเนื้อสองบทสุดท้ายเบา ๆ นิราจดทำนองไว้ ยามาจำเนื้อได้ ลุงแจวยืนท้ายเรือนิ่ง ไม้แจวหยุดกลางอากาศ ก่อนเริ่มร้องบทที่หนึ่งเสียงแหบ แล้วต่อสองบทที่ฟังมา ร้องจนจบ น้ำใต้เรือสงบเหมือนกระจก\nลุงแจว: \"...จบแล้ว ข้าฟังจนจบแล้ว ขอบใจนะ ข้าไม่ถามชื่อท่าน แต่ข้าจะจำท่านไว้\"",
    "Lung Chaew: \"You heard it? Slowly now. I've never sung it myself. Would you sing it for me?\"\nNarration: Yama remembers the words. Nira has the tune. They sing the last two verses softly. In the stern, Lung Chaew holds his oar still in midair. In a hoarse voice he sings the first verse, then the two he just heard. As he finishes, the water turns to glass.\nLung Chaew: \"...That's it. I've heard it all. Thank you. I won't ask your names, but I'll remember you.\""
  ],
  [
    "ลมสงบชั่วคราว",
    "A Lull in the Wind"
  ],
  [
    "ข้ารอได้",
    "I Can Wait"
  ],
  [
    "คุโรฮะ: \"ลมของข้าหยุดแล้ว ท่านไม่ต้องรีบลุก จะพักกี่รอบข้าก็รอได้\"\nบรรยาย: คุโรฮะหุบพัด ยืนนิ่งกลางลานเหมือนเดิม",
    "Kuroha: \"The wind has dropped. Take your time getting up. I can wait as many rounds as you need.\"\nNarration: Kuroha folds his fan and stands still once more in the middle of the courtyard."
  ],
  [
    "หงอคงรอท่านอยู่",
    "Wukong Is Waiting"
  ],
  [
    "หงอคง: \"ข้าไม่ซ้ำเติมผู้ที่ล้ม ลุกขึ้นมาแล้วสู้ใหม่ ข้ายังไม่ได้ฟังเจ้าเลย\"\nบรรยาย: หงอคงหยุดไม้เท้าไว้เหนือศีรษะ ยกมือเป็นสัญญาณให้ตั้งหลัก",
    "Wukong: \"I won't hit you while you're down. Get up and fight again. I haven't even heard your side yet.\"\nNarration: Wukong halts his staff overhead and waves you back to your feet."
  ],
  [
    "รอยหมึกเดิมอีกครั้ง",
    "The Same Ink Again"
  ],
  [
    "วันตายที่ยังไม่ถึง",
    "Too Soon to Die"
  ],
  [
    "นิรา: \"ท่านคะ ช่องอายุขัยของลิงทุกตัวในแฟ้มเล่มเดียวกัน ระบุว่ายังไม่ถึงกำหนดค่ะ ตามระเบียบ วิญญาณที่ยังไม่ถึงกำหนดไม่ต้องลงมาถึงสถานพิพากษาเลยค่ะ\"\nหงอคง: \"ข้าบอกแล้วว่าบัญชีมันผิด!\"",
    "Nira: \"Sir, according to this file, every monkey in the troop still had time to live. None of them should have been summoned to court.\"\nWukong: \"I told you the ledger was wrong!\""
  ],
  [
    "นิรา: \"ช่อง วันตาย ของทุกชื่อถูกแก้ด้วยหมึกชุดเดียวกัน ไม่มีเลขรับรองจากฝ่ายคัดกรรมสักบรรทัด ดิฉันไล่รอยแก้ย้อนกลับไปทุกโต๊ะในสำนักแล้วค่ะ ไม่มีโต๊ะไหนเป็นผู้แก้ รอยเดียวกับที่ดิฉันพบในแฟ้มนางสีดาที่สุวรรณภูมิค่ะ\"\nยมบาทน้อย: \"คนเดียวกับที่แก้บัญชีพระนางหรือครับ\"",
    "Nira: \"Every date of death was changed in the same ink. No authorization numbers. I've traced the changes back through every desk in the bureau. None of them did it. It's the same mark I found in Sita's file in Suvarnabhumi.\"\nYama: \"The same person who changed her record?\""
  ],
  [
    "นิรา: \"รหัสผู้แก้ท้ายบรรทัดคือ [PHANTOM-404] อีกครั้งค่ะ ครั้งก่อนเขาเลือกชื่อของพระนาง ครั้งนี้เขาเลือกฝูงของผู้ที่ไม่เคยยอมใครในสามภพ ไม่ใช่เพราะบังเอิญแน่ค่ะ เขาเลือกชื่อที่รู้อยู่แล้วว่าต้องมีคนตามลงมาทวงถาม\"\nนิรา: \"ดิฉันเริ่มคิดว่าเขาไม่ได้แก้บัญชีเพราะอยากได้สิ่งใดค่ะ เขากำลังดูว่าใครจะลงมาบ้าง\"",
    "Nira: \"The editor's code is [PHANTOM-404] again. First Sita, now the troop of the one being in all three worlds who bows to no one. This is deliberate. They choose names they know someone will come looking for.\"\nNira: \"I'm beginning to think they're not after anything in the ledger. They're watching to see who comes down here.\""
  ],
  [
    "ชายแดนบูรพา",
    "The Eastern Frontier"
  ],
  [
    "เสียงกลองศึก",
    "War Drums"
  ],
  [
    "บรรยาย: โคมแดงเรียงตลอดแนวด่านสั่นไหวตามลมร้อน ประตูไม้ใหญ่ถูกกระแทกจนเอียง เสียงกลองศึกดังมาจากหลังม่านควัน\nนิรา: \"ท่านคะ ปีศาจน่าจะบุกเข้ามาหลายระลอกเลย เตรียมทีมให้พร้อมก่อนเข้าไปสู้ด้วยค่ะ\"",
    "Narration: Red lanterns tremble in the hot wind. The great wooden gate hangs crooked under the blows. War drums sound beyond the smoke.\nNira: \"Sir, the demons will probably attack in several waves. Please get the team ready before you go in.\""
  ],
  [
    "เงาหลังควัน",
    "A Shadow in the Smoke"
  ],
  [
    "ยมบาทน้อย: \"เข้าใจแล้วครับ\"",
    "Yama: \"Understood.\""
  ],
  [
    "อสูรกระบองคลั่ง",
    "The Raging Club Bearer"
  ],
  [
    "ข้าชื่ออากุระ",
    "My Name Is Akura"
  ],
  [
    "บรรยาย: ควันแหวกออก ผู้มาทีหลังก้าวผ่านประตูไม้ที่ยับเยินเข้ามาช้า ๆ กระบองหนามพาดบ่า ข้อมือทั้งสองข้างมีรอยด้านของตรวนเก่า\nอากุระ: \"เจ้าคนต่างถิ่น ข้าชื่ออากุระ ทหารของข้าบอกว่าผู้ถือบัญชีคนใหม่ยืนอยู่ฝั่งนี้ของประตู ข้ามาดูว่าเจ้ายืนได้นานเท่าไหร่\"",
    "Narration: The smoke parts. A figure steps slowly through the battered gate, a spiked club across his shoulder. Old shackles have left calluses on both wrists.\nAkura: \"Stranger, I am Akura. My soldiers tell me the new keeper of the ledger stands on this side of the gate. I've come to see how long you can stand.\""
  ],
  [
    "ข้าเชื่อแต่มือ",
    "I Trust What Your Hands Do"
  ],
  [
    "ยมบาทน้อย: \"ผมมาเพื่อดูแลบัญชีของบูรพาครับ ไม่ได้มาเพื่อล่ามใคร\"\nอากุระ: \"คนที่พูดแบบนั้น ข้าเคยเจอมาแล้ว และสุดท้ายก็ล่ามข้าทุกคน ข้าไม่เชื่อคำพูด ข้าเชื่อแต่มือ จงแสดงให้ข้าเห็น\"\nบรรยาย: อากุระยกกระบองขึ้นเหนือไหล่ ทหารปีศาจทั้งแถวถอยออกให้เกิดลานโล่งกลางด่าน",
    "Yama: \"I'm here to tend the Eastern ledger. I haven't come to put anyone in chains.\"\nAkura: \"I've heard that before. Every last one of them chained me in the end. I don't trust words. Show me what your hands will do.\"\nNarration: Akura raises his club. The demons step back, leaving a clear space before the gate."
  ],
  [
    "อากุระพ่าย",
    "Akura Falls"
  ],
  [
    "ข้ายอมรับความพ่ายแพ้",
    "I Accept Defeat"
  ],
  [
    "อากุระ: \"ข้ายอมรับโทษ แต่ขออย่างเดียว ข้าไม่ขอให้ใครล่ามข้า ข้าจะเดินไปที่แท่นเอง\"\nยมบาทน้อย: \"ผมไม่ได้เอาตรวนมาครับ\"",
    "Akura: \"I accept my punishment. I ask only one thing: let no one bind me. I'll walk to the dais myself.\"\nYama: \"I didn't bring any shackles.\""
  ],
  [
    "เดินไปด้วยตัวเอง",
    "On His Own Two Feet"
  ],
  [
    "บรรยาย: อากุระเดินนำหน้า ยมบาทน้อยและนิราเดินตามหลัง ไม่มีโซ่ล่ามที่ข้อมือเขาแม้เส้นเดียว",
    "Narration: Akura leads the way. Yama and Nira follow. There isn't a single chain on his wrists."
  ],
  [
    "หนักกว่าที่คิด",
    "Heavier Than I Thought"
  ],
  [
    "บรรยาย: อากุระแบกท่อนไม้และหินขึ้นบ่าไปเรียงที่ประตูไม้ชายแดนทีละก้อนจนเสร็จ เหงื่อไหลลงข้อมือที่มีรอยตรวนเก่า\nอากุระ: \"หนักกว่าที่คิด แต่ไม่หนักเท่าตรวน\"",
    "Narration: Akura carries timber and stone to the gate, stacking each piece in place until the work is done. Sweat runs over the old marks on his wrists.\nAkura: \"Heavier than I thought. Still lighter than chains.\""
  ],
  [
    "ปล่อยตัวกลับไป",
    "Set Free"
  ],
  [
    "บรรยาย: เมื่อครบวาระ ยมบาทน้อยเปิดทางให้อากุระเดินกลับชายแดนด้วยตัวเอง เขาเดินออกประตูไปโดยไม่หันหลังกลับมามอง",
    "Narration: When his term ends, Yama steps aside to let Akura return to the frontier on his own. He walks out through the gate without looking back."
  ],
  [
    "ซาโตริขอพบ",
    "Satori Requests an Audience"
  ],
  [
    "อย่าฟังจากข้า",
    "Don't Take My Word for It"
  ],
  [
    "บรรยาย: ซาโตริเดินมาหยุดหน้าโต๊ะของท่านโดยไม่เหลือบมองแฟ้มบนแท่นเลยแม้แต่ครั้งเดียว\nซาโตริ: \"ท่านครับ วิญญาณที่จะขึ้นแท่นคือท่านพ่อของข้า ข้ารู้ว่าเขาทำอะไรไว้ แต่ข้าขอให้ท่านอย่าฟังจากข้า\"\nซาโตริ: \"ข้าอ่านใจคนออก ข้าอ่านใจท่านพ่อมาตั้งแต่เด็ก ถ้าข้าเปิดปาก ท่านจะรู้ทุกอย่างทันที แต่ข้าไม่อยากให้ท่านตัดสินจากคำที่ข้าป้อนให้ ข้าอยากให้ท่านตัดสินจากบัญชี คำให้การ และกระจกของท่านเอง\"",
    "Narration: Satori stops at your desk without once glancing at the file on the dais.\nSatori: \"Sir, the soul about to stand before you is my father. I know what he did. Please don't hear it from me.\"\nSatori: \"I can read minds. I've read his since I was a child. If I speak, you'll know everything at once. I want you to judge him by the ledger, the testimony and your own mirror, without my words in your ear.\""
  ],
  [
    "ข้าขอเรื่องเดียว",
    "One Request"
  ],
  [
    "ซาโตริ: \"ข้าขอเรื่องเดียวครับ อย่าเบาเพราะข้าเป็นลูก และอย่าหนักเพื่อให้ข้าเห็นว่าท่านเที่ยงตรง ถ้าท่านตัดสินตามที่ควรเป็น ข้ารับได้ทุกทาง\"\nยมบาทน้อย: \"ผมรับปากครับ ผมจะตัดสินจากสิ่งที่ผมเห็นเอง และไม่เอียงไปทางไหน\"\nบรรยาย: ซาโตริถอยไปยืนข้างแท่น ปิดสมุดบันทึกแล้ววางมือทั้งสองข้างไว้ข้างตัว",
    "Satori: \"I ask just one thing. Don't go easy on him for my sake. Don't be harsh to prove you're fair, either. If you give him the sentence he deserves, I can live with it.\"\nYama: \"I promise. I'll judge only what I see for myself. I won't lean either way.\"\nNarration: Satori steps back beside the dais, closes his notebook and lets his hands fall to his sides."
  ],
  [
    "ลูกที่อ่านใจ",
    "The Son Who Read Minds"
  ],
  [
    "ไม่ถามว่าตัดสินอย่างไร",
    "I Won't Ask"
  ],
  [
    "ซาโตริ: \"ท่านครับ ข้าไม่ถามว่าท่านตัดสินอย่างไร ข้าอ่านสีหน้าท่านก็รู้ว่าท่านพยายามไม่เอียง ขอบคุณครับ\"\nบรรยาย: ซาโตริหันไปทางบิดา ชายเฒ่ายังไม่เงยหน้า",
    "Satori: \"I won't ask what you decided, sir. Your face tells me how hard you tried to be fair. Thank you.\"\nNarration: Satori turns to his father. The old man's eyes are still downcast."
  ],
  [
    "ข้าหยุดแล้ว",
    "I've Stopped"
  ],
  [
    "บิดา: \"ซาโตริ ข้าไม่เคยบอกเจ้าเลยว่า ข้ากลัวเจ้าที่สุดตั้งแต่เจ้าอ่านใจได้\"\nซาโตริ: \"ข้ารู้ครับท่านพ่อ ข้ารู้มาตั้งแต่อายุแปดขวบ ข้าแค่ไม่เคยถามว่าท่านอยากให้ข้ารู้หรือเปล่า\"\nบิดา: \"ไม่อยาก ... แต่ข้าไม่เคยรู้จะขอให้เจ้าหยุดอย่างไร\"\nซาโตริ: \"ตอนนี้ข้าหยุดแล้วครับ ข้าขอส่งท่านไปถึงที่ที่ท่านต้องไปด้วยตัวเอง\"\nบรรยาย: ซาโตริเดินเคียงบิดาไปถึงปากทางโดยไม่เอื้อมมือไปแตะ แล้วยืนมองจนลับตา",
    "Satori’s Father: \"Satori, I never told you this. Once you could read minds, I feared you more than anyone.\"\nSatori: \"I know, Father. I've known since I was eight. I just never asked whether you wanted me to know.\"\nSatori’s Father: \"I didn’t… but I never knew how to ask you to stop.\"\nSatori: \"I’ve stopped now, Father. Let me walk the rest of the way with you.\"\nNarration: Satori walks beside his father to the entrance without touching him. He stands there until his father is out of sight."
  ],
  [
    "แม่ทัพยอมรับ",
    "The General Concedes"
  ],
  [
    "ข้าเห็นเท่านี้พอแล้ว",
    "I've Seen Enough"
  ],
  [
    "เหลียนกัง: \"พอแล้ว ข้ารับว่าเจ้าไม่ได้ยืนด้วยโชค เจ้ายืนเพราะมีคนที่ต้องปกป้อง และไม่ปล่อยมือจากเขาเลยแม้ตอนข้าฟาดแรงที่สุด\"\nบรรยาย: เหลียนกังม้วนตรวนเก็บเข้าเข็มขัด ยืนตรง แล้วโค้งให้ยมบาทน้อยหนึ่งครั้ง\nเหลียนกัง: \"ข้าไม่ได้ลงมาเพื่อถูกพิพากษา ข้าลงมาเพื่อเห็นเท่านี้ ข้าจะยืนอยู่ที่ท่าเรือนี้ เมื่อเจ้าพร้อม มาหาข้า\"",
    "Lian Gang: \"Enough. Luck didn't keep you standing. You had someone to protect, and you never let go, even when I struck my hardest.\"\nNarration: Lian Gang coils his chain at his belt, stands straight and bows once to Yama.\nLian Gang: \"I didn't come here for judgment. I came to see this. I'll be here on the pier. Come find me when you're ready.\""
  ],
  [
    "เหลียนกังรอท่านอยู่",
    "Lian Gang Is Waiting"
  ],
  [
    "ข้าไม่ล่ามผู้ที่ล้ม",
    "I Won't Chain the Fallen"
  ],
  [
    "เหลียนกัง: \"ลุกเถิด ข้าไม่ใช้ตรวนล่ามผู้ที่ล้มลง ตั้งหลักได้เมื่อไหร่ ข้ารออยู่ที่ท่าเรือ\"",
    "Lian Gang: \"Rise. I don't put chains on a fallen opponent. When you're ready, I'll be waiting at the pier.\""
  ],
  [
    "ยักษ์ทวารบาลขอทดสอบ",
    "The Gate Guard's Test"
  ],
  [
    "ข้ายังไม่ได้พยักหน้านะ",
    "I Haven't Said Yes Yet"
  ],
  [
    "ยักษ์ทวารบาล: \"เดี๋ยวก่อนท่าน ข้ายังไม่ได้พยักหน้าเลยนะ (กระแอม) ข้าเฝ้าประตูบูรพามาก่อนท่านจะมาเป็นผู้ถือบัญชี ข้าเลยมีกติกาเล็ก ๆ ใครจะเป็นนายข้า ต้องผ่านกระบองข้าก่อน\"\nยมบาทน้อย: \"ผมเข้าใจครับ ขออนุญาตแสดงฝีมือให้ท่านเห็น\"",
    "Gate Guard: \"Hold on, sir. I haven't agreed yet. Ahem. I guarded this gate long before you took up the Eastern ledger. I have one little rule. Anyone who wants to command me must get past my club first.\"\nYama: \"I understand. Please allow me to show you what I can do.\""
  ],
  [
    "ไม่ได้อยากสู้ แต่ต้องเห็น",
    "I Need to See for Myself"
  ],
  [
    "ยักษ์ทวารบาล: \"ข้าไม่ได้อยากทำร้ายท่านหรอกนะ ข้าแค่เคยเห็นนายที่ฝีมือไม่ถึง ตอนศึกจริงเขาหนีก่อนข้า ข้าไม่อยากเจอแบบนั้นซ้ำ\"\nบรรยาย: ยักษ์ทวารบาลกำกระบองด้วยสองมือ ยืนกางขาบังประตูเหมือนที่ยืนมาตลอดชีวิต",
    "Gate Guard: \"I don't want to hurt you. I once served a master who couldn't fight. When the battle came, he ran before I did. I won't go through that again.\"\nNarration: The guard grips his club in both hands and plants his feet across the gateway as he has all his life."
  ],
  [
    "ยักษ์ทวารบาลยอมรับ",
    "The Gate Guard Agrees"
  ],
  [
    "ข้ายอม",
    "I Yield"
  ],
  [
    "ยักษ์ทวารบาล: \"ได้ ข้ายอม! ท่านไม่ใช่คนแรงที่สุดที่ข้าเคยเจอ แต่ท่านไม่ถอยสักก้าว ข้านับถือคนแบบนี้ (กระแอม) จะเรียกท่านว่านายก็ได้ แต่อย่าเพิ่งให้ข้าเรียกบ่อยนะ\"",
    "Gate Guard: \"All right, I yield! You're not the strongest I've met, but you didn't give an inch. I respect that. Ahem. I suppose I can call you my master. Just don't make me say it too often.\""
  ],
  [
    "ยักษ์ทวารบาลรอท่านอยู่",
    "The Gate Guard Is Waiting"
  ],
  [
    "ข้ายืนรออยู่",
    "I'll Be Here"
  ],
  [
    "ยักษ์ทวารบาล: \"ลุกเถอะท่าน ข้ายังไม่เรียกว่าแพ้ ท่านตั้งหลักแล้วมาใหม่ ข้ายืนรออยู่หน้าประตู\"",
    "Gate Guard: \"Up you get, sir. I wouldn't call that a defeat. Catch your breath and try again. I'll be right here at the gate.\""
  ],
  [
    "บรรยาย: ชายหนุ่มผู้ถือสมุดบันทึกเดินเข้ามาในลานพิพากษา นิราเอ่ยเบา ๆ ว่า \"ท่านคะ นี่คือซาโตริ ผู้อ่านสำนวนประจำบูรพา ดิฉันรู้จักเขามานานแล้วค่ะ\"\nซาโตริ: \"ท่านครับ วิญญาณที่จะขึ้นแท่นคือท่านพ่อของข้า ข้ารู้ว่าเขาทำอะไรไว้ แต่ข้าขอให้ท่านอย่าฟังจากข้า\"\nซาโตริ: \"ข้าอ่านใจคนออก ข้าอ่านใจท่านพ่อมาตั้งแต่เด็ก ถ้าข้าเปิดปาก ท่านจะรู้ทุกอย่างทันที แต่ข้าไม่อยากให้ท่านตัดสินจากคำที่ข้าป้อนให้ ข้าอยากให้ท่านตัดสินจากบัญชี คำให้การ และกระจกของท่านเอง\"",
    "Narration: A young man carrying a notebook enters the court. Nira whispers, “Sir, this is Satori, the Eastern case reader. We go back a long way.”\nSatori: \"Sir, the soul about to stand before you is my father. I know what he did. Please don't hear it from me.\"\nSatori: \"I can read minds. I've read his since I was a child. If I speak, you'll know everything at once. I want you to judge him by the ledger, the testimony and your own mirror, without my words in your ear.\""
  ],
  [
    "บิดา: \"ซาโตริ ข้าไม่เคยบอกเจ้าเลยว่า ข้ากลัวเจ้าที่สุดตั้งแต่เจ้าอ่านใจได้\"\nซาโตริ: \"ข้ารู้ครับท่านพ่อ ข้ารู้มาตั้งแต่อายุแปดขวบ ข้าแค่ไม่เคยถามว่าท่านอยากให้ข้ารู้หรือเปล่า\"\nบิดา: \"ไม่อยาก ... แต่ข้าไม่เคยรู้จะขอให้เจ้าหยุดอย่างไร\"\nซาโตริ: \"ตอนนี้ข้าหยุดแล้วครับ ข้าขอส่งท่านไปถึงที่ที่ท่านต้องไปด้วยตัวเอง\"\nบรรยาย: ซาโตริเดินเคียงบิดาไปถึงปากทางโดยไม่เอื้อมมือไปแตะ แล้วยืนมองจนลับตา\nซาโตริ: \"ถ้าวันหน้าท่านต้องการคนอ่านสำนวน ข้ายังอยู่ที่บูรพาครับ\"",
    "Satori’s Father: \"Satori, I never told you this. Once you could read minds, I feared you more than anyone.\"\nSatori: \"I know, Father. I've known since I was eight. I just never asked whether you wanted me to know.\"\nSatori’s Father: \"I didn’t… but I never knew how to ask you to stop.\"\nSatori: \"I’ve stopped now, Father. Let me walk the rest of the way with you.\"\nNarration: Satori walks beside his father to the entrance without touching him. He stands there until his father is out of sight.\nSatori: \"If you ever need a case reader, you can find me in the East.\""
  ]
]);
// Editorial pass for English rows imported from generated scripts. Keep the raw bilingual files intact.
const revisions = new Map([
  ["Three waves of demons have fallen, yet hundreds of Archon-Zero's servants still stand before you. Take the coin and items from each wave and prepare to go on.", "Three waves of demons have fallen, yet hundreds of Archon-Zero’s servants still bar your way. Collect the coins and items from each wave and prepare to press on."],
  ["Nira: \"Sir, I see no path through.\"", "Nira: \"Sir, I can’t see a way through.\""],
  ["Plerng: \"Yama, sir, we will fight in your place!\"", "Plerng: \"Young Lord Yama, leave the fighting to us!\""],
  ["Guan Yu: \"I hold my oath that you shall not be erased by a single hand. I stand beside you.\"", "Guan Yu: \"I swore that no single hand would erase you. I stand by that oath, and I stand by you.\""],
  ["Van Helsing: \"I have learned that one who stands alone usually loses. This time I stand beside you.\"", "Van Helsing: \"I’ve learnt what happens to those who fight alone. This time, I stand with you.\""],
  ["WATSON-03: \"I record that you are an item not yet closed, and I will not allow it to be closed.\"", "WATSON-03: \"Your case is still open, sir. I intend to keep it that way.\""],
  ["Nira: \"Sir, I will stay beside you every step.\"", "Nira: \"I’ll be with you every step of the way, sir.\""],
  ["Archon-Zero: \"You beat my servants, beat the inspectors, beat the devas. Try to beat the ones you fear to hurt most. I am the one who controls your rulers.\"", "Archon-Zero: \"You defeated my servants, the inspectors, even the devas. Now face the very people you’re most afraid of hurting. Your rulers answer to me.\""],
  ["Yama: \"I will not hurt Father. I will only cut the lines wrapped around him.\"", "Yama: \"I won’t hurt Father. I’ll cut the lines binding him.\""],
  ["Trojan-9: \"I ... yield. I am only a door. Someone reached into my belly. I am sorry I was the way the demons came through.\"", "Trojan-9: \"I… I yield. I’m only a door. Someone reached inside me. I’m sorry the demons came through me.\""],
  ["WATSON-03: \"I record that the hatch of Trojan-9 was opened from outside with an authority code whose owner I cannot trace. I propose, sir, that no heavy sentence be passed. The one who was opened is not the one who opened.\"", "WATSON-03: \"My records show that someone opened Trojan-9’s hatch from outside. I cannot trace the owner of the access code. I recommend leniency, sir. The door did not open itself.\""],
  ["Trojan-9: \"I ... ask to roll there myself. I have been a way for others to pass long enough. Let me reach the dais on my own wheels.\"", "Trojan-9: \"Please… let me roll there myself. I’ve been a passage for others long enough. Let me reach the dais on my own wheels.\""],
  ["WATSON-03: \"I have already proposed that the sentence not be heavy, sir. But I do not ask you to judge as I propose. Read the ledger yourself first.\"", "WATSON-03: \"I’ve recommended leniency, sir. The judgment is yours. Please read the ledger for yourself first.\""],
  ["Trojan-9: \"Heavy ... but I know what I am carrying. Last time I carried what I had not chosen.\"", "Trojan-9: \"It’s heavy… but at least I know what I’m carrying. Last time, I had no say in it.\""],
  ["Eirlin: \"Enough! I have no need to choose you. You chose to stand yourself, from the very first step. Not bad at all, you know. I mean it.\"", "Eirlin: \"Enough! You never needed me to choose you. You chose to stand your ground from the very first step. You’re quite a fighter. I mean it.\""],
  ["Severin: \"The audit result is exactly what the rumours claimed.\"", "Severin: \"My audit confirms the rumours.\""],
  ["Severin: \"I check every figure twice. The first time I saw a child. The second time I saw a keeper of the ledger. Numbers never lie. It was I who misread them the first time.\"", "Severin: \"I check every figure twice. The first time, I saw a child. The second, I saw the keeper of the ledger. Numbers never lie. I simply misread them the first time.\""],
  ["HOME-67: \"I have traced why the whole ledger of karma has been wrong since Zone 1, and I know who is behind it. But I cannot fight this enemy. I came to ask for help.\"", "HOME-67: \"I’ve traced the errors in the ledger of karma all the way back to Zone 1. I know who’s behind them, but I can’t fight this enemy. I came to ask for help.\""],
  ["Archon-Zero: \"I ... cannot ... close ... the item ... is still ... not closed ...\"", "Archon-Zero: \"I… can’t… close it… The case… is still… open…\""],
  ["HOME-67: \"I can name it now. It is not AI Scammer Robot, not Archon-Zero, but a voice that no one takes responsibility for.\"", "HOME-67: \"Now I know what to call it. Behind the names AI Scammer Robot and Archon-Zero is a voice no one will take responsibility for.\""],
  ["Yama: \"Then I will take responsibility. I will read every ledger to the end.\"", "Yama: \"Then I’ll take responsibility. I’ll read every ledger to the very end.\""],
  ["Yamabat: \"I ... I heard you call me Father. Thank you. I will be tired, but I will stand beside you.\"", "Yamabat: \"I… I heard you call me Father. Thank you. Even when I’m weary, I’ll stand beside you.\""],
  ["Halvar: \"My cold is my own again, not its. Thank you.\"", "Halvar: \"The cold is mine to command again. Its hold on me is broken. Thank you.\""],
  ["Nexar: \"I am a line cut free, and I will splice a new one in your name.\"", "Nexar: \"My connection has been severed. I’ll forge a new one in your name.\""],
]);
export function sceneText(value) {
  const translated = lines.get(value) ?? value;
  if (typeof translated !== 'string') return translated;
  return translated.split('\n').map(row => {
    const line = revisions.get(row) ?? row;
    // The signal repeats the same broken command verbatim across all four realms.
    return line.includes('Block ... every ... road') ? line : line.replace(/ *\.{3}/g, '…');
  }).join('\n');
}
