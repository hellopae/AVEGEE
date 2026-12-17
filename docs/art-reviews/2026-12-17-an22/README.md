# AN22 · ท่ายืนรอของวิญญาณชุด 6/6

[ภาพเทียบทั้ง 4 ตัว](contact-sheet.jpg) · [ข้อมูลชีตสำหรับใบ W](records.json)

แต่ละแถวเรียงจากภาพยืน, attack เฟรม 0 แล้วตามด้วย idle เฟรม 0–3 ขีดใต้ภาพต่อสู้แสดงจุดยึดแนวนอน GIF ใช้พื้นเข้มเพื่อดูขอบตัวละคร ส่วน WebP ที่ใช้ในเกมเป็น RGBA โปร่งใสแบบ lossless

| ชีต | ภาพยืน | GIF | เวลาเฟรม 0–3 (ms) | ความสูง 0–3 (px) |
|---|---|---|---|---|
| [`spirit-graduate-west`](../../../img/foe-combat-v1/spirit-graduate-west/idle.webp) | [spirit-graduate-west-v3.webp](../../../img/West/spirit-graduate-west-v3.webp) | [ดูท่าวน](spirit-graduate-west-idle.gif) | 560 / 260 / 150 / 260 | 392 / 395 / 400 / 395 |
| [`soul-nun`](../../../img/foe-combat-v1/soul-nun/idle.webp) | [soul-nun-v2.webp](../../../img/souls-named/soul-nun-v2.webp) | [ดูท่าวน](soul-nun-idle.gif) | 520 / 260 / 210 / 310 | 392 / 394 / 397 / 396 |
| [`soul-star`](../../../img/foe-combat-v1/soul-star/idle.webp) | [soul-star-v2.webp](../../../img/souls-named/soul-star-v2.webp) | [ดูท่าวน](soul-star-idle.gif) | 620 / 250 / 140 / 260 | 392 / 394 / 398 / 395 |
| [`soul-commander-asia`](../../../img/foe-combat-v1/soul-commander-asia/idle.webp) | [soul-commander-asia.webp](../../../img/z2-events/soul-commander-asia.webp) | [ดูท่าวน](soul-commander-asia-idle.gif) | 400 / 310 / 370 / 320 | 392 / 394 / 397 / 395 |

## การเลือกตัวละครและจุดที่ต้องดูต่อ

ตาราง Astra หัวข้อ 9 มี 41 ชุด หัก 6 ชุดของ AN05 และ `spirit7` (วิญญาณแหกคุกใน AN02 ตามหัวข้อ 11) เหลือ 34 ชุด ลำดับ 31–34 คือสี่ตัวในตารางนี้ พบภาพยืนและ attack ครบ ยังไม่มี idle ทั้งในโฟลเดอร์และทะเบียน จึงไม่มีตัวที่ข้ามใน AN22

- ทุกตัวใช้ท่าพร้อมสู้จาก attack เฟรม 0 หันซ้าย (`face=1`) แม่ชีขมวดคิ้ว ดารายกมือแตะขมับ และผู้บัญชาการหันเฉียงซ้ายถือโซ่ตรวน ภาพยืนของดารายกฝ่ามือที่หน้าอกและผู้บัญชาการหันตรง จึงควรดูจังหวะเปลี่ยนจากภาพนิ่งเข้าฉากต่อสู้ของสองตัวนี้
- ช่อง attack ของบัณฑิตกว้าง 640 px มีจุดยึด [320, 484] จึงเทียบกับช่วง X ตั้งแต่ 64 ถึงก่อน 576 เพื่อให้ศูนย์กลางตรงกับช่อง idle กว้าง 512 px อีกสามตัวใช้ช่องเดิมได้เลย
- ยังไม่ได้ลงทะเบียนหรือเล่นในสนามจริง ต้องตรวจการเปลี่ยนภาพและจังหวะวนในเกมหลังใบ W เชื่อมภาพ

## การตรวจไฟล์

