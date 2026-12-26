# BOON-ART · 26 ธ.ค. 2569

ฐาน HEAD `49aa39f1` · ใช้ ImageGen ในตัว 6 ครั้ง เริ่มจาก E2-A แล้วใช้ภาพนั้นอ้างอิง E2-B ภาพทั้งสี่เป็น WebP 1672 × 941 px ตรงโฟลเดอร์ตามใบงาน

| ตำแหน่งใน sheet.jpg | ไฟล์ | ไบต์ | ครั้งที่ใช้ |
|---|---|---:|---:|
| บนซ้าย E2-A | `img/z2-events/cut-megumi-bow-asia.webp` | 446,136 | 1 |
| บนขวา E2-B | `img/z2-events/cut-guanyin-smile-asia.webp` | 343,166 | 1 |
| ล่างซ้าย E1 | `img/z1-events/cut-boon-incense-th.webp` | 461,028 | 3 |
| ล่างขวา E3 | `img/z4-events/cut-buffer-three-cyberhell.webp` | 493,350 | 1 |

## วัดตัวละครยืนจาก WebP ที่ส่ง

วัดผลต่างพิกัด y เริ่มจากขอบบนภาพที่ 0 ถึงแนวคางและพื้นเท้าหรือชายชุด ประมาณจากขอบเส้นวาด คลาดเคลื่อนได้ราว 2–4 px สำหรับผู้ใหญ่ใช้ขอบบนสุดที่เห็นรวมผ้าคลุม มวยผม หรือหมวก เกณฑ์ 2.5–3 หัวใช้กับเด็ก

| ภาพ | ตัวละคร | บนสุด / คาง / ล่างสุด (y) | หัว (px) | ทั้งตัว (px) | ทั้งตัว ÷ หัว |
|---|---|---|---:|---:|---:|
| E2-A | เจ้าแม่กวนอิม ไม่รวมเมฆ | 20 / 248 / 628 | 228 | 608 | 2.67 |
| E2-A | นิรา | 369 / 459 / 573 | 90 | 204 | 2.27 |
| E2-A | ยามา | 346 / 450 / 569 | 104 | 223 | 2.14 |
| E1 | บุญ | 76 / 381 / 886 | 305 | 810 | 2.66 |
| E3 | บัฟเฟอร์ | 82 / 388 / 896 | 306 | 814 | 2.66 |

E2-B เป็นภาพใกล้ เจ้าแม่เห็นจากขอบบนถึงคางประมาณ 522 px ช่วงที่เห็นรวมชุด 941 px ยอดผ้าคลุมและชายชุดอยู่นอกภาพ จึงวัดเต็มตัวได้เฉพาะ E2-A เมกุมิคุกเข่า เด็กในความทรงจำนั่ง และจอลอยแสดงครึ่งตัว จึงไม่อนุมานความสูงยืนจากท่าเหล่านี้

## ตรวจภาพ

