# YA1b · ยามาหน้าสอบสวน

เพิ่มภาพ 12 ไฟล์จากฐาน `77bb64e5` ใน `img/yama-animation-v1/{asia,west,cyberhell}/trial-{think,scratch,thumbsUp,doze}.webp` ไม่ได้เปลี่ยนโค้ดหรือผูกไฟล์กับหน้าสอบสวน

## ภาพเทียบและตัวอย่างเคลื่อนไหว

แต่ละแผ่นเทียบกับ book-idle คอลัมน์ 0 ทางซ้าย แถวล่างแสดงเฟรม 2 บนฉาก BG-Turn-Base โดยย่อความสูงตอนยืนเป็น 97 px

| โซน | เทียบ 4 เฟรม | จับคาง | เกาหัว | ยกนิ้วโป้ง | สัปหงก | ขอบว่างน้อยสุด |
|---|---|---|---|---|---|---:|
| asia | [sheet](sheet-asia.png) | [think](asia-think.gif) | [scratch](asia-scratch.gif) | [thumbsUp](asia-thumbsUp.gif) | [doze](asia-doze.gif) | 38 px |
| west | [sheet](sheet-west.png) | [think](west-think.gif) | [scratch](west-scratch.gif) | [thumbsUp](west-thumbsUp.gif) | [doze](west-doze.gif) | 40 px |
| cyberhell | [sheet](sheet-cyberhell.png) | [think](cyberhell-think.gif) | [scratch](cyberhell-scratch.gif) | [thumbsUp](cyberhell-thumbsUp.gif) | [doze](cyberhell-doze.gif) | 40 px |

## วิธีประกอบและตรวจไฟล์

- ใช้สำเนาสคริปต์ compose.py และ review.py จาก YA1 พร้อมมาสก์และภาพต้นฉบับ ปรับพิกัดให้เข้ากับแต่ละชุดในพื้นที่ทำงานชั่วคราว ใช้ ImageGen ในตัว 3 ครั้งจากงบ 12 ครั้ง โดยครอปช่องแรกจากแถว 0 ของ book-idle ของแต่ละชุดที่ (40,80) ถึง (280,390) ขยาย 4 เท่าแบบ nearest เป็นภาพอ้างอิง
- แยกแขนจากภาพร่าง กลับด้านเฉพาะแขนที่วาดมาคนละข้างกับท่าหลัก เติมส่วนเสื้อและขอบหนังสือที่เคยถูกบัง ใช้ศีรษะเดิมและเลื่อนสายตาตามท่า มือฝั่งซ้ายของจอประคองหนังสือตลอด พู่ของชุดเอเชียเคลื่อนตามแขนเสื้อ ช่วงเกาหัวยกมือถึงผมข้างหูหรือขอบหูใต้หมวก ตรวจภาพขยายแล้วไม่เห็นมือทะลุหมวกหรือเขา
- ท่า doze ใช้ฐานเดิมกับตาหลับจากคอลัมน์ 2 ของโซนเดียวกัน และมาสก์ตาปรือจากภาพ inbetweens ของ YA1 หมุนรอบจุด x=146 ที่ y สูงสุดของเส้น TRIAL_CHIN ใน src/yama-trial-idle.js ตามลำดับ −0.7°, −3°, −4.5°, +0.65° ด้วย Pillow และเลื่อนลง 2, 9, 14, 1 px
- อ่าน WebP ที่บันทึกแล้วด้วย Pillow และ NumPy ตรวจรูปแบบ RGBA 1280×480 แถวเดียว แบ่งเป็น 4 ช่อง 320×480 ที่มีข้อมูลภาพต่างกัน ตรวจระยะขอบทุกพิกเซลที่มี alpha และตรวจเส้นรอบนอกด้วย flood fill จากมุมภาพที่เกณฑ์ alpha 8 ไม่พบพิกเซลเส้นรอบนอกที่ R, G, B ทุกช่องมีค่าตั้งแต่ 220 ขึ้นไป
- เทียบพิกเซล RGBA ทั้งสองเท้ากับ book-idle แถว 0 คอลัมน์ 0 ตรงกันทุกเฟรม ชุดเอเชียตรวจ y ตั้งแต่ 413 และ x ต่ำกว่า 194 รวมถึงทุกคอลัมน์ตั้งแต่ y=427 เพื่อแยกพู่ออกจากรองเท้า ส่วนอีกสองชุดตรวจทุกคอลัมน์ตั้งแต่ y=390 ตรวจพื้นที่มือจับหนังสือที่คงเดิมในแต่ละชุดตามกรอบซ้ายบนและขวาล่างแบบไม่รวมปลาย ได้แก่ asia (114,325)–(144,351), west (118,318)–(142,334), cyberhell (122,324)–(151,346)
- เปิด GIF กลับครบ 12 ไฟล์ ตรวจขนาด 320×480 ภาพและเวลาทั้ง 6 เฟรมต่อไฟล์ เริ่มและจบที่ idle ค้างด้านละ 600 ms คั่นด้วยท่าจริง 4 เฟรม เฟรมละ 300 ms รวมท่า 1.2 วินาที
- ตรวจด้วยตาที่ความสูงอ้างอิง 97 px เห็นท่าจับคางพร้อมเหลือบตา เกาข้างศีรษะ ยกนิ้วโป้ง และหลับก้มหน้า ท่าจับคางมีช่วงเคลื่อนมือน้อยที่สุด ยังไม่ได้ทดสอบในหน้าสอบสวนจริง

