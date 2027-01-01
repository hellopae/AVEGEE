# FB5-C8 ตรวจท่าเดิน EV11a และ EV11b

ตรวจเส้นทางเปลี่ยนพิกัดและคำสั่งวาดในเมือง ห้อง ลานชายแดน และเส้นทางข้ามโซน ณ 20 ธ.ค. 2569 คำว่า “เล่น” หมายถึงโค้ดวาดเรียกเฟรมเดินเมื่อโหลดภาพสำเร็จและเปิดการเคลื่อนไหว ตรวจไฟล์และทดสอบตัววาดแยกจากการเล่นเนื้อเรื่อง ไม่ได้เล่นเซฟตั้งแต่ต้นจนจบทุกเหตุการณ์ การพุ่งโจมตี ภาพเล่าเรื่อง และการขยับในหน้าต่างสนทนาไม่นับเป็นการเดิน

**ยมทัต** ใช้คีย์ถูกอยู่แล้ว แต่ภาพแนวตั้ง 4 ช่องยื่นเท้าข้างเดียวกัน โดยเฉพาะแถวหลังที่เห็นใน e11 และตัวติดตามเดิมล้างระยะเมื่อข้าม 30 หน่วยต่อเฟรม การวาดใหม่ใช้ระยะบนเส้นทางจากชายแดน สลับขาส่วนใต้เข่าทุกครึ่งรอบโดยคงฝักดาบกับสมุดฝั่งเดิม และจัดเท้าให้ตรงพื้น เมื่อถึงปลายทางใช้ภาพยืน ชุดภาพเดิมมีครบจึงไม่ต้องสร้างภาพใหม่

## ตารางตัวละคร

เรียงชื่อในแต่ละแถวตามโซน th, asia, west, cyberhell ตามลำดับ ทุกพาธเริ่มที่ `img/` เว้นแต่ระบุเต็ม ในแบบชื่อไฟล์ด้านล่าง `D` แทนโฟลเดอร์ว่าง, `Asia/`, `West/`, `CyberHell/` และ `S` แทนค่าว่าง, `-asia`, `-west`, `-cyberhell` ตามลำดับ

- ทีมใช้ `{D}crew-{id}{S}-walk-v2.webp` ข้าง 4 เฟรม กลับซ้ายขวาตามข้อมูลภาพ และ `crew-walk-vertical/{zone}/{id}.webp` หน้าและหลังอย่างละ 4 เฟรม
- บอสเมืองใช้ `{D}zone-boss{S}-walk-v1.webp` กับ `crew-walk-vertical/{zone}/zone-boss.webp` ทิศละ 4 เฟรม
- ปีศาจใช้ `{id}-walk.webp` กับ `enemy-walk-vertical/{id}.webp` ทิศละ 4 เฟรม ชื่อในตารางตัดเฉพาะ `mob-` ด้านหน้าออก
- การระบุ 4 ทิศรวมการกลับภาพด้านข้าง เฟรมเดินบางชุดต่างกันน้อย ตรวจการเลือกเฟรมแยกจากคุณภาพการวาดขา

