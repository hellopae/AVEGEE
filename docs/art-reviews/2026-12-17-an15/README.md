# AN15 · ท่ายืนรอของศัตรูเควสต์ 5 ตัว

เลือก 5 แถวแรกของหัวข้อ 5.2 ตามการแบ่ง AN15–16 เป็น 5+4 ในหัวข้อ 11 ของรายงาน Astra วันที่ 17 ธ.ค. 2569 พบภาพยืนและท่าโจมตีครบทั้งห้าตัว ยังไม่มีท่า idle เดิม จึงไม่มีตัวที่ข้าม

[ภาพเทียบทั้งชุด](contact-sheet.jpg) เรียงจากภาพยืนเดิมที่ปรับขนาดตาม `bodyHeight` ตามด้วย attack เฟรม 0 และ idle เฟรม 0–3 ขีดสีเขียวด้านล่างบอกกึ่งกลางฐาน [records.json](records.json) ใช้คีย์ `foe:<stem>:idle` และระบุเส้นทางชีตใน `src`

| ตัวละคร | stem และ GIF | ความสูงเฟรม 0–3 (px) | ขอบโปร่งใสน้อยสุด (px) |
|---|---|---|---:|
| เงาแค้นเล่าเรื่องใหญ่ | [mob-q-tale-big](mob-q-tale-big-idle.gif) | 468 / 463 / 456 / 462 | 16 |
| เงาแค้น | [mob-q-tale](mob-q-tale-idle.gif) | 459 / 452 / 449 / 453 | 25 |
| เงาเจ้าหนี้ | [mob-q-debtor](mob-q-debtor-idle.gif) | 468 / 464 / 459 / 463 | 16 |
| เงาลูกทวงหนี้ | [mob-q-collector](mob-q-collector-idle.gif) | 384 / 377 / 370 / 378 | 22 |
| เงาเซ่นไร้ผู้รับใหญ่ | [mob-q-ashsmoke-big](mob-q-ashsmoke-big-idle.gif) | 468 / 461 / 455 / 461 | 16 |

## ฐานและทิศ

- ไฟล์ `img/foe-combat-v1/<stem>/idle.webp` เป็น WebP RGBA ขนาด 2048×512 px แถวเดียว 4 ช่อง ช่องละ 512×512 px ใช้เวลา 350 / 260 / 340 / 280 ms ตาม idle ของ mob-pret วนทุก 1.23 วินาที ไม่มีจังหวะกระทบ
- ยึด `bodyHeight` และฐานของ attack เดิม จัดกึ่งกลางเซลล์เดิมที่กว้าง 512, 576 หรือ 640 px ให้ตรงกับ anchor ใหม่ [256, 484] ทุกตัวใช้ `face=1` ตามท่าต่อสู้เดิม
- **จุดที่ต้องดูในเกม** ภาพยืนเงาลูกทวงหนี้หันขวา แต่ attack และ idle หันซ้าย บ่วงจึงอยู่คนละข้างกับภาพยืน ควรตรวจจังหวะเข้าต่อสู้เมื่อเชื่อมท่า เงาแค้นและเงาเซ่นไม่มีหน้า ใช้แนวริบบิ้นและเกลียวควันเทียบกับ attack รายละเอียดปลายควันและริบบิ้นของภาพวาดใหม่ต่างจากต้นฉบับเล็กน้อย

## ตรวจไฟล์

