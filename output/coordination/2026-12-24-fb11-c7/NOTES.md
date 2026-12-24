# FB11-C7 · พี่สาวคดียุ้งข้าว

[แผ่นเทียบ 1800 × 1240](comparison.png) แถวบนย่อแคนวาสทุกภาพด้วยสเกลเดียวกัน เทียบกับ Cupdealer และ Soup cook แถวล่างวาง C6 และ C7 บนพื้นเข้ม

## วัดจาก WebP ปลายทาง 1254 × 1254 px

| ภาพ | x ซ้าย–ขวา | y ยอดผม | y คาง | y ล่างสุด | สูง 1 หัว (px) | สูงภาพตัวละคร (px) | กว้าง (px) | จำนวนหัว | กว้าง / สูง |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| ยืน | 358–881 | 12 | 483 | 1239 | 472 | 1228 | 524 | 2.60 | 42.7% |
| ครึ่งตัว | 303–940 | 12 | 585 | 1253 | 574 | 1242 | 638 | 2.16 | 51.4% |
| ร้องไห้ | 376–883 | 11 | 480 | 1242 | 470 | 1232 | 508 | 2.62 | 41.2% |
| ตกใจ | 370–872 | 11 | 489 | 1241 | 479 | 1231 | 503 | 2.57 | 40.9% |

พิกัดเริ่มที่ 0 จากมุมซ้ายบน นับรวมพิกเซลต้นและปลาย ใช้กรอบ alpha ≥ 128 ครอบทั้งภาพ รวมผม ปิ่น มือ ผ้าคลุมและหาง วัดหัวจากยอดผมถึงขอบล่างของเส้นคางด้วยภาพขยาย ท่าร้องไห้คางติดกำปั้นและท่าตกใจคางติดคอ จึงอ่านเส้นด้วยตา คลาดเคลื่อนได้ประมาณ 2–3 px ภาพครึ่งตัววัดถึงขอบล่างตามกรอบ C6

- ทั้งตัวอยู่ในช่วง 2.4–2.7 หัว ความกว้างต่ำกว่า 55% ทุกท่า ครึ่งตัวอยู่ในช่วง 2.0–2.3 หัว
- ตรวจ WebP ที่ถอดรหัสแล้ว พบกลุ่มพิกเซลต่อเนื่องแบบ 8 ทิศเพียงกลุ่มเดียวต่อภาพ ทั้งที่ alpha > 0 และ alpha ≥ 128 มีขอบไล่ความโปร่งใส ขอบแคนวาสใสทั้งสี่ด้าน ยกเว้นชายผ้าตรงขอบล่างของครึ่งตัว
- เทียบกับ C6 ที่ 9bd4c175 และทรงผมก่อน C6 ที่ cb51e76c คงมวยต่ำ ปิ่นไม้ ปอยผม ผ้าคลุมและชุดปะ ท่ายืนและครึ่งตัวหันขวาซ้อนมือ ท่าร้องไห้กำมือใต้คาง ท่าตกใจยกฝ่ามือด้านขวาของภาพ สีเสื้อและผ้าปะสดขึ้นเล็กน้อย ตำแหน่งฝีเย็บต่างจาก C6 บางจุด
- ตรวจภาพนิ่งและขอบโปร่งใสเท่านั้น ยังไม่ได้ทดสอบในเกม

## ไฟล์ภาพตามลำดับตาราง

- `img/z2-events/soul-granary-sister-asia.webp`
- `img/z2-events/soul-granary-sister-asia-profile.webp`
- `img/soul-poses/soul-granary-sister-asia-cry-v1.webp`
- `img/soul-poses/soul-granary-sister-asia-scared-v1.webp`

## ImageGen

ใช้ ImageGen ในตัววาดภาพบนพื้นโปร่งใส จัดกรอบครึ่งตัวจากภาพยืนก่อนปรับความยาวหางเพื่อคงใบหน้าและมือ ใช้ FFmpeg และ cwebp จัดการ alpha ขนาด และรูปแบบไฟล์ตอนส่งออก

<details>
<summary>คำสั่งวาดที่ใช้กับภาพที่เลือก</summary>

**ร้องไห้ · อ้างอิงท่าก่อน C6, สีหน้า C6 และแบบชุด**