| ตัวละคร | ใช้ที่ไหน | ทิศและไฟล์ | เล่นจริงและปัญหาที่พบ |
|---|---|---|---|
| ยามา ทุกชุด | เมือง ห้อง ลานและทางข้ามชายแดน | 4 × 8 ใน `yama-rig-v1/{zone}-book.webp` สำรอง `yama-animation-v1/{zone}/book-walk.webp` และ `{D}hero-yama{S}-walk-4dir-v2.webp` | เล่นตามระยะ ยืนเมื่อหยุด ชุดตาม outfit |
| นิรา | เมือง รับวิญญาณ ท่าเรือ ชายแดน ห้องชา | ทีม nira และข้าง 8 เฟรม `nira-rig-v1/{zone}/nira-{zone}-hybrid.webp` | เล่น แก้หันขวาตลอดทางไปเรือและหันข้างตอนวิ่งขึ้นไปที่เตียง |
| ทัณฑ์ / โกคุ / โพเอน่า / ซิสอ็อป | เมือง ส่งวิญญาณ ผู้คุม ห้องชา | ทีม taan 4 ทิศ | เล่น |
| เพลิง / โฮมุระ / อ็อกเนียน / เทอร์โบ | เมือง สถานี คุมตัว ห้องชา | ทีม plerng 4 ทิศ | เล่น |
| ดำ / คุโร / นัวร์ / ดาร์กเน็ต | เมือง ตะราง หัวหน้าคนงาน ขนของ | ทีม dam 4 ทิศ และ `{D}crew-dam{S}-carry-{walk,rice}-v1.webp` | เล่น แก้เดินออกตะรางให้เลือกทิศตามทาง |
| บุญ / เมกุมิ / เกรซ / บัฟเฟอร์ | เมือง ประตูสวรรค์ คุมตัว ห้องชา | ทีม boon 4 ทิศ | เล่น |
| กานต์ / ซาโตริ / ซิบิล / ไซเฟอร์ | เมือง หอส่องกรรม คุมตัว ห้องชา | ทีม kan 4 ทิศ | เล่น |
| กุมภัณฑ์ / กวนอู / แวน เฮลซิง / WATSON-03 | ยามไล่ศัตรูในเมือง ห้องชา | ทีม guard 4 ทิศ | เล่น ภาพยืนประจำด่านเป็นอีกสถานะ |
| ผู้คุมที่ได้รับมอบหมายและทีมที่ถูกสะกด | คดีบอส / ลานชายแดน signalTh, signalAsia, signalWest | ทีมตามคีย์ข้างบน 4 ทิศ | แก้ผู้คุมที่เคยเดินแนวนอนด้วยภาพยืน และกองทัพที่เคยโยกภาพนิ่ง |
| คนงานทั้ง 4 โซน | เมือง คุมวิญญาณ โรงครัว ตะราง ห้องชา | ข้าง 8 เฟรม `workers/worker-th-side-walk-v3.webp` หรือ `workers/worker-{zone}-walk-meal-v4.webp` แนวตั้ง 4 เฟรม `worker-rig-v1/{zone}-walk.webp` แถว 4/5 ขนของ `workers/worker-{zone}-carry*.webp` | เล่น แก้ทิศเข้าที่นั่งและส่งวิญญาณออกตะราง ทั้งคนงานและทีมใช้ท่าขึ้นหลังเลี้ยวในห้องชา |
| ยมทัต | เมืองจากประตูสู่แท่น พี่เลี้ยงชายแดน 1–2 | บอสเมือง th 4 ทิศ | เล่น แก้ EV11a ตามข้างต้น |
| เหลียนกัง / เซเวอริน | เดินเข้าหาท่าเรือ | บอสเมือง asia / west 4 ทิศ | เล่น ใช้ระยะเส้นทางเดียวกับยมทัต รักษาสเกลของเหลียนกัง |
| อาร์คอน-ศูนย์ | เดินเข้าฉากสุดท้าย / คุมตัว | บอสเมือง cyberhell 4 ทิศ | แก้ขาดแถวแนวตั้งตอนเข้าฉาก และคีย์ zone-boss-cyberhell ตอนคุมตัว |
| `boss-justice/frontier-court-th` | ผู้พ่ายบนแท่นตัดสิน (FB13-AR2) | ยังไม่มีแถบเดินแบบไม่มีเชือก/อาวุธ · ขอ `img/event-walk/th-side.webp` และ `th-vertical.webp` ฉบับมือเปล่า | คดีบอสชายแดนปัจจุบันไม่เดินบนแผนที่ (ใช้ cutscene) เฉพาะเซฟเก่าก่อน 13 พ.ย. ที่จะเห็นภาพยืนเลื่อน |
| `boss-justice/frontier-court-asia` | ผู้พ่ายบนแท่นตัดสิน (FB13-AR2) | ยังไม่มีแถบเดินแบบไม่มีเชือก/อาวุธ · ขอ `img/event-walk/asia-side.webp` และ `asia-vertical.webp` ฉบับมือเปล่า | คดีบอสชายแดนปัจจุบันไม่เดินบนแผนที่ (ใช้ cutscene) เฉพาะเซฟเก่าก่อน 13 พ.ย. ที่จะเห็นภาพยืนเลื่อน |
| `boss-justice/frontier-court-west` | ผู้พ่ายบนแท่นตัดสิน (FB13-AR2) | ยังไม่มีแถบเดินแบบไม่มีเชือก/อาวุธ · ขอ `img/event-walk/west-side.webp` และ `west-vertical.webp` ฉบับมือเปล่า | คดีบอสชายแดนปัจจุบันไม่เดินบนแผนที่ (ใช้ cutscene) เฉพาะเซฟเก่าก่อน 13 พ.ย. ที่จะเห็นภาพยืนเลื่อน |
| `boss-justice/frontier-court-cyberhell` | ผู้พ่ายบนแท่นตัดสิน (FB13-AR2) | ยังไม่มีแถบเดินแบบไม่มีเชือก/อาวุธ · ขอ `img/event-walk/cyberhell-side.webp` และ `cyberhell-vertical.webp` ฉบับมือเปล่า | คดีบอสชายแดนปัจจุบันไม่เดินบนแผนที่ (ใช้ cutscene) เฉพาะเซฟเก่าก่อน 13 พ.ย. ที่จะเห็นภาพยืนเลื่อน |
| มุซาชิ / HOME-67 | เดินตามทีมชายแดน 2–3 / 3–4 | 4 ทิศ `z2-events/char-musashi-asia-walk-v1.webp`, `z3-events/char-home67-walk-v1.webp` และแนวตั้งใน `crew-walk-vertical/{asia,west}/` ตามคีย์ | เล่นใน dungeon-view เมื่อเดินตาม ยืนนิ่งระหว่างรอ |
| เปรตและเปรตปากเท่ารูเข็ม | เมือง ชายแดน | pret, pret2 4 ทิศ | เมืองเล่นอยู่แล้ว รักษา idle เดิม แก้ลานชายแดน |
| สุนัขนรก กระหัง ปอบ ตานี | เมืองและชายแดนตามจุดเกิด | werewolf, krahang, pop, tanee 4 ทิศ | แก้เมืองและลานชายแดน |
| กากิ คาชะ นุเคะคุบิ ดวงไฟวิญญาณ | เมืองและชายแดน | gaki, kasha, nukekubi, hitodama 4 ทิศ | แก้เมืองและลานชายแดน |
| โครงกระดูก | เมืองและชายแดน | skeleton 4 ทิศ | แก้เมืองและลานชายแดน |
| บอต บั๊ก หนอน อสูรโล่ หอก ค้อน | เมืองและชายแดนตามจุดเกิด | bot, bug, worm, cyber-guard, cyber-lancer, cyber-brute 4 ทิศ | แก้เมืองและลานชายแดน ทุกชนิดมีตัววาดในทางข้ามโซนอยู่แล้ว |
| พ่อค้าควันทอง | วิ่งจากชายแดนมาร้าน | 4 | A4 ใช้ระยะจากประตูถึงร้านตามเส้นทางจริง |
| เอียร์ลิน / คุโรฮะ | วิ่งเข้าและออกในโซน 3 / ลงจากฟ้าโซน 2 | ขึ้น ขวา / ลง | A4 เลือกเฟรมตามระยะของแต่ละช่วง |
| วิญญาณทั่วไป รายคดี ญาติ รวมสีดาและวันทอง | ท่าเรือ คิวศาล สถานี ตะราง ประตูสวรรค์ | 0 ดูรายการคีย์ด้านล่าง | drawSoul ใช้ภาพเดี่ยวลอยขึ้นลง ท่าปฏิกิริยาและท่าลงทัณฑ์ใช้แทนการเดินไม่ได้ |
| ทัณฑสูร อากุระ วาลดริก โทรจัน-9 | คดีชายแดน | 4 ท่าถูกมัด | A4 คดีเดิมที่เข้า escort/return ใช้เฟรมก้าวหรือหมุนล้อ คดีสนามใช้ภาพเหตุการณ์เดิม |
| หนุมาน ขุนแผน | รอที่แท่นใน waitingEvents | 0 `z1-events/boss-{hanuman,khunphaen}-th.webp` | ยืนประจำจุด ไม่มีเส้นทางเดินเข้า |
| ลูแปง | ปลอมเป็นคนงานที่ท่าเรือและต่อสู้ | 0 `z4-events/char-{worker-lupin,lupin}.webp` | จุดยืนคงที่ ไม่ใช่คนงานที่รับงานเดิน |
| อรุณเดช ลูเมน-01 หงอคง ริวจิน เซอร์เบอรัส โลกิ ยอร์มุงกันดร์ นักสู้ col-s1 ถึง col-s10 แฟนทอม-404 และเจ้าเมืองที่ถูกควบคุม | จุดรอ ประตู เหตุการณ์ ภาพเล่าเรื่องหรือสนามต่อสู้ | 0 ชุดเดินเฉพาะ | ไม่มีเส้นทางเดินบนพื้นในฉากที่ตรวจ การวาร์ปและภาพรอไม่ใช้เฟรมเดิน |

