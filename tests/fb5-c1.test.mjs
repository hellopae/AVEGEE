import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createGame } from '../src/game.js';
import { getLang, setLang } from '../src/i18n.js';
import { STORY, storyOf, storyTalkLines } from '../src/story.js';
import { SITA, Z1_STORIES } from '../src/z1-events.js';
import { MERCHANT_STORIES, SIGNAL_STORIES } from '../src/e1-content.js';
import { questJournalHtml } from '../src/quest-panels.js';
import { talkPortrait } from '../src/talk-portraits.js';

test('MN1a: only the six single portraits use dialogue, including the generated merchant scenes', () => {
  const keys = [...Object.keys({...STORY, ...Z1_STORIES, ...SIGNAL_STORIES}),
    ...Object.keys(MERCHANT_STORIES).map(k => 'mrun-' + k)];
  const lines = k => storyTalkLines(storyOf(k));
  assert.deepEqual(keys.filter(lines).sort(), ['boatman-ask','boatman-first','mrun-asia','mrun-cyber','mrun-west','z1-kan-lamp']);
  for (const k of keys.filter(lines)) {
    assert.equal(lines(k).length, storyOf(k).pages[0].line.split('\n').length);
    for (const row of lines(k)) {
      const portrait = talkPortrait(row.npc, 'th', 'normal', { profile:() => row.profile });
      assert.ok(portrait?.url && row.text);
      if (portrait.kind === 'profile') assert.equal(portrait.url, storyOf(k).pages[0].image);
    }
  }
  assert.deepEqual(lines('z1-kan-lamp').map(l => [l.who,l.npc]), [['','kan'],['กานต์','kan'],['นิรา','nira']]);
  assert.deepEqual(lines('mrun-asia').map(l => l.speaker), ['npc','npc','npc','hero','npc','npc']);
  assert.equal(lines('mrun-asia')[3].npc,'merchant');
});

test('MN1a: a tap completes typing before advancing, back and skip share the story dialog', () => {
  const source = readFileSync(new URL('../src/ui.js', import.meta.url), 'utf8');
  const start = source.indexOf('function renderStoryTalk(');
  const fn = source.slice(start, source.indexOf('\n}\n', start) + 2);
  const nodes = {}, views = [];
  let tap, cleanup, destroyed = 0, typing = true;
  const root = {
    querySelector:selector => nodes[selector] ||= { focus() {} },
    addEventListener(event, cb) { assert.equal(event,'close'); cleanup = cb; },
    close() { cleanup(); },
  };
  const deps = {
    closeTalk() {}, getLang, t:key=>key, talkPortrait, talkProfile:()=>null,
    g:{ zone:'th' }, battleHeroStyle:()=>'th',
    createTalkBox({host,onTap}) {
      assert.equal(host,root); tap = onTap;
      return { el:root, show:v=>views.push(v), destroy:()=>destroyed++,
        finish() { const prev = typing; typing = false; return prev; } };
    },
  };
  const render = new Function(...Object.keys(deps), fn + '\nreturn renderStoryTalk;')(...Object.values(deps));
  render(root,storyTalkLines(storyOf('z1-kan-lamp')));
  tap(); assert.equal(views.length,1);
  tap(); assert.equal(views.at(-1).npc.name,'kan-th-normal');
  tap(); assert.equal(views.at(-1).npc.name,'nira-th-normal');
  nodes['[data-story-back]'].onclick(); assert.equal(views.at(-1).who,'กานต์');
  nodes['[data-story-skip]'].onclick(); assert.equal(destroyed,1);
  render(root,storyTalkLines(storyOf('boatman-first')));
  tap(); assert.equal(destroyed,2);
});

test('EV4: e2 writes the clue before the lamp, including on reload of a pending legacy notice', () => {
  const g = createGame();
  assert.equal(storyOf('sita-phantom').pages.length,3);
  g.queueStory('sita-phantom'); g.queueStory('sita-lamp');
  assert.doesNotMatch(questJournalHtml(g),/PHANTOM-404/);
  g.completeStory();
  assert.equal(g.storyQueue[0].key,'sita-lamp');
  assert.ok(!g.notices.includes('sita-phantom'));
  assert.deepEqual(g.journalNotes,[SITA.journal]);
  for (const legacy of [false,true]) {
    const save = JSON.parse(JSON.stringify(g.snapshot()));
    if (legacy) {
      save.notices.push('sita-phantom');
      delete save.storySeen['notice:sita-phantom'];
      save.journalNotes = [];
    }
    const restored = createGame();
    assert.ok(restored.restore(save));
    assert.ok(restored.storySeen['sita-phantom'] && restored.storySeen['notice:sita-phantom']);
    assert.ok(!restored.notices.includes('sita-phantom'));
    assert.ok(questJournalHtml(restored).includes(SITA.journal));
    restored.completeStory();
    assert.ok(restored.magic.lamp.owned);
    assert.deepEqual(restored.journalNotes,[SITA.journal]);
  }
});

