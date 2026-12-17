# AN18 · วิญญาณชุด 2/6 · ท่ายืนรอ

[ภาพเทียบทั้ง 6 ตัว](contact-sheet.jpg) · [ข้อมูลชีตสำหรับใบ W](records.json)

ทำครบ 6 ตัว 24 เฟรม ไม่มีตัวที่ข้าม เรียงตามบทบาทในตาราง Astra หัวข้อ 9 แล้วไล่โซน 1–4 ภายในแต่ละบทบาท เมื่อตัด 6 ตัวของ AN05 ออก ลำดับ 1–6 คือคนงานและผู้บริหารโซน 2–4 ส่วน AN18 ได้ลำดับ 7–12 ตามตารางนี้ ทั้งหกมี attack และยังไม่มี idle ใน worktree เริ่มต้น

| ลำดับ | ตัวละคร | ภาพยืนใต้ `img/` | GIF 4 เฟรม |
|---|---|---|---|
| 7 | ข้าราชการเอเชีย | `Asia/spirit-officer-asia-v3.webp` | [ป้ายหยกและพู่](spirit-officer-asia-idle.gif) |
| 8 | ข้าราชการตะวันตก | `West/spirit-officer-west-v3.webp` | [เสื้อกรมท่าและสมุด](spirit-officer-west-idle.gif) |
| 9 | ข้าราชการไซเบอร์เฮลล์ | `CyberHell/spirit-officer-cyberhell-v3.webp` | [เครื่องแบบขาวและแท็บเล็ต](spirit-officer-cyberhell-idle.gif) |
| 10 | นักธุรกิจไทย | `Thai/spirit-business-th-v2.webp` | [เสื้อคอตั้งและสร้อยพระ](spirit-business-th-idle.gif) |
| 11 | นักธุรกิจเอเชีย | `Asia/spirit-business-asia-v2.webp` | [ชุดลายเมฆและเครื่องหยก](spirit-business-asia-idle.gif) |
| 12 | นักธุรกิจตะวันตก | `West/spirit-business-west-v2.webp` | [สูทและสายนาฬิกา](spirit-business-west-idle.gif) |

## การจัดภาพและจุดตรวจตอนเชื่อมเกม

- ชีตอยู่ที่ `img/foe-combat-v1/<stem>/idle.webp` ใช้ WebP RGBA 2048×512 แถวเดียว 4 ช่อง ช่องละ 512×512 หันซ้ายตาม attack ทุกตัว ใช้ `face=1` และ `anchor=[256,484]` สูงอ้างอิง 392 px
- ภาพเทียบเรียงจากภาพยืนที่พลิกซ้ายเพื่อเทียบรายละเอียด ตามด้วย attack เฟรม 0 และ idle เฟรม 0–3 เส้นใต้แต่ละตัวคือฐานหาง ฉากหลังมีเฉพาะในภาพรีวิว
- **นักธุรกิจตะวันตก** ใช้ช่อง attack 576×512 จุดยึด [288,484] จึงเทียบโดยหัก 32 px จากพิกัด X เพื่อรักษาตำแหน่งเมื่อเปลี่ยนความกว้างเป็น 512 px โดยไม่ย่อขนาดตัวตามความกว้างช่อง
- ภาพยืนดิบทั้งหกหันขวา ฟังก์ชัน `foeNeedsMirror()` ใน `src/battle-facing.js` คืน true ให้ห้าตัวแรก แต่คืน false ให้ `spirit-business-west-v2.webp` จึงอาจเห็นตัวสุดท้ายเปลี่ยนทิศเมื่อสลับระหว่างภาพยืนสำรองกับชีต ควรตรวจในสนามตอนเชื่อมใบ W ดูบันทึก [FA10c](../2026-12-13-fa10c-z3-souls/README.md) ประกอบ
- ใช้จังหวะตัวอย่างจาก `mob-pret/idle.webp` ในทะเบียนเดิม เฟรม 0–3 ค้าง 350, 260, 340 และ 280 ms ตามลำดับ วนทุก 1,230 ms ไม่มีเฟรมโจมตีหรือ contact

## ผลตรวจเฉพาะไฟล์

