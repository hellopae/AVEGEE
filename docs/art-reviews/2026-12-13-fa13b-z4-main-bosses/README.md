# FA13b · บอสหลักนรกเครือข่าย โซน 4 · 13 ธ.ค. 2569

[ภาพรวม 72 เฟรม](contact-sheet.jpg) · [ทะเบียน 11 แผ่น](records.json) · [ไฟล์ WebP](../../../img/boss-combat-v1/cyberhell/)

หัวแถวเป็น idle เฟรม 0 จาก atlas เดิมตามทิศที่แสดงในศึก เส้นเขียวคือฐาน Y 484 กรอบทองคือเฟรมกระทบ กรอบม่วงคือท่าล้มที่ค้างไว้ นับเฟรมจาก 0 เลขข้างลิงก์ GIF คือความกว้างเซลล์เป็นพิกเซล

## บอส สกิล และโหมดที่วาด

| บอสและ id | สกิลที่ใช้ในศึก → โหมด | GIF | bodyHeight (px) | ทิศ |
|---|---|---|---:|---|
| อาร์คอน-ศูนย์ `zone-boss` | `archonZero` สายฟ้าม่วงถอนสิทธิ์ `revokeBolt` → group ส่วน `restoreBackup` ฟื้นพลัง | [group 512](zone-boss-group.gif) · [ko 640](zone-boss-ko.gif) | 336 | ซ้าย |
| โทรจัน-9 `boss-frontier` | `trojan9` พุ่งชนประตูหลัง `gateRush` → group ส่วน `bellyHatch` เรียกลูกสมุน ศึกประลองชายแดนใช้ไม้ตายเก่า พลังฝ่าชายแดน → group | [group 512](boss-frontier-group.gif) · [ko 640](boss-frontier-ko.gif) | 333 | ซ้าย |
| ลูเมน `boss-tester` | `lumen01` ลำแสงตรวจสิทธิ์ `scanBeam` → group และ `lumen02` ล็อกเป้าประตู `lockOn` → heavy ใช้ภาพชุดเดียวกัน | [group 512](boss-tester-group.gif) · [heavy 512](boss-tester-heavy.gif) · [ko 576](boss-tester-ko.gif) | 339 | ซ้าย |
| เน็กซารฉากลงโทษ `hero-boss` | `dad` คำพิพากษาของหัวหน้าสาขา `B.ultimate` → group ผู้เล่นแพ้ตามบท จึงไม่มี ko | [group 512](hero-boss-group.gif) | 339 | ซ้าย |
| เน็กซารถูกสิง `leader-possessed` | `nexarPossessed` ไล่ตรวจบันทึกทั้งแถว `logSweep` → group และคำตัดสินจากบันทึก `systemRuling` → heavy | [group 512](leader-possessed-group.gif) · [heavy 512](leader-possessed-heavy.gif) · [ko 576](leader-possessed-ko.gif) | 340 | ซ้าย |

