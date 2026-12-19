# PT1b · ยามากอดหนังสือและภาพสนทนาครึ่งจอ

19 ธันวาคม 2569 · ภาพตัวอย่างสำหรับตัดสินใจ ยังไม่ได้เชื่อมกับเกม

เปิด [ภาพเทียบยามา](compare-yama.jpg) เพื่อดูสีผิว คิ้ว มงกุฎ และท่ากอดหนังสือเทียบกับตัวในเกม แล้วเปิด [ห้องกระทะ](mock-room-v2.jpg) เพื่อดูว่ายังอ่านสีหน้าตกใจได้ชัดแค่ไหนเมื่อย่อเหลือครึ่งจอ

## ภาพตัวละคร

- [ยามาปกติ](yama-th-normal-v2.png) และ [ยามาตกใจ](yama-th-surprised-v2.png) เป็น PNG RGBA 1024 × 1536 หันขวา 3/4 ยึดท่าแขนไขว้ สีผิว มงกุฎยอดสูง และชุดจาก `img/hero-yama.webp` ใช้ `img/hero-yama-profile.webp` ช่วยดูรายละเอียดวัสดุ ปกหนังสือมีเพียงเส้นขอบทอง
- [ภาพเทียบยามา](compare-yama.jpg) เรียงจากซ้ายเป็นตัวในเกมขยาย 2 เท่าด้วย nearest-neighbor ในทิศเดิม ตามด้วยภาพปกติ PT1 ภาพปกติ v2 และภาพตกใจ v2
- [ภาพรวมสี่สีหน้า](sheet-v2.jpg) แสดงยามาทั้งสองภาพคู่กับนิราปกติและกังวลจาก PT1 ทั้งภาพเทียบและภาพรวมมีขนาด 2400 × 1280 px
- ไฟล์ฐานจากงาน `20261219T073424Z-aaeae699/docs/art-reviews/2026-12-19-pt1/` ได้แก่ `yama-th-normal.png`, `nira-th-normal.png`, `nira-th-worried.png` และ `mock-town.jpg` ใช้นิราเดิมทั้งสองสีหน้าโดยไม่วาดใหม่หรือแก้สีต้นฉบับ

## ภาพจำลอง 1920 × 1080 px

| ภาพ | ผู้พูดด้านซ้าย | ผู้ฟังด้านขวา | ฉาก |
| --- | --- | --- | --- |
| [เมือง](mock-town-v2.jpg) | นิราปกติ “ท่านยามา วิญญาณดวงถัดไปมารอแล้วค่ะ” | ยามาปกติ | `img/theme-v4/map-th-city-v3.webp` ใช้คู่สไปรต์กลางลานจากภาพเมือง PT1 |
| [ห้องกระทะ](mock-room-v2.jpg) | ยามาตกใจ “เอ๊ะ! มาเร็วจัง” | นิรากังวล | `img/BG-Krata.webp` |
| [กรอบกลางจอ](mock-mobile-safe-v2.jpg) | นิราปกติ | ยามาปกติ | ภาพเมืองพร้อมเส้นแสดงพื้นที่กลางจอ 720 × 480 px |

ตัดขอบโปร่งก่อนย่อ ผู้พูดสูง 540 px (50%) ผู้ฟังสูง 522 px (48.3%) และหรี่สีด้วยชั้นม่วงเข้ม 39% ฐานทั้งคู่ชิดขอบล่างที่แถว 1079 ด้านข้างซ้อนหลังกรอบกว้าง 16–29 px กรอบทองรวมป้ายชื่อและขอบเกลี่ยสูง 259 px ไม่รวมเงา พิมพ์ข้อความและป้ายทั้งหมดด้วย Pillow ใช้ HarfBuzz จัดอักขระและ `art-src/promo/social/font/IBMPlexSansThai-SemiBold.ttf` รุ่น SB2 `670e589d` ขนาดบทพูด 50 px และชื่อ 44 px

## วิธีทำและผลตรวจไฟล์

ใช้ ImageGen ในตัว 2 ครั้ง นำภาพปกติมาเก็บขอบ ปรับ alpha ช่วง 16–238 ให้ครอบคลุม 0–255 และเกลี่ยสีผิวให้ใกล้ภาพพิกเซล ซ้อนเฉพาะคิ้ว ตา และปากจากภาพตกใจบนฐานเดียวกัน ตรวจขอบบนพื้นอ่อน พื้นตาราง และฉากมืด

