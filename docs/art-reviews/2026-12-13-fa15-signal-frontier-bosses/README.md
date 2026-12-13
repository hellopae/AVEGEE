# FA15 · บอสชายแดนที่ถูก Signal ควบคุม

[ภาพยืนเทียบ 75 เฟรม](contact-sheet.jpg) · [ทะเบียน 11 แผ่น](records.json)

ภาพยืนต้นฉบับอยู่หัวแถว กรอบทองคือจังหวะกระทบ กรอบม่วงคือท่านอนค้าง เส้นเขียวคือฐาน Y 484 นับเฟรมจาก 0 ตัวเลขในช่อง GIF คือความกว้างเซลล์ หน่วยเป็นพิกเซล

| บอสและต้นแบบ | สูงเดิม → bodyHeight | attack | hurt | group | heavy | ko |
|---|---:|---:|---:|---:|---:|---:|
| [ทัณฑสูร](../../../img/foe-combat-v1/boss-frontier-th-signal-idle/) · [ยืน](../../../img/story-sig/boss-frontier-th-signal-idle.webp) · [ชีตเก่า](../../../art-src/story-sig-sheets/boss-frontier-th-signal-v1.webp) | 478 → 358 | [512](boss-frontier-th-signal-idle-attack.gif) | [512](boss-frontier-th-signal-idle-hurt.gif) | [512](boss-frontier-th-signal-idle-group.gif) | [576](boss-frontier-th-signal-idle-heavy.gif) | [576](boss-frontier-th-signal-idle-ko.gif) |
| [อากุระ](../../../img/foe-combat-v1/boss-frontier-asia-signal-idle/) · [ยืน](../../../img/story-sig/boss-frontier-asia-signal-idle.webp) · [ชีตเก่า](../../../art-src/story-sig-sheets/boss-frontier-asia-signal-v1.webp) | 480 → 336 | [512](boss-frontier-asia-signal-idle-attack.gif) | [512](boss-frontier-asia-signal-idle-hurt.gif) | [640](boss-frontier-asia-signal-idle-group.gif) | [576](boss-frontier-asia-signal-idle-heavy.gif) | [640](boss-frontier-asia-signal-idle-ko.gif) |
| [วาลดริก](../../../img/foe-combat-v1/boss-frontier-west-signal-idle/) · [ยืน](../../../img/story-sig/boss-frontier-west-signal-idle.webp) · [ชีตเก่า](../../../art-src/story-sig-sheets/boss-frontier-west-signal-v1.webp) | 477 → 358 | [512](boss-frontier-west-signal-idle-attack.gif) | [512](boss-frontier-west-signal-idle-hurt.gif) | [512](boss-frontier-west-signal-idle-group.gif) | — | [576](boss-frontier-west-signal-idle-ko.gif) |

## ศึกและสกิล

