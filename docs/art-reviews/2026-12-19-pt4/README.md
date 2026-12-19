# PT4 · ภาพสนทนาโซนปัจฉิม

19 ธ.ค. 2569 · 9 ตัวละคร · 11 ภาพ

[เทียบเฟรมเดินกับภาพสนทนา](compare.jpg) · [ดูทุกสีหน้า](sheet.jpg)

## ไฟล์และต้นแบบ

ชื่อไฟล์ใช้รูปแบบ `<key>-west-<สีหน้า>` ต้นฉบับอยู่ใน [art-src/talk-portraits](../../../art-src/talk-portraits) เป็น PNG RGBA 1024 × 1536 และไฟล์เกมอยู่ใน [img/talk](../../../img/talk) เป็น WebP RGBA 640 × 960

| ตัวละคร | key | สีหน้า | จุดเทียบกับต้นแบบปัจฉิม |
|---|---|---|---|
| ยามา | yama | normal, surprised | หันขวา 3/4 ผิวแดงน้ำตาล คิ้วอ่อน หมวกเหล็กมีเขา ผ้าคลุมขนสีครีม เสื้อเขียวขอบถัก ไขว้แขนกอดหนังสือ |
| นิรา | nira | normal, worried | มวยผมม่วง ชุดหนังขอบแดงทอง ผ้าคลุมขนเทา มีดสั้น เอกสารและตราประทับ |
| โพเอน่า | taan | normal | ผิวเทา เขาสั้น ผ้าพันคอแดงเข้ม เกราะไหล่ร้าวและด้ามอาวุธ |
| อ็อกเนียน | plerng | normal | ผมไฟ รอยเขม่าที่แก้ม เสื้อพับแขน ถุงมือและส้อมไฟสองง่าม |
| ซิบิล | kan | normal | เขาโค้ง แว่นตาข้างเดียวมีโซ่ เสื้อปะ และหนังสือแสงฟ้า |
| เกรซ | boon | normal | ผมขาว เขาฟ้า ผ้ากันเปื้อน ผ้าพับสีแดงและตะเกียงทอง |
| นัวร์ | dam | normal | หูและปีกค้างคาว ตาปรือ ผ้ากันเปื้อนเปื้อนเขม่าและถังถ่าน |
| แวน เฮลซิง | guard | normal | หมวกปีกกว้าง ผมและหนวดสีเงิน โคมไฟ หน้าไม้และหลักไม้ |
| คนงานอสูร | worker | normal | หมวกมีเขา ปกขนสัตว์ ถุงมือหนัง เชือกและประแจ |

ยามาหันขวา อีก 8 ตัวหันซ้าย ภาพเทียบใช้เฟรมเดินหนึ่งเฟรมต่อคนและเพิ่มมุมข้างของยามา บางเฟรมกลับซ้ายขวาเพื่อให้เทียบทิศเดียวกับภาพสนทนา

