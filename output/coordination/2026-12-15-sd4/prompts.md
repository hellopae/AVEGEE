# SD4 · คำสั่งวาดและลำดับอ้างอิง

ใช้ ImageGen ในตัว 9 ภาพ แนบ PNG ที่ถอดจาก WebP หรือผลวาดที่ระบุชื่อไว้ พื้นโปร่งใสสำหรับสไปรต์ พื้นเต็มภาพสำหรับ aegis และ icon

L04 เลือกสองช่องแรกจาก walkB และสองช่องของ walkD ใช้ walk เป็นแบบรอบ B ส่วน walkC สลับด้านของลูกถ่วงในสองช่องแรกจึงไม่นำมาใช้ K02 ส่งออกจาก K01 โดยตรง

### guard

1. `art-src/sd1/img/summon-combat-v1/kumanthong/attack.webp`
2. `img/summon-combat-v1/kumanthong/guard.webp`
3. `art-src/sd1/img/summon/kuman-thong-battle.webp`

Create a game sprite sheet on transparent background, EIGHT full body chibi boy poses in FOUR columns by TWO rows, landscape 2:1 canvas, uniformly spaced. Image 1 and 3 are EXACT SD character references. Follow image 2 ONLY for sequence of arm poses. Keep image 1's identical stance, huge head, cheerful confident smile, looking to screen RIGHT three-quarter view, big brown eyes, bright cheek dots, black topknot red ribbon streaming left, cream frog button shirt, red sash and baggy red pants with golden cuffs, short legs barefoot. Height including topknot just TWO heads. Match thick dark outline and vibrant detailed sprite cel shading of image 1. Same height, same head, feet apart planted exactly the same throughout, only arms change. Row one: 1 fists at hips; 2 hands gently cupped together low at belly; 3 palms pressed together Thai wai at chest; 4 both palms pushing forward to right. Row two: 5 arms spread far out to BOTH SIDES at shoulder height upright palms facing viewer in stop gesture; 6 arms spread WIDE to both sides with palms turned UP and slightly raised like forming a protective dome; 7 both arms open lower at waist height palms up; 8 arms lowered relaxed returning to fists at hips. Keep each sprite completely separate with clear transparent margins between hands. No light effects, shadows, text, borders, floor, or props.

### walk

1. `art-src/sd1/img/Asia/zone-boss-asia.webp`
2. `img/Asia/zone-boss-asia-walk-v1.webp`

Draw a horizontal animation sprite strip. Use image 1 as EXACT character, proportions and rendering reference. Image 2 is only a reference for direction, dangling objects and gait sequence. Output FOUR separated full-body chibi sprites in one row on transparent background, wide landscape 3:1. All four show the SAME stern chibi guard from image 1 walking toward the RIGHT of the screen in 3/4 view. Big head including black cap almost half of total height, short legs, thick dark outlines, rich warm highlights and detailed hand-painted cel shading as in image 1. Preserve dark green plate armor with red piping, two round gold medallions, double lobed black hat with red stitching, black boots. In ALL four poses his fist on viewer LEFT carries a chain with square metal cube; viewer RIGHT hand holds chain with a small round iron ball. Both hang down. Four distinct natural steps of one loop, matching image 2: 1 near boot strides forward to right, far boot extended back left; 2 passing pose with rear knee bent, trailing boot lifted passing the planted one; 3 far boot strides forward to right, near boot extended back left; 4 opposite passing pose, near boot lifted behind planted boot. Slight opposing arm swing and pendant swing. Consistent head size and height across frames. Equal spaces. No shadows, floor, effects, labels, or borders. Keep each figure fully visible including feet, hat and chains with wide clear margins.

### vertical

1. `art-src/sd1/img/Asia/zone-boss-asia.webp`
2. `img/crew-walk-vertical/asia/zone-boss.webp`

Game animation sprite sheet on transparent background. Redraw image 2 with the exact chibi proportions and character design of image 1. EXACTLY EIGHT isolated full body poses, regular grid of FOUR columns and TWO rows, aspect ratio 1.65:1. Equal clear gaps. Same stern chibi guard, huge head and double lobed black hat with red stitching together almost half total height, compact short legs, thick dark ink outlines, detailed warm cel shaded highlights. Dark green plate armor with red trim, two gold medallions down chest, black boots, chain in each fist with cube weight and small ball. TOP row: four DIRECT FRONT views marching straight toward camera, eyes forward. Cube on viewer left, small round ball viewer right. BOTTOM row four DIRECT REAR views walking directly away, back of head only, round gold medallion on back of armor, cube on viewer right, small round ball viewer left. Give BOTH rows clear alternating steps, distinct leg poses in this order: screen left foot extended toward camera then feet passing together then screen right foot extended toward camera then feet passing together with opposite knee bent. Subtle opposing arm and chain swing. Keep scale, style, hat, head and proportions fixed across all eight, aligned columns. No shadows, ground, text, borders, labels, props or effects. Feet, chain ends and hat fully visible with clear margins.

### walkB

1. `walk`
2. `art-src/sd1/img/Asia/zone-boss-asia.webp`
3. `vertical`

Proportion correction to image 1. Keep the single horizontal 4-frame game walk strip exactly as image 1 including the dangling cube on viewer left, tiny iron ball on viewer right, and the same facing RIGHT, boots and separated poses. Change all four guards to have much BIGGER heads, shorter legs and chunkier bodies, precisely matching reference 2's chibi proportions and reference 3 walking sprites. Head including hat should be 46% of height, like reference 2. Make the legs alternate in depth. On frame ONE the near leg should be striding in FRONT to the right; frame THREE the near leg trails behind to the left. On frame TWO near boot planted, far behind bent; on frame FOUR near leg bent lifted to pass, far boot planted. Same stern face, big dark eyes, gold medallions, rich dark green armor and deep red trim, pixel painted crisp outlines. Keep four full figures including hats and boots inside transparent canvas, side by side, four columns and just ONE row. No text, no shadow or floor.