- ถอดรหัส WebP ทั้ง 6 ไฟล์ วัด 24 ช่องที่ alpha > 0 ได้ฐานล่าง Y=484 ทุกช่อง ขอบโปร่งใสน้อยสุด 28 px และที่ alpha > 40 พบตัวละครชิ้นเดียวในแต่ละช่อง
- idle เฟรม 0 สูง 392 px ทุกตัว เทียบกรอบ alpha > 0 กับ attack เฟรม 0 หลังจัดจุดยึดตรงกัน ฐานต่าง 0–1 px ความสูงต่างไม่เกิน 1 px (0.26%) และกึ่งกลางกรอบตามแกน X ต่างไม่เกิน 3.5 px
- ตรวจภาพเทียบหน้า สี ชุด และของติดตัว ตรวจลำดับกับช่วง 3 → 0 จากภาพและการเคลื่อนจุดบนตัวละคร ทุกชีตมี 4 เฟรมต่างกัน ตรวจ GIF ทั้ง 6 ไฟล์เทียบกับ WebP ทั้งลำดับภาพ เวลาและการวนซ้ำ
- ทดสอบในหน่วยความจำด้วย `regionalSpiritAliases`, `foeCombatKeys`, `resolveFoePose`, `foePoseFace` และ `poseFrame` เมื่อเพิ่มข้อมูลจาก records.json ในสำเนาทะเบียน เลือก idle ได้ครบ 6 คีย์และกลับเฟรม 0 เมื่อครบ 1,230 ms ยังไม่ได้ลงทะเบียนในเกมหรือทดสอบในสนามจริง

## คำสั่งวาด

ใช้ ImageGen ในตัวแยกตัวละหนึ่งครั้ง ภาพ 1 คือ attack เฟรม 0 ภาพ 2 คือภาพยืนตามตาราง ภาพ 3 รวมชีต idle ของ mob-pret, mob-pret2, boon และ taan ภาพ 4 คือชีต zone-boss-v2 ของไทยตามหัวข้อ 12 จัดเฟรมจากผลลัพธ์ 2×2 ลงแถวเดียวตามลำดับอ่านหลังตัดเศษโปร่งใสออก

<details>
<summary>ข้อความที่ใช้ร่วมกันและรายละเอียดรายตัวแทน {desc}</summary>

```text
Use case: identity-preserve. Production sprite animation for AVEGEE. Image 1 is the exact starting pose, scale, left-facing orientation, illustration and silhouette to match in every cell. Image 2 is the original standing portrait for details (opposite orientation). Images 3–4 ONLY show idle animation / SD game rendering references, do not draw those characters.
Draw FOUR full-body frames of this same LEFT-facing floating ghost as a seamless gentle breathing idle. {desc}
Square transparent sprite sheet, exactly 2 columns by 2 rows of EQUAL SQUARE cells, reading order. ONE identical-sized character centered in each cell. Leave 8% empty space above and below in each square. Fine dark crisp outlines, refined shaded texture, original colors exactly. Match image 1 precisely in all four frames. No redesign. Face, hands, clothes, head angle and expression locked. Only subtle motion: top left rest, top right shoulders inhale halfway and mist tail tip trails a little to the side, bottom left shoulders rise 2% and tip curls a bit higher, bottom right relax halfway with tail flowing back. Keep the base of the ghost at exactly the same level. No walking, no attack, no FX, no ground, no shadow, no background, no border, no text, no symbols outside the outfit, no blood. True transparent alpha.

spirit-officer-asia
Stern moustached civil official, gold and red ornate hat with red tassel on screen right, jade tablet held to chest, dark red and gold robes, single ice-blue tail curling up to screen right.

spirit-officer-west
Stern brown moustache, navy peaked cap, navy jacket, gold fringed epaulets and medal, light blue sash, closed brown book held to chest on screen right, single icy mist tail curling up to screen left.

spirit-officer-cyberhell
Stern black moustache, white peaked cap with diamond, white futuristic officer uniform with gold and cyan trim, cyan tablet in hand on screen left, ice-blue ghost tail curling up to screen left.

spirit-business-th
Smug round Thai businessman with glowing white eyes and slick hair, ivory mandarin jacket, gold amulet necklace held at chest on screen right, dark patterned Thai drapery, pale icy tail curling to screen left.

spirit-business-asia
Smug round merchant ghost with white pupil-less eyes, topknot, small pointed goatee, ornate red and gold cloud robes, jade rings and charms, hand by cheek on screen left, pale wispy cloud tail curling to screen right.

spirit-business-west
Smug round gentleman with glowing pupil-less white eyes, slick hair, dark navy Victorian suit, waistcoat with gold pocket watch chain, hand on lapel at screen left, icy ghost tail curling up on screen right.
```

</details>
