# EN2-W2 · บัญชีข้อความหลังต่อหน้าสอบสวน

เทียบกับ `4b647b47` จากผล `node tools/en2/extract.mjs` นับตามตำแหน่งในซอร์ส รวมข้อความนอกหน้าสอบสวนด้วย รายการที่มีคำแปลแต่ยังไม่พบจุดแสดง (`en_not_shown`) แยกไว้ใน [SUMMARY.md](SUMMARY.md)

คำแปล [z1-1](translations/z1-1.json) ครบ 225 ID ตรงกับต้นฉบับของ Rae ทุกค่า `en` ทั้งหมดเป็น `has_en` และใช้ ID เดิม

ไฟล์ต้นทางของ Rae เปลี่ยนระหว่างทำงาน มีคำแปลใหม่ใน ID เดิม 6 แถว ใช้ค่าจากต้นทางรอบล่าสุดทั้งหมด

`08a3fdecd869f0d8348c` · `04946268182e440aaa5a` · `d4fddf5fc9166f6a3096` · `56948d1feacc2f9a0a3c` · `84ca33d9e2040e2a9ef0` · `997c799180dacf4e64b4`

## จำนวน missing

| บัญชี | ก่อน | หลัง |
|---|---:|---:|
| strings-common.json | 2396 | 2518 |
| strings-z1.json | 598 | 368 |
| strings-z2.json | 724 | 724 |
| strings-z3.json | 110 | 110 |
| strings-z4.json | 94 | 94 |
| รวม | 3922 | 3814 |

ใน common มีการแยก HTML และแม่แบบออกเป็นข้อความย่อย เช่น คู่มือการลงทัณฑ์ จึงนับได้หลายรายการจากข้อความเดิมหนึ่งก้อน

### แยกตามไฟล์ต้นทาง

แสดงทุกไฟล์ที่ยังมี missing เรียงจากมากไปน้อย

| ไฟล์ | missing |
|---|---:|
| `src/data.js` | 779 |
| `src/ui.js` | 570 |
| `src/e1-content.js` | 287 |
| `src/cases-asia.js` | 234 |
| `src/game.js` | 215 |
| `src/z2-events-text.js` | 206 |
| `src/talk-lines.js` | 177 |
| `src/cases.js` | 134 |
| `src/quest-cases.js` | 118 |
| `src/z2-events.js` | 112 |
| `src/sentencing-guide.js` | 108 |
| `src/z1-events.js` | 74 |
| `src/interrogation.js` | 70 |
| `src/quest-fights.js` | 69 |
| `src/story.js` | 56 |
| `src/team-hud.js` | 49 |
| `src/boss-court-view.js` | 36 |
| `src/interrogation-ui.js` | 33 |
| `src/scene.js` | 31 |
| `src/quest-panels.js` | 30 |
| `src/dungeon-view.js` | 22 |
| `src/z2b-guanyin.js` | 20 |
| `src/boatman.js` | 19 |
| `src/boss-guides.js` | 18 |
| `src/z1-wanthong.js` | 17 |
| `src/minigames/training/index.js` | 16 |
| `src/minigames/training/mirror.js` | 16 |
| `src/workers.js` | 15 |
| `src/minigames/training/breath.js` | 13 |
| `src/zone-travel.js` | 13 |
| `src/boss-skills.js` | 12 |
| `src/minigames/stone-yard.js` | 11 |
| `src/station-mastery.js` | 11 |
| `src/z1-yomathat.js` | 10 |
| `src/minigames/station-drills.js` | 9 |
| `src/minigames/training/host.js` | 8 |
| `src/signal-arc.js` | 8 |
| `src/minigames/dab.js` | 7 |
| `src/minigames/training/documents.js` | 7 |
| `src/minigames/training/sword-engines.js` | 7 |
| `src/minigames/training/sword-panel.js` | 7 |
| `src/proximity.js` | 7 |
| `src/training.js` | 7 |
| `src/verdict-scene.js` | 7 |
| `src/minigames/krata.js` | 6 |
| `src/minigames/sawan.js` | 6 |
| `src/quest-journal.js` | 6 |
| `src/z2-gate.js` | 6 |
| `src/z3c-frontier.js` | 6 |
| `src/zone-introductions.js` | 6 |
| `src/boss-justice.js` | 5 |
| `src/command-wheel.js` | 5 |
| `src/minigames/lan.js` | 5 |
| `src/sentence-colors.js` | 5 |
| `src/side-quests.js` | 5 |
| `src/z4f-lupin.js` | 5 |
| `src/boss-skills-data.js` | 4 |
| `src/minigames/ngiw.js` | 4 |
| `src/minigames/training/targets.js` | 4 |
| `src/nira-combat.js` | 4 |
| `src/preload.js` | 4 |
| `src/quest-rewards.js` | 4 |
| `src/worker-ui.js` | 4 |
| `src/z3e-eirlin.js` | 4 |
| `src/z3f-severin.js` | 4 |
| `src/z4e-sala.js` | 4 |
| `src/combat-skills.js` | 3 |
| `src/frontier.js` | 3 |
| `src/minigames/lokan.js` | 3 |
| `src/story-progression.js` | 3 |
| `src/verdict-cutscene.js` | 3 |
| `src/boon-events.js` | 2 |
| `src/feather-quest.js` | 2 |
| `src/party-balance.js` | 2 |
| `src/punishment.js` | 2 |
| `src/z3c-arrival.js` | 2 |
| `src/canteen.js` | 1 |
| `src/drill-gate.js` | 1 |
| `src/final-event.js` | 1 |
| `src/onboarding.js` | 1 |
| `src/talk-stage.js` | 1 |
| `src/talk.js` | 1 |
| `src/z3g-kin.js` | 1 |
| `src/z4g-return.js` | 1 |

