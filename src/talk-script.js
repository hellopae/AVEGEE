// FB8-T2 (EV3 / EV4 / EV6): the ONE converter from a script ("ชื่อ: \"คำพูด\"" rows) to the big talk scene. Pure logic, no DOM, no game state.
// The script text is never rewritten: a row only loses its "name:" label (it becomes the name plate / a dimmed narration box) and the quote marks around
// a whole spoken line. A stage direction written beside the name moves to the front of the line, because the plate carries the name only.
import { actorOf, actorPortrait } from './talk-cast.js';
import { speakerName } from './talk-box.js';

const NARRATOR = /^(บรรยาย|Narration|Narrator)$/;
const ROW = /^((?:\([^)\n]*\)\s*)*)([^:"“”(\n]{1,48}?)((?:\s*\([^)\n]*\))*)\s*:\s*([\s\S]*)$/;
const QUOTED = /^["“]/;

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
  const row = String(raw).trim(), m = row.match(ROW);
  if (!m) return { kind:'narr', text:row, raw:row };
  let [, before, name, after, body] = m;
  name = name.trim();
  if (NARRATOR.test(name)) return { kind:'narr', text:body.trim(), raw:row };
  if (/^(จดหมาย|Letter)$/.test(name)) { name = `${name} ${after.trim()}`.trim(); after = ''; }   // a letter from someone: the bracket is part of the name
  const actor = actorOf(name);
  // an unknown label counts as a speaker only when a quoted line follows it ("หมายเหตุ: ..." stays narration)
  if (!actor && !QUOTED.test(body.trim())) return { kind:'narr', text:row, raw:row };
  const direction = [before.trim(), after.trim()].filter(Boolean).join(' ');
  return { kind:'say', who:speakerName(name), actor, text:`${direction}${direction ? ' ' : ''}${unquote(body)}`, raw:row };
}

export const parseScript = text => String(text ?? '').split('\n').map(r => r.trim()).filter(Boolean).map(parseRow);
export const hasSpeech = beats => beats.some(b => b.kind === 'say');

/**
 * Who stands where. Yama is always on the left and the one he talks with on the right; when Yama says nothing and two others talk, those two take the
 * two sides (more than two: each takes a side in the order they first speak). The speaker is lit, the listener dim; narration dims both, no plate.
 * ctx = { zone, heroZone, soul, partner (portrait shown when nobody else speaks), lang, profile }
 * -> [{ who, text, speaker:'hero'|'npc'|'none', hero, npc }]  ('hero' = the left slot, 'npc' = the right slot)
 */
export function stageLines(beats, ctx = {}) {
  const says = beats.filter(b => b.kind === 'say');
  const others = [...new Map(says.filter(b => b.actor?.id !== 'yama').map(b => [b.actor?.id ?? b.who, b.actor])).keys()];
  const yamaSpeaks = says.some(b => b.actor?.id === 'yama');
  const sides = new Map([['yama', 'left']]);
  if (yamaSpeaks || others.length < 2) for (const id of others) sides.set(id, 'right');
  else {
    const nira = others.includes('nira');                        // Nira is on Yama's side of the room
    if (nira) sides.set('nira', 'left');
    others.filter(id => id !== 'nira').forEach((id, i) => sides.set(id, nira || i % 2 === 0 ? 'right' : 'left'));
  }
  const yamaLeft = yamaSpeaks || others.length < 2;
  const picture = actor => actorPortrait(actor, ctx);
  const sideOf = b => sides.get(b.actor?.id ?? b.who) || 'right';
  const first = side => says.find(b => sideOf(b) === side);
  const yama = picture({ id:'yama' });
  let left = yamaLeft ? yama : picture(first('left')?.actor);
  let right = first('right') ? picture(first('right').actor) : ctx.partner ?? null;
  return beats.map(b => {
    if (b.kind === 'narr') return { who:'', text:b.text, speaker:'none', hero:left, npc:right };
    const side = sideOf(b);
    if (side === 'left') left = b.actor?.id === 'yama' ? yama : picture(b.actor);
    else right = picture(b.actor);
    const who = b.actor?.id === 'yama' && b.who === 'yama' ? (ctx.lang === 'en' ? 'Yama' : 'ยามา') : b.who;
    return { who, text:b.text, speaker:side === 'left' ? 'hero' : 'npc', hero:left, npc:right };
  });
}

/** A page picture that is a painting of the event (shown in full once); a portrait or a single figure is not. */
export const isPainting = image => !!image && !/(-profile(-f)?|\/soul-[^/]*|img\/merchant)\.webp/.test(image);

/** A page's rows as beats. `page.voice` names the speaker of a page whose words carry no name: its first row is said by that character (plate empty). */
function pageBeats(page) {
  const beats = parseScript(page.line);
  if (!page.voice || !beats.length || hasSpeech(beats)) return beats;
  return [{ ...beats[0], kind:'say', who:'', actor:actorOf(page.voice) }, ...beats.slice(1)];
}

/**
 * A comic story -> the steps of its scene, or null when nobody speaks in it (it stays the painted comic).
 * Each step is { card:{ page, title, rows } } - the full painting, once, with the title and the narration before the first words -
 * or a talk line { who, text, speaker, hero, npc, title }. `page` is the story page the step belongs to.
 */
export function storySteps(story, ctx = {}) {
  const pages = (story?.pages || []).map(page => ({ page, beats:pageBeats(page) }));
  if (!pages.some(p => hasSpeech(p.beats))) return null;
  const shown = new Set(), steps = [], talk = [];
  pages.forEach(({ page, beats }, index) => {
    const art = page.video || page.image;
    let rest = beats;
    if ((page.video || isPainting(page.image)) && !shown.has(art)) {
      shown.add(art);
      const lead = hasSpeech(beats) ? beats.findIndex(b => b.kind === 'say') : beats.length;
      steps.push({ page:index, title:page.title, card:{ index, rows:beats.slice(0, lead).map(b => b.raw) } });
      rest = beats.slice(lead);
    }
    for (const beat of rest) { const step = { page:index, title:page.title }; steps.push(step); talk.push({ beat, step }); }
  });
  stageLines(talk.map(t => t.beat), ctx).forEach((line, i) => Object.assign(talk[i].step, line));
  return steps;
}
