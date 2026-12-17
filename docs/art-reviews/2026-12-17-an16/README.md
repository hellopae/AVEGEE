# AN16 · ท่ายืนรอของหุ่นฝึกดาบ

[ภาพเทียบ](contact-sheet.jpg) · [ดูภาพเคลื่อนไหว](sword-practice-dummy-idle.gif) · [ชีต WebP](../../../img/foe-combat-v1/sword-practice-dummy/idle.webp) · [ข้อมูลเฟรม](records.json)

## ทำ 1 ชุด ข้าม 3 รายการ

พบหุ่นฝึกดาบ `sword-practice-dummy` เพียงแบบเดียว [startSwordPractice()](../../../src/game.js#L3209-L3211) ใช้ stem เดียวทุกโซน และ [art.js](../../../src/art.js#L102) ชี้ทั้งตัวหุ่นและรูปโปรไฟล์ไปที่[ภาพยืนเดียวกัน](../../../img/minigames/sword-practice-dummy.webp) ชุดเดิมมี attack, hurt และ ko ยังไม่มี idle

ข้ามหุ่นลำดับ 2–4 ตามใบงาน เพราะตาราง Astra หัวข้อ 5.2 มีหุ่น 1 รายการ อีก 8 รายการเป็นศัตรูภารกิจใน [quest-fights.js](../../../src/quest-fights.js) ไม่พบชื่อ ภาพยืน หรือชีตหุ่นที่แยกอีก 3 แบบ จึงไม่สร้างชื่อใหม่หรือดึงศัตรูเควสต์มาทดแทน

## การเคลื่อนไหวและจุดตรวจ

พู่ฟางตั้งตรง → เอนไปขวา → คลายออก → เอนไปซ้าย แล้วกลับท่าเริ่ม หุ่นไม้ตั้งอยู่กับที่ ใช้เวลา 240 / 300 / 240 / 300 ms รวม 1.08 วินาทีต่อรอบ ไม่มีจังหวะกระทบ

- เฟรม 0 ใช้ช่องแรกของ [attack.webp](../../../img/foe-combat-v1/sword-practice-dummy/attack.webp) ตรงตัว เฟรม 1–3 ประกอบเฉพาะพู่ฟางและส่วนบนของเชือกจาก ImageGen เข้ากับภาพเดิม ตั้งแต่ y = 122 ลงมาภาพคงเดิม
- ภาพเทียบปรับความสูงภาพยืนจาก 492 เป็น 420 px เพื่อเทียบฐานเดียวกัน แถวล่างขยายปลายฟาง 2 เท่า เป้าหันเฉียงซ้ายตาม attack ใช้ `face: 1` ตาม [FA14b](../2026-12-13-fa14b-colosseum-6-10/records.json) และ [foePoseFace](../../../src/foe-combat.js#L82)
- วัดกรอบ alpha > 0 ของทุกช่องได้ [120, 64, 403, 484) ขอบโปร่งใสน้อยที่สุด 28 px ฐานและความสูงเฟรม 0 ต่างจาก attack 0 px
- ยังไม่ได้ลงทะเบียนหรือทดสอบในเกม ให้ตรวจความชัดของพู่ฟางที่ขนาดแสดงผลจริงและรอยต่อเข้า attack หลังงาน wiring

## ภาพอ้างอิงและพรอมต์

ใช้ ImageGen ในตัว ภาพที่ 1 คือภาพยืน ภาพที่ 2 คือ attack เฟรม 0 ภาพที่ 3 รวมชีตหัวข้อ 12 สำหรับ idle ทั้งห้า ได้แก่ mob-pret, mob-pret2, boon-idle, taan-idle และ zone-boss-v2 ของโซนไทย

<details>
<summary>พรอมต์ที่ใช้วาด</summary>

Precise object edit for a transparent 2D game sprite sheet. Input 1 is the standing sword training dummy identity. Input 2 is the exact edit target, the neutral game keyframe. The five sheets in input 3 are AVEGEE idle style and motion scale references only. Draw ONLY the same straw dummy from image 2, four times on transparent background in a 2 by 2 grid of equal square cells. One complete identical dummy per cell, centered, same size with a clear margin on every side. No other characters, lettering, frame borders, ground shadow, scenery, sparks or effects. Preserve the precise dark linework, golden cut straw texture, vermilion red cords, three quarter view toward left, circular padded red target and concentric gold rings, arm wraps, gold waist clasp, cross-shaped wooden foot and filigree. It is an inanimate prop. The wooden base, post, arms, target, head and red ties stay exactly fixed; animate ONLY the loose straw fan sticking out ABOVE the uppermost double red tie, with expressive, legible bending of the separate cut straw tips in a gentle breeze. Reading order: top left exact neutral as in image 2; top right tuft tips flex toward the right by about 15 degrees; bottom left tips ease back upright with a slightly wider fan; bottom right tips flex toward the left about 15 degrees. Keep each tuft's bound root and red tie fixed and its individual blades consistent. No rotation of the whole dummy. Crisp shaded hand-painted SD game art like the input. True alpha cutouts.

</details>