- E2-A เมกุมิก้มกราบ สองมือแนบพื้น เท้าพับใต้ผ้าทางขวา ยามากับนิราพนมมือไกลด้านซ้าย เจ้าแม่หันซ้ายในแสงขาว
- E2-B กล้องใกล้ขึ้นจนคู่ด้านหลังพ้นกรอบ เจ้าแม่อยู่สูงทางซ้าย หันมองลงขวา เมกุมิเงยหน้าทางซ้าย พนมมือ ยิ้มทั้งน้ำตา ทั้งคู่ไม่สัมผัสกัน แสงขาว ชุด แจกันกิ่งหลิว และบัวชมพูบนพื้นระหว่างทั้งคู่ที่ก้านชี้ขวาต่อเนื่องกัน ตรวจจาก WebP ที่ย่อเป็น 800 × 450 px เห็นเส้นยิ้มปิดปากชัด
- E1 เลือกครั้งที่ 3 หลังปรับขนาดหัวบุญ ธูปดับ ไม่มีควัน เด็กสามคนนั่งพนมมือในแสงจางด้านบน ไม่มีสงครามหรือเจ้าแม่
- E3 บัฟเฟอร์ใช้ขั้วโลหะคู่ตามแบบ มีจอบุญซ้ายและเมกุมิขวา ทั้งสามยิ้มและพนมมือ
- ลานเปิดโล่งทั้งสามโซน ไม่พบรูปเคารพอื่น สวัสติกะ หรือข้อความในภาพ ตรวจแขนขาและมือส่วนที่เห็นตามลายเส้น SD ไม่พบส่วนเกินชัดเจน นิ้วที่ซ้อนกันและส่วนใต้ผ้าไม่เห็นแยกครบทุกนิ้ว
- แนวกล่องข้อความเริ่มที่ y ≈ 706 px ขอบล่างใบหน้าที่ต่ำสุดโดยประมาณคือ E2-A 670, E2-B 695, E1 381 และ E3 388 px ตามลำดับ ใน E2-B ดอกบัวและมือบางส่วนอยู่ในพื้นที่กล่องข้อความ ตรวจจากไฟล์ภาพเท่านั้น ยังไม่ได้ทดสอบในเกม

<details>
<summary>พรอมป์ที่ใช้สร้างภาพที่เลือก</summary>

### E2-A

```text
Illustration-story. Draw ONE full-bleed wide 16:9 landscape 1672x941 game story still. A new moment after images 1 and 2. Match EXACTLY their crisp, bold smooth dark colored lineart, simple cel shading, luminous color and chibi SD proportions. Image 1 anchors style, Guanyin and setting, image 2 background and distant couple, image 3 Guanyin details, image 4 is the new main blue child Megumi. No old man in this scene.
Same roofless open-air Asian judgment court, same sky, misty mountains, waterfalls, red maples, lamps, gray stone tiles with fine gold swirling inlays, gold empty throne on steps distant right. Quiet reverent farewell. Slightly elevated view: leave lowest 27 percent as beautiful empty foreground floor with reflections, gold curves, a few loose white lotus petals and red maple leaves. EVERY character and the flower are entirely above this foreground strip, including the bowed head and hands!
On LEFT of center at x=39%, Guanyin stands tall and dominant on a small gold-edged floating cloud in a soft brilliant vertical shaft of white light, SIDE PROFILE facing LEFT, turned slightly away from child to depart into light, face in serene left profile with eyes closed. White forehead dot, gold lotus diadem, gold drop earrings, dark brown swept high bun, long flowing white veil and modest layered ivory robes, holding her small blue floral white porcelain vase with drooping green willow in both hands.
At right in middle ground, facing LEFT toward Guanyin, the round little sky BLUE demon CHILD Megumi from image 4 is kneeling in a DEEP full prostration of gratitude. Side three-quarter view showing his bowed bald round blue head with TWO small blue horns and pointed ear, eyes shut, forehead almost touching stone between his TWO small flat palms resting face down on floor, elbows bent, body folded forward down over knees, feet tucked underneath behind to the RIGHT hidden by hem. Plain warm gray one-shoulder draped cloth exactly as image 4. Child proportions 2.6 heads if upright. His head centered at 60% frame height. A SINGLE pink lotus flower with short green stem lies on the stones just in front of his hands in the gap between them and Guanyin. NO incense. They do not touch.
Tiny far LEFT background pair standing together, much smaller like image 2: violet Nira purple floral kimono with bun, two horns, and red Yama in black court hat, two horns and red gold robes BOTH hands joined palm to palm in prayer. No book. Only these 4 figures. No other people, statues, symbols, text, swastikas, letters, watermarks or panels. Anatomically clean hands, no extra limbs. Nonpixel.
```

### E2-B

