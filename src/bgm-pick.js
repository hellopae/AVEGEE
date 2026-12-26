// bgm-pick.js — which song plays when (MUS1, owner 26 Dec: eleven Suno Pro tracks). Pure: no DOM, no audio; sfx.js plays.
//
//   title / opening       bgm-title                    (asked for by name in ui.js)
//   Zones 1-4             bgm-zone / -asia / -west / -cyberhell
//   ordinary fight        bgm-battle1 and bgm-battle2 in turn, never the same one twice running
//   zone and story bosses bgm-boss1
//   border boss and the last battle  bgm-boss2
//   interrogation         bgm-trial                    (asked for by name in openTrial)
//   the tender cutscenes  bgm-story                    (STORY_BGM below)
import { ZONE_EVENTS } from './data.js';

export const ZONE_BGM = Object.freeze({ th:'bgm-zone', asia:'bgm-zone-asia', west:'bgm-zone-west', cyberhell:'bgm-zone-cyberhell' });
export const BATTLE_BGM = Object.freeze(['bgm-battle1', 'bgm-battle2']);
export const zoneBgm = zone => ZONE_BGM[zone] || ZONE_BGM.th;
export const isZoneBgm = key => Object.values(ZONE_BGM).includes(key);

// ---------- battles ----------
const borderBoss = f => /^boss-frontier(?:-|$)/.test(f?.sp || '');
// Read the whole fight from the event table, not only the foes on screen: a border boss that arrives in wave 4 decides the song of waves 1-3 too.
const eventFoes = ev => ev ? [...(ev.waves || []).flat(), ...(ev.foes || []), ...(ev.foe ? [ev.foe] : [])] : [];
/** 'border' = a border boss is in the fight, or it is the last battle · 'boss' = any other boss (zone boss, story bosses, Yama's father) · 'ordinary' = the rest */
export function battleRank(b) {
  const ev = b?.eventKey ? (ZONE_EVENTS[b.zone] || []).find(e => e.k === b.eventKey) : null;
  const foes = [...(b?.foes || []), ...eventFoes(ev)];
  if (b?.eventKey === 'cyberFinal' || b?.kind === 'frontierBreach' || foes.some(borderBoss)) return 'border';
  if (['zoneBoss', 'yama', 'dad'].includes(b?.kind) || foes.some(f => f.boss)) return 'boss';
  return 'ordinary';
}

const LS = 'avegee.bgm.battle';
let last = null;   // the ordinary-fight song used last (kept across reloads, so a reload does not repeat it)
try { last = localStorage.getItem(LS); } catch {}
export const nextBattleBgm = () => last === BATTLE_BGM[0] ? BATTLE_BGM[1] : BATTLE_BGM[0];
const picked = new WeakMap();   // one song per fight: waves, a repaint or the sound button never change it
export function battleBgm(b) {
  let key = picked.get(b);
  if (key) return key;
  const rank = battleRank(b);
  key = rank === 'border' ? 'bgm-boss2' : rank === 'boss' ? 'bgm-boss1' : nextBattleBgm();
  if (rank === 'ordinary') { last = key; try { localStorage.setItem(LS, key); } catch {} }
  picked.set(b, key);
  return key;
}

// ---------- the moment ----------
const SCENE_BGM = ['bgm-title', 'bgm-trial', 'bgm-story'];
/** The song of the moment: the fight that is on, otherwise the zone Yama is in.
 *  `keep` = the song already asked for (only the sound button passes it): a title / interrogation / cutscene song stays where no fight is on. */
export function bgmFor(game, keep = null) {
  if (game?.battle) return battleBgm(game.battle);
  return SCENE_BGM.includes(keep) ? keep : zoneBgm(game?.zone);
}

// ---------- cutscenes that take bgm-story ----------
export const STORY_BGM = Object.freeze(new Set([
  // Boon, Megumi and Buffer
  'boon-e1', 'boon-e1-r0', 'boon-e1-r1', 'boon-e2', 'boon-e2-r0', 'boon-e2-r1', 'boon-e3', 'boon-e3-r0', 'boon-e3-r1',
  // Yama and his elder brother after the fight
  'boss-guide-th-praise', 'boss-guide-th-welcome', 'boss-guide-th-farewell', 'z2-yomathat-gift',
  // making peace
  'z2-satori-farewell', 'z2-satori-farewell-b', 'z2-guanyin-thanks-ok', 'z2-guanyin-thanks-off', 'boatman-ask', 'boatman-sing',
  // set free: a life given back, a spell broken, a punished boss let go
  'sita-lamp', 'z2-wukong-return', 'z2-wukong-leave', 'z1-restored', 'z2-restored', 'z3-restored',
  'z4-ruler-free-th', 'z4-ruler-free-asia', 'z4-ruler-free-west', 'z4-ruler-free-cyberhell',
  'frontier-th-boss-released', 'frontier-asia-boss-released', 'frontier-west-boss-released', 'frontier-cyberhell-boss-released',
  'ending', 'ending-coda',
]));
export const isStoryBgm = key => STORY_BGM.has(key) || /^sita-return-/.test(key || '');
