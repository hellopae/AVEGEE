# PT1 · ภาพตัวละครขณะสนทนาในโซน 1

19 ธันวาคม 2569 · ชุดภาพสำหรับเลือกแนวทาง ยังไม่ได้เชื่อมกับเกม

เริ่มดูที่ [ภาพเมือง](mock-town.jpg) และ [ห้องกระทะ](mock-room.jpg) เพื่อเทียบระยะของผู้พูดกับผู้ฟัง แล้วเปิด [ภาพเทียบสีหน้า](sheet.jpg) เพื่อดูรายละเอียดทั้งสี่ภาพบนพื้นตาราง

| ตัวละคร | ภาพปกติ | สีหน้าที่สอง | ทิศของไฟล์ PNG |
| --- | --- | --- | --- |
| ยามา | [ยิ้มเล็ก กอดสมุดบันทึกกรรม](yama-th-normal.png) | [ตกใจ](yama-th-surprised.png) | หันขวา 3/4 |
| นิรา | [ยิ้มบาง ถือเอกสารกับตราประทับ](nira-th-normal.png) | [กังวล](nira-th-worried.png) | หันซ้าย 3/4 |

## ภาพจำลอง

- **เมือง** ใช้ส่วนกลางของ `img/theme-v4/map-th-city-v3.webp` และวางสไปรต์ทั้งคู่บนลานหน้าบันได นิราอยู่ซ้าย พูดว่า “ท่านยามา วิญญาณดวงถัดไปมารอแล้วค่ะ” ยามาอยู่ขวา ลดขนาดและความสว่างของผู้ฟัง กลับภาพทั้งคู่ในฉากนี้เพื่อให้หันเข้าหากัน
- **ห้องกระทะ** ใช้ `img/BG-Krata.webp` ยามาอยู่ซ้าย พูดว่า “เอ๊ะ! มาเร็วจัง” นิราอยู่ขวาแสดงความกังวล ใช้ทิศเดิมของภาพวาด
- **[กรอบกลางจอ](mock-mobile-safe.jpg)** ใช้ภาพเมืองเดิม เพิ่มเส้นสีเขียวแสดงพื้นที่ 720 × 480 พิกเซล จาก (600, 230) ถึง (1320, 710) วัดจากมุมบนซ้าย ไม่นับขอบขวาและล่าง ตรวจชั้นภาพครึ่งตัวและกล่องข้อความก่อนใส่เส้น พบพิกเซลที่ทับพื้นที่นี้ 0 จุด
- จัดภาพด้วย Pillow บนผืน 1920 × 1080 พิกเซล วาดกรอบทองและพิมพ์ข้อความทั้งหมดด้วย Pillow ใช้ HarfBuzz จัดอักขระไทยและใช้ `font/IBMPlexSansThai-SemiBold.ttf` จาก SB2 ขนาดบทพูด 50 px และชื่อ 46 px ภาพรวมสี่สีหน้าขนาด 2400 × 1070 พิกเซล

## จุดที่อยากให้ดู

- ยามาใช้ทรงมงกุฎเตี้ยตามรูปโปรไฟล์ในเกม ยอดสั้นกว่าในแบนเนอร์ เลือกคิ้วโค้งและยิ้มปิดปากเพื่อให้อ่านว่าอ่อนโยน นิราใช้ชุดและทรงผมจากชีตเดินรุ่นใหม่ ผมเทาติดม่วงและตาสีอำพัน
- ภาพเมืองกลับด้านทั้งตัว จึงสลับตำแหน่งตราประทับและสาบชุดด้วย จุดนี้ควรพิจารณาหากต้องรักษาด้านของเครื่องแต่งกายในทุกฉาก
- กรอบกลางจอเป็นข้อเสนอสำหรับภาพนิ่ง 16∶9 ที่จัดวางไว้ ยังไม่ได้ตรวจบนมือถือจริง จออัตราส่วนอื่น หรือเวลาตัวละครเดินชิดขอบ

## วิธีทำและผลตรวจไฟล์

ใช้ ImageGen ในตัว 4 ครั้ง ภาพหลักสองภาพและการแก้สีหน้าจากภาพหลักอีกตัวละหนึ่งครั้ง ตัดจุดโปร่งจางที่หลุดออกจากแนวเส้น ปรับ alpha ให้ส่วนทึบเป็น 255 และเก็บขอบกึ่งโปร่งไว้ ใช้ภาพปกติเป็นฐาน ซ้อนเฉพาะบริเวณใบหน้าจากภาพแก้สีหน้าและปรับสีผิวบริเวณรอยต่อให้กลืนกัน

เปิดไฟล์ผลลัพธ์ซ้ำด้วย Pillow ตรวจ PNG ทั้งสี่เป็น RGBA 1024 × 1536 มี alpha ตั้งแต่ 0 ถึง 255 ตรวจด้วย OpenCV พบส่วนที่มี alpha มากกว่า 0 ต่อเนื่องเป็นชิ้นเดียวในแต่ละภาพ ไม่มีพิกเซลขอบกึ่งโปร่งที่ค่า RGB ทั้งสามเกิน 200 ตรวจด้วยตาบนพื้นอ่อน ตาราง และฉากมืดด้วย

| ผลเปรียบเทียบพิกเซลสองสีหน้า | กรอบที่ใช้ตรวจใบหน้า (ซ้าย, บน, ขวา, ล่าง) | พิกเซลต่างนอกกรอบ | พิกเซล alpha ต่างทั้งภาพ |
| --- | --- | ---: | ---: |
| ยามา | (390, 420, 800, 800) | 0 | 0 |
| นิรา | (230, 400, 640, 754) | 0 | 0 |

