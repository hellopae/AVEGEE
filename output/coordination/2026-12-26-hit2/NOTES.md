# HIT2-FX · หมัดและกรงเล็บ

[เทียบทุกเฟรมกับเอฟเฟกต์เดิม](sheet.jpg) · [หมัดบนสองฉาก](mock-punch.jpg) · [กรงเล็บทั้งสองสีบนสองฉาก](mock-claw.jpg)

## ไฟล์ส่งมอบ

ไฟล์อยู่ใน `img/fx/` ทั้งหมดเป็น WebP ภาพนิ่ง RGB พื้นดำ ไม่มี alpha อ่านแผ่นเฟรมจากซ้ายไปขวา ช่องละ 512 × 512 จุดอ้างอิงในแต่ละช่องคือ (256, 256) สำหรับ streaks ใช้กึ่งกลาง (512, 256)

| ไฟล์ | พิกเซล | เฟรม | ไบต์ | ขอบดำแคบสุดต่อเฟรม (px) |
|---|---:|---:|---:|---|
| fx-punch-impact.webp | 2048 × 512 | 4 | 147,600 | 160 / 40 / 32 / 32 |
| fx-punch-shock.webp | 512 × 512 | 1 | 20,132 | 32 |
| fx-punch-streaks.webp | 1024 × 512 | 1 | 47,432 | 69 |
| fx-claw-rake.webp | 2048 × 512 | 4 | 204,988 | 47 / 45 / 31 / 32 |
| fx-claw-rake-jade.webp | 2048 × 512 | 4 | 206,972 | 44 / 44 / 32 / 32 |
| **รวม** | | **14** | **627,124** | **ต่ำสุด 31 px** |

## วิธีทำ

ใช้ ImageGen ในตัวสร้างต้นฉบับ 4 ภาพ แล้วจัดเฟรมและปรับสีในพื้นที่ทำงานด้วย C++ และ libpng สุ่มตัวอย่างย่อย 3 × 3 จุดต่อพิกเซล ลดสัญญาณรบกวนใกล้ดำ และค่อย ๆ ลดแสงก่อนถึงขอบช่อง เข้ารหัสด้วย `cwebp -m 6 -q 100 -sharp_yuv` ซึ่งยังเป็นการบีบอัดแบบสูญเสียข้อมูล

- **หมัด** แยกภาพ 2 × 2 ตามลำดับบนซ้าย บนขวา ล่างซ้าย ล่างขวา จัดจุดปะทะไว้กลางช่องโดยไม่เลื่อนตามจุดที่สว่างที่สุด ปรับสีทองและเก็บปลายพัดให้ค่อย ๆ จางไปทางขวา F1 อัดแน่นในวงเล็ก F2 ระเบิดไปขวา F3 พัดเปิดกว้างและกลางกลวง F4 เหลือริ้วกับสะเก็ด วงอากาศฟ้าและเส้นความเร็วสีทองเป็นคนละชั้นภาพ
- **กรงเล็บ** คัดสี่รอยหลักจากต้นฉบับเดียว ตัดรอยจางส่วนเกินออกตามแนวโค้ง ใช้แนวขวาบนไปซ้ายล่างกำหนดระยะเปิดรอย F1 ให้หัวรอยสว่างเหลื่อมกัน F2 เปิดเต็มแนว F3 ขยายรอบจุดเดิม 6% พร้อมเพิ่มริ้วขอบและลดแกนขาว F4 เหลือถ่านและควันบาง ๆ รุ่นหยกแยกสีขอบแดงเป็นหยก ช่วงส้มเป็นทอง และคงแสงขาว ใช้พิกัดและจังหวะเดียวกันทั้งสองชุด

## ตรวจไฟล์ที่ถอดรหัสแล้ว

