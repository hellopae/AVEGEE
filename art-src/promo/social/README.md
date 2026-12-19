# AVEGEE · ภาพโซเชียล SB2

เปิด [ภาพเปรียบเทียบ](compare-sb2.jpg) เพื่อดู SB1 แถวบนและ SB2 แถวล่าง แต่ละแถวแสดงโปรไฟล์ยามากับแบนเนอร์ A

เปิด [แผ่นรวม](contact-sheet.jpg) เพื่อเทียบโปรไฟล์ยามากับตัว A และแบนเนอร์สองคอลัมน์

- **A** ใช้ “Hell needs a CEO. Temporarily.”
- **B** ใช้ “COMING TO STEAM”
- ไฟล์อัปโหลดใช้ชื่อขึ้นต้นด้วย `avegee-profile-`, `avegee-fb-cover-`, `avegee-yt-banner-`, `avegee-x-header-` และ `avegee-discord-banner-` ขนาดอยู่ท้ายชื่อ เก็บมาสเตอร์ PNG ทั้งสองแบบไว้แยกจากไฟล์อัปโหลด
- [ภาพตรวจครอป](proof-overlay.png) ใช้กรอบเขียวสำหรับ YouTube ฟ้าสำหรับ Facebook เหลืองสำหรับ X ม่วงสำหรับ Discord และแดงสำหรับโซน R ตำแหน่งวงกลมเป็นการจำลองตามสเปก Mind ยังไม่ได้ตรวจหน้าอัปโหลดจริง
- [ภาพวงกลม](proof-circle-110.png) แสดงยามาซ้ายและโมโนแกรมขวาที่ 110 px ใช้ภาพกอดหนังสือจากโปรไฟล์ในเกมเป็นตัวหลัก เก็บแบบยิ้มมุมปาก SB1 ไว้ใน `raw/profile-yama-raw.png` ภาพยิ้มกว้างใน `raw/profile-yama-grin.png` และมงกุฎสูงใน `raw/profile-yama-tall.png`

## สิ่งที่แก้ใน SB2

- โปรไฟล์ใช้ ImageGen แบบ built-in ขยาย `img/hero-yama-profile.webp` 512×512 ได้ภาพ 1254×1254 แล้วลดด้วย LANCZOS เป็น 1024×1024 เก็บใน `raw/profile-yama-ingame-2x.png` เทียบกับภาพเกมแล้วตำแหน่งตา รอยยิ้ม มงกุฎ และท่ากอดหนังสือตรงกัน เส้นและรายละเอียดฉากมีความต่างจากการวาดซ้ำ จึงใช้ภาพขยายนี้โดยไม่ต้องใช้วิธีสำรอง unsharp สคริปต์ใส่วงทองเดิมตอนส่งออก วงกลม 110 px เหลือระยะเหนือยอดมงกุฎประมาณ 14 px
- แบนเนอร์ใช้ภาพตัดจาก `raw/banner-source.png` ของ SB1 ที่ (920, 135) ขนาด 376×564 ส่งให้ ImageGen แก้ท่า ลดภาพที่ได้จาก 1024×1536 เป็น 376×562 ด้วย LANCZOS เพื่อจัดเท้าให้ตรงพื้น ซ้อนกลับเฉพาะแนวยามาเดิมและใหม่ รวมคทา แสงริมตัว และเงาเท้า ใช้มาสก์ตามขอบ เบลอรัศมี 1.35 px และเกลี่ยสีควันบริเวณที่ลบคทากับแขน เก็บผลลง `raw/banner-source.png` เท้าขวาของภาพอยู่ประมาณ y=1362 ในมาสเตอร์ ฉากขยาย `raw/banner-outpaint.png` ยังคงเป็นไฟล์ SB1 เดิม
- ตารางแสดงกรอบเล็กที่สุดที่ครอบพิกเซล RGB ที่ต่างจาก SB1 นับจากมุมซ้ายบน (0,0) รวมปลายทั้งสองด้าน จำนวนพิกเซลเป็นของแต่ละภาพ ทั้ง A และ B ได้ตำแหน่งตรงกันทุกช่อง ผลย่อรวมขอบฟิลเตอร์ และ YouTube รวมบล็อก JPEG 8×8

| ภาพ | ขนาด | x | y | พิกเซลต่าง |
|---|---|---|---|---:|
| ต้นทาง | 1672×941 | 1025–1248 | 232–635 | 54,099 |
| มาสเตอร์, พื้นหลัง, proof-overlay | 3840×2160 | 2649–2983 | 771–1375 | 119,584 |
| Facebook | 1640×924 | 1131–1275 | 330–589 | 22,257 |
| YouTube | 2560×1440 | 1760–1991 | 512–919 | 58,008 |
| X | 1500×500 | 1035–1167 | 128–366 | 18,625 |
| Discord | 1200×480 | 827–933 | 143–332 | 12,040 |