## แหล่งภาพและพรอมป์

ใช้รูปโปรไฟล์และชีตจาก `img/` ใน worktree นี้ คัดลอกแบนเนอร์ `art-src/promo/social/avegee-banner-master-A-3840x2160.png` และฟอนต์จากโฟลเดอร์เดียวกันผ่าน Git ที่รุ่น SB2 `670e589d` มาใช้ชั่วคราว ตัดเฉพาะตัวละครจากแบนเนอร์เป็นภาพอ้างอิง

### yama-th-normal

ภาพอ้างอิงตามลำดับ — hero-yama-profile.webp · ยามาในแบนเนอร์ · yama-rig-v1/th-book.webp

> Draw ONE new polished AVEGEE Thai RPG dialogue portrait of Yama, matching the exact little boy in image 1 (primary face, crown, clothing and book reference). Image 2 is the cel shading, linework and three-quarter style reference, but turn him the other way. Image 3 shows costume only. Transparent PNG, vertical 2:3 aspect 1024 x 1536, clean alpha. Big SD head, framed very closely from complete crown tip to hips, no legs, bottom edge cuts across the robe, both elbows fully inside. Fill almost the entire canvas with him. Turn both head and body THREE QUARTERS TOWARDS THE VIEWER'S RIGHT, his nose and gaze point to the right edge of the image, both eyes visible. Sweet well-behaved child, gentle tiny closed smile, relaxed softly arched brows, bright oversized glossy brown amber eyes with white sparkles, round warm red cheeks with soft peach blush, pointed red ears, short black hair, two small red horns, domed Thai golden crown with lotus motifs and short tiered gold spire like image 1. Black robe with wide gold cuffs and trim and red inner tunic. Hugging his closed burgundy karma record book upright at his chest with both small red hands, plain gold border with one central golden diamond on an otherwise BLANK cover. Premium smooth cel-shaded illustration, rich saturated colors, thick crisp near-black aubergine outer contours, refined clean highlights on gold. No sly smile, no frown, no angry brows, no staff. No text, letters, numbers, logo, UI, scenery, aura, external glow, white outline, cast shadow or ground.

### yama-th-surprised

ภาพอ้างอิงตามลำดับ — ภาพหลักยามาจาก ImageGen

> Edit this AVEGEE game portrait, changing ONLY the facial expression to cute innocent surprise. Keep exact same character in exactly the same location. Show Yama with wide open round sparkling amber brown eyes still looking screen right, both brows raised softly up in surprise, and a tiny open O mouth, like an adorable child saying Oh! Gentle and sweet, not scared, no sweat drops or symbols. Keep all other pixels unchanged, including the entire dark outline, red cheeks, horns, crown, book, hands, body, pose, lighting, scale and framing. Preserve the existing polished cel-shaded rendering. Exactly 1024x1536, transparent alpha background. No text, lettering, effects or new objects.

### nira-th-normal

ภาพอ้างอิงตามลำดับ — crew-nira-walk-v3.webp · นิราในแบนเนอร์ · crew-nira-profile.webp · ยามาในแบนเนอร์

> Draw ONE new polished AVEGEE Thai RPG dialogue portrait of Nira. Image 1 is her primary model sheet: preserve exact look, pose, costume, desk stamp and stacked documents. Image 2 shows her cel shading and face, image 3 secondary details only. Image 4 is the matching game's linework and eye rendering style only, do NOT draw him. Vertical 2:3 transparent PNG 1024 x 1536, clean alpha. Big SD chibi head, close framing from complete hair bun to hips, no legs, bottom edge cuts across skirt. Keep both elbows, ears, stamp and all documents fully inside frame. Fill almost the entire canvas. Head, body and gaze in three-quarter view facing the viewer's LEFT like image 1, nose toward left edge, both eyes visible. Composed, neat female assistant with pale lavender skin, pointed elf ears, two small pale lavender horns on her forehead, grey hair with muted lilac highlights in a very neat high round bun tied with a slim gold band. Big luminous amber-gold eyes with white sparkles and dark upper lashes. Serene, thoughtful and attentive, relaxed brows and a very slight gentle closed smile. High-collared charcoal-black uniform with slim gold piping and cuffs, dark red wrap skirt with gold trim. Both lavender hands supporting a tidy thick stack of buff blank paper files at chest level with one small upright wooden rubber stamp resting on top. Premium smooth cel-shaded illustration, rich colors, thick crisp near-black aubergine outer contours, refined clean highlights. No pixelation, no angry look, no text, letters, marks, numbers, logo, UI, scenery, aura, external glow, white outline, cast shadow or ground.

### nira-th-worried

ภาพอ้างอิงตามลำดับ — ภาพหลักนิราจาก ImageGen

> Edit this AVEGEE game portrait, changing ONLY the facial expression to unmistakably worried concern. Keep exact same character in exactly the same location. Nira is quietly anxious: inner ends of eyebrows raised sadly towards the middle, outer ends droop, wide golden eyes still looking screen left with a worried look, tiny slightly parted downturned mouth. No tears, no sweat drops, no symbols. Keep all other pixels unchanged, including the entire dark outline, lavender skin, hair bun, horns, documents, stamp, hands, body, pose, lighting, scale and framing. Preserve the existing polished cel-shaded rendering. Exactly 1024x1536, transparent alpha background. No text, lettering, effects or new objects.
