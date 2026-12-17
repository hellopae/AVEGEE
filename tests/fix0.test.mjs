import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createGame} from '../src/game.js';
import {ZONE_EVENTS} from '../src/data.js';
import {foeAtlasFace, foeNeedsMirror} from '../src/battle-facing.js';
import {foeCombatKeys, foeContactMs, foeIsControlled, foeModeChain, foeSkillOf, resolveFoePose} from '../src/foe-combat.js';
import {withNiraFoePoses} from '../src/nira-foe-pose.js';
import {poseFrame} from '../src/combat-sprites.js';
import {summonIdle} from '../src/summon-motion.js';
import {summonerOf} from '../src/lamp.js';
import {STORY} from '../src/story.js';
import {imageMeta} from './helpers/image-meta.mjs';

const read = file => readFileSync(new URL('../'+file, import.meta.url));
const catalog = withNiraFoePoses(JSON.parse(read('img/combat-animation-v1/manifest.json')).sprites);

test('FIX-01 hiring duel uses Guan Yu without a control spell, including Gate Smash and the held KO', () => {
  const g = createGame();
  g.zone = 'asia';
  g.save = () => true;
  g.onChange = () => {};
  assert.ok(g.requestGuardTest());
  const b = g.startZoneEvent('asiaGuardTest'), f = b.foes[0];
  assert.equal(f.sp,'crew-guard');
  assert.equal(foeIsControlled(f),false);
  const src = 'img/Asia/crew-guard-asia-v2.webp';
  assert.ok(foeNeedsMirror(src));
  const keys = foeCombatKeys(src,b.zone,foeIsControlled(f));
  const pick = state => resolveFoePose(catalog,keys,foeModeChain(state));
  const crew = 'crew:asia:guard', boss = 'foe:boss-guanyu-asia';
  const idle = pick({});
  assert.equal(idle.key,boss);
  const fallback = {...catalog};
  delete fallback[boss+':idle'];
  assert.equal(resolveFoePose(fallback,keys,['idle']).key,crew);
  assert.equal(foeAtlasFace(idle.key,idle.mode),1);
  assert.ok(idle.rec.modes.idle.loop);
  for (const [state,mode] of [[{attacking:true},'attack'],[{struck:true},'hurt'],[{down:true,struck:true},'ko']]) {
    assert.equal(pick(state).key,boss);
    assert.equal(pick(state).rec,catalog[boss+':'+mode]);
  }
  const ko = pick({down:true}).rec.modes.ko;
  assert.equal(poseFrame(5000,ko.frames,ko.durations,ko.loop),ko.frames.at(-1));
  b.skillNotice = {foeId:f.id,skillId:'gateSmash',phase:'warn'};
  const swing = () => pick({attacking:true,skill:foeSkillOf(b,f.id)});
  assert.equal(swing().mode,'attack');
  b.skillNotice.phase = 'use';
  const heavy = swing();
  assert.equal(heavy.rec,catalog[boss+':heavy']);
  assert.equal(foeContactMs(heavy.rec,heavy.mode),390);
  assert.deepEqual(foeCombatKeys(src,'west'),['foe:crew-guard-asia']);
});

test('FIX-02 wave four Nira idles facing left and wraps after 600 ms', () => {
  const g=createGame();
  g.zone='west';
  const wave=g.zoneEventFoes(ZONE_EVENTS.west.find(e=>e.k==='westVampireBreach'),4);
  const nira=wave.find(f=>f.crewK==='nira');
  const keys=foeCombatKeys('img/West/'+nira.sp+'.webp',g.zone,foeIsControlled(nira));
  const {rec,key,mode}=resolveFoePose(catalog,keys,foeModeChain());
  assert.equal(rec.src,'img/nira-combat/nira-west-sheet-v2.webp');
  assert.equal(foeAtlasFace(key,mode),-1);
  const {frames,durations,loop}=rec.modes.idle;
  assert.deepEqual([0,150,300,450,600].map(ms=>poseFrame(ms,frames,durations,loop)),[0,1,2,3,0]);
});

test('FIX-03 only matching boss idles are mirrored for the lamp side', () => {
  for (const [id,face] of [['yomathat',1],['liangang',-1],['eirlin',-1]]) {
    const pose=summonIdle(id);
    assert.equal(pose.face,face);
    assert.ok(catalog[pose.sheet].modes[pose.mode].loop);
  }
  assert.equal(summonIdle('ryujin').face,-1);
});

test('FIX-05 the two story panels and three lamp cards match their SD6 slots and dimensions', () => {
  const paths = [STORY.asia.pages[0].image, STORY['deva-west'].pages[0].image,
    ...['liangang','eirlin','lupin'].map(k=>summonerOf(k).art.cut)];
  assert.deepEqual(paths,['img/story-asia-01.webp','img/deva-intro/deva-intro-west-v1.webp',
    'img/summon/cut-liangang-chain-line.webp','img/summon/cut-eirlin-spear-call.webp','img/summon/cut-lupin-mask-beat.webp']);
  for (const path of paths) for (const prefix of ['', 'art-src/sd-illus/']) {
    const {format,width,height}=imageMeta(read(prefix+path));
    assert.deepEqual([format,width,height],['webp',1672,941],prefix+path);
  }
});