## การส่งมอบ

รอบ SB2 วันที่ 19 ธ.ค. 2569 สร้างไฟล์ใน worktree ครบแล้ว แต่ sandbox ปฏิเสธการเขียนไปยัง `Output/Review/social/` ด้วย `Operation not permitted` จึงยังค้างการคัดลอก 20 ไฟล์ ใช้คำสั่งนี้จากราก worktree ในสภาพแวดล้อมที่เขียนปลายทางได้

```sh
(cd art-src/promo/social && cp avegee-* proof-* compare-sb2.jpg contact-sheet.jpg README.md "/Users/agapae/Documents/Work PAE/Claude/AGAPAE Agent/Output/Review/social/")
```

## สร้างซ้ำ

รัน `python3 art-src/promo/social/build.py` จากราก repo ใช้ Python 3.13.3, Pillow 12.3.0, NumPy 2.5.3 และ SciPy 1.18.1 สคริปต์เขียนทับเฉพาะภาพที่ประกอบในโฟลเดอร์นี้ ใช้ไฟล์ใน `raw/` จึงรันแบบออฟไลน์ได้

หากต้องการสร้าง `compare-sb2.jpg` ใหม่ด้วย ให้ระบุโฟลเดอร์ SB1 ต้นฉบับที่มีโปรไฟล์ยามา 1024 และมาสเตอร์ A เช่น

```sh
python3 art-src/promo/social/build.py --sb1 /Users/agapae/agapae-work/.codex-worktrees/20261218T103150Z-7eae50a9/art-src/promo/social
```

