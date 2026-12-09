# ผลเทสต์ BT1–BT3 และ UI1 · รอบ 2

ฐานคือ `main` (`b4db1413`) จาก `git archive` ในพื้นที่ชั่วคราวภายใน worktree ใช้ Node.js v26.7.0 และไฟล์เทสต์ 435 ไฟล์ต่อชุด

## คำสั่งเต็ม

`node --test --test-concurrency=6 tests/*.test.mjs`

| ชุด | tests | pass | fail | cancelled | สถานะ |
| --- | ---: | ---: | ---: | ---: | --- |
| main | 2869 | 2852 | 17 | 0 | รันจบ |
| worktree | — | 2115 | 14 | — | ผลบางส่วนที่รายงานก่อนหยุดการรัน |

ชุดเต็มของ worktree ค้างรอไฟล์ที่ใช้เวลานานเมื่อสิ้นสุดรอบนี้ จึงใช้ผลตรวจเทียบแบบแยกไฟล์ด้านล่างด้วย ตัวอย่างในชุดเต็มของ main คือเคสเส้นทางตัวละครใน `t3-one-body.test.mjs` ที่ใช้เวลาราว 8.8 นาที

## ตรวจทีละไฟล์

แต่ละไฟล์ใช้ `node tests/<file>.test.mjs` ผ่านตัวรัน `node:test` และเก็บผลแยก การทดสอบ M2 ใช้ผลรันซ้ำหลังแก้ตัวโหลดใน worktree ส่วนเคสทดสอบประวัติ walkmask ตรวจซ้ำว่ารายการทางเดินจาก Git ของสอง revision ตรงกัน

| ชุด | ไฟล์ที่จบ | ไฟล์หมดเวลา | tests | pass | fail | cancelled |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| main | 426 | 9 | 2777 | 2760 | 17 | 0 |
| worktree | 426 | 9 | 2780 | 2763 | 17 | 0 |

เคสที่จบใน worktree มีรายชื่อเทสต์ที่ตกตรงกับฐาน จำนวน 17 เคส

ไฟล์ที่หมดเวลาเหมือนกันทั้งสองชุด

- `tests/construction-arrival.test.mjs`
- `tests/foreman.test.mjs`
- `tests/l1-town-depth.test.mjs`
- `tests/regional-story-acceptance.test.mjs`
- `tests/scene-zones.test.mjs`
- `tests/t3-one-body.test.mjs`
- `tests/ui27d-map-items.test.mjs`
- `tests/verdict-comments-a5.test.mjs`
- `tests/worker-regional-acceptance.test.mjs`

เคสที่ตกเหมือนกันทั้งสองชุด

- `tests/c1-combat-skills.test.mjs` · C1 imported release aliases and review entry share the changed modules and stylesheet
- `tests/e1-signal-quests.test.mjs` · authored assets exist, history opens with full S0 and Grace is female; history is reachable from both manuals
- `tests/f2-ui.test.mjs` · 4. หนังสือคู่มือ: หน้านาฬิกาย้อนเวลามีรูปไอเท็ม และการ์ดยมทูตทุกคนมีรูปประจำตัวที่มีไฟล์จริง
- `tests/fb-ui-1110.test.mjs` · index.html: every module this round changed carries a new ?v= in the import map
- `tests/fb-ui-1110.test.mjs` · town vignette is pinned to the screen: identity transform, covers the whole canvas, baked once and rebuilt only when the size changes
- `tests/fb2-b-trial.test.mjs` · FB2-10/15: locked powers and the locked clock are not shown at all; keeper guide cards carry a portrait
- `tests/interrogation-picker.test.mjs` · the handbook holds current keeper attributes, role benefit and cost with escaped text
- `tests/m1-map-zoom.test.mjs` · M1: UI camera keeps DOM anchors and pointers aligned through town follow zoom and overview
- `tests/n1-harbour-krajok.test.mjs` · N1 release entries, module aliases and direct imports use coherent versioned URLs
- `tests/n1-harbour-krajok.test.mjs` · N1-root counter-scaled map buttons scale around their anchor (0 0) — otherwise they drift ~(1-1/zoom)*w/2 from it
- `tests/n4-flow.test.mjs` · N4: scene.js hands the town ground to town-flow and the old colour-guess ambience is off for the town
- `tests/p3-verdict-scene.test.mjs` · star badge is anchored: the .score badge scales around its own anchor and quiet verdicts skip it
- `tests/prison-break.test.mjs` · three foes take selected damage, counter in order, and win only when all fall
- `tests/q2-history.test.mjs` · Q2 guide HTML wires the cards, not the full list; hooks exist in ui.js
- `tests/t4-tower.test.mjs` · the dev upgrade is one flag: with it off nothing upgrades
- `tests/theme-v4.test.mjs` · simple sentence ignores other guilt weights and fake merit, and clamps to levels one to five
- `tests/z1-v5-fx2.test.mjs` · ground set v7r (v7 + the 7 repaired spots): 70 tiles of 1024 px (10 x 7; last col 614, last row 410), preview, sprites, walkmask untouched, <= 40 MB

## เทสต์เฉพาะงานและการตรวจไฟล์

`node --test --test-concurrency=6 tests/{f8-ko-pose-files,fb3-t2-battle-look,fb3-t4-summon-v2,ko-crew,combat-sprites,p9-art-insert,m2-battle-fx}.test.mjs`

67 tests · 67 pass · 0 fail

- `python3 scripts/add-ko-poses.py --check` พบ 49 ท่า แบ่งเป็นทีม 32 และศัตรู 17
- `python3 output/review/2026-12-09-battle-ko-hover/measure.py` ตรวจสเกลจากพื้นที่ทึบครบ 32 ท่าในช่วง 0.85–1.15
- ตรวจ WebP ศัตรูครบ 17 ไฟล์และตรงกับขนาดและจุดยึดในแค็ตตาล็อก
- `git diff --check` และการตรวจเวอร์ชัน import map entry และ CSS เรียบร้อย
