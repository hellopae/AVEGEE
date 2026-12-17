# AN19 · วิญญาณยืนรอ ชุด 3/6 · 17 ธ.ค. 2569

[ภาพเทียบทุกเฟรม](contact-sheet.jpg) · [ร่างทะเบียนสำหรับใบ W](records.json)

เรียงตามบทบาทในตาราง Astra หัวข้อ 9 และเรียงโซนไทย → บูรพา → ปัจฉิม → CyberHell ภายในแต่ละบทบาท ตัดหกตัวของ AN05 ออกก่อนนับ ได้แก่ `soul-pol`, `soul-gen`, `soul-lord` และ `worker`, `executive`, `officer` ของไทย จึงได้ลำดับ 13–18 ด้านล่าง พบภาพยืนและชีต attack ครบทั้งหก ยังไม่มี idle เดิม **ไม่มีตัวที่ข้ามในชุดนี้**

| ลำดับ | ภาพยืนใต้ `img/` | ชีต 4 เฟรม | ดูลูป | ฐาน idle 0 เทียบ attack 0 | พื้นที่ซ้อนกัน 3 → 0 |
|---|---|---|---|---:|---:|
| 13 | `CyberHell/spirit-business-cyberhell-v2.webp` | [นักธุรกิจ](../../../img/foe-combat-v1/spirit-business-cyberhell/idle.webp) | [GIF](spirit-business-cyberhell-idle.gif) | 0 px | 94.3% |
| 14 | `Thai/spirit-clerk-th-v3.webp` | [พนักงานไทย](../../../img/foe-combat-v1/spirit-clerk-th/idle.webp) | [GIF](spirit-clerk-th-idle.gif) | 0 px | 95.3% |
| 15 | `Asia/spirit-clerk-asia-v3.webp` | [พนักงานบูรพา](../../../img/foe-combat-v1/spirit-clerk-asia/idle.webp) | [GIF](spirit-clerk-asia-idle.gif) | 0 px | 90.7% |
| 16 | `West/spirit-clerk-west-v3.webp` | [พนักงานปัจฉิม](../../../img/foe-combat-v1/spirit-clerk-west/idle.webp) | [GIF](spirit-clerk-west-idle.gif) | −1 px | 93.5% |
| 17 | `CyberHell/spirit-clerk-cyberhell-v3.webp` | [พนักงาน CyberHell](../../../img/foe-combat-v1/spirit-clerk-cyberhell/idle.webp) | [GIF](spirit-clerk-cyberhell-idle.gif) | 0 px | 92.5% |
| 18 | `Thai/spirit-woman-th-v2.webp` | [ผู้หญิงไทย](../../../img/foe-combat-v1/spirit-woman-th/idle.webp) | [GIF](spirit-woman-th-idle.gif) | 0 px | 93.3% |

## ภาพและจังหวะ

ใช้ ImageGen ในตัว อ้างอิงภาพยืนและเฟรม 0 ของ attack รายตัว พร้อมภาพรวมตัวอย่าง idle หัวข้อ 12 ได้แก่ mob-pret, mob-pret2, boon, taan และ zone-boss-v2 ไทย จัดขอบโปร่งใสและวางเฟรมบนฐานเดียวกัน ภาพเทียบเรียงจากภาพยืนที่จัดให้หันซ้าย ตามด้วย attack 0 และ idle 0–3 เส้นล่างอยู่ที่ฐาน ขีดสีทองคือแกน x ของ anchor

- ทุกชีตเป็น WebP RGBA แบบ lossless ขนาด 2048×512 กริด 4×1 เซลล์ 512×512 ใช้ `anchor=[256,484]`, `bodyHeight=392`, `face=1` หันซ้ายตาม attack ไม่มีจังหวะโจมตี
- เฟรม 0 พัก → 1 หายใจเข้า → 2 ลอยสูงสุด → 3 ผ่อนกลับ ลำดับ 13–15 และ 18 กะพริบตาที่เฟรม 2 ใช้ 640 / 270 / 140 / 270 ms ส่วน 16–17 ลืมตาตลอด ขยับปากกาขนนกหรือแท็บเล็ต ใช้ 390 / 290 / 330 / 290 ms เวลานี้เป็นค่าที่เสนอสำหรับใบ W และใช้ใน GIF
- พนักงานปัจฉิมมี attack กว้าง 576 px เพราะท่ายื่นสมุด เมื่อตัดพื้นที่ว่างซ้ายขวาข้างละ 32 px เพื่อเทียบกับ idle แกน x จะเปลี่ยนจาก 288 เป็น 256 โดยคงระยะของตัวละครจากแกนเดิม

## ผลตรวจไฟล์และจุดที่ต้องดูในเกม

เปิด WebP กลับมาวัดครบ 24 เซลล์ ขอบโปร่งใสอย่างน้อย 28 px เมื่อรวมทุกพิกเซลที่ alpha มากกว่า 0 วัดตัวหลักที่ alpha มากกว่า 40 ได้ความสูง 392 / 396 / 400 / 396 px ตามลำดับ ฐาน y=484 ทุกเฟรม ความสูงเฟรม 0 ต่างจาก attack 0 เท่ากับ 0 px ทุกตัว พื้นที่ซ้อนกันในตารางคือพื้นที่เงาร่างที่ทับกันหารด้วยพื้นที่รวม (IoU) ระหว่างเฟรมสุดท้ายกับเฟรมแรก ตรวจ GIF ครบหกไฟล์ว่ามีสี่เฟรม วนซ้ำ และเวลาตรงกับร่างทะเบียน

**นักธุรกิจ CyberHell** ภาพยืน v2 ดิบหันขวา แต่ `foeNeedsMirror()` ใน `src/battle-facing.js` คืน false ส่วน attack และ idle หันซ้าย จึงกลับภาพยืนเฉพาะในภาพเทียบ ควรดูทิศตอนสลับภาพยืนกับชีตในเกมเมื่อทำใบ W ยังไม่ได้ลงทะเบียนหรือทดลองเล่นในเกม
