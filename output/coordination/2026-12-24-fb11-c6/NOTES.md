# FB11-C6 · วิญญาณโซน 2 ในสัดส่วน SD

24 ธันวาคม 2026 · [เทียบภาพเดิมกับภาพใหม่ทั้ง 8 คู่](before-after.png)

วาดด้วย ImageGen ในตัว 8 ภาพ เขียนทับ WebP เดิมขนาด 1254 × 1254 px พร้อม alpha ทุกไฟล์ ใช้ภาพหลักที่วาดใหม่เป็นต้นแบบหน้าตาและชุดของแต่ละท่า เทียบเส้นและการลงเงากับ `img/z3-events/soul-prophecy-client-west.webp`, `img/z3-events/soul-soup-cook-west.webp` และ `img/z4-events/soul-archivist-cyber.webp`

## สัดส่วนหลังแปลงเป็น WebP

วัดแกน y จากขอบบนที่ 0 ช่วงพิกัดใช้ขอบปลายแบบไม่นับรวม ความสูงภาพตัวละครวัดตั้งแต่แถวแรกถึงแถวสุดท้ายที่ alpha ≥ 128 รวมหมวกและปลายหาง ภาพ profile ตัดใต้มือเหมือนต้นฉบับ จึงรายงานเฉพาะส่วนที่เห็นและแยกจากเกณฑ์เต็มตัว

หนึ่งหัว (H) วัดจากยอดผมถึงคางตามแนวดิ่ง ใช้แนวผมใต้หมวกและแนวคางเหนือปลายเคราของคนขายถ้วยชา ตำแหน่งกายวิภาคเป็นค่าประมาณจากการดูภาพขยายพร้อมเส้นวัด โดยเฉพาะคางส่วนที่เคราบัง ตัวเลขเป็น px ยกเว้นคอลัมน์สุดท้าย

| ไฟล์ | y ยอดผม–คาง | H | y บน–ล่าง | สูง | สูง ÷ H |
|---|---:|---:|---:|---:|---:|
| `img/z2-events/soul-cupdealer-asia.webp` | 137–647 | 510 | 15–1240 | 1225 | 2.40 |
| `img/z2-events/soul-cupdealer-asia-profile.webp` | 148–691 | 543 | 16–1237 | 1221 | 2.25 (ครึ่งตัว) |
| `img/soul-poses/soul-cupdealer-asia-cry-v1.webp` | 162–656 | 494 | 17–1240 | 1223 | 2.48 |
| `img/soul-poses/soul-cupdealer-asia-scared-v1.webp` | 140–650 | 510 | 14–1240 | 1226 | 2.40 |
| `img/z2-events/soul-granary-sister-asia.webp` | 11–716 | 705 | 11–1242 | 1231 | 1.75 |
| `img/z2-events/soul-granary-sister-asia-profile.webp` | 9–737 | 728 | 9–1241 | 1232 | 1.69 (ครึ่งตัว) |
| `img/soul-poses/soul-granary-sister-asia-cry-v1.webp` | 10–734 | 724 | 10–1242 | 1232 | 1.70 |
| `img/soul-poses/soul-granary-sister-asia-scared-v1.webp` | 11–742 | 731 | 11–1241 | 1230 | 1.68 |

ภาพเต็มตัวสูงสุด 2.48 หัวในท่าร้องไห้ของคนขายถ้วยชา ทุกท่าเต็มตัวอยู่ต่ำกว่า 3 หัว พี่สาวมีสัดส่วนหัวใหญ่กว่าคนขายถ้วยชาเมื่อเทียบกับความสูงตัวเอง

## ตรวจภาพ

