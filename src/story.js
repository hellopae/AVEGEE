import { sceneText } from './story-english-scenes.js';
import { SIGNAL_STORIES, MERCHANT_STORIES } from './e1-content.js';
import {bossGuideStory} from './boss-guides.js';
import { t, getLang } from './i18n.js';
import { BATTLE, WEAPONS, CHALLENGE_WEAPON_IDS, BOSS_NAMES } from './data.js';
import { weaponCutsceneSrc } from './weapons.js';
import { Z1_STORIES, TEAM_MOVE_UNLOCK } from './z1-events.js';
import { BOON_STORIES } from './boon-events.js';   // BN1
import { Z3_FRONTIER_STORIES } from './z3c-frontier.js';
import { Z4H, Z4H_STORY_OVERRIDES } from './z4h-final.js';   // T8d (Rae R2 D 8): the texts of the finale replace the old ones under the same keys
// Story panels share the intro comic layout; rewards are granted by game logic.
const panel = (id, title, line) => ({ image:`img/story-${id}.webp`, title, line });
// FB8-T2: `voice` = who says a page whose words carry no name (the talk scene shows that figure with an empty plate - no text is added).
const devaPanel = (zone, lineKey, voice, plateKey) => ({ get title() { return t('deva.intro.title'); }, pages:[{ voice, get plate() { return plateKey ? t(plateKey) : ''; },
  image:zone === 'th' ? 'img/deva-intro/deva-intro-th-beggar-v3.webp' : `img/deva-intro/deva-intro-${zone}-v1.webp`, get title() { return t('deva.intro.title'); }, get line() { return t(lineKey); },
}] });
// G3b — คัตซีนรับอาวุธประจำโซน: ภาพ 16:9 วาดโดย Kittanate/Codex ที่ img/weapons/weapon-cutscene-<id>.jpeg
// แยกจาก STORY ตั้งใจ: ภาพยังไม่มีไฟล์ได้ (renderStoryComic ใส่ภาพแทนให้เอง ไม่ error) · เทสต์ "ทุกหน้าเรื่องมีไฟล์จริง" จึงไม่ตีธงรายการนี้
// ข้อความ = ชื่ออาวุธ + บทพูด "ชนะ" ของบอสโซนนั้น (ร่าง Minnie) · เล่นครั้งเดียวต่ออาวุธ (g.storySeen)
const weaponStory = id => ({ get title() { return t('weapon.cutscene.title'); }, pages:[{
  image:weaponCutsceneSrc(id), fallback:'🗡️', voice:BOSS_NAMES[WEAPONS[id].zone].frontier,   // the beaten boss's own words (the second row is the hint)
  get title() { return t(`weapon.${id}.name`); },
  get line() { return `${t(`challenge.${WEAPONS[id].zone}.win`)}\n\n${t('weapon.reward.hint')}`; },
}] });
export const WEAPON_STORY = Object.fromEntries(CHALLENGE_WEAPON_IDS.map(id => [`weapon-${id}`, weaponStory(id)]));
export const STORY = {
  'c1-guard-arrival': { title:'ยักษ์ทวารบาลเข้าร่วมทีม', pages:[{ image:'img/crew-guard-cutscene.webp', title:'ทีม 4 คน', line:'ยักษ์ทวารบาลเข้าช่วยทีมแล้ว ปลดล็อกบัญชาการประสานยมทูตพิพากษา' }] },
  'deva-th-praise':devaPanel('th', 'deva.th.praise', 'อรุณเดช'),
  'deva-th-warning':devaPanel('th', 'deva.th.warning', 'ขอทาน', 'deva.beggar'),
  'deva-west':devaPanel('west', 'deva.west.arrival'),
  'deva-cyberhell':devaPanel('cyberhell', 'deva.cyberhell.arrival'),
  'deva-asia':devaPanel('asia', 'deva.asia.arrival', 'คุโรฮะ'),
  th: { title:'โซน 1 · เพลิงที่ตื่นขึ้น', en:{ title:'Zone 1 · The Awakening Flame' }, reward:'flameCharge', pages:[
    { ...panel('th-01','ดาบเพลิงของพี่ใหญ่','พี่ใหญ่รวบรวมพลังเพื่อทดสอบน้องชาย ฟาดดาบเพลิงใส่ยมบาทน้อย'),
      en:{ title:'The Elder Brother’s Flaming Sword', line:'To test his younger brother, Yomathat gathers his power and swings his flaming sword at Yama.' } },
    { ...panel('th-02','ยังล้มไม่ได้','ยมบาทน้อยบาดเจ็บ ทรุดลงกับพื้น แต่ยังไม่ยอมปล่อยให้การต่อสู้จบลง'),
      en:{ title:'Still Standing', line:'Wounded, Yama sinks to the ground, but he refuses to let the fight end here.' } },
    { ...panel('th-03','ไฟจากข้างใน','เปลวไฟลุกขึ้นห่อหุ้มทั่วร่าง ความเจ็บปวดเปลี่ยนเป็นแรงฮึดสู้'),
      en:{ title:'The Fire Within', line:'Flames rise around him. His pain turns into the will to fight on.' } },
    { ...panel('th-04','จรวดเพลิง','ยมบาทน้อยรวบพลังไฟรอบตัว แล้วพุ่งเข้าชนพี่ใหญ่เต็มแรง'),
      en:{ title:'Flame Rocket', line:'Yama gathers the flames around him and charges straight into his elder brother with all his might.' } },
    { ...panel('th-05','พี่ใหญ่ยอมรับ','พี่ใหญ่ยอมรับความแข็งแกร่งของน้อง ยมบาทน้อยที่สามารถควบคุมพลังจรวดเพลิงได้แล้ว'),
      en:{ title:'The Elder Brother’s Approval', line:'Yomathat acknowledges the strength of his younger brother Yama, who can now control Flame Rocket.' } },
  ]},
  asia: { title:'โซน 2 · เพื่อคนที่ปกป้องเรา', reward:'rage', pages:[
    { ...panel('asia-01','โจมตีทีเผลอ','เหลียงกังใกล้หมดแรง แต่แอบปล่อยท่าไม้ตายใส่ยมบาทน้อยในจังหวะที่ไม่ทันระวัง\nเหลียงกัง: "สนามรบไม่เคยมีเวลาให้ใครตั้งตัว"'), en:{line:'Lian Gang is almost spent, but catches Yama off guard with a finishing move.\nLian Gang: "The battlefield gives you no time to prepare."'} },
    { ...panel('asia-02','นิราเข้ารับแทน','นิรากระโดดเข้ามาขวาง รับการโจมตีแทนและบาดเจ็บต่อหน้ายมบาทน้อย\nนิรา: "... ดิฉันยังไม่เป็นไรค่ะ"'), en:{line:'Nira leaps between them and takes the blow meant for Yama.\nNira: "…I’m all right."'} },
    { ...panel('asia-03','พลังบ้าคลั่ง','ความโกรธปลุกพลัง Rage ให้ตื่นขึ้น ยมบาทน้อยลุกขึ้นปกป้องนิรา\nยมบาทน้อย: "ไม่ว่าจะด้วยเหตุผลใดก็ตาม อย่าบังอาจมาทำร้ายเธอ"'), en:{line:'Rage awakens within Yama. He rises to protect Nira.\nYama: "Whatever your reasons, don’t you dare hurt her!"'} },
    { image:'img/story-asia-04.webp',title:'ไม่มีใครทำร้ายเธออีก',line:'ยมบาทน้อยพุ่งเข้าโจมตีด้วยพลังบ้าคลั่ง จนเหลียงกังพ่ายแพ้\nเหลียงกัง: "ข้าไม่ได้ตั้งใจให้แม่นางผู้นั้นบาดเจ็บ ข้าขออภัย"',en:{line:'Yama lunges forward in a fury and defeats Lian Gang.\nLian Gang: "I never meant to hurt her. Forgive me."'} },
    { ...panel('asia-05-v2','พักก่อนนะ นิรา','นิราไปพักที่ศาลาน้ำชา แวะไปเยี่ยมเธอเพื่อให้เธอกลับมาช่วยงาน\nยมบาทน้อย: "พักก่อนนะ นิรา"\nนิรา: "ค่ะ ท่านคะ ดิฉันฝากแฟ้มไว้กับท่านนะคะ"'),
      en:{title:'Rest for Now, Nira',line:'Nira is resting at the tea house. Visit her so she can return to work.\nYama: "Rest for now, Nira."\nNira: "Yes, my lord. I’ll leave the files with you."'} },
  ]},
  'west-hypnosis': Z3_FRONTIER_STORIES['z3-hypnosis-v2'],   // T7/2: the new scene (the team + Cerberus under the spell, Van Helsing untouched) replaces the old two-wave text; same key so the battle interlude / history unlock keep working
  west: { title:'โซน 3 · ของขวัญจากผู้พ่ายแพ้', reward:'ice', pages:[
    panel('west-01','ผู้ท้าชิงยอมรับ','เซเวอริน คู่แข่งของฮาลวาร์ที่เคยคิดยึดอำนาจ ยอมรับฝีมือยมบาทน้อยหลังพ่ายแพ้ และยอมให้ปกครองโซน 3'),
    panel('west-02','ผนึกน้ำแข็ง','ความเย็นรวมตัวในฝ่ามือ ยมบาทน้อยได้รับพลังน้ำแข็งไว้ใช้ในการต่อสู้'),
  ]},
  'cyber-approach': { title:'โซน 4 · ศึกสุดท้าย', pages:[
    panel('cyberhell-01-v2','สี่ระลอกก่อนกำลังเสริม','หลังคดีที่ 10 ปีศาจสี่ระลอกขวางทางอยู่ รับเงินและไอเทมแต่ละระลอก แล้วกลับไปเตรียมตัวบนแผนที่ได้'),
  ]},
  'cyber-reinforcements': { title:'โซน 4 · กองหนุนจากทั้งสี่สาขา', pages:[
    panel('cyberhell-reinforcements-01','พวกเราไม่ได้มาคนเดียว','ปีศาจสี่ระลอกพ่ายแพ้แล้ว แต่ลูกน้องของบอสยังเหลืออีกมาก เสียงฝีเท้าด้านหลังเผยให้เห็นยมทูตและผู้เฝ้าด่านจากทั้งสี่โซนที่มาช่วย'),
  ]},
  'cyber-reinforcements-advance': { title:'โซน 4 · กองหนุนเปิดทาง', pages:[
    panel('cyberhell-reinforcements-02','เปิดทางให้ยมบาทน้อย','กองหนุนพุ่งเข้ารับมือลูกน้องที่เหลือ ยมบาทน้อยกับนิราจึงหันไปช่วยหัวหน้าทั้งสี่ ก่อนเข้าถึงบอสใหญ่ · ช่วยหัวหน้าโซน 1 → 2 → 3 → 4 ทีละคน พัก ซื้อของ และจัดทีมระหว่างศึกได้'),
  ]},
  'cyber-control': { title:'โซน 4 · ผู้ถูกควบคุม', pages:[
    { ...panel('cyberhell-02-v3','ช่วยหัวหน้าทั้งสี่','กองหนุนรับมือลูกน้องไว้ให้แล้ว ต้องปลดปล่อยพ่อและหัวหน้าโซน 2–4 จากการควบคุม ก่อนจะเข้าถึงตัวผู้ตรวจการโซน 4') },
  ]},
  'cyber-duel': { title:'โซน 4 · ตัดสายควบคุม', en:{ title:'Zone 4 · Cutting the Line of Control' }, pages:[
    { ...panel('cyberhell-03-v4','เหลือบอสคนสุดท้าย','หัวหน้าทั้งสี่เป็นอิสระแล้ว ยมบาทน้อยและทีมที่เตรียมพร้อมก้าวเข้าสู่ศึกตัดสินกับอาร์คอน-ศูนย์'),
      en:{ title:'The Last Boss Remains', line:'The four lords are free. Yama and his team face Archon-Zero, the Inspector of Zone 4, in one final battle.' } },
  ]},
  'ending-capture': { title:'อเวจี · คำตัดสินสุดท้าย', en:{ title:'Avici · The Final Verdict' }, pages:[
    { ...panel('ending-01-v4','จบการควบคุม','บอสใหญ่พ่ายแพ้ ทุกคนเป็นอิสระ แต่เขายังต้องตอบต่อกรรมของตนที่แท่นตัดสิน'), video:'img/story-ending-01-v4.mp4', videoAspect:1276/584,
      en:{ title:'The Control Ends', line:'Archon-Zero has fallen. Everyone is free, but he must still answer for his deeds at the judgment dais.' } },
  ]},
  ending: { title:'อเวจี · สันติสุขทั้งสี่สาขา', en:{ title:'Avici · Peace Across the Four Branches' }, pages:[
    { ...panel('ending-02-v3','ผู้ปกครองทั้งสี่โซน','ยมบาทน้อยปกครองทั้ง 4 โซนด้วยความสงบสุข โดยมีนิรา พ่อ และหัวหน้าโซน 2–4 ร่วมดูแลอยู่เคียงข้าง'), video:'img/story-ending-02-v1.mp4', videoAspect:1280/544,
      en:{ title:'Ruler of the Four Zones', line:'Peace returns to all four zones. Yama rules with Nira, his father and the other three lords at his side.' } },
    { ...panel('ending-03-v1','พ่อยอมรับ','พ่อเดินมาตบบ่าของยมบาทน้อยเบาๆ แล้วพูดว่า “ทำได้ดีมากลูกพ่อ” ขณะที่นิรายืนยิ้มอยู่ข้างๆ ด้วยความภูมิใจ'), video:'img/story-ending-03-v1.mp4', videoAspect:16/9, poster:'img/story-ending-03-start-v1.webp',
      en:{ title:'Father Approves', line:'Father walks over and pats Yama lightly on the shoulder. "Well done, my son," he says, while Nira stands beside them, smiling with pride.' } },
  ]},
};
Object.assign(STORY, Z4H_STORY_OVERRIDES);   // T8d: cyber-approach (after wave 3) · cyber-reinforcements · -advance · cyber-control - Rae's text, the same pictures
/** เรื่อง/คัตซีนตามคีย์ — STORY หลักก่อน แล้วคัตซีนอาวุธ */
// Preserve the original Thai pages, speaker metadata, getters and existing translations.
function localizeStory(story, key) {
  if (!story || getLang() !== 'en' || !story.pages) return story;
  return { ...story, title:story.en?.title || sceneText(story.title), pages:story.pages.map(p => {
    const page = { ...p, ...p.en };
    // The finale has its own bilingual script, including the rulers' broken speech.
    if (p.en?.line && (Object.hasOwn(Z4H_STORY_OVERRIDES, key) || key === Z4H.archonDownStory || Object.values(Z4H.rulerFree).includes(key))) return page;
    for (const field of ['title','line','badge']) if (page[field]) page[field] = sceneText(page[field]);
    return page;
  }) };
}
// FB9-T4: which story a returned object is - the talk scene needs the key to know who stands in its background (talk-stage.js)
const STORY_KEYS = new WeakMap();
export const storyKeyOf = story => STORY_KEYS.get(story) || '';
export const storyOf = key => { const story = localizeStory(storyOfThai(key), key); if (story) STORY_KEYS.set(story, key); return story; };
const storyOfThai = key => STORY[key] || Z1_STORIES[key] || BOON_STORIES[key] || (key === TEAM_MOVE_UNLOCK ? teamMoveUnlockStory() : key === 'asia-big-fire-unlock' ? bigFireUnlockStory() : null) || SIGNAL_STORIES[key] || (key.startsWith('mrun-') && MERCHANT_STORIES[key.slice(5)] ? {compact:true,title:'พ่อค้าควันทองตามมาถึงแล้ว',pages:[{image:'img/merchant.webp',title:'พ่อค้าควันทอง',line:MERCHANT_STORIES[key.slice(5)]}]} : null) || WEAPON_STORY[key] || bossGuideStory(key);