ชุด A4 อยู่ใน `img/event-walk/` ใช้ชื่อ merchant, eirlin, kuroha และ th, asia, west, cyberhell ตามลำดับบอสถูกมัด ต่อท้ายด้วย `-side.webp` (4 × 690×700 กลับซ้ายขวา) หรือ `-vertical.webp` (4×2 ช่อง 224×200 ลงแถวแรก ขึ้นแถวสอง) คุโรฮะใช้เฉพาะแนวตั้ง โทรจัน-9 ยืนบนรถจึงใช้การหมุนล้อ

## รายการสั่งวาดและข้อยกเว้นรายชื่อ

ขนาดต่อไปนี้เป็นข้อเสนอสำหรับใบวาดใหม่ ใช้ WebP โปร่งใส ยึดกลางเท้าล่างและความสูงตามภาพอ้างอิง ชุด 4 ทิศใช้ข้าง 4 ช่อง ขนาดช่องละ 690×700 และแนวตั้ง 4×2 ช่อง ขนาดช่องละ 224×200 หน้าแถวบน หลังแถวล่าง หากถือของคนละข้างให้แยกซ้ายขวา คีย์แต่ละรายการใช้เป็นข้อยกเว้นในเทสต์ ไม่มีการยกเว้นด้วย prefix