## ID ที่เปลี่ยน

มี ID เดิมที่หายไป 110 รายการ และ ID ใหม่ 239 รายการ ทั้งหมดอยู่ใน `strings-common.json` ข้อความที่แยกจาก HTML หนึ่งก้อนอาจกลายเป็นหลายรายการ จึงแสดงสองชุดแยกกัน ไม่มี ID เดิมที่เปลี่ยนข้อความไทย

### `src/boss-court-view.js`

เดิม 20 รายการ เรียงตามบรรทัดของรุ่นนั้น

| บรรทัด | ID |
|---:|---|
| 27 | `79d9665958814e744b98` `468d3d73781a3b635a35` |
| 28 | `b7b91f9dd33bf2710ecc` |
| 29 | `7cd56f012618eb3677e7` |
| 30 | `db4ea4c7e76a64b6456f` |
| 32 | `df82410f36d48dbd0d25` `2ba776a06258b9460761` `795f690f55591f1a04e9` |
| 36 | `a76dd83b266aabfffa7a` |
| 39 | `ca8bbdff584039f6afd6` `1427a549414fe91ffb10` |
| 52 | `f4836a1febbf5287d903` |
| 53 | `b942514c9fb6c3d5f41a` `be48af79a9235ba099aa` `6fc6f275a1d1232c5028` `b7be9922ab1fe85290e0` `2d0d11e6df11d7da33c9` `69f6c3599e09002c3789` `e0e242e8f6eb99a233a8` |
| 57 | `019ea8f94a0fed2ef5c0` |

ใหม่ 29 รายการ เรียงตามบรรทัดของรุ่นนั้น

| บรรทัด | ID |
|---:|---|
| 31 | `21ddc00314fae2060db0` |
| 36 | `a775d68f3c08bdd92f42` `a28072df100b30f2cf10` |
| 37 | `93b9a0a02486c1c53c54` |
| 45 | `6219a03581ffae66913a` `5307ed37d08eef7d6697` |
| 49 | `d9d2056eda80cb3db6ce` |
| 51 | `9d027deea7afeee01fe9` |
| 57 | `479a66216f78c1560f79` `7599c7200cc37481b70e` `14f473e21a78dd1f4a14` |
| 58 | `7243636357e6215c404b` `316c4279727e00ae310e` |
| 59 | `5ed9e39eef727b1e0e5d` `aad7b3477fc4fd02b7b8` `274c4adc13fc357136a9` `03d3c405f974056351e6` `e68678bb0748941a931d` `dfd26b3e2743bad962ce` `bac8a5a6c9d495471c27` `533092c7b28bae696369` |
| 62 | `b7c08729b3097e52d854` `84f96eaf0c4d4dfa5e8a` `c27ce65c984c2534957e` |
| 63 | `c4f793f2e27bade6fde0` `f9a9eda7cf4705f92d4e` `1e898e5310d719dfe06a` `c63efb84bfe1ee01eabf` `7cca9002638f372d3d2e` |

