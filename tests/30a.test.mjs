import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { STORY, storyOf } from '../src/story.js';
import { ZONES, BAL, CREW_POWER } from '../src/data.js';
import { zoneIntroduction } from '../src/zone-introductions.js';
import { revisedImageUrl } from '../src/asset-preload.js';
import { comicImageLayout, prepareComicImages, bossArrivalScene, ACTION_CUTSCENE_PRESENTATION } from '../src/cutscene-presentation.js';
import {imageMeta} from './helpers/image-meta.mjs';

const ui = readFileSync(new URL('../src/ui.js', import.meta.url), 'utf8');
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const esc = value => String(value ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function renderer(name, deps) {
  deps = { getLang:() => 'th', tx:s=>s, ...deps };
  const start = ui.indexOf(`function ${name}(`);
  const end = ui.indexOf('\n}\n', start);
  assert.ok(start >= 0 && end > start);
  return new Function(...Object.keys(deps), `${ui.slice(start, end + 2)};return ${name};`)(...Object.values(deps));
}
function fakeRoot() {
  let markup = '', nodes = new Map();
  const listeners = new Map();
  return { open:true,
    get innerHTML() { return markup; },
    set innerHTML(value) { markup = value; nodes = new Map(); },
    querySelector(selector) { if (!nodes.has(selector)) nodes.set(selector, {}); return nodes.get(selector); },
    addEventListener(type, fn) { listeners.set(type, fn); },
    removeEventListener(type) { listeners.delete(type); },
    close() { this.open = false; listeners.get('close')?.(); },
  };
}
// Parse div ancestry of the actual rendered HTML, without pretending to measure a browser.
function assertCaptionOrder(markup) {
  const stack = []; let frameSeen = false, captionSeen = false, controlsSeen = false;
  for (const match of markup.matchAll(/<div\b[^>]*>|<\/div>/g)) {
    const tag = match[0];
    if (tag === '</div>') { assert.ok(stack.length); stack.pop(); continue; }
    const cls = tag.match(/class="([^"]*)"/)?.[1] || '';
    if (cls === 'intro-comic-frame') frameSeen = true;
    if (cls === 'intro-comic-caption') {
      assert.ok(frameSeen); assert.ok(!stack.includes('intro-comic-frame'), 'caption outside image frame'); captionSeen = true;
    }
    if (cls === 'intro-comic-controls') {
      assert.ok(captionSeen); assert.ok(!stack.includes('intro-comic-frame')); assert.ok(!stack.includes('intro-comic-caption')); controlsSeen = true;
    }
    stack.push(cls);
  }
  assert.equal(stack.length, 0); assert.ok(frameSeen && captionSeen && controlsSeen);
}

test('30A: every story page puts caption and controls after the image; navigation finishes once', () => {
  for (const story of Object.values(STORY)) {
    const root = fakeRoot(); let finished = 0, prepared = 0;
    renderer('renderStoryComic', { esc, revisedImageUrl, prepareComicImages:() => prepared++ })(root, story, () => finished++);
    for (const panel of story.pages) {
      assertCaptionOrder(root.innerHTML);
      assert.ok(root.innerHTML.includes(esc(panel.title)) && root.innerHTML.includes(esc(panel.line)));
      root.querySelector('[data-story-next]').onclick();
    }
    root.querySelector('[data-story-skip]').onclick();
    assert.equal(finished, 1); assert.equal(prepared, story.pages.length);
  }
});

test('30A: back navigation retains the separate caption', () => {
  const root = fakeRoot(); renderer('renderStoryComic', { esc, revisedImageUrl, prepareComicImages() {} })(root, STORY.asia, () => {});
  const first = root.innerHTML;
  root.querySelector('[data-story-next]').onclick(); root.querySelector('[data-story-back]').onclick();
  assert.equal(root.innerHTML, first); assertCaptionOrder(root.innerHTML);
});

