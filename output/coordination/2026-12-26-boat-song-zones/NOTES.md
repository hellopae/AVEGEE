# BS1-ART2 · ลุงแจวร้องเพลงตามโซน

ภาพเปรียบเทียบ [contact.jpg](contact.jpg) เรียงจากซ้ายไปขวา แถวบน Asia ต้นแบบและ TH แถวล่าง West และ Cyberhell ม่านที่เห็นในช่องซ้ายบนเป็นของต้นแบบเท่านั้น

| ไฟล์ใน `img/boat/` | ขนาด | ไบต์ | ชุดและริมฝั่ง |
|---|---|---:|---|
| `cut-boatman-song-th.webp` | 1672×941 | 424,176 | ชฎาทอง ชุดดำแดงขลิบทอง เรือนไม้ไทยและโคมทอง |
| `cut-boatman-song-west.webp` | 1672×941 | 424,376 | หมวกนอร์ดิก เขาโลหะอยู่ด้านหลังเขาแดง ผ้าคลุมขนสีครีมและเทา บ้านไม้ หิมะบาง เตาไฟแดง |
| `cut-boatman-song-cyberhell.webp` | 1672×941 | 424,582 | หมวกประดับเพชรฟ้า เกราะม่วงเรืองแสง ชุดนิราสีเข้มขลิบทอง อาคารไฟม่วงฟ้าและฝนบางริมฝั่ง |

## ตรวจภาพส่งมอบ

- ใช้ ImageGen ในตัว 3 ครั้งจากงบ 7 ครั้ง ใช้ Asia เป็นภาพตั้งต้นแยกกันทุกครั้ง แปลง PNG แต่ละภาพด้วย cwebp ที่ขนาดเดิม ใช้ `-m 6 -sharp_yuv` และค่า q ตามลำดับ 91, 90, 93 ตรวจด้วย webpinfo และอ่าน WebP กลับด้วย OpenCV เทียบเพดาน 450,000 ไบต์
- เทียบใบหน้ากับ Asia และชุดกับภาพพูดและท่านั่ง ยามาผิวแดงเข้ม เขาแดงสองข้าง ยิ้มอ่อนและเท้าคาง นิราผิวม่วงอ่อน เขาสองข้าง ผมมวย ยิ้มบางและวางมือบนตัก จึงไม่ได้เพิ่มหนังสือหรือเอกสารจากแบบชุด
- ตรวจภาพรวมและบริเวณมือเท้าจาก WebP ลุงแจวถือพายหนึ่งเล่ม อีกมือยกประกอบเพลง มีโคมท้ายเรือหนึ่งดวง ไม่พบแขนขาเกินหรือมือผิดท่าที่มองเห็น นิ้วบางส่วนซ้อนกันตามท่า โดยเฉพาะมือด้านล่างของนิราใน West ขาและเท้านิราใน Cyberhell ถูกชายชุดกับกราบเรือบัง จึงนับส่วนที่ถูกบังแยกไม่ได้ ภาพวาดใหม่มีความต่างเล็กน้อยที่เส้นลายเรือและแสงสะท้อน
- ทั้งสามภาพไม่มีม่าน กรอบ โลโก้ หรือตัวอักษรที่อ่านได้ ขอบล่างใบหน้าทั้งหมดอยู่เหนือ y=510 พิกเซล พื้นที่ 25% ล่างเริ่มที่ y=705.75 คงท้องฟ้าค่ำม่วงส้มตาม Asia การตรวจนี้ใช้ภาพใน worktree ที่กำหนด ไม่ได้เปิดภาพบท 1–3 จาก worktree อื่นหรือทดสอบในเกม

## ระยะขยับของตัวละคร

อ่าน WebP เป็นระดับเทา ใช้ OpenCV matchTemplate แบบ TM_CCOEFF_NORMED ค้นหาแต่ละกรอบใบหน้าของ Asia ภายใน ±60 พิกเซลทั้งสองแกน ค่าตารางเป็น (Δx, Δy) จาก Asia หน่วยพิกเซล แกนบวกไปทางขวาและลง วัดระยะเส้นตรงระหว่างทุกคู่รวมต้นแบบ เกณฑ์ 3% ของ 1672 เท่ากับ 50.16 พิกเซล

| ใบหน้า | กรอบ Asia (x, y, กว้าง, สูง) | TH | West | Cyberhell | ไกลสุด (px) |
|---|---|---|---|---|---:|
| ลุงแจว | 400, 275, 98, 102 | −1, 0 | −1, 0 | −1, 0 | 1.00 |
| ยามา | 925, 395, 118, 76 | −1, −1 | 0, 0 | −1, 0 | 1.41 |
| นิรา | 1156, 370, 126, 86 | 0, 0 | 0, 0 | 0, −1 | 1.00 |

ระยะมากสุดของใบหน้าคิดเป็น 0.085% ของความกว้าง ค่าสหสัมพันธ์ต่ำสุด 0.877 ตรวจท่านั่งเสริมด้วยตำแหน่งมือทั้งสามคน จุดที่ขยับมากสุดโดยประมาณคือมือบนตักนิรา 11.66 พิกเซล (0.70%) การจับคู่บริเวณมือน่าเชื่อถือน้อยกว่าใบหน้าเพราะเปลี่ยนแขนเสื้อ จึงตรวจด้วยสายตาประกอบ

