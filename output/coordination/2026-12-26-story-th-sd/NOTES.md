# STH-SD · ศึกพี่ใหญ่โซน 1

26 ธ.ค. 2569 · ฐาน `49aa39f1fd5dad2ab053d3dd1023bd860ac7be12`

[ภาพเปรียบเทียบและแนววัด](before-after.jpg) เรียงภาพ 02 ก่อน 01 แต่ละแถวแสดงต้นฉบับ ภาพใหม่ และครอปกลาง 4:5 ภาพล่างสุดแสดงแนววัดบนสำเนา ภาพในเกมไม่มีเส้นวัด

## สิ่งที่ปรับ

- [02](../../../img/story-th-02.webp) ยามาตัวเล็กลง ขยับเข้ากลางฝั่งซ้าย มือทางซ้ายของภาพยันพื้น อีกมือพักบนเข่า มีรอยขาดที่ไหล่และฝุ่นที่ชุด ไม่มีเลือด คิ้วอ่อน ปากปิด ยมทัตยืนด้านขวา ลดปลายดาบลงแตะพื้น
- [01](../../../img/story-th-01.webp) คงตำแหน่ง ท่าล้มนั่งและสีหน้าตกใจของยามาทางซ้าย ปรับมือที่ยกขึ้นให้เห็นนิ้วชัด ยมทัตตัวสั้นลง ขยับเข้ากลางฝั่งขวา มือหนึ่งฟันดาบเพลิง อีกมือประคองหนังสือ ลดความยาวดาบให้ปลายต่อกับแนวไฟโค้ง
- คงมุมกล้อง ลานเปิดโล่ง บัลลังก์ คบเพลิงคู่ ภูเขา ลาวา และแสงยามเย็น ImageGen วาดรายละเอียดบางส่วนใหม่ เช่น ลายพื้น สะเก็ดไฟ ขอบเกราะ และรองเท้ายมทัต
- ใช้ ImageGen ในตัว ได้ภาพ 2 รอบต่อฉาก เลือกรอบที่สองทั้งคู่ ก่อนสร้าง 02 มีคำขอหนึ่งถูกปฏิเสธเพราะแนบภาพเกิน 5 ไฟล์ จึงลดจำนวนภาพอ้างอิง ไม่มีภาพออกจากคำขอนั้น แม้นับรวมเป็น 3 คำขอสำหรับ 02 ก็ไม่เกิน 4 ครั้ง
- เข้ารหัสด้วย cwebp คุณภาพ 92 ที่ 1672 × 941 px ภาพ 02 ขยายความกว้างจาก 1670 เป็น 1672 px ภาพ 01 ขนาดเดิม

## สัดส่วนจาก WebP หลังถอดรหัส

พิกัด (x,y) เริ่มมุมซ้ายบน หน่วย px เรียงจากกระหม่อมใต้เครื่องสวมศีรษะ → คาง → สะโพก → เข่า → ข้อเท้า → พื้นรองเท้าหรือฝ่าเท้า ระยะหัวเป็นเส้นตรงจุดแรกถึงจุดที่สอง ไม่รวมมงกุฎหรือเขา ความยาวทั้งตัวประมาณด้วยผลรวมระยะเส้นตรงระหว่างจุดติดกันตามแนวท่า ใช้ขาที่เห็นชัดหนึ่งข้างเพื่อเทียบกับท่ายืน คำนวณก่อนปัดเศษ

| ภาพ | ตัวละคร | หัว (px) | ทั้งตัว (px) | ทั้งตัว ÷ หัว | ช่วงที่ขอ | พิกัด |
|---|---|---:|---:|---:|---:|---|
| 02 | ยามา | 276.4 | 757.8 | 2.74 | 2.5–3.0 | (682,363) → (764,627) → (745,793) → (870,721) → (873,849) → (874,891) |
| 02 | ยมทัต | 188.0 | 598.2 | 3.18 | 3.0–3.5 | (1331,143) → (1312,330) → (1332,486) → (1290,597) → (1251,685) → (1251,723) |
| 01 | ยามา | 140.2 | 407.7 | 2.91 | 2.5–3.0 | (268,441) → (351,554) → (405,622) → (470,594) → (532,653) → (536,677) |
| 01 | ยมทัต | 136.5 | 439.9 | 3.22 | 3.0–3.5 | (947,281) → (921,415) → (950,531) → (856,538) → (824,587) → (824,618) |

