# AN08 · ท่ายืนรอของศัตรูบูรพาและปัจฉิม · 17 ธ.ค. 2569

ทำครบ 6 ชีต รวม 24 เฟรม ไม่ข้ามตัวใด พบภาพยืนและชีต attack ของทั้งหกตัว และไม่พบ idle เดิมในโฟลเดอร์หรือทะเบียนของตัวเหล่านี้

[ภาพเปรียบเทียบ](contact-sheet.jpg) เรียงภาพยืนในทิศสนาม เฟรมแรกของ attack แล้วตามด้วย idle 0–3 ขีดใต้ภาพแสดงจุดยึดกลางฐาน · [ข้อมูลสำหรับลงทะเบียน](records.json)

| ตัวละคร | ชีต WebP | ตัวอย่าง | ความสูงเฟรม 0 (px) | การเคลื่อนไหว |
|---|---|---|---:|---|
| คาชะ | [mob-kasha-asia](../../../img/foe-combat-v1/mob-kasha-asia/idle.webp) | [GIF](mob-kasha-asia-idle.gif) | 357 | ยกหัวและไหล่ หางกับเปลวไฟขยับ ล้ออยู่กับที่ |
| นุเคะคุบิ | [mob-nukekubi-asia](../../../img/foe-combat-v1/mob-nukekubi-asia/idle.webp) | [GIF](mob-nukekubi-asia-idle.gif) | 325 | ลอยขึ้นลง ปลายผมและไอใต้คางพลิ้ว |
| ดวงไฟวิญญาณ | [mob-hitodama-asia](../../../img/foe-combat-v1/mob-hitodama-asia/idle.webp) | [GIF](mob-hitodama-asia-idle.gif) | 344 | แกนไฟลอยขึ้นลง หางโค้งตาม |
| โครงกระดูก | [mob-skeleton-west](../../../img/foe-combat-v1/mob-skeleton-west/idle.webp) | [GIF](mob-skeleton-west-idle.gif) | 368 | อกและโล่ยกเบา ๆ ดาบอยู่ในท่าเตรียม |
| เซอร์เบอรัสเฝ้าประตู | [boss-cerberus-gate-west](../../../img/foe-combat-v1/boss-cerberus-gate-west/idle.webp) | [GIF](boss-cerberus-gate-west-idle.gif) | 405 | สามหัวตาแดง ยกอกและเชิดหัวกลาง |
| เซอร์เบอรัสถูกสะกด | [boss-cerberus-west](../../../img/foe-combat-v1/boss-cerberus-west/idle.webp) | [GIF](boss-cerberus-west-idle.gif) | 403 | สามหัวตาเขียวอ่อน ขยับอก หัวและปลายหาง |

## ตำแหน่งและจังหวะ

- ทุกไฟล์เป็น WebP RGBA แบบ lossless ขนาด 2048×512 แถวเดียว 4 ช่องขนาด 512×512 ใช้คีย์ `foe:<stem>:idle` ตาม `src/foe-combat.js` หันซ้าย `face=1` ดวงไฟใช้แกนกลมอยู่ซ้าย หางอยู่ขวา
- ยึดกึ่งกลางช่องที่ y=484 ตาม attack เดิม เมื่อเปลี่ยนความกว้างช่องจาก 512, 576 หรือ 640 เป็น 512 จุดยึดจึงเป็น [256, 484] ทุกตัว คง `bodyHeight` จากทะเบียน attack ภาพยืนของคาชะและเซอร์เบอรัสทั้งสองร่างกลับซ้ายขวาในแผ่นเทียบให้ตรงทิศสนาม
- ใช้เวลาตาม idle ของ mob-pret เรียง 350, 260, 340 และ 280 ms รวม 1.23 วินาที วนกลับเฟรม 0 ไม่มีจังหวะกระทบ นุเคะคุบิและดวงไฟลอยขึ้น 0, 5, 10 และ 5 px ตามลำดับ จุดยึดคงเดิม

## ผลตรวจไฟล์