ตรวจระลอกสุดท้ายของ [SIGNAL_EVENTS](../../../src/signal-arc.js#L65) กับ [BOSS_SKILLS](../../../src/boss-skills-data.js) และ [การเลือกท่า](../../../src/foe-combat.js#L23) ทั้งสามศึกชนะได้ มีรางวัลและเรื่องหลังชนะตาม [เส้นทางจบศึก Signal](../../../src/game.js#L4652) จึงมีท่าหมดแรงหลังพ้นการควบคุมทุกตัว

| ศึก · ชุดสกิล | groupHit → group | สกิลที่สอง |
|---|---|---|
| signalTh · tanthasura | ทัพปีศาจบุกพร้อมกัน `armyCharge` ชูกระบองแล้วชี้สั่งทัพไปซ้าย | ฟาดเกียรติผู้เฝ้าด่าน `gatekeeperBlow` → heavy จับสองมือ ง้างเหนือมงกุฎแล้วทุบต่ำ หัวกระบองลุกเป็นไฟทอง |
| signalAsia · akura | พายุกระบองหนาม `thornStorm` บิดลำตัวเหวี่ยงกระบองกวาดระดับอก | ทุบตรวนแตก `shackleBreaker` → heavy ยกสองมือสุดแขน ทุบลงจนโซ่สะบัด มีประกายที่หัวกระบอง |
| signalWest · valdric | พายุค้างคาวราตรี `batStorm` ชูไม้เท้าแล้วกวาดฝูงค้างคาวลงทางซ้าย | จิบไวน์ราตรี `sipOfNight` เป็น heal ใช้ attack หรือ idle ตามจังหวะเกม |

## ทิศและการจัดแผ่น

ใช้คีย์ `foe:boss-frontier-<th|asia|west>-signal-idle:<mode>` และไฟล์ `img/foe-combat-v1/boss-frontier-<โซน>-signal-idle/<mode>.webp` ทั้งสามภาพยืนหันซ้าย [foeNeedsMirror()](../../../src/battle-facing.js) ให้ false และ foeAtlasFace() ให้ 1 ทุกท่าใหม่หันซ้าย `face: 1` ไม่ต้องเพิ่มกฎพลิกภาพ

วัดกรอบภาพยืนที่ alpha > 40 แล้วย่อคงสัดส่วนที่ 75% สำหรับไทยและปัจฉิม 70% สำหรับบูรพาเพื่อเผื่อกระบองตอนล้ม วัดความสูงอีกครั้งแล้วล็อก bodyHeight ตามตารางทุกโหมด เทียบขนาดหัวกับภาพยืนเมื่อจัดท่าย่อและท่ายกอาวุธ ทุกช่องสูง 512 px ใช้ anchor `[w/2, 484]`

| ไฟล์ | กริด | เฟรมและเวลา |
|---|---|---|
| attack.webp | 4×2 | attack 0–5 กระทบ index 3 ที่ 290 ms และ hurt 6–7 ใช้ 160 + 260 ms |
| group.webp | 4×2 | 0–7 กระทบ index 4 ที่ 470 ms |
| heavy.webp | 3×2 | 0–5 กระทบ index 3 ที่ 390 ms |
| ko.webp | 5×1 | เข่าทรุด คุกเข่า โน้มลงรับน้ำหนัก แล้วฟุบคว่ำซ้ายตาม [ยมทัต FA1](../../../img/boss-combat-v1/th/zone-boss-ko.webp) ไม่มีเลือดหรือบาดแผล เข้าเฟรม 4 ที่ 70 + 70 + 80 + 80 = 300 ms ค้าง 1,000 ms และตั้ง loop เป็น false เฉพาะ GIF วนซ้ำ |

## ที่มารายเฟรม

เลขในตารางคือช่องต้นทางเรียงตามช่องปลายทางของ attack.webp จากซ้ายไปขวา ชีต story-sig เดิม 3×4 ช่องละ 384×512 ใช้ขอบตัวจริงแยกจากตัวข้างเคียงเพื่อเก็บปลายอาวุธและชายเสื้อที่ล้ำเส้นกริด ตัดเลขลอยและเศษแสงออก คงแสงที่ตาจากภาพเดิม ไม่เติมเส้นสแกนลงบนภาพ ระบบ [signal-controlled](../../../src/ui.js#L2972) วาดทับตอนแสดงผล

| ตัว | attack 0 | 1 | 2 | 3 | 4 | 5 | hurt 6 | 7 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| ทัณฑสูร | 0 | 3 | 4 | 5 | 7 | 8 | 9 | 10 |
| อากุระ | วาดใหม่ | 3 | 4 | 5 | 8 | วาดใหม่ | วาดใหม่ | 10 |
| วาลดริก | 0 | 3 | 4 | 5 | 7 | 8 | 9 | 10 |

- เว้นช่อง 6 เดิมของทัณฑสูรและอากุระที่ตัวขาด อากุระช่อง 0 และ 11 เดิมมีเลขทับกระบอง ช่อง 9 ตัดแขนกับผม จึงวาดซ่อมสามท่านี้ตามต้นแบบ
- วาด group 0–7 ทั้งสามตัวและ heavy 0–5 ทั้งสองตัวใหม่ตามท่าสกิลของบอสชายแดนปกติ คงตาเขียวของร่างถูกควบคุมโดยไม่มีเลขลอย ความยาวแสงที่ตาจึงต่างจากเฟรมที่ตัดมาจากชีตเดิม
- วาด ko 0–4 ของอากุระใหม่ให้มีตรวนติดข้อมือ ส่วนทัณฑสูรและวาลดริกใช้เฟรม 0–4 ตามลำดับจาก [ท่าล้มไทย FA6b](../../../img/boss-combat-v1/th/boss-frontier-ko.webp) และ [ท่าล้มปัจฉิม FA11b](../../../img/boss-combat-v1/west/boss-frontier-ko.webp) จัดขนาดและฐานใหม่ ทั้งคู่หลับตาและล้มคว่ำไปทางทีมอยู่แล้ว

## ผลตรวจไฟล์

- ถอดรหัส WebP RGBA ทั้ง 11 แผ่น ตรวจกริดและฐานครบ 75 ช่อง ขอบโปร่งใสวัดจาก alpha > 0 ต่ำสุด 20 px ขอบล่างที่ alpha > 40 อยู่ที่ Y 484 ตรวจภาพบนพื้นชมพูและมืด รวมช่องแขน กระบอง ตรวน ชายเสื้อและไม้เท้า
- รัน `python3 scripts/art/clean-combat-atlas-bleed.py --root .fa15/check` แบบ dry-run ใช้รากชั่วคราวที่อ่าน WebP ชุดนี้และใช้ `sprites` จาก records.json ครบทั้ง 11 แผ่น ผล `DRY-RUN atlases changed 0 frames 0 pieces 0 {}` ชิ้นที่ตั้งใจให้แยกจากตัวคือค้างคาวใน west/group เฟรม 3–5 กระบองใน asia/ko เฟรม 3 และไม้เท้าใน west/ko เฟรม 3–4 ไม่ต้องเพิ่มข้อยกเว้น
- ตรวจขนาด จำนวนเฟรม เวลา และภาพของ GIF ครบ 14 ไฟล์เทียบ WebP รัน `python3 -B scripts/add-foe-combat.py --check` และลองอ่านทะเบียนในหน่วยความจำ ได้ 14 คีย์ FA15 รวม hurt ที่ใช้แผ่น attack ตรวจตัวเลือกท่าใน Node กับสกิลจริงครบทุกตัว และตรวจ ko ที่ 299, 300 และ 1,500 ms
- ยังไม่ได้ลงทะเบียนใน manifest หรือทดสอบภาพในสนามจริง จุดที่ควรดูหลังรวมคือความต่อเนื่องของแสงตาเมื่อเกมซ้อนเอฟเฟกต์ และความชัดของค้างคาวบนฉากมืด

<details>
<summary>ต้นแบบและคำสั่ง ImageGen ในตัว 7 ครั้ง</summary>

ประกอบคำสั่งตามลำดับจากคำเปิด ตัวละคร รูปแบบโหมด ท่าเฉพาะ และคำปิด งานซ่อมใช้ข้อความซ่อมแทนรูปแบบโหมดและท่าเฉพาะ แนบภาพยืน story-sig ของตัวนั้นเป็นภาพแรกทุกครั้ง ภาพที่สองใช้แผ่นท่าเดียวกันจาก `img/boss-combat-v1/<โซน>/boss-frontier-<mode>.webp` ท่าล้มแนบยมทัต FA1 เป็นภาพที่สาม งานซ่อมอากุระใช้ภาพที่สองถึงสี่จากชีตเก่าช่อง 0, 11, 9 ตามลำดับ เลือกใช้ผลช่อง 0, 2, 3

**คำเปิด**

Use case: identity-preserve. AVEGEE 2D fantasy battle game. Make a clean transparent animation sprite sheet of exactly the character in image 1. Image 1 is the master reference for the face, build, clothing, weapon, colors, proportions and detailed shaded hand-painted sprite style, dark fine outlines. Image 2 is a reference for poses in order. Draw the SIGNAL version of the character. Keep eyes luminous mint green only, omit all floating numbers, letters, scan lines, HUD and green haze. Always face screen LEFT.

**ทัณฑสูร**

Tanthasura, squat massive red skinned Thai giant with curled ivory tusks, curved short black horns and ornate gold flame crown with red jewels, black scale cuirass and gold filigree pauldrons, purple trousers with gold trimmed panels and black gold boots. Single black mace with short gold studs.

**อากุระ**

Akura, very muscular bulky vermilion red oni, two curved gold horns, white swept back mane to waist, tusks, bare chest, ripped short open navy vest, tiger stripe fur skirt, rope belt, straw sandals, black metal shackles with short dangling broken chains on BOTH wrists, single heavy black iron round-studded club.

**วาลดริก**

Valdric, pale elderly vampire, long pointed ears, swept-back white hair, two hanging long white moustache tips and small black pointed goatee, crisp black three piece suit with dark red coat lining, black shoes. Slender black walking cane with silver knob.

**group**

Wide landscape 2:1. Exactly EIGHT separate full body sprites FOUR across in each of TWO rows, evenly spaced, chronological left to right.

**heavy**

Landscape 3:2. Exactly SIX separate full body sprites THREE across in each of TWO rows, evenly spaced, chronological left to right.

**ko**

Exactly FIVE full-body poses, three across top row and two wide poses across bottom row. Eyes are now shut from exhaustion, no glow at all. Image 3 for falling direction only.

**ทัณฑสูร group**

Army Charge. Top row: resting club over shoulder, tense clenching free fist, lift club, roar raising club as a rallying signal with gold studs lit amber. Bottom row: lunge and command troops by pointing one index finger emphatically straight to screen LEFT with club held high behind; sweep pointing arm lower left; draw fist back; return to shoulder rest. Only one character per cell.

**ทัณฑสูร heavy**

Gatekeeper's Blow. TWO HANDS close together on club handle. Top row: brace with club low, turn drawing it back across chest charging brilliant molten gold between its studs, raise high over crown with club head behind. Bottom row: massive low two handed smash kneeling into it, club head on ground far LEFT with brilliant gold fire hugging metal, strain to pull it up, return to shoulder. No ground drawn.

**อากุระ group**

Thorn-Club Storm. Wide spinning sweep. Top: club on shoulder; crouch; rotate torso away stretching mace to right, wind up with mace raised behind. Bottom: roar lunging swinging mace horizontally fully extended toward far LEFT with amber glowing studs, follow through low, recoil high, return to shoulder rest.

**อากุระ heavy**

Shackle Breaker, two handed crushing smash. Top row: grip with BOTH hands together on handle, lift angled up, grit teeth and raise overhead with wrist chains taut, white-hot orange studs. Bottom row: drop to a deep kneeling ground SLAM far LEFT with compact orange lightning clinging to club and wrist chains flung up, recover pulling club out of ground, shoulder guard. No ground drawn.

**อากุระ ko**

Freed from control. Top: knees buckle, sinks onto knees, both knees down hunched forward reaching down. Bottom: loose club falls next to him, fall forward to LEFT onto hands, finally completely flat PRONE on stomach asleep with cheek on forearm far LEFT and legs extended RIGHT, mace on ground beside forearm.

**วาลดริก group**

Night Bat Storm. Top: stand with cane, raise cane in both hands, lift diagonally, wave high as small dark purple bats spiral around knob. Bottom: shout and thrust cane towards upper left with a compact flock of BLACK BATS with purple edged wings clustered around cane tip, sweep down with bats, lower cane as bats fade, return to idle. Keep all bats right next to cane.

**อากุระ ซ่อม attack และ hurt**

Square sheet 2x2 grid of FOUR full-body figures. Images 2, 3, 4 are the specific old sprites to restore. Preserve their details, proportions, coloring and rendering extremely closely. No numbers or text anywhere, only eyes glow mint, no green horizontal stripe. Top left: exactly pose in image 2, club resting on shoulder, relaxed. Top right: recovery after swinging club low toward screen left, head leaning forward, club angled down towards left held in front with both hands. Bottom left: stand back up re-shouldering club as in image 3, knees bent. Bottom right: hurt flinching exactly as image 4, leaning back, recoil with mouth open and rear arm lowered with club by leg, restore clipped elbow and hair. All turn to screen LEFT.

**คำปิด**

Exact same head scale throughout. Fixed camera. No cropping. Wide clear gaps around each complete figure including feet and entire weapon. Real transparent alpha including enclosed gaps. No ground or shadows, no backdrop, no text, no borders, no blood, no injury, no large effects, no detached sparks.

</details>
