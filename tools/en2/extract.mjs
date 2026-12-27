// Run with node tools/en2/extract.mjs from any directory. No game files are written.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { getLang, setLang, t, englishKeys } from '../../src/i18n.js';
import { tx, txName } from '../../src/story-en.js';
import { storyOf } from '../../src/story.js';
import { Z1_STORIES } from '../../src/z1-events.js';
import { ITEMS } from '../../src/data.js';

// extract() is synchronous. Finish loading EN2 before scanning any source.
const initialLanguage=getLang();
await setLang('en');
// Match the copy returned by storyOf, including the alternate verdict paths.
// A fragment can only inherit its page translation if the row counts agree.
const zoneOneRows=new Map();
for(const [key,source] of Object.entries(Z1_STORIES)){
  if(!/^(sita-|z1-|frontier-th-|boss-guide-th-)/.test(key))continue;
  const display=storyOf(key);
  [source,...source.pages].forEach((page,i)=>{
    const result=i?display.pages[i-1]:display;
    for(const field of ['title','line']){
      if(!page[field]||!result?.[field]||/[ก-๛]/.test(result[field]))continue;
      const th=page[field].split('\n'),en=result[field].split('\n');
      if(th.length!==en.length)continue;
      th.forEach((line,j)=>{
        const k=line.trim();
        if(k)zoneOneRows.set(k,zoneOneRows.has(k)&&zoneOneRows.get(k)!==en[j]?null:en[j]);
      });
    }
  });
}
setLang(initialLanguage);

// Use the parser shipped with Node in this dependency-free repository.
const acorn = {};
const parser = process.binding('natives')['internal/deps/acorn/acorn/dist/acorn'];
if (!parser) throw Error('Node build without bundled Acorn. Use standard Node 22 or 26.');
Function('exports','module',parser)(acorn,{exports:acorn});
const root = new URL('../../',import.meta.url);
const read = file => readFileSync(new URL(file,root),'utf8');
const hash = s => createHash('sha256').update(s).digest('hex').slice(0,20);
const thai = /[ก-๛]/;
const zones = {th:'z1',asia:'z2',west:'z3',cyberhell:'z4'};
const groups = ['common',...Object.values(zones)];
const key = p => p.key?.name ?? p.key?.value;
const prop = (o,k) => o?.properties?.find(p=>String(key(p))===k)?.value;
const callee = n => n?.callee?.name || n?.callee?.property?.name;
const unwrap = n => callee(n)==='freeze' ? n.arguments[0] : n;
const literal = n => typeof n?.value==='string' ? n.value : null;
export const parse = src => acorn.parse(src,{sourceType:'module',ecmaVersion:'latest',locations:true});
const rulers=parse(read('src/z4h-final.js')).body.flatMap(s=>s.declarations||[])
  .find(d=>d.id.name==='RULER_EN');
const questZones = {};
for (const s of parse(read('src/side-quests.js')).body) {
  for (const d of s.declarations||[]) if (['sideRules','kinRules'].includes(d.id.name))
    for (const row of d.init.elements) questZones[row.elements[0].value]=zones[row.elements[1].value];
}
// Scene builders sometimes attach English after constructing a page, or join
// independently segmented arrays. Only align rows of equal length, without guesses.
const storyPairs=new Map();
for (const story of Object.values(Z1_STORIES)) {
  for (const page of [story,...(story.pages||[])]) {
    for (const k of ['title','line']) {
      if (typeof page[k]!=='string'||typeof page.en?.[k]!=='string') continue;
      const a=page[k].split('\n'), b=page.en[k].split('\n');
      if (a.length!==b.length) continue;
      a.forEach((th,i)=>{
        if (storyPairs.has(th) && storyPairs.get(th)!==b[i]) storyPairs.set(th,null);
        else storyPairs.set(th,b[i]);
      });
    }
  }
}
const files = readdirSync(new URL('src/',root),{recursive:true})
  .filter(f=>f.endsWith('.js') && f!=='story-en.js' && f!=='story-english-scenes.js' && f!=='en2-dict.js').sort().map(f=>'src/'+f);

