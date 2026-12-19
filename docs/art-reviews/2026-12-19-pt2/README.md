# PT2 · ภาพสนทนาทีมโซน 1

19 ธันวาคม 2569 · 8 ตัวละคร 10 ภาพ หันซ้าย 3/4 สำหรับวางชิดล่างฝั่งขวาของจอ

- [ภาพรวม 10 สีหน้า](sheet.jpg) แสดงไฟล์เกมบนพื้นตารางที่สเกลเดียวกัน ขนาดภาพรวม 2664 × 1814 px
- [ภาพเทียบ 8 ตัว](compare.jpg) ขนาด 2784 × 3920 px แต่ละคู่มีเฟรมเดินขยายแบบ nearest-neighbor ทางซ้ายและภาพสนทนาปกติทางขวา ใช้เฟรมแรกจาก `img/crew-<key>-walk-v2.webp` ครบทุกตัวในทีม รวมถึงนิรา กลับซ้ายขวาเฉพาะเพลิง บุญ และยักษ์ให้หันทางเดียวกัน ยามาใช้เฟรมเดินซ้ายจาก `img/hero-yama-walk-4dir-v2.webp`

## ไฟล์และจุดเทียบ

[ต้นฉบับใหม่](../../../art-src/talk-portraits/) 6 ไฟล์ PNG RGBA 1024 × 1536 ชื่อ `<key>-th-normal.png` และ [ภาพเกม](../../../img/talk/) 10 ไฟล์ WebP RGBA 640 × 960 ชื่อ `<key>-th-<expression>.webp` รวม 586,960 ไบต์

| ตัวละคร | key | expression | รายละเอียดที่ใช้เทียบกับตัวเดิน |
| --- | --- | --- | --- |
| ยามา | yama | normal, surprised | มงกุฎยอดสูง เขาคู่ กอดหนังสือ |
| นิรา | nira | normal, worried | มวยผม เขาคู่ กองเอกสารและตราประทับ |
| ทัณฑ์ | taan | normal | รูปร่างหนา มวยผมสีเทา เขี้ยวคู่ เกราะไหล่ข้างเดียว กระบองพาดบ่า |
| เพลิง | plerng | normal | ผมเปลวไฟ ผิวส้ม ลายไฟที่แขน ชุดแดงขอบทอง ยิ้มเห็นฟัน |
| กานต์ | kan | normal | ผิวคราม แว่นกลมต่ำ มวยผมและผมยาว จี้รูปตา |
| บุญ | boon | normal | ผิวเขียวอ่อน เขาเล็ก ยิ้มตาหยี จีวรและดอกบัวสีชมพู |
| ดำ | dam | normal | หูใหญ่ ตาปรือ เขี้ยวเล็ก ปีกแดง กางเกงปะ ถังถ่าน |
| ยักษ์ทวารบาล | guard | normal | ผิวเขียว เขี้ยวงอน ชฎา เกราะผูกเชือกแดง กระบองตั้ง ปรับคิ้วให้ผ่อนคลายกว่าท่าเดิน |

## ที่มาและการตรวจ

