# AN04 · โคลอสเซียม · ท่ายืนรอ

[ภาพยืนเทียบเฟรม 0–3](contact-sheet.jpg) · [ข้อมูลชีตสำหรับใบ W](records.json)

ทำครบ 6 ด่าน รวม 24 เฟรม ไม่มีตัวที่ข้าม พบภาพยืนและชีต attack ครบทุกตัว และยังไม่มี idle ของทั้งหกตัวในไฟล์เกมหรือทะเบียนเดิม

| ด่านและ GIF | ชีตในเกม | การเคลื่อนไหว | ความสูงเฟรม 0 → 1 → 2 → 3 (px) |
|---|---|---|---|
| [4 มิโนทอร์](col-s4-idle.gif) | [col-s4](../../../img/foe-combat-v1/col-s4/idle.webp) | ยกไหล่และกำปั้นเบา ๆ ชายผ้าคลุมขยับตาม | 396 → 398 → 400 → 398 |
| [5 เมดูซา](col-s5-idle.gif) | [col-s5](../../../img/foe-combat-v1/col-s5/idle.webp) | ขยับฝ่ามือและกลุ่มงูบนศีรษะ ประคองไม้เท้า | 408 → 410 → 412 → 409 |
| [7 ผู้มาเยือนจากดาวเก่า](col-s7-idle.gif) | [col-s7](../../../img/foe-combat-v1/col-s7/idle.webp) | กางแขนเล็กน้อย แสงในตัวเปลี่ยนตามลมหายใจ | 430 → 433 → 435 → 432 |
| [8 ยักษ์เหล็กซี-8](col-s8-idle.gif) | [col-s8](../../../img/foe-combat-v1/col-s8/idle.webp) | ขยับแผงอก หัวไหล่ และหมัดตามจังหวะกลไก | 400 → 401 → 403 → 401 |
| [9 ธอร์](col-s9-idle.gif) | [col-s9](../../../img/foe-combat-v1/col-s9/idle.webp) | ผมและผ้าคลุมไหวเบา ๆ ถือค้อนอยู่ระดับเดิม | 402 → 405 → 407 → 403 |
| [10 ลูซิเฟอร์](col-s10-idle.gif) | [col-s10](../../../img/foe-combat-v1/col-s10/idle.webp) | กางปลายปีกแล้วหุบกลับ ผมไหวตาม | 368 → 369 → 370 → 369 |

## การจัดชีต

- ใช้ stem จาก [COL.sprite](../../../src/z4b-colosseum.js) และคีย์ `foe:<stem>:idle` ตาม [foe-combat.js](../../../src/foe-combat.js) ภาพยืนในคอลัมน์แรกมาจาก `img/z4-events/<stem>.webp` กลับซ้ายตาม [battle-facing.js](../../../src/battle-facing.js) วัดกรอบที่ alpha > 40 แล้วปรับสูงเท่า `bodyHeight` และจัดกึ่งกลางบนเส้นฐาน ชีต idle วาดหันซ้ายอยู่แล้ว ใช้ `face: 1`
- ไฟล์ `img/foe-combat-v1/<stem>/idle.webp` เป็น WebP RGBA แบบไม่สูญเสียข้อมูล 2048×512 กริด 4×1 ช่องละ 512×512 ใช้จุดยึด [256, 484] และ `bodyHeight` เดียวกับ attack ของแต่ละตัว เฟรม 0 ใช้ช่องแรกของ attack โดยตัดพื้นที่โปร่งใสออกด้านละ 32 px สำหรับด่าน 4 และ 64 px สำหรับด่าน 5, 7, 8, 9 ด่าน 10 กว้าง 512 อยู่แล้ว
- เฟรม 1–3 มาจาก ImageGen ในตัว จัดขนาดและตำแหน่งตามเท้าของเฟรม 0 ใช้เวลา 350 / 260 / 340 / 280 ms ตาม `mob-pret/idle.webp` วนทุก 1,230 ms ไม่มีจังหวะกระทบ GIF ใช้พื้นสีเข้มสำหรับดูขอบภาพ

## ผลตรวจไฟล์และจุดที่ต้องดูในเกม

