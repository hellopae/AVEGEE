# AN10 · ท่าร่ายยามาและทีมบูรพา

[ดูภาพยืนเทียบเฟรม 0–5](contact-sheet.jpg) · [ดูพิกัดและจังหวะรายชีต](records.json)

ทำครบ 6 ชีต รวม 36 เฟรม ไม่มีตัวที่ข้าม ตรวจพบทั้งภาพยืนและชีตโจมตีของทุกตัว และยังไม่มีท่า `cast` ในชุดต่อสู้ของทั้งหกตัว

| ตัวละคร | WebP | ดูท่าร่าย | ความสูงอ้างอิง (px) | ฐานเท้า y ที่วัดได้ทุกเฟรม | ขอบต่ำสุด (px) |
|---|---|---|---:|---:|---:|
| ยามา บูรพา | [hero-yama-asia-cast](../../../img/yama-sword-v4/hero-yama-asia-cast.webp) | [ไฟแดงทอง](hero-yama-asia-cast.gif) | 352 | 570 | 69 |
| ยามา ปัจฉิม | [hero-yama-west-cast](../../../img/yama-sword-v4/hero-yama-west-cast.webp) | [ผลึกน้ำแข็ง](hero-yama-west-cast.gif) | 346 | 570 | 69 |
| ยามา ไซเบอร์ | [hero-yama-cyberhell-cast](../../../img/yama-sword-v4/hero-yama-cyberhell-cast.webp) | [พลังไฟฟ้า](hero-yama-cyberhell-cast.gif) | 320 | 570 | 69 |
| โฮมุระ | [plerng-cast](../../../img/crew-combat-v1/asia/plerng-cast.webp) | [ร่ายไฟ](plerng-cast.gif) | 353 | 484 | 17 |
| ซาโตริ | [kan-cast](../../../img/crew-combat-v1/asia/kan-cast.webp) | [เปิดเนตร](kan-cast.gif) | 393 | 484 | 16 |
| เมกุมิ | [boon-cast](../../../img/crew-combat-v1/asia/boon-cast.webp) | [บัวรักษา](boon-cast.gif) | 356 | 483 | 26 |

## การวางเฟรม

- WebP RGBA แบบ lossless ทุกชีตเรียงซ้ายไปขวา 6 × 1 หันขวา (`face = 1`) เริ่มนับจาก 0 ปล่อยพลังที่ `contact = 3` แล้วคืนท่าในเฟรม 4–5
- ยามาใช้ดาบหลักตาม [SWORD_SHEETS](../../../src/yama-sword-v2-assets.js) เซลล์ 640 × 640 จุดยึด (240, 570) ใช้ชื่อท้าย `-cast.webp` ข้างชีตดาบ v4 ของชุดนั้น ภาพยืนถือหนังสือใช้เทียบเครื่องแต่งกาย
- ทีมบูรพาใช้ชื่อจาก [data.js](../../../src/data.js) และขนาดตามโหมด attack ใน [ทะเบียนภาพ](../../../img/combat-animation-v1/manifest.json) เซลล์ 384 × 512 จุดยึด (192, 484) ซาโตริถือม้วนกระดาษตามท่าโจมตี
- ใช้เฟรม 0 จากท่าโจมตีเดิมโดยตรง เลือกเฟรม 1–5 จากภาพที่วาดด้วย ImageGen ในตัว จัดความกว้างตามระยะเท้าและรักษาจังหวะย่อตัวตอนร่าย ทีมบูรพาใช้ภาพรอบแก้ที่ยกเวทขึ้นเหนือมือเพื่อให้พอดีกับช่อง
- รูปแบบและสีเวทของยามาเป็นการเลือกตามชุด เวลาต่อเฟรมใน GIF และ records เป็นค่าที่เสนอสำหรับดูท่า 100, 100, 140, 120, 90, 130 มิลลิวินาที รวม 680 มิลลิวินาที

## ผลตรวจไฟล์และสิ่งที่ยังต้องดูในเกม

ถอดรหัส WebP ทั้งหกไฟล์ เทียบเฟรม 0 กับช่องแรกของชีตโจมตีได้ค่า RGBA ตรงกันทุกพิกเซล ฐานและความสูงต่างจากเฟรมต้นฉบับ 0 px และ 0% วัดฐานจากแถวสุดท้ายที่ alpha > 40 บวกหนึ่ง ขอบวัดจากทุกพิกเซลที่ alpha > 0 เมกุมิมีฐานสูงกว่าจุดยึด 1 px ตามต้นฉบับ

