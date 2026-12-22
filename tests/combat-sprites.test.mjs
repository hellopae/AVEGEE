import './helpers/old-town.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {poseFrame,bossSpriteKey} from '../src/combat-sprites.js';
import {townContains} from '../src/town-layout.js?v=k1d';
const records=JSON.parse(readFileSync(new URL('../img/combat-animation-v1/manifest.json',import.meta.url))).sprites;
test('each fighting crew/guard has attack and hurt art; Nira is non-combat',()=>{
 for(const z of ['th','asia','west','cyberhell']){
  for(const id of ['dam','taan','plerng','boon','kan','guard']){
   const r=records[`crew:${z}:${id}`];assert.ok(r,z+id);assert.equal(r.modes.attack.frames.length,6);assert.equal(r.modes.hurt.frames.length,2);assert.equal(records[`crew:${z}:${id}:idle`].modes.idle.frames.length,4);
  }
  for(const kind of ['hero-boss','zone-boss','boss-frontier','boss-tester','leader-possessed']){const b=records[`boss:${z}:${kind}`];for(const mode of ['idle','attack','hurt'])assert.ok(b.modes[mode].frames.length>1);}
  assert.equal(records[`crew:${z}:nira`],undefined);assert.ok(records['nira:'+z].modes.idle);
  assert.equal(records['yama:'+z].modes.hurt.frames.length,4);
 }
});
test('frame timing holds recovery at end of hit/attack and loops idle naturally',()=>{
 assert.equal(poseFrame(0,[6,7],[160,260]),6);
 assert.equal(poseFrame(200,[6,7],[160,260]),7);
 assert.equal(poseFrame(9999,[6,7],[160,260]),7);
 assert.equal(poseFrame(450,[0,1],[200,200],true),0);
});
test('every crop fits the declared atlas and source ships with fixed feet geometry',()=>{
 for(const [key,r]of Object.entries(records)){
  assert.ok(existsSync(new URL('../'+r.src,import.meta.url)),key);
  assert.ok(r.bodyHeight>0&&r.anchor[0]>0&&r.anchor[1]<r.frameHeight,key);
  for(const a of Object.values(r.modes)){
   assert.equal(a.frames.length,a.durations.length,key);
   for(const f of a.frames)assert.ok(f>=0&&f<r.cols*r.rows,key+':'+f);
  }
 }
});
test('boss lookup keeps home identity including possessed rulers and excludes minions',()=>{
 assert.equal(bossSpriteKey('img/West/hero-boss-west-v2.webp','th'),'boss:west:hero-boss');
 assert.equal(bossSpriteKey('img/leader-asia-possessed.webp','cyberhell'),'boss:asia:leader-possessed');
 assert.equal(bossSpriteKey('img/zone-boss.webp','asia'),'boss:asia:zone-boss');
 assert.equal(bossSpriteKey('img/mob-vampire.webp','west'),null);
});
test('the cliff stays solid outside the new painted stairs',()=>{
 for(const [x,y]of [[1400,980],[1400,1100],[1200,1140]])assert.equal(townContains(x,y),false,`${x},${y}`);
});

test('new lava stairs and lower landing are continuously walkable, without walking through an overlay tree',()=>{
 for(const [a,b] of [[[1060,1000],[1110,1090]],[[1110,1090],[1460,1000]]])for(let i=0;i<=24;i++){const t=i/24,x=a[0]*(1-t)+b[0]*t,y=a[1]*(1-t)+b[1]*t;assert.equal(townContains(x,y),true,`${x},${y}`);}
});

