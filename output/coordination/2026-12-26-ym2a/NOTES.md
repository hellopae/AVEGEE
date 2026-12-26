# YM2A · พี่ใหญ่ยมทัตแบบ B

26 ธ.ค. 2569 · เทียบกับภาพก่อนเปลี่ยนใน `49aa39f1`

[ภาพเดิมซ้ายและภาพใหม่ขวา](sheet.jpg) · [ซูมหน้าทุกช่อง](faces.jpg) · [เดินข้าง](walk-side.gif) · [เดินลง](walk-down.gif) · [เดินขึ้น](walk-up.gif) · [โจมตี](attack.gif)

## ภาพในเกม

| ชื่อในตาราง | ไฟล์ | ขนาด px | กริดและทิศ |
|---|---|---|---|
| Stand | `img/zone-boss.webp` | 512×512 | ยืนตามแบบ B เฉียงซ้ายเล็กน้อย |
| Summon | `img/summon/battle-yomathat.webp` | 512×512 | สำเนา Stand |
| Icon | `img/summon/icon-yomathat.webp` | 512×512 | สำเนา Stand |
| Guide | `img/zone-boss-guide-v2.webp` | 512×512 | เฉียงขวา หนังสืออยู่ขวาของภาพ |
| Side | `img/zone-boss-walk-v1.webp` | 2760×700 | 4×1 ช่องละ 690×700 เดินขวา |
| Vertical | `img/crew-walk-vertical/th/zone-boss.webp` | 896×400 | 4×2 ช่องละ 224×200 แถวบนลง แถวล่างขึ้น |
| Combat | `img/boss-combat-v1/th/zone-boss-v2.webp` | 1152×2048 | 3×4 ช่องละ 384×512 พัก 00–02 หันขวา โจมตี 03–08 และโดนตี 09–11 หันซ้าย |

ใช้ต้นแบบ `art-src/ym1b/option-b.webp` จากงาน `20261226T074348Z-50022087` โดยตรง แยกหัวรวมมงกุฎจากตัว ขยายกว้างประมาณ 10% สูงประมาณ 9% แล้วเก็บแนวกรามและคอ ความสูงหัวประมาณ 150 → 164 px เทียบความสูงท่ายืน 510 px ได้ 3.11 หัว ยึดแนวคางเดิมเมื่อต่อกับคอ ใช้ท่ายืนกลับด้านสำหรับ Guide และท่าพัก

ใช้ ImageGen ในตัว 3 ครั้งสำหรับท่าข้าง หน้าและหลัง และชุดโจมตีต่อด้วยโดนตี นำภาพมาประกอบด้วย Node.js และ Sharp แยกพื้นอ่อนออกจากภาพเดินข้าง ปรับสีผิว จังหวะแขนขาและตำแหน่งตัว เก็บแนวเกราะที่รอยต่อหน้าแข้ง ภาพเอฟเฟกต์อยู่ในช่องเดียวกับดาบ ดูปลายแสงกวาดใกล้ใบหน้า Combat 07 ได้ในภาพเต็ม

ตรวจด้วยตาครบ 28 ช่องรวมสำเนา เห็นแขนสองข้าง ขาสองข้าง ดาบหนึ่งเล่ม และหนังสือหนึ่งเล่ม ยกเว้น Combat 09 มือกุมอกไม่มีหนังสือตามท่าเดิม นับเฉพาะเล่มในมือ ตราหนังสือบนอกเป็นลายเกราะ บางท่ามีการบังกันตามมุมมอง ตรวจเงารอบนอกและระยะขอบ ไม่พบดาบ ผ้าคลุม หรือไฟข้ามช่อง

## ผลวัดสีผิว

วัดจาก WebP ที่ถอดรหัสแล้ว ตัวเลขเป็นมัธยฐานแยกช่องสีในกรอบแก้ม พิกัดเริ่มจากมุมซ้ายบนของแต่ละช่อง Δ เทียบกับยามา (173,64,64) ตามบันทึก YM1b ค่าสัมบูรณ์สูงสุด 6 ระดับ จาก 24 ช่องที่เห็นหน้า ไม่มีการแทนค่าสีหน้าให้ภาพหันหลัง 4 ช่อง

