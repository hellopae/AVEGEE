# PF1 · โปรไฟล์ยามา 4 โซน · 17 ธันวาคม 2569

[เทียบภาพเดิมแถวบนกับภาพใหม่แถวล่าง](compare.jpg) และ [ดูวงกลม 76 px แถวบนกับ 160 px แถวล่าง](crop-check.jpg) เรียงจากซ้ายไปขวาเป็นไทย บูรพา ปัจฉิม และไซเบอร์ เปิดภาพครอปที่ 100% เพื่อดูขนาดพิกเซลจริง

## ผลตรวจไฟล์

ใช้ ImageGen ในตัววาดภาพทั้งหมด 6 ครั้ง รวมการปรับชฎาไทยและหมวกบูรพา ใช้ภาพไทยที่ปรับแล้วเป็นต้นแบบใบหน้าในอีก 3 โซน ใช้ FFmpeg จัดกรอบสี่เหลี่ยมและย่อแบบ Lanczos จากต้นฉบับ 1254 × 1254 จากนั้นเข้ารหัสด้วย `cwebp -q 94 -m 6 -sharp_yuv` ตรวจด้วย `webpinfo` และถอดด้วย `dwebp` ได้ RGB 512 × 512 ไม่มีช่องอัลฟาทั้งสี่ใบ

| โซน | กรอบต้นฉบับ (x, y, ด้าน) | ระดับตา y จากบน | ความกว้างถึงปลายหู |
|---|---|---|---|
| [ไทย](../../../img/hero-yama-profile.webp) | 13, 24, 1224 | 240 px (46.88%) | 245 px |
| [บูรพา](../../../img/Asia/hero-yama-asia-profile.webp) | 41, 18, 1170 | 240 px (46.88%) | 246 px |
| [ปัจฉิม](../../../img/West/hero-yama-west-profile.webp) | 27, 25, 1200 | 239 px (46.68%) | 246 px |
| [ไซเบอร์](../../../img/CyberHell/hero-yama-cyberhell-profile.webp) | 42, 5, 1170 | 239 px (46.68%) | 248 px |

วัดระดับตาโดยเฉลี่ยกึ่งกลางแนวตั้งของบริเวณตาขาวซ้ายและขวา วัดขนาดหัวจากขอบผิวแดงซ้ายสุดถึงขวาสุดในแถบปลายหู y 218–234 เพื่อแยกจากไฟสีแดงด้านหลัง ค่าสูงสุดเทียบกับต่ำสุดต่างกัน 0.42% และ 1.22% ตามลำดับ ตรวจวงกลมกลางภาพเส้นผ่านศูนย์กลาง 410 px แยกอีกครั้ง เห็นหน้ากับหมวกครบ รวมเขาทั้งสองข้างของหมวกปัจฉิม

## จุดให้ตรวจด้วยสายตา

- ยึดทรงคิ้วและแววตาจากท่าต่อสู้ แล้วปรับมุมปากให้ยิ้ม ภาพเดินบางเฟรมทำหน้ากังวล จึงใช้เป็นหลักสำหรับชุดและสัดส่วน ความเหมือนกับตัวละครในเกมยังต้องให้ผู้รีวิวประเมิน
- ย่อส่วนยอดชฎาไทยและส่วนตั้งของหมวกขุนนางบูรพาเพื่อเก็บทั้งใบไว้ในวงกลม ปกหนังสือใช้เพชรทอง ยกเว้นไซเบอร์ใช้เพชรฟ้าให้เข้ากับชุด
- ตรวจภาพที่ถอดจาก WebP กับภาพจำลองครอป ยังไม่ได้เปิดดูใน HUD และหน้าศึกจริง

## ภาพอ้างอิงที่แนบกับ ImageGen

แต่ละแถวเรียงตามลำดับภาพอ้างอิงประจำโซน ลิงก์ในคอลัมน์สุดท้ายชี้ไปยังโปรไฟล์ก่อนแก้ในรูปเปรียบเทียบแถวบน ใช้ไฟล์ WebP เดิมของแต่ละโซนเป็นอินพุตจริง