- อ่าน `img/ui/logo-eng.webp` RGBA แล้วย่อตามสัดส่วนเป็น 1100×502 ที่ (800,790) ตัว A แยกด้วย alpha > 8 และ connected components ได้ 272×273 รวมเงา ขยายสูง 540 px
- สุ่มสีจริงจากโลโก้ที่ (160,290) ได้ `#F4D38A` ที่ (110,467) ได้ `#A7702B` และที่ (110,550) ได้ `#231F20`
- ใช้ [IBM Plex Sans Thai SemiBold 600 จาก Google Fonts](https://github.com/google/fonts/tree/main/ofl/ibmplexsansthai) ตาม [SIL OFL 1.1](font/OFL.txt) เว้นระยะอักษรเพิ่ม 2% ใช้ 60 px สำหรับ A และ 79 px สำหรับ B เพื่อให้ตัวพิมพ์ใหญ่ล้วนสูงเท่าบรรทัดผสมที่มีหางล่าง ทั้งคู่สูงจริง 57 px ก่อนย่อ ไล่สี `#F3D08A` ถึง `#C9923F` เงา (4,5)
- ขยายฉากด้วย ImageGen แล้วประกอบตัวละครจากภาพก่อนขยายกลับเพื่อเก็บรายละเอียด วางเท้าที่ยาวสุดประมาณ y=1362 ให้เห็นเต็มตัวตามเกณฑ์ 7.5 เพราะ y=1780 ในผังอยู่นอกกรอบมือถือ
- ตรวจพิกเซลมาสเตอร์ A กับ B พบความต่างเฉพาะ x=906–1798, y=1318–1379 รวมเงา เวอร์ชันย่อมีขอบจาก LANCZOS และบล็อก JPEG รอบข้อความ

<details>
<summary>คำสั่ง ImageGen ที่ใช้ใน SB2 (built-in)</summary>

### โปรไฟล์

ภาพอ้างอิง `img/hero-yama-profile.webp`

```text
Identity-preserving 2x super-resolution edit. Upscale this exact 512x512 in-game profile illustration to 1024x1024, full-bleed square. Reconstruct fine crisp edges only. Keep all proportions, exact face, expression, eye shape, eyebrows, smile, horns, crown, pose hugging book to chest, hands, gold diamond, outfit, background, colors, placement and crop identical to the source. Do not redesign or invent any details. No text, no letters, no numbers, no logos, no watermarks and no border.
```

### แบนเนอร์

ภาพแรกเป็นภาพตัดจาก SB1 ตามพิกัดด้านบน ภาพที่สองคือ `img/hero-yama-profile.webp` ภาพที่สามคือ `img/yama-rig-v1/th-book.webp`

```text
Precise object edit for a game illustration. Image 1 is the edit target, portrait 2:3. Image 2 is the same boy's in-game face, outfit and book reference. Image 3 is only a pose reference for hugging the book. Return a single 2:3 illustration at the EXACT framing of image 1. Change only the little demon prince. Keep his original size and location (center x=62%, crown tip y=18%, bare feet on rock y=87%). Preserve image 1's pointed tall layered golden Thai crown, two short red horns, cropped black hair, red skin, pointy ears, black royal coat with wide gold trim, red front panel, child proportions, dark clean linework, anime cel shading and hot orange lava rim lighting.
He is a sweet, well-mannered, gentle child standing quietly in three-quarter view turned slightly toward the viewer's left, looking kindly at the camera with big round sparkling brown eyes, natural softly curved relaxed eyebrows and a tiny centered symmetrical closed smile like image 2. He tenderly hugs his closed burgundy record book upright against his chest with BOTH hands visible wrapped around its sides, elbows tucked in. Gold border and a single simple gold diamond on an otherwise blank book cover. Feet set naturally slightly apart. Completely remove the golden staff including the base and fill in smoke and rocky ledge behind it. No hand on hip, no swagger, no smirk, no frown, no slanted stern eyebrows, no weapon, no staff or wand. Keep the original landscape, exact ledge and volcano fixed. No zoom or reframing. No text, lettering, logos, numbers, symbols, watermark or signature anywhere.
```
</details>

<details>
<summary>ประวัติคำสั่ง ImageGen ของ SB1 (แบบสำรองและฉากเดิม)</summary>

### Banner

อ้างอิง `cover-v4.webp`, `hero-yama-rage.webp` และ `hero-yama-th-atk-cutscene-v3.webp` ใน `img/`

```text
Ultra-wide cinematic key art for a game social-media banner, 16:9 landscape highest resolution 3840x2160, anime super-deformed (chibi) 2D game illustration in the exact style of the attached cover image: bold clean dark outlines, 2-3 tone cel shading with strong glowing rim light, saturated lava palette, slightly pixel-textured fine detail.
Scene: Thai-myth underworld. Black basalt cliffs with glowing orange cracks, rivers of lava, a distant volcano with a lava stream, a tiny dark gothic-Thai castle far in the distance, ember sparks floating, red-black stormy sky. A huge golden Thai-style throne appears only as a dark distant silhouette on the far left, mostly in shadow.
COMPOSITION (follow strictly, image is 16:9):
- Centre-left 35% of the image (a horizontal band around the vertical middle) is a calm QUIET ZONE: very dark smoke, smooth black rock and faint lava glow, minimal detail, lowest contrast, because a gold logo will be overlaid there later. Keep it empty.
- The hero stands right of centre, occupying roughly x=56%-78% of the width, his spire at 37% and feet on a high rock ledge at 63% height, entire body is only ONE QUARTER the canvas height. Pull the camera way back for an expansive environment. All characters must be SMALL and concentrated in the narrow central horizontal strip of this wide vista: YAMA, the super-deformed little demon king-in-training. EXACTLY as in the reference sprites: red skin, two short red horns, black hair, pointed ears, a tall golden Thai-style crown with a slim spire and layered gold ornament, black royal robe with gold trim and a red inner panel, bare feet. Expression: confident, slight smirk, chin up. Pose: relaxed commanding stance, one hand holding a short golden staff planted on the ground, body turned three-quarters towards the left (toward the quiet zone). Warm fire rim light on his right side.
- Far right edge (x > 80%): supporting cast partly cropped by the frame, all in the same chibi style as the cover: the big red ogre with the studded club, the little flame-haired fire child, the grey-haired assistant carrying scrolls. They must be smaller and less saturated than the hero.
- Bottom-left corner (about the left 26% width and the bottom 35% height) must contain only dark rock, lava glow and smoke: no faces, no characters, no objects of interest.
- Optional: a few glowing pale-cyan floating soul wisps (simple teardrop spirits, no hands, no faces), small, only in the sky area.
Overall mood: epic but cute, a funny underworld-corporate adventure, rated for all ages.
No skulls or piles of bones. NEGATIVE: no text, no letters, no numbers, no logos, no watermark, no signature, no platform/app icons, no gibberish glyphs, no Buddha images or statues, no monks, no saffron monk robes, no real-world religious symbols, no praying/wai gesture figures, no mockery of sacred imagery, no gore, no hanging bodies, no gallows, no real people.
```

### Outpaint

ย่อ `raw/banner-source.png` เป็น 1212×682 ตัด x=266 ถึงขอบขวา วางที่ (881,225) บนพื้น #585858 ขนาด 1920×1080

```text
Outpaint the grey blank space of this 16:9 widescreen illustration, full bleed. Keep the existing picture perfectly fixed in place at exactly the same scale, with all four characters unchanged, small, on the right. DO NOT zoom or reframe, do not move existing art. Fill ALL the flat grey with seamless continuation of the exact same vivid cel shaded game illustration, red black stormy sky, layered clouds billowing above the distant volcano, craggy black basalt with glowing red cracks and molten lava rivers in foreground. The centre left of the image is a wide dark smoky void of very dark plum-black fog, undetailed and low contrast, keep it empty, leaving room for designer later. Only at the extreme far LEFT edge, an imposing tall empty Thai fantasy royal throne in very dark silhouette with a little subtle gold edging in the mist on a cliff in the distance. Bottom left quarter only dark rocks. No other characters or objects. No skulls. NEGATIVE: no text, no letters, no numbers, no logos, no watermark, no signature, no platform/app icons, no gibberish glyphs, no Buddha images or statues, no monks, no saffron monk robes, no real-world religious symbols, no praying/wai gesture figures, no mockery of sacred imagery, no gore, no hanging bodies, no gallows, no real people.
```

### Yama

อ้างอิง `hero-yama-rage.webp`, `hero-yama-cry.webp` และ `hero-yama-th-atk-cutscene-v3.webp` ใน `img/`

```text
1024x1024. Full bleed, no border. Keep the tip of the spire at 12% from top, with generous dark space above it. Match the close cropped black hair without bangs and curved horns in front of the crown as in the fire breathing sprite. Square 1:1 anime chibi (super-deformed) game character portrait, bust shot (head and shoulders), in the exact same style and character design as the attached references: YAMA, little demon king-in-training. Red skin, two short red horns, black hair, pointed ears, large expressive anime eyes with amber irises, a tall golden Thai-style crown with a slim spire and layered gold ornament, black royal robe collar with gold trim and a red inner panel.
Expression: confident, a small smirk at one corner of the mouth, eyebrows slightly raised, looking straight at the viewer. Head turned very slightly to the left.
Framing: the head fills about 58% of the width of the picture, face centred at about 54% height, eyes at about 53% height, crown spire tip at least 11% below the top edge, shoulders cut by the bottom edge. Everything important must sit inside a centred circle of 80% of the image width (the image will be cropped to a circle).
Background: simple, dark: deep purple-black (#140A0E at the edges to #4A1F3D at the centre) with a soft orange-red lava glow and a few ember sparks behind his head, clearly darker than his face so the gold crown pops. No scenery, no other characters.
Style: bold clean dark outline, 2-3 tone cel shading, warm rim light from the right, slightly pixel-textured detail like the references. It must stay readable when shrunk to 110 px.
No skulls or piles of bones. NEGATIVE: no text, no letters, no numbers, no logos, no watermark, no signature, no platform/app icons, no gibberish glyphs, no Buddha images or statues, no monks, no saffron monk robes, no real-world religious symbols, no praying/wai gesture figures, no mockery of sacred imagery, no gore, no hanging bodies, no gallows, no real people.
```

ภาพที่สองเปลี่ยนเฉพาะบรรทัดสีหน้าเป็น

```text
Expression: confident, a wider charming mischievous toothy grin, eyebrows slightly raised, looking straight at the viewer. Head turned three quarters to the left.
```
ภาพที่สาม (ภาพหลักของ SB1) อ้างอิง `raw/tall-source.png` กับ `hero-yama-th-atk-cutscene-v3.webp`

```text
Edit the first image into a new square 1:1 portrait variant of the exact same character. Preserve his likeness, his confident small sideways smile and the dark purple-black background, ember sparks, orange rimlight, thick clean outline and slightly pixel-textured shading. The second image is a reference for face, horns and clothing.
IMPORTANT framing change: make the crown vertically more compact, the two short curved red horns lower and broader, to move the eyes up to the exact middle height. Eyes must be at 52% down the canvas. Leave dark sky for the upper 12% of the canvas. Keep the whole gold layered ornate Thai crown with slim spire tip at 12% from top, but use shorter tiers, like a miniature crown. His big red face and ears take 58 percent of the canvas width. His chin should be at 68 percent down. Reveal more upper chest in black high collared coat with gold trim and a red inner panel, shoulders filling the lower third, extend the robe off the bottom edge. Keep him centred, slightly turned to left with chin up and a relaxed confident gaze. Full bleed square art to all edges, no circle or border. No hands. No skulls. NEGATIVE: no text, no letters, no numbers, no logos, no watermark, no signature, no platform/app icons, no gibberish glyphs, no Buddha images or statues, no monks, no saffron monk robes, no real-world religious symbols, no praying/wai gesture figures, no mockery of sacred imagery, no gore, no hanging bodies, no gallows, no real people.
```
</details>
