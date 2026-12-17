# AN17 · วิญญาณยืนรอ ชุด 1/6

[ภาพเทียบทั้ง 6 ตัว](contact-sheet.jpg) เรียงจากภาพยืนตามทิศในเกม ไปยัง attack เฟรม 0 และ idle เฟรม 0–3 เส้นใต้ภาพแสดงฐาน ขีดสีเขียวแสดงจุดยึดแนวนอน เวลาเหนือภาพเป็นมิลลิวินาที

นับตามตาราง Astra หัวข้อ 9 ทีละบทบาท แล้วเรียงโซน 1–4 ภายในบทบาท กันชุดไทยของ AN05 ออก ได้แก่ `spirit-worker-th`, `spirit-executive-th`, `spirit-officer-th`, `soul-pol`, `soul-gen` และ `soul-lord` จึงเริ่มที่คนงานโซน 2–4 ต่อด้วยผู้บริหารโซน 2–4 พบภาพยืนและ attack ครบทั้ง 6 ตัว ไม่มี idle เดิมและไม่มีตัวที่ต้องข้ามเพิ่ม

| ชีต WebP | ภาพยืน | ตัวอย่างวนลูป | กรอบเฟรม 0 (ซ้าย, บน, ขวา, ล่าง) |
|---|---|---|---|
| [spirit-worker-asia](../../../img/foe-combat-v1/spirit-worker-asia/idle.webp) | [Asia v3](../../../img/Asia/spirit-worker-asia-v3.webp) | [ค้อนไม้และผ้าคาดผม](spirit-worker-asia-idle.gif) | 159, 92, 377, 484 |
| [spirit-worker-west](../../../img/foe-combat-v1/spirit-worker-west/idle.webp) | [West v3](../../../img/West/spirit-worker-west-v3.webp) | [ประแจและผ้าพันคอ](spirit-worker-west-idle.gif) | 153, 92, 395, 484 |
| [spirit-worker-cyberhell](../../../img/foe-combat-v1/spirit-worker-cyberhell/idle.webp) | [CyberHell v3](../../../img/CyberHell/spirit-worker-cyberhell-v3.webp) | [ประแจเลื่อนและหมวกนิรภัย](spirit-worker-cyberhell-idle.gif) | 146, 92, 397, 484 |
| [spirit-executive-asia](../../../img/foe-combat-v1/spirit-executive-asia/idle.webp) | [Asia v2](../../../img/Asia/spirit-executive-asia-v2.webp) | [พู่หมวกและชายแขน](spirit-executive-asia-idle.gif) | 101, 92, 342, 484 |
| [spirit-executive-west](../../../img/foe-combat-v1/spirit-executive-west/idle.webp) | [West v2](../../../img/West/spirit-executive-west-v2.webp) | [เสื้อคลุมและไม้เท้า](spirit-executive-west-idle.gif) | 94, 92, 331, 484 |
| [spirit-executive-cyberhell](../../../img/foe-combat-v1/spirit-executive-cyberhell/idle.webp) | [CyberHell v2](../../../img/CyberHell/spirit-executive-cyberhell-v2.webp) | [สูทและไม้เท้าไฟสีฟ้า](spirit-executive-cyberhell-idle.gif) | 96, 92, 341, 484 |

## การจัดเฟรมและผลตรวจ

- [records.json](records.json) เก็บคีย์ `foe:<stem>:idle` และพาธต้นฉบับแยกต่อชีต WebP RGBA แบบ lossless ขนาด 2048×512 พิกเซล 4 ช่องแถวเดียว ช่องละ 512×512 ใช้ `anchor=[256,484]` และ `bodyHeight=392` ตาม attack เดิม ไม่มีเฟรมกระทบ
- ตรวจ `foeNeedsMirror()` ใน `src/battle-facing.js` แล้วพลิกเฉพาะภาพยืนคนงาน v3 ในภาพเทียบ ทุกชีต idle วาดหันซ้ายเหมือน attack ใช้ `face=1` ตาม `foeAtlasFace()`
- วัดขอบขวาและล่างแบบไม่รวมพิกเซลปลาย ที่ alpha > 40 กรอบเฟรม 0 ในตารางตรงกับ attack เฟรม 0 ทั้ง 6 ตัว ฐานต่าง 0 พิกเซล ความสูงต่าง 0% หากนับทุกพิกเซลที่ alpha > 0 ชีต attack เดิมของผู้บริหาร Asia มีขอบจางลงถึง y=485 ต่างจากฐานที่กำหนด 1 พิกเซล
- ตรวจ WebP ที่ถอดรหัสแล้วทั้ง 24 เฟรม แต่ละชีตมี 4 ภาพต่างกัน สูง 392, 396, 400, 395 พิกเซลตามลำดับ ทุกเฟรมจบที่ y=484 ขอบโปร่งใสแคบสุด 28 พิกเซล ภาพเงาเฟรม 3 กับ 0 ซ้อนกันได้ 95–98% เมื่อวัดพื้นที่ทับซ้อนหารด้วยพื้นที่รวมที่ alpha > 40
- กำหนดจังหวะสำหรับดูตัวอย่างและเสนอไว้ใน records คนงานใช้ 580 / 240 / 140 / 260 ms เพื่อกะพริบตาสั้นในเฟรม 2 ผู้บริหารใช้ 390 / 310 / 320 / 300 ms เพื่อให้เห็นหางลอยขึ้นและคืนท่า ตรวจลำดับภาพ เวลาทั้ง 4 เฟรม และการวนซ้ำของ GIF เทียบกับข้อมูลแล้ว