กระหม่อมและข้อต่อบางจุดถูกมงกุฎ เสื้อผ้า หรือเกราะบัง จึงเป็นค่าประมาณจากภาพสองมิติ ท่าพับขาและมุมมองมีผลต่อระยะที่วัดได้ ในภาพ 02 ยมทัตยืนวัดตรงตามแกนตั้งได้อีกวิธีหนึ่ง คือ (723 − 143) ÷ (330 − 143) ≈ 3.10 หัว ภาพ 01 ตัวละครอยู่ใกล้ระยะเดียวกัน อัตราความยาวทั้งตัวประมาณ 1.08 เท่า ส่วน 02 ยามาอยู่หน้ากว่ายมทัต จึงเทียบความสูงจริงจากพิกเซลข้ามระยะโดยตรงไม่ได้

## ตรวจจากไฟล์ส่งมอบ

- ตรวจโครงสร้างด้วย webpinfo และถอดรหัสด้วย dwebp ทั้งสองไฟล์เป็นภาพนิ่ง WebP 1672 × 941 px
- ตรวจภาพเต็มและขยายดูมือ เท้า และอุปกรณ์ เห็นท่าที่สอดคล้องกับแขนสองข้าง ขาสองข้างต่อคน ไม่มีแขนขาเกิน ยามาใน 02 พับขาอีกข้างใต้ชายเสื้อ มือที่กางเห็นห้านิ้ว นิ้วของมือที่กำดาบหรือจับหนังสือบางส่วนถูกบัง แต่ละภาพมีดาบหนึ่งเล่ม ไม่พบข้อความอ่านได้
- ทดลองครอปด้วย FFmpeg `crop=752:940:460:0` ใช้ x=460–1211 และ y=0–939 ตัดแถวล่างหนึ่งพิกเซลให้ตรง 4:5 ภาพ 01 เห็นยมทัตครบรวมดาบและหนังสือ ภาพ 02 เห็นยามาครบรวมมงกุฎ มือยันพื้น ชายเสื้อ และเท้า อีกคนอยู่พ้นกรอบบางส่วนในแต่ละภาพ
- สำเนาใน [before/](before/) เก็บก่อนเขียนทับ ตรวจเทียบข้อมูลกับ HEAD ด้วย cmp

| ต้นฉบับ | SHA-256 |
|---|---|
| [01](before/story-th-01.webp) | `6f0740d5b752eec0fcebe87f07731afdec014ca640e297b8b8bf5411010e0925` |
| [02](before/story-th-02.webp) | `8536d84c39ad1d6b5e93c6a8fa463cb7e837b7d50d88c2e1946acb8f9c26fa19` |

<details>
<summary>คำสั่งที่ใช้กับ ImageGen ทั้งสี่รอบ</summary>

### 02 รอบแรก · ต้นฉบับ 02, yama-th-normal, yomathat-th-normal, cut-z4-arrive, story-th-03

> Edit image 1, a finished wide 16:9 Thai fantasy RPG cutscene. Redraw ONLY the two characters as super-deformed chibi, sensitive storytelling and clean polished cel-shaded linework. Preserve image 1's exact open-air judgement terrace background, camera, perspective, sunset clouds and rim light, centered empty throne and golden steps, both flaming braziers, mountains with glowing lava, stone floor, no roof. Match the illustrated rendering of reference 4 and 5.
> ESSENTIAL placement: LEFT foreground child kneeling at 41% of frame width. Move his entire figure a bit to the right and make him more compact so ALL of him from leftmost fingertip to hem is between 29% and 55% of canvas width, with empty stone foreground to his left. Feet at 93% frame height. Keep him the focus. Yama is a tiny red-skinned BOY exactly like image 2, with image 5's two small red horns, pointed ears, big round dark amber eyes, short black hair and Thai gold spire crown. Very big round skull, short stubby arms and legs. 2.7 heads tall if standing excluding crown. He has fallen to one knee, leaning forward. Small hand on viewer LEFT planted palm down fingers splayed on stone to hold himself up, other hand on his raised knee. One small bare foot planted, opposite leg folded beneath him. Black and red child robe edged in gold with a small tear at shoulder and dusty knee. No blood. Looking up-right towards brother, hurt but brave with soft worried brows raised in middle, a bead of sweat, small closed determined mouth, NO teeth, fangs, scowl, or eyelashes. No book.
> On RIGHT further back at 78% width, feet at 72% height, replace adult with unmistakably SD big brother Yomathat like image 3, purple skin, black hair, pointed ears, gold winged crown with red hexagonal jewel, stern amber eyes looking down left, compact layered black-red armor with gold scrollwork, red cape. STOCKY CHIBI body, huge wide round head (skull to chin is one third of his height without crown), short chunky legs and short arms. 3.2 heads high total without crown, larger than boy at same distance. He stands still with one fist by side, his other hand holds one sword angled down to touch floor at far right, no attack or magic. No book. Exactly two arms two legs each, anatomically clean small hands with five digits, only one blade, no writing, symbols resembling letters, captions, UI or watermark. Keep crowns entirely in frame.

