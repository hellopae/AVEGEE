# AN21 · วิญญาณชุด 5/6 · Idle

[ภาพเทียบทั้งหกตัว](contact-sheet.jpg) · [ข้อมูลชีตสำหรับใบ W](records.json)

เรียงตามรายงาน Astra หัวข้อ 9 ภายในแต่ละบทบาทเรียงไทย → Asia → West → CyberHell ตัดคนงาน ผู้บริหาร ข้าราชการไทย และ `soul-pol`, `soul-gen`, `soul-lord` ของ AN05 ก่อนนับ ชุดนี้คือลำดับ 25–30 พบภาพยืนและ attack ครบ ไม่มีตัวที่มี idle อยู่แล้ว จึงไม่ข้ามตัวใดในชุดนี้

หัวข้อ 9 รวมได้ 41 ชุด หัก AN05 แล้วเหลือ 35 ชุด ส่วนแผนหัวข้อ 11 แจกไว้ 34 ชุด ผลต่างอยู่หลังลำดับ 30 จึงไม่กระทบรายชื่อ AN21

## ภาพและผลวัด

ภาพเทียบเรียงจากภาพยืนที่จัดให้หันซ้าย → attack เฟรม 0 → idle เฟรม 0–3 ขีดสั้นใต้ภาพคือกึ่งกลางฐาน ชื่อในตารางลิงก์ไปยัง WebP ส่วน GIF แสดงขนาดเซลล์จริงบนพื้นเข้ม

| ลำดับ | ชีต | รายละเอียดที่ขยับ | สูงเฟรม 0–3 (px) | ขอบแคบสุด (px) | วนหนึ่งรอบ |
|---|---|---|---|---:|---|
| 25 | [`spirit-elder-woman-cyberhell`](../../../img/foe-combat-v1/spirit-elder-woman-cyberhell/idle.webp) | ผ้าเช็ดหน้าและแขนเสื้อ | 392 / 393 / 394 / 391 | 25 | [1590 ms](spirit-elder-woman-cyberhell-idle.gif) |
| 26 | [`spirit-girl-th`](../../../img/foe-combat-v1/spirit-girl-th/idle.webp) | โบผมและสายกระเป๋า | 392 / 393 / 391 / 391 | 26 | [1410 ms](spirit-girl-th-idle.gif) |
| 27 | [`spirit-girl-asia`](../../../img/foe-combat-v1/spirit-girl-asia/idle.webp) | พู่ผมและแขนชุดลายดอก | 392 / 395 / 395 / 392 | 24 | [1540 ms](spirit-girl-asia-idle.gif) |
| 28 | [`spirit-girl-west`](../../../img/foe-combat-v1/spirit-girl-west/idle.webp) | เปียคู่และหนังสือ | 392 / 400 / 403 / 395 | 22 | [1670 ms](spirit-girl-west-idle.gif) |
| 29 | [`spirit-girl-cyberhell`](../../../img/foe-combat-v1/spirit-girl-cyberhell/idle.webp) | หางม้าและแผ่นข้อมูล | 392 / 394 / 400 / 393 | 25 | [1360 ms](spirit-girl-cyberhell-idle.gif) |
| 30 | [`spirit-cleric-asia`](../../../img/foe-combat-v1/spirit-cleric-asia/idle.webp) | ลูกประคำและชายแขนจีวร | 392 / 398 / 399 / 394 | 23 | [1780 ms](spirit-cleric-asia-idle.gif) |

- WebP RGBA แบบ lossless ขนาด 2048×512 กริด 4×1 เซลล์ 512×512, `anchor=[256,484]`, `bodyHeight=392`, `face=1` หันซ้ายตาม attack ยืนพัก → สูดลม → กะพริบตา → ผ่อนกลับ วนซ้ำ ไม่มีจังหวะกระทบ กำหนดเวลาต่างกันเล็กน้อยเพื่อไม่ให้กะพริบพร้อมกัน
- วัดตัวหลักที่ alpha > 40 ตามชีตเดิม เฟรม 0 ทุกตัวสูง 392 px และฐานหางต่างจาก attack เฟรม 0 เท่ากับ 0 px ขอบล่างแบบไม่รวมพิกเซลสุดท้ายอยู่ที่ Y=484 ยกเว้น West ที่ Y=485 ทั้งสองชีต เมื่อวัดครบ 24 เฟรม ฐานต่างจาก attack ไม่เกิน 4 px วัดขอบโปร่งใสโดยนับทุกพิกเซลที่ alpha > 0
- เด็กหญิงไทยใช้ attack เซลล์ 576×512 ฐาน [288,484] จึงเทียบจากกึ่งกลางโดยหัก 32 px ต่อด้านสำหรับ idle เซลล์ 512×512 ตำแหน่งเทียบแกนเดิมคงเดิม
- **จุดตรวจตอนเชื่อมเกม** ภาพยืนดิบ `img/West/spirit-girl-west-v2.webp` หันขวา แต่ `foeNeedsMirror()` คืน false จึงอาจเห็นการกลับทิศหากสลับจากภาพยืนดิบไปชีต ภาพเทียบกลับภาพยืนให้หันซ้ายตาม attack และ idle แล้ว
- เปิด WebP และ GIF กลับมาตรวจขนาด ลำดับภาพ เวลา และการวน เทียบปลายรอบกับเฟรม 0 ตรวจด้วย `python3 -B scripts/add-foe-combat.py --check` และลอง `resolveFoePose`, `foePoseFace`, `poseFrame` กับข้อมูลร่างในหน่วยความจำสองรอบ ยังไม่ลงทะเบียนหรือทดสอบในสนาม