// Z1-EVENTS: the window shown in the middle of the border boss fight (owner: "หน้าต่างแจ้งเตือน ยามาได้ท่าไม้ตายใหม่"). Name and text are the ability's own.
const teamMoveUnlockStory = () => ({ title:'ยามาได้ท่าไม้ตายใหม่', pages:[{ image:'img/z1-events/cut-guard-joins-th.webp', fallback:'⚔️',
  title:ABILITY_REWARDS.teamJudgment.name, line:`${ABILITY_REWARDS.teamJudgment.text}\nใช้ท่านี้ปิดฉากบอสชายแดน` }] });
// Z2-EVENTS: the same window in the middle of Zone 2's border boss fight (the closing move is the new fireball). Name and text are the ability's own.
// FB13-CS1a (owner 27 Dec, e11): a painted cutscene over the whole screen - Yama raising the great fireball over Akura - not the fireball effect on its own.
const bigFireUnlockStory = () => ({ title:'ยามาได้ท่าไม้ตายใหม่', en:{ title:'Yama learns a new finishing move' }, pages:[{ full:true,
  image:'img/z2-events/cut-yama-bigfire-asia.webp', fallback:'🔥',
  title:ABILITY_REWARDS.bigFire.name, line:`${ABILITY_REWARDS.bigFire.text}\nใช้ท่านี้ปิดฉากบอสชายแดน`,
  en:{ title:'Big fireball', line:`${ABILITY_REWARDS.bigFire.en.text}\nThis move finishes the border lord` } }] });
