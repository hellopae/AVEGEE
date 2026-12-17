# AN07 · ท่ายืนรอรอบ 2 · 17 ธ.ค. 2569

วาดครบ 5 ตัว รวม 20 เฟรม ไม่มีตัวที่ข้าม ทั้งห้าชุดมี `attack.webp` เดิมและยังไม่มี idle ในโฟลเดอร์หรือทะเบียน งานนี้ส่งภาพและข้อมูลสำหรับใบ W เท่านั้น

[ภาพเทียบทุกเฟรม](contact-sheet.jpg) · [ข้อมูลชีตและเวลาวน](records.json)

| ตัวละคร | ชีตสำหรับเกม | ภาพเคลื่อนไหว | จุดสังเกต |
|---|---|---|---|
| หงอคง | [boss-wukong-asia](../../../img/foe-combat-v1/boss-wukong-asia/idle.webp) | [GIF](boss-wukong-asia-idle.gif) | ไหล่และกระบองยกเล็กน้อย ปลายหางกระดก |
| ริวจิน | [boss-ryujin-asia](../../../img/foe-combat-v1/boss-ryujin-asia/idle.webp) | [GIF](boss-ryujin-asia-idle.gif) | เชิดหัว หนวดและไข่มุกขยับเหนือฐานน้ำ |
| ยอร์มุนกันดร์ | [boss-jormungandr-west](../../../img/foe-combat-v1/boss-jormungandr-west/idle.webp) | [GIF](boss-jormungandr-west-idle.gif) | ยืดคอและแลบลิ้น ขนดล่างอยู่กับที่ |
| ลูแปง | [char-lupin](../../../img/foe-combat-v1/char-lupin/idle.webp) | [GIF](char-lupin-idle.gif) | กำหมัดขยับขึ้น ชายเสื้อเปิดเล็กน้อย มืออีกข้างถือหน้ากาก |
| HOME-67 | [home67](../../../img/guide-combat-v1/home67/idle.webp) | [GIF](home67-idle.gif) | ยกแผ่นข้อมูลและกะพริบตาในเฟรม 2 |

## การใช้ร่วมกับร่างอัญเชิญ

