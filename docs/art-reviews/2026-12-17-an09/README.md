# AN09 · ท่ายืนรอบอสเนื้อเรื่อง

[ภาพยืนเทียบเฟรม 0–3](contact-sheet.jpg) · [ข้อมูลทั้งหกชีต](records.json)

ครบ 6 ตัว 24 เฟรม ไม่มีตัวที่ข้าม ทั้งหกตัวมีภาพยืนและชีตโจมตี แต่ยังไม่มีท่า idle ในทะเบียนเดิม คำว่า `signal-idle` เป็นส่วนหนึ่งของชื่อภาพยืนบอส Signal จึงคงไว้ในชื่อโฟลเดอร์และคีย์ `foe:<stem>:idle`

| ภาพยืน | ชีตตาม stem | วนท่า | สูงเฟรม 0–3 (px) | Y ล่างสุด | ขอบต่ำสุด (px) |
|---|---|---|---|---:|---:|
| [โลกิ](../../../img/z3-events/boss-loki-west.webp) | [boss-loki-west](../../../img/foe-combat-v1/boss-loki-west/idle.webp) | [GIF](boss-loki-west-idle.gif) | 390 · 394 · 400 · 393 | 483 | 28 |
| [แฟนธอม 404](../../../img/z4-events/boss-phantom404-cyberhell.webp) | [boss-phantom404-cyberhell](../../../img/foe-combat-v1/boss-phantom404-cyberhell/idle.webp) | [GIF](boss-phantom404-cyberhell-idle.gif) | 380 · 384 · 388 · 383 | 483 | 28 |
| [ร่างแยกหงอคง](../../../img/z2-events/boss-wukong-clone-asia.webp) | [boss-wukong-clone-asia](../../../img/foe-combat-v1/boss-wukong-clone-asia/idle.webp) | [GIF](boss-wukong-clone-asia-idle.gif) | 360 · 367 · 373 · 366 | 483 | 28 |
| [ทัณฑสูร Signal](../../../img/story-sig/boss-frontier-th-signal-idle.webp) | [boss-frontier-th-signal-idle](../../../img/foe-combat-v1/boss-frontier-th-signal-idle/idle.webp) | [GIF](boss-frontier-th-signal-idle-idle.gif) | 358 · 362 · 366 · 361 | 484 | 27 |
| [อากุระ Signal](../../../img/story-sig/boss-frontier-asia-signal-idle.webp) | [boss-frontier-asia-signal-idle](../../../img/foe-combat-v1/boss-frontier-asia-signal-idle/idle.webp) | [GIF](boss-frontier-asia-signal-idle-idle.gif) | 336 · 340 · 344 · 339 | 484 | 27 |
| [วาลดริก Signal](../../../img/story-sig/boss-frontier-west-signal-idle.webp) | [boss-frontier-west-signal-idle](../../../img/foe-combat-v1/boss-frontier-west-signal-idle/idle.webp) | [GIF](boss-frontier-west-signal-idle-idle.gif) | 358 · 364 · 369 · 363 | 484 | 26 |

## การจัดเฟรม

- WebP RGBA 2048×512 px กริด 4×1 เซลล์ 512×512 px ทุกตัวใช้ anchor `[256, 484]` และ `face = 1` หันซ้ายตามชีตโจมตี ภาพยืนในคอลัมน์แรกกลับด้านเฉพาะโลกิและร่างแยกหงอคงตาม [battle-facing.js](../../../src/battle-facing.js) เส้นแนวนอนแสดงตำแหน่งฐาน
- เทียบกับเฟรม 0 ของ `attack.webp` ที่กึ่งกลาง anchor เดิม แฟนธอม 404 ใช้ช่วง X 64–575 จากช่องกว้าง 640 px ร่างแยกหงอคงใช้ X 32–543 จากช่องกว้าง 576 px ที่เหลือใช้เต็มช่อง 512 px
- เฟรม 0 ยืนพัก เฟรม 1 ยกไหล่ เฟรม 2 หายใจเข้าสุด เฟรม 3 ผ่อนลงก่อนกลับเฟรม 0 เลือกเวลา 350 / 260 / 340 / 280 ms ตาม [mob-pret](../../../img/foe-combat-v1/mob-pret/idle.webp) รวม 1.23 วินาที วนต่อเนื่อง ไม่มีจังหวะกระทบ
- ยึดรายละเอียดอาวุธและแสงตามท่าโจมตีเฟรมแรก แฟนธอม 404 ถือหนังสือและมีการ์ดข้างหน้าโดยไม่มีแผงคลื่นลอย บอส Signal คงตาเขียวโดยไม่มีตัวเลข แสงและตัวเลขในคอลัมน์อ้างอิงมาจากไฟล์ภาพยืนเดิม

## ผลตรวจไฟล์และข้อจำกัด