| โซน | ต่อสู้ | ถือหนังสือ | เดิน | โปรไฟล์เดิม |
|---|---|---|---|---|
| ไทย | [th-combat.webp](../../../img/yama-rig-v1/th-combat.webp) | [th-book.webp](../../../img/yama-rig-v1/th-book.webp) | [hero-yama-walk-4dir-v2.webp](../../../img/hero-yama-walk-4dir-v2.webp) | [hero-yama-profile.webp](compare.jpg) |
| บูรพา | [asia-combat.webp](../../../img/yama-rig-v1/asia-combat.webp) | [asia-book.webp](../../../img/yama-rig-v1/asia-book.webp) | [hero-yama-asia-walk-4dir-v2.webp](../../../img/Asia/hero-yama-asia-walk-4dir-v2.webp) | [hero-yama-asia-profile.webp](compare.jpg) |
| ปัจฉิม | [west-combat.webp](../../../img/yama-rig-v1/west-combat.webp) | [west-book.webp](../../../img/yama-rig-v1/west-book.webp) | [hero-yama-west-walk-4dir-v2.webp](../../../img/West/hero-yama-west-walk-4dir-v2.webp) | [hero-yama-west-profile.webp](compare.jpg) |
| ไซเบอร์ | [cyberhell-combat.webp](../../../img/yama-rig-v1/cyberhell-combat.webp) | [cyberhell-book.webp](../../../img/yama-rig-v1/cyberhell-book.webp) | [hero-yama-cyberhell-walk-4dir-v2.webp](../../../img/CyberHell/hero-yama-cyberhell-walk-4dir-v2.webp) | [hero-yama-cyberhell-profile.webp](compare.jpg) |

## พรอมป์ที่ใช้

### ไทย รอบแรก

Illustration for AVEGEE, a single full bleed square RPG portrait. Redraw the supplied Yama character. Image 1 combat sheet is the authoritative face, color and style reference (first sword stance). Image 2 book rig and 3 walk are costume and pose references. Image 4 old profile is ONLY for the region's environment and waist-up layout. Discard its face, expression, proportions and pixel style.
One centered waist-up super-deformed Yama facing the viewer, a sweet and self-assured little red guardian with a plump round face, two short burgundy red conical horns above the brows, smooth black hair at temples, pointed red ears, ruby-red skin. Huge bright open chestnut eyes with visible white sclera, warm amber lower irises, crisp white glints, short dark confident eyebrows sloping just slightly down to center, warm cheeks, tiny button nose and a clearly upturned cute closed smile. Friendly, brave and alert. Keep the clean simple shapes of the sprite, smooth cel shading in luminous jewel colors with bold dark ink contours. No pixelation. Both small red hands holding a closed maroon karma ledger against chest, ivory page edge and simple gold diamond ornament on cover. No letters or writing.
Framing is crucial. Leave generous dark scenery above and beside the entire silhouette for later cropping. Show from top of headwear to just below belt. Keep top of hat about 16% down from top border, eye centers 46% from top, chin at 60%, width of face about 40% of image, ears span 54%. Large head, short body. Background should be very dark, defocused, atmospheric with only muted lights, a subtle warm rim light on the character to separate silhouette. No border or visible circle, no UI, words, text, glyphs, logos, watermarks or additional characters.
Thai realm. Wear precisely the sheet's compact bright golden Thai chada with embossed lotus petal band, stacked circular ridges and short pointed gold finial, black robe with broad gold edging and crimson crossover collar. Soft blur Thai underworld, distant gold temple on mountain at left, silhouettes of twisted bare trees, faint flames and glowing lava cracks, deep indigo dusk sky.

### ไทย ปรับชฎา

