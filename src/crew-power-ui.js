import { revisedImageUrl } from './asset-preload.js?v=yama-live-20261015';
// crew-power-ui.js — ไอคอนพลังยมทูต + แผ่นรายละเอียดพลัง (P4 §3)
// ป้ายกลมมุมล่างขวาของรูปโปรไฟล์ = ท่าสู้ (CREW_POWER[k].icon) · ป้ายเล็กมุมล่างซ้าย = หน้าที่คุมงาน (CREW_POWER[k].jobIcon)
// ไฟล์ภาพจริงของ Codex อยู่ที่ img/ui/power-*.webp / job-*.webp — เปลี่ยนไอคอนที่ CREW_POWER[k].icon ที่เดียว ไม่ต้องแตะโค้ดตรงนี้
import { CREW, CREW_POWER, BATTLE, GUARD, guardName, guardMoveName, crewName } from './data.js';
import { keeperRole } from './interrogation.js';
import { crewAbility } from './command-wheel.js';
import { tx, txName } from './story-en.js';
import { t, getLang } from './i18n.js';

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const POWER_KEYS = Object.freeze(Object.keys(CREW_POWER));
/** `zone` = the home zone of the actor who uses the move. Only the Guard's move name depends on it (TA4: each of the four has his own). */
export const powerName = (k, zone = 'th') => k === 'dam' && zone === 'asia' ? (getLang()==='en' ? 'Crushing Log' : 'ท่อนไม้พิฆาต') : k === 'guard' ? guardMoveName(zone, getLang()) : getLang() === 'en' ? t(`power.${k}.name`) : CREW_POWER[k]?.name || '';
const crewLabel = (k, zone) => k === 'guard' ? guardName(zone, getLang()) : txName(crewName(CREW.find(c => c.k === k), zone));

/** ป้ายไอคอน (span role=button เพื่อซ้อนในปุ่ม/การ์ดที่เป็น <button> ได้) — ผูกคลิกด้วย bindPowerBadges() ครั้งเดียวระดับเอกสาร */
export function powerBadgeHtml(k, { zone = 'th', job = true, actor = null } = {}) {
  const p = CREW_POWER[k];
  if (!p) return '';
  const name = powerName(k, actor?.homeZone || zone), ability = crewAbility(actor || k, zone);
  const label = `${name} — ${ability}`;
  const jobIcon = job && p.jobIcon
    ? `<span class="job-badge" role="img" aria-label="${esc(t('power.job'))}" title="${esc(t('power.job'))}"><img src="${esc(revisedImageUrl(p.jobIcon))}" alt=""></span>` : '';
  return `<span class="power-badges"><span class="power-badge" role="button" tabindex="0" data-power="${esc(k)}" aria-label="${esc(t('power.open', { name }))}" title="${esc(label)}"><img src="${esc(revisedImageUrl(p.icon))}" alt="" style="--tint:${esc(p.tint)}"></span>${jobIcon}</span>`;
}

/** HTML แผ่นรายละเอียดพลังของยมทูตคนหนึ่ง — ตัวเลขจากฟังก์ชัน/ค่าชุดเดียวกับโต๊ะนิรา (ไม่พิมพ์เลขซ้ำ) */
export function powerSheetHtml(g, k) {
  const p = CREW_POWER[k];
  if (!p) return '';
  const def = k === 'guard' ? null : CREW.find(c => c.k === k);
  const actor = k === 'guard' ? g.guard : g.crewOf(k);
  const name = powerName(k, actor?.homeZone || g.zone), who = crewLabel(k, actor?.homeZone || g.zone);
  // นิรา: ท่า "แสงฟื้นบารมี" ฟื้นบารมีให้ยามา/ยมทูต (CREW_POWER.nira.heal) — ผลแสดงตัวฟื้นก่อน แล้วต่อด้วยบรรทัดระเบียบเดิม
  const base = crewAbility(actor || k, g.zone);
  const ability = k === 'nira' ? `${t('power.heal', { n: g.allyStats(actor || 'nira').heal })} · ${base}` : base;
  const cd = k === 'guard' ? GUARD.helpCdMs / 1000 : BATTLE.crewCd;      // ค่าที่ battleAct ใช้จริง (ยักษ์ 60 วิ · ยมทูต 120 วิ)
  const moraleCost = k === 'guard' ? GUARD.helpMorale : BATTLE.crewMorale;
  const reader = !!def?.reader;                                           // นิรา: อ่านสำนวนให้ท่าน ไม่รับเวร — ไม่มีหน้าที่คุมงาน
  const role = k === 'guard' || reader ? null : keeperRole(k);
  // Duty descriptions use the Zone 1 name. Substitute only that name in the translated copy.
  const dutyText = text => getLang() === 'en' ? tx(text).replaceAll(crewLabel(k, 'th'), who) : text;
  const hired = k === 'guard' ? !!g.guard : !!actor;
  const price = k === 'guard' ? GUARD.hire : def?.hire;
  const inParty = !!actor && k !== 'guard' && (g.party?.members || []).includes(k);
  const canTeam = hired && k !== 'guard' && !def?.reader;
  const buttons = !hired && k === 'guard' && g.guardUnlocked && !g.guardUnlocked() ? ''   // Z1-EVENTS: Zone 1's Guard is not for hire before the frontier event
    : !hired
    ? `<button type="button" class="gold" data-power-hire="${esc(k)}" ${g.coin < price ? 'disabled' : ''}>${esc(t('power.hire', { n: price }))}</button>`
    : canTeam ? `<button type="button" class="gold" data-power-party="${esc(k)}">${esc(t(inParty ? 'power.leaveTeam' : 'power.joinTeam'))}</button>` : '';
  return `<div class="power-sheet" role="dialog" aria-modal="true" aria-label="${esc(name)}">
    <header class="pw-head"><span class="pw-big"><img src="${esc(revisedImageUrl(p.icon))}" alt=""></span>
      <div><h3>${esc(name)}</h3><p>${esc(t('power.of', { name: who }))}</p></div></header>
    <dl class="pw-rows">
      <div><dt>${esc(t('power.effect'))}</dt><dd>${esc(ability)}</dd></div>
      <div><dt>${esc(t('power.cooldown'))}</dt><dd>${esc(t('power.cooldownLine', { n: cd }))}${esc(t('power.moraleLine', { n: moraleCost }))}</dd></div>
      ${reader ? `<div><dt>${esc(t('power.job'))}</dt><dd>${esc(tx(def.duty))}</dd></div><div><dt>${esc(t('power.where'))}</dt><dd>${esc(t('power.niraOnly'))}</dd></div>` : ''}
      ${role ? `<div><dt>${esc(t('power.job'))}</dt><dd>${p.jobIcon ? `<img class="pw-job" src="${esc(revisedImageUrl(p.jobIcon))}" alt="">` : ''}<b>${esc(dutyText(role.name))}</b><br>${esc(dutyText(role.benefit))}<br><small>${esc(dutyText(role.cost))}</small></dd></div>` : ''}
    </dl>
    <footer class="pw-foot"><button type="button" data-power-close>${esc(t('power.close'))}</button>${buttons}</footer>
  </div>`;
}