- หงอคง ริวจิน ยอร์มุนกันดร์ และลูแปงใช้ชีตศัตรูร่วมได้ตามคู่คีย์ใน [summon-motion.js](../../../src/summon-motion.js#L9-L15) ทั้งสี่ชีตหันซ้าย ใช้ `face=1` ฝั่งศัตรูตาม [foe-combat.js](../../../src/foe-combat.js#L80-L82) และพลิกแนวนอนด้วย `face=-1` เมื่อเรียกมาฝั่งเรา ไม่มีชีตซ้ำในโฟลเดอร์ summon
- HOME-67 หันขวา ใช้ `face=1` และคีย์ `guide:home67` ตาม [boss-guides.js](../../../src/boss-guides.js#L74) กับชุดโจมตีเดิม
- ภาพเทียบเรียงจากภาพยืนฝั่งเนื้อเรื่องที่ปรับทิศและขนาดให้เทียบกันได้ ตามด้วย attack 0 และ idle 0–3 ขีดฟ้าแสดง anchor ภาพยืนสามแถวแรกพลิกในภาพเทียบเท่านั้น
- **จุดที่ต้องดูในเกม** ภาพยืนดิบยอร์มุนกันดร์หันขวา แต่ [foeNeedsMirror](../../../src/battle-facing.js#L114-L120) คืนค่า false เมื่อใช้ภาพนี้ หากเกมสลับกลับไปภาพยืนอาจเห็นตัวหันกลับด้าน ชีต idle คงทิศซ้ายตาม attack ส่วนริวจินวางกรงเล็บลงและลูแปงเก็บหน้ากากไว้ที่เอวตามท่าพร้อมสู้ ภาพอัญเชิญเดิมสองตัวนี้ใช้ท่าต่างกัน ควรดูรอยต่อ สเกล และการพลิกภาพตอนเชื่อมจริง

## ผลวัดจาก WebP

ทุกไฟล์เป็น RGBA ขนาด 2048 × 512 px แถวเดียว 4 ช่อง ช่องละ 512 × 512 px ยึดตำแหน่ง (256, 484) และคง `bodyHeight` ของ attack เดิม สามตัวแรกมีช่อง attack 576 × 512 px จึงเทียบรอบแกนกลางโดยหัก 32 px จากพิกัด x ของ attack เดิม ขนาดตัวคงเดิม

| ตัว | bodyHeight | สูง attack 0 | สูง idle 0 / 1 / 2 / 3 | ฐาน y ทุกเฟรม | ระยะต่างฐาน x เฟรม 0 | ขอบใสต่ำสุด |
|---|---:|---:|---|---:|---:|---:|
| หงอคง | 366 | 365 | 365 / 368 / 368 / 366 | 483 | 0.5 | 28 |
| ริวจิน | 370 | 370 | 370 / 376 / 382 / 373 | 484 | 1.5 | 27 |
| ยอร์มุนกันดร์ | 404 | 402 | 402 / 407 / 414 / 404 | 483 | 1.5 | 29 |
| ลูแปง | 400 | 400 | 400 / 402 / 404 / 401 | 484 | 0 | 28 |
| HOME-67 | 408 | 408 | 408 / 411 / 411 / 410 | 484 | 0 | 27 |

วัดเป็น px ด้วยกรอบ alpha > 40 ฐาน y คือขอบล่างแบบไม่รวมปลาย ฐาน x คือกึ่งกลางขอบซ้ายขวาในแถบล่าง 20 px ของกรอบ ขอบใสนับถึงพิกเซลแรกที่ alpha > 0 ทุกด้านทุกช่อง ค่า bodyHeight เป็นค่าจากทะเบียน จึงอาจต่างจากความสูงของพิกเซลที่วัดได้

ตรวจไฟล์ด้วย webpinfo และ dwebp ตรวจ GIF ด้วย ffprobe ทุกชุดวน 0 → 1 → 2 → 3 → 0 ครบ 4 เฟรม ระยะเวลาตรงกับ records.json สี่ชุดแรกใช้เวลา 1,230 ms ตาม mob-pret ส่วน HOME-67 ใช้ 1,160 ms เพื่อลดเวลาหลับตาเหลือ 140 ms ตรวจรอยต่อ 3 → 0 และทดสอบ poseRecord / poseFrame กับข้อมูลที่รวมในหน่วยความจำเท่านั้น ยังไม่ได้ลงทะเบียนหรือทดสอบในฉากเกม

## ภาพอ้างอิง

วาดด้วย ImageGen ในตัว 5 ครั้ง ครั้งละ 4 เฟรม ใช้ attack เฟรม 0 และภาพยืนของตัวนั้นทุกครั้ง จากนั้นแยกช่อง จัดฐาน เก็บขอบ alpha และจัดแถวเป็น WebP

- ภาพยืน [หงอคง](../../../img/z2-events/boss-wukong-asia.webp) · [ริวจิน](../../../img/z2-events/boss-ryujin-asia.webp) · [ยอร์มุนกันดร์](../../../img/z3-events/boss-jormungandr-west.webp) · [ลูแปง](../../../img/z4-events/char-lupin.webp) · [HOME-67](../../../img/z3-events/char-home67.webp)
- ภาพอัญเชิญเพิ่มเติม [ริวจิน](../../../img/summon/battle-ryujin.webp) · [ยอร์มุนกันดร์](../../../img/summon/battle-jormungandr.webp) · [ลูแปง](../../../img/summon/battle-lupin.webp)
- ทุกครั้งแนบแผ่นรวมต้นแบบ SD และ idle ตามรายงาน Astra หัวข้อ 12 สำหรับ AN07 ได้แก่ เหลียนกัง เอียร์ลิน ลูแปง กุมารทอง และชีต mob-pret, mob-pret2, boon-idle, taan-idle, zone-boss-v2 โซนไทย

<details>
<summary>พรอมป์ ImageGen ทั้งห้าชุด</summary>

ใช้ข้อความร่วมด้านล่าง แทน `{character}` ตามรายชื่อ และแทน `{alternate}` ด้วย ` Image 3 = alternate standing reference only.` เฉพาะริวจิน ยอร์มุนกันดร์ และลูแปง อีกสองตัวเว้นว่าง

Use case: identity-preserve. Produce production 2D game idle animation cels, square transparent PNG sprite sheet, precisely 2 columns x 2 rows. Four near-identical, separately isolated full bodies of ONE character. Image 1 = exact master sprite and required pose, facing, details, scale and proportions to duplicate for all four. Image 2 = standing identity reference only.{alternate} Final two images = style samples only for SD linework and gentle idle timing, never depict those other characters. {character} Read row-major: top left neutral exactly image 1, top right half inhale, bottom left full inhale, bottom right relaxing halfway to neutral. Extremely subtle loop. Same facial structure, eyes, lighting, palette, number of limbs, crisp dark ink contours and fine hand shaded highlights throughout. Lock the feet or coiled base, same horizontal registration. No stepping, no attacking. Each complete figure is centered in its own equal quadrant and fills 84% of quadrant height with generous transparent gutters, no overlap. Nothing clipped. True transparent background, no lettering, no grid lines, no labels, no backdrop, no shadow, no FX or particles. 

- **Wukong** LEFT-facing original monkey warrior, red scarf and red gold lamellar armor, golden circlet, spiky tawny fur, one curled brown tail on screen right. Keep the single straight red gold staff lying diagonally behind shoulders, low at screen left high at screen right, just like image 1. Slight tail tip flick up as shoulders lift 2%, scarf hem stirs.
- **Ryujin** LEFT-facing original green eastern water dragon, cream mane, gold antlers, jade scales, a single white pearl suspended at chin, tail up at right, three visible sets of grounded talons in the same shallow low blue wave as image 1. Head lifts 2% on inhale, pearl and whisker sway gently. Hold water footprint stationary.
- **Jormungandr** LEFT-facing original dark teal coiled sea serpent with orange eye, dark spiny crest, ivory belly plates and fangs. Maintain same open jaw, single coiled resting base and scale pattern of image 1. Neck lifts 2% on inhale, slender forked dark tongue slowly flicks a little further out and back, free tail tip stirs. No water.
- **Lupin** LEFT-facing original purple haired rogue, unruly locks with lavender forelock, amethyst eyes, slight smirk, dark violet belted leather coat, boots, gold buckles. Keep the SAME single faceted purple half mask tucked at his screen RIGHT hip, opposite fist up at screen left. Shoulders lift 2%, fist rises slightly, coat hem stirs.
- **HOME-67** RIGHT-facing bespectacled young adult scholar in a violet peaked cap with blue band and gold button, short brown hair, gold trimmed long lavender coat over navy uniform and brown boots, satchel at right. Keep BOTH hands on the single glowing purple rectangular star chart tablet as image 1. Slight inhale, lifts tablet a little to read, eyelids lower in third cel then reopen.

</details>
