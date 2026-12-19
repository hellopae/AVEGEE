# PF1b · โปรไฟล์ยามา 4 โซน · 19 ธันวาคม 2569

[ภาพเปรียบเทียบ](compare.jpg) เรียงจากบนลงล่างเป็นหน้าในชีตเดินเฟรมแรกขยาย 2 เท่าแบบ nearest neighbor, PF1 เดิมจาก Git และ PF1b ใหม่ [ภาพครอปวงกลม](crop-check.jpg) แสดงแถวบน 76 px แถวล่าง 160 px ให้เปิดที่ 100% เพื่อดูขนาดจริง

## ผลตรวจไฟล์และกรอบภาพ

ใช้ ImageGen ในตัววาดและปรับภาพรวม 8 ครั้ง ใช้ FFmpeg ครอปจาก 1254 × 1254 ตามกรอบในตารางและย่อแบบ Lanczos เป็น PNG RGB 1024 × 1024 จากนั้นย่อเป็น 512 × 512 และเข้ารหัสด้วย `cwebp -q 94 -m 6 -sharp_yuv` ตรวจด้วย webpinfo และถอดกลับด้วย dwebp ทั้งสี่ไฟล์เป็น WebP RGB พื้นเต็ม ไม่มีช่องอัลฟา

| โซน | ต้นแบบ | PNG 1024 | กรอบ x, y, ด้าน | ระดับตาจากบน | หูถึงหู | ผิวชีตเดิน / PF1 / PF1b |
|---|---|---|---|---|---|---|
| [ไทย](../../../img/hero-yama-profile.webp) | [เดิน](../../../img/hero-yama-walk-4dir-v2.webp) · [หนังสือ](../../../img/yama-rig-v1/th-book.webp) | [th](../../../art-src/yama-profile-pf1b/th-1024.png) | 32, 0, 1190 | 243.00 px (47.46%) | 231 px | #AE393A / #E43335 / #B93738 |
| [บูรพา](../../../img/Asia/hero-yama-asia-profile.webp) | [เดิน](../../../img/Asia/hero-yama-asia-walk-4dir-v2.webp) · [หนังสือ](../../../img/yama-rig-v1/asia-book.webp) | [asia](../../../art-src/yama-profile-pf1b/asia-1024.png) | 44, 8, 1166 | 243.50 px (47.56%) | 231 px | #BF3A3C / #FB3837 / #BC3837 |
| [ปัจฉิม](../../../img/West/hero-yama-west-profile.webp) | [เดิน](../../../img/West/hero-yama-west-walk-4dir-v2.webp) · [หนังสือ](../../../img/yama-rig-v1/west-book.webp) | [west](../../../art-src/yama-profile-pf1b/west-1024.png) | 57, 7, 1140 | 242.75 px (47.41%) | 233 px | #C4423F / #E13333 / #A73B37 |
| [ไซเบอร์](../../../img/CyberHell/hero-yama-cyberhell-profile.webp) | [เดิน](../../../img/CyberHell/hero-yama-cyberhell-walk-4dir-v2.webp) · [หนังสือ](../../../img/yama-rig-v1/cyberhell-book.webp) | [cyberhell](../../../art-src/yama-profile-pf1b/cyberhell-1024.png) | 47, 8, 1160 | 244.25 px (47.71%) | 230 px | #BD3438 / #F33C3F / #B83B3C |

วัดจาก WebP โดยเฉลี่ยกึ่งกลางแนวตั้งของตาขาวทั้งสองข้าง ส่วนความกว้างหัววัดระหว่างขอบผิวหูซ้ายและขวาในแถบ y 200–249 ค่าสูงสุดเทียบกับต่ำสุดต่างกัน 0.62% และ 1.30% ตามลำดับ ทดลองครอปวงกลมกลางภาพขนาด 410 px (ประมาณ 80%) แยกอีกครั้ง เห็นหน้ากับหมวกครบ รวมเขาคู่บนหมวกปัจฉิม

สีเป็นมัธยฐาน RGB บริเวณกลางหน้าผากในแต่ละภาพ จุดตัวอย่างชีตเดินเรียงตามโซนคือ (218,120), (231,115), (254,125), (206,99) ขนาด 8 × 6 px ส่วน PF1 และ PF1b วัดที่ (247,204) ขนาด 14 × 13 px และ (245,200) ขนาด 13 × 13 px ตามลำดับ โดยสองจุดหลังระบุมุมบนซ้าย

## จุดที่อยากให้ผู้รีวิวดู

