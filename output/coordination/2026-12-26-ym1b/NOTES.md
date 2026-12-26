# YM1b · ยมทัตและท่าเกาหัวของยามา

26 ธ.ค. 2569 · ภาพยืนเพื่อเลือกแบบ ไม่มีการเปลี่ยนบอสหรือภาพเนื้อเรื่องในเกม

[เทียบ 3 แบบ](options.jpg) · [ขนาดเล่นจริงและภาพขยาย](in-game-size.jpg) · [ท่าเกาหัว](scratch-before-after.jpg) · [สีผิวก่อนและหลัง](skin.jpg)

- **A · Classic** อิงหน้าและเกราะของ `img/zone-boss.webp` มากที่สุด เพิ่มรองเท้าเกราะและผ้าคลุมด้านหลัง
- **B · Cutscene** หันหน้าเล็กน้อยตามตัวละครด้านขวาในฉาก ใช้มงกุฎปีกทอง ผมสะบัด ดาบชี้ลง สัดส่วนประมาณ 3.35 หัวเมื่อวัดจากยอดมงกุฎถึงคางเทียบความสูงทั้งหมด
- **C · Hybrid** ใช้สีหน้าเคร่งและเกราะหนักของ A กับท่ายืน ดาบ และผ้าคลุมสะบัดของ B ขยายบ่าและเพิ่มลายขอบผ้า

## ไฟล์ภาพ

- `art-src/ym1b/option-a.webp`, `option-b.webp`, `option-c.webp` เป็น WebP lossless 512×512 พื้นใส ใช้ ImageGen ในตัวและประกอบลงกริดพิกเซล เก็บตาและคิ้วที่ขนาดย่อ ตรวจด้วยตาครบทั้งสามแบบ มีแขนสองข้าง มือสองข้าง ขาสองข้าง หนังสือหนึ่งเล่มและดาบหนึ่งเล่ม ตราหนังสืออยู่กลางโล่อก
- ภาพเทียบขนาดย่อใช้ nearest neighbor จาก 512×512 ลงกรอบ 64×64 ความสูงส่วนที่มีภาพ 62 px ทั้งสามแบบ เทียบกับยามา 48 px จากเฟรมแรกของ `img/yama-animation-v1/th/book-idle.webp` ขนาดยามาเลือกเพื่อดูสัดส่วน แถวล่างขยาย 4 เท่า เห็นแนวตาทอง คิ้วเข้มและไหล่กว้าง รายละเอียดตาลดลงเมื่อเฉลี่ยสี โดยเฉพาะ B และ C ภาพเทียบเป็นการจำลองจากไฟล์ ยังไม่ได้เปิดเกม
- `art-src/ym1b/story-th-02.webp` ใช้ต้นฉบับ `/Users/agapae/agapae-work/.codex-worktrees/20261226T054904Z-427da539/img/story-th-02.webp` ขนาด 1672×941 และ `art-src/ym1b/yomathat-th-normal.webp` ใช้ `img/talk/yomathat-th-normal.webp` ขนาด 640×960 ใช้ภาพทดลองจาก ImageGen เป็นตัวอย่างสี แล้วปรับช่องสีบนต้นฉบับเฉพาะมาสก์ผิวหน้า หู คอและมือ คงเส้น สีหน้า แสงและเงาเดิม รวมถึงรอยยิ้มในรูปคุย
- ถอดรหัสด้วย dwebp และเทียบ RGBA กับต้นฉบับ ภาพฉากเปลี่ยน 19,759 พิกเซล รูปคุยเปลี่ยน 49,630 พิกเซล ผลต่างนอกมาสก์ 0 พิกเซล และค่า alpha ต่าง 0 พิกเซลทั้งสองภาพ

## สีผิวหน้า

วัดมัธยฐาน R, G, B แยกช่องจากสี่เหลี่ยมผิวแก้มหรือกลางหน้า หลีกเลี่ยงตา ผม และเส้นขอบ พิกัดเริ่มที่ (0,0) มุมซ้ายบน หน่วยเป็นพิกเซลบนภาพที่ถอดรหัสแล้ว ค่า Δ คือค่าสีของยมทัตลบค่าสีของยามาในแสงเดียวกัน

