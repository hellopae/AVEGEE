# AN11 · ท่าร่ายทีมปัจฉิมและไซเบอร์

[ภาพยืนเทียบเฟรม 0–5](contact-sheet.jpg) · [ข้อมูลชีตสำหรับงานเชื่อมระบบ](records.json)

วาดครบ 6 ตัว รวม 36 เฟรม ไม่มีตัวที่ข้าม ตรวจชื่อจาก `src/data.js` และตรวจทะเบียนกับโฟลเดอร์ของทั้งสองทีมแล้วไม่พบชีต cast เดิม

| ตัวละคร | WebP ตามโซนและ stem | ต้นแบบ | ดูท่า | จังหวะร่าย |
|---|---|---|---|---|
| อ็อกเนียน | [west/plerng](../../../img/crew-combat-v1/west/plerng-cast.webp) | [ภาพยืน](../../../img/West/crew-plerng-west.webp) | [GIF](west-plerng-cast.gif) | รวมไฟที่ปลายส้อมแล้วชูขึ้นปล่อยเปลวไฟ |
| ซิบิล | [west/kan](../../../img/crew-combat-v1/west/kan-cast.webp) | [ภาพยืน](../../../img/West/crew-kan-west.webp) | [GIF](west-kan-cast.gif) | แตะขมับแล้วส่งวงสะกดจากฝ่ามือ |
| เกรซ | [west/boon](../../../img/crew-combat-v1/west/boon-cast.webp) | [ภาพยืน](../../../img/West/crew-boon-west-f.webp) | [GIF](west-boon-cast.gif) | ยกโคมแล้วส่งจดหมายรักษา |
| เทอร์โบ | [cyberhell/plerng](../../../img/crew-combat-v1/cyberhell/plerng-cast.webp) | [ภาพยืน](../../../img/CyberHell/crew-plerng-cyberhell.webp) | [GIF](cyberhell-plerng-cast.gif) | รวบไฟระหว่างมือแล้วผลักลูกไฟ |
| ไซเฟอร์ | [cyberhell/kan](../../../img/crew-combat-v1/cyberhell/kan-cast.webp) | [ภาพยืน](../../../img/CyberHell/crew-kan-cyberhell.webp) | [GIF](cyberhell-kan-cast.gif) | แตะเครื่องกับแว่นแล้วส่งเกลียวสะกด |
| บัฟเฟอร์ | [cyberhell/boon](../../../img/crew-combat-v1/cyberhell/boon-cast.webp) | [ภาพยืน](../../../img/CyberHell/crew-boon-cyberhell.webp) | [GIF](cyberhell-boon-cast.gif) | ประคองบัวแล้วปล่อยแสงรักษา |

## รูปแบบและจังหวะ

- เก็บที่ `img/crew-combat-v1/<zone>/<stem>-cast.webp` เป็น WebP RGBA แบบไม่สูญเสียข้อมูล ขนาด 1152×1024 px เรียง 3 คอลัมน์ 2 แถว อ่านซ้ายไปขวาจากแถวบน แต่ละช่อง 384×512 px ตามชีตโจมตี
- ใช้ anchor [192, 484] และค่า `bodyHeight` เดิมของแต่ละตัว ตัวเลข px ใต้ชื่อในภาพรวมคือค่าในทะเบียน
- ทุกชีตหันขวาตาม attack ฝั่งทีม (`face = 1`) คอลัมน์ภาพยืนใช้ทิศของไฟล์ต้นฉบับ จึงเห็นทีมไซเบอร์หันอีกด้าน
- เฟรม 0 ตั้งท่า · 1–2 รวมพลัง · **3 ปล่อยพลัง** (`contact = 3` นับจาก 0) · 4–5 คืนท่า ใช้เวลาแสดงตัวอย่างตาม attack เดิม 100, 90, 100, 120, 100, 140 มิลลิวินาทีตามลำดับ

## ผลตรวจไฟล์

วัดกรอบจากพิกเซลที่ alpha ≥ 128 ในเฟรม 0 ของ attack และ cast โดยใช้ขอบล่างแบบไม่นับพิกเซลปลายทาง ความสูงและฐานแนวตั้งของทั้งสองท่าตรงกันทุกตัว วัดระยะขอบโปร่งใสจากพิกเซลที่ alpha > 0 ทุกเฟรม

