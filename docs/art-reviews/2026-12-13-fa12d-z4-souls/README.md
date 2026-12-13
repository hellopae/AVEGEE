# FA12d · วิญญาณขัดขืนโซน 4 ไซเบอร์ ชุด B · 13 ธ.ค. 2569

[ภาพรวม 108 เฟรม](contact-sheet.jpg) มีภาพยืนในทิศที่เกมแสดงอยู่หัวแถว ขีดล่างบอกแกนฐาน แถบสีด้านบนบอกเฟรมกระทบ เปิด GIF ขนาดจริงได้จากตาราง

| ภาพยืนใน `img/CyberHell/` | สูงเดิม (px) | `foeNeedsMirror()` | พรีวิว |
|---|---:|---|---|
| `spirit-clerk-cyberhell-v3.webp` | 1233 | false | [attack](spirit-clerk-cyberhell-attack.gif) · [hurt](spirit-clerk-cyberhell-hurt.gif) · [heavy](spirit-clerk-cyberhell-heavy.gif) · [group](spirit-clerk-cyberhell-group.gif) · [ko](spirit-clerk-cyberhell-ko.gif) |
| `spirit-girl-cyberhell-v2.webp` | 1159 | true | [attack](spirit-girl-cyberhell-attack.gif) · [hurt](spirit-girl-cyberhell-hurt.gif) · [heavy](spirit-girl-cyberhell-heavy.gif) · [group](spirit-girl-cyberhell-group.gif) · [ko](spirit-girl-cyberhell-ko.gif) |
| `spirit-business-cyberhell-v2.webp` | 1259 | false | [attack](spirit-business-cyberhell-attack.gif) · [hurt](spirit-business-cyberhell-hurt.gif) · [heavy](spirit-business-cyberhell-heavy.gif) · [group](spirit-business-cyberhell-group.gif) · [ko](spirit-business-cyberhell-ko.gif) |
| `spirit-elder-woman-cyberhell-v2.webp` | 1280 | true | [attack](spirit-elder-woman-cyberhell-attack.gif) · [hurt](spirit-elder-woman-cyberhell-hurt.gif) · [heavy](spirit-elder-woman-cyberhell-heavy.gif) · [group](spirit-elder-woman-cyberhell-group.gif) · [ko](spirit-elder-woman-cyberhell-ko.gif) |

**ข้อสังเกตเรื่องทิศ** ภาพนักธุรกิจ v2 ดิบมองไปทางขวา แม้ `foeNeedsMirror()` คืนค่า false จึงกลับภาพรุ่นเดิมเป็นต้นแบบวาดให้หันซ้าย ส่วนหัวแถวคงทิศตามเกมไว้ให้เทียบ ภาพยืนเสมียน v3 ใช้ตามดิบ เด็กหญิงและหญิงสูงวัยกลับด้านตามเกม แผ่นใหม่ทั้ง 16 แผ่นหันซ้ายในไฟล์ ใช้ `face=1` ตรงกับ `foeAtlasFace()` ทุกท่า

## แนววาด

ใช้ ImageGen ในตัว แนบภาพยืนของตัวนั้นทุกครั้ง กำหนดให้คงใบหน้า อายุ สัดส่วน ทรงผม ชุด สี และของในมือ วาดเต็มตัวแยกเฟรมบนพื้นโปร่งใส ไม่มีข้อความ คลื่นเสียง หรือบาดแผล

- เสมียนผมม่วง แว่นเงิน สายคล้องสีฟ้า ตวัดปากกาไปด้านหน้า ท่าหนักยกปากกาและแท็บเล็ตแล้วกวาดลง
- เด็กหญิงผมหางม้าสีเงิน เสื้อคลุมขาว กอดแผ่นข้อมูลไว้ ผลักเบา ๆ ด้วยมือว่าง ท่าหนักเงื้อมือสูงแล้วปัดลง
- นักธุรกิจร่างใหญ่ สูทเข้ม เนกไทม่วง สร้อยและนาฬิกาทอง ชี้นิ้วออกคำสั่ง ท่าหนักชูสองกำปั้นแล้วโน้มตัวฟาดลง
- หญิงสูงวัยผมมวย เสื้อม่วงขอบฟ้า ปัดมือเบา ๆ ท่าหนักจับผ้าเช็ดหน้าสองมือแล้วยกขึ้นกวาดลง
- ท่ากลุ่มสูดลม เงยหน้า อ้าปากส่งเสียง กางแขนแล้วผ่อนกลับ ท่ายอมจำนนสะดุ้ง ปล่อยมือตก ก้มตัว หางลดต่ำ รวบมือแนบอก จบด้วยท่าก้มหน้ายังลืมตา ร่างคงอยู่

## ขนาดและจังหวะ

[ร่างทะเบียน](records.json) มี 16 รายการ หนึ่งรายการต่อไฟล์ใน `img/foe-combat-v1/<stem>/` วัดความสูงจากกรอบตัวหลักที่ alpha > 40 ปรับสัดส่วนภาพยืนให้สูง 392 px และล็อก `bodyHeight=392` ทุกโหมดตาม FA1 ช่อง 512×512 ฐาน [256,484] ย่อทั้งสองแกนในอัตราเท่ากัน รักษาระดับตัวที่ลดลงเมื่อก้ม

| โหมด | กริด | เฟรมเริ่มจาก 0 | จังหวะตาม soul-pol |
|---|---|---|---|
| attack | 4×2 | 0–5 | 650 ms · contact 3 ที่ 290 ms |
| hurt | ใช้แผ่น attack | 6–7 | 160 + 260 ms |
| heavy · ฟาดเฮือกสุดท้าย | 3×2 | 0–5 | 780 ms · contact 3 ที่ 390 ms |
| group · เสียงอาฆาตก้องศาล | 4×2 | 0–7 | 960 ms · contact 4 ที่ 470 ms |
| ko · ยอมจำนน | 5×1 | 0–4 | เข้าเฟรม 4 ที่ 300 ms ค้าง 1,000 ms ไม่วน |

## ผลตรวจไฟล์

เปิด WebP RGBA แบบ lossless กลับมาวัดทั้ง 108 ช่อง ขอบโปร่งใสน้อยสุด 19 px ช่วงตั้งตัวสูง 381–400 px ยกเว้นช่วงก้มฟาด heavy 3–4 และก้มยอมจำนน ko 2–4 ฐานหางอยู่ที่ Y=481–484 ใน heavy ของเสมียนและหญิงสูงวัยมีแท็บเล็ตหรือผ้าต่ำกว่าหางเล็กน้อย ขอบล่างสุดของภาพจึงอยู่ที่ Y=488 ในสามช่อง

ตรวจ GIF ทั้ง 20 ไฟล์เทียบลำดับภาพ เวลา และการวนกับ WebP และทะเบียน ตรวจด้วย `python3 scripts/add-foe-combat.py --check` แล้วพบครบ 20 คีย์เมื่อแยก hurt ยังไม่ได้แก้ manifest หรือทดลองเล่นในสนาม