ตรวจ [BOSS_SKILLS และ bossSkillsFor](../../../src/boss-skills-data.js#L225) กับ [รายชื่อศัตรูใน cyberRescue, cyberBreach และ cyberFinal](../../../src/data.js#L2100) เกมคัดลอก `skillsEach[i]` ให้ลูเมนแต่ละตัวและใช้ `skills` กับบอสอื่นใน [การสร้างศัตรู](../../../src/game.js#L3522) ส่วน [ระลอก 10 ของศึกประลอง](../../../src/data.js#L1877) ใช้ภาพบอสชายแดนโดยไม่มีรายการสกิล จึงเข้าเงื่อนไข [ไม้ตายเก่า](../../../src/game.js#L4923) ของศึกประเภท [zoneEvent](../../../src/game.js#L3632) ฉากลงโทษใช้ [กติกา dad](../../../src/game.js#L4222) แยกต่างหาก

## จังหวะและทิศ

- **group** 8 เฟรม 4×2 ช่อง `contact` = 4 ที่ 470 ms อาร์คอน-ศูนย์ชูมือรวมสายฟ้าก่อนฟาดลง โทรจัน-9 ยกล้อหน้าแล้วกดคอพุ่งชน ลูเมนกวาดแสงจากดวงตาลงพื้น เน็กซารชูแท็บเล็ตประกาศคำพิพากษา ส่วนร่างถูกสิงกวาดแถบบันทึกสีฟ้าด้วยมือที่ติดโซ่
- **heavy** 6 เฟรม 3×2 ช่อง `contact` = 3 ที่ 390 ms ลูเมนย่อตัวพุ่งพร้อมวงล็อกเป้ารอบหมัด เน็กซารถูกสิงยกนิ้วแล้วชี้เป้าเดียว มีกรอบสี่เหลี่ยมข้าวหลามตัดที่ปลายนิ้ว
- **ko** 5 เฟรม 5×1 ล้มคว่ำไปทางซ้ายเข้าหาทีม โทรจัน-9 ดับไฟตา พับขาหน้าและฟุบลง เน็กซารหลุดจากโซ่ม่วง ทรุดเข่าแล้วฟุบสลบ ใช้เวลา 70 + 70 + 80 + 80 ms ถึงเฟรม 4 เมื่อครบ 300 ms ค้าง 1,000 ms และตั้ง `loop: false` เฉพาะ GIF วนให้ดูซ้ำ

ใช้คีย์ `boss:cyberhell:<id>:<mode>` ไฟล์ `img/boss-combat-v1/cyberhell/<id>-<mode>.webp` ทุกช่องสูง 512 px จุดยึด `[ความกว้าง/2, 484]` ล็อก `bodyHeight` ตาม [manifest เดิม](../../../img/combat-animation-v1/manifest.json) ทุกโหมด ใช้สเกลอ้างอิงท่ายืนของแต่ละแผ่นโดยรักษาสัดส่วน ท่าก้มและท่านอนจึงเตี้ยลงตามท่า

ตรวจ [battle-facing.js](../../../src/battle-facing.js#L71) แล้ว `foeNeedsMirror()` เป็นจริงเฉพาะภาพยืนดิบของโทรจัน-9 และ `foeAtlasFace()` ให้ −1 เฉพาะ idle ของ `boss:cyberhell:boss-frontier` ที่ใช้ `boss-frontier-v2.webp` ทุกแผ่นใหม่หันซ้ายตาม attack เดิมและกำหนด `face: 1` ใช้ idle, attack และ hurt เดิมทั้งห้าตัว

## การตรวจไฟล์

ตรวจ WebP RGBA ทุกช่องบนพื้นชมพูและพื้นมืด รวมถึงช่องใต้ท้องม้า ช่องวงแหวนของลูเมนและแขนเสื้อ ตรวจขอบใสจากทุกพิกเซลที่ alpha มากกว่า 0 ได้อย่างน้อย 20 px ขอบล่างของกรอบที่ alpha มากกว่า 40 อยู่ที่ Y 484 ทั้ง 72 ช่อง ตรวจขนาด จำนวนเฟรมและเวลาของ GIF ทั้ง 11 ไฟล์เทียบกับทะเบียนแล้ว `python3 -B scripts/add-foe-combat.py --check` อ่านครบ 11 คีย์ ยังไม่ได้ลงทะเบียนใน manifest หรือทดสอบการแสดงร่วมกับกล้อง การ์ด และเอฟเฟกต์ในสนาม

<details>
<summary>ต้นแบบและคำสั่ง ImageGen ในตัวสำหรับแผ่นที่เลือก</summary>

ภาพแนบชุดแรกทุกครั้งเรียงภาพยืน, idle และ attack เดิมของตัวนั้นจากซ้ายไปขวา ภาพยืนอยู่ใน `img/CyberHell/<id>-cyberhell.webp` ยกเว้น `hero-boss-cyberhell-v2.webp` และ `img/leader-cyberhell-possessed.webp` พลิกภาพยืนโทรจัน-9 ให้หันซ้ายก่อนแนบ ส่วน ko แนบ [ยมทัต FA1](../../../img/boss-combat-v1/th/zone-boss-ko.webp) เป็นภาพที่สอง ใช้เป็นแบบทิศล้ม

แต่ละคำสั่งประกอบด้วยข้อความเปิด รูปแบบโหมด คำบรรยายตัวละคร ท่าของแผ่นนั้น และข้อความปิดตามลำดับ จัดภาพลงกริดจริงหลังวาด โดยเรียงจังหวะมือของอาร์คอน-ศูนย์ให้กวาดลงต่อเนื่องและจัดหนังสือกับลูกคิดที่หล่นให้ชิดฐาน

Use case: identity-preserve. Create new hand-drawn pixel art animation sprites for AVEGEE on transparent background. Image 1 shows the SAME character three times: original artwork, game's idle, basic attack. Closely match the MIDDLE sprite's detailed shading, dark pixel outline, exact face, costume, proportions and palette. Every pose faces SCREEN LEFT like the rightmost action sample.

- **group** — Wide 2:1 sheet. Exactly EIGHT separate full-body sprites arranged FOUR columns by TWO rows.
- **heavy** — Landscape 3:2 sheet. Exactly SIX separate full-body sprites arranged THREE columns by TWO rows.
- **ko** — Exactly FIVE separate full-body poses arranged THREE across the top row, TWO wide poses on the bottom row. Second reference is only for direction and progression of the fall, don't draw its character.

- **zone-boss** — Archon-Zero, stocky stern judge with dark charcoal grey skin, white eyes, broad faceted bronze crown with lavender stone, brown-gold wide sleeved robe with faint lavender circuit patterns, dark gloves and brown shoes.
- **boss-frontier** — Trojan-9, wooden mechanical Trojan HORSE on four large spoked wooden wheels on a wooden chassis, riveted iron bands, open square side hatch with small ramp, dark cable mane and tail, glowing pink eye and magenta pixel cracks. Horse head to LEFT, tail on RIGHT in EVERY pose.
- **boss-tester** — Lumen, slender silver and midnight blue android, glossy black featureless oval face with two cyan slit eyes, long angular split coat armor panels, segmented circular blue halo mounted behind head at screen right, cyan accents.
- **hero-boss** — Nexar, stocky red demon judge with white swept mane and beard, dark red curved horns, cyan diamond silver circlet, black wide-sleeved purple-trim robe with cyan circuits, bare red feet. Use STANDING middle version, no throne, no chains.
- **leader-possessed** — Possessed Nexar, red skin, swept back white hair and beard, curved dark red horns, cyan diamond silver circlet, black purple flowing robes with cyan circuits, bare red feet.

- **zone-boss / group** — Revocation Lightning. Open small brown book in rear hand on screen right throughout. Front hand at screen left casts spell. Upper row: read book, curl free fist, lift fist to brow with violet sparks, raise open hand HIGH crackling with violet lightning. Lower row: shout stepping out and bringing hand down like conducting a thunderbolt, branching bright purple lightning clinging to spread fingers and forearm, sweep down to knee level left, draw hand back as light fades, composed guard. No abacus while casting.
- **zone-boss / ko** — Exhausted and fainting, eyes closed. Top: wobble bending knees, sink onto knees, lean far forward on knees one hand touching ground. Bottom: fall FORWARD LEFT catching weight on elbows chest almost touching ground, then lying completely FLAT PRONE asleep face down on stomach with head far LEFT cheek on arms, feet stretched out to RIGHT. The crown stays firmly on. His book and wooden abacus slip from his hands and lie at rest near his arms. No magic.
- **boss-frontier / group** — Backdoor Rush. Wind up and roll forward to ram with armored forehead. No projectile. Upper row: standing tall, lean back on hind wheels, front wheels lift high rearing up, pitch forward dipping the neck. Lower row: slam down in a LOW full speed charging posture with head thrust out LEFT at chest level and mane streaming back, front wheels turning with small magenta rim arcs, continue leaning low with head rising, decelerate, tall guard. Entire wheels and tail always visible.
- **boss-frontier / ko** — Mechanical horse powers down and tips FORWARD nose first to LEFT, no injury or broken parts. Top row: eyelights fade and neck bows, front leg joints buckle under it and rear wheels lift slightly, nose touches ground with rear end high. Lower row: buckled front legs with head resting on ground and tilted body, then collapsed low fully FLAT with long wood horse head and neck laid out horizontally LEFT on ground, body and chassis lying tipped on side wheels visible to RIGHT. Dark eyes. No humanoids. Crucial: all enclosed gaps between hatch and wooden chassis, legs, neck and wheels must remain fully transparent. No white gaps or white highlights. Keep wheels mounted as it falls.
- **boss-tester / group** — Credential Scan. One thin glowing cyan tablet. Top row: consult tablet, bring tablet to visor, tilt head up as eye slits brighten, spread both arms wide opening chest and cyan halo. Bottom: visor projects a short WIDE translucent turquoise scan fan with parallel fine cyan lines down toward LEFT from both eyes, arms held wide tablet in rear hand, pivot head down continuing scan toward feet, eyes dim arms retract, idle. No palm blasts.
- **boss-tester / heavy** — Gate Lock-On. One focused charge with a tight glowing cyan targeting circle immediately around leading fist. No tablet. Top row: ready fists, draw fist back with small blue ring, crouch ready to sprint with bright concentric target reticle locked around knuckles. Bottom row: dash very low to LEFT throwing entire weight behind a straight punch with compact bright turquoise crosshair ring around extended gauntlet, brake pulling arm back, stand up into guard. No beam or ranged effect.
- **boss-tester / ko** — Exhausted and fainting, eyes closed. Top: wobble bending knees, sink onto knees, lean far forward on knees one hand touching ground. Bottom: fall FORWARD LEFT catching weight on elbows chest almost touching ground, then lying completely FLAT PRONE asleep face down on stomach with head far LEFT cheek on arms, feet stretched out to RIGHT. Powering down. Blue eyes turn off. Segmented back halo stays attached to body and rotates with torso. Cyan tablet slips and lies dim on ground.
- **hero-boss / group** — Branch Chief's Judgment. Always hold his one glowing cyan tablet in hand at screen LEFT. Top: read tablet, lower head in stern decree, open free palm, raise tablet high over head. Bottom: roar in judgment holding bright cyan tablet ALOFT like a royal edict as opposite arm sweeps wide palm down, lower tablet to shoulder, retract arm, stern idle. Cyan radiance hugs tablet. No beam.
- **leader-possessed / group** — Log Sweep. Glowing purple eyes and violet chain cuffs on wrists. Top: consult cyan tablet, lift tablet, summon a stack of three small horizontal luminous cyan log bars at eye height above tablet, draw other hand back. Bottom: shout sweeping free arm in broad arc across body toward LEFT as three bright parallel cyan data strips slide left in front of chest from tablet, follow through sweeping hand downward, data retracts to tablet, idle. No writing on light bars or tablet.
- **leader-possessed / heavy** — Ruling by Record. Glowing purple eyes and violet chain cuffs. Hold a cyan tablet against chest on SCREEN RIGHT in EVERY frame, including first and last. His other hand always on screen LEFT is raised pointing with ONE index finger. Top row: read, lift index finger by temple, raise index finger overhead. Bottom: step and lean into a firm accusation pointing straight LEFT with small luminous violet diamond around fingertip, hold point angled down slightly, return to guard. Tablet stays on right and pointing arm on left, never swap. No projectiles.
- **leader-possessed / ko** — Exhausted and fainting, eyes closed. Top: wobble bending knees, sink onto knees, lean far forward on knees one hand touching ground. Bottom: fall FORWARD LEFT catching weight on elbows chest almost touching ground, then lying completely FLAT PRONE asleep face down on stomach with head far LEFT cheek on arms, feet stretched out to RIGHT. Freed from possession. Faint purple wrist chain ONLY in first pose, completely gone thereafter, eyes closed. His cyan tablet slips and rests flat beside his arms. Robe drapes over legs.

Fixed camera. Keep identical sized heads throughout. Leave clear wide transparent gaps between all figures, fully contained with margins including all clothing, feet and equipment. True transparent alpha including all interior gaps. No shadows on ground, no platform, no scenery, no labels, no text or lettering, no borders, no blood, no wounds, no giant effects.

</details>