### `src/interrogation-ui.js`

เดิม 19 รายการ เรียงตามบรรทัดของรุ่นนั้น

| บรรทัด | ID |
|---:|---|
| 14 | `e2355183d64c823c44ab` |
| 22 | `2994833d5347c554c0bd` `a3d36b49e3eac67851ce` `e78cb365092d66c87942` |
| 23 | `875c2abfa1a341c3de3b` `5ad2e43d262a526ecf77` |
| 32 | `d8ea86fedad148218bb4` |
| 40 | `929a67d7ed7f3177e9b9` |
| 44 | `9089bf4783fbb9fdd868` |
| 46 | `c2c9c5d0b5de4da8350b` |
| 61 | `4ecbc1233e95c3182451` `e0b8d3d8bb318e063bc8` |
| 64 | `be2a4df0e60adde25d23` |
| 67 | `6207ba22fee45c4049ae` |
| 68 | `2e49a5eec6db45fa26f6` |
| 121 | `960da24d4be5237cc6bb` `17c292278c11519487b2` |
| 124 | `2d34b4d4642983c960e0` |
| 125 | `e4818c8e43693966f4f5` |

ใหม่ 24 รายการ เรียงตามบรรทัดของรุ่นนั้น

| บรรทัด | ID |
|---:|---|
| 19 | `acc3c23fb1b25479c2d7` |
| 27 | `80ccc72920a8b3cc6523` `aa0079a1e03236f18b3e` `918580bea71d4d864c54` |
| 28 | `5d181669b9bacf51bbf3` `e08aa317a0c66f8e1b84` |
| 37 | `f2f1982cc5e9afebd6dd` |
| 45 | `e8878b2c613c200feb8b` |
| 49 | `df0eecb17388ba3fed79` |
| 51 | `d695a28754d073b1bfd6` `39f0a0f50645d2e0fbec` `fd99edca2f5f51b3fbe8` |
| 65 | `2bbb5b7fe0cbcdbd4b85` |
| 67 | `b3b25715d6df26e05a14` |
| 73 | `83451667e5428452d0cc` `1f55f9248bf17093f246` `650f0075fa613028a72a` |
| 74 | `ba6b3587e7f4936b113d` |
| 75 | `cdceab6422f4bc97cdc9` |
| 127 | `81df9f229f1b36794c57` `2f74400e05516a68d1e0` |
| 128 | `85f4f6b7c84b263d213a` |
| 130 | `9961592180bdd14f0f04` |
| 131 | `9c7f4be08b8e95944c70` |

### `src/interrogation.js`

เดิม 3 รายการ เรียงตามบรรทัดของรุ่นนั้น

| บรรทัด | ID |
|---:|---|
| 59 | `703ce2c7c32bbed4907b` |
| 62 | `53f667689df27c2aeaeb` |
| 64 | `53c099b48285256fd0f9` |

ใหม่ 2 รายการ เรียงตามบรรทัดของรุ่นนั้น

| บรรทัด | ID |
|---:|---|
| 54 | `a795d0d6fe2da48175b7` |
| 55 | `5d02aecbe135016ad790` |

### `src/sentencing-guide.js`

เดิม 8 รายการ เรียงตามบรรทัดของรุ่นนั้น

| บรรทัด | ID |
|---:|---|
| 4 | `5972d96483ffd22aa941` |
| 25 | `36fcd97ec055a673d506` |
| 63 | `c0d344361b2d888d0947` |
| 64 | `9fed1b085a2fd35aa494` |
| 65 | `661cf41cfb79c3f2a067` |
| 68 | `ff402107a582df2e3485` |
| 71 | `e08a5575102994b9f2c8` |
| 72 | `b3ec033fdfec7a599efc` |

ใหม่ 106 รายการ เรียงตามบรรทัดของรุ่นนั้น