```text
Illustration-story. Draw the immediate next shot of reference image 1, full-bleed 16:9 horizontal 1672x941. Exact same game cutscene in same smooth bold outlined cel shaded SD cartoon style and light. Emotional closer two-shot, camera pushes in on the two main characters. The most important part is their mutual gaze and SMILES. Keep the placement and designs from image 1. Images 2 and 3 supply face details only.
LEFT: Guanyin, still standing tall, higher than the child, within the same warm-white shaft of light, has just turned her head and shoulders toward the RIGHT to smile down lovingly at the blue child. A prominent, generous unmistakably upcurved CLOSED-lip warm smile, relaxed eyebrows, softly OPEN dark brown eyes with long upper lashes gently looking DOWN RIGHT directly at his eyes. Head tilted down. Make her head large in frame. Same white dot, same gold lotus diadem, high bun, gold drop earrings, flowing white veil, modest layered ivory robes. Both hands still cradle the same white porcelain vase painted with blue flowers with drooping willow extending to left.
RIGHT: little round blue demon child Megumi has raised his head and torso, still kneeling on the same spot. Face turned up LEFT gazing directly at Guanyin, amber eyes brimming with shining tears, one tear rolling on cheek, happy through tears with a tender, distinctly upward closed smile. Palms pressed flat together in prayer at chest with fingertips upward, elbows bent. Same two small blue horns, pointed ears, plain warm gray shoulder wrap. No incense. Retain one pink lotus lying flat on ground between them at bottom center with short green stem pointing right as in image 1. A few softly drifting white lotus petals.
Tighter framing, Guanyin fills left half, blue child right half, heads significantly larger than in image 1. Their faces above lower quarter. No touching. Guanyin's face far above Megumi's. Bottom of her robe and cloud can crop off. Same roofless open court landscape, distant mountains, maples and empty throne on steps at far right in soft focus. The distant pair at far left are now out of frame. No other people. No text or marks, no swastikas, no statues, no extra limbs or fingers.
```

### E1 ภาพตั้งต้น

```text
Illustration-story. Draw a single wide full bleed 16:9 1672x941 SD fantasy game cutscene with a bittersweet quiet mood. Image 1 is Boon the main character, image 2 is LOCATION ONLY (no characters or action from it), images 3 and 4 are other children in a memory only, image 5 lineart and rendering style ONLY. Beautiful clean cel shading with smooth dark colored outlines as in image 5. No pixels.
Roofless open-air Thai fantasy judgment platform from image 2, ornate Thai gold trim on charcoal tile, patterned front steps, empty ornate red and gold high-backed Thai throne behind to far left, dusk over dark volcanic peaks, violet coral orange sky, distant lava, warm rim light. No people in background.
FOCAL CHARACTER: in left-center foreground, Boon from image 1 is standing in full view from smooth round head to tiny bare mint green feet on the stone terrace. Place him large, about 76% of image height. He is a small fantasy demon child, 2.7 heads tall (head 37 percent of standing height), two little mint horns on forehead, pointed ears, sage mint green skin, peach blush, same orange cloth draped over one shoulder, across chest and down to ankles. He inclines head slightly, facing three quarters to the right, closed downcast eyes, gently sad brows and a small wistful mouth. BOTH little hands pressed together vertically in a wai at chest, holding one slender straight brown incense stick pointing upward between his hands. It is EXTINGUISHED with a dull charcoal tip. Absolutely NO smoke, no ember, no fire or glow on stick. No flower in hands. Clear dark contrast behind stick. Two arms two hands clean fingers.
UPPER RIGHT high in the sky well away from the incense is a faint transparent memory vignette in a soft feathered pool of pure pearly white light, drifting white lotus petals, no hard edges or border. Exactly THREE small SD orphan demon children seated cross-legged side by side in the light, each making the same empty palms-together prayer gesture, eyes closed, sweet peaceful faces. From left: little green Boon with two horns and orange wrap, blue Megumi with two blue horns and gray wrap as in image 3, grey-green Buffer with subtle silver cyan circuit accents on head and sky-blue cloth as in image 4. All have pointed ears. Each memory child only a quarter of frame height, translucent, pastel, receding, a loving recollection. No objects in their hands. The scene has only one real child plus the three remembered children above. They are fantasy demon children, no clergy.
No fighting, soldiers, cages, war, other people, crowds, deities, statues, icons, swastikas, text, symbols, lettering or watermark. No roof. All faces well above bottom quarter.
```