- ยามาอิง `img/West/hero-yama-west-walk-4dir-v2.webp` และ `hero-yama-west-profile.webp` นิราอิง `crew-nira-west-walk-v3.webp` ทีมอื่นอิง `img/West/crew-<key>-west-walk-v2.webp` คนงานอิง `img/worker-rig-v1/west-walk.webp` และ `img/workers/worker-west-sheet-v2.webp`
- **เกรซใช้ฉบับหญิง** ตาม [crewArt ใน ui.js](../../../src/ui.js#L2877) และ [art.js](../../../src/art.js#L142) ซึ่งเลือก `crew-boon-west-f.webp` และ `crew-boon-west-profile-f.webp` ภาพแนะนำตัวก็เลือก `crew-boon-west-cutscene-f.webp` ตาม [zone-introductions.js](../../../src/zone-introductions.js#L19) ส่วน [ชีตเดิน](../../../src/crew-walk-assets.js#L839) ยังใช้ `crew-boon-west-walk-v2.webp` ที่ไม่มีผมขาว จึงแสดงทั้งเฟรมเดินและภาพยืนฉบับหญิงในช่อง 06
- **ยามคือแวน เฮลซิง** ตาม [GUARD_NAMES.west](../../../src/data.js#L759) และ [art.js](../../../src/art.js#L141) ใช้ภาพยืนและโปรไฟล์ `img/z3-events/guard-vanhelsing-west*.webp` ประกอบเฟรมเดินในช่อง 08
- เทียบสไตล์กับภาพโซน 1 ที่มีใน worktree นี้ ได้แก่ `img/talk/yama-th-*.webp` และ `img/talk/nira-th-*.webp` ตัวที่เหลืออิงหน้าตาจากชีตปัจฉิม ยังไม่ได้เทียบกับ PT2 ใน worktree ภายนอก

## การตรวจไฟล์

ใช้ ImageGen ในตัววาดภาพโดยไม่มีตัวอักษร จัดข้อความในภาพรีวิวแยกภายหลัง ใช้ภาพปกติเป็นฐานร่วมและเปลี่ยนเฉพาะบริเวณคิ้ว ตา และปากของภาพสีหน้าที่สอง

- ถอดรหัส PNG และ WebP ครบ 22 ไฟล์ ตรวจขนาด โหมด RGBA และความโปร่งใสตรงขอบบน ซ้าย ขวา แต่ละภาพมีพื้นที่ตัวละครต่อเนื่องชิ้นเดียวที่ alpha ตั้งแต่ 16 ขึ้นไป
- เข้ารหัสด้วย `cwebp -q 85` ภาพเดี่ยว 7 ภาพใช้แบบสูญเสียข้อมูล ส่วนยามาและนิราทั้ง 4 ภาพเพิ่ม `-near_lossless 65 -exact` เพื่อให้ส่วนที่อยู่นอกใบหน้าเหมือนกันทุกพิกเซล ไฟล์กลุ่มนี้มีขนาดประมาณ 433–440 KiB ต่อภาพ
- เทียบพิกเซลทั้งสองคู่หลังถอดรหัส ค่า alpha ตรงกันทั้งภาพทั้ง PNG และ WebP ใน WebP ของยามาพบความต่างเฉพาะในกรอบ x 232–458, y 307–494 และนิรา x 148–380, y 264–454 นับจากมุมซ้ายบนเริ่มที่ 0
- ตรวจภาพที่ถอดรหัสจากไฟล์เกมในแผ่นรีวิวทั้งสอง ยังไม่ได้ทดสอบในหน้าสนทนาของเกม ไม่มีการแก้โค้ดหรือคัดลอกออกนอก worktree

<details>
<summary>ชุดคำสั่งวาดภาพด้วย ImageGen</summary>

ใช้ข้อความส่วนกลางก่อนคำสั่งของแต่ละภาพ โดยภาพสีหน้าที่สองอ้างอิงภาพปกติของตัวเอง

> A single ready-to-use transparent dialogue portrait for the same fantasy game. Vertical 2:3 canvas, 1024x1536. Crop from just above head to just below belt at the bottom edge. Fill the height, complete head and both arms fully within the sides, no legs. Match the first image's exact SD chibi proportions, crisp variable dark ink outlines, warm cel-shading, simple broad light shapes, clean graphic details, luminous eyes. NO pixelation, no scenery, no ground, no particles, no white rim or sticker border, no text, glyphs, numbers, labels or letters. Transparent background.

**yama**

> Edit image 1: keep this exact gentle well-behaved young boy Yama in this exact pose facing three quarters to viewer RIGHT, looking right. Preserve his deep brown-red skin, soft downturned brows, amber eyes, tiny closed smile, two red horns, red hands and crossed arms hugging a closed book tightly against his chest. Change only his outfit and book to image 2. Replace entire gold crown with dark iron Viking helmet, small central spike, TWO additional curved dark ram horns on helmet and bronze knotwork trim with diamond centerpiece. Cream fur cloak, dark green robe with red and gold woven cuffs, buckled brown belt with pouches. Plain dark brown leather book.

**surprised**

> This is an expression swap for an existing game character portrait. Edit ONLY the boy's facial features. Keep absolutely everything else pixel identical including helmet, horns, skin, ears, hands, book, cloak and exact canvas positions. Make him surprised: lift both eyebrows high in soft upward arcs, open eyes wider looking to the right with slightly smaller irises, tiny open O mouth. Gentle startled child. Absolutely no added marks or effects.

**nira**

> Edit image 1. Keep this exact chibi Nira, her face, golden eyes looking LEFT, subtle confident smile, lavender skin, mauve bun with gold band, lavender horns and pointed ear. Keep this exact three-quarter LEFT facing pose holding a neatly stacked pile of blank paper files with a wooden stamp resting on top. Replace her whole outfit with the Nordic winter uniform from image 2: large fluffy SILVER GRAY fur mantle and cape, round bronze clasp and braided cord, warm chestnut leather tunic with embroidered red and gold borders, bracers, belt pouch and a small sheathed dagger. Match the clean polished line art of image 1.

**worried**

> This is an expression swap for an existing game character portrait. Edit ONLY the girl's facial features. Keep absolutely everything else pixel identical including the outline of the face, hair, horns, skin, ears, hands, papers, stamp, cloak and exact canvas positions. Make her worried: both eyebrows tilt steeply up at inner ends, open eyes a little wider still looking left, tiny slightly open downturned mouth. No tears, absolutely no added marks or effects.

สำหรับภาพตั้งแต่โพเอน่าถึงคนงาน ใช้ภาพนิราโซน 1 กำกับลายเส้นและภาพปัจฉิมกำกับตัวละคร เพิ่มข้อความนี้ต่อจากส่วนกลาง

> Image 1 is ONLY for line style, chibi proportions and framing. Draw ONLY the character shown in Image 2 as a waist-up portrait, faithfully matching their design. Head large (50% of canvas height), compact body. Turned three quarters to the LEFT looking at the viewer's LEFT. Keep a small transparent margin above head.

**taan**

> Bald burly slate-grey demon warrior, light brown short twin horns, pointed ears, strong square chin, stern heavy brow, pale steel eyes, gruff frown, no hair. Maroon scarf, gold piping on charcoal tabard, brown leather diagonal baldric, large layered riveted steel shoulder pauldron on viewer's right with a luminous ice-blue crack. Steel weapon handle projecting diagonally behind shoulder; metal bracers and gauntlets. Hand resting at belt.

**plerng**

> Hotheaded young male fire keeper. Bright red-orange skin, pointed ears, thick black eyebrows, intense icy blue eyes, soot smudge on cheek, sculpted flame-shaped orange swept-up short hair, no horns. Stern, mouth closed. Dark red burgundy long work coat with turned-up collar and rolled sleeves, tan piping, charcoal V neck shirt, belt and pouch. Heavy dark work gloves hold an iron two-pronged furnace fork diagonally across his waist, orange hot tips on left.

**kan**

> Serious scholarly demon man. Smooth bald dark indigo-blue skin, two ridged dark ram horns curling outward, pointed ears, pale blue eye and one round GOLD monocle on viewer's right with dangling chain. Tall charcoal collar, brown oxblood patched coat with bronze buckles, chain at hip. Holds an open leather tome in both blue hands at chest with blank tan cover, wax seal, delicate magical blue light along its pages, no writing.

**boon**

> Gentle female caretaker, light icy blue skin, white silver hair swept up with two soft curling locks framing her face, pale blue curved fluted horns, pointed ears, kind light blue eyes, warm small smile. Red hooded shawl, cream shirt with tiny burgundy ribbon, muted olive taupe apron with little pencils and blank note in front pocket, woven belt and pouch. Maroon folded blanket over forearm on viewer's left, other hand lifting small warm glowing brass lantern by ring on viewer's right at chest height.

**dam**

> A very sleepy, weary little bat demon coal worker, bald smooth charcoal gray skin, huge tall bat ears lined in dusty pink, drooping pale cyan half-closed eyes, dark circles, tiny flat pink bat nose, frown, NO horns, NO hair. Small brown membranous bat wings peeking out behind shoulders. Worn patchy muted red shirt and soot stained leather apron cinched at waist. Both hands holding up a small dented iron pail of black coal with a trace of icy blue glow at stomach.

**guard**

> This exact elderly human hunter. Warm tan face, stern brown eyes, bushy gray eyebrows, silver moustache and swept back silver hair, no beard. Wide brim black-brown hat with brass buckle, charcoal brown Victorian long coat with shoulder cape over buttoned waistcoat, burgundy cravat. Brown belt with wooden stakes, satchel and tassel. Hold the small cool white glowing metal lantern by ring at viewer left at chest height and compact wooden crossbow low on right by hip. No horns, no pointed ears.

**worker**

> This exact small imp worker, adorable but unimpressed, dark dusty periwinkle blue skin, half-lidded golden eyes looking left, little round rusty brown nose, very large pointed ears lined in muted red. Copper riveted dark brown miner cap with short brim and two curved dark horns. Cream fur shoulder collar, dark sleeveless shirt, brown leather smith's apron and belt with loop of rope, tool pouch. Hands in brown work gloves resting on hips. Keep head large and simple. No paper or stamp.

</details>
