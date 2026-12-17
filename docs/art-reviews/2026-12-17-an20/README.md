# AN20 · วิญญาณชุดที่ 4 จาก 6

[ภาพยืน เทียบ attack 0 และ idle 0–3](contact-sheet.jpg) · [ข้อมูลชีตและจังหวะเล่น](records.json)

เรียงตามหัวข้อ 9 ของ Astra ภายในแต่ละบทบาทเรียงไทย → เอเชีย → ตะวันตก → CyberHell หลังตัด AN05 ออกแล้ว worker, executive และ officer เหลือกลุ่มละ 3 ตัว ตามด้วย business 4 ตัวและ clerk 4 ตัว รวม 17 ตัว จากนั้น woman ไทยเป็นลำดับ 18 ชุดนี้จึงเริ่มที่ woman เอเชีย ไม่พบตัวที่ต้องข้ามในลำดับ 19–24

| ลำดับ | ชีต WebP | ดูลูป | ความสูง / ขอบล่างเฟรม 0 (px) | ระยะขอบน้อยสุด (px) |
|---|---|---|---:|---:|
| 19 | [spirit-woman-asia](../../../img/foe-combat-v1/spirit-woman-asia/idle.webp) | [GIF](spirit-woman-asia.gif) | 393 / 484 | 28 |
| 20 | [spirit-woman-west](../../../img/foe-combat-v1/spirit-woman-west/idle.webp) | [GIF](spirit-woman-west.gif) | 392 / 484 | 28 |
| 21 | [spirit-woman-cyberhell](../../../img/foe-combat-v1/spirit-woman-cyberhell/idle.webp) | [GIF](spirit-woman-cyberhell.gif) | 392 / 484 | 28 |
| 22 | [spirit-elder-woman-th](../../../img/foe-combat-v1/spirit-elder-woman-th/idle.webp) | [GIF](spirit-elder-woman-th.gif) | 392 / 484 | 28 |
| 23 | [spirit-elder-woman-asia](../../../img/foe-combat-v1/spirit-elder-woman-asia/idle.webp) | [GIF](spirit-elder-woman-asia.gif) | 392 / 484 | 28 |
| 24 | [spirit-elder-woman-west](../../../img/foe-combat-v1/spirit-elder-woman-west/idle.webp) | [GIF](spirit-elder-woman-west.gif) | 392 / 485 | 27 |

## วิธีใช้และผลตรวจ

- WebP RGBA แบบ lossless ขนาด 2048 × 512 px แถวเดียว 4 เซลล์ เซลล์ละ 512 × 512 px ทุกตัวหันซ้ายตาม attack ใช้ `face = 1` ตาม `src/foe-combat.js` ภาพยืนในคอลัมน์แรกคงทิศต้นฉบับไว้
- ใช้ anchor [256, 484] และ bodyHeight 392 ตามทะเบียน attack เดิม วัดกรอบพิกเซลที่ alpha > 0 โดยขอบล่างคือพิกัดถัดจากพิกเซลสุดท้าย ฐานและความสูง idle 0 ต่างจาก attack 0 เท่ากับ 0 px ทุกตัว ภาพวาดมีรายละเอียดเส้นและแสงต่างกันเล็กน้อย
- เลือกจังหวะ 680 / 280 / 140 / 300 ms ตามลำดับ ยืนนิ่ง → ยกไหล่เล็กน้อย → กะพริบตา → ผ่อนลง ลูป 1.4 วินาที ไม่มี contact ตรวจว่า GIF แต่ละไฟล์มี 4 เฟรมและเวลาตรงกับ records
- เทียบพื้นที่เงาทึบที่ alpha ≥ 128 ด้วยอัตราส่วนพื้นที่ซ้อนต่อพื้นที่รวม (IoU) ระหว่างเฟรม 3 กับ 0 ได้ 95.7–97.6% ตรวจภาพเทียบทั้งหกแถว รวมถึงกรอบแว่นตอนหลับตาและมือที่ถือพัด
- ทดสอบ `regionalSpiritAliases`, `foeCombatKeys`, `resolveFoePose`, `foePoseFace` และ `poseFrame` ด้วย records ในหน่วยความจำ เลือก idle ถูกทั้งหกตัวและกลับเฟรม 0 เมื่อครบ 1,400 ms ยังไม่ได้ลงทะเบียนใน manifest หรือทดสอบในฉากจริง ควรดูจังหวะเปลี่ยนจาก idle ไป attack และขนาดเมื่อย่อในเกมหลังใบ W

## ภาพอ้างอิงและพรอมป์

ใช้ ImageGen ในตัวแยกตามตัวละคร ภาพ 1 คือ attack เฟรม 0 ภาพ 2 คือภาพยืนตามฟิลด์ standing ใน records ภาพ 3 รวมชีต idle ของ mob-pret, mob-pret2, boon และ taan ภาพ 4 คือ zone-boss-v2 ของไทย ตามหัวข้อ 12 จัดเฟรมและเก็บขอบโปร่งใสก่อนบรรจุชีต ใช้กรอบแว่นจากเฟรม 1 ประกอบเฟรม 2 ของ woman CyberHell

<details>
<summary>พรอมป์ร่วมและข้อความแทน {subject}</summary>

Use case: identity-preserve. AVEGEE idle animation sheet. Image 1 is the exact master frame to duplicate and edit, facing screen LEFT, {subject}. Image 2 is her standing portrait for details only, IGNORE its orientation. Images 3 and 4 are only SD pixel style and idle motion references, never draw those characters. Draw exactly FOUR separate, full-length copies of image 1 in one horizontal strip on a transparent canvas twice as wide as tall. Each character centered in its quarter with generous clear space, no overlap or clipping, same baseline, same size and left-facing stance. Preserve the original pixel clusters, dark outline, clothing, expression, hair, props, ghost tail instead of legs and exact proportions of image 1. Four phases of a very small breathing and blinking cycle. 1 exact image 1, eyes open. 2 shoulders rise a little. 3 both eyes fully CLOSED in a gentle blink, drawn as two curved dark eyelid lines with lashes, brows unchanged, shoulders highest and tail curl lifted. 4 open eyes again, settle toward frame 1. Keep hands on props. No action, no steps, no new elements, no shadow, no text, no FX, no lines between frames.

- `spirit-woman-asia` — a regal Asian court ghost with pale misty white eyes, high dark bun with red flowers and gold tassel pin, jade earrings, red cream gold and green embroidered hanfu holding a CLOSED red fan in the hand on viewer’s RIGHT, other hand extended left, very light blue tail curling LEFT. Clean solid colors, no checker pattern
- `spirit-woman-west` — a pale spectral woman with pearl earrings, empty white eyes, a blue-gray fur coat and a brown book on the viewer’s RIGHT. Her wispy tail curls LEFT
- `spirit-woman-cyberhell` — a ghost scientist with white glowing eyes behind angular black glasses, white lab coat and tablet on viewer’s LEFT. Keep her glasses over closed eyelids
- `spirit-elder-woman-th` — an elderly Thai ghost with warm brown eyes, ornate golden silk and gold bun ornament, holding her white handkerchief
- `spirit-elder-woman-asia` — a kind elderly ghost with dark blue eyes, teal flower embroidered jacket and white handkerchief
- `spirit-elder-woman-west` — an elderly ghost with large worried eyes, navy cardigan, white handkerchief and brown skirt fading into her blue ghost tail
</details>
