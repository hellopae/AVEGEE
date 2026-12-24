# FB11-C5 · แท่นตัดสินโซน 2 และพ่อซาโตริ

24 ธ.ค. 2026 · ฐานงาน `cb51e76c` ตรงกับ `claude/town-center` ตอนเริ่มงาน

[เทียบภาพก่อนและหลัง](before-after.png) ใช้ไฟล์ก่อนแก้จาก Git ที่ฐานงาน และถอดรหัส WebP หลังส่งออกทั้งห้าภาพ

## แท่นตัดสิน

เพิ่ม `img/theme-v4/town-judgment-asia-v4.webp` ขนาด 1536×1024 RGBA เก็บ v3 ไว้ตามเดิม ภาพใหม่ตัดหลังคา เสา คาน และผนังสูงออก เติมราวหินหลังและพื้นกระเบื้องตรงเสาเดิม ใช้พนักทองลายมังกรขดกับเบาะแดงตามฉากอู๋คง ไม่มีชิ้นส่วนสูงกว่าพนัก

- จัดบัลลังก์ให้ตรงฐานเดิม ขอบล่างของขาบัลลังก์ที่ x=683 และ 851 อยู่ y≈516 ทั้งสองภาพ อยู่ในกรอบชนเดิม x=660–870, y=430–530 ยอดพนักใหม่อยู่ y=298
- ใช้รูปขอบจาก v3 กำกับการส่งออกตั้งแต่ y=406 ลงมา เปรียบเทียบทุกพิกเซลที่ alpha ≥ 128 พบพื้นที่ตรงกัน 731,285 px และต่างกัน 0 px ที่แถว y=800 ฐานอยู่ x=34–1499 ที่ y=920 อยู่ x=21–1512 และที่ y=970 บันไดอยู่ x=470–1059 ทั้งสองรุ่น
- ผลเทียบนี้วัดขอบนอก ภายในมีการวาดแสง พื้นหิน พรม และราวใหม่ ตำแหน่งตรวจจากภาพเทียบและพิกัดอ้างอิงใน `src/town-dais-geometry.js` ยังไม่ได้ทดสอบการเดินในเกม

## พ่อซาโตริ

แทนที่ WebP เดิม 4 ภาพ ขนาด 1254×1254 RGBA ใช้พ่อในฉาก C3 เป็นแบบ ทั้งทิศมอง ลักษณะหนวดเครา ผิวฟ้าซีด หมวก ชุดม่วงลายทองและหยก หางท่าทั้งตัวม้วนไปทางซ้ายตาม C3

วัดแกน y จากบนลงล่าง เริ่มที่ 0 ความสูงภาพตัวละครใช้ขอบ alpha ≥ 128 รวมหมวกและปลายหาง โดยไม่รวมแถวสิ้นสุด ความสูงหัวอ่านจากยอดผมสีเงินที่เห็นติดใต้ขอบหมวกถึงกึ่งกลางเส้นคางข้างเครา ไม่รวมปลายเคราและไม่ประมาณส่วนที่หมวกบัง จุดหัวอ่านด้วยตาจากเส้นภาพ จึงเป็นค่าประมาณ

| ท่าและไฟล์ | ช่วง y ของภาพ | สูงรวม (px) | ผม → คาง (y) | หัว (px) | สูงรวม ÷ หัว |
|---|---:|---:|---:|---:|---:|
| ปกติ `img/z2-events/soul-satori-father-asia.webp` | 27–1225 | 1198 | 296 → 716 | 420 | 2.85 |
| ครึ่งตัว `img/z2-events/soul-satori-father-asia-profile.webp` | 9–1243 | 1234 | 354 → 882 | 528 | 2.34 |
| ร้องไห้ `img/soul-poses/soul-satori-father-asia-cry-v1.webp` | 24–1225 | 1201 | 313 → 733 | 420 | 2.86 |
| ตกใจ `img/soul-poses/soul-satori-father-asia-scared-v1.webp` | 22–1231 | 1209 | 297 → 729 | 432 | 2.80 |

ภาพครึ่งตัววัดเฉพาะส่วนที่เห็นถึงแนวตัดแขนเสื้อใต้เข็มขัด ทั้งสามภาพเต็มตัวมีความสูงรวมไม่เกิน 3 หัว

## การตรวจไฟล์และขอบเขต

- ถอดรหัสด้วย dwebp และตรวจขนาดกับช่อง alpha ด้วย Pillow ตรวจขอบนอก 6 px ทุกด้านได้ alpha=0 ทั้งห้าภาพ ตรวจพื้นที่ alpha > 0 แบบเชื่อมต่อ 8 ทิศด้วย SciPy พบชิ้นเดียวต่อภาพ ไม่มีจุดแยก
- ไม่แก้โค้ดหรือ v3 งานเชื่อมพาธ v4 ถอดจุดชนเสา ตรวจเงา ตำแหน่งฉากคุยและ Trailer V9 อยู่ในขั้นตอนถัดไป ยังไม่ได้ทดสอบในเกม
- ภาพใช้งานมี 5 ไฟล์ เอกสารและภาพเทียบในโฟลเดอร์นี้เป็นหลักฐานประกอบงาน

<details>
<summary>คำสั่งวาดด้วย ImageGen ในตัว เรียงตามลำดับงาน</summary>

**แท่น v4 · v3, ภาพตัดบัลลังก์จาก cut-wukong-arrives-asia, th-v2, west-v2**