test('EV1/3/6/8/9a/13/17: revised text and both Wanthong verdicts', () => {
  assert.match(storyOf('sita-hanuman-win').pages[1].line,/ขออภัยท่านยมบาทน้อย ที่ข้าล่วงเกินท่าน ข้าขอโทษ/);
  assert.match(storyOf('sita-lamp').pages[2].line,/ท่านยมบาทน้อย ที่ข้าล่วงเกินเมื่อครู่ แต่ท่านไม่ถือโทษ/);
  for (const path of ['free','punish']) {
    const open = storyOf('z1-khunphaen-open-' + path).pages[1];
    assert.equal(open.title,'ข้ามาเพื่อปกป้องคนรักของข้า');
    assert.equal(open.line.split('\n').length,3);
    assert.equal(open.line.split('\n')[1],'ขุนแผน: "ข้ารู้ว่าท่านทำตามหน้าที่ แต่ข้าก็มาเพื่อปกป้องคนรักของข้า"');
    const [,farewell,gift] = storyOf('z1-khunphaen-win-' + path).pages;
    assert.deepEqual(farewell.line.split('\n').slice(1,4),[
      'ขุนแผน: "ข้าเข้าใจแล้ว แต่การสูญเสียคนรักนั้น ช่างทำใจรับยากจริงๆ"',
      'ขุนแผน: "ลาก่อนวันทอง ไว้เราพบกันใหม่ชาติหน้า ข้าจะรักเจ้าเหมือนเดิม"',
      'นางวันทอง: "เจ้าค่ะ ขอให้ชาติหน้าเราได้พบกันใหม่ และไม่มีอุปสรรคเหมือนชาตินี้ ลาก่อนท่านพี่"',
    ]);
    assert.match(gift.line,/ข้าขอมอบดาบฟ้าฟื้น และกุมารทองที่อยู่ข้างกายข้ามานานให้ท่าน/);
    assert.match(gift.line,/กายเรืองแสงทองจาง ๆ ถือดาบฟ้าฟื้นอยู่/);
    assert.match(gift.line,/ยามา ข้าชื่อกุมารทอง ข้าดูท่านดู ท่านเป็นคนที่ใช้ได้เลย ต่อไปข้าจะปกป้องท่านเอง/);
  }
  assert.equal(STORY.th.pages[0].line,'พี่ใหญ่รวบรวมพลังเพื่อทดสอบน้องชาย ฟาดดาบเพลิงใส่ยมบาทน้อย');
  assert.equal(STORY.th.pages[4].line,'พี่ใหญ่ยอมรับความแข็งแกร่งของน้อง ยมบาทน้อยที่สามารถควบคุมพลังพุ่งชนเพลิงได้แล้ว');
});

test('FB5-C1: the eight revised pages have English copy and the same talk roles', () => {
  globalThis.document = {documentElement:{}};
  try {
    setLang('en');
    assert.deepEqual(storyTalkLines(storyOf('z1-kan-lamp')).map(l=>l.who),['','Kan','Nira']);
    assert.match(storyOf('z1-kan-lamp').pages[0].line,/light from heaven/);
    assert.match(storyOf('sita-hanuman-win').pages[1].line,/wronging you/);
    assert.match(storyOf('sita-lamp').pages[2].line,/wronged you just now/);
    assert.match(storyOf('z1-khunphaen-open-punish').pages[1].line,/Personal feelings/);
    const [,farewell,gift] = storyOf('z1-khunphaen-win-free').pages;
    assert.match(farewell.line,/love you just as I do now/);
    assert.match(gift.line,/give you the Fa Fuen sword and Kuman Thong/);
    assert.match(storyOf('th').pages[0].line,/test his younger brother/);
    assert.match(storyOf('th').pages[4].line,/can now control Flame Charge/);
  } finally { setLang('th'); delete globalThis.document; }
});

test('MN1 A4: both travelers have half portraits in every story and the Thai lamp pair face inwards',async()=>{
  const {portraitNeedsFlip}=await import('../src/talk-box.js');
  for(const [key,zone,npc] of [['boatman-first','th','boatman'],['boatman-ask','asia','boatman'],
    ['mrun-asia','asia','merchant'],['mrun-west','west','merchant'],['mrun-cyber','cyberhell','merchant']]){
    const lines=storyTalkLines(storyOf(key));
    assert.ok(lines.some(line=>line.npc===npc));
    for(const line of lines){
      if(line.who==='นิรา'){assert.equal(line.npc,'nira');continue;}
      assert.equal(line.npc,npc);
      const pic=talkPortrait(line.npc,zone,'normal',{profile:()=>assert.fail(key+' requested a profile')});
      assert.equal(pic.kind,'half');
      assert.equal(pic.url,'img/talk/'+npc+'-th-normal.webp');
      assert.ok(portraitNeedsFlip(pic,'npc'));
    }
  }
  assert.ok(portraitNeedsFlip(talkPortrait('yama','th'),'hero'));
  for(const line of storyTalkLines(storyOf('z1-kan-lamp')))
    assert.equal(portraitNeedsFlip(talkPortrait(line.npc,'th'),'npc'),false);
});
