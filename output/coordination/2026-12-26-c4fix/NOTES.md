# FB11-C4 · ตรวจภาพก่อนและหลัง

[เปิดภาพเปรียบเทียบ](before-after.jpg) ฝั่งซ้ายเป็นภาพตั้งต้นที่ระบุในบรีฟ ฝั่งขวาถอดรหัสจาก WebP ที่ส่งจริง แถวล่างขยายหน้ายามา 3 เท่า ไฟล์ JPEG ใช้ดูด้วยตาเท่านั้น

## ภาพตั้งต้นและวิธีวัด

ใช้ HEAD `66d94cae641c986f8956d42df818dc057e8e67db` เป็นฐานงาน โดยอ่านภาพตั้งต้นจากสองตำแหน่งนี้

- ภาพ 1 ใช้ `/Users/agapae/agapae-work/.codex-worktrees/20261226T013533Z-5e981db0/img/z3-events/cut-home67-pier-west.webp`
- ภาพ 2 ใช้ `/Users/agapae/agapae-work/.codex-worktrees/20261226T021240Z-19747457/img/z4-events/cut-z34-arrive.webp`
- ภาพ 3 ใช้ `/Users/agapae/agapae-work/.codex-worktrees/20261226T021240Z-19747457/img/z4-events/cut-asia-lucifer-eye-release.webp`

วัดจากกริดบนภาพ 1672 × 941 พิกเซล จุดกำเนิดอยู่มุมซ้ายบน ค่าประมาณตามขอบเส้นหมึก คลาดเคลื่อนได้ราว 2–3 พิกเซล ความกว้างวัดกรอบหัวรวมผมและหู ความสูงหัววัดจากยอดผมหรือหมวกหลักถึงคาง ไม่นับมวย เขา และยอดแหลมบนหมวก ความสูงตัววัดจากยอดเดียวกันถึงพื้นรองเท้าต่ำสุดหรือขอบล่างในท่านั่ง จำนวนหัวเท่ากับความสูงตัวหารด้วยความสูงหัว

## 1 · ท่าเรือหิมะ

| ตัวละคร | หัว กว้าง × สูง ก่อน → หลัง (px) | ยอด / คาง / พื้น ก่อน → หลัง (y) | สูงทั้งตัว ก่อน → หลัง (px) | จำนวนหัว ก่อน → หลัง |
|---|---|---|---|---|
| นิรา | 349 × 306 → 242 × 231 | 220 / 526 / 920 → 266 / 497 / 920 | 700 → 654 | 2.29 → 2.83 |
| ยามา | 239 × 224 → 239 × 224 | 287 / 511 / 917 → เดิม | 630 → 630 | 2.81 → 2.81 |
| HOME-67 | 344 × 318 → 344 × 318 | 10 / 328 / 917 → เดิม | 907 → 907 | 2.85 → 2.85 |

- หัวนิรากว้าง 1.01 เท่าและสูง 1.03 เท่าของยามา ความสูงตัวมากกว่ายามา 24 px และต่ำกว่า HOME-67 ถึง 253 px
- ช่วงคางถึงพื้นเพิ่มจาก 394 เป็น 423 px ถ้านับถึงยอดมวย นิราสูงประมาณ 715 px หลังแก้ เทียบกับยามาถึงปลายเขาประมาณ 688 px
- ใช้สัดส่วนนิราจาก `img/z4-events/cut-z4-arrive.webp` เป็นแนวทาง ใช้ ImageGen เปิดฉากหลังที่ตัวเดิมบัง แล้วประกอบนิราจากต้นฉบับผ่านมาสก์ ปรับขนาดหัวกับช่วงตัวแยกกัน คงหน้า เขาคู่ มวย ขนสัตว์ กริช แขนกอดอกและทิศขวา เกลี่ยแนวเชือก พื้น และเงาที่รองเท้า

## 2 · มาถึงโซน 4

| ตัวละคร | หัว กว้าง × สูง ก่อน → หลัง (px) | ยอด / คาง / พื้น ก่อน → หลัง (y) | สูงทั้งตัว ก่อน → หลัง (px) | จำนวนหัว ก่อน → หลัง |
|---|---|---|---|---|
| ยามา | 189 × 186 → 189 × 186 | 321 / 507 / 824 → เดิม | 503 → 503 | 2.70 → 2.70 |
| นิรา | 171 × 171 → 171 × 171 | 328 / 499 / 832 → เดิม | 504 → 504 | 2.95 → 2.95 |
| HOME-67 | 304 × 284 → 210 × 201 | 96 / 380 / 843 → 222 / 423 / 843 | 747 → 621 | 2.63 → 3.09 |

- HOME-67 หัวสูง 1.08 เท่าของยามา สูงกว่านิรา 23.2% เมื่อไม่นับมวย หรือ 15.6% เมื่อนับถึงยอดมวยที่ y ≈ 295 นิรากับ HOME-67 ยืนแยกกัน เท้าหน้าของ HOME-67 อยู่ระดับเดิม
- ลดทั้งตัวโดยย่อหัวมากกว่าช่วงเสื้อ เพื่อให้ได้ทั้งสัดส่วนและความสูงที่กำหนด คงท่าเดินซ้าย ใบหน้า หมวก แว่น แผ่นม่วงและกระเป๋าจากภาพตั้งต้น คืนป้าย ปากถ้ำ สะพานและปราสาทจากภาพใน HEAD ภายในรอยตัวเดิม ใช้ฉากจาก ImageGen ตรงที่ HOME-67 ใน HEAD ยังบังอยู่ และเกลี่ยพื้นกับเงาเดิม

