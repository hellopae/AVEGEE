import {tx,verdictText} from '../src/story-en.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createGame } from '../src/game.js';
import { STATIONS } from '../src/data.js';
import { LOKI } from '../src/z3d-cases.js';
import { playYamaVoice, resetYamaVoice, AUDIO } from '../src/sfx.js';
import { prepareVerdictArt, runVerdictCut } from '../src/verdict-cutscene.js';
import { afterThumbUp } from '../src/yama-trial-idle.js';   // C1226-FIX: the real one - no drawn thumb in this harness, so it issues at once
import { verdictSceneImage } from '../src/verdict-scene.js';

const ui = readFileSync('src/ui.js', 'utf8');
const section = (start, end) => ui.slice(ui.indexOf(start), ui.indexOf(end, ui.indexOf(start)));
globalThis.document = { documentElement:{} };
globalThis.Image = class extends EventTarget { complete = true; };
const zones = ['th','asia','west','cyberhell'];
const captions = {
  punish:['พิพากษา — ส่งลงทัณฑ์','Judged — to Punishment'],
  sawan:['ประตูสวรรค์',"Heaven's Gate"],
  skip:['พักคดี','Case on Hold'],
  hold:['ขังตะรางไว้ก่อน','Held in Jail'],
};

test('VC1 warms exactly two versioned 1672×941 WebPs for the current court', () => {
  for (const zone of zones) {
    const images = prepareVerdictArt(zone);
    assert.deepEqual(Object.keys(images), ['judge','hold']);
    for (const [pose,img] of Object.entries(images)) {
      assert.equal(img.src, `img/verdict/${zone}-${pose}.webp?v=fb5vc1`);
      const data = readFileSync(img.src.split('?')[0]);
      assert.equal(data.toString('ascii',8,16), 'WEBPVP8 ');
      assert.deepEqual([data.readUInt16LE(26),data.readUInt16LE(28)], [1672,941]);
    }
  }
  assert.match(section('function openTrial(', 'function trialCameraAttach('), /prepareVerdictArt\(g.zone\)/);
});

// Exercise the production trial buttons, assignment, modal, voice channel and head review.
// Replace the browser surfaces and unrelated map drawing only.
function court(t, zone='th', lang='th') {
  t.mock.timers.enable({apis:['setTimeout']});
  resetYamaVoice();
  AUDIO.on = true;
  const log = [], audio = [], closed = [];
  globalThis.Audio = class extends EventTarget {
    constructor(src) { super(); this.src = src; this.paused = true; }
    play() { this.paused = false; audio.push(this); log.push('voice'); return Promise.resolve(); }
    pause() { this.paused = true; log.push('stop'); }
    end() { this.paused = true; log.push('ended'); this.dispatchEvent(new Event('ended')); }
  };
  const g = createGame();
  g.zone = zone;
  g.save = () => {};
  g.stations.push({...g.stations[1], slots:[], def:STATIONS.find(x => x.k === 'sawan')});
  g.queue.push({...structuredClone(g.queue[0]), id:5555});
  const s = g.queue[0];
  Object.assign(s, {resist:false, pure:false, deeds:[{s:g.stations[1].def.tags[0],w:3,known:true}]});
  const verdictArt = prepareVerdictArt(zone);
  const button = Object.assign(new EventTarget(), {
    prepend(img) { button.image = img; log.push('cut'); }, focus() {},
  });
  const buttons = {button,'#t-go':{},'#t-skip':{},'#t-jail':{}};
  const dlg = Object.assign(new EventTarget(), {
    open:true, querySelector(sel) { return buttons[sel] ||= {}; },
    close() {
      if (!dlg.open) return;
      dlg.open = false;
      for (const cb of closed.splice(0)) cb();
      this.dispatchEvent(new Event('close'));
      if (g.pendingVerdictScene) api.openVerdictScene();
    },
  });
  const noop = () => {};
  const pick = {st:'krata',cr:'taan',inten:3};
  const deps = {tx,verdictText,HEAD_NAME_EN:{th:"Lord Yama",asia:"Zhao Wen",west:"Halvar",cyberhell:"Nexar"},g,dlg,s,STATIONS,LOKI,verdictArt,pick,archivedFile:null,runVerdictCut,playYamaVoice,afterThumbUp,
    dlgGen:1, storyOf:()=>({}), storyTalkLines:()=>null, Z4G_KEYS:{restored:{}},
    renderStoryComic:()=>log.push('story'), zoneEventTried:new Set(), zoneEventAlertSeen:new Set(),
    openBattle:()=>log.push('fight'), afterBreachBattle:noop,
    getLang:()=>lang, esc:String, pauseForDlg:noop, refresh:noop, sfx:noop, prepareComicImages:noop,
    onDlgClose:fn=>closed.push(fn), openDlg:cls=>{dlg.open=true;if(cls.includes('verdict-dialog'))log.push('head');},
    showVerdict:v=>{log.push('review');g.pendingVerdict=null;},verdictSceneImage,
    showSitaVerdict:()=>log.push('sita'), bgm:noop};
  const api = new Function(...Object.keys(deps), `
    let storyVerdictAudio, storyPlaying=false;
    ${section('function showPendingStory(', '\n}')} }
    ${section('const verdictKind =', '/** เสียงตอนลงมือ')}
    ${section('function doVerdict(', '\n}')} }
    ${section('function openVerdictScene(', '\n}')} }
    ${section("const sk = dlg.querySelector('#t-skip')", '\n  };')}
    return {openVerdictScene,verdictKind};
  `)(...Object.values(deps));
  return {g,s,log,audio,button,dlg,pick,api,verdictArt, press:k=>buttons['#t-'+k].onclick()};
}