- เปิด WebP ทั้งห้าด้วย Pillow แยกช่องด้วย NumPy ตรวจขนาด โหมดสี จำนวนช่อง และผลรวมขนาดไฟล์ เทียบเพดาน 700,000 ไบต์
- วัดค่าต่ำสุดและสูงสุดของ RGB ที่แถวบน ล่าง หลักซ้าย ขวา รวมขอบภายในแผ่นทั้ง 14 ช่อง ได้ **(0, 0, 0) ถึง (0, 0, 0)** ทุกช่อง ระยะในตารางวัดจากขอบที่ใกล้ที่สุดถึงพิกเซลแรกที่มีช่องสีใด ๆ มากกว่า 0
- หมัด F1–F4 มีผลรวม RGB ในครึ่งขวาคิดเป็น 60.2%, 78.7%, 77.2%, 67.1% ตามลำดับ พิกเซลกลาง F1–F2 เป็นขาว (255, 255, 255) และ F3–F4 เป็นดำ (0, 0, 0)
- แนวทแยงซ้ายบนถึงขวาล่างตัดแกนสว่างได้สี่กลุ่มใน F2 และ F3 ทั้งสองสี ใช้ G > 132 สำหรับแดง และ R > 132 สำหรับหยก แยกกลุ่มเมื่อระยะระหว่างจุดเกิน 14 px ตรวจภาพทุกเฟรมซ้ำด้วยตา
- นับพื้นที่ที่มีค่าสีสูงสุดเกิน 48 พบว่า F3 กว้างสุดทั้งสามแผ่น หมัด 55,263 px กรงเล็บแดง 73,824 px และหยก 71,007 px

## วิธีดูภาพประกอบ

`sheet.jpg` วางภาพใหม่ทุกเฟรมบนพื้นดำ พร้อม `fx-club-impact` และ `fx-slash-impact-white` ด้านล่าง ภาพ JPG ใช้ดูทรงและสี ค่าขอบดำวัดจาก WebP โดยตรง

ภาพ mock ใช้ Cairo ซ้อน WebP ด้วย Screen บนฉากจริงตาม `battleBackground` และ `themeBackground` โดยคงจุดปะทะไว้ที่อกศัตรู เฟรมหลักกว้างและสูง 350 px เทียบความสูงตัวละครที่มองเห็นประมาณ 281–284 px หรือ 1.23–1.25 เท่า

| โซน | ฉาก | ศัตรู |
|---|---|---|
| 2 | `img/theme-v4/arena-asia.webp` | `img/Asia/zone-boss-asia.webp` เหลียนกัง |
| 4 | `img/theme-v4/arena-cyberhell.webp` | `img/CyberHell/zone-boss-cyberhell.webp` อาร์คอน-ศูนย์ |

ในภาพหมัดซ้อนวงอากาศและเส้นความเร็วก่อนวางเฟรมหลัก วงขยายจาก 178 ถึง 391 px เส้นกว้าง 331 px เคลื่อนจากด้านซ้ายไปทางขวา ลดความเข้มทั้งสองชั้นตอนสลาย ภาพกรงเล็บแสดงสีแดงก่อน แล้วต่อด้วยหยก–ทอง ครบ F1–F4 บนแต่ละฉาก

ภาพเหล่านี้เป็นภาพจำลองการซ้อนแสง ยังไม่ได้ต่อเข้าเกมหรือทดสอบจังหวะเล่นจริงในโหมด `lighter` ของเกม งานเชื่อมต่อเป็นของ Toby

<details>
<summary>พรอมป์ต์ต้นฉบับ ImageGen ทั้งสี่ภาพ</summary>

### Punch impact