| ตัวละคร | สูงทั้งสองท่า (px) | ฐาน Y ทั้งสองท่า (px) | ขอบน้อยสุดจาก 6 เฟรม (px) |
|---|---:|---:|---:|
| อ็อกเนียน | 381 | 483 | 26 |
| ซิบิล | 418 | 484 | 17 |
| เกรซ | 411 | 484 | 16 |
| เทอร์โบ | 419 | 483 | 17 |
| ไซเฟอร์ | 382 | 484 | 26 |
| บัฟเฟอร์ | 388 | 483 | 25 |

- เมื่อนับขอบจางทั้งหมดด้วย (alpha > 0) ฐานแนวตั้งเฟรม 0 ต่างจาก attack มากสุด 2 px และความสูงต่างมากสุด 1.29% จุดกึ่งกลางแนวนอนของเท้าในช่วง y ≥ 459 ที่ alpha ≥ 128 ต่างมากสุด 5.5 px ที่เกรซ
- ถอดรหัส WebP ใหม่ ตรวจขนาด ช่องสี ขอบ และความแตกต่างของทั้งหกเฟรมต่อชีต ตรวจลำดับ GIF โดยเทียบแต่ละเฟรมกับภาพจาก WebP บนพื้นเดียวกัน และตรวจเวลาทั้ง 6 เฟรมกับ `records.json`

## จุดที่ต้องดูเมื่อเชื่อมระบบ

- เกรซใช้ผมขาว เขา และชุดตาม `crew-boon-west-f.webp` ที่ `src/art.js` เลือกใช้ ส่วน `west/boon.webp` เดิมเป็นรุ่นไม่มีผม จึงอาจเห็นหน้าตาเปลี่ยนเมื่อสลับท่า ใช้ชีตโจมตีเดิมเป็นเกณฑ์ตำแหน่งและความสูง
- ยังไม่ได้ลงทะเบียนหรือทดสอบในเกม ควรดูรอยต่อ idle → cast → idle และจังหวะเฟรม 3 เทียบกับเอฟเฟกต์และคัตซีนจริง โดยเฉพาะสกิลจดหมายของเกรซ

## ภาพอ้างอิงและวิธีสร้าง

ใช้ ImageGen ในตัวครั้งละหนึ่งตัว แนบภาพยืนของตัวนั้น เฟรม 0 ของชีตโจมตี และภาพรวมต้นแบบท่าร่ายทั้งหกไฟล์จากรายงาน Astra หัวข้อ 12 ทุกครั้ง จัดช่องภาพตามฐานเท้าและส่งออก WebP ก่อนทำภาพเทียบและ GIF

<details>
<summary>ต้นแบบและคำสั่ง ImageGen ทั้งหกชุด</summary>

- [img/nira-combat/nira-th-sheet-v2.webp](../../../img/nira-combat/nira-th-sheet-v2.webp)
- [img/crew-combat-v1/th/plerng.webp](../../../img/crew-combat-v1/th/plerng.webp)
- [img/crew-combat-v1/th/kan.webp](../../../img/crew-combat-v1/th/kan.webp)
- [img/crew-combat-v1/th/boon.webp](../../../img/crew-combat-v1/th/boon.webp)
- [img/yama-rig-v1/th-combat.webp](../../../img/yama-rig-v1/th-combat.webp)
- [img/boss-combat-v1/cyberhell/zone-boss.webp](../../../img/boss-combat-v1/cyberhell/zone-boss.webp)

ใช้คำสั่งร่วมด้านล่าง แทนที่ [Character] ด้วยข้อความของแต่ละตัว และต่อท้ายด้วย Extra เฉพาะตัวที่ระบุ

Use case: identity-preserve. Create a high quality 2D RPG spellcast animation sprite atlas, SIX full-body sprites arranged exactly 3 columns x 2 rows, reading left to right then next row. Image 1 is the standing character to reproduce. Image 2 is their combat stance, match its exact RIGHT-facing orientation, proportions, foot spacing, colors and clean detailed pixel shaded outlines. Image 3 is the six style references for SD spell animation only, do not depict those other people. [Character] All six are the SAME character facing screen RIGHT in 3/4 view with identical costume, head size and proportions in every cell. Distinct animated arm gestures, torso movement, feet firmly planted same stance in all six, consistent level baseline. Match existing game sprite art with crisp dark outlines and rich clusters of stepped pixel shading. Transparent background. Square overall canvas with six equally spaced isolated sprites, centered in their own cells with wide transparent gutters, no touching each other, no clipping. Keep effects tight, within silhouette width plus one hand. No backdrop, floor, cast shadows, captions, text, numbers, borders, UI, blood or wounds.