## ภาพอ้างอิงและคำสั่งวาด

ใช้ ImageGen ในตัว วาดแยกตัวละหนึ่งชีต แนบ attack เฟรม 0 ภาพยืนของตัวนั้น และภาพรวมต้นแบบหัวข้อ 12 ทั้งห้าชีตทุกครั้ง จากนั้นแยกเซลล์ ย่อโดยรักษาสัดส่วน จัดฐาน และบรรจุแถวเดียว

ภาพยืนตามลำดับในตาราง อยู่ใน `img/` ตาม `src/regional-spirits.js`

25. `CyberHell/spirit-elder-woman-cyberhell-v2.webp`
26. `Thai/spirit-girl-th-v2.webp`
27. `Asia/spirit-girl-asia-v2.webp`
28. `West/spirit-girl-west-v2.webp`
29. `CyberHell/spirit-girl-cyberhell-v2.webp`
30. `Asia/spirit-cleric-asia-v3.webp`

ต้นแบบ idle ใน `img/` ใช้ `foe-combat-v1/mob-pret/idle.webp`, `foe-combat-v1/mob-pret2/idle.webp`, `crew-combat-v1/th/boon-idle.webp`, `crew-combat-v1/th/taan-idle.webp` และ `boss-combat-v1/th/zone-boss-v2.webp`

<details>
<summary>พรอมป์ร่วมและข้อความแทน SUBJECT ตามลำดับ</summary>

Identity-preserve sprite edit for a 2D game. Image 1 is the exact master sprite to animate. Image 2 is the same character's standing design (may be mirrored). Image 3 contains five sheets that are ONLY style and idle rhythm references, never draw those characters. Output a square transparent 2x2 sprite sheet of exactly FOUR full-body copies of image 1, ALL facing screen LEFT as in image 1. SUBJECT
Keep exactly image 1's scale, anatomy, face, expression, colors, lighting, detailed dark contours, painterly SD game sprite shading and pose. Soft quiet breathing loop, same ghost in each quadrant. Top left: identical to image 1, eyes open. Top right: shoulders and hands rise a little, eyes open. Bottom left: peak inhale, gentle blink with BOTH eyes fully closed, natural fine curved eyelid lines. Bottom right: relax, both eyes open again, trailing fabric settles. Small motion only. No legs or feet; preserve the curled ghost tail in every frame. Four identical-size invisible square cells, centered at 25% and 75% in x and y, each whole sprite 80% of cell height, clear transparent gutters and margins. True alpha, no floor, no shadows, no lines between frames, no text, no effects, no other objects.

25. Elderly ghost woman with silver bun, worried blue eyes, purple jacket with cyan trim, holding a small white handkerchief in both hands. Cloth lifts a little then settles. Tail curls to screen right.
26. Thai schoolgirl ghost with navy hair, cream ribbon, white blouse, navy skirt, one hand on her backpack strap. Ribbon flutters a little. Tail curls to screen right.
27. Little ghost with twin hair buns, red tassels, cream red and jade floral hanfu, hands together. Preserve glowing white pupil-less eyes when open. Tassels sway a little. Tail curls to screen right.
28. Little ghost with two white braids, fur trimmed blue coat, blue ribbon, holding a book on screen right. Preserve glowing white pupil-less eyes when open. Braids sway a little. Tail curls to screen LEFT.
29. Silver ponytail ghost girl in a white cyber school jacket with purple and turquoise details holding cyan tablet on screen right. Ponytail sways a little. Tail curls to screen LEFT.
30. Elderly bald ghost monk, white brows and goatee, upturned gaze, red robe with gold embroidery, wooden prayer beads and red tassels held with both hands. Beads lift a little. Tail curls to screen LEFT.

</details>