for (const zone of zones) for (const kind of Object.keys(captions)) {
  test(`VC1 ${zone} ${kind}: scene → voice → skip → original result once`, t => {
    const lang = ['west','cyberhell'].includes(zone) ? 'en' : 'th';
    const {g,s,log,audio,button,dlg,pick,press} = court(t,zone,lang);
    if (kind === 'sawan') { pick.st='sawan'; s.pure=true; }
    const scored = ['punish','sawan'].includes(kind);
    press(scored ? 'go' : kind === 'skip' ? 'skip' : 'jail');
    assert.deepEqual(log, ['cut','voice']);
    assert.equal(dlg.className,'yama-verdict');
    assert.ok(dlg.innerHTML.includes(captions[kind][Number(lang==='en')]));
    assert.equal(button.image.src,`img/verdict/${zone}-${scored?'judge':'hold'}.webp?v=fb5vc1`);
    assert.ok(audio[0].src.includes(`yama-${lang==='en'&&kind==='punish'?'en':'th'}-verdict-${kind}.mp3`));   // TF2: English punishment verdict
    if (scored) assert.ok(g.pendingVerdictScene);
    else assert.equal((kind==='skip'?g.queue:g.held).at(-1),s);
    const coin = g.coin;
    button.dispatchEvent(new Event('click'));
    button.dispatchEvent(new Event('click'));
    t.mock.timers.tick(10000);
    assert.deepEqual(log, ['cut','voice','stop',...(scored?['review','head']:[])]);
    assert.equal(g.ledger.length, Number(scored));
    assert.equal(g.coin, coin);
    assert.ok(!g.pendingVerdictScene);
    if (kind==='sawan') assert.match(dlg.innerHTML,/verdict-reward/);
    console.log(zone,kind,log.join(' → '));
  });
}

test('VC1 waits for both the minimum and audio end', t => {
  const {press,log,audio} = court(t);
  press('go');
  t.mock.timers.tick(2150);
  assert.deepEqual(log,['cut','voice']);
  audio[0].end();
  assert.deepEqual(log,['cut','voice','ended','review','head']);
});
for (const mode of ['muted','short','cold skip','stalled']) test('VC1 '+mode, t => {
  const {press,log,audio,verdictArt,button,dlg} = court(t);
  if (mode==='muted') AUDIO.on=false;
  if (mode==='cold skip') verdictArt.hold.complete=false;
  press('skip');
  if (mode==='cold skip') {
    button.dispatchEvent(new Event('click'));
    verdictArt.hold.dispatchEvent(new Event('load'));
    t.mock.timers.tick(9000);
    assert.deepEqual(log,['cut']);
  } else {
    if (mode==='short') audio[0].end();
    t.mock.timers.tick(1799);
    assert.equal(dlg.open,true);
    t.mock.timers.tick(mode==='stalled'?7000:1);
    if (mode==='muted') assert.deepEqual(log,['cut']);
    if (mode==='stalled') assert.equal(log.at(-1),'stop');
  }
  assert.equal(dlg.open,false);
});

test('VC1 Sita plays on her existing page, mirror has no cue', t => {
  const {g,s,api,log,press,dlg} = court(t);
  s.storyHearing=true;
  g.resolveSitaCase=k=>k==='hold';
  press('skip');
  dlg.close();
  assert.deepEqual(log,['sita','voice','stop']);
  assert.equal(api.verdictKind('krajok'),null);
});
for(const [zone,key] of [['asia','orochiman'],['west',LOKI.caseKey]]) test('VC1 '+key+' keeps its own reveal', t => {
  const {g,s,press,log,dlg} = court(t,zone);
  s.case=key;
  g.startZoneEvent=id=>id==='asiaOrochi';
  press('go');
  assert.deepEqual(log,['story','voice']);
  const reveal=g.storyQueue[0];
  assert.equal(reveal.verdictVoice,'punish');
  if (zone==='asia') assert.match(reveal.key,/^z2-orochi-reveal/);
  else assert.equal(reveal.key,LOKI.revealStory);
  dlg.close();
  assert.deepEqual(log,['story','voice','stop','review','head']);
  assert.ok(g.storySeen[reveal.key]);
  dlg.close();
  assert.deepEqual(log,['story','voice','stop','review','head',...(zone==='asia'?['fight']:[])]);
});