## ตารางวัดจากภาพที่ส่งออก

หน่วยเป็น px จุดกำเนิดอยู่มุมซ้ายบนช่อง แบ่งเท้าที่ x=160 ตามด้านจอ ใช้ alpha มากกว่า 8 ค่า x ของเท้าเป็นค่าเฉลี่ยตำแหน่งในแถวล่างสุดของแต่ละฝั่ง และ y เป็นขอบล่างของแถวนั้น Δ คือผลต่างมากสุดเมื่อเทียบกับ idle ของชุดเดียวกัน ยอดหัวนับรวมหมวกและเขา ความสูงหัววัดจากยอดถึงแนวหมุนใต้คางหลังเลื่อนลง ความสูงรวมวัดถึงพื้น กรอบ alpha คิดทุกพิกเซลที่ alpha มากกว่า 0 แบบไม่รวมขอบขวาและล่าง

### asia

| ท่า | เฟรม | เท้าซ้าย (x, y) | เท้าขวา (x, y) | Δ | ยอดหัว y | คาง y | ความสูงหัว | สูงรวม | กรอบ alpha |
|---|---:|---|---|---:|---:|---:|---:|---:|---|
| book-idle | 0 | (121.0, 440) | (175.5, 440) | 0 | 120 | 295 | 175 | 320 | (82, 120, 225, 440) |
| think | 0 | (121.0, 440) | (175.5, 440) | 0 | 120 | 295 | 175 | 320 | (82, 120, 236, 440) |
| think | 1 | (121.0, 440) | (175.5, 440) | 0 | 120 | 295 | 175 | 320 | (82, 120, 225, 440) |
| think | 2 | (121.0, 440) | (175.5, 440) | 0 | 120 | 295 | 175 | 320 | (82, 120, 225, 440) |
| think | 3 | (121.0, 440) | (175.5, 440) | 0 | 120 | 295 | 175 | 320 | (82, 120, 230, 440) |
| scratch | 0 | (121.0, 440) | (175.5, 440) | 0 | 120 | 295 | 175 | 320 | (82, 120, 246, 440) |
| scratch | 1 | (121.0, 440) | (175.5, 440) | 0 | 120 | 295 | 175 | 320 | (82, 120, 282, 440) |
| scratch | 2 | (121.0, 440) | (175.5, 440) | 0 | 120 | 295 | 175 | 320 | (82, 120, 281, 440) |
| scratch | 3 | (121.0, 440) | (175.5, 440) | 0 | 120 | 295 | 175 | 320 | (82, 120, 232, 440) |
| thumbsUp | 0 | (121.0, 440) | (175.5, 440) | 0 | 120 | 295 | 175 | 320 | (82, 120, 246, 440) |
| thumbsUp | 1 | (121.0, 440) | (175.5, 440) | 0 | 120 | 295 | 175 | 320 | (82, 120, 262, 440) |
| thumbsUp | 2 | (121.0, 440) | (175.5, 440) | 0 | 120 | 295 | 175 | 320 | (82, 120, 270, 440) |
| thumbsUp | 3 | (121.0, 440) | (175.5, 440) | 0 | 120 | 295 | 175 | 320 | (82, 120, 231, 440) |
| doze | 0 | (121.0, 440) | (175.5, 440) | 0 | 122 | 297 | 175 | 318 | (82, 122, 226, 440) |
| doze | 1 | (121.0, 440) | (175.5, 440) | 0 | 129 | 304 | 175 | 311 | (82, 129, 229, 440) |
| doze | 2 | (121.0, 440) | (175.5, 440) | 0 | 135 | 309 | 174 | 305 | (82, 135, 232, 440) |
| doze | 3 | (121.0, 440) | (175.5, 440) | 0 | 120 | 296 | 176 | 320 | (82, 120, 225, 440) |