Identity-preserve edit. Image 1 is the finished portrait to adjust. Keep EXACTLY this face, eyes, expression, pose, drawing, colors, book, background and scale. Change only the following layout issue. Shorten the height of the golden Thai crown by 25 percent vertically by making its tiers, top cone and lotus band more compact like in the sprites, keeping the width and design. Move the ENTIRE figure upwards a little in the square frame so the centers of eyes sit at 45 percent from top (just ABOVE center line) and crown tip at 15 percent, with more of the lower robe showing. Leave generous space above crown. Do not enlarge. Images 2-4 are original costume and character sprite references, 5 is just the landscape reference. Keep all of the smile and smooth cel art of Image 1. No writing, no frame.

### ข้อความร่วมของอีกสามโซน

แนบภาพไทยที่ปรับแล้วเป็นภาพแรก ตามด้วยภาพอ้างอิง 4 ภาพของแต่ละโซน ใช้ข้อความร่วมแล้วขึ้นบรรทัดใหม่ต่อด้วยข้อความเฉพาะโซน

Identity-preserve edit of Image 1, the square smiling Yama portrait. For another level of the same game change ONLY costume including headgear and the environment. Keep precisely the SAME face, shape and size, smile, confident eyebrows, glinting eyes, position of every feature, short red horns, pointed ears, hands, diamond-decorated book and pose as image 1. Same beautiful smooth cel shading and dark ink contours. Keep the exact framing, head width and eye line, ample headroom, no zoom. New hat must fit within the same height as original golden crown with top at 15% from top border. Images 2, 3, 4 combat, book and walk sheets are references for new hat and outfit. Image 5 old profile is ONLY a reference for the new background. Completely ignore its face, expression and pixel style. Background is dark, softly blurred, atmospheric, minimal detail with subtle rim lighting on character. Full bleed square, one waist-up figure. No words, letters, writing, symbols other than diamond, logos, borders or UI anywhere.

### บูรพา

Eastern realm. Replace golden crown entirely with the sprite's black court official cap with rounded vertical black top, gold cord, narrow horizontal red-gold pin and folded trailing black cloth behind. Thin golden strings beside temples. Rich deep scarlet kimono with wide sleeves, gold piping, delicate golden cherry blossom embroidery and clouds, indigo shading at hem. Behind him the cavern of the Eastern underworld with wisps of turquoise spirit fire, dark rock cliffs, gnarled trees and distant barred gate to the right glowing dimly red.

### ปัจฉิม

Western realm. Replace golden crown entirely with the sprite's dark steel round Viking helmet, bronze knotwork bands, little center spike, short silver forehead guard, two SHORT curling brown helmet horns in addition to original two small red forehead horns. Compact helmet with brown horns curving INWARD, tips well below top border (leave the upper FIFTH of the picture empty sky for circular crop), do not enlarge them. Deep moss green tunic with red and gold embroidered trim, leather belt, cream fur cape and collar, fur cuffs. Dim blue-green Nordic underworld, distant gothic hall to right under faint northern lights, bare trees, misty rocks and eerie turquoise stream. Blurred and darker than character.

### ไซเบอร์

CyberHell. Replace golden crown entirely with the sprite's compact futuristic dark purple peaked cap with angular silver ornament, luminous cyan diamond crystal centered between horns and neon cyan stripe. High standing collar, layered dark violet metallic shoulder armor, black-purple coat with lavender silver edging and bright thin electric cyan circuits on cuffs and coat. Match the character sheet precisely. Make book cover dark violet with silver border and one small glowing cyan diamond instead of gold. Behind him, the dark icy cyber underworld from image 5 with very blurred gothic vaults, shadowy pillars, icicles and faint web of violet light in the distance, no runes.

### บูรพา ปรับหมวก

Precise local edit to Image 1. Shorten ONLY the tall upper black cylindrical part of this black court hat and its hanging rear flap, so the very top of the black cap is about 15% of the way down the square canvas. Cut the cylinder height in HALF, retaining its rounded top and black color. Preserve the horizontal red pin and gold cord in place and leave space above. This is for a circular crop, no visible circle. Do not shift, enlarge or change anything else. Preserve face, eyes, expression, pose, hands, red floral kimono, diamond book, full square background and art exactly as in Image 1. Images 2–4 are costume references, 5 background only. No text.