Use case: stylized-concept. Square game VFX flipbook atlas on pure pitch BLACK, exact 2x2 layout, FOUR equal SQUARE quadrants with NO grid lines, no borders, no text. Each quadrant shows a consecutive moment of ONE directional explosive PUNCH impact, like a pressure wave blasting to the RIGHT. High-end hand-painted fantasy action RPG additive light sprites, extremely fine torn liquid light filaments, concentrated brilliant white-hot highlights, pale champagne gold edges, flying incandescent shards, high contrast luminous bloom. In each cell the tiny contact origin is exactly at its CENTER and a thin elliptical rim of white compressed air stands vertically about it. An invisible fist hits from the left, INSTANTLY blasting a flared turbulent FAN to the RIGHT, rightward expanding like high speed photography of a bullet exiting water. Keep the left half mostly empty except for short recoil curls and a few little back-sparks. Wider at RIGHT end. All four images entirely contained with generous pure black outer margins and black separation.
Top left: first contact, compact small dazzling white squeeze with a delicate compressed vertical oval pressure ripple, occupies only 30 percent of cell height.
Top right: peak violent dense blasting burst, bulging vertical shockwave at center, bright white hot heart ripping open to the RIGHT into many ragged, sharp, curling pale gold luminous jets, fine threads and bright fast sparks, a short thick broad fan. Fills 68 percent cell height.
Bottom left: SAME impact one instant later: widest open blast, now 83 percent cell height, center opening up hollow and dark, shockwave peeling apart, bright torn gold wisps and pieces flying out toward the right.
Bottom right: final dissipation of that blast, only thin separated trailing wisps and scattered gold glitter moving right in the same fan, center dark.
No star shapes, no geometric rays, no outlines, no flat areas, no objects or body parts, no fireball, no smoke background. Keep each effect well inside its own black square.

### Claw rake

Use case: stylized-concept. A single square game VFX texture isolated on perfect pitch black. One dragon rake attack made of EXACTLY FOUR distinct long parallel and separated claw slash trails in one tight grouping, slashing diagonally from the UPPER RIGHT toward LOWER LEFT. All four streaks arc in the same direction with elegant sweeping curvature like four slightly bowed scimitar cuts. Sharp tapered points at BOTH ends, varied lengths and thicknesses, two long inner streaks and two shorter outer streaks. All four separate slashes must be legible with black space between them. Extremely bright white-hot slender cores, rich incandescent orange and fierce deep scarlet ragged torn edges, licking red wisps of flame tearing off each ribbon of light, flying slivers and bright tiny ember sparks scattering along their length. Painterly kinetic energy with fine shredded fibrous plasma detail, deep red bloom. Premium hand-painted fantasy action RPG hit sprite for additive blending. High contrast elegant savage gesture. Center the whole group in frame with even black margins and contain all tips and sparks within the central 84 percent of the square. No solid objects, NO actual claws, NO dragon or body parts, no blood, no surface, no logo, no cartoon, no outlines, no typography, no stars, no flat graphic bands. Only the four incandescent rake marks.

### Punch shock

Use case: stylized-concept. A single airy sonic pressure ring game VFX sprite, isolated in pure pitch black. A very thin ring of distorted translucent compressed air seen in strong perspective from the SIDE, forming a TALL upright narrow vertical ellipse, height twice its width, centered in square image. A punch of wind just rushed from left to RIGHT through the oval, leaving a few delicate wisps streaming off to the right. Uneven organic rim of luminous icy silver-white light with pale sky blue falloff, interrupted wispy highlights, like filaments of light tracing transparent high speed turbulent vapor, a few pinprick flecks. One side brighter, the other much thinner and fragmented. Pure black empty center, plenty of negative space, airy, subtle and dynamic. Hand-painted high-end fantasy action RPG effect for additive blending. No solid material or object, no portal, no hard geometric outline, no horizontal lens flare, no energy beam, no text. Entire ring and all wisps fully in frame with generous 10 percent pure black padding on every side.

### Punch streaks

Use case: stylized-concept. Wide landscape 2:1 game VFX sprite on pure pitch black. A single narrow fan of lightning-fast thin glowing speed streaks shooting horizontally LEFT TO RIGHT. Many fine long tapered filaments of light, varied lengths, very bright white gold needle heads on the RIGHT scattered at different distances, beautiful long hairline fading tails on the LEFT. A few tiny luminous spark fragments. Tails grouped closely on LEFT and bright tips slightly spread towards the RIGHT like a narrow fan. Subtle organic rippling, a couple ragged edges torn by wind shear, as if a high speed punch is driving these luminous particles through the air. Delicate hand-painted high-end fantasy action RPG effect, additive blend. Black negative space between lines, elegant but explosive luminous energy, warm champagne pale gold glows and hot white cores. No thick beams or solid shapes, no outlines, no objects or figures, no starbursts, no focal flare, no typography. Keep ALL streaks and particles fully contained in the middle 85% width and middle 60% height with generous completely black padding on all four sides.

</details>