export const ABILITY_REWARDS = {
  teamJudgment:{ name:'บัญชาการประสานยมทูตพิพากษา', image:'img/skills-v1/icons/teamJudgment.webp?v=dr1b1-icons', text:'เพื่อนร่วมทีมพุ่งทีละคน แล้วยามาปิดท้าย · พลังเวท 24 · คูลดาวน์ 5 เทิร์นยามา', howTo:'พลัง → ประสานพิพากษา → เลือกศัตรู · นาฬิกาไม่รีเซ็ตท่านี้' },
  bigFire:{ howTo:'ในฉากต่อสู้ กดลูกไฟ (แรงขึ้นอัตโนมัติ)', name:'ลูกไฟใหญ่', image:'img/fx-fireball-big.webp', text:'พลังลูกไฟแรงขึ้น 20 หน่วย',
    icon:'img/ui/power-bigfire.webp', en:{ howTo:'Select Fireball in battle. The extra damage applies automatically.', text:'Fireball deals 20 more damage' } },
  flameCharge:{ howTo:'ในฉากต่อสู้ กดจรวดเพลิงบนวงคำสั่ง ใช้พลังเวท', name:'จรวดเพลิง', image:'img/fx-flame-charge.webp', text:`ห่อหุ้มตัวด้วยไฟแล้วพุ่งชนศัตรู · ใช้พลังเวท ${BATTLE.mpCost.charge} · ความเสียหายเริ่มต้น 65 หน่วย` },
  rage:{ howTo:'ในฉากต่อสู้ กดบ้าคลั่งบนวงคำสั่ง ใช้พลังเวท', name:'พลังบ้าคลั่ง', image:'img/fx-rage.webp', text:`เพิ่มความเสียหาย 50% สำหรับการโจมตี 3 ครั้ง · คูลดาวน์ 3 เทิร์น · ใช้พลังเวท ${BATTLE.mpCost.rage}` },
  ice:{ howTo:'ในฉากต่อสู้ กดผนึกน้ำแข็งบนวงคำสั่ง ใช้พลังเวท', name:'ผนึกน้ำแข็ง', image:'img/fx-ice.webp', text:`โจมตีศัตรูทุกคน คนละ 30 หน่วยและหยุดนิ่งตลอดหนึ่งรอบเต็ม · ใช้พลังเวท ${BATTLE.mpCost.ice}` },
};