| บรรทัด | ID |
|---:|---|
| 5 | `eacf56fd1012e31f320b` |
| 6 | `c25892b448f5d4fd9099` |
| 7 | `e48a12d0c05d9bcd05b4` |
| 8 | `dfa5de4cd4f9dd4082d6` `7869f20285e77bb2472e` |
| 9 | `b6fc1deb14a952fa6d62` `817a83f0e40dfcf81fc2` |
| 10 | `d27bc2cf51e08b961816` `5704c09127dfd716a17c` |
| 11 | `40c1d93d381ef1262c11` |
| 12 | `98d1db5b932e7ef72158` `b1ec4a8463695ef3879a` |
| 13 | `09333f3e0fb8fad9b3a5` `1f647b7a3a840a2b2f1e` |
| 14 | `65163d0ddd2bc0690361` `65cf055c977ef1b19fde` |
| 15 | `3fed522403a5928ef67f` |
| 16 | `0b4d34fc2edae22ebf22` `6b51755779d874b70c05` |
| 17 | `26417501d752a3cabf9f` `cfb3edac147f7ac55aef` |
| 18 | `37321aa98e071398316a` `b1b1c7c7b15944751299` |
| 19 | `acc875f2b808391f2a97` |
| 20 | `38ce72745bf8e36253c9` `fed9042821792ff5b437` |
| 21 | `93c5bd9a88db2b3292ed` `7c404ad5b1674bc2b6f7` |
| 22 | `57d3648c5e500210365e` |
| 23 | `577d6a0a0bd272a8280d` `5fe186e6c2cf1f69e861` `28b8c8ac8d7875e79fab` |
| 24 | `2b8cdf6f477dc6aa1da2` |
| 26 | `d2aa9813bc888af0bcad` |
| 27 | `819bda71efaa0a630963` |
| 28 | `aff59f387d4bb8f5449c` |
| 29 | `c7758b084e1f9dbe672e` `e16a503fd46418fadb93` |
| 30 | `d3fd387f55aa2b1261b5` `3a92043457d11adcbc0d` |
| 31 | `d1e20c560c6c2ba0f82f` |
| 32 | `b5b9155476598721a742` `d01e4f3072be67e1ddfa` |
| 33 | `fe9e9329c53de15de2cc` `fac0a622894bad4e0f1e` |
| 34 | `c5bebd372517d4681253` `85b07ae2d3a5b4a1b398` |
| 35 | `2cf5a5f4c1d6caebb26e` |
| 36 | `c48b5b8dc631a2e263bb` `748de2fadb25a30f4d0c` |
| 37 | `11078cf291d20d2a6479` `4f223e142558597d6c85` |
| 38 | `163c41355aa63ceacdab` `e4bb086d67118cf3518f` |
| 39 | `1a75e69493a2f3bdd37f` |
| 40 | `6d696228f6e89f7ffd01` `c86c3adbb6a5de657147` |
| 41 | `95efd616350f96f823dd` `67f75712495433299679` |
| 42 | `c075a20806fd5bbf16b4` |
| 43 | `39c8457774b51001d792` `5c7878c14b2d71cc2929` |
| 44 | `87a685a29d251aa5e48b` `c0cb3bed609029e983dc` |
| 45 | `b716f3062611072fe10b` `c940e5b852f71789f429` |
| 46 | `bc6f291fa6a3ff0aef54` |
| 47 | `f5bee9a085cded53fa06` |
| 48 | `e9ceaab31e14702ef3ff` |
| 64 | `8d851fc1153c9d16196f` `7cf7d3a5e15f9238bf3e` `cd8411a727267aeb1c14` `a286c228fe8c3be914e6` `3c18c0fd8cc222b7ffac` `665cb313066eedbac720` `9fc5ed60cd43064c7640` |
| 65 | `d588f5ed637eb655736b` `cc917d9154cf45d1af4e` `73a89c031967ecffac3a` `f3798127ea62f198a7bb` `8ae4d1b1680caab7fb68` `f5376eec63dcfbc16afc` `fc6e572e25b1a2648c6e` `54805396a210f27bc9c4` |
| 66 | `0faa7826996b8f7fa6c0` `35673c6073368633766b` `93cdf2e475a722c834b0` |
| 69 | `152825018be2d179c6b9` `f1a1634393a638b7b948` `841f61e8403796aa524f` `4ae14af903c023e26cc5` |
| 72 | `e12164d0cf0983c6487a` `d6dfe430d031d8ad3add` `4f7b364d423026b40ed2` `cc6239b3ed48de3d1721` `9cadfccd221faef7e5db` `c2ef14b12620c3ace815` `fcf0cc7d9625f9f024be` |
| 73 | `1cedf1ce0da8a100a782` `3955dbab6be1e97c3206` `0b45709d95c2a22eb8bb` `8a6ebb173dd144e4f40e` `c9794c1a9849eb3eb293` `02eb290a699420494df7` `4b89b28b8400592e933e` `c89294007f7b6c785223` |

