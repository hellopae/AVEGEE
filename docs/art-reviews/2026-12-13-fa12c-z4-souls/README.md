# FA12c · วิญญาณขัดขืนโซน 4 ไซเบอร์ ชุด A · 13 ธ.ค. 2569

[เทียบภาพยืนกับ 108 เฟรม](contact-sheet.jpg) · [ทะเบียน 16 แผ่น](records.json)

หัวแถวแสดงภาพยืนในทิศที่เห็นในสนาม ขีดใต้ตัวแสดงแกนฐาน เครื่องหมาย + ระบุเฟรมกระทบ เลือกชื่อท่าในตารางเพื่อเปิด GIF ขนาด 512×512

| ภาพยืนจาก `img/CyberHell/` | สูงเดิม (px) | `foeNeedsMirror()` | โจมตี | สะดุ้ง | ฟาดเฮือกสุดท้าย | เสียงอาฆาตก้องศาล | ยอมจำนน |
|---|---:|---|---|---|---|---|---|
| `spirit-worker-cyberhell-v3.webp` | 1243 | true | [เหวี่ยงหมัด](spirit-worker-cyberhell-attack.gif) | [hurt](spirit-worker-cyberhell-hurt.gif) | [ง้างประแจ](spirit-worker-cyberhell-heavy.gif) | [group](spirit-worker-cyberhell-group.gif) | [ko](spirit-worker-cyberhell-ko.gif) |
| `spirit-executive-cyberhell-v2.webp` | 1240 | false | [ชี้นิ้วสั่ง](spirit-executive-cyberhell-attack.gif) | [hurt](spirit-executive-cyberhell-hurt.gif) | [ฟาดฝ่ามือ](spirit-executive-cyberhell-heavy.gif) | [group](spirit-executive-cyberhell-group.gif) | [ko](spirit-executive-cyberhell-ko.gif) |
| `spirit-officer-cyberhell-v3.webp` | 1245 | true | [ดันจอคำสั่ง](spirit-officer-cyberhell-attack.gif) | [hurt](spirit-officer-cyberhell-hurt.gif) | [ง้างจอข้างไหล่แล้วกวาดลง](spirit-officer-cyberhell-heavy.gif) | [group](spirit-officer-cyberhell-group.gif) | [ko](spirit-officer-cyberhell-ko.gif) |
| `spirit-woman-cyberhell-v2.webp` | 1233 | false | [ผลักแท็บเล็ต](spirit-woman-cyberhell-attack.gif) | [hurt](spirit-woman-cyberhell-hurt.gif) | [ยกแท็บเล็ตแล้วปัดลง](spirit-woman-cyberhell-heavy.gif) | [group](spirit-woman-cyberhell-group.gif) | [ko](spirit-woman-cyberhell-ko.gif) |

## คำสั่งวาดโดยสรุป

ใช้ ImageGen ในตัว แนบภาพยืนรุ่นในตารางทุกครั้ง พลิกต้นแบบคนทำงานและข้าราชการตามข้อยกเว้น v3 ก่อนวาด ภาพใหม่หันซ้ายทุกช่อง กำหนด `face=1` ตรงกับ `foeAtlasFace()` ทั้ง 20 ท่า

วาดเต็มตัวบนพื้นโปร่งใส คงใบหน้า อายุ สัดส่วน สี เครื่องแต่งกาย ของในมือ และทิศม้วนหางตามภาพยืน รักษาเส้นแบบภาพวาดของสองตัว v3 และลายพิกเซลของสองตัว v2 คนทำงานสวมหมวกนิรภัยถือประแจ ผู้บริหารผมเงินพิงไม้เท้า ข้าราชการไว้หนวดสวมชุดขาวทองถือจอสีฟ้า หญิงเกล้าผมสวมแว่นและเสื้อกาวน์ถือแท็บเล็ตสีเข้ม ไม่มีข้อความ บาดแผล หรือคลื่นเสียง

## ลำดับภาพและจังหวะตาม soul-pol

ใช้ภาพยืนเป็นเฟรมแรกและเฟรมคืนท่าของ attack, heavy และ group นับเฟรมจาก 0 ตาม `modes` ในทะเบียน

- **attack** 4×2 ช่อง 0–5 ใช้ 650 ms ถึงเป้าช่อง 3 และ **hurt** ช่อง 6–7 ใช้ 160 + 260 ms
- **heavy** 3×2 ใช้ 780 ms รวบแรง ง้างสูง ฟาดลงช่อง 3 แล้วคืนตัว
- **group** 4×2 ใช้ 960 ms สูดลม เงยหน้า กางแขน อ้าปากเต็มแรงช่อง 4 ค้างช่อง 5 แล้วผ่อนกลับ
- **ko** 5×1 สะดุ้ง ลดมือ ก้มตัว ทรุดเก็บมือแนบอก ก้มหน้ายอมจำนน หางขดต่ำ ยังลืมตาและอยู่ครบทั้งร่าง ใช้ 70 + 70 + 80 + 80 ms ถึงช่อง 4 แล้วค้าง 1000 ms ใน GIF ไม่วนซ้ำ

## วิธีวัดและผลตรวจไฟล์

วัดกรอบตัวที่ alpha > 40 ย่อภาพยืนตามสัดส่วนให้สูง 392 px ล็อก `bodyHeight=392` และ `anchor=[256,484]` ทุกแผ่น จัดโค้งหางส่วนหลักให้อยู่กลางช่อง วัดฐานที่ปลายหาง กรณีผู้บริหารตรวจปลายไม้เท้าแยกด้วย

- วัด WebP ทั้ง 108 ช่อง ฐานหางอยู่ที่ Y 479–486 ขอบล่างรวมไม้เท้าอยู่ที่ Y 484–489 ท่ายอมจำนนของผู้บริหารเลื่อนลง 5 px เพื่อให้ทั้งไม้เท้าและหางอยู่ในระยะ ±6 px
- ท่าไม่ก้ม 88 ช่องสูง 383–401 px ท่ากวาดลงและก้มยอมจำนน 20 ช่องสูง 282–381 px ขอบโปร่งใสแคบสุด 23 px ตรวจที่ alpha > 8 และขยายขอบ 1 px ไม่พบเศษแยกจากตัว
- ตรวจลำดับภาพและระยะเวลา GIF ทั้ง 20 ไฟล์เทียบกับ WebP และทะเบียน ใช้ `python3 scripts/add-foe-combat.py --check` อ่านได้ครบ 20 ท่าจาก 16 แผ่นของชุดนี้ ยังไม่ได้ลงทะเบียนใน manifest หรือทดสอบในสนาม