### walkC

1. `art-src/sd1/img/Asia/zone-boss-asia.webp`
2. `vertical`
3. `walkB`

Paint four distinct key poses for a looping rightwards walk animation in a square transparent sprite atlas TWO COLUMNS x TWO ROWS. EXACTLY the chibi guard from image 1, face turned 3/4 to screen right, proportions as image 2 including head with black two-lobed cap 45% of height. Preserve image 3 armor details, style, thick outline, red trim, gold medallions, stern eyes and screen orientation, but correct the GAIT. Different steps in every pose. Top left: long stride, screen-left arm bent FORWARD high with cube chain held near chest, right arm trails to his right, right boot reaching forward heel touching floor and left boot far back on toe. Top right: weight over one flat foot, other knee just moving forward, toe trailing behind off ground. Bottom left: opposite arm swing, screen-left arm swings far BACK behind hip with cube dangling diagonally to his left, right arm thrust high forward carrying chain with ball, near leg taking long stride forward right across far leg, rear leg far back. Bottom right: high KNEE way FORWARD with boot off ground on right and other foot planted flat behind. One engraved cube on chain viewer LEFT; one small ball on chain viewer RIGHT throughout. Same size, same right-facing head in all four, full bodies, generous clear gaps. Transparent background, no floor or shadows, no text.

### walkD

1. `walkB`
2. `art-src/sd1/img/Asia/zone-boss-asia.webp`

Create a new TWO pose game animation sprite sheet using the EXACT same chibi guard as the first image. ONLY TWO standing full body poses side by side on transparent background, landscape. Both facing screen RIGHT 3/4 view. Copy image one's exact identical head and hat (half total height), facial expression, short stout body, armor, red piping, gold medallions. Only change the limbs. The cube always in screen LEFT hand and small ball in screen RIGHT hand, both hanging from short chains. Pose one: opposite walking stride — bring his near knee FORWARD in front of his body with the near boot landing to the right, push his LEFT side fist BACK so the cube is far back to the left of his hip, right hand with ball held forward and high. Pose two: passing step with back foot planted flat under body and his NEAR KNEE RAISED in FRONT of his waist with bent leg and the lifted shoe on the RIGHT; near hand returning forward with cube dangling on left. Neither pose running. Two large readable isolated sprites with generous clear separation, no ground, no text, no shadow, full hats and boots.

### worker

1. `img/z4-events/char-worker-lupin.webp`
2. `art-src/sd1/img/z4-events/char-lupin.webp`

Redraw image 1 as ONE chibi game sprite, full-body idle standing hooded worker in disguise, on transparent background. Image 2 is the exact same man's SD character and rendering reference. Match image 2 sharp violet eyes, confident subtle smirk, dark violet bangs with one light lilac streak, tan skin and facial structure, chunky SD proportions (height 2.7 heads), short legs and big head, thick dark ink contour, detailed cel shading and warm light. Match image 1 three-quarter view facing RIGHT with hood UP, arms down, hands relaxed and empty, boots slightly apart. Preserve image 1 costume exactly, plain muted charcoal purple hood, rolled sleeves, crossing strap, leather belt and brass buckles, hip pouch and cargo pocket, dark trousers, chunky lace-up boots. No mask, no prop, no cape, no effects or ground shadow, no writing. Keep generous transparent margins above hood and below both boots.

### aegis

1. `img/summon/cut-kuman-golden-aegis.webp`
2. `art-src/sd-illus/img/z1-events/cut-khunphaen-gift-th.webp`
3. `art-src/sd1/img/summon/kuman-thong-battle.webp`

Precise character replacement in image 1. Produce one complete opaque 16:9 landscape fantasy game illustration. Keep image 1 exactly as it is except redraw the barefoot boy at left in the exact SD proportions, face and rendering style of the little boy at the center of image 2, also seen in sprite 3. Make his large round chibi head with topknot nearly HALF his height, huge brown eyes, cheek highlights, confident smile, thick dark ink contour, warm detailed cel shading. Compact short limbs, cream frog-button short sleeve shirt, scarlet sash and baggy red trousers with gold trim. Preserve image 1's action: feet planted wide exactly on his original ground line, facing screen right, both arms spread out to the sides palms open upward, golden rim light and magical sparks around hands. Keep his height comparable to original, topknot just above the red scribe's crown. Everything else from image 1 unchanged including scribe holding book, kneeling man, purple girl, temple, volcano, golden lotus dome, lighting and paving. No zoom, no text, no frames.

### icon

1. `img/summon/kuman-thong-icon.webp`
2. `art-src/sd-illus/img/z1-events/cut-khunphaen-gift-th.webp`
3. `art-src/sd1/img/summon/kuman-thong-battle.webp`

Create a polished square, opaque, full bleed game character portrait icon, precisely replacing the boy in image 1 with the SD boy from the center of image 2. Image 3 is his additional facial reference. Retain image 1's thin single gold square line inset just inside all four edges, rich oxblood burgundy radial background, a few tiny floating golden sparks and warm gold rim light. Face and rendering like image 2, clean bold dark outline, big sparkling brown eyes looking upper right, confident smile and pink cheeks with tiny white glints, rounded ears, shiny dark topknot and flowing red ribbon. Make his big SD head including topknot occupy ~62 percent of the icon height. Keep the topknot and ribbon completely inside the gold border. Show cream frog-button shirt, little fist at chest on viewer left and other hand reaching out palm up toward the right as in image 1, crop at red sash. High contrast readable at small sizes. No text, no other characters, no extra ornament.
