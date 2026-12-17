# AN02 · ท่ารอของศัตรูโซน 1 · 17 ธ.ค. 2569

ทำครบ 6 ตัว รวม 24 เฟรม ไม่มีตัวที่ข้าม พบทั้งภาพยืนและชีตโจมตีครบ และยังไม่มี idle ของทั้งหกตัวในทะเบียนเดิม

[ภาพเทียบ](contact-sheet.jpg) เรียงจากภาพยืนตามทิศไฟล์ต้นฉบับ → attack เฟรม 0 → idle เฟรม 0–3 เส้นใต้ภาพอยู่ที่ y=484 ขีดทองบอกแกน x=256 ปรับภาพยืนให้สูงตาม `bodyHeight` ของ attack เพื่อเทียบสัดส่วน [ข้อมูลชีตสำหรับใบ W](records.json) ใช้คีย์ `foe:<stem>:idle` และเวลาเดียวกับ GIF

| ตัวละคร | ชีต | สูงเฟรม 0 (px) | GIF และจังหวะต่อรอบ | การเคลื่อนไหว |
|---|---|---:|---|---|
| สุนัขนรก | [mob-werewolf](../../../img/foe-combat-v1/mob-werewolf/idle.webp) | 366 | [1,280 ms](mob-werewolf-idle.gif) | เงยจมูก ยกไหล่และปลายหาง |
| กระหัง | [mob-krahang](../../../img/foe-combat-v1/mob-krahang/idle.webp) | 342 | [1,190 ms](mob-krahang-idle.gif) | ขี่สาก ยกกระด้งทั้งคู่เล็กน้อย |
| ปอบ | [mob-pop](../../../img/foe-combat-v1/mob-pop/idle.webp) | 348 | [1,360 ms](mob-pop-idle.gif) | คงท่าคลาน ยกคางตามลมหายใจ |
| ตานี | [mob-tanee](../../../img/foe-combat-v1/mob-tanee/idle.webp) | 392 | [1,500 ms](mob-tanee-idle.gif) | ลอยขึ้น ผมและชายสไบไหว |
| กากิ | [mob-gaki-asia](../../../img/foe-combat-v1/mob-gaki-asia/idle.webp) | 369 | [1,520 ms](mob-gaki-asia-idle.gif) | คุกเข่า เงยหน้า ขยับท้องกับปลายนิ้ว |
| วิญญาณแหกคุก | [spirit7](../../../img/foe-combat-v1/spirit7/idle.webp) | 392 | [1,620 ms](spirit7-idle.gif) | พนมมือ ลอยขึ้น หลับตา 150 ms ในเฟรม 2 |

## ฐานและทิศ

- WebP RGBA แบบ lossless ขนาด 2048×512 หนึ่งแถว 4 ช่อง ช่องละ 512×512 ทุกชีตหันซ้ายตาม attack ใช้ `face=1` และ `anchor=[256,484]` ไม่มีเฟรมปะทะ
- สุนัขนรก กระหัง และกากิใช้ช่อง attack กว้าง 576 px จึงอ้างอิงช่วง x=32 ถึง 543 ของช่องเดิม ทำให้แกน x=288 ตรงกับ x=256 โดยไม่ย่อร่าง อีกสามตัวใช้ช่องเดิม 512 px
- นำภาพจาก ImageGen ทั้งสี่เฟรมมาจัดขนาดและตำแหน่งตามกรอบ attack เฟรม 0 ภาพวาดแต่ละเส้นอาจต่างจาก attack เล็กน้อย ฐานสี่ตัวที่มีขาคงที่ y=484 ทุกเฟรม ส่วนตานีกับวิญญาณใช้ปลายหางเป็นฐาน ลอยสูงสุด 4 และ 6 px ตามลำดับ

## จุดตรวจตอนเชื่อมเกม

- ใช้ภาพยืน `img/<stem>.webp` สำหรับสี่ตัวแรก กระหังมองตรงและปอบเกือบมองตรงในภาพยืน แต่หันเฉียงซ้ายตามชีตโจมตีในท่ารอ ตรวจรอยต่อสีผิวกระหังและปอบด้วย เพราะสีใน idle อุ่นขึ้นเล็กน้อย
- กากิใช้ `img/Asia/mob-gaki-asia.webp` ภาพยืนหันขวาและเกมพลิกให้หันซ้ายอยู่แล้ว ส่วน `img/spirit7-v2.webp` หันขวาแต่ `foeNeedsMirror()` คืน false จึงอาจเห็นวิญญาณเปลี่ยนทิศเมื่อสลับจากภาพยืนไปชีตต่อสู้
- ยังไม่ได้ลงทะเบียนใน manifest หรือทดสอบในฉากจริง เวลาแต่ละเฟรมเป็นค่าที่เลือกสำหรับรอบนี้

