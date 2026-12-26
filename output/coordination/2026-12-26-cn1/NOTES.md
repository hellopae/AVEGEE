# CN1 · ภาพเต็มโรงอาหารโซน 3 และ 4 · 26 ธ.ค. 2569

ฐาน AVEGEE `5e5de883` · ขั้น A ข้อ 1–4 · รอคุณเป้ตรวจภาพ

[เทียบภาพเต็มจากซ้ายไปขวา โซน 2 | 3 | 4](compare.png) ขนาด 4992×936 พิกเซล

เปิดภาพแยกสำหรับตรวจ [โซน 3 ปราสาทหิมะ](../../review/2026-12-26-cn1/interior-west-v1.webp) และ [โซน 4 ไซเบอร์นรก](../../review/2026-12-26-cn1/interior-cyberhell-v1.webp)

## สิ่งที่ต่างจากโซน 2

- **West** ใช้หลังคาหินชนวน ไม้เข้ม ฐานหิน ธงน้ำเงิน และโคมสีอุ่น ขอบหิมะกับน้ำแข็งย้อยทำให้แนวราวและชายคาไม่เรียบ ยอดเสาราวทรงเหลี่ยมกว้างขึ้นและเสาครัวมีธงทับด้านหน้า พื้นไม้ไม่มีแถบสะท้อนแสงโคม
- **Cyberhell** ใช้หินดำและโลหะ แผงวงจรม่วงฟ้าอยู่ตามราว เสา และคาน ลาวาอยู่ในฉากหลัง ราวทึบขึ้น พื้นและบันไดเปลี่ยนเป็นแผ่นหิน โคมข้างบันไดเปลี่ยนขนาดและสี
- ทั้งสองภาพคงครัวด้านหลัง แนวเคาน์เตอร์เฉียง โต๊ะเตรียมอาหารฝั่งขวา พื้นกลางโล่ง และบันไดลงขวาล่าง จุดที่ควรดูตอนทำชิ้นบังคือขอบหิมะและฐานเสาครัวซ้ายซึ่งยื่นลงมาอีกประมาณ 5–7 พิกเซล

ตำแหน่งโดยประมาณบน WebP 1664×936 อ่านจากแนวขอบในภาพและค่าความสว่างตามแนวตั้งที่ x เดียวกัน วัดจากซ้ายบน หน่วยเป็นพิกเซล ค่า y เพิ่มลงล่าง ตัวเลขในวงเล็บคือระยะเทียบโซน 2

| จุดสังเกต | x | y โซน 2 | y โซน 3 | y โซน 4 |
|---|---:|---:|---:|---:|
| ขาล่างซ้ายของเคาน์เตอร์ | 643 | 393 | 395 (+2) | 396 (+3) |
| ฐานเสาที่เคาน์เตอร์ฝั่งซ้าย | 710 | 412 | 419 (+7) | 417 (+5) |
| ฐานเสาที่เคาน์เตอร์ฝั่งขวา | 1125 | 550 | 555 (+5) | 553 (+3) |
| ขาล่างขวาของเคาน์เตอร์ | 1220 | 581 | 582 (+1) | 585 (+4) |
| ก้นถังหน้าโต๊ะเตรียมอาหาร | 1368 | 542 | 543 (+1) | 542 (0) |
| ขอบบนราวหน้า รวมแนวหิมะ | 400 | 611 | 608 (−3) | 610 (−1) |
| ขอบขั้นบนสุด ช่วงกลาง | 1300 | 744 | 746 (+2) | 744 (0) |
| ขอบขั้นบนสุด ช่วงขวา | 1380 | 702 | 704 (+2) | 702 (0) |

## ต้นฉบับและการตรวจไฟล์

ใช้ Codex ImageGen ในตัว 2 จาก 8 ครั้ง ทำทีละโซน เก็บ [PNG โซน 3](interior-west-v1.png) และ [PNG โซน 4](interior-cyberhell-v1.png) ขนาด 1672×941 ตามที่ได้รับ แปลงเต็มกรอบด้วย `cwebp -resize 1664 936 -q 94 -m 6 -sharp_yuv` ไม่มีการครอป

