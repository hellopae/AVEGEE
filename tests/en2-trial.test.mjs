import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createGame} from '../src/game.js';
import * as data from '../src/data.js';
import * as story from '../src/story-en.js';
import * as court from '../src/interrogation-ui.js';
import * as rules from '../src/interrogation.js';
import * as guide from '../src/sentencing-guide.js';
import * as merit from '../src/merit-count.js';
import * as punishment from '../src/punishment.js';
import {sentenceColor} from '../src/sentence-colors.js';
import {lotusIcon} from '../src/emoji-safe.js';
import {getLang,setLang,t} from '../src/i18n.js';
import {compile} from '../tools/en2/build.mjs';

globalThis.Image ??= class {};
const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const batch=JSON.parse(read('tools/en2/translations/z1-1.json'));
const ui=read('src/ui.js');
// Run the actual paint through its innerHTML assignment, without mounting the map or binding DOM events.
function section(start,end){
  const a=ui.indexOf(start),b=ui.indexOf(end,a);
  assert.ok(a>=0&&b>a,start);
  return ui.slice(a,b);
}
const stub=()=>'';
const deps={...data,...story,...court,...rules,...guide,...merit,...punishment,sentenceColor,lotusIcon,getLang,t,
  INTENSITY:data.INTENSITY_NAME,HERO_NAME:'ยามา',MAGIC_MIRROR_URL:'mirror',CLOSE_IMG:'close',
  DEDICATED_SPIRIT_ART:{},bar:stub,fmtCountdown:stub,heroFace:stub,artUrl:stub,stBg:stub,revisedImageUrl:stub,trialSoulFaceClass:stub,kinAssistHtml:stub};
const paint=Function(...Object.keys(deps),`
  ${section('const esc = t =>','\n')}
  ${section('const kv = arr =>','\n')}
  ${section('function deedLine(', '/** รูปหน้าเล็ก')}
  ${section('function verdictCard(', 'function drawSide(')}
  return (g,s,r,closed=true)=>{
    const dlg={querySelector:()=>null}, pick={}, archivedFile=null, initialError='',baseSoulSrc='';
    ${section("let trialError = initialError", '  const baseSoulSrc = trialSoulImage')}
    ${section('const traitLessonHtml =', '  // FB8-T2')}
    ${section("const scrollAt = dlg.querySelector('.hud')", "const lesson = dlg.querySelector('.trial-first-lesson')")}
    return [dlg.innerHTML,publicDossier(s),verdictCard(s,r,'krata',null,3,closed)];
  };`)(...Object.values(deps));

test('Thai trial, dossier and closed verdict bytes and language-independent judgments',async t=>{
  t.mock.method(Math,'random',()=>0.23);
  t.mock.method(Date,'now',()=>1800000000000);
  t.after(()=>setLang('th'));
  const g=createGame();
  Object.assign(g,{casesDone:1,spawns:3,save:()=>true,onChange:()=>{}});
  const html=[];
  for(let i=0;i<5;i++){
    await setLang('th');
    const s=g.nextNamedCase([]);
    assert.ok(s);
    s.id=i+1;
    g.queue=[s];
    const judge=()=>g.judge({crewK:g.crew[0].k,def:data.STATIONS.find(d=>d.k==='krata')},{soul:s,intensity:3});
    const verdict=judge();
    html.push(paint(g,s,verdict));
    const saved=JSON.stringify(g.snapshot());
    await setLang('en');
    const [trial]=paint(g,s,judge());
    assert.ok(trial.includes(story.txName(s.name||s.who)));
    assert.deepEqual(judge(),verdict);
    assert.equal(JSON.stringify(g.snapshot()),saved);
  }
  assert.equal(createHash('sha256').update(JSON.stringify(html)).digest('hex'),'67df2dd56bf4c04940ae91fe2fa7b5850662534ff88b49c84092b8282bbfa4ed');
});