## ผลตรวจไฟล์

- ถอด WebP ทั้ง 24 ช่อง วัดขอบที่ alpha > 0 ได้ระยะต่ำสุด 28 px แต่ละช่องมีพิกเซลทึบและกึ่งโปร่งใสเชื่อมเป็นกลุ่มเดียว เฟรม 0 ที่ alpha > 40 มีกรอบตรงกับ attack เฟรม 0 ทั้งหกตัว ฐานต่าง 0 px และความสูงต่าง 0%
- ตรวจ GIF ครบหกไฟล์ ขนาด 512×512 วนซ้ำ 4 เฟรมต่อไฟล์ ตรวจเวลาและลำดับเทียบกับชีต รวมถึงเปรียบเทียบการเปลี่ยนพิกเซลระหว่างช่องติดกันและช่วง 3 → 0
- เรียก `check_sheet` และ `entries_for` จาก `scripts/add-foe-combat.py` แบบอ่านอย่างเดียวได้ครบ 6 รายการ ทดสอบ `resolveFoePose` และ `poseFrame` กับข้อมูลที่รวมในหน่วยความจำ ยืนยันว่าเลือก idle วนครบ 3 รอบและยังเลือก attack เดิมเมื่อโจมตี
- `node --test tests/combat-sprites.test.mjs tests/fa2-foe-combat-register.test.mjs` ผ่าน 18 ข้อ

<details>
<summary>ชุดคำสั่งวาดด้วย ImageGen ในตัว</summary>

ใช้เฟรมแรกของ attack เป็นภาพที่ 1 และภาพยืนเป็นภาพที่ 2 ทุกครั้ง ภาพที่ 3–4 คือ idle ของ mob-pret และ mob-pret2 ภาพที่ 5 รวม boon-idle, taan-idle และ zone-boss-v2 ของไทยตามหัวข้อ 12 สั่งวาดตัวละหนึ่งชุดบนพื้นโปร่งใส แล้วแยกช่อง 2×2 เรียงเป็นแถวเดียว ตัดเศษ alpha ที่แยกจากตัวและเข้ารหัส WebP

ใช้ข้อความส่วนกลางต่อด้วยข้อความของแต่ละตัวด้านล่าง

Identity-preserve sprite animation edit. Image 1 is the exact master drawing and first pose. Image 2 is the same character standing reference for identity and colors ONLY. Images 3-5 are style and idle motion examples only, do not draw their characters. Make a SQUARE transparent PNG sprite sheet in a strict 2 by 2 grid, four complete full body sprites of image 1 ONLY, one per equal quadrant, transparent margins, no overlap. Preserve image 1's exact artwork, left-facing camera, scale, proportions, pose, silhouette, colors, pixel texture and outline in ALL four. Tiny controlled differences for a seamless idle animation, read left to right then down: 0 exact original rest pose, 1 inhaling halfway, 2 peak breath head raised 3 percent, 3 exhaling halfway with a little follow-through before looping to 0. All four must be nearly identical, precisely aligned same baseline and same center per cell. No action, attack, walking, turning, new items, text, borders, labels, shadows, ground, blood, injuries or FX.

mob-werewolf
Slate blue-grey werewolf. Keep both clawed feet planted and both arms dangling. Raise muzzle and mane slightly with inhale, shoulders expand a little, grey tail tip lifts then relaxes.

mob-krahang
Krahang with dark locks, white glowing eyes, grin, red shorts, sitting on a wooden pestle with two tan woven basket wings. Stay seated in the air, gently lift both baskets and hands, hair bobs with breath, keep legs and pestle stable.

mob-pop
Pale blue-grey crouched ghoul in ripped indigo shirt and torn grey pants. Stay crouched both feet and fingertips planted, gently lift chin and hunch shoulders on inhale, jaw parts slightly, relax again.

mob-tanee
Pale mint ghost with white eyes, black long hair and green gold Thai dress. Gently levitate, head and shoulders rise a little, hair tips and green trailing sash flutter slightly right, white mist tail curls back. Arms remain down.

mob-gaki-asia
Pale bone hungry ghost. Face LEFT like image 1. Kneeling with huge round belly and extended bony hand. Slightly raise skull, small ribcage lift, subtle belly expansion and slight flex of long raised fingers on breath. Keep grounded hand and knees planted.

spirit7
Blue-grey ghost woman, dark hair bun with golden flowers, cream blouse, blue gold patterned wrap and curling ghost tail, hands together in wai. Face LEFT as in image 1. Keep exquisite fine line painted shading. Small gentle upward float, wrists rise very slightly, eyes shut gently ONLY in third panel then open again, curled tail drifts subtly.

</details>