- ถอด WebP วัดที่ alpha > 40 เฟรม 0 ของทั้งหกตัวสูงตรงกับ `bodyHeight` และฐานอยู่ที่ y=484 เทียบกับขอบภาพจริงของ attack เฟรม 0 ตรงกันห้าตัว ส่วนเซอร์เบอรัสถูกสะกดมีฐานต่ำกว่า 1 px และสูงกว่า 2 px (ประมาณ 0.5%) ขอบโปร่งใสน้อยสุดของ 24 ช่องวัดที่ alpha > 0 ได้ 26 px
- เทียบภาพยืนกับชีตและตรวจสีดวงตาเซอร์เบอรัสทั้งสองร่างทุกเฟรม ตรวจ GIF ทั้งหกไฟล์ที่ 512×512 ได้ภาพตรงลำดับ เวลาและการวนตรงทะเบียน ความต่างเฉลี่ยของพิกเซล RGBA หลังคูณสีด้วย alpha ช่วง 3→0 ต่ำกว่าค่าสูงสุดของสามช่วงก่อนหน้าในทุกชีต
- `python3 scripts/add-foe-combat.py --check` คืนค่า 0 อ่านได้ 493 รายการจาก 398 ชีต รวม idle ทั้งหก
- ยังไม่ได้ลงทะเบียนหรือทดสอบในเกม หลังเชื่อมระบบให้ดูจังหวะลอยของนุเคะคุบิกับดวงไฟ และการสลับจาก idle ไป attack ของเซอร์เบอรัสถูกสะกดที่ขนาดจริง รายละเอียดเส้นขนและตำแหน่งหัวต่างกันเล็กน้อยระหว่างภาพวาด

## ภาพอ้างอิงและคำสั่งวาด

ใช้ ImageGen ในตัว แนบเฟรม 0 ของ attack ที่จัดกึ่งกลางแล้ว ภาพยืนตาม stem ใน `img/Asia/` สำหรับสามตัวแรก `img/West/` สำหรับโครงกระดูก และ `img/z3-events/` สำหรับเซอร์เบอรัสทั้งสองร่าง ทุกครั้งแนบแผ่นรวมต้นแบบ idle หัวข้อ 12 ของ Astra จาก mob-pret, mob-pret2, boon-idle, taan-idle และ zone-boss-v2 ของไทย ตัดแยกช่องจากภาพที่ได้ จัดขนาดและฐาน แล้วเรียงเป็นแถวเดียว

<details>
<summary>คำสั่ง ImageGen ที่ใช้ร่วมกันและข้อความแทน SUBJECT ตามลำดับในตาราง</summary>

```text
Identity-preserve. Make a square 2 by 2 grid of FOUR full-body game idle animation sprites of ONE subject. Reference 1 is the exact combat sprite to animate: match this pose, direction, anatomy, palette, shading, and silhouette precisely. Reference 2 is its original standing design for detail only, keep orientation of ref 1. Reference 3 is a board of five style sheets which only demonstrate AVEGEE SD rendering and small idle motion, do not draw those other characters. 
SUBJECT
Order reading across then down: 0 exact rest pose, 1 slight rising breath, 2 highest breath, 3 settling toward rest for seamless loop. Preserve scale, placement, outlines and details strictly, quiet motion only (3 percent), no steps, no attacks. Center each sprite in its own equal square quadrant with clear margin all around, identical baseline. Crisp sharp sprite edges, isolated on actual transparent alpha background. No shadows, no text, no dividers, no effects beyond original.
```

1. Black Kasha cat facing LEFT with arched back and orange eyes. Keep three sweeping black tails at RIGHT, one small upright spoked wooden burning wheel on LEFT held by its paw, and small orange flames along back and wheel. Wheel remains perfectly fixed. Slight lift then fall of head and shoulders, tails swish slightly and flame tips flicker in stages. Preserve chunky pixel steps.
2. Nukekubi, only a smiling Japanese ghost woman's floating head facing LEFT with orange hairband, black flowing hair streaming to the RIGHT, pale lavender curling wisp under her chin. Keep the same face and grin. Gentle bob, subtle ripple through the locks and the thin vapor trail in a flowing wave. No body. Preserve chunky pixel steps.
3. Hitodama, a simple single round ice-white pale cyan ghost flame orb at bottom LEFT with a long S-shaped wavy tapered tail trailing to upper RIGHT, pale blue and lavender dither and thin warm rim. Pure featureless light, NO facial features, details or sparks. Very subtle bob and gentle undulation of the S curve, slight pulse to brightness. Preserve chunky pixel steps.
4. Skeleton warrior facing LEFT, bronze domed helmet, small raised short sword at RIGHT, round wooden shield at LEFT, tattered grey skirt and leather straps. Keep feet locked to identical spots. Subtle lift and fall of ribcage, skull and shield, blade tilts only a few degrees with breathing.
5. RED eyed Cerberus, massive violet grey wolf with THREE heads, center head looks slightly LEFT as in image 1. Gold spiked collar with skull pendant, thick curling tail at RIGHT. Exactly four paws fixed on ground. Keep three snarling faces identical throughout, all eyes RED. Chest inhales and relaxes, central head lifts slightly, side heads follow, small swish in tail tip.
6. PALE GREEN eyed Cerberus, massive violet grey wolf with THREE heads, center head looks slightly LEFT as in image 1. Gold spiked collar with skull pendant, thick curling tail at RIGHT. Exactly four paws fixed on ground. Keep three snarling faces identical throughout, all eyes glowing pale GREEN. Chest inhales and relaxes, central head lifts slightly, side heads follow, small swish in tail tip.
</details>
