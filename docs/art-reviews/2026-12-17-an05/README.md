# AN05 · ท่ายืนรอของวิญญาณโซนไทย

ทำครบ 6 ตัว รวม 24 เฟรม ไม่มีตัวที่ข้าม พบภาพยืนและชีต attack ครบทุกตัว และไม่พบ idle เดิมในโฟลเดอร์ของตัวละครหรือทะเบียน

[ภาพเปรียบเทียบ](contact-sheet.jpg) เรียงภาพยืนในทิศสนาม → attack 0 → idle 0–3 ขีดสีเขียวใต้ตัวคือจุดยึด · [ร่างทะเบียนสำหรับใบ W](records.json)

| ชีต | ภาพยืนใน `img/` | ภาพเคลื่อนไหว | เวลาต่อรอบ | จุดสังเกต |
|---|---|---|---:|---|
| [soul-pol](../../../img/foe-combat-v1/soul-pol/idle.webp) | `souls-named/soul-pol-v2.webp` | [GIF](soul-pol-idle.gif) | 1320 ms | ยกฝ่ามือเล็กน้อย เนกไทแดง |
| [soul-gen](../../../img/foe-combat-v1/soul-gen/idle.webp) | `souls-named/soul-gen-v2.webp` | [GIF](soul-gen-idle.gif) | 1490 ms | กำมือหน้าอก อินทรธนูและเหรียญบนชุดเขียว |
| [soul-lord](../../../img/foe-combat-v1/soul-lord/idle.webp) | `souls-named/soul-lord-v2.webp` | [GIF](soul-lord-idle.gif) | 1640 ms | มือสวมแหวนแนบอก อีกข้างถือไม้เท้า |
| [spirit-worker-th](../../../img/foe-combat-v1/spirit-worker-th/idle.webp) | `Thai/spirit-worker-th-v3.webp` | [GIF](spirit-worker-th-idle.gif) | 1150 ms | เชือกอยู่ด้านซ้ายของภาพ ปลายผ้าคาดศีรษะขยับ |
| [spirit-executive-th](../../../img/foe-combat-v1/spirit-executive-th/idle.webp) | `Thai/spirit-executive-th-v2.webp` | [GIF](spirit-executive-th-idle.gif) | 1600 ms | ชุดสีงาช้างแบบพิกเซล ไม้เท้าปลายทอง |
| [spirit-officer-th](../../../img/foe-combat-v1/spirit-officer-th/idle.webp) | `Thai/spirit-officer-th-v3.webp` | [GIF](spirit-officer-th-idle.gif) | 1400 ms | หมวกขาวและแฟ้มสีแดงอยู่ในท่าเดิม |

## การจัดเฟรมและสิ่งที่ต้องดูเมื่อเชื่อมเกม

- ไฟล์ `img/foe-combat-v1/<stem>/idle.webp` เป็น WebP RGBA แบบ lossless ขนาด 2048×512 แถวเดียว 4 ช่อง ช่องละ 512×512 ใช้ `foe:<stem>:idle` ตาม `src/foe-combat.js` ทุกตัวหันซ้ายในแผ่น ใช้ `face = 1` และ `bodyHeight = 392` ไม่มีจังหวะโจมตี
- ฐานอยู่ที่ [256, 484] ชีต attack ของ `soul-gen` กว้าง 576 ต่อช่อง มีฐาน [288, 484] จึงเทียบจากกึ่งกลางโดยเว้นข้างละ 32 px เพื่อรักษาตำแหน่งเทียบจุดยึด
- ภาพยืนของคนงานและข้าราชการ v3 หันขวา จึงกลับภาพยืนในภาพเปรียบเทียบตาม `foeNeedsMirror()` ส่วนภาพในชีต idle หันซ้ายเหมือน attack อยู่แล้ว
- ท่าแขนของ `soul-gen` และ `soul-lord` ต่างจากภาพยืน จึงยึดตำแหน่งมือตาม attack 0 เพื่อให้ต่อท่าได้ ตรวจการเปลี่ยนภาพยืนเป็นท่าพร้อมสู้ของสองตัวนี้ในเกมอีกครั้งเมื่อเชื่อมทะเบียน
- ลำดับ 0–3 คือพัก สูดหายใจ กะพริบตา แล้วผ่อนกลับ กำหนดเวลาพักต่างกันแต่ละตัวในร่างทะเบียน ภาพ GIF ใช้พื้นสีเข้มสำหรับดูขอบ

## ผลตรวจไฟล์

