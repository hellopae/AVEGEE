import { KEEPSAKES, keepsakeIds } from './keepsakes.js';
import { revisedImageUrl } from './asset-preload.js';
import { t } from './i18n.js';

const label = (key, vars) => t('keepsake.' + key, vars);
const icon = id => `<img src="${revisedImageUrl(KEEPSAKES[id].icon)}" alt="">`;
export function keepsakeNotice(key) {
  const legacy = /^keepsake-legacy-([1-7])$/.exec(key);
  const id = keepsakeIds.find(k => key === `keepsake-${k}-received`);
  if (!legacy && !id) return;
  return {
    openKeepsakes:true, selected:id, event:KEEPSAKES[id]?.event, button:label('view'),
    title:label(legacy ? 'legacy.title' : 'received'),
    art:id && KEEPSAKES[id].icon,
    text:legacy ? label('legacy.text', { n:legacy[1] }) :
      [label(id+'.name'), label(id+'.windowDesc'), label('usage'),
       KEEPSAKES[id].evidence && label('evidence')].filter(Boolean).join('\n'),
  };
}

export function keepsakeDetail(items, id) {
  if (!id) return `<p class="hint">${label('empty')}</p>`;
  if (!items[id]) return `<p class="hint">${label('noteLocked')}</p>`;
  return `<article class="keepsake-detail">${icon(id)}
    <div><h2>${label(id+'.name')}</h2>
    <b>${label('giver')} · ${label(id+'.giver')}</b>
    <p>${label('state.bag')}</p>
    <h3>${label('memory')}</h3><p>${label(id+'.memory')}</p>
    <h3>${label('journal')}</h3><p>${label(id+'.journal')}</p></div></article>`;
}

export function keepsakeTab(items, selected) {
  const collected = keepsakeIds.filter(id => items[id]);
  const current = selected || collected[0];
  return `<h2>${label('count', { n:collected.length })}</h2>
    <div class="keepsake-grid">${keepsakeIds.map(id => `
      <button data-keepsake="${id}" class="${items[id] ? 'bag' : 'locked'}" aria-pressed="${id === current}">
        ${icon(id)}<span>${items[id] ? label(id+'.name') : '???'}</span>
      </button>`).join('')}</div>
    <div data-keepsake-detail aria-live="polite">${keepsakeDetail(items,current)}</div>`;
}