| ช่อง | x,y,กว้าง,สูง | RGB | Δ RGB |
|---|---|---|---|
| Stand | 253,130,15,13 | 176,64,64 | 3,0,0 |
| Summon | 253,130,15,13 | 176,64,64 | 3,0,0 |
| Icon | 253,130,15,13 | 176,64,64 | 3,0,0 |
| Guide | 240,134,14,12 | 176,64,64 | 3,0,0 |
| Side 00 | 373,186,22,14 | 175,65,65 | 2,1,1 |
| Side 01 | 373,186,22,14 | 175,65,65 | 2,1,1 |
| Side 02 | 373,186,22,14 | 175,65,65 | 2,1,1 |
| Side 03 | 373,186,22,14 | 175,65,65 | 2,1,1 |
| Vertical 00 | 112,55,6,4 | 170,65,65 | -3,1,1 |
| Vertical 01 | 112,56,6,4 | 175,65,65 | 2,1,1 |
| Vertical 02 | 112,54,6,4 | 170,65,65 | -3,1,1 |
| Vertical 03 | 112,56,6,4 | 175,65,65 | 2,1,1 |
| Vertical 04 | ด้านหลัง | — | — |
| Vertical 05 | ด้านหลัง | — | — |
| Vertical 06 | ด้านหลัง | — | — |
| Vertical 07 | ด้านหลัง | — | — |
| Combat 00 | 191,229,10,7 | 176,64,64 | 3,0,0 |
| Combat 01 | 191,230,10,7 | 176,64,64 | 3,0,0 |
| Combat 02 | 191,229,10,7 | 176,64,64 | 3,0,0 |
| Combat 03 | 155,247,12,8 | 175,60,65 | 2,-4,1 |
| Combat 04 | 146,268,10,8 | 175,65,65 | 2,1,1 |
| Combat 05 | 247,285,12,9 | 175,60,65 | 2,-4,1 |
| Combat 06 | 181,285,11,9 | 175,65,65 | 2,1,1 |
| Combat 07 | 146,261,12,8 | 175,70,70 | 2,6,6 |
| Combat 08 | 165,266,10,8 | 175,65,65 | 2,1,1 |
| Combat 09 | 147,227,12,9 | 175,65,65 | 2,1,1 |
| Combat 10 | 192,225,11,9 | 175,65,65 | 2,1,1 |
| Combat 11 | 145,229,12,8 | 170,65,65 | -3,1,1 |

## ขอบเขตและแนวเท้า

หมายเลขเริ่มที่ 00 เรียงซ้ายไปขวาแล้วลงแถวใหม่ bbox เป็นพิกัดซ้าย บน ขวา ล่าง ภายในช่อง ไม่นับพิกเซลขอบขวาและล่าง H = ล่าง − บน วัดแนวเท้าในแกนตั้ง ΔY = ขอบล่างใหม่ − เดิม ตัวเลขบวกหมายถึงต่ำลง ความกว้างและตำแหน่งปลายรองเท้าแนวนอนเปลี่ยนตามท่าและชุด คงกริดและจุดยึดภาพของเกม

### ทุกพิกเซลที่ alpha > 0

ต่างสูงสุด 2 px และ 1.06% ทุกช่องใหม่มีขอบใสทั้งสี่ด้าน

| ช่อง | bbox เดิม | bbox ใหม่ | ΔY px | H เดิม → ใหม่ | ΔH |
|---|---|---|---:|---:|---:|
| Stand | 89,0,423,512 | 37,1,453,511 | -1 | 512 → 510 | -0.39% |
| Summon | 89,0,423,512 | 37,1,453,511 | -1 | 512 → 510 | -0.39% |
| Icon | 89,0,423,512 | 37,1,453,511 | -1 | 512 → 510 | -0.39% |
| Guide | 111,8,414,504 | 62,8,467,504 | 0 | 496 → 496 | 0.00% |
| Side 00 | 179,23,505,700 | 22,23,599,698 | -2 | 677 → 675 | -0.30% |
| Side 01 | 202,21,493,700 | 58,21,609,698 | -2 | 679 → 677 | -0.29% |
| Side 02 | 191,23,498,700 | 22,23,623,698 | -2 | 677 → 675 | -0.30% |
| Side 03 | 220,21,486,700 | 56,21,612,698 | -2 | 679 → 677 | -0.29% |
| Vertical 00 | 56,8,162,197 | 50,8,178,196 | -1 | 189 → 188 | -0.53% |
| Vertical 01 | 54,9,161,197 | 52,9,177,195 | -2 | 188 → 186 | -1.06% |
| Vertical 02 | 56,7,162,197 | 51,7,178,195 | -2 | 190 → 188 | -1.05% |
| Vertical 03 | 57,9,163,197 | 53,9,178,195 | -2 | 188 → 186 | -1.06% |
| Vertical 04 | 64,9,171,197 | 51,9,166,196 | -1 | 188 → 187 | -0.53% |
| Vertical 05 | 62,7,170,197 | 47,7,163,195 | -2 | 190 → 188 | -1.05% |
| Vertical 06 | 64,5,171,197 | 51,5,166,195 | -2 | 192 → 190 | -1.04% |
| Vertical 07 | 64,7,173,197 | 47,7,163,195 | -2 | 190 → 188 | -1.05% |
| Combat 00 | 92,143,300,484 | 69,143,348,484 | 0 | 341 → 341 | 0.00% |
| Combat 01 | 93,145,300,484 | 69,145,348,484 | 0 | 339 → 339 | 0.00% |
| Combat 02 | 93,144,301,484 | 69,144,348,484 | 0 | 340 → 340 | 0.00% |
| Combat 03 | 12,160,370,484 | 14,160,346,484 | 0 | 324 → 324 | 0.00% |
| Combat 04 | 71,154,365,484 | 62,154,331,484 | 0 | 330 → 330 | 0.00% |
| Combat 05 | 8,197,376,484 | 11,197,376,484 | 0 | 287 → 287 | 0.00% |
| Combat 06 | 8,198,376,484 | 9,198,364,484 | 0 | 286 → 286 | 0.00% |
| Combat 07 | 8,175,376,484 | 9,175,362,484 | 0 | 309 → 309 | 0.00% |
| Combat 08 | 52,178,357,486 | 37,178,329,484 | -2 | 308 → 306 | -0.65% |
| Combat 09 | 89,143,359,484 | 51,143,335,484 | 0 | 341 → 341 | 0.00% |
| Combat 10 | 13,143,376,484 | 14,143,350,484 | 0 | 341 → 341 | 0.00% |
| Combat 11 | 66,143,333,484 | 43,143,339,484 | 0 | 341 → 341 | 0.00% |