- ภาพหลักและครึ่งตัวหันขวาเล็กน้อยจากมุมผู้ดู ท่าร้องไห้ก้มเอียงขวา ท่าตกใจหันตรง ไหล่แคบและมือเล็กลงเมื่อเทียบกับหัว
- คนขายถ้วยชาคงหมวกแดง ผมรวบ หนวดและเครา ชุดแดงขลิบทอง กล่องบุเขียวและถ้วยไม่มีหูในภาพหลักกับครึ่งตัว ท่าร้องไห้กอดสมุดเขียว ท่าตกใจยกมือทางซ้ายของภาพและถือกล่องถ้วยมีหูทางขวา
- พี่สาวคงมวยผมเทาและปิ่นทางซ้ายของภาพ ผ้าคลุมรุ่ย เสื้อสีอิฐและผ้านุ่งปะชุน มือซ้อนกันในภาพหลักกับครึ่งตัว กำมือใต้คางเมื่อร้องไห้ ยกฝ่ามือทางขวาของภาพเมื่อตกใจ
- เปิด WebP ที่บันทึกแล้วทั้ง 8 ไฟล์เทียบขนาดกับต้นฉบับ ตรวจขอบสี่ด้านได้ alpha 0 ทุกพิกเซล พื้นที่ alpha > 0 ต่อกันเป็นชิ้นเดียวเมื่อนับเพื่อนบ้าน 8 ทิศ ไม่พบจุดลอย ตรวจด้วยตาบนพื้นสว่างและเข้มแล้ว
- ตรวจเฉพาะไฟล์ภาพ ยังไม่ได้เปิดเกมดูตำแหน่งในฉาก

<details>
<summary>ชุดคำสั่ง ImageGen ที่ใช้จริง</summary>

ภาพหลักใช้ต้นฉบับตามด้วยภาพอ้างอิงทั้งสามตามลำดับข้างต้น ส่วนภาพครึ่งตัวและท่าทางใช้ภาพหลักใหม่ของตัวนั้นตามด้วยไฟล์ท่าเดิม เปิด transparent_background ทุกครั้ง แต่ละภาพใช้ข้อความร่วมของกลุ่มต่อด้วยข้อความรายภาพ

### ภาพหลัก

Use case: style-transfer. Redraw the single character in image 1, an original game sprite, as a compact super deformed chibi spirit for the SAME set as the last three examples (art style and body proportions only, do not copy their outfits, faces, or poses). Keep image 1's exact identity, expression, colors, hairstyle, age, costume details, props, gesture, face direction and tail direction. Dramatically enlarge the head and shorten the body. Aim for ONLY 2.35 heads tall total including wisp. The face from hair crown to chin (EXCLUDING hat) alone occupies 43 percent of full figure height. Tiny narrow shoulders, small fingers, squat robed body, very short curving ghost wisp instead of legs. Rich clean tapered near-black outlines, decisive sculpted cel shading with soft reflected highlights, dimensional hair locks and crisp folds like samples. Beautiful readable silhouette at small size. Square game asset, isolated FULL body from top to tip, centered with small clear margins. True transparent alpha background, no ground or shadow, no halo, no sticker edge, no text, no particles, no other objects.

**soul-cupdealer-asia.webp**

Adult East Asian male tea cup merchant, pale warm grey ghost face, near frontal turned just slightly toward viewer's RIGHT as original. Smooth sly closed mouth smile, almond shining ivory pupil-less eyes, arched brows, thin curled black moustache and small pointed goatee. Dark brown swept-up hair and little muted red wrapped cap on top (keep cap very small so bare head is huge). Burgundy red hanfu, gold trim, cream collar, muted sage green sleeve linings, tied dark brown sash. Both hands hold an OPEN hinged wooden presentation box at chest like image 1, a single small handleless ivory tea bowl nestled in quilted jade padding. Short smoky blue-gray S swirl wisp.

**soul-granary-sister-asia.webp**

Elderly East Asian woman, slim and frail, pale icy blue ghost skin, prominent age lines, kind sad smile and worried eyebrows, luminous white pupil-less almond eyes. Face nearly forward turned slightly toward viewer's RIGHT as original. Center parted wavy charcoal gray hair with silver streaks swept into low side bun on viewer's LEFT held with horizontal wooden stick, loose tendrils framing cheeks. Frayed olive taupe shawl with sewn patch over muted brick red crossover blouse, cream collar, patched dark teal wrap skirt with thin gold stripes at hem. Keep visible big square patches, coarse contrasting stitches and torn edges like original. Small empty hands overlapping very gently in front at waist. Tiny pearly icy white translucent wisp curling out toward viewer's RIGHT.

### ภาพครึ่งตัว