Object.assign(ABILITY_REWARDS, {
 windFan:{name:'พัดสายลม', image:'img/fx-fan-wind.webp', text:'โจมตีศัตรูทุกคนด้วยลม', howTo:'ในฉากต่อสู้ กดพัดสายลมบนวงคำสั่ง ใช้พลังเวท'},
 hypno:{name:'สะกดจิต', image:'img/fx-hypno.webp', text:'ให้ศัตรูแต่ละตัวโจมตีฝ่ายตัวเองในเทิร์นถัดไป', howTo:'ในฉากต่อสู้ กดสะกดจิตบนวงคำสั่ง ใช้พลังเวท'},
 valkyrieSpear:{name:'หอกวาลคีรี', image:'img/fx-valkyrie-spear.webp', text:'กวาดแทงศัตรูทุกคนด้วยหอก ความเสียหายต่อคนเท่าเดิม', howTo:'ในฉากต่อสู้ กดหอกวาลคีรีบนวงคำสั่ง ใช้พลังเวท'},
 cooldownClock:{name:'นาฬิกาย้อนเวลา', image:'img/fx-clock-reset.webp', text:'คืนคูลดาวน์ให้ทีม ยกเว้นประสานพิพากษา', howTo:'ในฉากต่อสู้ เลือกไอเท็ม → นาฬิกาย้อนเวลา ไม่ใช้พลังเวท · ใช้ได้ครั้งเดียวต่อชุดการต่อสู้'},
});