- ถอดรหัส WebP แล้วเทียบสีและ alpha เฉพาะพิกเซลที่มองเห็นของเฟรม 0 กับ attack ที่จุดยึดเดียวกัน ไม่พบพิกเซลต่างทั้งหกคู่ ความสูงในตารางวัดที่ alpha > 0 ทุกเฟรมมีฐาน y=484 และขอบโปร่งใสอย่างน้อย 28 px เมื่อใช้ alpha > 40 ตามเกม ฐานเฟรม 0 ของด่าน 4 และ 5 อยู่ที่ 483 ตรงกับ attack ส่วนด่านอื่นอยู่ที่ 484
- ตรวจว่าแต่ละชีตมี 4 เฟรมต่างกัน เทียบ GIF ที่ถอดรหัสแล้วกับ WebP ทั้ง 24 ช่อง ตรวจลำดับ เวลา และการวน GIF ทดสอบโหลด records ร่วมกับทะเบียนในหน่วยความจำผ่าน `resolveFoePose` และ `poseFrame` เลือก idle เมื่อรอ เลือก attack เมื่อโจมตี และกลับจากเฟรม 3 ไป 0 ที่ 1,230 ms
- จุดตรวจหลังเชื่อมเกมคือรอยต่อจากภาพยืนดิบ โดยเฉพาะด่าน 7 และ 9 เมื่อจัดกึ่งกลางตามกรอบภาพยืน ตำแหน่งเท้าใน attack และ idle อยู่ทางขวาประมาณ 14 px สำหรับด่าน 7 และทางซ้ายประมาณ 18 px สำหรับด่าน 9 ที่ขนาดชีตนี้ คงตำแหน่งตาม attack เพื่อให้สลับท่าได้ตรงกัน ธอร์ไม่มีประกายไฟบนค้อนตาม attack เดิม ควรดูจังหวะขยับปีกด่าน 10 ที่ขนาดแสดงจริงด้วย ยังไม่ได้แก้ทะเบียนหรือทดสอบในฉากเกม

<details>
<summary>ภาพอ้างอิงและคำสั่ง ImageGen ที่ใช้กับชุดที่เลือก</summary>

แนบภาพแรกเป็น attack เฟรม 0 ภาพที่สองเป็นภาพยืนดิบของด่านนั้น ภาพที่สามเป็นแผ่นรวมต้นแบบจากหัวข้อ 12 ของรายงาน Astra ได้แก่ ภาพ SD ของ Liangang, Eirlin, Lupin และกุมารทอง ชีต idle ของ mob-pret, mob-pret2, boon และ taan ชีต zone-boss-v2 ของไทย และท่าพิเศษ col-s9/group กับ col-s10/heavy

Use case: identity-preserve. Draw a production SD game idle animation sheet on actual transparent alpha, square canvas, exactly 2 columns x 2 rows of equal square cells, 4 complete figures of ONE character. Image 1 is the exact master attack-ready pose to animate: trace it faithfully, same LEFT facing three-quarter angle, proportions, precise silhouette, palette, outlines and cel shading. Image 2 is the character standing reference for identity only, opposite direction. Image 3 is a style and idle reference board only; do not draw those characters. {motion} Read row-major: top left exact image 1 at rest, top right halfway inhaled, bottom left fullest inhalation with shoulders up about 2% of height, bottom right halfway exhaled with slight follow-through into first. Subtle visibly distinct hand drawn frames, no change of stance, no walking or attack. Keep scale and position consistent, centered in each quadrant with 10% transparent margins, ample gutters. Never crop, no cast shadows, no background, no grid lines, no type, numbers, blood, wounds or FX.

แทน `{motion}` ตามด่าน

- `col-s4` — Brown minotaur, two ivory horns, gold nose ring and labyrinth armor. His broad chest and fists rise gently with a breath, the outer red cape hem flares very slightly out to the right then settles. Keep stern eyes, closed mouth, both hooves fixed.
- `col-s5` — Green-robed Medusa with lavender curls, green snakes, mournful expression. Keep her golden staff and sandals fixed. Free palm rises very gently as she inhales, the outer snakes sway just a little and settle.
- `col-s7` — Crystal turquoise alien with white luminous eyes, swept-back head, teal rim, tiny pinprick blue stars in the body. Maintain the identical large head shape, exact gaze and angle, same neck length and slim body. The shoulders breathe gently, with only the forearms swaying out by a tiny amount (a quarter hand width) in the middle of the cycle and the existing tiny stars softly twinkling. Eyes stay open. Do not raise chin or look up. Arms hang down close to the hips in all panels. Both feet fixed.
- `col-s8` — Bulky industrial yellow and gunmetal robot with cyan visor, two striped vertical exhausts. Small pneumatic idle cycle, shoulders and fists lift slightly then ease down, visor shines a little brighter in the middle. No smoke. Keep both boots planted.
- `col-s9` — Auburn-bearded thunder warrior. Exact same open mouth, eyebrows and gaze throughout. Keep hammer upright and very still, gold lightning inlay, no effects. Tiny breath, the gray cloak lifts slightly and loose ponytail ends flutter to the right behind his head and settle, free fist rises just a few pixels on the inhale. Both boots planted, belt stays fixed. No lightning effects, NO raising the hammer.
- `col-s10` — Noble horned white-haired angel with black gold armor and red lining. Dark wing on image LEFT behind fixed crystal staff, ivory wing on RIGHT. Very subtle breath gently lifts shoulders, both wing tips open slightly outwards then settle, loose white hair moves slightly. Staff butt and both feet stay fixed.

</details>