- ไฟล์เกม [interior-west-v1.webp](../../../img/food-art/interior-west-v1.webp) และ [interior-cyberhell-v1.webp](../../../img/food-art/interior-cyberhell-v1.webp) เป็นภาพนิ่งเฟรมเดียว ไม่มีช่องโปร่งใส ตรวจโครงสร้างด้วย `webpinfo` และถอดรหัสด้วย FFmpeg
- เทียบ RGB ทุกแถวของแต่ละช่องใน `compare.png` กับ WebP ที่ถอดรหัสด้วย FFmpeg ได้ภาพตรงกันตามลำดับ 2 | 3 | 4
- ตรวจภาพเต็มด้วยตา ไม่พบคน ตัวหนังสือ โลโก้ ของลอยบนทางเดิน แสงจ้าบนพื้น หรือกลุ่มเปลวไฟและควัน เตามีถ่านแดงเล็กน้อย
- ยังไม่ได้ตัดชิ้นบังหรือแก้โค้ด พิกัดข้างต้นใช้ตรวจภาพเท่านั้น การทดสอบการเดิน การบัง แสงเคลื่อนไหว ลูกทีมเข้าออก การเปิด `?blockout=1` ตรวจ 404/error และชุดทดสอบเกมอยู่ในขั้น B หลังอนุมัติภาพ

<details>
<summary>ภาพอ้างอิงและคำสั่ง ImageGen ที่ใช้จริง</summary>

แต่ละครั้งส่งภาพตามลำดับ `img/food-art/interior-asia-v1.webp`, `img/rooms-wide/{zone}-sala.webp`, `img/rooms-wide/{zone}-tarang.webp`, `img/tea-{zone}-recovery.webp` โดยแทน `{zone}` ด้วย `west` หรือ `cyberhell` ใช้ข้อความส่วนต้น ตามด้วยข้อความเฉพาะโซน แล้วปิดด้วยส่วนท้าย

**ส่วนต้น**

```text
Use case: precise-object-edit. AVEGEE 2D RPG background plate, one full bleed 16:9 landscape image, 1664x936.
EDIT IMAGE 1 IN PLACE. Keep the camera, crop, perspective, scale and all gameplay silhouettes of the first image exactly registered. Retexture its architecture and replace its distant scenery. Images 2, 3 and 4 are ONLY for the new world's palette, materials and art style. Ignore their layout and light effects. Do not recenter or zoom.
Trace image 1's raised terrace, including the foreground railing and all posts. Keep the same broad empty floor, the identical open stairs descending out of frame at bottom RIGHT, the same cropped sloping roof over the rear kitchen, the same diagonal counter with neatly arranged appetizing dishes, stone stove under an iron pot, shelves, utensils, right prep bench and barrels in their exact places. At final resolution the counter feet run from (640,390) to (1225,578), column bases at (522,356), (710,413), (1123,551), (1468,588), top stair opening between (1186,793) and (1437,691). These are invisible alignment guides.
```

**โซน 3**

```text
ZONE 3. A cozy snowbound western mountain castle canteen, Nordic dark oak beams and blue-grey stone with subtle carved knotwork and aged brass bindings. Straight steep slate-shingle eaves with thick soft snow caps and small icicles, replacing the Asian roof styling. Deep royal blue hanging banners with simple fine gold borders on the kitchen beams, wrought iron lanterns with softly tinted amber glass. Warm walnut and copper kitchen, crockery, bread and stews. Snow resting along dark carved timber rails. Dry brown wood plank deck. In the open left background, pale icy cliffs, distant medieval castle towers and arched bridge across a deep wintry gorge, snowy pines, cold blue daylight. Contrast cold landscape with a sheltered warm kitchen.
```

**โซน 4**

```text
ZONE 4. Cyberhell canteen on a black basalt platform over an abyss. Replace the red and wood architecture with carved black volcanic stone and intricately engineered gunmetal cladding with fine antique gold edge details, inky blue-black segmented roof with elegant angular eaves. Thin luminous cyan and amethyst circuit-board traces inset into the solid rail panels, columns and kitchen fascia, restrained violet and blue electric glass lanterns. Lively contrast of warm delicious dishes in brass bowls and dark dimensional cabinetry with industrial kitchen details. Broad matte slate blue-grey stone floor tiles with delicate dark seams and subdued natural weathering, entirely unlit by neon. Same clearly legible stair treads in dark stone. In the open left background a distant volcanic canyon of dark jagged rock spires and gothic mechanical citadels with suspended chains and bridges, thin orange lava rivers and lava falls FAR away fading into a purple dusk haze.
```

**ส่วนท้าย**

```text
Match the crisp, richly hand-painted fantasy game illustration with confident fine dark edges, dimensional material shading and clear silhouette separation. Keep inviting food detail. Leave the walking floor clear and matte with quiet midtones and soft contact shadows. NO bright pools, streaks, reflections, or glow on the floor. NO flames, fire effects, steam, smoke, sparks or particles anywhere. Stove opening shows only faint dull red coals. No people, creatures, lettering, numbers, logos, signage, UI, watermarks, floating objects, loose items on the floor or additional furniture.
```

</details>