### วัดซ้ำที่ alpha ≥ 64

ต่างสูงสุด 2 px และ 1.09% ช่อง Vertical 02 ของเดิมมีขอบจางใต้เท้าจนขอบล่างอยู่ที่ 197 แต่เมื่อวัดที่ alpha ≥ 64 ขอบล่างอยู่ที่ 191 ปรับความยาวรองเท้าในช่องนี้และเกลี่ยขอบพื้นรองเท้าใหม่เป็น 195 และ 193 ตามลำดับ เกมใช้หน้าแข้งช่อง 00 เมื่อวาดก้าวนี้

| ช่อง | bbox เดิม | bbox ใหม่ | ΔY px | H เดิม → ใหม่ | ΔH |
|---|---|---|---:|---:|---:|
| Stand | 89,1,422,511 | 37,1,453,511 | 0 | 510 → 510 | 0.00% |
| Summon | 89,1,422,511 | 37,1,453,511 | 0 | 510 → 510 | 0.00% |
| Icon | 89,1,422,511 | 37,1,453,511 | 0 | 510 → 510 | 0.00% |
| Guide | 112,8,414,503 | 62,8,467,504 | 1 | 495 → 496 | 0.20% |
| Side 00 | 179,23,505,699 | 22,23,599,698 | -1 | 676 → 675 | -0.15% |
| Side 01 | 203,21,493,700 | 58,21,609,698 | -2 | 679 → 677 | -0.29% |
| Side 02 | 191,23,498,699 | 22,23,623,698 | -1 | 676 → 675 | -0.15% |
| Side 03 | 221,22,486,700 | 56,21,612,698 | -2 | 678 → 677 | -0.15% |
| Vertical 00 | 56,8,161,196 | 50,8,178,196 | 0 | 188 → 188 | 0.00% |
| Vertical 01 | 55,9,160,193 | 52,9,177,195 | 2 | 184 → 186 | 1.09% |
| Vertical 02 | 56,7,161,191 | 51,7,178,193 | 2 | 184 → 186 | 1.09% |
| Vertical 03 | 58,9,162,194 | 53,9,178,195 | 1 | 185 → 186 | 0.54% |
| Vertical 04 | 64,9,170,196 | 51,9,166,196 | 0 | 187 → 187 | 0.00% |
| Vertical 05 | 63,7,168,195 | 47,7,163,195 | 0 | 188 → 188 | 0.00% |
| Vertical 06 | 64,5,170,194 | 51,5,166,195 | 1 | 189 → 190 | 0.53% |
| Vertical 07 | 65,7,172,195 | 47,7,163,195 | 0 | 188 → 188 | 0.00% |
| Combat 00 | 92,143,300,484 | 69,143,348,484 | 0 | 341 → 341 | 0.00% |
| Combat 01 | 93,145,300,484 | 69,145,348,484 | 0 | 339 → 339 | 0.00% |
| Combat 02 | 93,144,301,484 | 69,144,348,484 | 0 | 340 → 340 | 0.00% |
| Combat 03 | 13,160,370,483 | 14,160,346,484 | 1 | 323 → 324 | 0.31% |
| Combat 04 | 71,154,365,483 | 62,154,331,484 | 1 | 329 → 330 | 0.30% |
| Combat 05 | 8,197,376,483 | 11,197,376,484 | 1 | 286 → 287 | 0.35% |
| Combat 06 | 9,198,375,483 | 9,198,364,484 | 1 | 285 → 286 | 0.35% |
| Combat 07 | 8,175,375,484 | 9,175,362,484 | 0 | 309 → 309 | 0.00% |
| Combat 08 | 54,178,354,484 | 37,178,329,484 | 0 | 306 → 306 | 0.00% |
| Combat 09 | 90,144,359,483 | 51,143,335,484 | 1 | 339 → 341 | 0.59% |
| Combat 10 | 14,143,375,484 | 14,143,350,484 | 0 | 341 → 341 | 0.00% |
| Combat 11 | 66,143,333,483 | 43,143,339,484 | 1 | 340 → 341 | 0.29% |