ตรวจขนาด ทิศทาง ท่าปล่อยพลัง และลำดับภาพจากแผ่นเทียบ ตรวจว่าแต่ละชีตมีหกเฟรมต่างกัน และ GIF แต่ละไฟล์มีหกเฟรมเรียงตรงกับ WebP และระยะเวลาตรงกับ records สีใน GIF ถูกลดตามข้อจำกัดของรูปแบบไฟล์

ยังไม่ได้ลงทะเบียนหรือทดสอบในเกม ใบ W ต้องตรวจจังหวะ FX จริงกับเฟรม 3 การสลับจาก idle และการแสดงผลกรณียามาสวมอาวุธอื่น ชุดนี้มีเฉพาะท่าร่ายดาบหลักของสามชุดตามใบงาน

<details>
<summary>พรอมป์ต์ ImageGen และภาพอ้างอิง</summary>

ใช้ภาพเฟรม 0 จาก `attack` แล้วตามด้วย `standing` ใน records ของแต่ละตัว และภาพรวมต้นแบบท่าร่ายทั้งหกจากหัวข้อ 12 ในรายงาน Astra ตามลำดับนี้

- [img/nira-combat/nira-th-sheet-v2.webp](../../../img/nira-combat/nira-th-sheet-v2.webp)
- [img/crew-combat-v1/th/plerng.webp](../../../img/crew-combat-v1/th/plerng.webp)
- [img/crew-combat-v1/th/kan.webp](../../../img/crew-combat-v1/th/kan.webp)
- [img/crew-combat-v1/th/boon.webp](../../../img/crew-combat-v1/th/boon.webp)
- [img/yama-rig-v1/th-combat.webp](../../../img/yama-rig-v1/th-combat.webp)
- [img/boss-combat-v1/cyberhell/zone-boss.webp](../../../img/boss-combat-v1/cyberhell/zone-boss.webp)

**รอบแรก** ใช้แม่แบบเดียวกันทั้งหกภาพ แทนช่อง character ตามรายการด้านล่าง

```text
Draw a transparent landscape 3:2 sprite atlas, EXACTLY SIX full body animation poses of ONE character. Strict grid THREE columns by TWO rows, equal square cells, row major order. Reference 1 is the definitive combat ready model, match that exact character, face, proportions, pixel density, weapon and clothing. Reference 2 is the same character's standing costume, ignore its pose and facing. Reference 3 is a contact board for SD game animation style only, NEVER include other characters. {character} {sword} Frame 0 match ref 1 exactly, 1 prepare, 2 charge, 3 (bottom left) release brightest, 4 recoil fading, 5 almost back to start. Clear distinct silhouettes with strong changes in arm poses and expressive eyes. Feet planted in same wide stance, never walk. ALL look screen RIGHT in same 3/4 view. All characters same body and head size. Fully visible from top to toes including all gear. Leave ample transparent gaps between figures on all sides, separate, no overlaps. Keep FX small, crisp bounded shapes only. High-quality {style} videogame sprites, dark outlines, clean cel shading, no ground, no shadow, no text, no letters, no blood, no lines between cells, transparent alpha background.
```

