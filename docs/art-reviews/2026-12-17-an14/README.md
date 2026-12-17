# AN14 · ท่ายืนรอของบอตและบั๊กชายแดน 3 → 4

[เทียบภาพยืน เฟรมแรกของ attack และ idle 0–3](contact-sheet.jpg) · [ข้อมูลสำหรับลงทะเบียน](records.json)

| ตัวละคร | ภาพยืน | ชีต 4 เฟรม | ตัวอย่าง | เวลาแต่ละเฟรม (ms) |
|---|---|---|---|---|
| บอต | [mob-bot](../../../img/mob-bot.webp) | [idle.webp](../../../img/foe-combat-v1/mob-bot/idle.webp) | [GIF](mob-bot-idle.gif) | 420 / 260 / 180 / 280 |
| บั๊ก | [mob-bug](../../../img/mob-bug.webp) | [idle.webp](../../../img/foe-combat-v1/mob-bug/idle.webp) | [GIF](mob-bug-idle.gif) | 350 / 260 / 340 / 280 |

ทำครบสองตัว ไม่มีตัวข้าม ทั้งสองชุดยังไม่มี idle ก่อนเริ่มงาน ใช้ภาพยืนจาก `enemyArt(key, 'west')` ตามเส้นทางชายแดน ส่วนชื่อที่ลงท้ายด้วย `-cyberhell` เป็นชุดโซน 4 ของ AN13

## การวางภาพ

- WebP RGBA แบบ lossless ขนาด 2048×512 px เรียงซ้ายไปขวา 4×1 ช่องละ 512×512 px หันซ้าย `face=1` ฐาน [256, 484] วน 0 → 1 → 2 → 3 → 0 ไม่มีเฟรมกระทบ
- บอตยกก้ามและหรี่ตาชั่วครู่ จึงลดเวลาค้างเฟรม 2 เหลือ 180 ms บั๊กยกหัว กางหนวดและเพิ่มแสงตาตามจังหวะ idle ของ `mob-pret`
- บั๊กมีช่อง attack กว้าง 576 px ฐาน [288, 484] ใช้พื้นที่กลาง 512 px ของเฟรม 0 เป็นภาพเทียบ ตัดเฉพาะขอบใสซ้ายขวาด้านละ 32 px โดยไม่ย่อภาพหรือแก้ชีตเดิม
- ภาพเทียบปรับภาพยืนตาม `bodyHeight` ของ attack แล้วแสดงทุกช่องที่สเกลเดียวกัน เส้นแนวนอนคือฐานและขีดกลางคือจุดยึด

## ผลตรวจไฟล์

| ตัวละคร | bodyHeight | กรอบ attack 0 และ idle 0 (x, y, กว้าง, สูง) | สูงเฟรม 0–3 (px) | ความสูงเฟรม 0 เทียบ bodyHeight |
|---|---:|---|---|---:|
| บอต | 360 | 81, 128, 350, 356 | 356 / 361 / 373 / 360 | −1.11% |
| บั๊ก | 328 | 79, 156, 354, 328 | 328 / 331 / 335 / 331 | 0% |

- ตรวจทั้ง alpha > 0 และ > 40 ครบ 8 ช่อง พบตัวภาพต่อเนื่องหนึ่งชิ้นต่อช่อง ฐาน Y=484 ตลอด ขอบใสต่ำสุด 28 px กรอบเฟรมแรกตรงกับ attack เมื่อเทียบที่จุดยึดเดียวกัน
- ตรวจ GIF 512×512 ทั้งสองไฟล์ มี 4 เฟรม วนซ้ำต่อเนื่อง เวลาและลำดับตรงกับชีตและ records ตรวจความต่อเนื่องตอน 3 → 0 จากสัดส่วนพื้นที่เงาร่างซ้อนกันต่อพื้นที่รวมที่ alpha > 40 ได้ 87.0% และ 93.2% ตามลำดับ ใกล้กับช่วงอื่นในลูป
- `python3 scripts/add-foe-combat.py --check` พบทั้งสองคีย์ ทดสอบด้วย Node โดยส่ง records ในหน่วยความจำให้ `resolveFoePose` เลือกภาพชายแดนและแยกจากชุดไซเบอร์ ตรวจ `foeAtlasFace` และ `poseFrame` สองรอบต่อตัว
- จุดที่ต้องดูในเกมเมื่อเชื่อมงาน W คือจังหวะเปลี่ยนจากภาพยืนนิ่งเป็น idle โดยเฉพาะก้ามบอตที่ใช้ทรงเดียวกับ attack และปลายขาบั๊กที่ต่างเล็กน้อยจากภาพยืน ยังไม่ได้แก้ manifest หรือทดลองในฉากต่อสู้จริง