### หลังประกอบตาม drawYomathatStep

เรียกฟังก์ชันจาก `src/art.js` ด้วย context จำลองใน Node.js ที่ (112,196) สูง 189 px วัด alpha ≥ 64 เกมแยกส่วนขาตั้งแต่ y=160 กว้าง 56 px รอบแกน x=111 เมื่อเดินลง และ 114 เมื่อเดินขึ้น ก้าว 2 ใช้หน้าแข้งจากก้าว 0 กลับด้าน ก้าว 3 กลับหน้าแข้งของช่องตัวเอง ดาบยังอยู่ด้านเดิม ค่าสูงสุดหลังประกอบอยู่ที่ 2 px และ 1.09%

| ช่อง | bbox เดิม | bbox ใหม่ | ΔY px | H เดิม → ใหม่ | ΔH |
|---|---|---|---:|---:|---:|
| Vertical 00 | 56,8,161,196 | 50,8,178,196 | 0 | 188 → 188 | 0.00% |
| Vertical 01 | 55,12,160,196 | 52,12,177,198 | 2 | 184 → 186 | 1.09% |
| Vertical 02 | 56,7,161,196 | 51,7,178,196 | 0 | 189 → 189 | 0.00% |
| Vertical 03 | 58,11,162,196 | 53,11,178,197 | 1 | 185 → 186 | 0.54% |
| Vertical 04 | 64,9,170,196 | 51,9,166,196 | 0 | 187 → 187 | 0.00% |
| Vertical 05 | 63,8,168,196 | 47,8,163,196 | 0 | 188 → 188 | 0.00% |
| Vertical 06 | 64,5,170,196 | 51,5,166,196 | 0 | 191 → 191 | 0.00% |
| Vertical 07 | 65,8,172,196 | 47,8,163,196 | 0 | 188 → 188 | 0.00% |

## วิธีตรวจไฟล์และภาพเคลื่อนไหว

- ใช้ dwebp ถอดรหัสทั้ง 7 ไฟล์ ได้ WebP lossless พร้อม alpha เทียบไฟล์ยืนกับสำเนาทั้งสองด้วย cmp เหมือนกันทุกไบต์
- ตรวจขนาด จำนวนช่อง ระยะขอบ มัธยฐานแก้มและ bbox ด้วย Node.js จากไฟล์จริงเทียบกับ git show ภาพก่อนแก้
- ภาพเทียบแสดงช่องในไฟล์โดยตรง ส่วน GIF แนวตั้งใช้ผลหลังประกอบขา เดินข้าง 150 ms และแนวตั้ง 160 ms ต่อก้าวสำหรับดูจังหวะ เกมใช้ระยะเดิน
- GIF โจมตีใช้ช่วงเวลา 100, 110, 100, 130, 100, 140 ms ตาม `boss:th:zone-boss` ใน `img/combat-animation-v1/manifest.json` จุดยึด (192,484) และ bodyHeight 341 คงเดิม
- ใช้ FFmpeg ถอดรหัส JPEG สองภาพและ GIF สี่ไฟล์ ตรวจจำนวนเฟรมและเวลาหน่วงของ GIF ซ้ำด้วย Sharp เดินทิศละ 4 เฟรม โจมตี 6 เฟรม ยังไม่ได้เปิดเกมหรือรันชุดทดสอบเกม

## คำสั่ง ImageGen