- เปิด WebP กลับมาวัดครบ 20 ช่อง ที่ alpha > 0 กรอบนอกเฟรม 0 ตรงกับ attack เฟรม 0 ทั้งสี่ด้านหลังจัดกึ่งกลาง ฐานทุกเฟรมอยู่ที่ Y=484 ทั้งที่ alpha > 0, 16 และ 40 ความสูงเฟรม 0 ตรงกับ `bodyHeight` ครบทั้งห้าตัว
- ตรวจ GIF ทั้ง 5 ไฟล์ที่ 512×512 px วนไม่จำกัด ลำดับภาพและเวลาตรงกับชีตและทะเบียน ค่าความต่างสีเฉลี่ยระหว่างเฟรม 3 กับ 0 ไม่เกินค่าสูงสุดของคู่ติดกันภายในแต่ละชีต
- `python3 -B scripts/add-foe-combat.py --check` คืนรหัส 0 พบทั้ง 5 คีย์ ทดสอบ `resolveFoePose` กับทะเบียนที่รวมข้อมูลไว้ในหน่วยความจำ เลือก idle และทิศตรงกับ attack ครบทั้ง 5 ตัว ยังไม่ได้ลงทะเบียนจริงหรือทดสอบในสนาม

<details>
<summary>คำสั่งวาดด้วย ImageGen ในตัว</summary>

แต่ละครั้งแนบภาพ 1 จาก attack เฟรม 0 ที่จัดกึ่งกลางแล้ว ภาพ 2 จาก `img/<stem>.webp` และภาพ 3 รวมต้นแบบ idle หัวข้อ 12 ทั้งห้าไฟล์ ได้แก่ mob-pret, mob-pret2, boon-idle, taan-idle และ zone-boss-v2 ของไทย แยกสี่ช่องจากภาพที่ได้ ปรับขนาด จัดฐาน และเรียงเป็นแถวเดียว

Use case: identity-preserve. Produce a single production sprite sheet on TRANSPARENT background. Image 1 is the exact target battle sprite to animate. Image 2 is the original standing design for color and details. Image 3 is AVEGEE style reference only (subtle SD battle idle motion), do not draw its characters or background. Draw EXACTLY four full body copies of image 1 in a square 2 by 2 grid, one character per quadrant, reading order, same camera, registration, size, pose and design. Keep the silhouettes separated with generous transparent gutters on all sides. Match image 1 painted details, proportions and palette with clean crisp outlines. FOUR animation frames, one seamless very subtle idle breathing cycle: top left exact neutral, top right just beginning to exhale, bottom left lowest point about 2 percent shorter, bottom right returning to neutral with a slight delay in the smoke tips. Keep same fixed bottom center in each cell. [SUBJECT] No walk, no attack, no props added, no new effects, no ground or shadow, no text or numbers, no injuries or blood, no grid lines, no borders. Transparent clear negative spaces.

- `mob-q-tale-big` · Tall column of deep plum smoke with molten orange vein and many separate flowing satin gold scrolls with copper reverse. At frame 2 the upper curl leans slightly left and the loose middle gold scroll tips float up. Keep dark purple and fine copper edging. No eyes or limbs.
- `mob-q-tale` · Plum smoke wisp with TWO broad crimson swirls of silk edged with ornate gold Thai trim and a narrow lower tail, orange accents. The top plume softly waves left, the silk lifts a fraction. Keep the gold tip at bottom fixed. No eyes or limbs.
- `mob-q-debtor` · Faceless black spirit with pointed Thai gold crown, red gold-trimmed regalia, open blank ruled book on viewer LEFT, brown coil of rope on viewer RIGHT. Small dip of head and shoulders, book and rope drop just a fraction, smoky edges flicker. Keep hands and book in place relative to chest. Never show facial features.
- `mob-q-collector` · Compact imp of curling plum smoke, two glowing red eyes. Follow image ONE orientation strictly: face and tan rope loop MUST be on the LEFT, trailing smoke on the right. Both hands gripping rope. Head dips fractionally, eyes narrow and glow, top smoke curl sways, keep rope planted.
- `mob-q-ashsmoke-big` · Tall pale lavender-gray column of curled smoke with eight dark oval hollows and winding thin ivory champagne ribbons. Keep ALL ovals and ribbon crossings exactly as in image one. Plume tips drift slightly to left as cloud compresses subtly, then recover. No face, no limbs.

</details>