- `asia` — Red-skinned small demon Yama, red forehead horns, black high court hat and ribbon, gold pin, wide red long kimono sleeves with gold floral pattern and navy lining, white tabi sandals. Vermilion and gold flame magic, tiny floating four-point gold ember.
- `west` — Red-skinned small demon Yama, two red forehead horns, larger curved bronze helmet horns, knotwork bronze viking helmet, fur cape, forest-green tunic and red panels, fur trimmed boots. Ice blue magic, tiny diamond snow crystal.
- `cyberhell` — Red-skinned small demon Yama, red horns, peaked officer cap with cyan crystal and metallic violet rim, black futuristic flared trenchcoat, purple armor with cyan neon piping, cyan boots. Electric cyan magic, tiny cyan angular energy diamond.
- `plerng` — Stocky burly red skinned smiling oni, exactly one orange forehead horn, curly black hair, thick black eyebrows, golden eyes, fangs, single smoke-gray shoulder pauldron, bare belly, tiger stripe orange loincloth, bare feet. Hold short black iron club on back shoulder throughout with screen LEFT fist. Screen RIGHT free hand opens palm upwards to kindle bright orange flame from tiny spark, draws fireball close to chest while crouching, then thrusts flaming open palm to RIGHT, releasing short bright golden fire tongue, flame fades to embers as fist curls back down. Keep grin.
- `kan` — Human young male scholar, light tan skin, black hair in tall looped topknot with long trailing black ribbons and orange edge, dark indigo long flowing robe, black flat shoes. Hold open tan blank parchment scroll at chest in screen LEFT hand throughout. Screen RIGHT hand leaves guard, raises two fingers beside brow, concentrates with eyes shut, then snaps arm out toward RIGHT with palm facing outward, small brilliant violet eye-shaped magic with golden iris appears just ahead of palm on release, fades as he withdraws to guard.
- `boon` — Stocky gentle light powder blue oni, bald, two tiny blue horns, pointed ears, soft smile, thick arms, taupe monk sash over one shoulder, dark cropped trousers, bare blue feet. Holds one slender smoking incense stick with wisp of lavender smoke and one pink lotus. Lifts lotus with both hands in prayer, eyes close, draws the blossom up to his chin, then offers glowing open pink lotus to RIGHT on outstretched palm with tiny mint and gold healing sparkles. Other hand keeps incense at chest. Withdraw lotus to chest.

ยามาใช้ style `finely shaded SD fantasy RPG` และ sword ดังนี้

```text
Keep ONE straight silver sword in BOTH hands, from ref 1, no book. Cast through sword, no physical slash. Begin raised diagonal to upper right, lift blade to near vertical with hands drawing in and eyes closed in concentration, bend knees to charge colored magic at tip, lean forward and extend hilt to right pointing blade diagonally up right to send off spell at tip, recoil with blade lowering to right, return to diagonal ready.
```

ทีมบูรพาใช้ style `retro chunky pixel art SD` และเว้น sword ว่าง

**รอบแก้ทีมบูรพา** แนบภาพรอบแรกของตัวนั้นเป็นภาพที่สี่

```text
Create an improved compact version of the sprite animation in reference 4. Same one character, same SD retro game pixel art, match reference 1 (definitive combat model, facing RIGHT) for face, outfit and stance, reference 2 standing costume only, reference 3 art style samples only. Make SIX separate sprites, equal size in 3 columns and 2 rows on a landscape 3:2 truly transparent canvas. Full body head to toes, plenty of transparent padding around each sprite. IMPORTANT CHANGE from reference 4: at all times all effects and the casting hand must stay above the feet within the width of the stance, to fit a narrow portrait game cell. No wide poses. {action} Reading order top row: ready, windup, concentrate. Bottom row: magic release, fading, back to guard. Expressive 3/4 facing viewer's RIGHT in every frame. Black outlines, clean pixels. No text, no symbols on clothes, no grid, no borders, no scenery, no shadow, no ground, no labels, no shared effects.
```

- `plerng` — Red oni. Leave club and its bent arm in same position behind shoulder. Keep compact silhouette. The other arm on screen right moves from low fist to bent palm up near chest with tiny ember. Crouch as fire grows. Release by jerking bent forearm VERTICALLY UP next to cheek, orange flame shoots straight UP from his upturned palm just to right of hair. Recoil, fingers curling and embers dying. Elbow always bent and tucked at his side. Do not extend arm horizontally. Keep toes fully visible and evenly planted at all times.
- `kan` — Scholar. Keep scroll with left of screen hand through every pose. Move right of screen hand from palm forward to two fingers against temple, close eyes as he bows his head and tiny purple sparks form. Release by snapping eyes open, presenting right palm outward just next to his face, small bright violet magical EYE with golden iris floats OVER his hand to right of his head. Fade as he withdraws. Keep hand close to face. Eye directly ABOVE hand, not to right of hand.
- `boon` — Blue oni monk, keep thin smoking stick with wisp in hand on screen left. Pink lotus in other hand. Lift lotus to heart in prayer, bow head and close eyes. Release by lifting lotus straight UP to eye level just beside face, elbows bent, palm up, golden sparkles and small mint green stars ascending above lotus. Eyes open and smile. Lower lotus to chest. No horizontal reaching. Keep lotus fully within width of feet.

</details>