## ภาพอ้างอิงและคำสั่งวาด

ใช้ ImageGen ในตัวครั้งละหนึ่งตัว รวมสองภาพ จัดช่องจาก 2×2 เป็นแถวเดียวหลังวาด แนบภาพตามลำดับเดียวกันทั้งสองครั้ง

1. เฟรม 0 ของ `img/foe-combat-v1/<stem>/attack.webp` ที่จัดกลางช่อง 512×512
2. ภาพยืนของตัวนั้นตามตาราง
3. ภาพรวมต้นแบบ idle จากหัวข้อ 12 เรียง `mob-pret`, `mob-pret2`, `boon-idle`, `taan-idle`
4. `img/boss-combat-v1/th/zone-boss-v2.webp`

<details>
<summary>คำสั่งร่วมและส่วนต่อท้ายแยกตามตัว</summary>

Use case: identity-preserve. Original AVEGEE SD combat game asset. Make ONE square TRANSPARENT PNG spritesheet in a precise TWO BY TWO grid, FOUR whole sprites of the SAME character, one per square quadrant. Read across top then bottom. No lines, labels, typography, effects, scenery, shadows, floor or background. Image 1 is the primary edit target, the exact first combat pose to animate. Match it as exactly as possible in ALL four frames, including the sharp detailed pixel-art finish, dark contour, color ramps, proportions, perspective, joint count and highlight shapes. Image 2 is the standing identity and palette reference. Image 3 (four stacked strips) and image 4 are style and idle animation examples only, NEVER draw their characters. Keep equal spacing and equal size; character fills about 78% of each quadrant with generous clear margins. Feet locked to the exact same locations. No camera movement, walking, fighting or turning. Four unique frames of a restrained, seamless mechanical breathing idle.

**mob-bot**

Only the purple round three-legged robot, facing toward screen left as in image 1. Keep the three planted round suction cup feet, two open C-shaped mechanical pincers with two lavender fingers apiece, one thin angled aerial ending in an orange ball, dark visor with two cyan angry eyes, gold fittings and purple armor panels identical to image 1. Top left exact rest pose. Top right torso and both claws slowly lift just a little as leg joints extend, aerial springs slightly upright. Bottom left peak, chassis higher by 3%, both elbows lifted, cyan eyes briefly narrow to a thin squint and antenna tip shines. Bottom right easing down halfway, claws relax a little, eyes open, aerial rebounds slightly to the right. Keep all limbs intact and recognizable. Do not mirror.

**mob-bug**

Only the six-legged mechanical computer beetle, facing screen left as in image 1. Maintain EXACTLY the same six bronze segmented legs with six dark pointed tips planted in place, the little silver head with two orange eyes and two fangs, two orange tipped antennae, and identical large tilted off-white CRT shell with one crack down right side, deep navy screen with cyan and magenta digital glitch streaks. Top left exact rest pose. Top right chassis and head lift a little, antennae start to flex outward. Bottom left peak: chassis lifted 2%, both antennae spread and glow, eyes brighter, screen pixel streaks shift a little. Bottom right halfway down again, antennae spring slightly inward, eyes relax. Keep the leg positions, outlines and screen shape perfectly consistent. No letters or symbols. Do not mirror.

</details>