### west

| ท่า | เฟรม | เท้าซ้าย (x, y) | เท้าขวา (x, y) | Δ | ยอดหัว y | คาง y | ความสูงหัว | สูงรวม | กรอบ alpha |
|---|---:|---|---|---:|---:|---:|---:|---:|---|
| book-idle | 0 | (114.5, 438) | (184.5, 440) | 0 | 130 | 293 | 163 | 310 | (84, 130, 235, 440) |
| think | 0 | (114.5, 438) | (184.5, 440) | 0 | 130 | 293 | 163 | 310 | (84, 130, 235, 440) |
| think | 1 | (114.5, 438) | (184.5, 440) | 0 | 130 | 293 | 163 | 310 | (84, 130, 235, 440) |
| think | 2 | (114.5, 438) | (184.5, 440) | 0 | 130 | 293 | 163 | 310 | (84, 130, 235, 440) |
| think | 3 | (114.5, 438) | (184.5, 440) | 0 | 130 | 293 | 163 | 310 | (84, 130, 235, 440) |
| scratch | 0 | (114.5, 438) | (184.5, 440) | 0 | 130 | 293 | 163 | 310 | (84, 130, 248, 440) |
| scratch | 1 | (114.5, 438) | (184.5, 440) | 0 | 130 | 293 | 163 | 310 | (84, 130, 263, 440) |
| scratch | 2 | (114.5, 438) | (184.5, 440) | 0 | 130 | 293 | 163 | 310 | (84, 130, 264, 440) |
| scratch | 3 | (114.5, 438) | (184.5, 440) | 0 | 130 | 293 | 163 | 310 | (84, 130, 235, 440) |
| thumbsUp | 0 | (114.5, 438) | (184.5, 440) | 0 | 130 | 293 | 163 | 310 | (84, 130, 250, 440) |
| thumbsUp | 1 | (114.5, 438) | (184.5, 440) | 0 | 130 | 293 | 163 | 310 | (84, 130, 244, 440) |
| thumbsUp | 2 | (114.5, 438) | (184.5, 440) | 0 | 130 | 293 | 163 | 310 | (84, 130, 247, 440) |
| thumbsUp | 3 | (114.5, 438) | (184.5, 440) | 0 | 130 | 293 | 163 | 310 | (84, 130, 235, 440) |
| doze | 0 | (114.5, 438) | (184.5, 440) | 0 | 131 | 295 | 164 | 309 | (84, 131, 237, 440) |
| doze | 1 | (114.5, 438) | (184.5, 440) | 0 | 136 | 302 | 166 | 304 | (84, 136, 242, 440) |
| doze | 2 | (114.5, 438) | (184.5, 440) | 0 | 140 | 307 | 167 | 300 | (84, 140, 245, 440) |
| doze | 3 | (114.5, 438) | (184.5, 440) | 0 | 131 | 294 | 163 | 309 | (82, 131, 235, 440) |

### cyberhell