| คีย์ | ตัวละคร | ทิศที่ต้องใช้ | ไฟล์อ้างอิง |
|---|---|---|---|
| `spirit-worker` | คนงาน ทุกโซน | 4 | `img/Thai/spirit-worker-th-v3.webp` · `img/Asia/spirit-worker-asia-v3.webp` · `img/West/spirit-worker-west-v3.webp` · `img/CyberHell/spirit-worker-cyberhell-v3.webp` |
| `spirit-executive` | ผู้บริหาร ทุกโซน | 4 | `img/Thai/spirit-executive-th-v2.webp` · `img/Asia/spirit-executive-asia-v2.webp` · `img/West/spirit-executive-west-v2.webp` · `img/CyberHell/spirit-executive-cyberhell-v2.webp` |
| `spirit-officer` | เจ้าหน้าที่ ทุกโซน | 4 | `img/Thai/spirit-officer-th-v3.webp` · `img/Asia/spirit-officer-asia-v3.webp` · `img/West/spirit-officer-west-v3.webp` · `img/CyberHell/spirit-officer-cyberhell-v3.webp` |
| `spirit-cleric` | นักบวช ทุกโซน | 4 | `img/Thai/spirit-cleric-th-v2.webp` · `img/Asia/spirit-cleric-asia-v3.webp` · `img/West/spirit-cleric-west-v3.webp` · `img/CyberHell/spirit-cleric-cyberhell-v3.webp` |
| `spirit-woman` | หญิงทั่วไป ทุกโซน | 4 | `img/Thai/spirit-woman-th-v2.webp` · `img/Asia/spirit-woman-asia-v2.webp` · `img/West/spirit-woman-west-v2.webp` · `img/CyberHell/spirit-woman-cyberhell-v2.webp` |
| `spirit-clerk` | พนักงาน ทุกโซน | 4 | `img/Thai/spirit-clerk-th-v3.webp` · `img/Asia/spirit-clerk-asia-v3.webp` · `img/West/spirit-clerk-west-v3.webp` · `img/CyberHell/spirit-clerk-cyberhell-v3.webp` |
| `spirit-boy` | เด็กชาย ทุกโซน | 4 | `img/Thai/spirit-boy-th-v2.webp` · `img/Asia/spirit-boy-asia-v2.webp` · `img/West/spirit-boy-west-v2.webp` · `img/CyberHell/spirit-boy-cyberhell-v2.webp` |
| `spirit-girl` | เด็กหญิง ทุกโซน | 4 | `img/Thai/spirit-girl-th-v2.webp` · `img/Asia/spirit-girl-asia-v2.webp` · `img/West/spirit-girl-west-v2.webp` · `img/CyberHell/spirit-girl-cyberhell-v2.webp` |
| `spirit-business` | นักธุรกิจ ทุกโซน | 4 | `img/Thai/spirit-business-th-v2.webp` · `img/Asia/spirit-business-asia-v2.webp` · `img/West/spirit-business-west-v2.webp` · `img/CyberHell/spirit-business-cyberhell-v2.webp` |
| `spirit-elder-woman` | หญิงสูงวัย ทุกโซน | 4 | `img/Thai/spirit-elder-woman-th-v2.webp` · `img/Asia/spirit-elder-woman-asia-v2.webp` · `img/West/spirit-elder-woman-west-v2.webp` · `img/CyberHell/spirit-elder-woman-cyberhell-v2.webp` |
| `spirit-graduate` | บัณฑิต | 4 | `img/West/spirit-graduate-west-v3.webp` |
| `spirit-recruit` | ทหารเกณฑ์ ใช้ร่วมกับ soul-recruit | 4 | `img/Thai/spirit-recruit-th-v3.webp` |
| `spirit1` | คีย์เดิม 1 ใช้ภาพร่วมตามภูมิภาค | 4 | `img/Thai/spirit-worker-th-v3.webp` · `img/Asia/spirit-worker-asia-v3.webp` · `img/West/spirit-worker-west-v3.webp` · `img/CyberHell/spirit-worker-cyberhell-v3.webp` |
| `spirit2` | คีย์เดิม 2 ใช้ภาพร่วมตามภูมิภาค | 4 | `img/Thai/spirit-business-th-v2.webp` · `img/Asia/spirit-business-asia-v2.webp` · `img/West/spirit-business-west-v2.webp` · `img/CyberHell/spirit-business-cyberhell-v2.webp` |
| `spirit3` | คีย์เดิม 3 ใช้ภาพร่วมตามภูมิภาค | 4 | `img/Thai/spirit-officer-th-v3.webp` · `img/Asia/spirit-officer-asia-v3.webp` · `img/West/spirit-officer-west-v3.webp` · `img/CyberHell/spirit-officer-cyberhell-v3.webp` |
| `spirit4` | คีย์เดิม 4 ใช้ภาพร่วมตามภูมิภาค | 4 | `img/Thai/spirit-clerk-th-v3.webp` · `img/Asia/spirit-clerk-asia-v3.webp` · `img/West/spirit-clerk-west-v3.webp` · `img/CyberHell/spirit-clerk-cyberhell-v3.webp` |
| `spirit5` | คีย์เดิม 5 ใช้ภาพร่วมตามภูมิภาค | 4 | `img/Thai/spirit-executive-th-v2.webp` · `img/Asia/spirit-executive-asia-v2.webp` · `img/West/spirit-executive-west-v2.webp` · `img/CyberHell/spirit-executive-cyberhell-v2.webp` |
| `spirit6` | คีย์เดิม 6 ใช้ภาพร่วมตามภูมิภาค | 4 | `img/Thai/spirit-clerk-th-v3.webp` · `img/Asia/spirit-clerk-asia-v3.webp` · `img/West/spirit-clerk-west-v3.webp` · `img/CyberHell/spirit-clerk-cyberhell-v3.webp` |
| `spirit7` | คีย์เดิม 7 ใช้ภาพร่วมตามภูมิภาค | 4 | `img/spirit7-v2.webp` |
| `spirit8` | คีย์เดิม 8 ใช้ภาพร่วมตามภูมิภาค | 4 | `img/Thai/spirit-worker-th-v3.webp` · `img/Asia/spirit-worker-asia-v3.webp` · `img/West/spirit-worker-west-v3.webp` · `img/CyberHell/spirit-worker-cyberhell-v3.webp` |
| `spirit9` | คีย์เดิม 9 ใช้ภาพร่วมตามภูมิภาค | 4 | `img/Thai/spirit-elder-woman-th-v2.webp` · `img/Asia/spirit-elder-woman-asia-v2.webp` · `img/West/spirit-elder-woman-west-v2.webp` · `img/CyberHell/spirit-elder-woman-cyberhell-v2.webp` |
| `spirit10` | คีย์เดิม 10 ใช้ภาพร่วมตามภูมิภาค | 4 | `img/Thai/spirit-girl-th-v2.webp` · `img/Asia/spirit-girl-asia-v2.webp` · `img/West/spirit-girl-west-v2.webp` · `img/CyberHell/spirit-girl-cyberhell-v2.webp` |
| `soul-pol` | นักการเมืองใหญ่ | 4 | `img/souls-named/soul-pol-v2.webp` |
| `soul-gen` | นายพลชาย | 4 | `img/souls-named/soul-gen-v2.webp` |
| `soul-nun` | อุบาสิกาผู้ใจบุญ | 4 | `img/souls-named/soul-nun-v2.webp` |
| `soul-recruit` | พลทหารเกณฑ์หนุ่ม | 4 | `img/Thai/spirit-recruit-th-v3.webp` |
| `soul-star` | ดาราหนุ่มสุดหล่อ | 4 | `img/souls-named/soul-star-v2.webp` |
| `soul-lord` | เจ้าที่ดินตระกูลเก่า | 4 | `img/souls-named/soul-lord-v2.webp` |
| `soul-girl` | เด็กนักเรียนหญิงชั้น ม.๕ | 4 | `img/Thai/spirit-girl-th-v2.webp` |
| `soul-boy` | เด็กนักเรียนชายชั้น ม.๓ | 4 | `img/Thai/spirit-boy-th-v2.webp` |
| `soul-nurse` | พยาบาลสาวห้องฉุกเฉิน | 4 | `img/soul-nurse-v2.webp` |
| `soul-monk` | เจ้าอาวาสดัง | 4 | `img/souls-named/soul-monk-v2.webp` |
| `soul-deva` | ขอทานในวัด | 4 | `img/soul-deva-v2.webp` |
| `soul-wanthong-th` | นางวันทอง | 4 | `img/z1-events/soul-wanthong-th.webp` |
| `soul-ape-elder-asia` | ลิงเฒ่าแห่งเขาฮวยก๊วย | 4 | `img/z2-events/soul-ape-elder-asia.webp` |
| `soul-orochi-man-asia` | ผู้เฝ้าท่าข้าม | 4 | `img/z2-events/soul-orochi-man-asia.webp` |
| `soul-guanyin-father-asia` | กษัตริย์ผู้เป็นพระบิดา | 4 | `img/z2-events/soul-guanyin-father-asia.webp` |
| `soul-satori-father-asia` | ขุนคลังเฒ่าแห่งราชสำนักบูรพา | 4 | `img/z2-events/soul-satori-father-asia.webp` |
| `soul-deserter-asia` | ทหารผู้หนีทัพ | 4 | `img/z2-events/soul-deserter-asia.webp` |
| `soul-commander-asia` | ผู้บังคับการด่านบูรพา | 4 | `img/z2-events/soul-commander-asia.webp` |
| `soul-cupdealer-asia` | พ่อค้าถ้วยโบราณ | 4 | `img/z2-events/soul-cupdealer-asia.webp` |
| `soul-granary-sister-asia` | เจ้าของยุ้งข้าวหมู่บ้าน | 4 | `img/z2-events/soul-granary-sister-asia.webp` |
| `soul-redhood-west` | หญิงชราผู้ถูกเรียกว่าหนูน้อยหมวกแดง | 4 | `img/z3-events/soul-redhood-west.webp` |
| `soul-loki-priest-west` | บาทหลวงผู้ใจบุญแห่งโรงทานท่าเรือ | 4 | `img/z3-events/soul-loki-priest-west.webp` |
| `soul-witch-bread-west` | หญิงชราผู้ถูกเรียกว่าแม่มดบ้านขนมปัง | 4 | `img/z3-events/soul-witch-bread-west.webp` |
| `soul-false-judge-west` | ผู้พิพากษาศาลท่าเรือ | 4 | `img/z3-events/soul-false-judge-west.webp` |
| `soul-younger-brother-west` | น้องชายผู้เดินตามพี่ | 4 | `img/z3-events/soul-younger-brother-west.webp` |
| `soul-prophecy-client-west` | หัวหน้าตระกูลพ่อค้าท่าเรือ | 4 | `img/z3-events/soul-prophecy-client-west.webp` |
| `soul-carer-daughter-west` | ลูกสาวผู้ไม่ได้มาเยี่ยม | 4 | `img/z3-events/soul-carer-daughter-west.webp` |
| `soul-gate-sentry-west` | ยามประตูเมืองที่ถูกสะกด | 4 | `img/z3-events/soul-gate-sentry-west.webp` |
| `soul-soup-cook-west` | แม่ครัวโรงทาน | 4 | `img/z3-events/soul-soup-cook-west.webp` |
| `soul-aiscam-cyber` | ครูเกษียณผู้ถูกเขียนบัญชีทับ | 4 | `img/z4-events/soul-aiscam-cyber.webp` |
| `soul-singer-cyber` | พี่สาวของไซเฟอร์ นักร้องเพลงกล่อมเด็ก | 4 | `img/z4-events/soul-singer-cyber.webp` |
| `soul-archivist-cyber` | ลุงของบัฟเฟอร์ ผู้ดูแลหอจดหมายเหตุ | 4 | `img/z4-events/soul-archivist-cyber.webp` |
| `soul-admin-cyber` | อดีตผู้ดูแลระบบผู้ลบบัญชีตามกฎ | 4 | `img/z4-events/soul-admin-cyber.webp` |
| `soul-sita-th` | นางสีดา | 4 | `img/z1-events/soul-sita-th.webp` |
| `soul-bandit-chief-asia` | หัวหน้าโจร A2 | 4 | `img/z2-events/soul-bandit-chief-asia.webp` |