// FB8-T2: arrivals where somebody speaks are talk scenes now. The pictures they open and the way they end are what these two tests keep.
test('30A: zones 2–4 choose real arrival scenes even with a loaded boss profile; zone 1 keeps resolver behavior', () => {
  for (const z of ZONES) {
    const dlg = fakeRoot(); let done = 0, scene;
    const fallback = `img/Intro-Boss-Zone${ZONES.indexOf(z) + 1}.webp`;
    const spoken = (name, line) => `${name}: "${line}"`;
    renderer('openBossArrive', { ZONES, storyOf, dlg, dlgGen:1, esc, bossArrivalScene, pauseForDlg() {}, getLang:() => 'th',   // T9: the presenter reads the language
      zoneImg:() => ({src:'loaded-closeup.webp'}), artUrl:() => fallback, spoken,
      openDlg() { dlg.open = true; }, playStoryTalk:(_, story, onDone, intermission, extra) => { scene = { story, extra, onDone }; } })(z, () => done++);
    const expected = bossArrivalScene(z.k) || (z.k === 'th' ? fallback : 'loaded-closeup.webp');
    assert.deepEqual(scene.story.pages.map(p => p.image), [expected]);
    if (z.k === 'asia') {
      assert.deepEqual(scene.story.pages[0].line.split('\n'), z.bossArrive, 'Lian Gang scene includes narration and speaker names');
      scene.onDone();
    } else {
      assert.equal(scene.story.pages[0].line, z.bossArrive.map(line => spoken(z.bossName, line)).join('\n'), 'every line, in order');
      assert.equal(scene.extra.actions.length, 1);
      scene.extra.actions[0].act();
    }
    assert.equal(done, 1);
  }
  for (const zone of ['asia','west','cyberhell']) assert.ok(existsSync(new URL(`../${bossArrivalScene(zone)}`, import.meta.url)));
  assert.equal(bossArrivalScene('th'), null);
});

test('30A: opening intro keeps text below the frame and both regional arrival pages keep their pictures', () => {
  const dlg = fakeRoot(), scenes = [];
  const deps = { dlg, esc, BAL, ZONES, zoneIntroduction, prepareComicImages() {}, spoken:(name, line) => `${name}: "${line}"`,
    paintedTalk:(story, extra) => scenes.push({ story, extra }),
    g:{zoneIntroSeen:{},save() {},markHistoryHead() {}}, pauseForDlg() {}, openDlg() {}, artUrl:key => `img/${key}.webp` };
  renderer('openIntro', deps)(true);
  for (let i = 0; i < 5; i++) { assertCaptionOrder(dlg.innerHTML); dlg.querySelector('#intro-next').onclick(); }
  for (const z of ZONES.slice(1)) {
    renderer('openZoneArrival', deps)(z);
    const { story, extra } = scenes.at(-1), intro = zoneIntroduction(z.k);
    assert.equal(story.pages.length, 2);
    assert.equal(story.pages[1].image, intro.image);
    assert.ok(story.pages[0].line.startsWith(intro.welcome) && story.pages[1].line.includes(intro.guidance));
    assert.deepEqual(extra.actions.map(a => a.label), ['เริ่มงาน']);
    dlg.open = true; extra.actions[0].act();
    assert.equal(deps.g.zoneIntroSeen[z.k], true);
  }
});

test('30A: crop geometry removes letterbox rows without horizontal cropping in the story frame', () => {
  for (const story of Object.values(STORY)) for (const panel of story.pages) {
    const png = readFileSync(new URL(`../${panel.image}`, import.meta.url));
    if (/\.jpe?g$/.test(panel.image)) {
      // C1 reuses Guard's JPEG cutscene. JPEG dimensions live in the SOF segment, not PNG IHDR.
      let size;
      for (let at=2; at<png.length; at+=2+png.readUInt16BE(at+2)) {
        if ([0xc0,0xc1,0xc2].includes(png[at+1])) { size={width:png.readUInt16BE(at+7),height:png.readUInt16BE(at+5)};break; }
      }
      assert.ok(size?.width>0&&size?.height>0);
      assert.deepEqual(comicImageLayout(panel.image,size.width,size.height),{aspect:size.width/size.height,top:0,height:100});
      continue;
    }
    const { width, height } = imageMeta(png);   // PNG / lossy / lossless / alpha WebP
    const layout = comicImageLayout(panel.image, width, height);
    // รอบ 1 (214b1a60): ภาพเหลียงกังพ่ายแพ้หน้า 4 เต็มกรอบ ไม่มีแถบดำ
    if (panel.image === 'img/z2-events/lian-defeat.webp' || /^img\/story-(?:th-0[1-5]|asia-0[1-3]|west-0[12])\.webp$/.test(panel.image)) {
      assert.deepEqual(layout, {aspect:width/height, top:0, height:100}, panel.image);
      continue;
    }
    if (panel.image.startsWith('img/deva-intro/') || panel.image === 'img/story-ending-03-v1.webp' || panel.image === 'img/frontier-west-hypnosis-v1.webp' || panel.image === 'img/frontier-west-hypnosis-v2.webp' || panel.image === 'img/crew-guard-cutscene.webp') {   // guard cutscene was a JPEG before 12 Nov: full frame, no letterbox
      assert.deepEqual(layout, {aspect:width/height, top:0, height:100});
      continue;
    }
    assert.ok(layout.height > 100 && layout.top <= 0);
    const visibleHeight = width / layout.aspect;
    assert.ok(visibleHeight > 0 && visibleHeight < height);
    // Matching source and target scale preserves every character's proportions.
    assert.ok(Math.abs((layout.height / 100) * visibleHeight - height) < 1e-9);
    assert.ok(layout.top + layout.height >= 100);
  }
  for (const arrival of ['img/Intro-Boss-Zone1.webp', ...['asia', 'west', 'cyberhell'].map(bossArrivalScene)]) {
    const {width, height} = imageMeta(readFileSync(new URL(`../${arrival}`, import.meta.url)));
    assert.deepEqual(comicImageLayout(arrival, width, height), {aspect:width/height, top:0, height:100}, arrival);
  }
  assert.deepEqual(comicImageLayout('unknown.webp', 1600, 900), {aspect:1600 / 900, top:0, height:100});
});