- ถอดรหัส WebP ครบ 24 ช่อง วัดที่ alpha > 40 โดยนับพิกเซลแรกเป็น 0 ฐาน Y ทุกเฟรมตรงกับท่าโจมตีเฟรมแรก ความสูงเฟรม 0 ตรงกับ `bodyHeight` เดิมทั้งหกตัว วัดระยะถึงขอบที่ alpha > 0 ได้ต่ำสุด 26 px
- เทียบเฟรม 3 และ 0 บนพื้นสว่าง และเทียบทั้งสี่เฟรมบนพื้นมืด ความต่าง RGB เฉลี่ยที่รอยต่อ 3 → 0 ไม่เกินค่าสูงสุดระหว่างเฟรมติดกันในแต่ละชุด ตรวจ GIF ทั้งหกไฟล์เทียบ WebP ทั้งลำดับภาพ จำนวนเฟรม เวลา และการวนซ้ำ
- ใช้ `scripts/art/clean-combat-atlas-bleed.py` แบบ dry-run กับทะเบียนชั่วคราวเฉพาะ AN09 ได้ `atlases changed 0 frames 0 pieces 0` ทดสอบ [resolveFoePose](../../../src/foe-combat.js) ในหน่วยความจำโดยเพิ่ม records ทั้งหกชุด พบ idle ตรงคีย์ทุกตัว
- ยังไม่ได้ลงทะเบียนหรือทดสอบในสนามจริง หลังเชื่อมควรดูความต่อเนื่องตอนเข้าโจมตี โดยเฉพาะความโปร่งของขนและหางร่างแยกหงอคงซึ่งดูทึบกว่าภาพยืนเล็กน้อย และแสงตาเมื่อซ้อนเอฟเฟกต์ Signal

<details>
<summary>ภาพอ้างอิงและคำสั่ง ImageGen ในตัว</summary>

สร้างแยกตัวละหนึ่งชุด ภาพแรกเป็นภาพยืนตามลิงก์ในตาราง ภาพที่สองเป็นท่าโจมตีเฟรม 0 ของตัวนั้นที่จัดกึ่งกลางแล้ว ภาพที่สามและสี่เป็น [เปรต](../../../img/foe-combat-v1/mob-pret/idle.webp) และ [เปรต 2](../../../img/foe-combat-v1/mob-pret2/idle.webp) ภาพที่ห้ารวม [boon-idle](../../../img/crew-combat-v1/th/boon-idle.webp) [taan-idle](../../../img/crew-combat-v1/th/taan-idle.webp) และ [บอสไทย](../../../img/boss-combat-v1/th/zone-boss-v2.webp) เพื่อแนบต้นแบบ idle ครบในห้าภาพ

จัดผลลัพธ์โปร่งใสจาก 2×2 เป็นแถวเดียว คงลำดับซ้ายไปขวาแล้วลงแถวถัดไป ปรับขนาดและตำแหน่งตามฐานเท้า เก็บเศษพิกเซลจางนอกตัว และเทียบโทนสีให้ใกล้ชีตเดิม โดยเฉพาะสีทองของร่างแยก

ใช้ข้อความเปิด ตามด้วยรายละเอียดรายตัว แล้วปิดด้วยข้อกำหนดร่วม

> Identity-preserving sprite edit for AVEGEE. Create a transparent square 2x2 sheet of FOUR full-body SD battle idle animation cels, read left to right then next row. Image 1 is the original standing character for identity and color. Image 2 is the EXACT pose, handedness, screen LEFT facing, proportions and drawing to duplicate in each quadrant. Images 3-5 are only AVEGEE examples of idle animation cadence and SD finish, NEVER draw their characters. Reproduce image 2 precisely including all contours and details.

- **โลกิ** Dark haired trickster with small goatee, emerald embroidered coat, raised empty open palm on screen left, other hand on hip. Keep the two curling purple ribbon trails in the same positions, their ends flutter slightly and his eyes narrow in frame 2. Do not mirror image 2.
- **แฟนธอม 404** Purple gold digital magician, black screen face with cyan slits, three small translucent cards at face, raised claw on left, other hand holding book, long split violet coat. Let the coat tips flutter very slightly. No floating panels or wave effects.
- **ร่างแยกหงอคง** Amber golden spectral monkey double, long curved tail to screen right, red scarf. Keep his single diagonal red and gold staff from upper left to lower right, same grip. Scarf and tail tips sway slightly. Do not mirror image 2.
- **ทัณฑสูร Signal** Stocky red tusked crowned guardian with black gold armor and purple trousers, black gold spiked club resting on shoulder, handle gripped at screen left, narrow mint-green glowing eye line. Club moves with shoulder by a few pixels.
- **อากุระ Signal** Red muscular horned oni with white mane, green eyes, tiger skin kilt, navy vest, manacles with hanging chains, black studded club on shoulder held on screen left, rope sandals. Chains gently sway a few pixels.
- **วาลดริก Signal** Tall elderly pale elf with long white moustache, slicked back white hair, black Victorian tailcoat with dark red lining, green glowing eyes, open empty palm to left, black walking cane on right. Keep him tall like image 2. Hold cane planted, slight coat hem sway.

> Four distinct yet almost identical frames. Frame 0 exactly reference 2, frame 1 breathing in a little with rising shoulders, frame 2 peak breath chin and chest slightly raised, frame 3 exhaling back down halfway. Fixed camera, constant scale, feet locked on same baseline and identical stance throughout, same weapon, hands and face. Keep all four separate, centered in equal square cells, height about 78% per cell, generous transparent gaps. Clean detailed game ink, shaded highlights, crisp silhouettes. Genuine transparent background. No text, numbers, symbols in air, grid lines, labels, watermarks, cast shadows, scenery, blood, injury or added effects. No attack or steps.

</details>