**อ็อกเนียน**

Red-skinned stern fire smith, charcoal cheek mark, short swept up copper hair, pointed ears, burgundy leather coat, gloves, utility belt, boots. Keep his single slender dark iron two-prong fork tool in both hands, horizontal, tips to screen right. 1 neutral low fork, 2 bends knees and draws fork in, 3 lifts fork tips upward gathering a small orange ember between prongs, 4 leans and directs tips up-right releasing a compact bright curling orange flame from prongs, 5 relaxes with tiny dying spark low, 6 returns low fork.

**ซิบิล**

Indigo skinned male warlock, bald with two curved ram horns, one round gold monocle, icy blue other eye, dark brown buckled long coat, boots. Hold tan and brown leather book with round gold seal close to chest with near arm throughout. 1 neutral, 2 bows head toward blue glowing book and draws free hand in, 3 raises free hand to temple concentrating, 4 projects open palm to right casting a SMALL bright cyan concentric hypnotic ring sigil at palm, 5 lowers arm, fading spark, 6 returns to ready.

**เกรซ**

Grace is the WOMAN in image 1. Pale blue skin, two curved pale blue horns, WHITE upswept hair in bun with white curled locks framing pretty smiling feminine face and pointed ears, red bow at neck, burgundy rolled sleeves, olive apron with pocket and brown tool belt, trousers and boots. Keep golden lantern hanging by handle in her near hand on screen left and burgundy shawl draped over other forearm as in standing image. Ignore bald male face and hair of image 2, only use its stance. 1 ready, 2 bows eyes closed bringing lantern up and inward, 3 lifts lantern to heart with small warm glow, 4 raises open palm toward right releasing a small luminous cream envelope with gold heart seal and tiny golden healing sparkles, lantern bright, 5 lowers palm with tiny spark, 6 settles to ready.

*Extra* — The white-haired woman of image 1 is essential for ALL frames. Compact casting motion. Leave clear gaps between all six sprites.

**เทอร์โบ**

Fiery orange red skinned imp with big mischievous grin, pointed ears, tall flame hair edged cyan, dark studded chest armor with pauldrons, purple trousers, bare feet, glowing cyan and violet circuit lines on muscular arms. 1 fighter ready, 2 crouch and draw hands in near waist, 3 cup hands around a small concentrated ball of fire, 4 lean forward with both open palms close together projecting one compact blazing orange fireball edged cyan toward right, 5 hands recoil with tiny sparks, 6 settle into guard. No punch.

*Extra* — Keep the fireball right between his cupped hands, close to chest, do not reach too far. Leave clear gaps between all six silhouettes.

**ไซเฟอร์**

Indigo-skinned young male elf technomancer, long dark navy ponytail and topknot, pointed ears, two oversized round neon cyan glowing glasses showing eyes behind, full dark blue plate armor with boots. Keep the small grey handheld console with blue screen in near hand throughout. 1 ready holding device with both hands, 2 tips head down and taps screen, 3 raising two fingers to glasses charging up, 4 thrusts free hand in projecting gesture toward right releasing a small luminous concentric cyan holographic hypnotic spiral with pixel sparks, 5 arm drops, glimmer fades, 6 both hands on device.

*Extra* — Keep casting arm bent to keep the spiral close by the body and maintain a very compact silhouette, clear gaps between all six sprites.

**บัฟเฟอร์**

Sweet smiling mint-green bald cyborg monk with metal scalp details, round ear implants, sleepy eyes, blush, bright cyan flowing robe, robotic hands and feet. Keep salmon pink lotus blossom. 1 ready, 2 bow head eyes closed cupping lotus low in both hands, 3 lift lotus to chest in prayer, 4 extend both palms upward toward right radiating a small brilliant mint and golden healing sparkle burst around hovering pink lotus, 5 catches lotus with a couple tiny fading specks, 6 settles to ready.

*Extra* — Make sure all six have the same wide stance and robe, graceful hand gestures. Keep lotus close to face at peak, clear gaps between all sprites.

</details>
