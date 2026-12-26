// FB8-T2 (EV3 / EV4 / EV6): the ONE converter from a script ("ชื่อ: \"คำพูด\"" rows) to the big talk scene. Pure logic, no DOM, no game state.
// The script text is never rewritten: a row only loses its "name:" label (it becomes the name plate / a dimmed narration box) and the quote marks around
// a whole spoken line. A stage direction written beside the name moves to the front of the line, because the plate carries the name only.
import { actorOf, actorPortrait, figurePortrait, standingOf, CAST_NAMES } from './talk-cast.js';
import { speakerName } from './talk-box.js';
import { CLUE_HOLDER, clueText } from './interrogation.js';

const NARRATOR = /^(บรรยาย|Narration|Narrator)$/;
const ROW = /^((?:\([^)\n]*\)\s*)*)([^:"“”(\n]{1,48}?)((?:\s*\([^)\n]*\))*)\s*:\s*([\s\S]*)$/;
const QUOTED = /^["“]/;
// a name that is also the code written in a ledger: it says something only when a quoted line follows ("PHANTOM-404 (ครั้งที่ 2): ช่องวันตาย..." is a record, nobody speaks)
const CODE_NAMES = new Set(['PHANTOM-404']);
// an editor's mark that was copied into a few script strings ("/* [เดิม] */"): a code comment, never said by anybody
const EDIT_MARK = /\s*\/\*\s*\[เดิม[^\]]*\]\s*\*\//g;

/** Quote marks around the whole of a spoken line are dropped; anything else ("...!" and then what he did) stays as written. */
export function unquote(text) {
  const t = String(text).trim();
  if (t.length < 2) return t;
  if (t[0] === '“' && t.endsWith('”') && !t.slice(1, -1).includes('”')) return t.slice(1, -1);
  if (t[0] === '"' && t.endsWith('"') && !t.slice(1, -1).includes('"')) return t.slice(1, -1);
  return t;
}

/** One row -> { kind:'say', who, actor, text, raw } or { kind:'narr', text, raw } */
export function parseRow(raw) {
  const row = String(raw).replace(EDIT_MARK, '').trim(), m = row.match(ROW);
  if (!m) return { kind:'narr', text:row, raw:row };
  let [, before, name, after, body] = m;
  name = name.trim();
  if (NARRATOR.test(name)) return { kind:'narr', text:body.trim(), raw:row };
  if (/^(จดหมาย|Letter)$/.test(name)) { name = `${name} ${after.trim()}`.trim(); after = ''; }   // a letter from someone: the bracket is part of the name
  const actor = actorOf(name);
  // an unknown label counts as a speaker only when a quoted line follows it ("หมายเหตุ: ..." stays narration)
  if ((!actor || CODE_NAMES.has(name)) && !QUOTED.test(body.trim())) return { kind:'narr', text:row, raw:row };
  const direction = [before.trim(), after.trim()].filter(Boolean).join(' ');
  return { kind:'say', who:speakerName(name), actor, text:`${direction}${direction ? ' ' : ''}${unquote(body)}`, raw:row };
}

// FB11 TK2 (owner): a narration / record row whose subject is Nira, a reaper or a case reader shows that one on the left, not Yama. Longest name first,
// so คุโรฮะ is never read as คุโร. Names that are also everyday words (ทัณฑ์ เพลิง บุญ ดำ) count only when what follows is something a person does.
const CREW = new Set(['nira', 'taan', 'plerng', 'kan', 'boon', 'dam']);
const NAMES = [...CAST_NAMES].sort((a, b) => b.length - a.length);
const PLAIN_WORD = new Set(['ทัณฑ์', 'เพลิง', 'บุญ', 'ดำ']);
const DOES = /^(ยื่น|ยืน|นั่ง|เดิน|เขียน|คุม|เคย|เปิด|วาง|อ่าน|พับ|ก่อ|ต้ม|ถาม|หยิบ|มอง|ตรวจ|ประสาน|ต้อง|จุด|ก้ม|ถอย|มี|กับชาว)/;
export function subjectOf(text) {
  const row = String(text ?? '').replace(/^[^\p{L}"“(]+/u, '');
  const name = NAMES.find(n => row.startsWith(n));
  if (!name) return null;
  const rest = row.slice(name.length);
  if (/^[A-Za-z]/.test(name) && /^[A-Za-z0-9'’-]/.test(rest)) return null;   // "Nira's desk", "Damage": not Nira / Dam doing something
  if (/^\s*[·—:(]/.test(rest) || (PLAIN_WORD.has(name) && !DOES.test(rest))) return null;   // a heading, or the word itself
  const actor = actorOf(name);
  return actor && CREW.has(actor.crew) ? actor : null;
}

export const parseScript = text => String(text ?? '').split('\n').map(r => r.trim()).filter(Boolean).map(parseRow);
export const hasSpeech = beats => beats.some(b => b.kind === 'say');

/**
 * Who stands where. Yama is always on the left and the one he talks with on the right; when Yama says nothing and two others talk, those two take the
 * two sides (more than two: each takes a side in the order they first speak). The speaker is lit, the listener dim; narration dims both, no plate.
 * ctx = { zone, heroZone, soul, partner (portrait shown when nobody else speaks), lang, profile, sides }
 * sides = { left:[actor id] } (BN1, a scene that is about a reaper): those stand on the left, everybody else - Yama too - on the right, and narration moves nobody.
 * -> [{ who, text, speaker:'hero'|'npc'|'none', hero, npc }]  ('hero' = the left slot, 'npc' = the right slot)
 */
export function stageLines(beats, ctx = {}) {
  const says = beats.filter(b => b.kind === 'say');
  const others = [...new Map(says.filter(b => b.actor?.id !== 'yama').map(b => [b.actor?.id ?? b.who, b.actor])).keys()];
  const fixed = ctx.sides?.left;
  const yamaSpeaks = says.some(b => b.actor?.id === 'yama');
  const sides = new Map([['yama', 'left']]);
  if (fixed) for (const id of ['yama', ...others]) sides.set(id, fixed.includes(id) ? 'left' : 'right');
  else if (yamaSpeaks || others.length < 2) for (const id of others) sides.set(id, 'right');
  else {
    const nira = others.includes('nira');                        // Nira is on Yama's side of the room
    if (nira) sides.set('nira', 'left');
    others.filter(id => id !== 'nira').forEach((id, i) => sides.set(id, nira || i % 2 === 0 ? 'right' : 'left'));
  }
  const yamaLeft = !fixed && (yamaSpeaks || others.length < 2);
  const picture = actor => actorPortrait(actor, ctx);
  const sideOf = b => sides.get(b.actor?.id ?? b.who) || 'right';
  const first = side => says.find(b => sideOf(b) === side);
  const yama = picture({ id:'yama' });
  let left = yamaLeft ? yama : picture(first('left')?.actor);
  let right = first('right') ? picture(first('right').actor) : ctx.partner ?? (fixed ? yama : null);
  if (fixed) left = picture({ id:fixed[0], crew:fixed[0].split('-')[0], zone:fixed[0].split('-')[1] });
  return beats.map(b => {
    const told = b.reveal ? { reveal:true } : null;
    if (b.kind === 'narr') {
      const about = fixed ? null : picture(subjectOf(b.text));   // FB11 TK2 / PH1; only this row, and never the same face on both sides
      return { who:'', text:b.text, speaker:'none', hero:about && about.url !== right?.url ? about : left, npc:right, ...told };
    }
    const side = sideOf(b);
    if (side === 'left') left = b.actor?.id === 'yama' ? yama : picture(b.actor);
    else right = picture(b.actor);
    const who = b.actor?.id === 'yama' && b.who === 'yama' ? (ctx.lang === 'en' ? 'Yama' : 'ยามา') : b.who;
    return { who, actor:b.actor?.id ?? '', text:b.text, speaker:side === 'left' ? 'hero' : 'npc', hero:left, npc:right, ...told };   // actor = who stands in the background (talk-stage.js)
  });
}

/** A page picture that is a painting of the event (shown in full once); a portrait or a single figure is not. */
export const isPainting = image => !!image && !/(-profile(-f)?|\/soul-[^/]*|img\/merchant)\.webp/.test(image);

/** A page's rows as beats. `page.voice` names the speaker of a page whose words carry no name: its first row is said by that character, under `page.plate` if given. */
function pageBeats(page) {
  const beats = parseScript(page.line);
  if (!page.voice || !beats.length || hasSpeech(beats)) return beats;
  return [{ ...beats[0], kind:'say', who:page.plate || '', actor:actorOf(page.voice), text:unquote(beats[0].text) }, ...beats.slice(1)];
}

/**
 * A comic story -> the steps of its scene, or null when nobody speaks in it (it stays the painted comic).
 * Each step is { card:{ page, title, rows } } - the full painting, once, with the title and the narration before the first words (none for a `talkOnly` page) -
 * or a talk line { who, text, speaker, hero, npc, title }. `page` is the story page the step belongs to.
 */
export function storySteps(story, ctx = {}) {
  const pages = (story?.pages || []).map(page => ({ page, beats:pageBeats(page) }));
  if (!pages.some(p => hasSpeech(p.beats))) return null;
  const shown = new Set(), steps = [], talk = [];
  pages.forEach(({ page, beats }, index) => {
    const art = page.video || page.image;
    let rest = beats;
    if (!page.talkOnly && (page.video || isPainting(page.image)) && !shown.has(art)) {
      shown.add(art);
      // `page.cardRows` (FB11 WK6): that many rows stand under the painting even when the first one is spoken - the words only, no name in front
      const lead = page.cardRows ?? (hasSpeech(beats) ? beats.findIndex(b => b.kind === 'say') : beats.length);
      steps.push({ page:index, title:page.title, card:{ index, rows:beats.slice(0, lead).map(b => page.cardRows && b.kind === 'say' ? b.text : b.raw) } });
      rest = beats.slice(lead);
    }
    for (const beat of rest) { const step = { page:index, title:page.title }; steps.push(step); talk.push({ beat, step }); }
  });
  stageLines(talk.map(t => t.beat), { ...ctx, talkMoods:story.talkMoods, sides:story.talkSides }).forEach((line, i) => Object.assign(talk[i].step, line));
  return steps;
}

/** A plain script (a window's rows) as talk lines. `soul` = the standing picture of the soul the scene is about. */
export function scriptLines(text, ctx = {}, title = '') {
  const beats = parseScript(text);
  const partner = ctx.partner ?? (ctx.soul ? figurePortrait(ctx.soul) : null);
  return stageLines(beats, { ...ctx, partner }).map(line => ({ ...line, title }));
}

/**
 * A notice window -> talk lines, or null when it is not a conversation (building opened, a gift, the lamp ...: it stays a window).
 * A conversation: somebody speaks in it, or it announces a person who has arrived (their picture stands opposite Yama while it is told).
 */
export function noticeLines(id, notice, ctx = {}) {
  if (!notice || notice.openWeapons || notice.openKeepsakes || notice.openLamp) return null;
  const rows = [notice.text, notice.detail].filter(Boolean).join('\n');
  const person = /-profile(-f)?\.webp/.test(notice.art || '') ? standingOf(notice.art) : '';
  // `talkPartner` = the picture that keeps its place on the right although nobody speaks (FB9-T4: the code's owner, seen as a shadow until he is unmasked)
  const partner = notice.talkPartner ? actorPortrait(actorOf(notice.talkPartner), ctx) : null;
  if (!partner && !hasSpeech(parseScript(rows)) && !(/-arrive$/.test(id) && person)) return null;
  return scriptLines(rows, { ...ctx, soul:person, ...(partner ? { partner } : {}) }, notice.title);
}

// EV4: a line of the interrogation record that is the spirit's own voice ("...", a confession after the roar / the ice jar) - the rest is a note.
const SOUL_VOICE = /^(?:(?:⚖️|💢)\s*)?(?:\.\.\.)?["“]|^❄️[^“]*“/;
const SPIRIT = Object.freeze({ id:'spirit', soul:true });

/**
 * What just happened at the interrogation -> the talk scene, or null when it stays on the page only.
 * `added` = the new rows of the record (soul.said entries), `lead` = the statement that was pressed (the spirit says it).
 * The record itself is not touched. A scene plays when a named person speaks (Nira, Kan, Satori, a relative ...) or the spirit is a known one (has a case);
 * a generic spirit's short answer with nobody else speaking stays as before.
 */
export function testimonyScene(added, soul, { lead = '', ...ctx } = {}) {
  const who = soul.name || soul.who || '';
  const spirit = text => ({ kind:'say', who, actor:SPIRIT, text, raw:text });
  const beats = (added || []).map(({ text, kind }) => {
    const beat = heard(text);
    return kind === 'truth' || kind === 'confess' ? { ...beat, reveal:true } : beat;   // BL2: the line on which an opened fact is told
  });
  function heard(text) {
    const row = parseRow(text);
    if (row.kind === 'say' && row.actor) return row;
    if (/^🔮 (กานต์|ซาโตริ|ซิบิล|ไซเฟอร์)/.test(text)) {   // Kan's clue is told by the zone's own holder of that post (Satori, Sibyl, Cipher), under that name and picture
      const [th, en] = CLUE_HOLDER[ctx.zone] || CLUE_HOLDER.th;
      return { kind:'say', who:ctx.lang === 'en' ? en : th, actor:actorOf(th), text:clueText(text, ctx.zone), raw:text };
    }
    if (SOUL_VOICE.test(text)) return spirit(unquote(text));
    return { kind:'narr', text, raw:text };
  }
  const named = beats.some(b => b.kind === 'say' && !b.actor?.soul);
  if (!named && !(soul.case && (lead || hasSpeech(beats)))) return null;
  if (lead) beats.unshift(spirit(lead));
  return stageLines(beats, { ...ctx, partner:ctx.soul ? figurePortrait(ctx.soul) : null }).map(line => ({ ...line, title:'' }));
}