## ชุดคำสั่ง ImageGen

ภาพที่ 1 คือ `img/boat/cut-boatman-song-asia.webp` ภาพที่ 2 และ 3 คือ `img/talk/yama-<zone>-normal.webp` และ `img/talk/nira-<zone>-normal.webp` ตามลำดับ ใช้ข้อความร่วมด้านล่างแทน ZONE, YAMA, NIRA ด้วยข้อความตามโซน

```text
Use case: identity-preserve. Edit image 1 in place for a matching 16:9 AVEGEE game cutscene. Output one single full bleed landscape illustration exactly matching image 1. Images 2 and 3 are COSTUME REFERENCES ONLY for Yama and Nira. Ignore the poses, expressions, books and props of these portrait references.
Lock image 1's camera, framing, proportions, silhouettes and precise facial features. Trace its placement exactly. Preserve its refined hand-painted anime background, crisp dark ink contour lines, cel shading and warm highlights. Preserve every detail of the entire elderly singing boatman (eyes closed, white moustache, smiling open mouth, straw hat, blue outfit, seated barefoot, one hand raised gesturing and one holding the single long wooden paddle entering the water at bottom left), golden flower stern lantern on hook, ropes, dark blue and gold carved wooden boat and ripples. No changes to them. Keep all three heads and bodies EXACTLY where they are, eye centers at 27%,33% for boatman, 58.5%,45% for Yama, 72%,43% for Nira. Hull tips at x=5% and 94%, keel at y=85%. No zoom or crop.
Only edit these areas:
1. Completely remove blue theatrical curtains, drapery, tassels at the top and both corners. Continue the original open violet indigo sky and delicate gold-edged stylized clouds naturally to the edges. Preserve orange setting sun in mountain gap, horizon and evening light exactly.
2. ZONE
3. Change only clothing and headgear of the two seated children to references. Yama stays a tiny dark crimson red skinned SD child with two visible red forehead horns and pointed ears, same gentle deeply moved little smile, arched eyebrows, sparkling eyes looking left at the singer, chin supported in BOTH red palms, elbows on knees, feet side by side. YAMA
Nira on right keeps her exact light lavender skin, two lavender horns, lavender top bun and gold hair band, gentle slight smile looking at boatman, two lavender hands resting neatly overlapped on lap. NIRA
Careful natural anatomy for all three, two arms and two legs each, well formed hands and fingers. No other people, no books, no papers, no text, no letters, logos, watermark, edge framing, curtains or borders. No changes to the boat, poses, faces or composition.
```

### th

- **ZONE** Replace ALL East Asian shoreline buildings with distinctly traditional Thai wooden riverside stilt houses with steep ornate Thai gables and delicate gilded finials, warm hanging golden lanterns reflected in river. Keep distant lush mountains.
- **YAMA** Wear the tall pointed golden Thai crown with lotus petal diadem in image 2, red gold-edged shoulder yoke and central panel over dark charcoal long sleeves, broad gold wrist cuffs and arm bands, dark pants and bare red feet.
- **NIRA** Wear image 3’s plain near-black long-sleeved uniform, gold-edged mandarin collar and gold cuffs, simple ruby red skirt with gold edge and dark slippers.

### west

- **ZONE** Replace ALL East Asian shoreline buildings with Nordic wooden longhouses, carved steep gables, a dusting of snow on roofs and banks and pine trees, a glowing red open hearth visible on the right shore. Warm firelight reflections. Keep mountain gap.
- **YAMA** Match image 2 precisely. Dark iron Viking helmet with two curved decorative bronze helmet horns PLUS his two small red biological forehead horns, central metal spike, woven gold knotwork and diamond nosepiece. Cream fur cloak, olive green long-sleeve tunic with red and gold braided bands and cuffs, leather belt and fur-edged brown boots.
- **NIRA** Match image 3. Silver gray fur mantle with paired bronze brooches, brown leather tunic with red and gold geometric woven trim, gray sleeves with bronze bracers, belt, trousers and brown boots.

### cyberhell

- **ZONE** Replace ALL East Asian shoreline buildings with futuristic dark buildings with vivid violet and electric cyan light strips and windows, their neon reflections on water. Faint fine drizzle along the distant banks only, keeping the original clear purple-orange sunset visible in the middle. No signs or lettering.
- **YAMA** Wear image 2’s low dark peaked sci-fi officer cap trimmed in silver with luminous cyan band and cyan diamond, angular dark purple futuristic high-collar uniform, silver-edged layered shoulder armor, cyan glowing circuit piping and purple cuffs, black boots.
- **NIRA** Match image 3. Matte charcoal officer uniform with gold-rimmed round shoulder plates, gold piping, small square gold buckles, gold collar edging, gold-trimmed cuffs and long dark front skirt panel with gold interwoven geometric motif, dark boots.