Use case: identity-preserve. Produce a single matching waist-up chibi dialogue portrait sprite, square RGBA, of this exact original game character. Image 1 is the approved final design. Reproduce its exact head, HUGE chibi proportions, narrow shoulders and tiny hands, facial expression, slight turn toward viewer's RIGHT, hairstyle, colors, outlines, shading, costume, pose and props exactly. Only change the framing to a larger waist-up portrait. Image 2 illustrates the desired framing with hands and waist visible (ignore its tall proportions and old rendering). Keep chibi. Show top of head completely with small breathing space at top and generous transparent margins on both sides. Bottom edge cuts straight across clothing below BOTH hands, just below waist like image 2. No legs, feet or wisp visible. Isolated, genuine transparent background, no shadow, halo, border, decoration, text or other objects.

**soul-cupdealer-asia-profile.webp**

The tea merchant wears the same tiny burgundy wrapped cap, dark brown hair, ivory pupil-less eyes, neatly curled moustache and little pointed goatee. Same knowing smile. Keep the small open wooden hinged box, quilted green lining and one ivory handleless teacup very visible in both hands at chest height. Show his tied dark sash just below.

**soul-granary-sister-asia-profile.webp**

The elderly sister has the same silver-streaked dark grey hair with stick and bun on viewer's left, warm sad smile, fine age lines, white pupil-less eyes. Keep stitched square patches on her olive brown shawl and brick red blouse. Both little empty hands rest gently overlapping in front of her waist exactly as image 1. Keep hands fully in frame. Show the top of patched dark teal skirt just below.

### ท่าร้องไห้และตกใจ

Use case: identity-preserve. Create ONE alternate expression and gesture sprite of the original chibi spirit in IMAGE 1. This is a matched game sprite set. Image 1 is the final approved model sheet: preserve its huge head, very short body, tiny hands and narrow shoulders, age, face, hair, outfit, colors, shading, line weight and short curved wisp identically. IMAGE 2 is only an acting reference: copy its expression, props, face direction, arm positions and gesture precisely but ignore its tall proportions and old art style. Keep exactly the short SD proportions of image 1, about 2.25 heads from top to wisp tip, the head excluding hat occupying at least 42% of total height. Square canvas centered FULL body, 4% clear margin above and below, nothing cropped. True transparent alpha, isolated, no ground, no shadow, no outline halo, no other objects or characters, no lettering. Clean controlled dark linework, dimensional cel shading.

**soul-cupdealer-asia-cry-v1.webp**

He is crying, head bowed and tilted toward viewer's RIGHT. Eyelids squeezed closed with two long bright cyan tears streaming down his cheeks, downturned mustache, distressed frown. Both little hands clutch a single worn CLOSED sage green rectangular book with cream page edges and corner clasp tightly against his chest exactly as in image 2. No teacup and no open case. Keep his tiny burgundy cap, dark hair, beard, burgundy robe with gold trim and mint & cream lining, charcoal belt and blue grey S-shaped spirit wisp.

**soul-cupdealer-asia-scared-v1.webp**

He is terrified, head facing straight forward to camera, eyebrows raised, tiny black pupils in huge round white eyes and mouth wide open gasping in alarm. Keep moustache and goatee. On viewer's LEFT raise one open five-fingered small hand palm out in alarm. On viewer's RIGHT his other hand balances the open hinged wooden box with green lining and single tiny ivory tea CUP with a small handle on the right as in image 2. Keep his tiny burgundy cap, dark hair, burgundy robe with gold trim and mint & cream lining, charcoal belt and blue grey S-shaped spirit wisp.

**soul-granary-sister-asia-cry-v1.webp**

The elderly woman is sobbing with head bowed and tilted toward viewer's RIGHT. Eyelids squeezed closed and long bright cyan tear streams running down both cheeks. Wrinkled forehead, eyebrows pulled up at center, mouth open in an anguished sob. Two tiny clenched fists pressed together under chin. No props. Keep the frayed stitched clothes, hair stick, gray bun on viewer's left, visible wrinkles and white wisp curling to viewer's right.

**soul-granary-sister-asia-scared-v1.webp**

She is terrified facing straight forward, both eyebrows raised, tiny black pupils in huge round white eyes and mouth wide open gasping in alarm. On viewer's RIGHT raise one open five-fingered little hand palm out. On viewer's LEFT her other hand clutches her collar. No props. Keep the frayed stitched clothes, hair stick, gray bun on viewer's left, visible wrinkles and white wisp curling to viewer's right.
</details>