ใช้คำสั่งร่วมต่อด้วยคำสั่งของแต่ละแผ่น พื้นหลังโปร่งใส ภาพอ้างอิงเดินข้างคือ Guide อีกสองแผ่นใช้ Stand ส่วนภาพที่สองของชุดต่อสู้ใช้ช่อง 03–11 จากแผ่นเดิมตัดช่องว่างด้านบนเพื่ออ้างอิงท่า

<details>
<summary>คำสั่งร่วม</summary>

Image 1 is the exact approved model sheet. Reproduce the identical mature male warrior, imposing compact 3.15 heads tall INCLUDING his wing crown. Copy EXACT face and hair silhouette, dark low black brows, tiny narrow gold slits without whites, pressed straight mouth, wide angular jaw, brick red #ad4040 skin, no purple, no pink, no smiles. Short thick swept black hair, low winged antique gold crown set with a red ruby. Oversized heavy gold trimmed pauldrons, black and oxblood armor with red shield and golden book motif centered on chest, armored black boots with gold shins. Dark wine-red cape darker than skin. One dark brown book with a red wax seal and one straight sword with a gold hilt. Exactly two arms, two legs, no other weapons. Match the reference's 16 bit game pixel art, chunky stepped pixels, thick dark contours, cel-shaded, flat limited colors. Transparent background, no shadow, no ground, no labels, no borders or lines. Each pose MUST be fully separated with ample transparent gutters and padding on all sides. Entire crowns, boots, weapons and capes visible, no overlaps between sprites.

</details>

<details>
<summary>เดินข้าง</summary>

Create a SQUARE sprite atlas, exactly 2 columns and 2 rows, four equal-size full body sprites, two per row. A four keyframe WALK CYCLE moving to the RIGHT in right-facing SIDE PROFILE. His face, torso, boots all point to screen right. NEAR arm holds the book against his waist, FAR hand carries a sword pointing diagonally down and forward to the right. Cape trails behind to screen left, knee height. Maintain identical head, torso, arms, proportions, and angle in ALL FOUR. Only legs change, cape flutters slightly. TOP LEFT long walking stride, NEAR boot trailing far behind on tiptoe to left, far leg extended out in front with heel down at right. TOP RIGHT passing pose, NEAR leg bent and lifting behind, far leg straight planted under body. BOTTOM LEFT opposite long stride, NEAR leg extended out in front heel down at right, far boot trailing far behind on tiptoe to left. BOTTOM RIGHT opposite passing pose, NEAR leg straight planted beneath him, far leg bent and lifting behind. No running. Make walk clearly readable.

</details>

<details>
<summary>เดินแนวตั้ง</summary>

Square grid of FOUR full body sprites. TWO columns by TWO rows. TOP TWO figures are STRAIGHT FRONT VIEW walking toward viewer. Both hold book at screen left and sword pointing down to screen right, cape hangs behind. BOTTOM TWO figures are STRAIGHT BACK VIEW walking AWAY from viewer with BACK OF HEAD visible, NO FACE, cape covering back, book on screen right, sword down to screen left. Row one: first pose walking forward left of screen boot in front showing sole, right of screen boot lifted back. Second pose walking forward mid step feet passing. Row two: first pose stepping away, left of screen boot behind showing sole, right of screen boot further away. Second pose stepping away mid step feet passing. Shorten cape hem to reach just ABOVE KNEES, showing both legs below knees, feet directly under hips and close together. Identical height, same design, same scale, sword out to the side, feet clearly visible, all four walking naturally. No profile views.

</details>

<details>
<summary>ต่อสู้</summary>

Image 2 is a skeleton reference ONLY for poses and layout. Replace every character on it using ONLY the design, color, face, crown, hair, cape, boots, dark metal sword and pixel style of IMAGE 1. Keep sword and book on same sides as each corresponding pose in image 2. No purple skin, no bare feet. Make a SQUARE 3x3 game atlas of exactly NINE different full-body battle poses, all facing LEFT. Match the nine gestures of second image in reading order. Identical scale throughout, compact, wide planted stance. Top left extends book to left, sword lowered to right. Top center raises sword and book overhead windup. Top right thrusts sword straight LEFT, book raised on right. Middle left thrusts sword LEFT low with a gold spark at sword point. Middle center follows through sword swing with a bright yellow sweeping crescent trail from left across his waist to blade tip at right, other arm holding book behind. Middle right recovers, sword down to left, book on right. Bottom left hurt clutching chest with empty hand, sword down to right, no book. Bottom middle hit reaction recoiling and leaning back head tilted back, book low left sword down right. Bottom right recovering hunched, book at left, sword across knees. Maintain tight closed mouths, stern gold slit eyes. Keep figures distinct with clear space between them, no shared effects or ground. Pay attention to pose precision. Three sprites per row.

</details>