### `src/ui.js`

เดิม 60 รายการ เรียงตามบรรทัดของรุ่นนั้น

| บรรทัด | ID |
|---:|---|
| 809 | `3248d9ee20587fa129b7` |
| 811 | `5e3bb79cd5d509e4ee53` |
| 812 | `9840b60c7334ef3affa7` |
| 814 | `ca22328abbe2cc5111ca` |
| 815 | `7d92fe9f594a62231a22` |
| 817 | `81a542951a5da3e99ed2` |
| 823 | `ec4e28a12486c18d21de` |
| 824 | `2f9c9c188204b514bb41` |
| 834 | `1c8a06600a3e3559d4d3` |
| 839 | `74b9b6aa5a972f02376e` |
| 840 | `63198f5a4c9859b54890` `67ca7189d55b9acceacb` `105b54028ef15f48f413` |
| 976 | `2b9d647d041ec2dc0e96` |
| 977 | `976b00798ab4f0dfb5de` |
| 980 | `ae7023627b5e8998c4aa` |
| 981 | `065867e83fb2da01b832` |
| 984 | `1f28bdbe7d260f46cc41` |
| 987 | `72445a674e4e9166e8ab` `4db4a1d173bb0f134cdd` |
| 988 | `20ba932b9ea24d1354c6` |
| 991 | `9d697ebe2292587e496d` `74c71d71e281cd14a980` |
| 1014 | `8c45b8c3c205877accd5` |
| 1137 | `26f8ece57130a12a556c` |
| 1139 | `489c16fc8e43b5ae21c2` |
| 1145 | `7fec7879b9cba1875b93` |
| 1147 | `5a4905a034e5b18d3576` |
| 1148 | `8eeb2624c724d2fae557` |
| 1150 | `147370d51ed7b1194525` |
| 1161 | `e30e345484ac53446dfd` |
| 1162 | `411102a3e7fc276ffaf0` |
| 1166 | `3b9db958c89417d3de17` |
| 1171 | `17df334130b11278ff5d` |
| 1172 | `14fa51788eb8b56be8b5` |
| 1173 | `aeaad2f90453e00a4011` |
| 1184 | `9661a7115199c18f1266` |
| 1185 | `6e9c2e49c98e12e07364` |
| 1595 | `a2b10ca72383ea9dabc8` |
| 1598 | `d505b3e7583e8b0e2a11` |
| 1603 | `a9382ad5ac93be33cb61` |
| 2753 | `c014fdb08641aa9c9c94` |
| 3353 | `ada14a1f98f99f98e76a` |
| 3369 | `e87fac183f92fb9ac2e1` |
| 3428 | `378a41e7f4ef50605c17` |
| 3456 | `db097a0b78976be8d92c` |
| 3459 | `c7e6b318422cbe812d23` `27635002c1736e2ab049` |
| 3460 | `0b63e1345f63f2c68cc8` |
| 3461 | `259600847c6181e3f5e2` |
| 3463 | `671b0c2da304a7aad0e5` |
| 3495 | `c7d335de8085e9a65699` |
| 3504 | `79279da18dc3779f30a3` |
| 3531 | `d7ea6bc3c0878ac0d4d7` |
| 3552 | `05d8cc3d21b530e3b9e4` |
| 3587 | `f00f7860a7eea7289508` |
| 3588 | `b2891dbe178e90fa10c4` |
| 3597 | `63307116d103aa0d1ab9` |
| 3614 | `6bdc8cf3cd197e8d7ca6` |
| 3807 | `294ef15871fb224508ab` |

ใหม่ 78 รายการ เรียงตามบรรทัดของรุ่นนั้น

