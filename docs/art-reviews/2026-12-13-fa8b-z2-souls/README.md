# FA8b · วิญญาณขัดขืนโซน 2 บูรพา ชุด B · 13 ธ.ค. 2569

[ภาพรวม 108 เฟรม](contact-sheet.jpg) วางภาพยืนในทิศที่เห็นในสนามไว้หัวแถว ขีดสั้นใต้ภาพบอกกึ่งกลางฐาน แถบสีเหนือช่องบอกจังหวะกระทบ เลขเฟรมเริ่มจาก 0 เปิด GIF ที่ขนาดเซลล์จริงได้จากตาราง

| ภาพยืนใน `img/Asia/` | ความสูงตัวหลักเดิม → ในแผ่น (px) | ทิศดิบ / `foeNeedsMirror()` | ตัวอย่าง |
|---|---|---|---|
| เสมียน · `spirit-clerk-asia-v3.webp` | 1223 → 392 | ขวา / true | [attack](spirit-clerk-asia-attack.gif) · [hurt](spirit-clerk-asia-hurt.gif) · [heavy](spirit-clerk-asia-heavy.gif) · [group](spirit-clerk-asia-group.gif) · [ko](spirit-clerk-asia-ko.gif) |
| เด็กหญิง · `spirit-girl-asia-v2.webp` | 1201 → 392 | ซ้าย / false | [attack](spirit-girl-asia-attack.gif) · [hurt](spirit-girl-asia-hurt.gif) · [heavy](spirit-girl-asia-heavy.gif) · [group](spirit-girl-asia-group.gif) · [ko](spirit-girl-asia-ko.gif) |
| นักธุรกิจ · `spirit-business-asia-v2.webp` | 1282 → 392 | ขวา / true | [attack](spirit-business-asia-attack.gif) · [hurt](spirit-business-asia-hurt.gif) · [heavy](spirit-business-asia-heavy.gif) · [group](spirit-business-asia-group.gif) · [ko](spirit-business-asia-ko.gif) |
| หญิงสูงวัย · `spirit-elder-woman-asia-v2.webp` | 1275 → 392 | ขวา / true | [attack](spirit-elder-woman-asia-attack.gif) · [hurt](spirit-elder-woman-asia-hurt.gif) · [heavy](spirit-elder-woman-asia-heavy.gif) · [group](spirit-elder-woman-asia-group.gif) · [ko](spirit-elder-woman-asia-ko.gif) |

## ขนาดและจังหวะ

[ร่างทะเบียน](records.json) มี 16 รายการตามไฟล์ใน `img/foe-combat-v1/<stem>/` ทุกแผ่นหันซ้ายในไฟล์ ใช้ `face=1` และ `bodyHeight=392` เหมือน `soul-pol` ใน FA1 ช่องขนาด 512×512 ฐาน [256,484] ยกเว้น `spirit-business-asia/heavy.webp` ใช้ 576×512 ฐาน [288,484] เพื่อเว้นที่ให้มือทั้งสองตอนฟาดลง

| ท่า | แผ่นและกริด | ช่อง | จังหวะ |
|---|---|---|---|
| โจมตี | attack · 4×2 | 0–5 | 650 ms · contact 3 ที่ 290 ms |
| โดนตี | ใช้แผ่น attack ร่วมกัน | 6–7 | 160 + 260 ms |
| ฟาดเฮือกสุดท้าย | heavy · 3×2 | 0–5 | 780 ms · contact 3 ที่ 390 ms |
| เสียงอาฆาตก้องศาล | group · 4×2 | 0–7 | 960 ms · contact 4 ที่ 470 ms |
| ยอมจำนน | ko · 5×1 | 0–4 | 70 + 70 + 80 + 80 ms เข้าเฟรมสุดท้ายที่ 300 ms ค้าง 1,000 ms และไม่วนซ้ำ |

## คำสั่งวาดโดยสรุป

ใช้ ImageGen ในตัว แนบภาพยืนรุ่นที่ระบุในทิศสนามทุกครั้ง รักษาหน้า อายุ ทรงผม ชุด สี รูปร่างและของติดตัว วาดตัวเต็มถึงปลายหางบนพื้นโปร่งใส แยกแต่ละท่าออกจากกัน งดข้อความ คลื่นเสียง เอฟเฟกต์ขนาดใหญ่ เลือดและบาดแผล

- เสมียนผมบ๊อบสวมแว่นกลม ดันม้วนไม้ไผ่ไปข้างหน้า ท่าหนักยกม้วนขึ้นแล้วก้มฟาดลง อีกมือถือพู่กัน
- เด็กหญิงผมสองมวย ชุดสีครีมขอบแดง คาดเอวเขียว ผลักเบา ๆ ด้วยฝ่ามือเดียว ท่าหนักยกสองมือแล้วกวาดลง
- นักธุรกิจเสื้อคลุมแดงลายเมฆทอง ชี้นิ้วที่สวมแหวนหยก ท่าหนักชูสองกำปั้นแล้วโน้มตัวลงพร้อมเหยียดสองมือ
- หญิงสูงวัยผมมวยสีเงิน เสื้อเขียวเข้มปักทอง ปัดมือข้างหนึ่ง ท่าหนักยกผ้าเช็ดหน้าขึ้นข้างศีรษะแล้วกวาดลง
- ท่ากลุ่มสูดลม เงยหน้า อ้าปากกางแขนส่งเสียงแล้วผ่อน ท่ายอมจำนนเริ่มจากสะดุ้ง มือตก ก้มตัว หางขดต่ำ รวบมือแนบอก ก้มหน้ายังลืมตา ร่างคงอยู่ครบ

## ตรวจไฟล์

เปิด WebP RGBA แบบ lossless กลับมาตรวจทั้ง 108 ช่อง วัดกรอบตัวที่ alpha > 40 พบตัวหลักชิ้นเดียวต่อช่อง ขอบล่าง Y=484 ทุกช่อง ระยะโปร่งใสน้อยสุด 19 px ท่าตั้งตัวสูง 381–401 px ยกเว้นช่วงก้มฟาด heavy 3–4 และก้มยอมจำนน ko 2–4 ตรวจลำดับภาพ เวลาและการวนของ GIF ทั้ง 20 ไฟล์เทียบกับแผ่นและร่างทะเบียน

ตรวจทิศด้วย `src/battle-facing.js` และตรวจทะเบียนด้วย `python3 scripts/add-foe-combat.py --check` ซึ่งแยก hurt จาก attack ได้ครบทั้งสี่ตัว ยังไม่ได้ลงทะเบียนใน manifest หรือทดสอบจังหวะร่วมกับกล้องและเอฟเฟกต์ในสนาม