Use case: identity-preserve. Restore image 1 at high resolution as a clean square transparent game sprite. Image 1 is the STRICT TEMPLATE for all proportions and placement: preserve its anatomy, pose, exact head size and outline, torso length, clothing shape and tail. Chin 38 percent down canvas with both tiny fists directly below it. Keep original silhouette. Apply the detailed expressive crying face and beautiful game rendering of image 2 to this template, with image 3's clean polished shading, color palette and costume details. Closed eyes, mature wrinkles, mouth wide open wailing, two bright cyan tear streams. Compact wavy grey hair with a low bun and wooden pin sticking out to left, two thin side tendrils. Small ice blue hands. Frayed olive shawl, red ochre sleeves, tan stitches and patches, teal wrap skirt and striped gold hem. Crisp clean dark outlines. Restore entire curled ghost tail at bottom, tiny margins. No shadows or glow outside character, no effects. True transparency.

**ต้นแบบท่ายืน · อ้างอิงท่าร้องไห้กับภาพยืน**

Use case: identity-preserve. Edit image 1. Create the calm standing pose of that exact character at that exact scale. Lock image 1 proportions, head size, chin height 38% down canvas, shoulder width, torso length, skirt, patches, right-curling ghost tail and color palette. Only change her expression and posture. She straightens up, hands overlapped low at waist, gently smiling, no tears, relaxed eyebrows and pupil-less white eyes OPEN, looking toward the RIGHT with exactly the head turn, loving expression and folded hands shown in images 2 and 3. Keep her mature face, wrinkles, silvery dark hair tightly gathered in low bun, wooden pin sticking out left and two cheek tendrils. Keep head width equal to width of shawl at elbows as in image 1. Single centered full body 2.55 heads tall, compact. Square transparent game sprite, nearly full height with safe margins. Clean dark ink contours, same polished dimensional rendering. No shadows, no background, no text.

**ต้นแบบตกใจ · อ้างอิงท่ายืนและท่าตกใจเดิม**

Use case: identity-preserve. Edit sprite 1 into the alarmed pose shown in image 2. Her head is now slightly larger (15 percent taller and wider than image 1), making a compact chibi. 2.5 heads total height, CHIN at 40% from top. Face turned nearly front just like 2 with extremely wide round white eyes with tiny black pinpoint pupils, upturned worried brows, open screaming mouth. Raise her hand at viewer's right with all five fingers spread toward viewer, other hand closed against her chest. Gesture exactly like 2. Image 3 is for pose reference only. Preserve image 1's character design, wrinkles, dark silver low bun with two curls and wooden pin, colors, frayed shawl, stitched patches, muted red sleeves, teal skirt and gold stripes, pale curled ghost tail. Keep skirt compact. Same clean polished painterly game rendering with dark outlines. Centered complete figure top of hair to tip of tail with narrow safe margins on SQUARE transparent canvas, no shadow or haze, no extra items.

**ตกใจ · ปรับต้นแบบตามขนาดหัวท่าร้องไห้**

Use case: identity-preserve. Edit image 1: reduce her entire head including hair by just 12 percent relative to body, bringing chin up a little. Match the head and body proportions of image 2 exactly. Show a bit more of her shoulders and torso under the chin. Keep everything else identical to image 1 including her face looking straight ahead, frightened eyes, open mouth, raised hand with 5 splayed fingers on viewer's right and other hand clenched, clothes, patches, low bun and wooden pin, curled tail and art style. Single complete character, square transparent sprite, slim margin all around, very clean alpha. No added details.

**ครึ่งตัว · ใช้ท่าตกใจเป็นแม่แบบขนาดแล้วคืนท่ายืน**

Use case: identity-preserve. Use the FIRST image as a strict template for all body and head proportions. Preserve the EXACT size and placement of her head, shoulders, waist, hips and tail in image 1, chin 38% down canvas. Change just her gesture and expression into the calm happy pose of the second image. Three quarter view turned towards viewer's RIGHT, slightly worried brows, loving small closed smile, gentle open glowing white eyes with no pupils as in image 3, hands resting overlapped at waist like reference 2. Keep her compact swept back grey hair and bun with wooden pin. Same mature woman, icy pale blue skin, same wrinkles, frayed shawl, stitched patches, muted red sleeves, teal skirt with gold hem and curled ghost tail. Crisp dark outlines and clean painterly shading. Square transparent game sprite. Full character centered with narrow transparent margins, no drop shadow, no glow outside.

**ยืน · ปรับปลายหางจากภาพก่อนจัดกรอบครึ่งตัว**

Use case: precise-object-edit. Preserve this exact game sprite but make the curling blue wisp beneath the skirt a little shorter in height, about 75 percent as tall as it is now, still curling right. Do not change her head, pose, clothing, expression, shading, colors, outlines or any other detail. Single complete figure, centered, square, clean transparent background with small margins. No ground shadow, no glow.
</details>