## จุดที่ควรดูตอนเชื่อมเกม

ผู้บริหาร Asia ยกปลายหางมากที่สุดในเฟรม 2 โดยปลายไม้เท้ายังอยู่ที่ฐาน ผู้บริหาร West มีปลายไม้เท้าสูงกว่าฐาน 1 พิกเซลในเฟรม 0 เช่นเดียวกับ attack เดิม ควรดูจังหวะคืนท่าที่ขนาดแสดงผลจริงอีกครั้งเมื่อเชื่อมงาน W ใบนี้ไม่ได้ลงทะเบียนใน manifest หรือทดสอบในเกม

## วิธีสร้างภาพ

ใช้ ImageGen ในตัว 6 ครั้ง แนบ attack เฟรม 0 และภาพยืนประจำตัวทุกครั้ง ภาพอ้างอิงสไตล์จาก Astra หัวข้อ 12 ประกอบด้วยภาพรวม idle ของ mob-pret, mob-pret2, boon, taan และชีต zone-boss-v2 ของไทย หลังสร้างภาพ แยกเซลล์ ตัดพิกเซลจางนอกตัว ปรับขนาดและจัดฐานก่อนเข้ารหัส WebP

<details>
<summary>ชุดคำสั่ง ImageGen</summary>

### คนงาน

Identity-preserve. Create a production 2D game idle animation sheet for ONE ghost as FOUR full-body sprites, one horizontal row of 4 evenly spaced identical-size cells, wide 3:1 canvas. Real transparent alpha throughout. Image 1 is the exact master combat sprite: copy its pose, scale ratios, screen LEFT gaze and orientation, colors, outlines, shadow, details exactly. Image 2 is the standing portrait for costume and face only (mirrored relative to desired combat pose). Images 3 and 4 are AVEGEE SD style and idle rhythm examples ONLY, do not draw their characters. **[character]** Match the detailed inked painterly SD shading of image 1. All four face LEFT in 3/4 view. One tapering pale blue curled ghost tail instead of legs, tip curls to screen LEFT. Each frame must be a close copy of the first, same features, costume, head size, expression and silhouette. Loop gentle breathing: 1 exact rest as image 1, 2 shoulders lift a little, 3 breath peak with slightly higher head and eyes closed in a natural blink, 4 settling. Tail tip softly undulates by a few pixels. Center each figure in its own quarter. Leave clear gaps and generous transparent margin, absolutely no crops. No attack, steps, extra objects, text, numbers, grid, background, floor shadow, glow or effects.

- `spirit-worker-asia` Cheerful young ghost carpenter, red and gold embroidered tunic, headband tails on screen RIGHT, clenched fist at left, wooden mallet held on screen RIGHT. Keep open smile. Tiny headband sway.
- `spirit-worker-west` Stubbled smiling mechanic, patched navy flat cap, cream sweater, blue scarf, shearling-lined jacket, left pocket hand, steel spanner with wooden handle on screen RIGHT. Slight scarf sway.
- `spirit-worker-cyberhell` Hardhat technician ghost, short stubble, black and purple workwear with cyan trim and ID badge, gloved fist at left, adjustable wrench with turquoise handle on screen RIGHT. Subtle wrist movement.

### ผู้บริหาร

Identity-preserve. Create a production 2D game idle animation sheet for ONE ghost as FOUR full-body sprites, one horizontal row of 4 evenly spaced identical-size cells, wide 3:1 canvas. Real transparent alpha throughout. Image 1 is the exact master combat sprite: copy its pose, scale ratios, screen LEFT gaze and orientation, colors, outlines, shadow, details exactly. Image 2 is the standing portrait for costume and face only . Images 3 and 4 are AVEGEE SD style and idle rhythm examples ONLY, do not draw their characters. **[character]** Match the crisp fine pixel art clusters and stepped outlines of image 1. All four face LEFT in 3/4 view. One tapering pale blue curled ghost tail instead of legs, tip curls to screen RIGHT. Each frame must be a close copy of the first, same features, costume, head size, expression and silhouette. Loop gentle breathing: 1 exact rest as image 1, 2 shoulders lift a little, 3 breath peak with slightly higher head and unchanged white eyes and steady grounded cane, 4 settling. Tail tip softly undulates by a few pixels. Center each figure in its own quarter. Leave clear gaps and generous transparent margin, absolutely no crops. No attack, steps, extra objects, text, numbers, grid, background, floor shadow, glow or effects.

- `spirit-executive-asia` Elderly ghost official, silver hair and black court hat, red gold robe, green beads, blank white eyes, golden staff in hand on screen LEFT. Small tassel sway.
- `spirit-executive-west` Elderly ghost gentleman with silver hair, gold buttons and chain, dark navy long overcoat, blue tie, white eyes, brown cane with gold fittings held on screen LEFT. Small coat movement.
- `spirit-executive-cyberhell` Silver-haired elderly ghost, dark cropped jacket with small cyan lights, silver vest, purple tie, white eyes, dark cane with cyan bands held on screen LEFT. Small jacket movement.

</details>