- ยามาใช้ `yama-th-{normal,surprised}-v2.png` จาก PT1b ในงาน `20261219T093031Z-661cdea8` กลับซ้ายขวาทั้งภาพก่อนย่อเพื่อให้หันซ้าย ตำแหน่งแขนและหนังสือจึงกลับด้านด้วย นิราใช้ `nira-th-{normal,worried}.png` จาก PT1 ในงาน `20261219T073424Z-aaeae699` ย่อตามทิศเดิม
- วาด 6 ตัวด้วย ImageGen ในตัว ใช้ชีตเดินเป็นหลักและยามา PT1b เป็นตัวอย่างลายเส้น ปรับสีหน้ายักษ์อีกครั้ง เกลี่ยสีผิวจากตัวอย่างบนหน้าผาก ปรับช่วง alpha 16–238 เป็น 0–255 เผื่อขอบกระบองทัณฑ์และหูดำ ส่งออกด้วย `cwebp -q 85 -m 6 -resize 640 960` จัดภาพเทียบและพิมพ์ป้ายด้วย Pillow
- เปิด PNG และ WebP ซ้ำด้วย Pillow ตรวจชื่อ ขนาด โหมดสี และตรวจส่วนที่ alpha มากกว่า 0 ด้วย OpenCV พบส่วนต่อเนื่องหนึ่งชิ้นต่อภาพทั้ง 16 ไฟล์ ขอบบน ซ้าย และขวาโปร่งทั้งหมด ทุกภาพมีส่วนทึบถึงแถวล่างสุด รูปร่าง alpha ของสองสีหน้าตรงกันทั้งคู่ยามาและคู่นิรา
- เทียบค่ามัธยฐาน RGB หน้าผากของเฟรมเดิน 18 × 18 px กับ WebP 25 × 25 px ทั้ง 6 ตัว ค่าต่างกันมากสุด 1 ต่อช่องสีในพื้นที่ตัวอย่าง ตรวจด้วยตาบนพื้นตารางและพื้นเข้มแล้ว ยังไม่ได้ตรวจในระบบสนทนาจริง

<details>
<summary>พรอมป์ ImageGen ที่ใช้</summary>

ใช้ข้อความร่วมตามด้วยข้อความรายตัว ภาพแรกคือเฟรมเดินที่หันซ้าย ภาพที่สองคือยามาปกติ v2 ที่กลับให้หันซ้ายแล้ว

> Redraw reference 1 as a single polished 2D SD dialogue portrait for AVEGEE. Image 1 is the exact in-game model: preserve identity, age, proportions, skin color, silhouette, costume and accessories. Image 2 is ONLY the target linework, cel shading and framing example, do not draw that boy or his clothes. Portrait format 1024 x 1536 RGBA on actual transparent background. Close waist-up crop from very top of head to the hips, body continues off canvas straight across bottom edge. No legs. Fill the canvas vertically, minimal headroom, keep full silhouette clear of left/right edges. Oversized chibi head, both eyes visible in three quarter view facing and looking to screen LEFT. Quiet normal dialogue pose, no anger. Smooth precise dark aubergine contours, simple graphic cel-shadow shapes, small glossy highlights, rich solid color, beautifully finished like image 2. No pixel art, text, letters, symbols, signature, border, glow, cast shadow, scenery, white outline, ground or background.

**taan**

> Taan is a powerfully built, broad, stocky elderly red ogre veteran with a round belly, broad square jaw, deep muted brick red skin, pointed ears, slicked back iron-grey hair in a compact topknot with orange tie. No horns, no beard. Thick silver eyebrows, forehead creases, orange amber eyes under relaxed lids, broad flat nose. Two small upward ivory lower tusks over a closed almost level mouth. Experienced, composed, dependable, mildly weary. Exactly like image 1, bare chest with one rounded bronze pauldron at screen right, gold collar necklace, gold bands and bracelets, burnt orange sash over brown wrap. One big hand screen left resting on handle of heavy dark studded iron club across his shoulder, club end peeking up diagonally behind bun on right. Other arm relaxed. Preserve large head scale, close crop to just below waist sash.

**plerng**

> Plerng is an eager, cheeky youthful fire spirit with vivid tangerine orange skin, large pointed orange ears, upswept spiky living flame hair (yellow centers with swept orange and vermilion tips; keep tip in frame, flames connected to hair only), thick dark auburn expressive eyebrows, lively orange amber eyes, small confident playful toothy grin. Show the same sunny mischievous personality as the sprite. Bare orange arms with delicate branching yellow lava fissures contained inside the silhouette. Exactly the same asymmetrical deep burgundy red one-shoulder Thai wrap edged in polished gold with a single curved shoulder guard at screen right, screen left shoulder bare, gold belt with round buckle, gold piped red tabard. One small loosely clenched fist raised at chest height on screen left as he chats, other arm down. No additional fire, no VFX, no horns.