// ---- FA2: enemy pose keys / modes (src/foe-combat.js) ----
import {poseRecord} from '../src/combat-sprites.js';
import {foeCombatKeys,foeModeChain,resolveFoePose,foePoseFace,foeContactMs} from '../src/foe-combat.js';
import {foeAtlasFace} from '../src/battle-facing.js';
/** the real manifest + record borrowed from a crew sheet for an enemy that has no drawing yet (test only - the real manifest is not touched) */
const legacy=Object.fromEntries(Object.entries(records).filter(([,r])=>!/^img\/foe-combat-v1\//.test(r.src)&&!/^img\/boss-combat-v1\/[^/]+\/[^/]+-(group|heavy|ko)\.webp$/.test(r.src)));   // the manifest as it was before the FA sheets were registered (those are tested for real in fa2-foe-combat-register.test.mjs)
const OLD_FOE_KO=['foe:mob-bot-cyberhell:ko','foe:mob-bug-cyberhell:ko','foe:mob-cyber-brute-cyberhell:ko','foe:mob-cyber-guard-cyberhell:ko','foe:mob-cyber-lancer-cyberhell:ko','foe:mob-gaki-asia:ko','foe:mob-hitodama-asia:ko','foe:mob-kasha-asia:ko','foe:mob-krahang:ko','foe:mob-nukekubi-asia:ko','foe:mob-pop:ko','foe:mob-pret2:ko','foe:mob-pret:ko','foe:mob-skeleton-west:ko','foe:mob-tanee:ko','foe:mob-werewolf:ko','foe:mob-worm-cyberhell:ko'];   // the 17 single-picture enemy KOs that existed before FA2 (a many-frame fall may replace one of them: same key)
const borrowed=(key,mode,from='crew:th:taan',extra={})=>{const r=structuredClone(records[from]),m=r.modes[mode==='ko'?'attack':mode]||Object.values(r.modes)[0];return {[key]:{...r,modes:{[mode]:{...m,...extra}}}};};
test('FA2: an enemy gets a key from its STANDING picture: boss, hypnotised crew, then foe:<stem> (mobs, souls, event bosses)',()=>{
 assert.deepEqual(foeCombatKeys('img/zone-boss-v2.webp','th'),['boss:th:zone-boss','foe:zone-boss']);
 assert.deepEqual(foeCombatKeys('img/mob-pret.webp?v=1','th'),['foe:mob-pret']);
 assert.deepEqual(foeCombatKeys('img/Asia/mob-gaki-asia.webp','asia'),['foe:mob-gaki-asia']);
 assert.deepEqual(foeCombatKeys('img/souls-named/soul-pol-v2.webp','th'),['foe:soul-pol']);
 assert.deepEqual(foeCombatKeys('img/Thai/spirit-worker-th-v3.webp','th'),['foe:spirit-worker-th']);
 assert.deepEqual(foeCombatKeys('img/z1-events/boss-hanuman-th.webp','th'),['foe:boss-hanuman-th']);
 assert.deepEqual(foeCombatKeys('img/West/crew-dam-west.webp','west',true),['crew:west:dam','foe:crew-dam-west'],'a hypnotised teammate: his own atlas first');
 assert.deepEqual(foeCombatKeys('img/West/crew-dam-west.webp','west',false),['foe:crew-dam-west'],'not marked controlled: as before');
 assert.deepEqual(foeCombatKeys('',"th"),[]);
});
test('FA2: record lookup per mode: <key>:<mode> first, then the shared sheet <key>',()=>{
 const cat={'foe:a:heavy':{modes:{heavy:{}}},'foe:a':{modes:{attack:{}}}};
 assert.equal(poseRecord(cat,'foe:a','heavy'),cat['foe:a:heavy']);assert.equal(poseRecord(cat,'foe:a','attack'),cat['foe:a']);assert.equal(poseRecord(null,'foe:a','attack'),null);
});
test('FA2: mode chain: ko > hurt > skill pose > group > heavy > attack > idle; a missing sheet falls back to the next',()=>{
 assert.deepEqual(foeModeChain({down:true,struck:true,attacking:true}),['ko']);
 assert.deepEqual(foeModeChain({struck:true,attacking:true}),['hurt','idle']);
 assert.deepEqual(foeModeChain({}),['idle']);
 assert.deepEqual(foeModeChain({attacking:true}),['attack','idle']);
 assert.deepEqual(foeModeChain({attacking:true,skill:{id:'wailSwarm',kind:'groupHit',phase:'use'},ultimate:{skill:'wailSwarm',noCard:true}}),['wailSwarm','group','attack','idle']);
 assert.deepEqual(foeModeChain({attacking:true,skill:{id:'frenzyBlow',kind:'heavyHit',phase:'use'},ultimate:null}),['frenzyBlow','heavy','attack','idle'],'heavyHit makes no b.ultimate - it is still the heavy pose');
 assert.deepEqual(foeModeChain({attacking:true,skill:{id:'frenzyBlow',kind:'heavyHit',phase:'warn'},ultimate:null}),['attack','idle'],'a WARNING turn strikes as usual');
 assert.deepEqual(foeModeChain({attacking:true,skill:null,ultimate:{name:'old rhythm'}}),['group','attack','idle'],'an unwarned boss ultimate (no skill id) hits the whole team');
 assert.deepEqual(foeModeChain({attacking:true,skill:{id:'summon1',kind:'summon',phase:'use'},ultimate:null}),['summon1','attack','idle'],'a summon / heal is no group or heavy blow');
});
test('FA2: resolveFoePose picks the first drawn mode; heavy / group fall back to attack; no sheet at all = null (old behaviour)',()=>{
 const keys=['boss:th:zone-boss','foe:zone-boss'];
 assert.equal(resolveFoePose(legacy,keys,['group','attack'])?.mode,'attack','no group sheet yet: the boss keeps its old attack');
 const cat={...legacy,...borrowed('boss:th:zone-boss:group','group','boss:th:zone-boss')};
 const g=resolveFoePose(cat,keys,['group','attack']);assert.deepEqual([g.key,g.mode],['boss:th:zone-boss','group']);
 assert.equal(resolveFoePose(cat,keys,['heavy','attack'])?.mode,'attack');
 assert.equal(resolveFoePose(legacy,['foe:mob-pret'],['group','heavy','attack','idle']),null,'a mob with no drawn sheet: null -> the standing picture lunges like before');
 assert.equal(resolveFoePose(null,keys,['attack']),null);
 const mobCat=borrowed('foe:mob-pret:attack','attack');
 assert.equal(resolveFoePose(mobCat,['foe:mob-pret'],['group','heavy','attack','idle']).mode,'attack','only an attack sheet drawn: heavy and group fall back to it');
 const wrong=borrowed('foe:mob-pret:heavy','attack');
 assert.equal(resolveFoePose({...mobCat,...wrong},['foe:mob-pret'],['heavy','attack']).mode,'attack','a record filed as :heavy that holds no heavy mode does not count');
 const h2=borrowed('foe:mob-pret:heavy','heavy','crew:th:taan');assert.equal(resolveFoePose({...mobCat,...h2},['foe:mob-pret'],['heavy','attack']).mode,'heavy');
});
test('FA2: KO: the new <key>:ko and the 17 old foe:<stem>:ko pictures are both found; a boss can have one',()=>{
 const old=OLD_FOE_KO;assert.equal(old.length,17);
 for(const k of old){assert.ok(records[k],k+' is still registered');const stem=k.slice(4,-3);const pick=resolveFoePose(records,[`foe:${stem}`],['ko']);assert.deepEqual([pick?.key,pick?.mode],[`foe:${stem}`,'ko'],k);}
 const cat={...legacy,...borrowed('boss:th:zone-boss:ko','ko','boss:th:zone-boss')};
 assert.equal(resolveFoePose(cat,foeCombatKeys('img/zone-boss-v2.webp','th'),['ko'])?.key,'boss:th:zone-boss');
 assert.equal(resolveFoePose(legacy,foeCombatKeys('img/zone-boss-v2.webp','th'),['ko']),null,'no boss KO drawn yet: the fade-and-sink stays');
});
test('FA2: facing: a new enemy sheet is drawn facing left (1); a borrowed crew sheet is mirrored (-1); a record can say face',()=>{
 assert.equal(foePoseFace({key:'foe:mob-pret',mode:'attack',rec:{}},foeAtlasFace),1);
 assert.equal(foePoseFace({key:'crew:west:dam',mode:'attack',rec:{}},foeAtlasFace),-1);
 assert.equal(foePoseFace({key:'foe:mob-pret',mode:'attack',rec:{face:-1}},foeAtlasFace),-1);
 assert.equal(foePoseFace({key:'foe:mob-pret',mode:'ko',rec:{}},foeAtlasFace),1,'KO of a foe: as drawn (it was never mirrored)');
});
test('FA2: one contact number: a named contact frame is used as it is; unnamed records keep the old rules',()=>{
 const d=[100,90,100,120,100,140];
 assert.equal(poseContactMs(d),290,'old rule unchanged');assert.equal(strikeTime(d),410,'old rule unchanged');
 assert.equal(poseContactMs(d,4),410);assert.equal(strikeTime(d,4),410,'named frame 4: the picture, the effect and the camera all say 410');
 assert.equal(foeContactMs({modes:{attack:{durations:d,contact:4}}},'attack'),410);assert.equal(foeContactMs({modes:{attack:{durations:d}}},'attack'),null);
 assert.equal(poseContactMs([],2),0);assert.equal(strikeTime([],2),null);
 assert.equal(strikeTime([100,100],9),100,'a contact frame past the end is clamped to the last frame');
});
import {poseContactMs} from '../src/battle-fx-map.js';
import {strikeTime} from '../src/battle-camera.js';