test('30A: crop updates cached, newly loaded and fallback images; thumbnail stays square', () => {
  for (const thumbnail of [false, true]) {
    let onload;
    const frame = { style:{}, classList:{contains:() => !thumbnail} };
    const image = { naturalWidth:1280, naturalHeight:720, currentSrc:'http://local/img/story-ending-02-v3.webp',
      complete:true, parentElement:frame, style:{}, addEventListener(type, fn) { assert.equal(type, 'load'); onload = fn; } };
    prepareComicImages({querySelectorAll:() => [image]});
    assert.ok(parseFloat(image.style.height) > 100 && parseFloat(image.style.top) < 0);
    assert.equal(Boolean(frame.style.aspectRatio), !thumbnail);
    image.currentSrc = 'http://local/img/fallback.webp'; onload();
    assert.equal(parseFloat(image.style.height), 100); assert.equal(parseFloat(image.style.top), 0);
    image.complete = false; image.style = {}; prepareComicImages({querySelectorAll:() => [image]});
    assert.deepEqual(image.style, {}); onload(); assert.equal(image.style.height, '100%');
  }
});

test('30A: ending popup uses a clipped cover thumbnail, with crop preparation', () => {
  const dlg = fakeRoot(); let prepared = false;
  renderer('openEnding', {esc, g:{casesDone:40}, restart() {}, prepareComicImages(root) {assert.equal(root, dlg); prepared = true;},
    modal(markup, setup, cls) { assert.equal(cls, 'final-ending'); dlg.innerHTML = markup; setup(dlg); }})({k:'finalWin',title:'title',text:'text'});
  assert.match(dlg.innerHTML, /class="ending-thumbnail"><img src="img\/story-ending-02-v3.webp"/);
  assert.ok(prepared); assert.match(html, /\.final-ending \.ending-thumbnail img\{[^}]*object-fit:cover/);
});

test('30A: only the requested action sources opt out of mirroring (B1-BT3b added the zone 2 Guard card); runtime adds right-facing class', () => {
  assert.deepEqual(Object.keys(ACTION_CUTSCENE_PRESENTATION).sort(), [
    'img/Asia/crew-guard-asia-cutscene.webp', 'img/CyberHell/crew-plerng-cyberhell-cutscene.webp', 'img/West/crew-guard-west-cutscene.webp']);
  for (const src of [...Object.keys(ACTION_CUTSCENE_PRESENTATION), 'img/West/crew-plerng-west-cutscene.webp']) {
    const image = {};
    const cut = {className:'',prepend() {},classList:{add(cls) {cut.className += ` ${cls}`;}},querySelector:() => ({}),remove() {}};
    const dlg = {open:true,querySelector:() => null,appendChild(node) {assert.equal(node, cut);}};
    renderer('playActionCutscene', {tx:s=>s, txName:s=>s, dlg, battleCutscenes:{image:()=>image,warm:async()=>{}}, document:{createElement:() => cut}, esc, revisedImageUrl, ACTION_CUTSCENE_PRESENTATION,
      g:{roster:{guard:{name:'ยักษ์ทวารบาล'}}},CREW:{},CREW_POWER,camera:{enabled:true},matchMedia:() => ({matches:false}),
      actionCutsceneTheme:() => 'club',actionCutsceneLabel:() => 'กระบองพิทักษ์',mountActionCutsceneFx:() => () => {},
      crewCutsceneSrc:() => ({src}), actionCutsceneSrc:() => null, crewMoveVoiceId:() => null, YAMA_CARD_VOICE:[], playSkillVoice() {}, getLang:() => 'th', fitCutsceneImage() {},setTimeout() {},ACTION_CUT_MS:1300})('crew:guard');
    assert.equal(cut.className.includes('right-facing'), ACTION_CUTSCENE_PRESENTATION[src]?.flip === false);
    assert.equal(image.src, revisedImageUrl(src));
    assert.ok(existsSync(new URL(`../${src}`, import.meta.url)));
  }
});
