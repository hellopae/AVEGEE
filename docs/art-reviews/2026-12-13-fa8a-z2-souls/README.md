# FA8a · วิญญาณขัดขืนโซน 2 บูรพา ชุด A · 13 ธ.ค. 2569

[ภาพรวม 135 เฟรม](contact-sheet.jpg) แสดงภาพยืนหัวแถวตามทิศที่เกมใช้ ขีดใต้ตัวแสดงแกนฐาน เครื่องหมาย + กำกับเฟรมกระทบใน [ร่างทะเบียน 20 แผ่น](records.json) เลือกลิงก์ในตารางเพื่อดู GIF ขนาดเซลล์จริง

| ภาพยืนใน `img/Asia/` | สูงเดิม (px) | `foeNeedsMirror()` | โจมตี | สะดุ้ง | ฟาดเฮือกสุดท้าย | เสียงอาฆาตก้องศาล | ยอมจำนน |
|---|---:|---|---|---|---|---|---|
| `spirit-worker-asia-v3.webp` | 1237 | true | [เหวี่ยงหมัด](spirit-worker-asia-attack.gif) | [hurt](spirit-worker-asia-hurt.gif) | [ง้างค้อนไม้](spirit-worker-asia-heavy.gif) | [group](spirit-worker-asia-group.gif) | [ko](spirit-worker-asia-ko.gif) |
| `spirit-executive-asia-v2.webp` | 1248 | false | [ชี้นิ้วสั่ง](spirit-executive-asia-attack.gif) | [hurt](spirit-executive-asia-hurt.gif) | [ฟาดฝ่ามือ](spirit-executive-asia-heavy.gif) | [group](spirit-executive-asia-group.gif) | [ko](spirit-executive-asia-ko.gif) |
| `spirit-officer-asia-v3.webp` | 1237 | true | [ยกมือสั่งหยุด](spirit-officer-asia-attack.gif) | [hurt](spirit-officer-asia-hurt.gif) | [กวาดป้ายหยก](spirit-officer-asia-heavy.gif) | [group](spirit-officer-asia-group.gif) | [ko](spirit-officer-asia-ko.gif) |
| `spirit-cleric-asia-v3.webp` | 1203 | true | [ผลักฝ่ามือ](spirit-cleric-asia-attack.gif) | [hurt](spirit-cleric-asia-hurt.gif) | [ยกลูกประคำแล้วกวาดลง](spirit-cleric-asia-heavy.gif) | [group](spirit-cleric-asia-group.gif) | [ko](spirit-cleric-asia-ko.gif) |
| `spirit-woman-asia-v2.webp` | 1247 | false | [ปัดมือ](spirit-woman-asia-attack.gif) | [hurt](spirit-woman-asia-hurt.gif) | [ตวัดพัดพับ](spirit-woman-asia-heavy.gif) | [group](spirit-woman-asia-group.gif) | [ko](spirit-woman-asia-ko.gif) |

## ทิศและภาพต้นแบบ

ตรวจด้วย `src/battle-facing.js` พร้อมชื่อรุ่นจริง ภาพยืน v3 ทั้งสามใช้ข้อยกเว้นที่เกมพลิกภาพ ส่วนแผ่นใหม่ทุกช่องหันซ้ายในไฟล์ `face=1` ตรงกับ `foeAtlasFace()` ทั้ง 25 ท่า

**จุดสังเกตของหญิง v2** ภาพยืนดิบหันหน้าไปขวาแม้ทะเบียนให้ false ดูภาพ RAW ที่หัวแถว จึงกลับภาพยืนรุ่นเดียวกันก่อนใช้เป็นต้นแบบของแผ่นหันซ้าย ตรวจรอยต่อจากภาพยืนเข้าแผ่นอีกครั้งเมื่อเชื่อมเกม ยังไม่ได้แก้ภาพยืน ทะเบียนทิศ หรือ manifest

## คำสั่งวาดโดยสรุป

ใช้ ImageGen ในตัว แนบภาพยืนในตารางทุกครั้ง คงอายุ ทรงผม ใบหน้า ชุด สี เครื่องประดับ ของในมือ และหางวิญญาณ รักษาลายพิกเซลของผู้บริหารและหญิงทั่วไป วาดท่าตามตารางแบบเต็มตัวบนพื้นโปร่งใส ผู้บริหารชี้ข้ามอกขณะอีกมือจับไม้เท้า นักบวชรวบลูกประคำด้วยสองมือก่อนกางแขนร้อง ใช้ภาพยืนหันซ้ายเป็นท่าเริ่มและคืนตัวของ attack, heavy, group

- **attack** ช่อง 0–5 รวม 650 ms กระทบช่อง 3 ใช้แผ่น 4×2 ร่วมกับ **hurt** ช่อง 6–7 สะดุ้งและตั้งตัว 160 + 260 ms
- **heavy** แผ่น 3×2 รวม 780 ms รวบแรง ง้างสูง ฟาดลงช่อง 3 แล้วคืนตัว
- **group** แผ่น 4×2 รวม 960 ms สูดลม เงยหน้า กางแขน อ้าปากเต็มแรงช่อง 4 ค้างช่อง 5 แล้วผ่อนกลับ เว้นคลื่นเสียงให้เกมวาด
- **ko** แผ่น 5×1 สะดุ้ง มือตก ก้มตัว ทรุดลงและรวบมือแนบอก ยอมจำนนโดยยังลืมตาและเห็นร่างครบ เวลา 70 + 70 + 80 + 80 ms ถึงช่อง 4 แล้วค้าง 1000 ms ใน GIF ไม่วนซ้ำ

## การวัด

วัดกรอบภาพยืนที่ alpha > 40 จากยอดถึงขอบล่าง ย่อตามสัดส่วนเป็น 392 px ล็อก `bodyHeight=392` ทุกโหมด จัดโค้งหลักของหางให้ตรงกลางช่อง 512×512 ที่ฐาน [256,484] ลดความสูงตามท่าก้มโดยไม่ขยายให้เต็มช่อง

วัด WebP ที่บันทึกแล้วครบ 135 ช่อง ฐานหางในช่วงกึ่งกลางช่องอยู่ที่ Y 480–484 ขอบล่างรวมปลายไม้เท้าอยู่ที่ Y 484–487 ขอบโปร่งใสแคบสุด 21 px ไม่พบเศษแยกจากตัวที่ alpha > 8 หลังขยายกรอบทึบ 1 px ท่าไม่ก้ม 115 ช่องสูง 383–399 px ส่วนจังหวะฟาดลงและก้มยอมจำนน 20 ช่องสูง 325–369 px

ตรวจลำดับภาพและเวลาของ GIF ทั้ง 25 ไฟล์เทียบกับ WebP และทะเบียนแล้ว `python3 scripts/add-foe-combat.py --check` อ่านได้ครบ 25 ท่าจาก 20 แผ่นของชุดนี้ ยังไม่ได้ทดสอบในสนาม