### 02 รอบสอง · ภาพ 02 จากรอบแรก

> Precise composition edit of this very same finished 16:9 game illustration. Move the complete kneeling red child with his shadow RIGHTWARD by one half of his head width, about 160 pixels, so that the TIP OF HIS GOLD CROWN lines up vertically under the setting SUN, the center of his face sits vertically BELOW the LEFT EDGE OF THE THRONE, his rightmost foot now just beneath the right edge of the throne, and his left edge vertically below the left flaming torch. He is still left of center but close to middle. Fill the space left behind with matching stone ground and steps. This horizontal move is critical for a portrait crop. Preserve his exact pose, expression, cute worried round face, crown, horns, size, clothing, short arms, hand splayed on ground with four fingers and one thumb, other hand naturally resting over knee. Also make the standing purple brother's head including crown just 15 percent smaller, keeping chin at same height, allowing a little more sky above his crown. Keep his chibi proportions and entire body, one sword pointed down, costume, and expression otherwise identical. Freeze the entire background, no camera movement, no other changes, do not move the throne, sun or torches, no new items or text. Preserve all fine clean linework, rich color and sunset lighting.

### 01 รอบแรก · ต้นฉบับ 01, ภาพ 02 รอบสอง, yomathat-th-normal

> Precise character edit to IMAGE 1 ONLY. Preserve the 16:9 wide cutscene of image 1. KEEP the fallen red little boy on the LEFT EXACTLY unchanged, including his pose, size, crown, startled expression, costume, location and bare feet. KEEP the camera, open air judgment terrace with no roof, empty centered throne, two braziers, mountain lava, sunset lighting, stairs and foreground stones, and the same spectacular crescent arc of golden sword fire and flying rubble. No zoom.
> Replace just the tall swordsman on the right with the super deformed chibi PURPLE BROTHER from image 2. Match image 2's specific gold winged crown with hexagonal red jewel, large round face, pointed ears, black hair, short arms, chunky short legs, boots, compact black-red-gold armor and red cape. Use image 3 for book details and costume. He must be only 3.2 heads tall if standing straight, excluding the crown. Scale him to 1.4 times the size of the small seated child if both stood up, SHORT squat figure. Keep the dynamic low lunge pose of image 1. CRITICAL: place his big head directly below the RIGHT armrest of the central throne at 59% of image width, his entire body including his back foot, short flowing cape and book must fit within the MIDDLE of the picture, between 46% and 70% of picture width. Leave the rightmost quarter of terrace empty. His feet should be on same floor as little boy.
> Expression stern, eyes aimed down-left. He slashes with exactly ONE flaming sword outstretched to viewer left, gripped firmly in just ONE hand. Tip meets original fire arc. His opposite hand on viewer right securely clasps a closed dark red book with gold corners and round red seal close against his side. Keep legs and both boots clearly visible. Two arms, two legs per person, anatomically correct fingers. No extra weapons or people, no lettering, text or watermark. Retain the fine detailed, polished illustrated game style and colors.

### 01 รอบสอง · ภาพ 01 จากรอบแรก

> Precise position correction to this wide cutscene. Keep the exact illustration. Move the entire purple swordsman with his cape, feet, book and sword hand about 110 pixels LEFT so the tip of his crown is vertically aligned with the golden floor ornament just to the RIGHT of the throne's base, and his rightmost boot and the book are fully to the LEFT of the right flaming brazier, with a clear gap. His entire silhouette (cape, book, boots) must be inside the middle 40 percent of the picture. Keep his feet along the same horizontal row. Shorten the single blade a little to still meet the fire. Make ONLY his head and crown 15 percent smaller relative to his body, keeping him chibi and compact, with his chin at the same level. One fist grips the single flaming sword, other hand supports closed book. Repair the boy's raised hand to show his little palm with four fingers and one thumb, natural defensive gesture. Keep the boy on left otherwise identical. Preserve the exact golden flame crescent and sparks, open air landscape, throne, platform, stones, warm and cool lighting, colors, designs, camera and all other details. No additional items, people, lettering, text or watermark. Same polished detailed chibi game art, 16:9.

</details>
