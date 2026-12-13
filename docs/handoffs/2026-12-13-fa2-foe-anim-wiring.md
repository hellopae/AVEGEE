# FA2 — เกมเล่นท่าโจมตี / ไม้ตาย / ล้ม ของศัตรูจาก atlas ที่วาด (13 ธ.ค. 2569)

branch `toby/fa2-foe-anim` · แผน: `Output/Astra/2026-12-13-avegee-foe-anim-plan.md` · ใบงาน: `Output/Claudy/briefs/2026-12-13-avegee-fa2-foe-anim-wiring-toby.md`

## เกมทำอะไรตอนนี้
- key หาจาก **ภาพยืน** ของศัตรู (เก็บไว้ที่ `data-standing-src` ของ `.fig.foe`) ไม่ใช่ภาพที่โชว์อยู่ (ภาพตกใจของวิญญาณที่แพ้จะไม่ทำให้ key เพี้ยน)
  ลำดับ key: `boss:<zone>:<id>` (บอสเดิม) → `crew:<zone>:<id>` (ทีมถูกสะกดจิต) → `foe:<stem>` (stem = ชื่อไฟล์ภาพยืนไม่มีโฟลเดอร์/นามสกุล/-vN)
- หาแผ่นแยกตาม mode: `<key>:<mode>` ก่อน แล้วค่อย `<key>` (แผ่นรวมแบบ boss เดิม)
- ลำดับ mode: `ko` → `hurt` → ท่าเฉพาะ skill id (`<key>:wailSwarm` ฯลฯ) → `group` → `heavy` → `attack` → `idle` · ไม่มีแผ่นของ mode ไหนถอยไปตัวถัดไป · ไม่มีแผ่นเลย = พฤติกรรมเดิมทั้งหมด
  - `group` = skill kind groupHit ที่ `skillNotice.phase==='use'` หรือไม้ตายบอสแบบเก่า (ไม่มี skill id) · `heavy` = heavyHit ที่ `phase==='use'` · เทิร์น `warn` ตีปกติ
- ทิศ: แผ่น `foe:`/`boss:` ใหม่ = หันซ้ายแล้ว (face 1) ไม่พลิกซ้ำ · แผ่นยืม crew (`crew:` key) พลิก (-1) · record ใส่ `"face": -1` ได้ถ้าวาดหันขวา
- จังหวะ: record ใส่ `modes.<mode>.contact` = เลข frame ที่ถึงตัว → ตัวเล่นภาพ กล้อง และ FX ใช้เลขเดียวกัน (ไม่ใส่ = กติกาเก่าของแต่ละฝั่ง ไม่กระทบแผ่นเดิม) · ไม้ตายที่มีการ์ด: กล้องกระแทกตอนการ์ดจาง (`ACTION_CUT_MS-200`) และท่าเริ่มเล่นให้ frame contact ตรงจังหวะนั้น
- FX `foe_wail` (คลื่นวงแหวนจากปากไปทีม) ใช้เฉพาะ group ไม่มีการ์ด (`wailSwarm`, `curseChorus`) **ที่มีแผ่น group วาดแล้ว** · ไม่มีแผ่น = `foe_ult` เดิม
- KO ที่วาดแล้ว: ตัวภาพยืนไม่โดนจาง/จมซ้อน (class `foe-ko-atlas`) · วิญญาณที่แพ้และมี KO วาด จะอยู่บนภาพยืน (ไม่สลับเป็นภาพตกใจบนสนาม) แต่การ์ดมุมล่างขวายังเป็นภาพตกใจ · reduced motion = โชว์ท่านอนเลย

## ลงทะเบียน atlas ศัตรูใหม่ทีละตัว
1. ไฟล์ภาพ (Codex ส่ง) วางที่
   - `img/foe-combat-v1/<stem>/<mode>.webp` (mob/soul/บอสพิเศษ — mode: `attack` (มี hurt ในแผ่นเดียวกันได้) `heavy` `group` `ko` `idle` หรือ skill id)
   - `img/boss-combat-v1/<zone>/<id>-{group,heavy,ko}.webp` (บอสเดิม 20 ตัว)
2. ค่าวัดอยู่ใน `docs/art-reviews/<วันที่-ชื่อ>/records.json`: key (`foe:mob-pret:attack` / `boss:th:zone-boss:group`) → `frameWidth frameHeight cols rows anchor bodyHeight modes{<mode>:{frames,durations[,contact]}}` `[face]`
   - `bodyHeight` ล็อกเท่ากันทุก mode ของตัวเดียวกัน (วัดจากภาพยืน) · `contact` = index frame ที่ถึงตัว (ไม่ใส่สคริปต์เติมให้: attack/heavy ≈ 55% ของแผ่น, group = frame กลาง)
3. ตรวจ: `python3 scripts/add-foe-combat.py --check` (ขนาดภาพต้อง = cols×frameWidth × rows×frameHeight, frame อยู่ในกริด, anchor อยู่ในช่อง, durations ตรง frames)
4. ลงทะเบียน: `python3 scripts/add-foe-combat.py` → เขียนเฉพาะ key ของภาพที่เจอ (แผ่นที่มี attack+hurt แตกเป็น `<key>:attack` + `<key>:hurt` ชี้ภาพเดียวกัน) ไม่แตะ record อื่น ไม่ลบอะไร · แล้ว bump `?v=` ของ manifest ใน `src/combat-sprites.js` และ import map ใน `index.html` เป็น `-fc<hash>` ให้เอง
5. `node --test --test-concurrency=6 tests/*.test.mjs` แล้วเปิดเกมดู (เปรต: `G.mobs.push` + `#fab-atk` · วิญญาณ: ห้องไต่สวน → ออกหมายดวงที่ resist)
- `scripts/add-ko-poses.py` (KO ภาพเดี่ยวเดิม) ลบ/ทับเฉพาะ record ที่ภาพอยู่ใน `img/ko-pose-v1/` เท่านั้น — KO หลายเฟรมจากสคริปต์ใหม่ปลอดภัย

## ยังต้องรู้
- ตอนนี้ manifest จริงยังไม่มี record ใหม่ (รอ pilot FA1 ผ่าน) · ทดสอบด้วย record ยืม atlas crew ใน fixture เท่านั้น
- ทีมถูกสะกดจิตที่ไม่ได้ตั้ง `hypno:true` (ระลอก 4 ปัจฉิม, asiaGuardTest) ยังไม่ถูกมองเป็น `crew:` เพราะต้องแก้ game.js (นอกขอบเขต) · ที่ตั้ง `signal-controlled` แล้ว KO จะหยิบ `crew:<zone>:<id>:ko` ที่มีอยู่แล้วแทน `foe:crew-…` (ก่อนหน้านี้ไม่เจอ)
- บอตและบั๊กเส้นทางโซน 3→4 (`mob-bot`, `mob-bug`) ไม่มี KO จนกว่าจะวาด (key ต่างจาก `-cyberhell`)