- เปิดภาพทั้งเจ็ดซ้ำด้วย Pillow และตรวจขนาดกับโหมดสี ตรวจด้วย OpenCV พบพื้นที่ alpha มากกว่า 0 ต่อเนื่องเป็นชิ้นเดียวต่อภาพ ไม่มีพิกเซลขอบกึ่งโปร่งที่ RGB ทุกช่องเกิน 200
- เทียบ PNG ทั้งสองด้วย NumPy พบค่า alpha ต่างกัน 0 จุด พิกเซลที่ต่างทั้งหมดอยู่ในกรอบใบหน้า (383, 564) ถึง (757, 888) วัดจากซ้ายบนและไม่นับขอบขวากับล่าง
- ค่ามัธยฐาน RGB บริเวณหน้าผากต้นแบบ (173, 63, 64) ปกติ v2 (174, 63, 64) และตกใจ v2 (174, 63, 65) ใช้พื้นที่ (220, 160)–(252, 180) ในภาพพิกเซล และ (520, 565)–(620, 590) ใน PNG
- วัดกรอบจริงจาก alpha ก่อนรวมชั้นภาพ ตรวจภาพตัวละครและกล่องข้อความทับกรอบกลาง (600, 230)–(1320, 710) จำนวน 0 จุดทั้งสองฉาก ภาพกรอบกลางใช้ฉากเมืองเดียวกันเพิ่มเส้นกับป้ายภายหลัง เปิด JPEG ทั้งสามเทียบพื้นหลังซ้ำเพื่อตรวจตำแหน่งและฐานชิดขอบล่าง

## จุดที่ยังต้องดู

- ยามาปกติใช้คิ้วปลายตกและปากปิดเกือบตรง ที่ขนาดครึ่งจออาจอ่านเป็นกังวลเล็กน้อย ส่วนปากตกใจตั้งใจให้เล็กเพื่อคงบุคลิกสำรวม
- ภาพเมืองกลับซ้ายขวาทั้งสองตัวให้หันเข้าหากัน จึงสลับด้านแขนที่กอดหนังสือและตำแหน่งตราประทับด้วย
- กรอบกลางเป็นการตรวจภาพนิ่ง 16∶9 ยังไม่ได้ทดสอบบนมือถือจริงหรือจอสัดส่วนอื่น

## พรอมป์ที่ใช้

### ภาพปกติ

ภาพอ้างอิงตามลำดับคือยามาพิกเซลที่กลับไปทางขวาและขยายด้วย nearest-neighbor นิราปกติ PT1 และโปรไฟล์ยามา

> Redraw the boy from reference 1 as a single premium smooth cel-shaded SD dialogue portrait, for AVEGEE, vertical 1024 x 1536, transparent background. Reference 1 is the exact character model for EVERYTHING: silhouette, skin color, modest personality, tall crown and crossed-arm pose. Image 2 is ONLY the target clean cel illustration style and line quality of his companion (do not draw her). Image 3 only helps identify costume materials. Ignore image 3 pose, face and bright red color. No pixels or pixel art in output.
>
> Frame closely from the complete tall pointed spire to hips, robe cut straight across by bottom edge, no legs. Keep both elbows, ears and crown tip fully in frame. Chibi boy, oversized head, three quarter view facing screen RIGHT with gaze to the right, both eyes visible. Deep muted brick brown-red skin (#a44343) like reference 1, darker maroon at shadows, subtle warm blush. Pointed ears, two small oxblood horns, short black hair. Small shy, gentle, dutiful and well behaved child. Tender big dark amber brown eyes with cream whites and small glints, delicate eyebrows lifted slightly toward the center and drooping at the outer ends, very small closed almost level mouth, soft calm expression. No grin, no defiance, no slyness or angry brows.
>
> Reproduce the high tapered tiered Thai gold crown with tall graceful flame finial and pointed lotus petals of image 1. Black outer robe, broad gold cuffs and piping, crimson inner robe and red shoulder mantle with gold edge. CRUCIAL: tightly cuddling a closed burgundy book vertically flat against his heart, FOREARMS CROSSED one above the other wrapping across the book. One red hand reaches across the front cover towards screen left gripping the spine near the top, the other arm wraps under and across the lower cover, its hand tucked behind the opposite elbow, as in reference 1. Cream page edges visible along top. Blank cover with a fine gold border. Crisp dark aubergine contour lines and carefully placed highlights on polished gold, precise clean cel shadow shapes. No text, lettering, numbers, marks, watermark, staff, scenery, aura, cast shadow or white keyline.

### ภาพตกใจ

ภาพอ้างอิงคือภาพปกติที่ได้จากครั้งแรกก่อนเก็บขอบและปรับสี

> Edit this exact AVEGEE cel shaded SD portrait. Change only the boy's facial expression to a small, polite, startled "oh": widen his eyes a little, gently lift both curved eyebrows slightly higher, part the lips into a very small round open O mouth. He is a shy dutiful child mildly surprised, not excited or scared. Keep his eyes looking RIGHT, same iris color and size and glints. Maintain the exact same skin tone and shading, and keep the entire rest identical and registered pixel for pixel, especially the position and size of his face, head, horns, ears, crown, crossed arms hugging his book, robe, linework, silhouette and framing. No symbols, words, text, sweat or extra marks. Transparent background, vertical 1024 x 1536.