- คงคิ้วตกแบบชีตเดิน ปรับปากที่คว่ำให้เกือบตรงและยกมุมเล็กน้อย เพื่อให้ดูสุภาพขี้เกรงใจ ความรู้สึกของสีหน้าต้องประเมินด้วยสายตา
- ย่อส่วนยอดชฎาและหมวกขุนนางเพื่อเว้นระยะครอป หมวกไซเบอร์อยู่ใกล้ขอบวง 80% ที่สุด
- ใช้ท่าแขนไขว้กอดหนังสือจากยามาไทยทุกโซน รวมบูรพาที่ชีตเดินจับหนังสือสองข้างและไซเบอร์ที่แกว่งแขน สีผิวปัจฉิมเข้มกว่าจุดตัวอย่างของชีตเดิน โดยเฉพาะใต้เงาหมวก
- ตรวจภาพจำลองจาก WebP แล้ว ยังไม่ได้เปิดดูใน HUD หรือหน้าศึกจริง

## พรอมป์ ImageGen ในตัว

ภาพไทยรอบแรกแนบชีตเดินไทย, th-book และ [hero-yama.webp](../../../img/hero-yama.webp) ตามลำดับ รอบแก้ใช้ภาพที่ต้องการปรับเป็นภาพแรกแล้วแนบต้นแบบทั้งสามซ้ำ ส่วนรอบเปลี่ยนโซนแนบภาพไทยหลังปรับชฎาครั้งแรก ตามด้วยชีตเดินและชีตหนังสือของโซนนั้น ภาพ PF1 เดิมใช้ดูฉากหลังและกรอบภาพเท่านั้น

### ไทย รอบแรก

Identity-preserve redraw for AVEGEE. Create ONE beautiful full bleed square game profile portrait of Yama, the very child from image 1 (walking sheet top left), image 2 (book rig) and image 3 (solo). No sprite sheet. Translate this precise little character faithfully into smooth polished SD cel-shaded 2D illustration, confident clean dark plum ink edges, soft warm reflected rim light. No pixels. Keep his rounded head with short flat black hair, high forehead, small pointed ears, two dark burgundy red teardrop horns and oversized round dark brown eyes with warm cream whites and tiny glints. Match the WALK sprite's deep muted brick red-brown skin (base #AE393B, burgundy shadows, no bright red or pink). He is an obedient, modest, gentle schoolboy. Eyebrows very important: slightly raised at INNER ends, sloping softly down towards temples as in image 1. Relax his worried mouth to a tiny almost straight closed line with the faintest hint of kindness. Quiet, polite, shy and calm, neither frowning nor grinning. Looking toward us.
Exactly the book hug of image 3: tucked elbows, a small upright plain dark maroon closed book pressed flat against his heart, cream page edges at a slight diagonal just under collar. Both forearms wrap across the front of the book one above the other. His right sleeve reaches from viewer left across the cover, one small hand rests over it near its far edge. Other arm crosses underneath supporting it with hand tucked beneath opposite sleeve. Most of book hidden behind arms. Never present the book or grip its sides symmetrically. Exact black robe with broad golden cuffs and piping, red shoulder collar, compact gold Thai chada crown with lotus petal band, stepped rings and SHORT gold conical tip.
Centered waist-up portrait with ample space for circular cropping. Eye centers 46% from top, chin 60%, ear to ear spans 49% of canvas, full compact crown tip 15% below upper edge. Show down to belt. Dark softly defocused twilight landscape of Thai underworld with distant golden temple on hill at upper left, hazy indigo mountains, silhouettes of twisted bare trees and dim winding lava streams, a few warm embers. Much darker than character. No visible circle, borders, text, letters, glyphs, writing, staff, logos or UI anywhere.

### ไทย ปรับความสูงชฎาครั้งแรก

Precise local edit of image 1 for a circular game avatar. The tip of the crown is too close to the edge. Make ONLY the golden Thai crown SHORTER and less tall. Keep the bottom rim and its width exactly in place behind the two red horns. Squash the dome, petals and rings vertically, replace the tall spire with a very short pointed gold cone. Crown should be HALF its current height, much like a low golden cap. Top tip must now sit 16 percent down from the top edge, leave lots of empty dark sky above it. Keep EVERYTHING else in image 1 unchanged including the entire boy's face and its exact size, position, eyebrows, skin tone, tiny mouth, book hug, pose and costume, landscape, lighting, colors and line art. No zoom in. No circle or text. Images 2, 3 and 4 show original game sprites for identity only. Single full bleed square.