**kan**

> Kan, a thoughtful young male clerk, deep periwinkle indigo blue skin and pointed blue ears, thick dark brows, observant dark violet eyes, tiny neutral mouth, quietly evaluating something to the left. Small round wire-rimmed black glasses low on nose with clear lenses through which both eyes are visible. Long glossy midnight indigo hair neatly swept back, small high bun with a simple gold band, rest flowing loose down back. Dark plum-black loose wide-sleeved wrap robe with golden orange edging along V collar and flared cuffs, oxblood belt, prominent circular gold pendant with cream enamel and dark blue eye motif as on the sprite. Hands neatly folded low before waist, partly hidden in sleeves, like a composed scholar. Do not add a book, horns, headdress, papers or props.

**boon**

> Boon is a sweet, gentle, very round little mint green spirit monk. Pale jade mint green skin, round bald head, two small conical mint horns on forehead, pointed little ears, delicately curved brows, peacefully half-closed smiling dark eyes, tiny warm closed-mouth smile, short apricot blush marks. Preserve his serene benevolent expression. Plain draped saffron-orange Buddhist monk robe covering shoulder on screen left leaving screen right shoulder and arm bare. Tenderly holds the short green stem of a single open soft pink lotus with both small mint hands together in front of his chest, like the sprite. Keep the lotus clear of his chin. No extra props, jewelry, headdress, marks, hair or accessories. Large round head about 52 percent of frame height.

**dam**

> Dam is an adorable anthropomorphic small soot bat, with a very large round head, two gigantic triangular bat ears splayed up and out with dusty rose interiors, short charcoal grey-purple fur with just a small tousled forehead tuft, pinkish tiny oval pig snout with two nostrils, half-lidded sleepy warm cream eyes with dark pupils, tiny neutral mouth with one tiny ivory fang sticking down, extremely tired and unbothered. Compact plump bare charcoal torso, two small folded open bat wings with dark crimson membranes at his back, stitched patched black shorts. His near paw on screen right carries a tiny bucket of black coals by a curved copper bail, lifted enough to see coals and bucket rim at waist. Far arm hangs loosely. Preserve both ear tips, head fills width, crop at hips. No human features, clothing on torso or additional props.

**guard**

> A large strong stocky green Thai yaksha gate guardian. Preserve sprite's square broad face, emerald green skin, pointed green ears, round gold earring, thick black brows, orange golden eyes, broad nose, red lip line and two large curved white tusks pointing up. Steady vigilant neutral expression with relaxed brow, not angry. Exactly the model's black domed Thai crown with tiered gold spire, gold band, triangular lotus points and upswept gold ear ornaments. Wear same charcoal segmented lamellar armor with red lacing, gold edges, shoulder plates, dark bracers, thick knotted red sash. Screen right green hand grips straight vertical black and gold staff, heavy fluted dark metal and gold mace head alongside his head on screen right as reference. Other arm relaxed. Keep his head very large and imposing, crop just below sash with shoulders filling frame.

**guard · ปรับสีหน้าจากภาพรอบแรก**

> Edit this exact cel-shaded SD Thai temple guardian portrait. Change ONLY the expression to watchful yet calm, a neutral normal dialogue face. Soften his eyes, lift inner ends of both thick black brows so they sit much flatter and more relaxed above his eyes, no furrow or tension between them, ease the red lip line to nearly straight between the tusks. He is a steady, dignified sentry on an ordinary quiet day, not angry, not sad, not smiling. Still look screen left. Preserve everything else exactly: same framing, pose, lighting, face shape, emerald skin, amber eyes, broad nose, tusks, crown, armor, staff, silhouette, SD proportions, and crisp dark linework. Transparent background. Vertical 1024 x 1536. No text or markings.

</details>