test('every imported ID resolves in every voice',async t=>{
  await setLang('en');
  t.after(()=>setLang('th'));
  assert.equal(batch.length,225);
  assert.equal(new Set(batch.map(r=>r.id)).size,225);
  const g=createGame(),s=g.queue[0];
  Object.assign(s,{case:'pol',deeds:[],merits:[]});
  const escape=value=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  for(const {id,th,en} of batch){
    for(const sex of Object.keys(data.PRON)){
      const line=data.voice(th,sex);
      assert.equal(story.tx(line),en,id+' '+sex);
      if(/^"[^"]*"$/.test(line))assert.equal(story.tx(line.slice(1,-1)),en.replace(/^"([^"]*)"$/, '$1'),id);
      s.lines=[{i:0,kind:'solid',t:line}];
      s.said=[{kind:'truth',text:line}];
      const [html]=paint(g,s,{});
      const words=escape(en);
      assert.ok(html.includes('“'+words+'”</button>')&&html.includes('class="hi">'+words+'</div>'),id+' '+sex);
      assert.equal(story.tx('⚖️ '+line),'⚖️ '+en,id);
    }
  }
  for(const {th,en} of batch.filter(r=>/^(Has|Donates) /.test(r.en)))
    assert.equal(story.tx('ท่านดูบุญของหนูด้วยนะคะ — '+th),`Count my merit too. It's in the file: "${en}."`);
});
test('only voice slots can be omitted and expanded keys must agree',()=>{
  const a={id:'a',th:'{i} {my} {na} {p} {count}',en:'{count}'};
  const b={id:'b',th:data.voice(a.th,'f'),en:'other {count}'};
  assert.doesNotThrow(()=>compile([a],[a]));
  assert.throws(()=>compile([{...a,en:'missing'}],[a]),/placeholder/);
  assert.throws(()=>compile([a,b],[a,b]),/conflict/);
});

test('an admission or a clue shows the translated fact without writing it into the case',async t=>{
  const {th,en}=batch.find(row=>row.id==='fb2b8421737e182e3723');
  const deed={t:th,w:2,known:true};
  const soul={id:1,traitKey:'accepting',deeds:[deed],lines:[{kind:'deny',i:0}],said:[{kind:'deny'}]};
  const raw=rules.soulTestimonyLine(soul,soul.lines[0]);
  assert.equal(rules.soulTestimonyLine(soul,soul.lines[0],court.formatAdmission),raw);
  await setLang('en');
  t.after(()=>setLang('th'));
  assert.ok(rules.soulTestimonyLine(soul,soul.lines[0],court.formatAdmission).includes(en));
  assert.ok(rules.soulTestimonyLog(soul,court.formatAdmission)[0].text.includes(en));
  for(const zone of Object.keys(rules.CLUE_HOLDER)){
    const clue=rules.revealOneIssue({deeds:[{...deed,known:false}],merits:[]},zone);
    assert.ok(story.tx(clue.text).includes(en));
    assert.ok(clue.text.includes(th));
  }
  assert.equal(rules.soulTestimonyLine(soul,soul.lines[0]),raw);
  assert.equal(deed.t,th);
});

test('Eastern case review only discloses hidden deeds on closure and leaves the Thai record intact',async t=>{
  t.after(()=>setLang('th'));
  const g=createGame();
  Object.assign(g,{zone:'asia',casesDone:23,has:()=>true,save:()=>true,onChange:()=>{}});
  t.mock.method(Math,'random',()=>0.29);
  const seen=new Set();
  for(let i=0;i<20;i++){
    await setLang('th');
    const s=g.nextNamedCase([]);
    seen.add(s.case);
    g.queue=[s];
    const verdict=g.judge({crewK:g.crew[0].k,def:data.STATIONS.find(d=>d.k==='krata')},{soul:s,intensity:3});
    const saved=JSON.stringify(s);
    await setLang('en');
    const [trial,dossier,open]=paint(g,s,verdict,false);
    const closed=paint(g,s,verdict)[2];
    for(const block of [trial,dossier,open,closed])assert.doesNotMatch(block.replace(/<[^>]*>/g,''),/[ก-๛]/);
    for(const deed of s.deeds.filter(d=>!d.known)){
      const fact=story.tx(deed.t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
      assert.ok(!open.includes(fact));
      assert.ok(closed.includes(fact));
    }
    assert.equal(JSON.stringify(s),saved);
  }
  assert.equal(seen.size,20);
});
