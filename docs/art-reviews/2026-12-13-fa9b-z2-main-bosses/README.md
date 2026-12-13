# FA9b · บอสหลักบูรพา 5 ตัว · 13 ธ.ค. 2569

[ภาพรวม 78 เฟรม](contact-sheet.jpg) มี idle ช่อง 0 จากแผ่นเดิมที่หัวแถว เส้นเขียวคือฐาน กรอบทองคือเฟรมกระทบ กรอบม่วงคือท่าสุดท้ายที่ค้างไว้ เปิด GIF จากตารางเพื่อดูจังหวะตาม [records.json](records.json)

## บอส สกิล และแผ่นที่วาด

ชื่อไฟล์เกม `img/boss-combat-v1/asia/<id>-<mode>.webp` ใช้คีย์ `boss:asia:<id>:<mode>` ตัวเลขในลิงก์ GIF คือความกว้างช่องเป็น px ทุกช่องสูง 512 px

| บอสและ id | สกิลในศึก → mode | GIF และความกว้าง | bodyHeight (px) | ทิศภาพยืนดิบ → แผ่นใหม่ |
|---|---|---|---:|---|
| เหลียนกัง · `zone-boss` | `lianGang` · ตุ้มตรวนผนึก `sealedWeight` → group · ห่วงตรวนสุดท้าย `lastLink` → heavy | [group 640](zone-boss-group.gif) · [heavy 512](zone-boss-heavy.gif) · [ko 576](zone-boss-ko.gif) | 335 | ซ้าย → ซ้าย |
| อากุระ · `boss-frontier` | `akura` · พายุกระบองหนาม `thornStorm` → group · ทุบตรวนแตก `shackleBreaker` → heavy | [group 640](boss-frontier-group.gif) · [heavy 512](boss-frontier-heavy.gif) · [ko 576](boss-frontier-ko.gif) | 330 | ซ้าย → ซ้าย |
| คุโรฮะ · `boss-tester` | `kuroha` · พายุขนนกวายุ `featherGale` → group | [group 640](boss-tester-group.gif) · [ko 640](boss-tester-ko.gif) | 337 | ขวา → ซ้าย |
| จ้าวเหวินในบทลงโทษ · `hero-boss` | `dad` · คำพิพากษาของหัวหน้าสาขา `B.ultimate` → group | [group 512](hero-boss-group.gif) | 333 | ซ้าย → ซ้าย |
| จ้าวเหวินถูกสิง · `leader-possessed` | `zhaoWenPossessed` · ตราประทับกดทั่วลาน `sealPress` → group · คำตัดสินที่มาถึงช้า `lateVerdict` → heavy | [group 512](leader-possessed-group.gif) · [heavy 512](leader-possessed-heavy.gif) · [ko 576](leader-possessed-ko.gif) | 324 | ซ้าย → ซ้าย |

