import { KEEPSAKES, keepsakeIds, buybackPrice } from './keepsakes.js';
import { revisedImageUrl } from './asset-preload.js';
import { t } from './i18n.js';

const label = (key, vars) => t('keepsake.' + key, vars);
const icon = id => `<img src="${revisedImageUrl(KEEPSAKES[id].icon)}" alt="">`;
const terms = id => ({
  name:label(id+'.name'), giver:label(id+'.giver'), coin:t('reward.coin'),
  sell:KEEPSAKES[id].sell, buyback:buybackPrice(id),
});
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
  const vars = terms(id);
  return `<article class="keepsake-detail">${icon(id)}
    <div><h2>${vars.name}</h2>
    <b>${label('giver')} · ${vars.giver}</b>
    <p>${label(items[id] === 'sold' ? 'noteSold' : 'state.bag', vars)}</p>
    <h3>${label('memory')}</h3><p>${label(id+'.memory')}</p>
    <h3>${label('journal')}</h3><p>${label(id+'.journal')}</p></div></article>`;
}

export function keepsakeTab(items, selected) {
  const collected = keepsakeIds.filter(id => items[id]);
  const current = selected || collected[0];
  return `<h2>${label('count', { n:collected.length })}</h2>
    <div class="keepsake-grid">${keepsakeIds.map(id => `
      <button data-keepsake="${id}" class="${items[id] || 'locked'}" aria-pressed="${id === current}">
        ${icon(id)}<span>${items[id] ? label(id+'.name') : '???'}</span>
        ${items[id] === 'sold' ? `<small>${label('soldTag')}</small>` : ''}
      </button>`).join('')}</div>
    <div data-keepsake-detail aria-live="polite">${keepsakeDetail(items,current)}</div>`;
}

// Keep both confirmation steps inside the existing shop, including on the road.
export function bindKeepsakeShop(root, g, onTrade, state = 'bag', message = '') {
  const paint = (message = '') => {
    const selling = state === 'bag';
    const ids = keepsakeIds.filter(id => g.keepsakes[id] === state);
    root.innerHTML = `<h3>${label('merchant.section')}</h3>
      <div class="row"><button data-stock="bag" aria-pressed="${selling}">${label('merchant.sellTab')}</button>
      <button data-stock="sold" aria-pressed="${!selling}">${label('merchant.buybackTab')}</button></div>
      <p role="status">${message}</p>
      <div class="market-grid">${ids.map(id => {
        const vars = terms(id);
        const poor = !selling && g.coin < vars.buyback;
        return `<article class="shop-card">${icon(id)}<span><b>${vars.name}</b>
          <small>${label(selling ? 'merchant.sellPrice' : 'merchant.buybackPrice',vars)}</small>
          ${poor ? `<small>${label('merchant.noCoin',vars)}</small>` : ''}</span>
          <button data-trade="${id}" ${poor ? 'disabled' : ''}>${label(selling ? 'sell' : 'buyback')}</button></article>`;
      }).join('') || `<p class="hint">${label(selling ? 'merchant.emptySell' : 'merchant.emptyBuyback')}</p>`}</div>`;
    root.querySelectorAll('[data-stock]').forEach(b => b.onclick = () => {
      state = b.dataset.stock;
      paint();
      root.querySelector('[aria-pressed=true]').focus();
    });
    root.querySelectorAll('[data-trade]').forEach(b => b.onclick = () => {
      const id = b.dataset.trade;
      if (selling) return review(id, false);
      if (g.buyBackKeepsake(id)) {
        onTrade(state, label('merchant.boughtBack',terms(id)));
      } else paint();
    });
  };
  function review(id, confirm) {
    const vars = terms(id);
    root.innerHTML = `<div class="keepsake-review">${icon(id)}<h3>${vars.name}</h3>
      ${confirm ? `<p>${label('warning',vars)}</p>${KEEPSAKES[id].evidence ? `<p>${label('evidence')}</p>` : ''}`
        : `<p>${label('merchant.sellPrice',vars)}<br>${label('merchant.buybackPrice',vars)}</p>`}
      <div class="row"><button data-keep>${label(confirm ? 'keep' : 'back')}</button>
      <button class="gold" data-sell-step="${confirm ? 2 : 1}">${label(confirm ? 'confirmPrice' : 'sell',vars)}</button></div></div>`;
    const keep = root.querySelector('[data-keep]');
    keep.onclick = () => { paint(); root.querySelector(`[data-trade="${id}"]`)?.focus(); };
    keep.focus();
    root.querySelector('[data-sell-step]').onclick = () => {
      if (!confirm) return review(id, true);
      if (g.sellKeepsake(id)) {
        onTrade(state, label('merchant.sold',vars));
      } else paint();
    };
  }
  paint(message);
}
