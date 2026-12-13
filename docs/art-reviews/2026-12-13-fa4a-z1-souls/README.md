# FA4a · วิญญาณขัดขืนโซน 1 ชุด A · 13 ธ.ค. 2569

[ภาพรวม 108 เฟรม](contact-sheet.jpg) วางภาพยืนในทิศสนามไว้หัวแถว ขีดใต้ตัวแสดงจุดฐาน [ร่างทะเบียน](records.json) มี 16 รายการตามแบบ `soul-pol` ใน FA1 ภาพเคลื่อนไหวด้านล่างใช้ขนาดเซลล์จริงและเวลาตามทะเบียน

| ภาพยืนใน `img/Thai/` | สูงเดิม → ในแผ่น (px) | พลิกภาพยืน | โจมตี | สะดุ้ง | ฟาดเฮือกสุดท้าย | เสียงอาฆาตก้องศาล | ยอมจำนน |
|---|---:|---|---|---|---|---|---|
| `spirit-worker-th-v3.webp` | 1218 → 392 | ใช่ | [เหวี่ยงหมัด](spirit-worker-th-attack.gif) | [hurt](spirit-worker-th-hurt.gif) | [heavy](spirit-worker-th-heavy.gif) | [group](spirit-worker-th-group.gif) | [ko](spirit-worker-th-ko.gif) |
| `spirit-executive-th-v2.webp` | 1244 → 392 | ไม่ | [ชี้นิ้ว](spirit-executive-th-attack.gif) | [hurt](spirit-executive-th-hurt.gif) | [heavy](spirit-executive-th-heavy.gif) | [group](spirit-executive-th-group.gif) | [ko](spirit-executive-th-ko.gif) |
| `spirit-officer-th-v3.webp` | 1228 → 392 | ใช่ | [ยื่นมือสั่ง](spirit-officer-th-attack.gif) | [hurt](spirit-officer-th-hurt.gif) | [heavy](spirit-officer-th-heavy.gif) | [group](spirit-officer-th-group.gif) | [ko](spirit-officer-th-ko.gif) |
| `spirit-woman-th-v2.webp` | 1212 → 392 | ใช่ | [ผลักฝ่ามือ](spirit-woman-th-attack.gif) | [hurt](spirit-woman-th-hurt.gif) | [heavy](spirit-woman-th-heavy.gif) | [group](spirit-woman-th-group.gif) | [ko](spirit-woman-th-ko.gif) |

## ภาพและจังหวะ

ใช้ ImageGen ในตัว แนบภาพยืนในทิศสนามทุกครั้ง กำหนดให้คงหน้า อายุ ทรงผม ชุด สี สัดส่วน และมือที่ถือของ คนทำงานคล้องเชือก ผู้บริหารถือไม้เท้าหัวทอง ข้าราชการกอดแฟ้มแดง หญิงทั่วไปถือสมุดสีเทาเข้ม คงลายพิกเซลของภาพ v2 ใช้ภาพยืนจริงในช่องเริ่มและคืนท่าของ attack กับ group และช่องคืนท่าของ heavy

- **attack** เตรียม ง้าง ยื่นแขนไปทางซ้าย และคืนท่า ใช้ช่อง 0–5 รวม 650 ms แผ่น 4×2 ใช้ช่อง 6–7 ร่วมกับ **hurt** สะดุ้งแล้วตั้งตัว 160 + 260 ms
- **heavy** กำมือแนบอก ง้างสูงข้างศีรษะ ฟาดลงตามแรงก้ม และคืนตัว 3×2 รวม 780 ms
- **group** สูดลมหายใจ เงยหน้า อ้าปากกางแขน ตะโกนเต็มแรงในช่อง 4–5 แล้วผ่อนกลับ 4×2 รวม 960 ms ไม่มีคลื่นเสียงในแผ่น
- **ko** สะดุ้ง มือตก ก้มตัว ลดหาง มือแนบอก แล้วก้มหน้ายอมจำนน ยังลืมตาและเห็นร่างครบ 5×1 ถึงช่อง 4 ที่ 300 ms ค้าง 1000 ms ใน GIF และไม่วนซ้ำ

## การวัดและส่งต่อ

ตรวจ `foeNeedsMirror()` จากชื่อภาพยืนพร้อมรุ่นใน `src/battle-facing.js` ตามตาราง ทุกโหมดในแผ่นใหม่วาดหันซ้ายอยู่แล้ว `foeAtlasFace()` ให้ 1 ใช้ `face: 1` ทุกแผ่น

วัดกรอบภาพยืนที่ alpha > 40 จากยอดถึงฐาน ย่อโดยรักษาสัดส่วนให้สูง 392 px และล็อก `bodyHeight` เท่ากันทุกโหมด ใช้ช่อง 512×512 และฐาน [256, 484] ใต้โค้งหางหลัก ท่าก้มช่วงฟาดและยอมจำนนลดความสูงตามท่า

ตรวจ WebP ที่บันทึกแล้วครบ 108 ช่อง ขอบโปร่งใสแคบสุด 26 px ไม่พบเศษแยกจากตัวที่ alpha > 8 หลังขยายกรอบทึบ 1 px ฐานหางอยู่ที่ Y 480–484 และขอบล่างเมื่อรวมไม้เท้าอยู่ที่ Y 484–486 ท่าไม่ก้ม 88 ช่องสูง 384–400 px ท่าก้ม 20 ช่องสูง 323–372 px ตรวจลำดับภาพและเวลาใน GIF ทั้ง 20 ไฟล์เทียบกับทะเบียนแล้ว

ยังไม่ได้ลงทะเบียนใน manifest หรือทดสอบในสนาม เมื่อเชื่อมเกมให้ใช้แผ่น attack สำหรับ hurt ด้วย