function zoneOf(file,{path,zone,id}) {
  const fixed = file.match(/^src\/(z[1-4])/);
  if (fixed) return fixed[1];
  if (file==='src/cases.js') return 'z1';
  if (/cases-asia|feather-quest/.test(file)) return 'z2';
  if (/west-events/.test(file)) return 'z3';
  if (file==='src/boon-events.js') {
    const event=path.join('.').match(/(?:boon-e|^E)([123])/i);
    if (zones[zone]) return zones[zone];
    if (event) return ['','z1','z2','z4'][event[1]];
  }
  if (['ZONE_EVENTS','REGIONAL_HEADS','BOSS_NAMES'].includes(path[0]) && zones[path[1]]) return zones[path[1]];
  if (questZones[id]) return questZones[id];
  if (/story\.js$|e1-content|quest-|zone-introductions|zone-rooms|boat-song|data\.js$/.test(file)) {
    if (/^(ITEMS|CREW|WEAPONS|BATTLE|POWERS|SELF|STATIONS|MERCHANT|GUARD)/.test(path[0])) return 'common';
    if (zones[zone]) return zones[zone];
    if (path[0]==='SIGNAL_STORIES') return 'z4';
    if (path[0]==='STORY' || /^(ZONES|AREAS|POEM_SONGS)$/.test(path[0])) {
      const k=path[1]||'';
      return zones[k] || (/cyber|ending/.test(k)?'z4':/asia/.test(k)?'z2':/west/.test(k)?'z3':'z1');
    }
  }
  return 'common';
}
function classify(file,{path,toast,caseName}) {
  const p=path.join('.'), last=path.at(-1);
  if (toast) return 'toast';
  if (file==='src/i18n.js') return 'ui';
  if (/boon-events|boatman/.test(file)) return 'story';
  if (/skill/.test(file)) return 'skill';
  if (/^(FOE_TALK|MOB_TALK|PIER_TALK|KEEPER_TALK|MUSASHI_TALK)/.test(p)) return 'talk';
  if (path.includes('pages')||path.includes('bossArrive')) return 'story';
  if (/^(ITEMS|WEAPONS)/.test(p)) return 'item';
  if (/claims|DENY_BY|SOLID|ADMIT_TPL|CONFESS|DENIALS|CRACK_LINES|HOLD_LINES|Testimony/i.test(p)) return 'claim';
  if (/^(name|nameTh|who|bossName|ownerName|speaker|names|sp|HERO_NAME)$/i.test(last)||path.includes('names')||path[0]==='WHO') return 'name';
  if (caseName || /cases/.test(file) || /^(DEEDS|HARD_CASES|MERITS|CASE_|RAW_KINCASE)/.test(p)) return 'case';
  if (/talk-lines/.test(file)||/says|CROSS_ZONE_LINES/.test(p)) return 'talk';
  if (/quest|feather/.test(file)||/SIDE_CONTENT|KIN_CONTENT|RAW_KIN\./.test(p)) return 'quest';
  if (/SKILL|POWERS|CREW_POWER|ABILITY_REWARDS/.test(p)) return 'skill';
  if (/keepsake|weapons/.test(file)) return 'item';
  if (/guide-pages/.test(file)) return 'guide';
  if (/story\.js|e1-content|boat-song|zone-introductions/.test(file)||/STOR|SCENE|pages|NOTICES|[Ss]tory/.test(p)) return 'story';
  if (/interrogation/.test(file)) return 'claim';
  return 'ui';
}