| บรรทัด | ID |
|---:|---|
| 809 | `daf3d5c03e98a2659db5` |
| 812 | `442868801a6f69204815` `a18822598e3e1175a859` |
| 814 | `7ca45e040b5f4963758d` |
| 817 | `32a1d0c8ec66deed8181` `74b28b8c41584f9837c2` |
| 823 | `6c5ac56b0edb94b8867e` |
| 827 | `329cf5374b98f49b1d1e` |
| 829 | `12c75d727bd75ce4f01c` |
| 834 | `41d02a093b3c62c59b91` |
| 839 | `5f604bb15ae23a77f69b` |
| 840 | `04c08603d8a3e6006a86` `adf1a57213cb5061eab2` `1044944a8bb16e6b7d69` |
| 976 | `e29c9346515ba381f481` |
| 977 | `728747cc3760a7d376c1` |
| 980 | `7f63130b1385e1cf0a8d` |
| 981 | `b6048c8f14a46a6c5b34` |
| 984 | `ac6ef53b544fa3b2fd03` |
| 985 | `86a0650e905d2cbfa9aa` |
| 987 | `b9233df3d9247916e9f4` `8bbb306bb7d77fbc4df2` `f1b1a264fd840ee5c330` |
| 989 | `74d2532bce66c9032ec5` |
| 990 | `d3505e9d36c1983f928a` `0efddc298610f68749ed` |
| 991 | `56ebd1aa91a5401e37a9` `a4ac89471689ecceec56` |
| 1014 | `8c1859cd61a262ddb48c` |
| 1137 | `a3c765a50463e657a00a` |
| 1139 | `93274e5fb1cd6475bdaa` |
| 1145 | `78bb7ed938b6be690fa1` |
| 1147 | `944575f8bcf594659baf` |
| 1148 | `fe5587bca47701316bf1` |
| 1150 | `4263bfe7073729713002` |
| 1151 | `59b2edb3f47d2f677589` |
| 1152 | `eb0988596c2425e3da13` |
| 1153 | `66319c11e1c6a185432c` |
| 1161 | `9b4a9fe4e33e614e8bad` |
| 1162 | `415f6a6e9c98d857baa1` |
| 1166 | `3ae8d30b71fa4fda0fcd` |
| 1171 | `f417de98e5f5ba1c9439` |
| 1172 | `65388c7f0440ba7cdb2a` |
| 1176 | `2bb9c8076b399089fdc7` |
| 1184 | `4e5d8b76964d6908d43f` |
| 1185 | `5251b07919668619aea9` |
| 1595 | `81b48e04bcfa838c7aee` |
| 1598 | `cc15aa5f2dbbae596cc0` `43fbcbdce3f82af006d9` `2726bee67a3fd985e51e` |
| 1603 | `8736bcf06d50764d2cb5` |
| 2754 | `2173e9b9866ca05bf260` |
| 3354 | `b3ee73b6a17dfcf93c26` `9e6c6a017046550e71c1` `e64426124e859d71560e` `61153d0fb3f2aecfa6f3` |
| 3370 | `d372705c5e33501a489a` |
| 3372 | `cd3f7236a1449804ad6e` |
| 3432 | `96d6cd97e899e6da2973` |
| 3434 | `d64e6ef0318277820c09` |
| 3435 | `0fe98b723326b76ce86f` |
| 3457 | `3c364eba73a36dfcfcc3` |
| 3460 | `50477b8721dceb53e1ef` `179234868e6544cf3ef6` |
| 3461 | `3eff76192f877810680a` |
| 3462 | `73dcf98e3cf81f7a0cc6` |
| 3464 | `be858c690308d531ae34` |
| 3496 | `b381c18f108d98b46595` |
| 3506 | `223d5bb79f47699fc8e3` |
| 3532 | `53f797d1f1c14a7eb769` |
| 3553 | `be97c6b2592dfd7a3b07` |
| 3581 | `f3a751230f5cdcc1df32` |
| 3588 | `56312300eaa1a754e3d5` |
| 3589 | `46b9db745209f42e29e9` |
| 3598 | `1a82d098c2cd7dd9be83` |
| 3615 | `d04b768d785f374c2613` `6b8e92038755acfb02f4` |
| 3808 | `fcd5f2170e0c0f5ae18c` |