| ภาพ | x, y, กว้าง, สูง | RGB | Δ RGB |
|---|---|---|---|
| ยามาใน img/talk/yama-th-normal.webp | 247, 420, 49, 66 | 173, 64, 64 | อ้างอิง A/B/C และรูปคุย |
| A | 224, 156, 16, 20 | 172, 64, 60 | −1, 0, −4 |
| B | 264, 125, 16, 14 | 176, 64, 64 | +3, 0, 0 |
| C | 268, 130, 11, 10 | 176, 64, 60 | +3, 0, −4 |
| ยมทัตรูปคุย | 298, 409, 93, 42 | 173, 64, 64 | 0, 0, 0 |
| ยามาใน story-th-02 | 772, 480, 37, 64 | 222, 72, 64 | อ้างอิงฉาก |
| ยมทัตใน story-th-02 | 1320, 285, 40, 18 | 219, 72, 64 | −3, 0, 0 |

ผลต่างสูงสุด 4 ต่อช่อง เทียบกับเกณฑ์ 15 ฉากใช้ยามาในฉากเดียวกันตามโจทย์ เพราะแสงอาทิตย์ตกทำให้ช่องแดงของยามาสูงกว่ารูปคุย 49 ระดับ หากใช้รูปคุยเป็นฐานให้ทุกภาพ ช่องแดงของยมทัตในฉากจะต่าง 46 ระดับ

## ตรวจ atlas ท่าเกาหัว

WebP lossless + alpha ขนาด 1280×480 เท่าเดิม แบ่ง 4 เฟรม 320×480 เลขเฟรมเริ่มที่ 1 ตารางแสดงจำนวนพิกเซล RGBA ที่เปลี่ยนหลังถอดรหัส

| img/yama-animation-v1/ | 1 | 2 | 3 | 4 | นอกบริเวณซ่อม |
|---|---:|---:|---:|---:|---:|
| west/trial-scratch.webp | 551 | 551 | 551 | 0 | 0 |
| asia/trial-scratch.webp | 0 | 496 | 494 | 129 | 0 |

- West เฟรม 1–3 ใช้ขอบปกหนังสือสีน้ำตาล มุมทอง แนวเสื้อและเข็มขัดแทนแผ่นแดงใต้มือ กรอบที่เปลี่ยน x 127–158, y 334–354 ภายในแต่ละเฟรม
- Asia เฟรม 2–3 ต่อขอบเอวและชายชุดด้านขวาใน x 179–200, y 321–401 เฟรม 4 เก็บเส้นเศษที่ชายชุดใน x 179–204, y 394–401
- TH และ Cyberhell ซูมตรวจทั้ง 4 เฟรมต่อโซน ไม่พบรอยแบบเดียวกัน จึงคงไฟล์เดิม
- ตรวจชนิด WebP และขนาดด้วย dwebp ตรวจพิกเซลและค่ามัธยฐานด้วย Node.js ตรวจการถอดรหัส JPEG ทั้งสี่ด้วย FFmpeg งานภาพเท่านั้น ไม่มีการรันชุดทดสอบเกมหรือแก้ src/ และ tests/

## คำสั่งภาพที่ใช้กับ ImageGen

<details>
<summary>A · Classic</summary>