function scan(file, rows, sites, dictionary) {
  const src=read(file);
  if (['src/talk-cast.js','src/talk-script.js','src/perf-monitor.js'].includes(file)||!thai.test(src)) return;
  const tree=parse(src), defs=new Map(), ids=new Map(), scenes=new Map();
  const source=n=>src.slice(n.start,n.end);
  const value=n=>n?.type==='TemplateLiteral' ? source(n).slice(1,-1) : literal(n);
  for (const s of tree.body) for (const d of (s.declaration||s).declarations||[])
    defs.set(d.id.name,unwrap(d.init));
  function emit(n,c,peer) {
    const th=value(n);
    if (!th || !thai.test(th) || (n.quasis && !n.quasis.some(q=>thai.test(q.value.raw)))) return;
    const {path,scene}=c, line=n.loc.start.line;
    const kind=classify(file,c);
    const speaker=th.match(/^([^\n:"<>]{1,35}):\s/)?.[1] || c.speaker ||
      (kind==='claim'||path.at(-1)==='line'?c.caseName:null) || null;
    const staticText=n.quasis?n.quasis.map(q=>q.value.raw).join(' '):th;
    const variables=[...new Set([...(n.expressions||[]).map(source),
      ...[...staticText.matchAll(/(?<!\$)\{([\w.]+)\}/g)].map(m=>m[1])])];
    const template=variables.length>0;
    const translated=(kind==='name'?txName:tx)(th);
    let en=value(peer), shown=c.localized;
    if (file==='src/i18n.js') { en=t(path.at(-1)); shown=true; }
    if (path[0]==='RAW_Z4H_RULERS' && path.at(-1)==='nameTh') {
      en=literal(prop(unwrap(rulers.init),path[1])); shown=true;
    }
    if (path[0]==='ITEMS') {
      const item=ITEMS[path[1]], field=path.at(-1);
      if (item?.[field]===th) {
        const k=item[field+'Key'];
        en=(k?t(k):item[field+'En'])||en;
        shown=!!en;
      } else if (item && typeof item[field]==='string') return; // overridden before use
    }
    if (!en && kind==='story' && storyPairs.get(th.trimEnd())) {
      en=storyPairs.get(th.trimEnd()); shown=true;
    }
    if (translated!==th && (!en || !shown)) {
      en=translated;
      // questLine/localizedTalkLines translate full rows before splitting speaker and body.
      const questRow=file==='src/e1-content.js' && ['SIDE_CONTENT','KIN_CONTENT'].includes(path[0]) &&
        path.some(k=>['title','choices','dialogue','responses'].includes(k));
      const fightRow=file==='src/quest-fights.js' && path.some(k=>['title','unlockLog','pre','preFirst','preShared','preExtraIfPrivate','win','lose','enter','back','retry','rest','loseNote'].includes(k));
      const historyRow=file==='src/e1-content.js' && ['CHARACTER_HISTORY','KIN_HISTORY'].includes(path[0]);
      const eventRow=file==='src/z1-events.js' && (path.includes('nurse-ledger') ||
        (path[0]==='SITA' && ['caseTitle','journal'].includes(path.at(-1))));
      shown ||= historyRow || eventRow || questRow || fightRow || c.wrapped || ['HERO_NAME','WHO'].includes(path[0]) || ['talk','claim','case'].includes(kind) ||
        (kind==='name' && (c.caseName || /CREW|SELF|MOB/.test(path[0]))) ||
        /^(SINS|STATIONS|INTENSITY_NAME)$/.test(path[0]);
    }
    if (en===th || (en!=='' && !/[a-z]/i.test(en||''))) en=null;
    if (en==null && dictionary.has(th)) {
      en=dictionary.get(th); shown=false;
    }
    if(/^src\/z1-(events|wanthong|yomathat)\.js$/.test(file)&&zoneOneRows.get(th.trim())){
      en=zoneOneRows.get(th.trim()); shown=true;
    }
    const status=en==null?'missing':shown?'has_en':'en_not_shown';
    const seed=JSON.stringify([file,path,c.id,th]), count=ids.get(seed)||0;
    ids.set(seed,count+1);
    const row={id:hash(seed+'#'+count),th,file,line,kind,speaker,context:{before:null,after:null},
      template,variables,status,...(en!=null?{en}:{})};
    rows[zoneOf(file,c)].push(row);
    if (scene && !/^(ui|guide|item|skill)$/.test(kind) && !(kind==='name' && !c.caseName)) {
      if (!scenes.has(scene)) scenes.set(scene,[]);
      const list=scenes.get(scene), prev=list.at(-1);
      if (prev) { prev.context.after=th; row.context.before=prev.th; }
      list.push(row);
    }
    if (!c.sink && /<\/?[a-z]/i.test(th)) c={...c,sink:'HTML'};
    if (c.sink && !c.wrapped && status!=='has_en')
      sites.add('| '+file+':'+line+' | '+kind+' · '+c.sink+' | '+(kind==='name'?'txName':'t(key, vars)')+' |');
  }
  function visit(n,c,peer) {
    if (!n?.type) return;
    const {path}=c;
    switch(n.type) {
      case 'VariableDeclarator': {
        const name=n.id.name;
        if (!name) break;
        if (/_LOG$|^GRANARY_OLD_WHO$|^LIAN_WIN_OLD_LAST$/.test(name)) return;
        const other=defs.get(name.replace(/_TH$/,'')+'_EN');
        return visit(n.init,{...c,path:[...path,name],localized:['COLOUR_TH','KAN_BUTTON_COPY','LABELS'].includes(name)||c.localized},other);
      }
      case 'Property': return visit(n.value,c,peer);
      case 'MemberExpression': return visit(n.object,c);
      case 'SwitchCase': return n.consequent.forEach(x=>visit(x,c));
      case 'ThrowStatement': case 'ImportDeclaration': return;
      case 'AssignmentExpression': {
        const k=n.left.property?.name;
        return visit(n.right,/^(textContent|innerHTML|title|innerText|ariaLabel)$/.test(k)?{...c,sink:k}:c);
      }
      case 'ObjectExpression': {
        const get=k=>literal(prop(n,k));
        const id=get('id')||get('quest')||get('k')||c.id;
        const obj={...c,id,zone:get('zone')||(path[0]==='ZONES'?get('k'):null)||c.zone,
          caseName:prop(n,'claims')||prop(n,'seen')?get('name')||get('who'):c.caseName,
          speaker:get('speaker')||get('voice')||literal(prop(prop(n,'sp'),'th'))||c.speaker};
        if (prop(n,'pages')||prop(n,'claims')||get('id')||prop(n,'seen')||prop(n,'face')) obj.scene=n;
        const block=prop(n,'en');
        for (const p of n.properties) {
          if (p.type==='SpreadElement') { visit(p.argument,obj,block); continue; }
          const k=p.computed?source(p.key):String(key(p));
          if (k==='merit' && literal(p.value)) continue;
          if (/^(en|en_.*|id|k|key|image|art|src|url|voice|log|debug)$/.test(k)||k.endsWith('En')) continue;
          const pair=prop(peer,k)||prop(n,'en_'+k)||prop(n,k+'En')||prop(block,k)||
            (['th','t'].includes(k)?block:null);
          // ui.js selects the pier, kin and advice copies explicitly. The
          // separate case translations (en_t, OROCHI_CASE_EN etc.) only
          // reach the court if story-en also knows the displayed text.
          const selected=['bossArrive','bossName','lines','before','during','after','closing'].includes(k)
            || (k==='label' && path[0]!=='SITA')
            || (path[0]==='PIER_TALK' && ['first','notYet'].includes(k))
            || (path[0]==='SITA' && ['tag','button','say'].includes(k));
          const localized=c.localized || !!(pair && (selected ||
            ((k==='th'||prop(block,k)) && !obj.caseName)));
          const child={...obj,path:[...path,k],localized};
          if (path[0]==='MOB' && k==='name' && get('nameKey')) {
            visit(p.value,{...child,localized:true},{value:t(get('nameKey'))});
            continue;
          }
          if (path[0]==='TALK_LINES' && (path.length===1 || path.at(-1)==='crew')) child.speaker=k;
          visit(p.value,child,pair);
        }
        return;
      }
      case 'ArrayExpression': {
        const a=n.elements;
        const bilingual=['CLUE_HOLDER','RESTORE_NAMES'].includes(path[0])||(file==='src/boon-events.js' && /^E[123]$/.test(path[0]));
        return a.forEach((x,i)=>visit(x,{...c,scene:n,localized:c.localized||bilingual},
          bilingual?a[1]:peer?.elements?.[i]));
      }
      case 'BinaryExpression': {
        if (n.operator!=='+') return;
        const parts=x=>x?.operator==='+'?[...parts(x.left),...parts(x.right)]:[x];
        const a=parts(n), b=parts(peer);
        if (b.length===1 && literal(peer)?.includes('\n'))
          b.splice(0,1,...literal(peer).split('\n').map(value=>({value})));
        return a.forEach((x,i)=>visit(x,c,a.length===b.length?b[i]:null));
      }
      case 'ConditionalExpression': {
        const test=source(n.test);
        const lang=/^(en|isEn|english)$/.test(test)||/['"](?:en|th)['"]/.test(test)&&/lang|locale/i.test(test);
        if (!lang) {visit(n.consequent,c,peer?.consequent);visit(n.alternate,c,peer?.alternate);return;}
        const reverse=/['"]th['"]/.test(test)!==test.includes('!=');
        return visit(reverse?n.consequent:n.alternate,{...c,localized:true},reverse?n.alternate:n.consequent);
      }
      case 'NewExpression': case 'CallExpression': {
        const f=callee(n), a=n.arguments;
        if (n.callee.type==='MemberExpression') visit(n.callee.object,c,peer?.callee?.object);
        if (file==='src/cases-asia.js' && f==='C') {
          const fields=['id','sex','sp','name','who','face','seen','hidden','merits','line','kind','claims'];
          return a.forEach((x,i)=>visit(x,{...c,path:[...path,fields[i]],scene:n,caseName:literal(a[3])}));
        }
        if (f==='replace') { visit(a[1],c); return; }
        if (/^(log|warn|error|debug|info|assert|Error|TypeError|includes|startsWith|endsWith|indexOf|split|match|test|querySelector|t)$/.test(f)) return;
        if (f==='assign' && file==='src/i18n.js') {
          if (a[0].name==='TH') visit(a[1],{...c,path:['TH']});
          return;
        }
        if (f==='page' && file==='src/z4a-border.js') {
          visit(a[1],{...c,localized:true},a[2]);
          visit(a[3],{...c,localized:true},a[4]);
          return;
        }
        if (['panel','page'].includes(f) && file!=='src/boon-events.js') {
          const en=a[3]||peer;
          for (const [i,k] of [[1,'title'],[2,'line']])
            visit(a[i],{...c,path:[...path,k],localized:!!prop(en,k)},prop(en,k));
          return;
        }
        if (f==='voicedSkill' && a[0]?.elements) {
          const th=a[0].elements.map(literal).join('');
          if (thai.test(th)) emit({...a[0],value:th},{...c,localized:true},a[1]);
          return;
        }
        const actor=file==='src/boon-events.js' ? defs.get(f) : null;
        const pair=/^(L2|pickL|speakerLine)$/.test(f) || ['th','nameTh'].includes(actor?.params?.[0]?.name)
          || callee(actor)==='who' || (['T','L'].includes(f) && defs.get(f)?.params?.[0]?.name==='th');
        const sink=/^(fillText|strokeText|toast|alert|confirm|setAttribute|talkWindow|drawText|modal|notify)$/.test(f)?f:c.sink;
        const next={...c,sink,speaker:literal(actor?.arguments?.[0])||c.speaker,toast:c.toast||/toast|notify/i.test(f),wrapped:c.wrapped||/^tx(f|Name)?$/.test(f)||
            (file==='src/sentencing-guide.js'&&f==='text')||(file==='src/quest-panels.js'&&['html','group','card'].includes(f)),
          localized:c.localized||pair};
        a.forEach((x,i)=>{
          let other=pair&&i===0?a[1]:f==='freeze'?peer:peer?.arguments?.[i];
          if (file==='src/guide-pages.js' && peer?.arguments && ['head','keeper'].includes(f))
            other=peer.arguments[f==='head'?3:i===0?2:4];
          visit(x,next,other);
        });
        return;
      }
      case 'Literal':case 'TemplateLiteral':
        emit(n,c,peer);
        n.expressions?.forEach((e,i)=>visit(e,c,peer?.expressions?.[i]));
        return;
    }
    for (const x of Object.values(n)) {
      if (Array.isArray(x)) x.forEach(y=>visit(y,c));
      else if (x?.type) visit(x,c);
    }
  }
  visit(tree,{path:[]});
}

export function extract() {
  const mockDocument=!globalThis.document;
  if (mockDocument) globalThis.document={documentElement:{}};
  const old=getLang(), dictionary=new Map();
  setLang('th');
  const keys=englishKeys().map(k=>[k,t(k)]);
  setLang('en');
  for (const [k,th] of keys) {
    if (!thai.test(th)) continue;
    const en=t(k);
    dictionary.set(th,dictionary.has(th)&&dictionary.get(th)!==en?null:en);
  }
  const rows=Object.fromEntries(groups.map(k=>[k,[]])), sites=new Set();
  try { for (const file of files) scan(file,rows,sites,dictionary); }
  finally {
    setLang(old);
    if (mockDocument) delete globalThis.document;
  }
  return {rows,sites};
}

// Sample from source ASTs, independently of the inventory and its filters.
export function sample(rows) {
  const result=[];
  for (const name of ['data','e1-content','cases','cases-asia','talk-lines','quest-cases',
    'quest-fights','z2-events-text','z3d-raw','z4c-raw']) {
    const file='src/'+name+'.js', candidates=[];
    function collect(n) {
      if (!n?.type) return;
      if (n.type==='Property') return collect(n.value);
      if (literal(n)?.length>=30 && thai.test(n.value))
        candidates.push({file,line:n.loc.start.line,th:n.value,rank:hash('EN2-A/'+file+'/'+n.value)});
      for (const v of Object.values(n)) Array.isArray(v)?v.forEach(collect):collect(v);
    }
    collect(parse(read(file)));
    for (const x of candidates.sort((a,b)=>a.rank<b.rank?-1:a.rank>b.rank?1:0).slice(0,3)) {
      const found=rows.find(r=>r.file===file && r.line===x.line && r.th===x.th);
      result.push({...x,id:found?.id});
    }
  }
  return result;
}

function summary(rows) {
  const all=Object.values(rows).flat(), picks=sample(all);
  const lines=[
    '# EN2-A · บัญชีข้อความ AVEGEE',
    '',
    'สร้างซ้ำด้วย `node tools/en2/extract.mjs` และตรวจด้วย `node --test tests/en2-extract.test.mjs` ใช้ Node รุ่นมาตรฐานที่มี Acorn ภายใน ทดสอบกับ Node 26',
    '',
    'นับตามตำแหน่งที่ใช้ในซอร์ส ข้อความเดียวกันต่างจุดอาจมีสถานะต่างกัน ID มาจากไฟล์ ทางเดินในข้อมูล รหัสเจ้าของ ข้อความ และลำดับกรณีซ้ำ ไม่ใช้เลขบรรทัด',
    '',
    'แต่ละช่องแสดง **รายการ / จำนวนอักขระไทย** นับ Unicode U+0E01–U+0E5B ใน th รวมสระและวรรณยุกต์แยกตัว ไม่นับช่องว่างและอักษรอังกฤษ',
    '',
    '| JSON | kind | missing | en_not_shown | has_en | รวม |',
    '|---|---|---:|---:|---:|---:|'
  ];
  function totals(file,kind,list) {
    const cells=['missing','en_not_shown','has_en','all'].map(s=>{
      const a=list.filter(r=>s==='all'||r.status===s);
      return a.length+' / '+a.reduce((n,r)=>n+(r.th.match(/[ก-๛]/g)||[]).length,0);
    });
    lines.push('| '+[file,kind,...cells].join(' | ')+' |');
  }
  for (const [zone,list] of Object.entries(rows)) {
    const file='strings-'+zone+'.json';
    for (const k of [...new Set(list.map(r=>r.kind))].sort()) totals(file,k,list.filter(r=>r.kind===k));
    totals(file,'**รวม**',list);
  }
  totals('**ทั้งหมด**','ทุกชนิด',all);
  lines.push('','## สุ่มจากต้นฉบับ '+picks.filter(p=>p.id).length+'/30',
    '', 'เลือก literal ไทยยาวอย่างน้อย 30 หน่วย UTF-16 จาก AST ก่อนดูผลลัพธ์ ตัด property key ออก เรียง SHA-256 ด้วย seed EN2-A เลือก 3 อันดับแรกต่อไฟล์ ตรวจ file + line + th ทั้งข้อความ ตารางย่อเฉพาะข้อความที่แสดง',
    '', '| ต้นฉบับ | ข้อความ | ID ที่ตรง |','|---|---|---|');
  for (const x of picks) lines.push('| '+x.file+':'+x.line+' | '+x.th.replaceAll('|','\\|').replaceAll('\n',' ').slice(0,68)+(x.th.length>68?'…':'')+' | '+(x.id||'ไม่พบ')+' |');
  lines.push('', '## ขอบเขตและข้อจำกัด','',
    '- อ่านไฟล์ .js ใต้ src รวมโฟลเดอร์ย่อย แยกโซนตามชื่อโมดูล รหัสโซนและตารางภารกิจใน side-quests.js ใช้ common สำหรับส่วนกลางและกรณีระบุโซนไม่ได้ ชนิดและโซนเป็นการจำแนกจากโครงสร้าง จึงอาจคลาดเคลื่อนเมื่อใช้ซ้ำข้ามโซน',
    '- ใช้ story-en.js เป็นตัวค้นคำแปล ไม่นับตารางนั้นเป็นจุดใช้งาน ข้าม talk-cast.js, talk-script.js และ perf-monitor.js ซึ่งเป็นตารางจับชื่อ ตัวแยกบท และข้อมูลวัดประสิทธิภาพ ข้าม key เงื่อนไขเทียบค่า และ log รวมถึง g.log ตามขอบเขตงาน ไม่อ่าน HTML นอก JS, CSS, ภาพ เสียง หรือเซฟ',
    '- has_en อิงเส้นทางอ่านภาษาที่พบ เช่น t, tx, txName, storyOf, คู่ th/en และตัวเลือกตามภาษา en_not_shown คือมีคู่แต่ยังไม่พบเส้นทางใช้ที่จุดนั้น รวมข้อความตรงกับพจนานุกรมที่มีคำแปลเดียว missing คือจับคู่ไม่ได้ สถานะเป็นผลวิเคราะห์โค้ด ไม่ได้จำลองทุกหน้าจอ trial.times มีอังกฤษว่างตามพจนานุกรม',
    '- แต่ละ literal ใช้ค่าที่ถอด escape แล้ว การต่อด้วย + แยกตามชิ้นต้นฉบับ voicedSkill รวมชิ้นชื่อเหมือน getter ของเกม template เก็บซอร์สระหว่าง backtick และ variables เก็บนิพจน์กับชื่อช่องแทนค่า HTML อาจมีข้อความย่อยซ้อนที่นับแยกอีกครั้ง',
    '- ไม่ขยายค่าจากเซฟ การแทนสรรพนามใน data.js หรือผลลัพธ์ runtime ทุกแบบของ game.js และ ui.js เช่นข้อความที่ tx จับด้วย pattern หลังเติมตัวเลข คู่ต่างโครงสร้าง เช่นฉากหลายทางใน z1-events.js และ guide-pages.js อาจจับคู่ไม่ครบ มีโอกาสรวม fallback ที่ไม่ได้ใช้จริง',
    '- speaker ใช้ชื่อหน้าบทหรือรหัสผู้พูด context เป็นข้อความข้างเคียงในกลุ่มเดียวกันตามลำดับซอร์ส อาจเป็นตัวเลือกคนละทาง ไม่ยืนยันลำดับเล่นจริง ใช้ null เมื่อไม่มีข้อมูล',
    '');
  return lines.join('\n');
}

function drawSites(sites) {
  return [
    '# EN2-A · จุดวาดที่ควรตรวจ',
    '',
    '## จุดที่รับค่าผ่านตัวแปร',
    '',
    '| ตำแหน่ง | ข้อความ | วิธีแก้ที่เสนอ |','|---|---|---|',
    '| src/ui.js:644 | วาระปัจจุบันและเวลาถึงรอบตรวจ | t กับจำนวนวาระเป็นตัวแปร |',
    '| src/ui.js:1248 | แท็บคิววิญญาณ | t สำหรับป้าย คงจำนวนคิว |',
    '| src/ui.js:1293 | ปุ่มเข้าสู้หรือเดินไปหาเปรต | t แยกตามสถานะ near |',
    '| src/quest-panels.js:40 | ชื่อภารกิจและเป้าหมาย | tx ที่ชื่อ แยกตัวแปรของเป้าหมายก่อนแสดง |',
    '| src/ui.js:1011 | ปุ่มเลือกสมาชิก c.name | txName ก่อน esc |',
    '| src/ui.js:1042 | ชื่อพลัง p.name | tx เฉพาะชื่อก่อน esc |',
    '| src/ui.js:1213 | ชื่อสมาชิกที่พัก | txName หลังเลือกชื่อสำรอง |',
    '| src/ui.js:1568 | ป้ายภารกิจ p.name และ q.title | txName และ tx แยกกัน |',
    '| src/ui.js:1598 | ชื่อผู้ตายในสำนวน | txName หลังเลือก name หรือ who |',
    '| src/ui.js:3466 | tooltip พลังและเหตุผล | แปลชื่อกับเหตุผลแยกก่อนประกอบ |',
    '| src/ui.js:9108 | ชื่อในคลังประวัติ | txName ก่อน esc |',
    '| src/interrogation-ui.js:65 | ชื่อผู้คุม | txName เฉพาะชื่อ คง c.k |',
    '',
    '## จุดเสี่ยงที่ต้องคงไทยในข้อมูล',
    '',
    '- src/game.js:335,341,353 เทียบ t กันซ้ำใน deeds และ merits ส่วน src/game.js:1479 จับคู่ L.merit กับ x.t ห้ามเปลี่ยนค่าทั้งสองด้าน',
    '- src/data.js:71,177,212 ใช้อาชีพและชื่อเป็นดัชนีเพศและภาพ ส่วน src/data.js:1588 ใช้ข้อความบุญเป็น key ของ MERIT_SOLID',
    '- src/talk-cast.js:37 และ src/talk-script.js:43 ใช้ชื่อเลือกตัวละคร แยกบทก่อนแปลตาม src/talk-box.js:142',
    '- src/talk.js:115,116 เทียบเหตุผลรอค่าจ้างและเสบียง ส่วน src/quest-panels.js:39 เทียบสถานะภารกิจ',
    '- src/game.js:6695 เขียน snapshot ลงเซฟ และ src/game.js:7138 ตรวจชื่อศัตรูใน pendingRecovery คงค่าเดิมใน state และแปลปลายทางเท่านั้น',
    '- src/quest-panels.js:11 เทียบข้อความของที่ระลึกในเซฟเก่าและใหม่ก่อนเลือกภาษา',
    '',
    '## จุดที่พบ literal ไทยโดยตรง',
    '',
    'ตรวจ AST ของ DOM, canvas, กล่องโต้ตอบและ HTML รวม helper ที่สร้าง markup ตำแหน่งชี้บรรทัดแรกของ literal ให้แยกเฉพาะส่วนที่ผู้เล่นเห็น คง markup, ตัวแปรและการ escape เดิม การส่งค่าข้ามฟังก์ชันอาจตามได้ไม่ครบ',
    '',
    '| ตำแหน่ง | ชนิดและปลายทาง | วิธีแก้ที่เสนอ |','|---|---|---|',...sites,''
  ].join('\n');
}

if (process.argv[1]===fileURLToPath(import.meta.url)) {
  const {rows,sites}=extract();
  const write=(name,body)=>writeFileSync(new URL(name,import.meta.url),body);
  for (const [k,list] of Object.entries(rows)) write('strings-'+k+'.json',JSON.stringify(list,null,2)+'\n');
  write('SUMMARY.md',summary(rows));
  write('draw-sites.md',drawSites(sites));
}