### E1 ปรับจากภาพตั้งต้น ครั้งที่ 3

```text
Precise-object-edit. Same wide 1672x941 illustration. Keep exactly the whole picture and all its details. Make just a subtle change to the standing green child's head size: REDUCE the head by only TEN percent, keeping the chin at the neck. Top of his scalp should now be 65 pixels from the image top border. Target head height 310 pixels and total height 820 pixels. The head should still be big, cute and round. Keep same green skin, two mint horns, pointed ear, faintly sad face, orange cloth wrap and full body pose, same small bare green feet at same place, same joined hands in prayer holding a single thin brown incense stick between palms, dull dark gray ashy tip, no smoke whatsoever. Preserve the three smaller seated children in white light above him in upper right with the white petals, open court and Thai throne on left, luminous sunset on mountains exactly. No text or extra elements. Preserve smooth cartoon line work and rich shading.
```

### E3

```text
Illustration-story. Create a new full bleed widescreen 1672x941 fantasy game event cutscene. Heartfelt reunion across three worlds, a shared moment of prayer. EXACTLY THREE smiling SD demon children, two in separate floating holographic screens and one physically standing in center. Clean hand drawn smooth crisp dark outline, polished simple cel shading as in the attached character art, no pixel art.
Image 1 is Buffer, the main child. Image 2 is setting ONLY. Image 3 is Boon in left screen. Image 4 is Megumi in right screen. Image 5 use only as reference for the main child's standing height, child-like head/body ratio and art style.
LOCATION: On the roofless judgment terrace of image 2, just beside its circular raised metallic dais with glowing gold concentric rings and a four point star inlay. Twilight cyber gothic fantasy city across the water behind, same deep purple towers and bridges with turquoise windows, pink indigo sky, ornate iron railing, cyan lamps, lovely reflections in smooth pavement. No cages or other people. No roof over court.
CENTER: Buffer physically present in foreground FULL BODY including both little silver mechanical feet firmly on ground. Exactly 2.7 heads tall like image 5, standing from y=78 to y=885 pixels, head height 300 pixels. Mint sage green skin, round bald head with exactly two round silver contact discs high on the temples instead of horns, glowing turquoise circuit traces, steel and cyan jaw and ear implants, pointed green ears, peach blush, cyber neck with round cyan jewel, two articulated silver mechanical hands, long bright cyan blue draped cloth with wide sleeves and belt down to ankles. Match image 1 faithfully. Peaceful curved CLOSED eyes and gentle closed mouth smile, both silver palms pressed flat together at chest, fingertips pointing UP in wai. No object in hands.
LEFT and RIGHT: exactly TWO separate translucent floating rectangular screens of light with thin luminous cyan edges, turned slightly inward, flanking the child at face height, hovering well above ground. Each contains one LARGE head and chest portrait, tender smile, closed eyes, doing the SAME palms pressed together prayer at chest, empty hands clearly visible. LEFT Boon is mint green with two small green horns on forehead, pointed ears and orange one-shoulder wrap. RIGHT Megumi is sky BLUE with two small blue horns on forehead, pointed ears, plain warm gray one-shoulder wrap. Preserve accurate vivid skin and fabric colors inside panels. Keep screens and faces well above lower quarter.
All three are small fantasy children. Clean correct fingers. No flowers, no incense, no weapons, no statues or idols, no extra people, no letters or text, no interface markings, no swastikas, no watermarks.
```

</details>