Precise sprite edit. Keep this EXACT front facing full-body angry adult royal warrior sprite, same size and pose with both legs apart. Preserve the face, armor design, arms, book, sword, crown and proportions and chunky pixel art exactly. Only change three things. 1. Deep brick RED skin (#AC3F3F) on face, pointed ears and hands, no purple. Very narrow bright gold eyes under heavy black brows. 2. Cover bare feet in black armored boots with matching gold trim, solid outward pointing armored toes on the ground. 3. Add a heavy dark oxblood red cape hanging behind his body, down to above the ankles, subtle gold piping at the hem, draping a little wider than his arms. Maintain native grid of square pixels, limited palette, dark outlines. Totally transparent background. No shadows on ground, no text. Leave a little padding around entire figure, no clipping.

</details>

<details>
<summary>B · Cutscene</summary>

Translate precisely the character of image 1 (cutscene) into pixel art. Maintain his silhouette, costume, wing crown, hair, slightly left-facing angle with body facing us, sword, and standing pose. Add his book. Stylized powerful compact proportions 3.4 heads high including crown. Image 2 is for pixel texture and book only. Single complete standing pixel art sprite on transparent background. Upright and still, not in action. Very clean authentic 16-bit RPG sprite, chunky hard-edged square pixels on a consistent roughly 155 pixel tall grid, ink-black keylines and large stepped cel shadow shapes. NO gradients or painterly strokes. Deep warm brick red (#ac3f3f) face, pointed ears, neck and hands, absolutely no purple or pink skin. A handsome imposing adult male with sculpted angular jaw, severe flat downturned closed mouth, no smile, extremely thick lowered black brows, very narrow piercing bright gold eye slits with NO whites. NO horns. Black windswept thick hair, pointed antique gold crown with a red ruby, huge broad pauldrons, black plate armor trimmed in muted antique gold and oxblood, a red chest shield bearing a clear golden closed book emblem, armored boots. Wide planted stance both feet visible. Dark wine burgundy cape billowing out to viewer's left, darker than skin. Exactly two arms and two hands. Hand on viewer's left holds ONE thick dark leather book with a red wax seal, down at his side. Hand on viewer's right grips ONE single sword whose blade points diagonally down to the ground on the right. Large silhouette, show everything from crown tip to soles and sword tip, little clear padding. No cast shadow, ground, scene, effects or text.

</details>

<details>
<summary>C · Hybrid</summary>

Create a heavier, fiercer hybrid. Use the FIRST image's exact intimidating adult face, spired ruby crown, ornate HEAVY layered armor design and finely detailed pixel shading, front facing with an even broader build, oversized high ornate shoulder armor creating a powerful V silhouette. Use the SECOND image's long wild swept out black hair, heroic wide stance, extended sword arm and cape. Give his windblown cape a fine antique gold patterned border and dramatic sweeping folds flowing leftward. Serious royal commander. About 3.3 heads tall, visibly muscular. Single complete standing pixel art sprite on transparent background. Upright and still, not in action. Very clean authentic 16-bit RPG sprite, chunky hard-edged square pixels on a consistent roughly 155 pixel tall grid, ink-black keylines and large stepped cel shadow shapes. NO gradients or painterly strokes. Deep warm brick red (#ac3f3f) face, pointed ears, neck and hands, absolutely no purple or pink skin. A handsome imposing adult male with sculpted angular jaw, severe flat downturned closed mouth, no smile, extremely thick lowered black brows, very narrow piercing bright gold eye slits with NO whites. NO horns. Black windswept thick hair, pointed antique gold crown with a red ruby, huge broad pauldrons, black plate armor trimmed in muted antique gold and oxblood, a red chest shield bearing a clear golden closed book emblem, armored boots. Wide planted stance both feet visible. Dark wine burgundy cape billowing out to viewer's left, darker than skin. Exactly two arms and two hands. Hand on viewer's left holds ONE thick dark leather book with a red wax seal, down at his side. Hand on viewer's right grips ONE single sword whose blade points diagonally down to the ground on the right. Large silhouette, show everything from crown tip to soles and sword tip, little clear padding. No cast shadow, ground, scene, effects or text.

</details>

<details>
<summary>West / Asia</summary>

Repair the two tiny defects on this 2:1 pixel sprite texture atlas. Keep the framing, sizes, alignment and other details EXACTLY. Left tile, directly below red gripping fingers erase the red rectangular dangling hand remnant above the buckle. Extend the bottom of the dark brown leather book over it with a little gold corner, show a thin strip of green coat and a clean belt buckle underneath. Right tile, restore the missing dark ink outline on the right edge of the burgundy waist leading to the skirt and tidy gold hem. Keep the grey gap between waist and sleeve. No text additions. Preserve the pixel texture.

</details>

<details>
<summary>Skin reference</summary>

Color transfer reference for two views of the same fantasy game character on this texture sheet. Keep everything exactly pixel aligned with source, no redraw. Change only his purple skin to red on BOTH figures, including ears, face, neck and both hands. Left figure use a dark warm brick red #ac3f3f, right figure in orange sunset lighting use lighter red #d94940. Preserve highlights, edge light and shadow details on both. Do not change ANY other element including armor, eyes, expressions, scale or cropping.

</details>
