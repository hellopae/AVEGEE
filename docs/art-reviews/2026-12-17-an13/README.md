# AN13 · ท่ายืนรอของศัตรูไซเบอร์ โซน 4

[ภาพยืนเทียบเฟรม 0–3](contact-sheet.jpg) · [ข้อมูลชีตสำหรับใบ W](records.json)

วาดครบ 6 ตัว รวม 24 เฟรม ไม่มีตัวที่ข้าม พบภาพยืนและชีตโจมตีครบทั้งหกชุด และไม่มีชีต idle เดิม บอตและบั๊กชายแดนเป็นอีกชุดหนึ่งจึงไม่รวมในใบนี้

| ตัวละคร | ชีต WebP | ดูลูป | ความสูงเฟรม 0–3 รวมอาวุธ (px) | bodyHeight |
|---|---|---|---|---:|
| บอต | [mob-bot-cyberhell](../../../img/foe-combat-v1/mob-bot-cyberhell/idle.webp) | [GIF](mob-bot-cyberhell-idle.gif) | 368 / 373 / 380 / 373 | 368 |
| บั๊ก | [mob-bug-cyberhell](../../../img/foe-combat-v1/mob-bug-cyberhell/idle.webp) | [GIF](mob-bug-cyberhell-idle.gif) | 344 / 348 / 354 / 348 | 344 |
| หนอน | [mob-worm-cyberhell](../../../img/foe-combat-v1/mob-worm-cyberhell/idle.webp) | [GIF](mob-worm-cyberhell-idle.gif) | 368 / 374 / 381 / 374 | 368 |
| อสูรโล่ม่วง | [mob-cyber-guard-cyberhell](../../../img/foe-combat-v1/mob-cyber-guard-cyberhell/idle.webp) | [GIF](mob-cyber-guard-cyberhell-idle.gif) | 348 / 353 / 359 / 353 | 348 |
| อสูรหอกม่วง | [mob-cyber-lancer-cyberhell](../../../img/foe-combat-v1/mob-cyber-lancer-cyberhell/idle.webp) | [GIF](mob-cyber-lancer-cyberhell-idle.gif) | 382 / 387 / 394 / 388 | 392 |
| อสูรค้อนม่วง | [mob-cyber-brute-cyberhell](../../../img/foe-combat-v1/mob-cyber-brute-cyberhell/idle.webp) | [GIF](mob-cyber-brute-cyberhell-idle.gif) | 344 / 349 / 355 / 349 | 344 |

## ขนาด ฐาน และทิศ

ทุกชีตอยู่ที่ `img/foe-combat-v1/<stem>/idle.webp` เป็น WebP RGBA lossless ขนาด 2048×512 แถวเดียว 4 ช่อง ช่องละ 512×512 ใช้ anchor `[256, 484]` และ `face=1` หันซ้ายตาม attack ลำดับ 0 → 1 → 2 → 3 → 0 ใช้ 350 / 260 / 340 / 280 ms ตาม `foe:mob-pret:idle` รวม 1.23 วินาทีต่อรอบ ไม่มีเฟรมกระทบ

- เทียบกับ attack เฟรม 0 โดยวางจุดกึ่งกลางฐานตรงกัน บั๊กใช้ช่องโจมตี 576 px จึงหักพิกัด X ออก 32 px และอสูรหอกใช้ 640 px จึงหัก 64 px ทั้งสองยังคงสเกลเดิม
- อสูรหอกมีความสูงจริงถึงปลายหอก 382 px ในเฟรมแรกของทั้งสองท่า เก็บ `bodyHeight=392` ตามทะเบียน attack เพื่อให้เกมใช้สเกลเดียวกัน
- คอลัมน์แรกใช้ภาพยืนจาก `img/CyberHell/<stem>.webp` ในทิศที่แสดงในสนาม พลิกเฉพาะภาพยืนของหนอนตาม `src/battle-facing.js` ชีต idle วาดหันซ้ายแล้ว บอตกับอสูรค้อนหันเฉียงซ้ายชัดกว่าภาพยืนตามมุมของ attack

## วิธีวาด

ใช้ ImageGen ในตัวแยกตัวละคร แนบเฟรม 0 ของ attack ภาพยืน และแผ่นรวมต้นแบบหัวข้อ 12 ทุกครั้ง แผ่นต้นแบบประกอบด้วย idle ของ mob-pret, mob-pret2, boon, taan และ zone-boss-v2 ของโซนไทย จัดภาพที่ได้เป็นแถวเดียว ปรับขอบโปร่งใสและระยะยกตัว แล้วตรึงบริเวณเท้าหรือหางด้วยภาพจากเฟรมพักของแต่ละตัว