### บูรพา ปัจฉิม ไซเบอร์

ใช้ข้อความร่วมด้านล่างตามด้วยข้อความประจำโซน

Identity-preserve costume edit for AVEGEE game. Image 1 is the finished portrait to edit. Keep exactly the same child: copy the face, eyes, soft drooping eyebrows, tiny almost neutral mouth, deep muted brick brown-red skin, short red forehead horns, pointed ears, hand, crossed-arm pose hugging his closed book close to chest. Keep his expression kind and modest. Lock his head size and position, eye line and framing precisely. Preserve illustration style, clean dark outlines and polished SD cel shading. Change only the headgear, clothes, book materials and environment for a new level. Images 2 (walk sheet) and 3 (book rig) are references ONLY for this new outfit. Keep image 1's arm and hand positions. Entire hat fits within central safe area, generous dark sky above it. Background softly defocused and much darker than child. Single square full bleed portrait. Absolutely no text, writing, glyphs, letters, logos, staff, frames, circles or UI. Book cover blank.

#### บูรพา

Eastern underworld. Replace the Thai crown with a traditional black courtier cap as in image 2 with compact round upright black top, horizontal gold pin, gold cords at temples and folded long black silk draping behind. Keep it low, its top at 15% below canvas edge. Rich crimson kimono with golden piping, wide flowing sleeves embroidered with cream cherry blossoms and gold clouds shading to indigo at hem. Plain brown ledger. Background of deep indigo caverns with bare contorted trees, scattered wisps of turquoise spirit fire and distant barred gate on right with faint red glow.

#### ปัจฉิม

Western underworld. Replace the Thai crown with a compact rounded dark steel Norse helmet with bronze knotwork bands, central short metal spike, small silver forehead guard between red horns, cheek guards. Two SHORT brown horns on sides of helmet curve up and inward, their tips well below the top FIVEth of the canvas, keep them close to the helmet for circle cropping. Keep both little red horns on his forehead too. Green tunic with embroidered red and gold bands at cuffs and shoulders, leather belt with pouches, shaggy cream fur collar and cloak. Plain dark brown ledger. Distant gothic hall to right under faint teal northern lights, barren trees and winding turquoise river through misty blue rocks.

#### ไซเบอร์

Cyber Hell. Replace Thai crown with dark violet-black peaked officer cap with angular silver edging, thin cyan luminous piping, faceted blue diamond in silver setting on front like image 2. High turned up collar, black-purple uniform with silver epaulettes, glowing cyan seams and purple-edged cuffs. Dark plum book with silver corner fittings. Shadowy blue-violet frozen gothic cyber hall with icy arches, icicles and faint violet lightning along distant walls reflected on floor.

### บูรพา ปรับส่วนบนของหมวก

แนบภาพบูรพารอบแรก ตามด้วยชีตเดินและชีตหนังสือบูรพา

Precise local edit to image 1. Shorten ONLY the upright black top above the horizontal golden hat pin by one third of its current height, keeping its top rounded. Increase the empty background above the hat. Keep the horizontal pin and entire rest of cap including trailing fabric exactly as is. Preserve image 1 unchanged everywhere else, exact same boy, face, skin tone, pose, clothes, book, lighting, framing and background, do not move or scale the character. Images 2 and 3 are the source outfit references. No text. Full bleed square.

### ไทย ปรับปลายชฎาอีกสองรอบ

Precise local edit to image 1. Adjust ONLY the small pointed cone of the golden Thai crown to be more like the one in the supplied game sprites 2, 3 and 4. Extend this one little pointed tip upwards by about 4 percent of canvas height to make the cone twice as tall and slim, add one narrow gold ring around its base. Keep top 12 percent of canvas clear as dark sky. Keep remaining crown and band in place, keep EVERYTHING else absolutely identical to image 1 including the boy's whole face, expression, skin colour, ears, horns, robe, pose, book, sky and scenery. Exactly same framing and position of face. No zoom in, no text, full bleed square.

Edit ONLY the tiny top cone of the golden crown of image 1. Please shorten this needle-like tip, remove the top half of that spike. Make the remaining cone a little more rounded and less sharp at the tip. It should sit on the same gold ring and have the same base width but be half as tall. Retain all other details of image 1 without any change including the rings, band, lotus design, red horns, entire character, skin, face, pose, hand, closed blank book, background, dark sky and colors. Images 2, 3, 4 for character reference. Do not zoom, keep full square framing. No letters or numbers.
