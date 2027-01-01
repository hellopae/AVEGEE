import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { ALL_CASES } from '../src/cases.js';
import { createGame } from '../src/game.js';
import { CASE_POSE_TYPES, SOUL_POSE_ASSETS, soulPoseForPress, soulPoseForScare, soulPoseAssets, genericSoulPose, parseSoulBase, soulCardForScare, soulCardScaredFile } from '../src/soul-poses.js';
import { SOUL_POSE_FILES, SOUL_CARD_FILES } from '../src/soul-pose-manifest.js';
import { pressReaction } from '../src/interrogation-ui.js';
import { readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { revisedImageUrl, zoneAssets } from '../src/asset-preload.js';
import {trialSoulNeedsMirror} from '../src/battle-facing.js';
import {imageMeta} from './helpers/image-meta.mjs';
const base = 'img/Thai/spirit-officer-th-v2.webp';
const pose = 'img/soul-poses/officer-th-caught-lie-v1.webp';
const soulFor = key => {
 const c = ALL_CASES.find(c=>c.k===key);
 return {case:key, presses:2, said:[], deeds:[...c.seen.map(d=>({...d,known:true})),...c.hidden.map(d=>({...d,known:false}))], merits:structuredClone(c.merits), lines:c.claims.map((l,i)=>({...l,i,used:false}))};
};
test('every named case has an explicit reviewed classification',()=>{
 assert.deepEqual(Object.keys(CASE_POSE_TYPES).sort(),ALL_CASES.map(c=>c.k).sort());
 for(const key of ['recruit','girl','boy','sergeant','hammer','healer'])assert.equal(CASE_POSE_TYPES[key],'necessity');
 for(const key of ['nurse','devaMonk','scapegoat','A5','A11','A13','A19'])assert.equal(CASE_POSE_TYPES[key],'other');
 assert.equal(CASE_POSE_TYPES.A1,'caught_lie','a denial still matters when mitigation exists');
});
test('caught lie selects a drawing before the existing press, without mutating justice or evidence',()=>{
 const g=createGame(), s=soulFor('pol'), before=structuredClone(s);
 assert.equal(soulPoseForPress(g,s,s.lines[0],base),pose);
 assert.deepEqual(s,before);
 const out=g.press(s,0);
 assert.ok(out.some(x=>x.kind==='truth'));
 assert.equal(soulPoseForPress(g,s,s.lines[0],base),null,'used line never triggers again');
 assert.equal(s.presses,1);
});
test('only unexposed fake boasts use the caught lie drawing',()=>{
 const g=createGame(),s=soulFor('gen'), l=s.lines.find(l=>l.kind==='boast');
 assert.equal(soulPoseForPress(g,s,l,base),pose);
 s.merits[0].exposed=true;assert.equal(soulPoseForPress(g,s,l,base),null);
 s.merits[0].exposed=false;s.merits[0].fake=false;assert.equal(soulPoseForPress(g,s,l,base),null);
});
test('no substitution for a solid line, exhausted press, return, an `other` case or another regional image',()=>{
 const g=createGame(),s=soulFor('pol');
 assert.equal(soulPoseForPress(g,s,s.lines.find(l=>l.kind==='solid'),base),null);
 for(const change of [{presses:0},{back:{}},{case:'nurse'},{case:'sergeant'}])assert.equal(soulPoseForPress(g,{...s,...change},s.lines[0],base),null);
 assert.equal(soulPoseForPress(g,s,s.lines[0],'img/Asia/spirit-officer-asia.webp'),null);
 const recruit=soulFor('recruit');
 assert.equal(soulPoseForPress(g,recruit,recruit.lines[0],'img/CyberHell/spirit-boy-cyberhell-v1.webp'),null,'no drawing for this slot yet; never another zone costume');
});
const ORIGINAL_DIR={th:'Thai',asia:'Asia',west:'West',cyberhell:'CyberHell'};
// Version 1 poses were drawn for v2 portraits, except the dedicated recruit and graduate.
const originalOf=path=>{
 if(/^img\/soul-poses\/soul-satori-father-long-(cry|scared)-v1\.webp$/.test(path))return 'img/z2-events/soul-satori-father-long.webp';
 const event=/^img\/soul-poses\/(soul-[a-z-]+-(th|asia|west|cyber))-(?:scared|cry)-v1\.webp$/.exec(path);
 if(event)return 'img/z'+({th:1,asia:2,west:3,cyber:4})[event[2]]+'-events/'+event[1]+'.webp';
 const named=/^img\/soul-poses\/(soul-[a-z]+)-(?:scared|cry)-v2\.webp$/.exec(path);
 if(named)return `img/${['soul-nurse','soul-deva'].includes(named[1]) ? '' : 'souls-named/'}${named[1]}-v2.webp`;
 const m=/^img\/soul-poses\/([a-z-]+)-(th|asia|west|cyberhell)-(?:scared|cry|caught-lie|necessity)-v(1|2|3)\.webp$/.exec(path);
 assert.ok(m,`bad pose file name: ${path}`);
 const [,archetype,zone,version]=m;
 const baseVersion=version==='3'||['graduate','recruit'].includes(archetype)?'3':'2';
 return `img/${ORIGINAL_DIR[zone]}/spirit-${archetype}-${zone}-v${baseVersion}.webp`;
};
test('registered assets exist, preserve canvas size and transparent image format',()=>{
 const pairs=[...Object.entries(SOUL_POSE_ASSETS).flatMap(([o,v])=>Object.values(v).map(p=>[o,p])),...[...SOUL_POSE_FILES].map(p=>[originalOf(p),p])];
 for(const [original,path] of pairs){
  assert.ok(existsSync(path),path);
  const a=readFileSync(original),b=readFileSync(path);
  const ma=imageMeta(a),mb=imageMeta(b);
  assert.equal(mb.format,ma.format);
  assert.deepEqual([mb.width,mb.height],[ma.width,ma.height],'canvas dimensions');
  assert.ok(mb.hasAlpha,'RGBA');
 }
});
test('preloading includes the pose alongside its original, including shared and fallback assets, once',()=>{
 for(const catalog of [{shared:[],zones:{th:[base]}},{shared:[base],zones:{th:[]}},{shared:[],zones:{th:[base],asia:[]}}]){
  const list=zoneAssets(catalog,'asia');
  assert.ok(list.includes(base));assert.equal(list.filter(x=>x===pose).length,1);
 }
 assert.deepEqual(soulPoseAssets('unknown'),[]);
});

const necessityPairs = [
 ['recruit','recruit','v3'], ['girl','girl','v2'], ['boy','boy','v2'],
 ['sergeant','officer','v2'], ['hammer','elder-woman','v2'], ['healer','worker','v2'],
];
const art2Pairs = [
 ['pol','officer'], ['gen','officer'], ['nun','woman'], ['novice','woman'],
 ['star','worker'], ['lord','business'], ['monk','cleric'], ['prophet','cleric'],
];
const art3Pairs = [
 ['orchard','woman'], ['trader','executive'], ['sister','clerk'],
 ['hunter','business'], ['gadget','business'], ['accountant','executive'], ['heir','executive'],
];
const art4Pairs = [
 ['A1','cleric'], ['A2','worker'], ['A3','officer'], ['A4','executive'],
 ['A6','executive'], ['A7','cleric'], ['A8','woman'], ['A9','business'],
];
const art5Pairs = [
 ['A10','business'], ['A12','woman'], ['A14','business'], ['A15','executive'],
 ['A16','clerk'], ['A17','business'], ['A18','business'], ['A20','business'],
];
test('ART4 and ART5 Asia cases select their regional drawing and preload it once without mutating evidence',()=>{
 for(const [key,name] of [...art4Pairs,...art5Pairs]){
  const g=createGame(),s=soulFor(key),l=s.lines.find(l=>l.kind==='deny');
  const original=`img/Asia/spirit-${name}-asia-v2.webp`;
  const expected=`img/soul-poses/${name}-asia-caught-lie-v1.webp`;
  const before=structuredClone(s);
  assert.ok(l,key);
  assert.equal(soulPoseForPress(g,s,l,original),expected,key);
  assert.deepEqual(s,before,'selection preserves evidence and justice');
  assert.equal(soulPoseForPress(g,s,{...l,used:true},original),null,key);
  assert.equal(soulPoseForPress(g,{...s,presses:0},l,original),null,key);
  assert.equal(soulPoseForPress(g,{...s,back:{}},l,original),null,key);
  assert.equal(soulPoseForPress(g,s,l,original.replace('/Asia/','/West/')),null,key);
  for(const catalog of [{shared:[original],zones:{asia:[]}},{shared:[],zones:{asia:[original,original]}},{shared:[],zones:{th:[original],asia:[]}}])
   assert.equal(zoneAssets(catalog,'asia').filter(src=>src===expected).length,1,key);
 }
 for(const key of ['A5','A11','A13','A19']){
  const s=soulFor(key),l=s.lines[0];
  for(const [,name] of [...art4Pairs,...art5Pairs])
   assert.equal(soulPoseForPress(createGame(),s,l,`img/Asia/spirit-${name}-asia-v2.webp`),null,key);
 }
});
test('ART2 and ART3 caught lie cases select their original-specific drawing without changing evidence',()=>{
 for(const [key,name] of [...art2Pairs,...art3Pairs]){
  const g=createGame(),s=soulFor(key),l=s.lines.find(l=>l.kind==='deny');
  const original=`img/Thai/spirit-${name}-th-v2.webp`;
  const expected=`img/soul-poses/${name}-th-caught-lie-v1.webp`;
  const before=structuredClone(s);
  assert.ok(l,key);
  assert.equal(soulPoseForPress(g,s,l,original),expected,key);
  assert.deepEqual(s,before,'selection preserves evidence and justice');
  assert.equal(soulPoseForPress(g,s,{...l,used:true},original),null,key);
  assert.equal(soulPoseForPress(g,s,l,original.replace('/Thai/','/Asia/')),null,key);
  for(const catalog of [{shared:[original],zones:{th:[]}},{shared:[],zones:{th:[original,original]}},{shared:[],zones:{th:[original],asia:[]}}])
   assert.equal(zoneAssets(catalog,'asia').filter(src=>src===expected).length,1,key);
 }
});
test('all six necessity cases select only an unused plea revealing unknown mitigation',()=>{
 for(const [key,name,version] of necessityPairs){
  const g=createGame(),s=soulFor(key),l=s.lines.find(l=>l.kind==='plea');
  const original=`img/Thai/spirit-${name}-th-${version}.webp`;
  const expected=`img/soul-poses/${name}-th-necessity-v1.webp`;
  const before=structuredClone(s);
  assert.equal(soulPoseForPress(g,s,l,original),expected,key);
  assert.deepEqual(s,before,'selection must not change evidence or justice');
  for(const change of [{presses:0},{back:{}},{case:'nurse'}])
   assert.equal(soulPoseForPress(g,{...s,...change},l,original),null,key);
  assert.equal(soulPoseForPress(g,s,{...l,used:true},original),null,key);
  assert.equal(soulPoseForPress(g,s,{...l,kind:'deny'},original),null,key);
  const out=g.press(s,l.i);
  assert.ok(out.some(x=>x.kind==='truth'||x.kind==='confession'),key);
  assert.equal(soulPoseForPress(g,s,l,original),null,'used plea');
  const known=soulFor(key); known.deeds.forEach(d=>{d.known=true;});
  assert.equal(soulPoseForPress(g,known,known.lines.find(l=>l.kind==='plea'),original),null,'already known mitigation');
 }
});
test('every necessity drawing preloads exactly once for shared, own and regional fallback catalogs',()=>{
 for(const [,name,version] of necessityPairs){
  const original=`img/Thai/spirit-${name}-th-${version}.webp`;
  const expected=`img/soul-poses/${name}-th-necessity-v1.webp`;
  for(const catalog of [{shared:[original],zones:{th:[]}},{shared:[],zones:{th:[original,original]}},{shared:[],zones:{th:[original],asia:[]}}]){
   const list=zoneAssets(catalog,'asia');
   assert.equal(list.filter(x=>x===expected).length,1,expected);
  }
 }
});

test('the pose manifest matches the files on disk (run node scripts/soul-pose-manifest.mjs after adding a drawing)',()=>{
 execFileSync('node',['scripts/soul-pose-manifest.mjs','--check']);
 assert.deepEqual([...SOUL_POSE_FILES].sort(),readdirSync('img/soul-poses').filter(f=>f.endsWith('.webp')).sort().map(f=>`img/soul-poses/${f}`));
});
test('base path parsing needs the matching folder, zone and a version',()=>{
 assert.deepEqual(parseSoulBase('img/Thai/spirit-officer-th-v2.webp'),{archetype:'officer',zone:'th'});
 assert.deepEqual(parseSoulBase('img/West/spirit-elder-woman-west-v2.webp'),{archetype:'elder-woman',zone:'west'});
 assert.deepEqual(parseSoulBase('img/CyberHell/spirit-business-cyberhell-v2.webp'),{archetype:'business',zone:'cyberhell'});
 for(const bad of ['img/Asia/spirit-officer-th-v2.webp','img/Asia/spirit-officer-asia.webp','img/spirit7.webp','',null,undefined])assert.equal(parseSoulBase(bad),null,String(bad));
});
// A slot is filled by: the new -scared/-cry file, else the old caught-lie / necessity drawing (alias), else nothing (the CSS effect stays). Never another zone's costume.
const withFiles=(files,fn)=>{for(const f of files)SOUL_POSE_FILES.add(f);try{fn()}finally{for(const f of files)SOUL_POSE_FILES.delete(f)}};
test('alias then own file then nothing, per archetype and zone, never another zone',()=>{
 const th='img/Thai/spirit-officer-th-v2.webp', cyber='img/CyberHell/spirit-boy-cyberhell-v1.webp', asia='img/Asia/spirit-worker-asia-v2.webp';
 assert.equal(genericSoulPose(th,'scared'),'img/soul-poses/officer-th-caught-lie-v1.webp','alias');
 assert.equal(genericSoulPose(th,'cry'),'img/soul-poses/officer-th-necessity-v1.webp','alias');
 assert.equal(genericSoulPose(asia,'scared'),'img/soul-poses/worker-asia-caught-lie-v1.webp');
 assert.equal(genericSoulPose(asia,'cry'),'img/soul-poses/worker-asia-cry-v1.webp','own cry file');
 assert.equal(genericSoulPose(cyber,'scared'),null);assert.equal(genericSoulPose(cyber,'cry'),null);
 const own='img/soul-poses/officer-th-scared-v1.webp',cyberOwn='img/soul-poses/boy-cyberhell-scared-v1.webp';
 withFiles([own,cyberOwn],()=>{
  assert.equal(genericSoulPose(th,'scared'),own,'a new file wins over the alias');
  assert.equal(genericSoulPose(cyber,'scared'),cyberOwn);
  assert.equal(genericSoulPose('img/CyberHell/spirit-cleric-cyberhell-v2.webp','scared'),null,'a West cleric file never serves CyberHell');
  assert.ok(soulPoseAssets(cyber).includes(cyberOwn),'preloaded');
 });
 assert.equal(genericSoulPose(cyber,'scared'),null,'file gone -> back to nothing');
 assert.deepEqual(soulPoseAssets(cyber),[],'nothing to preload, nothing requested');
});
const randomSoul=(key,extra={})=>({...soulFor(key),case:undefined,...extra});
test('random souls: deny / fake boast -> scared, plea that opens mitigation -> cry, solid or spent -> nothing',()=>{
 const g=createGame(), th='img/Thai/spirit-officer-th-v2.webp';
 const s=randomSoul('pol');
 const deny=s.lines.find(l=>l.kind==='deny'), before=structuredClone(s);
 assert.equal(pressReaction(g,s,deny),'fear');
 assert.equal(soulPoseForPress(g,s,deny,th),'img/soul-poses/officer-th-caught-lie-v1.webp');
 assert.deepEqual(s,before,'selection does not touch evidence');
 assert.equal(soulPoseForPress(g,s,s.lines.find(l=>l.kind==='solid'),th),null);
 for(const change of [{presses:0},{back:{}}])assert.equal(soulPoseForPress(g,{...s,...change},deny,th),null);
 assert.equal(soulPoseForPress(g,s,{...deny,used:true},th),null);
 assert.equal(soulPoseForPress(g,s,deny,'img/Thai/spirit-officer-th.webp'),null,'unknown base');
 const hard=randomSoul('sergeant'), plea=hard.lines.find(l=>l.kind==='plea');
 assert.equal(pressReaction(g,hard,plea),'relief');
 assert.equal(soulPoseForPress(g,hard,plea,th),'img/soul-poses/officer-th-necessity-v1.webp');
 assert.equal(soulPoseForPress(g,hard,plea,'img/CyberHell/spirit-boy-cyberhell-v2.webp'),'img/soul-poses/boy-cyberhell-cry-v2.webp');
 const gen=randomSoul('gen'), boast=gen.lines.find(l=>l.kind==='boast');
 assert.equal(soulPoseForPress(g,gen,boast,th),'img/soul-poses/officer-th-caught-lie-v1.webp');
 gen.merits[0].exposed=true;assert.equal(soulPoseForPress(g,gen,boast,th),null,'exposed boast');
});
test('named case without its own file takes the generic drawing; `other` never does',()=>{
 const g=createGame(), west='img/CyberHell/spirit-boy-cyberhell-v1.webp', file='img/soul-poses/boy-cyberhell-scared-v1.webp', cry='img/soul-poses/boy-cyberhell-cry-v1.webp';
 const pol=soulFor('pol'), sergeant=soulFor('sergeant'), nurse=soulFor('nurse');
 assert.equal(soulPoseForPress(g,pol,pol.lines.find(l=>l.kind==='deny'),west),null);
 withFiles([file,cry],()=>{
  assert.equal(soulPoseForPress(g,pol,pol.lines.find(l=>l.kind==='deny'),west),file);
  assert.equal(soulPoseForPress(g,sergeant,sergeant.lines.find(l=>l.kind==='plea'),west),cry);
  assert.equal(soulPoseForPress(g,sergeant,sergeant.lines.find(l=>l.kind==='deny')||{kind:'deny',used:false},west),null,'necessity cases use cry on a plea only');
  assert.equal(soulPoseForPress(g,nurse,nurse.lines[0],west),null);
  assert.equal(soulPoseForScare(nurse,west),null);
 });
});
test('mirror / hypnosis and a beaten soul use the scared drawing; a returned soul does not',()=>{
 const th='img/Thai/spirit-officer-th-v2.webp', s=soulFor('pol');
 assert.equal(soulPoseForScare(s,th),'img/soul-poses/officer-th-caught-lie-v1.webp');
 assert.equal(soulPoseForScare(randomSoul('pol'),th),'img/soul-poses/officer-th-caught-lie-v1.webp');
 assert.equal(soulPoseForScare({...s,back:{}},th),null);
 assert.equal(soulPoseForScare(s,'img/CyberHell/spirit-boy-cyberhell-v2.webp'),'img/soul-poses/boy-cyberhell-scared-v2.webp');
 assert.equal(soulPoseForScare(null,th),null);
});
test('real random souls from spawnSoul get a pose slot decided by their reaction, with no throw',()=>{
 const g=createGame(); const rnd=Math.random; let n=0;
 try{
  Math.random=()=>[.05,.9,.5,.2,.7,.35,.6][n++%7];
  g.casesDone=2;for(let i=0;i<10;i++)g.spawnSoul();
 }finally{Math.random=rnd}
 const randoms=g.queue.filter(s=>!s.case);assert.ok(randoms.length>0);
 for(const s of randoms)for(const l of s.lines){
  const reaction=pressReaction(g,s,l), out=soulPoseForPress(g,s,l,'img/Thai/spirit-officer-th-v2.webp');
  if(l.kind==='solid')assert.equal(out,null);
  else if(reaction==='relief')assert.equal(out,'img/soul-poses/officer-th-necessity-v1.webp');
  else assert.ok(out===null||out==='img/soul-poses/officer-th-caught-lie-v1.webp');
 }
});

// SPIRIT-CARD-SCARED: the battle profile card (bottom right) of a beaten soul
test('card scared files: every one belongs to a real original, same canvas, RGBA; the card never shows another zone',()=>{
 assert.ok(SOUL_CARD_FILES.size>=24);
 for(const path of SOUL_CARD_FILES){
  const m=/^img\/soul-card-scared\/(spirit-[a-z-]+-(th|asia|west|cyberhell)-v\d+)-scared\.webp$/.exec(path);
  assert.ok(m,path);
  const original=`img/${ORIGINAL_DIR[m[2]]}/${m[1]}.webp`;
  const a=imageMeta(readFileSync(original)),b=imageMeta(readFileSync(path));
  assert.deepEqual([b.width,b.height],[a.width,a.height],path);assert.ok(b.hasAlpha,path);
  assert.equal(soulCardScaredFile(original),path);
 }
 assert.equal(soulCardScaredFile('img/Thai/spirit-officer-asia-v2.webp'),null);
 assert.equal(soulCardScaredFile('img/Thai/spirit-boy-th-v9.webp'),null);
});
test('card for a beaten soul: own card, else the field scared drawing, else nothing; never for `other` or a returned soul',()=>{
 const th='img/Thai/spirit-officer-th-v2.webp', s=soulFor('pol');
 assert.equal(soulCardForScare(s,th),'img/soul-card-scared/spirit-officer-th-v2-scared.webp');
 assert.equal(soulCardForScare(s,'img/CyberHell/spirit-worker-cyberhell-v2.webp'),'img/soul-card-scared/spirit-worker-cyberhell-v2-scared.webp');
 assert.equal(soulCardForScare(s,'img/CyberHell/spirit-worker-cyberhell-v1.webp'),'img/soul-poses/worker-cyberhell-scared-v1.webp','an older art version has no matching battle card');
 assert.equal(soulCardForScare(s,'img/CyberHell/spirit-boy-cyberhell-v1.webp'),null);
 assert.equal(soulCardForScare(s,'img/CyberHell/spirit-boy-cyberhell-v2.webp'),'img/soul-card-scared/spirit-boy-cyberhell-v2-scared.webp');
 assert.equal(soulCardForScare({...s,back:{}},th),null);assert.equal(soulCardForScare(soulFor('nurse'),th),null);assert.equal(soulCardForScare(null,th),null);
 assert.ok(soulPoseAssets(th).includes('img/soul-card-scared/spirit-officer-th-v2-scared.webp'),'preloaded');
});

// ---- FA2: a beaten soul keeps its standing key ----
import { foeCombatKeys } from '../src/foe-combat.js';
import { foeKoKey } from '../src/battle-ko.js';
test('FA2: the pose key of a beaten soul comes from its standing picture - the scared drawing would give a key no sheet has',()=>{
 const g=createGame();
 for(const [stand,scared] of [['img/souls-named/soul-pol-v2.webp','img/soul-poses/soul-pol-scared-v2.webp'],['img/souls-named/soul-gen-v2.webp','img/soul-poses/soul-gen-scared-v2.webp']]){
  const s=scared.replace(/.*\/(soul-[a-z]+)-scared-v2\.webp/,'$1');
  assert.equal(soulPoseForScare({case:'x'},stand),scared,'the scared drawing is what the field figure turns to');
  assert.equal(foeKoKey(scared),`foe:${s}-scared`,'the OLD key from the picture on screen: no sheet is ever drawn under this name');
  assert.deepEqual(foeCombatKeys(stand,'th'),[`foe:${s}`],'the key every sheet (:attack :heavy :group :ko) is filed under');
 }
 const worker='img/Thai/spirit-worker-th-v3.webp',caught=soulPoseForScare({case:null,reaction:'fear'},worker)||soulPoseForScare({},worker);
 if(caught)assert.notEqual(foeCombatKeys(caught,'th')[0],foeCombatKeys(worker,'th')[0]);
 assert.deepEqual(foeCombatKeys(worker,'th'),['foe:spirit-worker-th']);
});
test('FA2: arena() keeps the standing picture on the figure (data-standing-src) and the beaten-soul swap is skipped only when a drawn KO exists',()=>{
 const ui=readFileSync(new URL('../src/ui.js',import.meta.url),'utf8');
 assert.match(ui,/data-foe-id="\$\{esc\(hp\.foes\?\.\[0\]\?\.id\)\}" data-standing-src="\$\{esc\(foeBase\)\}"/);
 assert.match(ui,/data-foe-id="\$\{esc\(f\.id\)\}" data-standing-src="\$\{esc\(src\)\}"/);
 assert.match(ui,/beatenSoul && !foeHasDrawnKo\(foeBase, hp\?\.zone \|\| g\.zone, foeIsControlled\(hp\?\.foes\?\.\[0\]\)\) && soulPoseForScare\(beatenSoul, foeBase\) \|\| foeBase/);
 assert.match(ui,/foeCombatKeys\(foeStandingOf\(root\),b\.zone\|\|g\.zone,root\.dataset\.controlled==='1'\)/,'the arena asks for keys with the standing picture, not the <img>');
});

test('TV5 story spirits keep their reactions and facing with the long Satori father artwork',()=>{
 const long='img/z2-events/soul-satori-father-long.webp';
 for(const suffix of ['','-profile']){
  assert.equal(revisedImageUrl('img/z2-events/soul-satori-father-asia'+suffix+'.webp'),long);
  assert.equal(revisedImageUrl('img/z2-events/soul-guanyin-father-asia'+suffix+'.webp'),'img/z2-events/soul-guanyin-father-asia.webp?v=spirit27');
 }
 let count=0;
 for(let n=1;n<=4;n++){
  const dir='img/z'+n+'-events/';
  for(const f of readdirSync(dir).filter(f=>f.startsWith('soul-')&&f.endsWith('.webp')&&!f.includes('-profile'))){
   count++;
   for(const pose of ['cry','scared']){
    const path=genericSoulPose(dir+f,pose);
    const costume=f.slice(0,-5);
    assert.equal(path,'img/soul-poses/'+costume+'-'+pose+'-v1.webp');
    const loaded=revisedImageUrl(path);
    assert.equal(loaded.split('?')[0],path.replace('soul-satori-father-asia-', 'soul-satori-father-long-'),path);
    assert.equal(trialSoulNeedsMirror(loaded),trialSoulNeedsMirror(dir+f),path);
   }
  }
 }
 assert.equal(count,25); // 24 costumes plus the long standing variant of Satori's father
});
test('SF1: Satori’s father cries over the grain denial and recoils at the false merit and powers',()=>{
 const g=createGame(), s=soulFor('satorifather');
 const stand='img/z2-events/soul-satori-father-long.webp';
 const catalog=JSON.parse(readFileSync('img/preload-catalog.json'));
 const assets=zoneAssets(catalog,'asia');
 for(const [kind,pose] of [['deny','cry'],['boast','scared']]){
  const line=s.lines.find(l=>l.kind===kind);
  const path='img/soul-poses/soul-satori-father-long-'+pose+'-v1.webp';
  assert.equal(soulPoseForPress(g,s,line,stand),path);
  assert.equal(revisedImageUrl(path.replace('-long-','-asia-')),revisedImageUrl(path));
  assert.equal(assets.filter(src=>src===path).length,1);
  assert.ok(g.press(s,line.i).some(x=>x.kind==='truth'||x.kind==='confess'));
  assert.equal(soulPoseForPress(g,s,line,stand),null);
 }
 assert.equal(soulPoseForScare(s,stand),'img/soul-poses/soul-satori-father-long-scared-v1.webp');
});
test('SF1: the map and dialogue keep the standing portrait facing left at its original aspect ratio',async()=>{
 const {artUrl,drawSoul}=await import('../src/art.js');
 const {retainStartupImage}=await import('../src/town-startup.js');
 const {figureFor}=await import('../src/talk-stage.js');
 const {actorOf,actorPortrait}=await import('../src/talk-cast.js');
 const sp=ALL_CASES.find(c=>c.k==='satorifather').sp;
 const stand=artUrl(sp);
 assert.equal(stand,'img/z2-events/soul-satori-father-long.webp');
 for(const figure of [figureFor('satori-father'),actorPortrait(actorOf('บิดา'))]){
  assert.equal(figure.url,stand);
  assert.equal(figure.face,'L');
 }
 assert.equal(trialSoulNeedsMirror(stand),false);
 const sprite=imageMeta(stand);
 retainStartupImage(stand,sprite);
 const calls=[];
 const ctx={beginPath(){},ellipse(){},fill(){},save(){},restore(){},drawImage(...args){calls.push(args)}};
 drawSoul(ctx,0,100,90,0,'#bfe9ff',sp);
 assert.deepEqual(calls,[[sprite,-30,10,60,90]]);
});
test('TV5 first reveal is relief, fake merit is fear, and a spent line stays silent',()=>{
 for(const key of ['wanthong','redhood','aiscam']){
  const c=ALL_CASES.find(c=>c.k===key), s=soulFor(key), g=createGame();
  const base='img/z'+({wanthong:1,redhood:3,aiscam:4})[key]+'-events/'+c.sp+'.webp';
  for(const [kind,pose] of [['deny','cry'],['boast','scared']]){
   const l=s.lines.find(l=>l.kind===kind);
   assert.equal(soulPoseForPress(g,s,l,base),'img/soul-poses/'+c.sp+'-'+pose+'-v1.webp');
   assert.ok(g.press(s,l.i).some(x=>x.kind==='truth'||x.kind==='confess'));
   assert.equal(soulPoseForPress(g,s,l,base),null);
  }
 }
});