<details>
<summary>คำสั่งวาดร่วมและส่วน MOTION ของแต่ละตัว</summary>

```text
Use case: identity-preserve. Game animation cel sheet. Edit IMAGE 1, the exact first combat frame. Draw FOUR matching full-body SD pixel-art idle sprites of that same character, square canvas, tightly controlled TWO by TWO grid with transparent gutters and transparent background. Place one isolated sprite centered in each quadrant. Image 2 is its original standing portrait for identity/palette only. The five sheets in Image 3 are idle motion and SD game style references only; do not include any of those characters. Image 1 overrides all others for orientation, stance, proportions, equipment, colors, pose and detail. Face towards screen LEFT in every frame.
MOTION
Reading across then down: rest like image 1, half inhale, peak inhale a few pixels taller with bright energized details, partial release back towards rest. Minimal differences between frames. Lock feet, scale, silhouette and hardware design. Crisp small pixel clusters, dark outline, shaded forms, tiny bright speculars, rich dark shadows, like image 1. Keep entire sprite inside its quadrant, with margins including weapon tips. No text, labels, grid lines, floor, ground shadow, scenery, speed lines, attacks, steps, injuries, blood, or external FX.
```

- **bot** Small spherical dark violet robot. Keep exactly three splayed tripod legs and three saucer feet in the same places, two upturned pincers, cyan slanted visor eyes and single antenna. Subtle suspension lift, claws flex inward a little, antenna light pulses and eyes narrow then open.
- **bug** Cracked ivory CRT monitor mechanical bug. Six copper articulated legs hold still. Keep violet, magenta and cyan horizontal glitch streaks changing on the screen, two orange glowing antennae twitching slightly, red-orange eyes and curved mandibles, head raises a little then settles.
- **worm** Segmented violet cyber worm, curled tail on RIGHT, tooth-ring head facing LEFT exactly like Image 1. Keep the magenta throat, two tiny pink eyes, metallic fangs and cyan joint lights. Upper neck extends a little then bends back. Tail firmly planted. No lunging.
- **cyber-guard** Red horned cyber guard with fangs. Keep short violet dagger low on viewer LEFT, large dark violet shield with SILVER border and glowing vertical diamond rune on viewer RIGHT. Subtle breathing, shield lifts slightly, blade tilts a little, rune pulses.
- **cyber-lancer** Red horned cyber lancer. Preserve tall diamond pointed purple helmet, purple bladed spear in viewer LEFT hand pointing up, golden edged purple rune shield on viewer RIGHT. Subtle breathing raises shoulders a little, spear tip tilts a few degrees, shield rune pulses.
- **cyber-brute** Muscular red horned cyber brute. Keep spiked purple armor, two hands on long diagonal shaft and massive glowing purple rune hammer head on viewer LEFT. Subtle breathing raises shoulders and hammer slightly, rune pulses, hands stay together on their usual grip.

</details>

## ผลตรวจไฟล์และข้อจำกัด

- ถอด WebP ครบ 24 ช่อง ที่ alpha > 0 กรอบเฟรม 0 ตรงกับกรอบ attack เฟรม 0 ทุกตัว ฐานต่าง 0 px ความสูงต่าง 0% ภาพวาดมีรายละเอียดต่างกันเล็กน้อย พื้นที่เงาร่างซ้อนกันต่อพื้นที่รวมที่ alpha > 40 อยู่ที่ 89.2–94.7%
- ขอบโปร่งใสต่ำสุด 28 px ทุกเฟรมมีตัวหลักชิ้นเดียวที่ alpha > 0 และ > 40 ค่า RGBA แถว Y=464–483 ของแต่ละตัวตรงกันทั้งสี่เฟรม ตรวจเฟรมต่อเนื่องรวมรอยต่อ 3 → 0 แล้ว ความต่างเฉลี่ยของสีที่รอยต่อไม่เกินค่าสูงสุดของช่วงอื่นในชุดเดียวกัน
- เปิดอ่าน GIF ทั้งหกไฟล์ ตรวจภาพเทียบชีต ขนาด 512×512 ลำดับ 4 เฟรม เวลา และการวนซ้ำ
- `python3 scripts/add-foe-combat.py --check` อ่านรายการใหม่ครบ 6 ชุด ทดสอบรวมข้อมูลร่างกับทะเบียนในหน่วยความจำแล้ว `resolveFoePose` เลือก idle และ `foePoseFace` ให้ 1 ครบทั้งหกตัว
- ยังไม่ได้ลงทะเบียนใน manifest หรือทดสอบในฉากต่อสู้จริง หลังใบ W ควรดูจังหวะสลับภาพยืนกับ idle และ attack โดยเฉพาะองศาก้ามบอตและปลายหอก