| ท่า | เฟรม | เท้าซ้าย (x, y) | เท้าขวา (x, y) | Δ | ยอดหัว y | คาง y | ความสูงหัว | สูงรวม | กรอบ alpha |
|---|---:|---|---|---:|---:|---:|---:|---:|---|
| book-idle | 0 | (109.5, 440) | (178.5, 440) | 0 | 132 | 290 | 158 | 308 | (79, 132, 233, 440) |
| think | 0 | (109.5, 440) | (178.5, 440) | 0 | 132 | 290 | 158 | 308 | (79, 132, 233, 440) |
| think | 1 | (109.5, 440) | (178.5, 440) | 0 | 132 | 290 | 158 | 308 | (79, 132, 233, 440) |
| think | 2 | (109.5, 440) | (178.5, 440) | 0 | 132 | 290 | 158 | 308 | (79, 132, 233, 440) |
| think | 3 | (109.5, 440) | (178.5, 440) | 0 | 132 | 290 | 158 | 308 | (79, 132, 233, 440) |
| scratch | 0 | (109.5, 440) | (178.5, 440) | 0 | 132 | 290 | 158 | 308 | (79, 132, 236, 440) |
| scratch | 1 | (109.5, 440) | (178.5, 440) | 0 | 132 | 290 | 158 | 308 | (79, 132, 257, 440) |
| scratch | 2 | (109.5, 440) | (178.5, 440) | 0 | 132 | 290 | 158 | 308 | (79, 132, 258, 440) |
| scratch | 3 | (109.5, 440) | (178.5, 440) | 0 | 132 | 290 | 158 | 308 | (79, 132, 233, 440) |
| thumbsUp | 0 | (109.5, 440) | (178.5, 440) | 0 | 132 | 290 | 158 | 308 | (79, 132, 238, 440) |
| thumbsUp | 1 | (109.5, 440) | (178.5, 440) | 0 | 132 | 290 | 158 | 308 | (79, 132, 246, 440) |
| thumbsUp | 2 | (109.5, 440) | (178.5, 440) | 0 | 132 | 290 | 158 | 308 | (79, 132, 248, 440) |
| thumbsUp | 3 | (109.5, 440) | (178.5, 440) | 0 | 132 | 290 | 158 | 308 | (79, 132, 233, 440) |
| doze | 0 | (109.5, 440) | (178.5, 440) | 0 | 134 | 292 | 158 | 306 | (79, 134, 235, 440) |
| doze | 1 | (109.5, 440) | (178.5, 440) | 0 | 141 | 299 | 158 | 299 | (80, 140, 239, 440) |
| doze | 2 | (109.5, 440) | (178.5, 440) | 0 | 146 | 304 | 158 | 294 | (80, 145, 242, 440) |
| doze | 3 | (109.5, 440) | (178.5, 440) | 0 | 132 | 291 | 159 | 308 | (78, 132, 232, 440) |

## พรอมป์ ImageGen ที่ใช้

ใช้พรอมป์เดียวกันทั้งสามครั้ง โดยแทน `{costume}` ตามชุดด้านล่าง

- **asia** — Preserve the tall black court hat and golden pin, crimson kimono with blue gradient, gold trim, cherry blossom embroidery and long wide trailing bell sleeves. Show the complete draping sleeve including the hem in every cell
- **west** — Keep bronze horned viking helmet, fur cloak behind the body, forest green sleeves with narrow gold embroidered biceps band and dark crimson gauntlets trimmed in broad patterned gold at wrists, brown belt with side pouch
- **cyberhell** — Keep angular black peaked hat with cyan gem and cyan trim, high collar, black techno armor, purple and silver pauldron with subtle cyan accent, dark charcoal sleeves with silver bands around wrists and glowing cyan accents

```text
Use case: identity-preserve. Edit target: supplied crop from little Yama's book-idle game sprite. Make ONE square TRANSPARENT PNG sprite sheet of 4 different upper-body key poses of the SAME character, two columns, two rows evenly spaced with wide transparent gutters. Frame each from top of headdress down through belt to mid thighs, identical scale. No feet. Retain the original pixel-art rendering, fine dark contour, very dark brown-red skin, red horns and pointed ears, tiny somber closed mouth, gentle concerned downsloping brows, facing front. {costume}. Only change the arm on viewer's RIGHT. Viewer LEFT arm stays just as drawn tightly hugging that same small upright book to chest with hand across cover. Show the right edge of book and the robe and belt beneath the moving arm. Only two arms total. Small bare deep red hands, natural fingers and clear silhouette. Keep the arms compact.
Top LEFT: thinking, viewer-right elbow bent in front, curled fingers under chin, index finger rests along cheek beside mouth, thumb supporting chin, glancing upward.
Top RIGHT: puzzled, viewer-right elbow lifted outward, curled fingers scratching at side of head just above pointed ear BELOW the hat. Keep the helmet and horns entirely clear of the fingers.
Bottom LEFT: viewer-right elbow beside waist, forearm raised vertically, relaxed cupped hand with fingers slightly apart raised BESIDE ear, clear transparent gap between ear and hand, preparing to scratch.
Bottom RIGHT: very clear THUMBS UP beside right cheek, bent elbow, one long upright thumb well above curled four fingers, serious quiet approval.
No cropped hands, no additional hands, no dangling arm, no smile, no text, no effects or panel lines, no shadow outside sprite. True alpha.
```