- อ่าน WebP กลับด้วย Pillow และ OpenCV ครบ 24 ช่อง ทุกช่องมีตัวละครต่อเนื่องเป็นชิ้นเดียวที่ alpha > 0 ขอบโปร่งใสน้อยสุด 28 px แต่ละตัวมี 4 เฟรมต่างกัน
- เมื่อวัดกรอบ alpha > 0 เฟรม 0 ของทุกตัวเริ่มที่ Y 92 และจบที่ขอบล่าง Y 484 สูง 392 px ตรงกับ attack 0 ทุกตัว ขอบล่างตลอดรอบอยู่ที่ Y 478–484 จากการขยับปลายหาง
- เทียบพื้นที่เงาตัวละครที่ alpha > 40 ด้วยอัตราส่วนพื้นที่ซ้อนต่อพื้นที่รวม (IoU) ได้ 91.5–95.7% ระหว่าง attack 0 กับ idle 0 และ 96.4–97.9% ระหว่าง idle 3 กับ 0
- ถอด GIF เทียบภาพและเวลาแต่ละเฟรมกับ WebP และร่างทะเบียนครบ 6 ชุด ทดสอบด้วย Node โดยรวมร่างทะเบียนในหน่วยความจำ ตรวจ `foeCombatKeys()`, `resolveFoePose()`, `foePoseFace()` และขอบเวลาแต่ละเฟรมของ `poseFrame()` 3 รอบต่อตัว
- ยังไม่ได้ลงทะเบียนใน manifest หรือทดสอบการแสดงผลจริงในสนาม

<details>
<summary>ภาพอ้างอิงและพรอมป์ที่ใช้กับ ImageGen ในตัว</summary>

แนบภาพเฟรม 0 ของ attack ภาพยืนตามตาราง และภาพรวมต้นแบบจากหัวข้อ 12 ทุกครั้ง ภาพรวมใช้ `mob-pret/idle.webp`, `mob-pret2/idle.webp`, `th/boon-idle.webp`, `th/taan-idle.webp` และ `th/zone-boss-v2.webp` หลังวาดจึงแยกเฟรม เก็บขอบ alpha จัดขนาดและฐาน แล้วบรรจุชีต

Identity-preserve. Draw a seamless combat idle game sprite strip, exactly FOUR isolated complete full body drawings of the SAME spirit arranged horizontally side by side on one row, equal spacing on a wide transparent canvas. Image 1 is the exact pose, orientation, silhouette and costume to animate, image 2 is its high-res standing portrait for face and color, image 3 is a montage to show the game's SD art and subtle idle motion style, never draw those characters. [Character] Every frame looks to screen LEFT in the same three quarter view as image 1. Exact same face, hands, costume, hair, palette and proportions throughout. He has a pale blue icy curled ghost wisp instead of legs. Keep the head, body and pose closely traced, same sharp detailed shaded sprite rendering. Frame 1 neutral as image 1. Frame 2 subtle inhale, shoulders lift and ghost tail tip shifts outward just a few pixels, same curl. Frame 3 peak breath, [Tail], eyes softly closed in a blink. Frame 4 return toward neutral eyes open, tail tip gently curls inward. 4 [Curves] tail curves keeping same curl and length, stable base and scale. No walking or attacking. Generous clear gaps, all extremities intact, plain true transparent background, no ground, shadows, effects, letters, numbers, borders or guides.

- **soul-pol** — Smiling elder with swept silver hair in charcoal suit, vivid red tie, pin, near palm raised and other hand down. Maintain gentle smile. Slight lift of the raised palm with breath. Tail curls toward screen RIGHT. Keep its little curled tail tip pointing DOWN in an identical hook in all four frames.
- **soul-gen** — Stern buzz-cut general in olive uniform and gold medals. Follow image 1 arm pose precisely, one fist at chest and other low, no crossed arms. Tail curls toward screen RIGHT.
- **soul-lord** — Angry silver-haired lord, expensive ivory silk coat, many gold rings, dark cane planted on screen LEFT, other hand held to chest exactly as image 1. Tail curls toward screen RIGHT. Anchor cane tip. Important: the underside of the round ghost belly must come ALL THE WAY DOWN to the same baseline as the tip of his cane, flush with the bottom of the cane. Retain exactly the same head size and body size as the original. The tip of his cane is never lower than the ghost body.
- **spirit-worker-th** — Smiling young Thai worker with indigo headband and waist sash, cream shirt, rope coil held on screen LEFT, fist on hip. Mirror the portrait to match image 1. Tail curls toward screen LEFT. Little sway in headband ends.
- **spirit-executive-th** — Elderly executive with swept grey hair, thin white moustache, ivory uniform with gold pin and gold buttons. Brown slim cane planted screen LEFT and free arm low. Preserve his refined pixel art. Tail curls toward screen RIGHT. Anchor cane tip. Match image 1 exactly. Gold cane tip is level with the ghost tail tip. Leave the thin gap of approx 2 percent total height below the main belly curve as in image 1.
- **spirit-officer-th** — Proud officer, curled black moustache, white peaked cap with gold insignia and ivory Thai dress uniform, burgundy book held on screen RIGHT. Mirror the portrait to match image 1. Tail curls toward screen LEFT. Keep the exact dark contour and absolutely no glow, no white halo, no fog.

ช่อง [Character] ใช้ข้อความรายตัวด้านบน ส่วน [Tail] และ [Curves] ใช้ตามกลุ่มด้านล่าง

- สี่ตัวแรกใช้ “tail tip lifts just slightly, same curl” และ “subtly different”
- ผู้บริหารกับข้าราชการใช้ “tail tip remains level at the baseline, same curl, shifts sideways just a few pixels” และ “very closely similar”

</details>