ตรวจ [สกิลโซน 2](../../../src/boss-skills-data.js#L107) และ [จังหวะใช้จริง](../../../src/game.js#L4953) แล้ว โค้ดศึกชุดนี้อ่าน `BOSS_SKILLS` โดยตรงผ่าน [ตารางบอสโซน](../../../src/game.js#L105) และ [startZoneBoss](../../../src/game.js#L3324) ส่วน [คุโรฮะ](../../../src/data.js#L2027) [อากุระ](../../../src/data.js#L2041) และ [จ้าวเหวินถูกสิง](../../../src/data.js#L2125) ผูกสกิลในข้อมูลศึก [ฉากลงโทษ](../../../src/game.js#L4221) จบด้วยผู้เล่นแพ้ตามบท มีไม้ตายเฉพาะ `dad` จึงไม่มี KO ของ `hero-boss` ใช้ idle, attack และ hurt เดิมครบทั้งห้าตัว

## ท่าและจังหวะ

- **group** 4×2 กระทบที่ index 4 เมื่อครบ 470 ms เหลียนกังหมุนตุ้มเหนือศีรษะแล้วเหวี่ยงออกซ้าย อากุระบิดตัวหมุนกระบองกวาดรอบ คุโรฮะกางปีกพร้อมสะบัดพัดขนนก จ้าวเหวินชูป้ายทองเปล่งแสงขณะประกาศคำตัดสิน ส่วนร่างถูกสิงยกตราทองแล้วกดลงทางซ้าย
- **heavy** 3×2 กระทบที่ index 3 เมื่อครบ 390 ms เหลียนกังรวบข้อโซ่สองมือแล้วทุบตุ้มลงต่ำ อากุระง้างกระบองสุดแขนทุบพื้น จ้าวเหวินถูกสิงหลับตาฟังแล้วตวัดป้ายตัดสินเรืองม่วงลงซ้าย
- **ko** 5×1 ทั้งสี่ตัวทรุดเข่าแล้วล้มคว่ำไปทางทีมซ้าย หลับตาสลบ จ้าวเหวินหมดแรงและโซ่ม่วงหายเมื่อทรุดเข่า ใช้ 70 + 70 + 80 + 80 ms ถึง index 4 ที่ 300 ms ค้าง 1,000 ms และกำหนด `loop: false` ในทะเบียน GIF วนให้ดูซ้ำ

## ทิศและการตรวจไฟล์

ใช้ [manifest เดิม](../../../img/combat-animation-v1/manifest.json#L1255) ล็อก `bodyHeight` รายตัวทุกท่า จุดยึด `[ความกว้าง/2, 484]` คงสัดส่วนเมื่อย่อตัวและนอน ตรวจ [battle-facing.js](../../../src/battle-facing.js) แล้ว `foeNeedsMirror()` เป็นจริงเฉพาะภาพยืนคุโรฮะ จึงกลับภาพยืนก่อนแนบต้นแบบ แผ่นเดิมที่ใช้จริงคือ `boss-tester-v2.webp` ส่วนอีกสี่ตัวใช้ `<id>.webp` ทุกตัวมี `foeAtlasFace(key, 'attack') === 1` แผ่นใหม่หันซ้ายและระบุ `face: 1` ทั้ง 12 รายการ

เปิด WebP RGBA ตรวจทุกช่องทั้ง 78 เฟรม ขอบใสที่ alpha = 0 กว้างอย่างน้อย 21 px ขอบล่างของภาพที่ alpha > 40 อยู่ที่ Y 484–490 รวมปลายอาวุธในท่าฟาด ตรวจจำนวนเฟรม ขนาด และเวลา GIF ทั้ง 12 ไฟล์เทียบกับทะเบียนแล้ว `python3 scripts/add-foe-combat.py --check` อ่านรายการใหม่ครบ 12 รายการ ยังไม่ได้ลงทะเบียนหรือดูจังหวะกล้องและการ์ดในสนาม

<details>
<summary>ต้นแบบและชุดคำสั่งวาดที่ใช้กับ ImageGen ในตัว</summary>

ทุกครั้งแนบภาพยืนจาก `img/Asia/<id>-asia.webp` หรือ `img/leader-asia-possessed.webp` วางคู่กับ idle และ attack ของตัวเดียวกัน ทุกแผ่น KO แนบภาพล้มของยมทัตจาก `img/boss-combat-v1/th/zone-boss-ko.webp` เพิ่มเป็นต้นแบบทิศและจังหวะ

ใช้ข้อความเปิด ตามด้วยคำสั่งประจำท่า คำสั่งรายแผ่น และข้อความปิด

Use case: identity-preserve. Make a polished AVEGEE RPG animation sprite sheet with transparent background. The first attached image is a character model sheet (standing reference left, in-game idle and normal attack right). Draw ONLY that character in the NEW animation described below. Copy the actual small battle sprites' proportions, size of head, face, palette, weapons, costume details, crisp dark contours and meticulously shaded pixel art. Three-quarter battle view facing to SCREEN LEFT throughout.

- **group** — EIGHT distinct poses arranged in exactly FOUR columns TWO rows, wide landscape.
- **heavy** — SIX distinct poses in exactly THREE columns TWO rows, landscape.
- **ko** — FIVE distinct poses arranged THREE across top row and TWO wide across bottom row. Second image ONLY references sequence and direction of faint. Top row: 1 knees buckle and eyes close, 2 sink to both knees, 3 bow on knees catching ground with one hand. Bottom row: 4 fall FORWARD to LEFT with elbow buckling and chest halfway down, 5 lying flat prone on belly unconscious eyes shut, cheek resting on arm on ground, head far LEFT and feet stretched out to RIGHT. Peaceful faint.

- **zone-boss / group** — Sealed Chain-Weight! Stern young Chinese guard with tall dark cap and dark teal lamellar armor with red edging. One square grey iron cube dangling on a short linked chain in leading fist, second small bronze token and ball at opposite hip. Upper row: ready, dip and swing cube low, raise elbow and whirl cube over his head, cube whirling back overhead to RIGHT on taut chain with orange glint. Lower row: shout, step wide LEFT whipping taut chain horizontally to LEFT at shoulder height with cube shining amber at far LEFT, follow through swinging down left, retract slack chain, return to guard. Keep cube and chain visible.
- **zone-boss / heavy** — The Last Link. Stern young Chinese guard with tall dark cap and dark teal lamellar armor with red edging, bronze token and small ball at hip. SINGLE grey engraved iron CUBE weight on chain. Top row: brace, gather chain in both hands close to chest, both hands raise single last chain ring overhead with trailing cube on right. Bottom row: massive TWO HANDED downward strike into deep crouch, slam cube on ground at LEFT with taut diagonal chain between both fists and cube, lift heavy cube as chain goes slack, recover guard. Only a tiny hot red glint along cube edges on contact.
- **zone-boss / ko** — Young guard's tall dark cap stays on, dark teal armor red trim, grey square chain weight falls to ground and lies beside his arm with slack links.
- **boss-frontier / group** — Thorn Club Storm. Huge muscular red oni with ivory horns, wild white hair, navy vest, tiger pelt and rope sandals. ONE giant black iron studded club. Spins in a wide circle sweeping the whole line. Top row: club on shoulder, bend low, twist shoulders so we see his back with club extended to right, whirl around head turning left with club overhead. Bottom row: dramatic open roaring mouth with wide stance whipping club horizontally far LEFT at chest height one-handed, free arm out behind, continue rotating club down-left then sweep back up over shoulder and recover. Small orange highlights on hot iron studs during spin.
- **boss-frontier / heavy** — Shackle Breaker. Huge muscular red oni ivory horns white mane navy vest tiger pelt rope sandals. ONE massive black studded iron club. Upper row: grip handle with both hands, snarl raising arms, both arms high over head with club cocked back. Lower row: both hands swing diagonally down in a deep crouch, smash club head into the ground at far LEFT, teeth gritted, tiny hot gold glint on studs, lift club from ground, return to shoulder guard. No flying debris.
- **boss-frontier / ko** — Huge muscular red oni ivory horns wild white hair navy vest tiger pelt and rope sandals. His black studded club slips off shoulder as he falls and lies horizontally on ground beside his forearm.
- **boss-tester / group** — Feather Gale! Exact black crow tengu head with sharp beak and white eyebrows, two large dark indigo raven wings, blue kimono, white hakama, wooden geta and sheathed sword. ONE black feather fan. Top row: poised holding fan, fold wings and dip, raise closed fan, open fan above beak as both wings lift. Bottom row: huge powerful wingbeat with wings fully spread and lean LEFT presenting open fan at full extension to LEFT with small cyan rim light on feather edges, sweep fan down as wings push forward, draw fan back, poised. Keep wings in frame.
- **boss-tester / ko** — Crow-headed tengu, black beak and white brow, indigo kimono, white hakama, geta, sheathed sword and black feather fan. His large pair of midnight BLUE feather wings fold and drape over his back to right as he collapses. Fan drops and rests by beak.
- **hero-boss / group** — Branch Chief's Judgment. Standing barefoot red skinned black bearded judge in crimson robes and black cloud hat as in combat sprites. No throne. Golden double-face staff planted upright on screen LEFT in same hand throughout. Other hand holds plain rectangular golden decree tablet. Top row: poised, draw tablet to chest, lift tablet beside face in oath, raise glowing tablet high. Bottom row: shout, step LEFT and extend brilliant gold tablet towards viewer and LEFT in judgment, leaning into it with staff firmly planted, hold, retract dimming tablet, poised. No purple, no chains.
- **leader-possessed / group** — The Seal Descends. Barefoot crimson skinned black bearded judge, black flat hat, red robes, white violet eyes, glowing purple wrist chains. Holds gold double-face scepter upright. Free hand commands a floating chunky golden square stamp with a small knob handle, blank glowing violet underside. Top row: poised, summon seal over palm, lift it to eye level, levitate above left shoulder. Bottom row: lower open palm forcefully, seal drops flat near ground on LEFT with violet-lit base, maintain pressure bent low, seal vanishes, recover. No furniture.
- **leader-possessed / heavy** — Late Verdict. Barefoot red skinned black bearded judge, black flat hat, red robes white-violet eyes purple wrist chains. Gold double-face scepter planted upright on screen LEFT throughout. Holds a single plain rectangular decree tablet in other hand. Upper row: stand silently eyes shut, bow with tablet at chest, raise tablet high with purple energized edges, eyes blazing. Lower row: sudden low forward lunge LEFT shout and chop DOWN with glowing purple-edged tablet held like a baton diagonally towards LEFT, press further down, return to standing. No staff swing. Real fully transparent negative space around each pose. Output PNG with alpha channel zero in all empty space. No gray or white background. Keep the wooden tablet short and broad, strongly outlined.
- **leader-possessed / ko** — Exhausted release from mind control. Red skinned black bearded judge, black flat hat, red robes, barefoot. Faint purple wrist chains in first pose ONLY, then vanish as he falls to knees. Eyes shut, no glow. Golden double-face scepter and small plain gold tablet fall and rest on ground beside arms.

Fixed camera, constant head size and scale, feet aligned each row. Generous empty gutters. Draw complete isolated silhouettes, with every part including weapon, tips and feet fully visible and NO overlap or touching. Clean transparent alpha. No text, labels, borders, panels, letters, numbers, floor, ground shadow, scenery, trails, large FX, wounds or blood.

</details>