> Precise-object-edit. Image 1 is the exact level sprite to edit. Keep the original 1536x1024 landscape 3:2 transparent canvas, identical scale, exact camera, preserve the position of every stone, stair, carpet and railing. DELETE the entire green roof and ALL supporting red columns, column feet, beams, high walls, brackets and overhang shadows. Open to transparent sky. The empty area above the chair must stay completely transparent, even if it leaves the top 29% of the canvas empty. Reconstruct the short stone rear balustrade continuously across the back edge filling in behind removed pillars at y=470, to match the existing side rails with red inset panels, gold flowers, low pale stone lotus finials. Restore exposed pale tiles. Replace ONLY the chair with the ornate gilded coiling Chinese dragon relief throne with red cushion from image 2, front facing at the SAME small footprint (center x=768, base y=515 width 206, crown y=298). Nothing higher than throne back. Keep bottom steps and front stonework and red rug pixel aligned as in image 1, bottom step at y=984. No new features. Images 3 and 4 only show open-air game rendering style. No background, scenery, people, text, extra props, fire, banners or cast shadow outside the sprite. Crisp alpha.

**ท่าปกติ · พ่อจาก C3, ภาพเดิม, prophecy-client-west, archivist-cyber**

> Identity-preserve. Single transparent square 1:1 RPG sprite. Repaint the elderly spirit father in image 1 as a standalone full body very super-deformed chibi in his calm neutral pose. Image 1 is definitive for character, age, details, color, proportions, compact rounded sleeves with arms folded INSIDE, wispy short luminous pale blue ghost tail curling left in place of legs, and three-quarter turn slightly toward viewer's left. Same kind wise slightly sad face with large dark violet eyes, fine forehead lines, silver swept-back hair, small silver moustache with curved tips, pointed short grey goatee and very pale ice-blue ghost skin. Same rounded dark plum double-lobed court hat with green jade rectangle and hanging ribbons, short purple scholar robe with vivid golden cloud scrolls, cream crossover, jade belt. Use an EVEN BIGGER round head and TINIER torso than image 1. Visible face alone hairline to chin takes 36 percent of TOTAL height. Hat compact. Entire figure including hat AND tail only 2.4 heads tall. Image 2 identifies the old sprite to replace, disregard its long proportions. Images 3 and 4 for polished SD linework and cel shading only. Smooth crisp heavy dark outline, lively colored shading, studio light without environment. Fit whole silhouette centered large with 4% transparent margin above hat and under tail. No scene, other characters, effects, props, ground shadow, lettering, glow outside silhouette or border. True transparent background.

**ครึ่งตัว · ท่าปกติใหม่และภาพครึ่งตัวเดิม**

> Identity-preserve. Make a square 1:1 transparent waist-up game dialogue portrait of the EXACT chibi elderly spirit father in Image 1. Image 1 is definitive for shape, colors, huge SD face, clothing, proportions, gaze, angle, expression and linework. Like a close-up of the same sprite. Enlarge to fill more width, center face. Show entire double-lobed plum hat with green jade and ribbons, silver side hair, pale icy blue face with wrinkles, kind and gently melancholy dark violet eyes looking slightly left, silver moustache, pointed goatee, collar, shoulders, and the upper half of the purple-gold cloud robe with folded sleeves and jade belt visible at bottom. Crop STRAIGHT across lower sleeves just below belt, leave small transparent padding above hat and both sides. NO tail, no lower body. Image 2 is ONLY for half-body crop, ignore its style and proportions. Polished crisp dark outlines and cel shading exactly as in Image 1. True transparent background. No ground, no props, no text, no glow, no border or frame.

**ร้องไห้ · ท่าปกติใหม่และท่าร้องไห้เดิม**

> Identity-preserve. Image 1 is the exact approved chibi sprite. Make one alternate expression pose, CRYING BITTERLY, on transparent 1:1 square canvas. Keep image 1's exact linework, colors, enormous head, tiny torso, same scale and silhouette from hat to short curling blue tail. Change only expression and gesture. Tilt the face slightly down in sorrow, eyes squeezed shut, eyebrows raised in anguish in middle, large bright blue tears streaming down both cheeks, small trembling downturned mouth under silver curled moustache. Both tiny pale-blue clenched fists held together at upper chest below pointed goatee emerging from gold embroidered purple sleeves. Image 2 for acting gesture ONLY, disregard long proportions. Preserve image 1 double-lobed dark plum hat with green jade and ribbons, pale ice blue skin, silver hair and goatee, purple robe with warm golden cloud scrolls, jade belt, short tail curling left instead of legs. Extreme SD chibi. Visible hair under cap to chin alone takes 37% of total silhouette height. Hat and tail included maximum 2.6 heads high. Keep whole figure uncropped with small clear margins above and below. Clean dark outline. NO extra symbols, no lettering, no ground, no shadow, no outside glow or background.

**ตกใจ · ท่าปกติใหม่และท่าตกใจเดิม**

> Identity-preserve. One transparent square 1:1 game sprite. Image 1 is the exact SD chibi character, make his SCARED pose. Keep image 1 proportions, same enormous head and tiny torso, same full-body scale, polished cel-shading, colors and strong dark outline from hat to curling short pale blue tail. Image 2 ONLY for the frightened gesture and facial expression. Open both eyes very wide with tiny pupils, high arched eyebrows, mouth open gasping in sudden alarm. His hand on viewer's right held up defensively with palm outward, five fingers spread, the other pale icy blue small fist pulled back to collar, both arms in embroidered sleeves. Absolutely match the silver side hair, silver curled mustache and pointed goatee, pale blue elderly face with forehead wrinkles, plum double lobed court hat with green rectangular jade, hanging ribbons, purple robe with golden cloud scrolls, cream collar and green jade belt, short tail curling left instead of legs. Compact super-deformed figure with extra large head, visible hair under hat to chin alone takes 38% of total height. Entire figure including hat AND tail only 2.5 heads tall. Show entire sprite with clear narrow padding above and below. No extra symbols, no text, no shadow, no ground, no glow or backdrop. True transparency.

</details>
