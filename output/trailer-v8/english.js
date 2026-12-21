// Trailer-only translations for Thai strings still drawn in the English UI.
// Keep the game state and the source files intact.
const words = {
 'ศัตรู':'Enemy','กากิ':'Gaki','หนุมาน':'Hanuman','หงอคง':'Wukong','มูซาชิ':'Musashi','นักโทษแหกคุก':'Prison Escape','แหกคุก':'Prison Break',
 'เพลิงอาญาทองแดง':'Copper Inferno','กระบองพิพากษาหินผา':'Judgement Club','คมเงาทลายตรวน':'Shadow Cleaver','กระจกกรรมสะท้อนคม':'Karma Mirror',
 'อัคคีพิพากษา':'Fiery Judgement','เพลิงชำระ':'Cleansing Flame','หอกวาลคีรี':'Valkyrie Spear','กระบองพิทักษ์':'Guardian Club','ท่าพิเศษ':'Special Move','แบกหิน':'Stone Lifting','ปิด':'Close','กด':'Tap',
 'จัดทีมยมทูต':'Party','จัดทีม':'Party','ดูแลสำนวน':'Case files','เฝ้าประตู':'On guard','ว่าง':'Idle','ซื้อขาย':'Trade',
 'นิรา':'Nira','ทัณฑ์':'Taan','เพลิง':'Plerng','บุญ':'Boon','ดำ':'Dam','กานต์':'Kan','กุมภัณฑ์':'Kumphan','ยามา':'Yama',
 'โกคุ':'Goku','โฮมุระ':'Homura','เมกุมิ':'Megumi','คุโร':'Kuro','ซาโตริ':'Satori','กวนอู':'Guan Yu',
 'โพเอน่า':'Poena','อ็อกเนียน':'Ognyan','เกรซ':'Grace','นัวร์':'Noir','ซิบิล':'Sibyl','แวน เฮลซิง':'Van Helsing',
 'ซิสอ็อป':'Sysop','เทอร์โบ':'Turbo','บัฟเฟอร์':'Buffer','ดาร์กเน็ต':'Darknet','ไซเฟอร์':'Cipher',
 'โซนสุวรรณภูมิ':'Suvarnabhumi','โซนบูรพา':'Eastern Realm','โซนปัจฉิม':'Western Realm','นรกเครือข่าย':'Cyber Hell',
 'ประตูสวรรค์':'Heaven’s Gate','ตะรางรอวาระ':'Holding Cells','โลกันตนรก':'Frozen Abyss','กระทะทองแดง':'Copper Cauldron',
 'ลานตรากตรำ':'Labor Yard','ป่าดาบอสิปัตตะ':'Sword Forest','หอทะเบียนกรรม':'Hall of Records','ศาลาน้ำชา':'Tea House',
 'ดงต้นงิ้ว':'Thorn Grove','หอส่องกรรม':'Mirror Tower','ด่านชายแดนนรก':'Frontier','คุม ':'At ',
 'คนงาน':'Worker','เจ้าของกิจการ':'Business Owner','อดีตข้าราชการ':'Ex-Official','เสมียน':'Clerk','ผู้บริหาร':'Executive','หญิงชรา':'Old Woman',
 'กำลังโหลดฉากชายแดน…':'Loading the frontier…','ยังไม่มีศัตรูในสนาม — รอครู่หนึ่งให้มันเดินเข้ามา':'Wait for enemies to enter the arena.',
 'แผงปิด · รอพ่อค้าควันทอง':'Stall closed · Wait for the merchant','ช่วยทัณฑ์และพ่อค้า':'Rescue Taan and the merchant',
 'ผ่านด่าน':'Gates cleared','ปีศาจลาดตระเวนที่ปราบ':'Patrols defeated',
 '⚠ ท่าไม้ตาย':'⚠ Special move','ลำดับถัดไป / Next':'Next','ยามา / Yama':'Yama','กำลังใจ':'Morale','ฝึก':'Training',
 'บัญชาการประสานยมทูตพิพากษา':'Team Judgment','บอสนรกเครือข่าย':'Boss · Cyber Hell','ยมทัต':'Yomathat','เหลียนกัง':'Lian Gang','เซเวอริน':'Severin','อาร์คอน-ศูนย์':'Archon-Zero','แม่ทัพปีศาจ':'Demon General',
 'ยมราชพี่ใหญ่ · พี่ชายของยมบาทน้อย · ผู้ตรวจการสาขาสุวรรณภูมิ':'Elder Lord of Death · Yama’s brother · Inspector of Suvarnabhumi',
 'แม่ทัพตรวนบูรพา · ผู้ตรวจการท้องถิ่นประจำสาขาบูรพา':'General of Chains · Eastern Inspector',
 'อัศวินบัญชีปัจฉิม · ผู้ตรวจการบัญชีประจำสาขาปัจฉิม':'Knight of the Ledger · Western Inspector',
 'จอมข้อมูลไซเบอร์ · ผู้ตรวจการระบบประจำนรกเครือข่าย':'Master of Data · Cyber Hell Inspector',
 'ยมบาทน้อย':'Young Yama','ทายาทพญายม':'Heir of Lord Yama',
}
const thai=/[ก-๛]/
Object.assign(words, {
 "นางวันทอง": "Wanthong",
 "ปานกลาง": "Moderate",
 "ผิดกาม : มีสามี 2 คน สุดท้ายเลือกไม่ได้จนทำให้ถูกประหาร": "Two husbands. Her refusal to choose led to her execution.",
 "เสียสละ เพื่อลูกชายทุกอย่าง ทั้งๆที่เจอเหตุร้ายและพลัดพรากหลายครั้ง": "She gave up everything for her son through hardship and separation.",
 "ซื่อสัตย์ต่อสามีทั้งสองตลอดมา": "She remained faithful to both husbands.",
 "“หม่อมฉันไม่เคยมีใจให้ใครนอกจากพี่ขุนแผนเลยเจ้าค่ะ”": "“I never loved anyone but Khun Phaen.”",
 "“ท่านดูบุญของหม่อมฉันด้วยเจ้าค่ะ หม่อมฉันซื่อสัตย์ต่อสามีทั้งสองตลอดมา”": "“Consider my good deeds. I was faithful to both husbands.”",
 "“เรื่องที่ผู้คนเดือดร้อนเพราะการแย่งชิงหม่อมฉัน หม่อมฉันรับเจ้าค่ะ ไม่ว่าหม่อมฉันตั้งใจหรือไม่”": "“I accept that the fighting over me hurt others, whether I meant it to or not.”",
 "“หม่อมฉันไม่ขอให้ท่านเมตตาเพราะหม่อมฉันเป็นหญิง หรือเพราะผู้คนเล่าเรื่องหม่อมฉันด้วยความสงสาร ขอเพียงให้ท่านเขียนความจริงลงหมาย”": "“I ask for no pity. All I ask is that you write the truth.”",
 "\"หม่อมฉันรู้ว่าหม่อมฉันผิดเจ้าค่ะ จะให้ผิดมากหรือน้อย หม่อมฉันขอฟังจากท่าน\"": "“I know I did wrong. I leave it to you to decide how much.”",
 "ช่วยเปิดความจริง": "Reveal the truth",
 "ผิดกาม": "Infidelity",
 "ใจเอนเอียงไปทั้งสองฝ่าย ไม่เลือกให้ชัดว่าจะอยู่กับใคร": "Torn between two men, she could not choose.",
 "เบียดเบียน": "Harm",
 "การแย่งชิงตัวนางก่อให้เกิดความบาดหมางและเดือดร้อนหลายครั้ง": "The fight over her caused repeated feuds.",
 "ถูกบังคับให้ไปอยู่เรือนขุนช้างหลังมีข่าวว่าขุนแผนตายในศึก โดยไม่มีโอกาสเลือกด้วยตนเอง · บรรเทาโทษ": "Forced into Khun Chang’s household after reports of Khun Phaen’s death · Mitigating",
 "นางนิ่งไปนาน แล้วพูดเบา ๆ ว่า \"...หม่อมฉันเสียดายเรือนหลังนั้นอยู่บ้างเจ้าค่ะ ท่านถามตรง ๆ หม่อมฉันก็ไม่กล้าโกหก\"": "After a long silence she whispers, “I did miss that house. You asked me plainly, so I cannot lie.”",
 "นิราเปิดข้อเท็จจริงในสำนวน — ถูกบังคับให้ไปอยู่เรือนขุนช้างหลังมีข่าวว่าขุนแผนตายในศึก โดยไม่มีโอกาสเลือกด้วยตนเอง": "Nira reveals that she was forced into Khun Chang’s home after reports of Khun Phaen’s death.",
 "หญิงชราผู้ถูกเรียกว่าหนูน้อยหมวกแดง": "Little Red Riding Hood",
 "ผมขาวรวบต่ำ ผ้าคลุมศีรษะสีแดงซีดซักจนบางจนเห็นเส้นด้าย ถือตะกร้าหวายใบเก่าไว้ในอ้อมแขนทั้งที่ก้นตะกร้าว่างเปล่า": "White hair tied low under a faded red hood.",
 "ส่งเสบียงฤดูหนาวไปถึงบ้านหลังสุดท้ายของหมู่บ้านทุกปีไม่ขาดสี่สิบปี": "She took winter supplies to every house in the village.",
 "อ้างว่าไม่เคยล่าหมาป่าตัวใดที่ไม่ได้เข้ามาทำร้ายคน": "She claims she only hunted wolves that attacked people.",
 "“ฉันไม่เคยล่าตัวที่ไม่ได้ทำร้ายใคร”": "“I never hunted a wolf that harmed no one.”",
 "“ท่านดูบุญของฉันด้วย ฉันล่าแต่ตัวที่เป็นอันตราย”": "“Remember the good I did. I only hunted dangerous ones.”",
 "“เรื่องตั้งค่าหัวและนำคนออกล่า ฉันยอมรับ ฉันเป็นคนสั่งเอง ไม่ใช่ใครอื่น”": "“Yes, I set the bounty and led the hunt.”",
 "“ฉันเก็บลูกหมาป่าตัวหนึ่งไปเลี้ยงในโรงนา ฉันไม่เคยบอกใคร”": "“I raised a wolf cub in my barn. I never told anyone.”",
 "\"ฉันแค่ปกป้องหมู่บ้าน ไม่มีใครในนั้นต้องกลัวป่าอีกเพราะฉัน\"": "“I was protecting my village. No one feared the forest again.”",
 "ฆ่า/ทำร้าย": "Violence",
 "นำชาวบ้านออกล่าหมาป่าในป่าฝั่งตะวันตกเกือบสามสิบปี ล่าได้กว่าสี่สิบตัว": "Led wolf hunts in the western forest for almost thirty years.",
 "มัวเมา": "Excess",
 "ตั้งค่าหัวหมาป่าทุกตัวที่เข้าใกล้หมู่บ้าน แม้ตัวที่เพียงหลงทาง": "Offered a bounty for every wolf near the village, even harmless ones.",
 "ในวัยเด็ก หมาป่าตัวหนึ่งหลอกให้เธอเดินออกนอกทางจนไปถึงบ้านยายช้า เธอกลัวและโทษตัวเองมาตลอดชีวิต · บรรเทาโทษ": "A wolf lured her off the path as a child · Mitigating",
 "\"...ฉันตั้งค่าหัวเอง ตัวที่หลงทางเข้ามาฉันก็ยังสั่งยิง เพราะทุกครั้งที่มองตาพวกมัน ฉันเห็นหมวกสีแดงของฉันอยู่ในนั้น\"": "“...I set the bounty. I even ordered them to shoot the strays.”",
 "นิราเปิดข้อเท็จจริงในสำนวน — ในวัยเด็ก หมาป่าตัวหนึ่งหลอกให้เธอเดินออกนอกทางจนไปถึงบ้านยายช้า เธอกลัวและโทษตัวเองมาตลอดชีวิต": "Nira reveals that a wolf lured her off the path as a child.",
 "ลิงเฒ่าแห่งเขาฮวยก๊วย": "Elder of Flower Fruit Mountain",
 "ขนหงอกทั้งตัว หลังโกงเล็กน้อย นั่งยอง ๆ กอดห่อผลท้อแห้งไว้แน่น สายตาสงบ ไม่เหมือนผู้ถูกเรียกมารับโทษ": "A grey, stooped monkey cradles a bundle of peaches.",
 "พาฝูงข้ามปีแล้งจัดจนหาน้ำเจอ ไม่มีลิงตัวใดในฝูงอดตาย": "He led the troop to water during a drought. None starved.",
 "ทุกครั้งที่ต้องหยิบผลไม้ในสวนชาวบ้าน วางผลท้อที่ดีที่สุดของฝูงไว้ตรงประตูสวนแทนเสมอ": "He left his best peaches in return for fruit he took.",
 "ไม่เคยแย่งอาหารจากลิงตัวเล็กในฝูง": "He never took food from the young.",
 "“ข้าเคยหยิบผลไม้จากสวนใต้เขาจริงท่าน ปีเดียวคือปีแล้งจัดที่ฝูงข้ากำลังจะหิวตาย แต่ข้าวางผลท้อที่ดีที่สุดไว้แทนทุกครั้ง”": "“I took fruit from the orchards only in the year of the drought.”",
 "“บัญชีว่าข้าลักซ้ำซาก ข้าไม่รู้ว่าซ้ำซากของท่านนับจากตรงไหน ข้านับได้แค่ปีเดียว”": "“The ledger says I stole repeatedly. How do you count that?”",
 "“ข้าจำได้แค่ว่าข้านอนหลับกลางวันอยู่หลังม่านน้ำ ตื่นมาก็ยืนอยู่หน้าศาลนี้แล้ว ไม่มีลิงตัวไหนมานั่งเฝ้าข้าเลยสักตัว”": "“I remember napping behind the waterfall. When I woke up...”",
 "“ข้าไม่ขออะไรจากศาลนี้ ขอแค่ให้ลิงตัวเล็กในฝูงรู้ว่าข้าไม่ได้ทิ้งพวกเขาไป”": "“I ask nothing of the court. I just want the little ones to know.”",
 "\"ข้าไม่ได้มาขอให้ใครช่วยหรอกท่าน แต่ข้ายังไม่ได้ลาฝูงเลย ข้านอนหลับอยู่หลังม่านน้ำแท้ ๆ\"": "“I did not come to ask for help. I never said goodbye.”",
 "ครูเกษียณผู้ถูกเขียนบัญชีทับ": "Retired teacher with an altered record",
 "ผมขาวหวีเรียบ แว่นกรอบดำ เสื้อเชิ้ตรีดเรียบแต่กระดุมเม็ดที่สองหลุด มือสั่นเล็กน้อยเวลาพูดถึงเบอร์โทรศัพท์": "Neatly combed white hair, black glasses and a pressed shirt.",
 "สอนหนังสือเด็กโดยไม่เก็บค่าเล่าเรียนจากบ้านที่ยากจนสามสิบปี": "He taught poor children free of charge.",
 "อ้างว่าไม่เคยเชื่อคนแปลกหน้าทางโทรศัพท์เลยในชีวิต": "He claims he never trusted a stranger on the phone.",
 "“ผมไม่เคยปลอมลายมือชื่อใครทั้งนั้น”": "“I never forged anyone’s signature.”",
 "“ท่านดูบุญของผมด้วย ผมไม่เคยเชื่อคนแปลกหน้าทางโทรศัพท์เลย”": "“Consider my good deeds. I never trusted strangers on the phone.”",
 "“เรื่องโอนเงินสี่แสนบาทผมยอมรับ ผมกดเอง”": "“I transferred the 400,000 baht myself.”",
 "“ผมไม่เคยกู้เงินใครและไม่เคยเซ็นเอกสารอะไรเพิ่ม”": "“I never took out a loan or signed any other papers.”",
 "\"ผมสอนเด็กมาทั้งชีวิตว่าอย่าเชื่อเสียงที่เร่งให้รีบ แต่คืนนั้นเสียงมันเหมือนลูกสาวผมไม่มีผิด\"": "“I taught children all my life to beware of voices telling them to hurry.”",
 "ฉ้อโกง": "Fraud",
 "ตามบัญชี โอนเงินบำนาญสี่แสนบาทออกจากบัญชีตัวเองในวันเดียว ไปยังบัญชีคนแปลกหน้าสามบัญชี": "Transferred 400,000 baht of his pension from his own account.",
 "ตามบรรทัดที่ถูกแก้ภายหลัง ปลอมเอกสารลายมือชื่อญาติเพื่อกู้เงินเพิ่ม": "A later entry accuses him of forging a relative’s signature.",
 "บรรทัดปลอมลายมือชื่อญาติ ไม่มีวันที่ในหน้าบัญชี และมีรหัส [PHANTOM-404] ท้ายหน้า เขียนด้วยหมึกที่ไม่มีในหอทะเบียนโซน 4 · บรรเทาโทษ": "The entry alleging forgery has no date · Mitigating",
 "\"...ผมเขียนลายมือแบบนั้นไม่ได้ นิ้วผมสั่นตั้งแต่ห้าปีก่อน ใครก็รู้\"": "“...I cannot write like that. My fingers have trembled for five years.”",
 "นิราเปิดข้อเท็จจริงในสำนวน — บรรทัดปลอมลายมือชื่อญาติ ไม่มีวันที่ในหน้าบัญชี และมีรหัส [PHANTOM-404] ท้ายหน้า เขียนด้วยหมึกที่ไม่มีในหอทะเบียนโซน 4": "Nira reveals that the entry alleging forgery has no date.",
 "ภารกิจที่กำลังทำ": "Active quests",
 "ข้าวสารที่ขาด": "The Missing Rice",
 "คุยกับดำ เพื่อเรียกสำนวน “ชายชราในค่ายพักพิง” เข้าคิว": "Talk to Dam to summon the old man from the shelter.",
 "ดูภารกิจทั้งหมด": "View all quests",
 "สมุดเล่มที่ยังไม่ปิด": "The Unfinished Ledger",
 "นิรา: \"ท่านคะ ดิฉันมีเรื่องค้างใจอยู่เรื่องหนึ่งค่ะ สมัยเป็นเสมียนฝ่ายคัดกรรม ดิฉันจดไว้ในสมุดส่วนตัวว่ามีแฟ้มสองเล่มที่เลขสลับกัน ทำให้คนที่ควรถูกเรียกลงมาพิจารณากลับได้ขึ้นสวรรค์ไปแล้ว\"": "Nira: “Something has been troubling me. As a clerk I recorded two files whose numbers were switched. A soul who should have stood trial went to Heaven instead.”",
 "นิรา: \"ดิฉันไม่อยากให้ท่านเสียเวลามากนะคะ ขอท่านแวะฟังรายละเอียดที่ช่องรับแฟ้มสักครั้งได้ไหมคะ\"": "Nira: “Could you stop by the records desk? I can explain everything there.”",
 "รับภารกิจ": "Accept quest",
 "รายการภารกิจ": "Quest list",
 "ปิด": "Close",
 "คุยกับนิรา เพื่อเรียกสำนวน “แพทย์ประจำบ้านผู้เซ็นใบสั่งยา” เข้าคิว": "Talk to Nira to summon the resident who signed the prescription.",
 "รับภารกิจ “สมุดเล่มที่ยังไม่ปิด” แล้ว": "Quest accepted · The Unfinished Ledger",
 "นิรา: \"สองแฟ้มนั้นเลข 0417 กับ 0471 ค่ะ คนเขียนแฟ้มต้นทางคือเพื่อนร่วมโต๊ะเก่าของดิฉัน เขาเขียนเลข 4 กับ 7 ใกล้กันจนแยกไม่ออก ดิฉันเตือนเขาถึงสามครั้ง ไม่ใช่เพราะเขาไม่ฟังนะคะ แต่ไม่มีใครเปิดอ่านรายงานของดิฉันจนจบ\"": "Nira: “The files were 0417 and 0471. My old colleague wrote his fours and sevens almost alike. I flagged it three times, but nobody read my reports to the end.”",
 "นิรา: \"คนที่ควรลงมาตามเลขนั้นไม่เคยมาถึงโต๊ะท่านเลยค่ะ ขอท่านเรียกสำนวน “แพทย์ประจำบ้านผู้เซ็นใบสั่งยา” กลับมาจากประตูสวรรค์เข้าคิวได้ไหมคะ\"": "Nira: “That soul never reached your desk. Could you recall the resident who signed the prescription from Heaven’s Gate for trial?”",
 "คุย · ดำเนินภารกิจ": "Talk to continue",
 "ดำยื่นจดหมายซองหนาให้ท่าน ข้างในเป็นเรื่องที่เขาไม่กล้าพูดออกมา": "Dam hands you a thick envelope. Inside is something he could not say aloud.",
 "จดหมาย (ดำ): \"ถึงท่านครับ ผมดำเอง ผมไม่ค่อยเขียนหนังสือ มีเรื่องเดียวที่อยากบอก เมื่อวานมีลุงคนหนึ่งมาถึงคิวพิจารณา ผมจำหน้าลุงได้ แต่ไม่กล้าเข้าใกล้ ขอผมยืนอยู่ข้างท่านตอนลุงมาถึงได้ไหมครับ\"": "Letter from Dam: “I rarely write, sir. Yesterday I saw an old man in the trial queue. I knew his face but could not bring myself to approach him. May I stand beside you when his turn comes?”",
 "รับภารกิจ “ข้าวสารที่ขาด” แล้ว": "Quest accepted · The Missing Rice",
 "ดำ: \"ผมไม่ได้หลับสนิทมานานแล้วครับ ไม่ได้พูดเล่นนะ เพราะเรื่องที่จะเล่านี่แหละ\"": "Dam: “I haven’t slept well in ages. I mean it. What I’m about to tell you is why.”",
 "ดำ: \"ลุงที่จะมาเคยอยู่ค่ายพักพิงน้ำท่วมที่ผมไปขนข้าวสารให้ ตอนนั้นผมแอบหักข้าวสารไปขายหลายกระสอบ ลุงอาจเป็นหนึ่งในคนที่ต้องอดข้าว ผมไม่รู้ว่าลุงรู้เรื่องนี้หรือเปล่าครับ\"": "Dam: “He was at the flood shelter where I delivered rice. I sold a few sacks on the side. He might have gone hungry because of me. I don’t know if he knows.”",
 "เลี้ยงหมาจรมาทั้งชีวิต 14 ตัว": "Took in fourteen stray dogs over his lifetime.",
 "ช่วยงานศพคนในหมู่บ้านไม่เคยเว้นสักงาน": "Helped at every funeral in the village.",
 "เมาแล้วขับ แต่รอดมาได้ทุกครั้ง": "Drove drunk and got away with it every time.",
 "โกงที่ดินที่ญาติยกให้วัด": "Stole land his relatives had donated to a temple.",
 "ข้ออ้างของเขา — เลือกข้อที่ขัดกับสำนวน": "His claims — choose one that contradicts the record",
 "““โกงที่ดินที่ญาติยกให้วัด” หรือครับ ชื่อเป็นชื่อผมจริง แต่เรื่องที่ต่อท้ายนั่นไม่ใช่”": "“Stealing temple land? That is my name, but the story is not mine.”",
 "“ท่านดูบุญของผมด้วยนะครับ — ช่วยงานศพคนในหมู่บ้านไม่เคยเว้นสักงาน”": "“Remember the good I did. I helped at every funeral in the village.”",
 "“จำช่วงหัวค่ำได้ดีทีเดียว ท่านเริ่มถามจากตรงนั้นก่อนได้ไหม”": "“I remember that evening well. Could we start there?”",
 "“ที่เล่าไปเมื่อครู่เป็นส่วนที่ผมจำได้ ส่วนที่เหลือ… ขอคิดก่อน”": "“That is all I remember. Give me a moment to think.”",
 "\"ผมคืนเขาไปหมดแล้วนะครับ\" — เรื่องโกงที่ดินที่ญาติยกให้วัด": "“I gave it all back.” — On the stolen temple land",
 "\"เลี้ยงหมาจรมาทั้งชีวิต 14 ตัว\" (เขาอ้างเอง ยังไม่มีใครยืนยัน)": "“Took in fourteen stray dogs.” (Unverified)",
 "\"ช่วยงานศพคนในหมู่บ้านไม่เคยเว้นสักงาน\" (เขาอ้างเอง ยังไม่มีใครยืนยัน)": "“Helped at every village funeral.” (Unverified)",
 "นิราเปิดข้อเท็จจริงในสำนวน — โกงที่ดินที่ญาติยกให้วัด": "Nira reveals the theft of the land donated to the temple.",
 "ฉ้อโกง / มัวเมา": "Fraud / Excess",
 "ฆ่า/ทำร้าย / วจีทุจริต": "Violence / False speech",
 "อกตัญญู": "Ingratitude",
 "ไม่ใช้ลงทัณฑ์": "No punishment",
 "ว่ากล่าว": "Warning",
 "เบา": "Light",
 "หนัก": "Severe",
 "มหันต์": "Extreme",
 "นิราเปิดรายการกรรมชั้นแรก — ": "Nira opens the file — ",
 "ภารกิจ · ": "Quest · "
})
const keys=Object.keys(words).sort((a,b)=>b.length-a.length)
function translate(text){
 if(!thai.test(text))return text
 let s=text.replace(/รอบ (\d+) \/ Turn/g,'Turn $1').replace(/อีก (\d+) เทิร์นยามา/g,'$1 Yama turns left').replace(/บอสโซน/g,'Boss · โซน')
 for(const k of keys)if(s.includes(k))s=s.replaceAll(k,words[k])
 return thai.test(s)?text:s
}
window.thaiCanvas=new Set()
for(const method of ['fillText','strokeText','measureText']){
 const original=CanvasRenderingContext2D.prototype[method]
 CanvasRenderingContext2D.prototype[method]=function(text,...rest){
  let value=translate(text)
  if(thai.test(value)){
   if(value.includes(': "'))value='' // incidental chatter in town
   else thaiCanvas.add(value)
  }
  return original.call(this,value,...rest)
 }
}
window.localizeFrame=()=>{
 const talk=document.querySelector('.tk-text')
 if(talk?.textContent.startsWith('ผมดำ')){
  const shown=talk.querySelector('.tk-shown'),rest=talk.querySelector('.tk-rest')
  const line='I’m Dam. I’ll do whatever you ask, as long as I get some sleep.'
  const end=Math.round(line.length*shown.textContent.length/talk.textContent.length)
  shown.textContent=line.slice(0,end)
  rest.textContent=line.slice(end)
 }
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT)
 let t
 while(t=walker.nextNode()){
  if(!thai.test(t.data)||!t.parentElement.getClientRects().length)continue
  const s=translate(t.data)
  if(t.data!==s)t.data=s
 }
 const lines=document.body.innerText.split('\n').filter(t=>thai.test(t))
 const canvas=[...thaiCanvas];thaiCanvas.clear()
 return {lines,canvas}
}