## 3 · ปล่อยอาคุระ

ความสูงในภาพนี้วัดท่านั่งหรือคุกเข่าตามที่เห็น ไม่มี HOME-67 ในฉาก

| ตัวละคร | หัว กว้าง × สูง ก่อน → หลัง (px) | ยอด / คาง / ขอบล่าง (y) | สูงในท่า ก่อน → หลัง (px) | จำนวนหัว ก่อน → หลัง |
|---|---|---|---|---|
| ยามา | 208 × 240 → 208 × 240 | 325 / 565 / 873 | 548 → 548 | 2.28 → 2.28 |
| นิรา | 240 × 248 → 240 × 248 | 322 / 570 / 888 | 566 → 566 | 2.28 → 2.28 |
| นักรบซ้าย | 218 × 228 → 218 × 228 | 301 / 529 / 878 | 577 → 577 | 2.53 → 2.53 |
| อสูรกลาง | 339 × 262 → 339 × 262 | 176 / 438 / 825 | 649 → 649 | 2.48 → 2.48 |

ใช้ `img/hero-yama.webp` อ้างอิงสีหน้า ตัดเฉพาะบริเวณตา คิ้วและปากจากผล ImageGen ตากลม ไม่มีปลายขนตางอน คิ้วตกอ่อน ปากเล็กปิด มองจี้ตามเดิม

## ตรวจไฟล์และขอบเขต

เข้ารหัส WebP แบบ lossless เพื่อรักษา RGB นอกมาสก์ ขนาดไฟล์จึงเพิ่มขึ้น ถอดรหัสด้วย dwebp แล้วเทียบกับภาพก่อนเข้ารหัสด้วย cmp และเทียบ RGB ทีละพิกเซลกับต้นฉบับที่ระบุในบรีฟ กรอบด้านล่างใช้พิกัดปลายรวมทั้งสองด้าน มาสก์จริงเป็นรูปทรงตามตัวละครและขอบเกลี่ย ไม่ได้ใช้ทั้งสี่เหลี่ยม

| ภาพ | กรอบพิกเซลที่เปลี่ยน (x, y) | พิกเซลเปลี่ยน | พิกเซลตรงเดิม | เปลี่ยนนอกมาสก์ | ขนาด WebP หลังถอดรหัส |
|---|---|---:|---:|---:|---|
| ท่าเรือ | (73, 130)–(472, 930) | 231,730 | 1,341,622 | 0 | 1672 × 941 |
| โซน 4 | (1206, 88)–(1521, 851) | 170,095 | 1,403,257 | 0 | 1672 × 941 |
| ปล่อยอาคุระ | (1131, 421)–(1276, 547) | 11,547 | 1,561,805 | 0 | 1672 × 941 |

ตรวจขอบผม ขนสัตว์ เงารองเท้า แนวฉาก และใบหน้าจากภาพขยาย ตรวจช่วงสัดส่วนด้วยค่าที่วัดข้างต้น งานนี้ตรวจเฉพาะไฟล์ภาพ ไม่ได้ทดสอบในเกม

## พรอมป์ที่ใช้กับ ImageGen ในตัว

ใช้ภาพละ 1 ครั้ง รวม 3 ครั้ง

### ภาพ 1

> Remove ONLY the purple girl with the bun, horns, fur cloak and crossed arms on the left, leaving a clean background plate of this exact snowy pier for a masked composite of her resized original artwork. Reconstruct the obscured area as a seamless continuation of the same horizontal wet dock planks and reflections below, rope railing, dark blue water, background harbor structures and snowy posts above, matching the existing perspective and soft distant focus. Keep the horned red boy on the right absolutely fixed. Preserve crop, lights, colors, contrast and every other detail. No new characters, props, text or graphics.

### ภาพ 2

> Remove only the man in purple with glasses, hat and long coat holding a tablet in the center to produce a clean background plate of this exact illustration. Fill his silhouette with the continuation of the same shadowy purple rock cave wall on the left and the blue cobblestone path with horizontal warm reflections below. Keep the partial girl on the left exactly where she is. Preserve the original framing, sign plaques, lantern, distant castle, bridge and lighting unchanged. No new elements or people.

### ภาพ 3

> Edit image 1, the closeup. Change ONLY the red boy's eyes, eyebrows and small mouth. He is a gentle boy looking down to the left at the golden pendant. Use image 2 only as a reference for his soft worried childlike expression. Render in the smooth detailed illustration style of image 1. Remove ALL eyelash flicks and winged eyeliner from both eyes. Give him simple rounded boyish amber eyes with thin clean dark upper contours ending exactly at the whites, large brown irises and catchlights. Soft worried brows, raised toward center, sloping gently down toward outer ends, tiny closed slightly downturned mouth. Keep the same facial proportions, exact eye placement, viewing angle, horns, hair, red skin, pose, lighting, outfit, adjacent girl and background. No other edits, no pixel art.