- เปิด WebP ทั้ง 4 ชีต ขนาด 2048×512 px กริด 4×1 ช่องละ 512×512 px ใช้ anchor [256, 484] และ bodyHeight 392 px มีภาพต่างกัน 4 เฟรมต่อชีต
- วัดกรอบที่ alpha > 0 และ > 40 ครบ 16 ช่อง พบตัวหลักชิ้นเดียวต่อช่อง ขอบโปร่งใสอย่างน้อย 28 px ขอบล่างสิ้นสุดที่ Y=484 ทุกเฟรม เฟรม 0 สูง 392 px เท่า attack ทั้งสี่ตัว
- ตรวจลำดับภาพและเวลา GIF เทียบกับ WebP และ records ครบทั้ง 4 ไฟล์ ตั้งให้วนซ้ำไม่จำกัด เมื่อเทียบพื้นที่เงาร่างเฟรม 3 กับ 0 ที่ alpha > 40 ได้สัดส่วนพื้นที่ทับกันต่อพื้นที่รวม 94.8–96.7% ตัวเลขนี้ใช้ตรวจตำแหน่งที่รอยต่อเท่านั้น
- `python3 scripts/add-foe-combat.py --check` อ่านรายการ idle ใหม่ครบ 4 รายการโดยไม่เขียน manifest

## ภาพอ้างอิงและคำสั่งวาด

ใช้ ImageGen ในตัว แยกหนึ่งชีตต่อหนึ่งตัว ทุกครั้งแนบ attack เฟรม 0, ภาพยืนตามตาราง และต้นแบบ idle จากหัวข้อ 12 ครบห้าไฟล์ โดยรวมเป็นสามภาพแนบตามข้อจำกัดจำนวนภาพ

1. [mob-pret](../../../img/foe-combat-v1/mob-pret/idle.webp) กับ [mob-pret2](../../../img/foe-combat-v1/mob-pret2/idle.webp)
2. [boon](../../../img/crew-combat-v1/th/boon-idle.webp) กับ [taan](../../../img/crew-combat-v1/th/taan-idle.webp)
3. [zone-boss-v2](../../../img/boss-combat-v1/th/zone-boss-v2.webp)

<details>
<summary>คำสั่ง ImageGen ที่ใช้ร่วมกันและส่วนเฉพาะตัว</summary>

Identity-preserving animation sprite sheet. Wide landscape 2.5:1 game asset, FOUR isolated sprites, one even horizontal row of FOUR equal columns with clear gutters. Transparent RGBA. Reference 1 = exact combat sprite to animate. Copy it faithfully four times with ONLY small idle movement changes. Reference 2 = standing character for color and costume details. Images 3 to 5 = style references ONLY, showing the project's SD idle animation/motion language. DO NOT include those other characters or their equipment.

- **spirit-graduate-west** — Worried young male graduate ghost, messy chestnut hair, dark blue winter coat, cream fur collar, white sweater. His near hand clutches a rolled ivory diploma tied with navy bow against the chest, other hand in pocket. Raise diploma a fraction with breath, tiny bow flutter. Preserve the fine pixel-art shading.
- **soul-nun** — Female nun spirit, calm but focused face with slightly furrowed brows, long straight very dark ink hair, white crossed robe. Hands pressed together in prayer at chest throughout. Hair tips sway, praying hands rise on inhale. Preserve smooth clean anime shading.
- **soul-star** — Smiling male celebrity spirit, sleek silver swept-back hair, handsome arched brows, fitted charcoal black suit with open white shirt and white pocket square. Maintain image 1 pose with raised fingers touching his temple, other arm hanging at side. Minute motion of the wrist with breath. Preserve smooth clean anime shading.
- **soul-commander-asia** — Ancient male commander ghost. Keep LEFT-facing three-quarter view from image 1. Stern white pupil-less eyes OPEN ALL FOUR FRAMES, dark mustache, topknot, black and gold cap, dark gold-trimmed lamellar armor over red sleeves, teal sash. Closed fist on viewer left holds a dangling matching pair of two large round iron shackles on short chains at all times, other fist down. Both cuffs sway as one very slightly under their weight, sash tips follow. Preserve fine pixel-art shading.

Every frame faces LEFT in same 3/4 view as first reference. Same blue-white ghost skin, large SD head, identical features, line work, lighting, costume proportions and pose in every cell. No legs, bottom is a single short pale blue-white opaque ghost tail curling to the right like the first reference. Full body top to tail, generous clear margins on every side. Lock bottom baseline, equal scale, locked camera. Subtle but visible four-beat breathing loop from left to right: 1 rest exactly as image 1, 2 shoulders and chin rise slightly with inhale, 3 crest of breath high shoulders with a brief gentle closed-eye blink, 4 settling halfway back to rest eyes open again. Tail tip lifts slightly then curls back softly, no rigid translation. No walking, attacks, VFX, aura, particles, floor, shadow, blood or wounds. No text, labels, lines, grids, borders or backdrop.

สำหรับผู้บัญชาการ เปลี่ยน “with a brief gentle closed-eye blink” เป็น “and steady glowing eyes” และตัด “eyes open again” เพื่อให้ลืมตาทุกเฟรม

</details>
