import {tx,txf,txName} from './story-en.js';
import {MAGIC_MIRROR_URL} from './asset-preload.js';
import {INTENSITY_NAME as INTENSITY} from './data.js';
import {getLang,t} from './i18n.js';
import {boundFrontierKey,bossJusticeCase,bossJusticeStations,bossJusticeCrew,bossJusticeAnswer,bossArenaTrial,interrogateBoss,mirrorBoss,sentenceBoss} from './boss-justice.js';

const COURT_EN = {
  asia: {
    reading:'Akura broke through the eastern checkpoint, smashing its wooden gate and signal tower. Several guards were hurt, but none died. In his favour, he left the fallen unchained, spared the nearby village and carried every injured guard to the infirmary.',
    face:'A towering figure with dark green skin and a spiked club over one shoulder. Old shackles have left calluses on both wrists. Though barely able to stand, he holds himself upright.',
    line:'“I came because you challenged me. Chain me if you must. I won’t bow to chains.”'
  },
  west: {
    face:'An elderly man with white hair, a neatly trimmed moustache and a long black coat lined in red. He stands perfectly still, a bat-headed cane in hand. Only his wineglass trembles when someone mentions the tenants.',
    line:'“The night is young, my guest. I merely spare people from waking to things they aren’t ready to face.”'
  }
};
export const FINAL_BOUND_SPRITE='img/boss-justice/final-bound-sprite-v1.webp';
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const image=(src,alt='')=>`<img src="${esc(src)}" alt="${esc(alt)}">`;

/** The final docket uses the ordinary trial arena and command styles, not an ordinary soul queue. */
export function finalCourtModel(g) {
  const c=bossJusticeCase(g);if(!c?.final&&!c?.arena)return null;
  const stations=bossJusticeStations(g),crew=bossJusticeCrew(g),answer=bossJusticeAnswer(g),p=c.pick;
  const ready=c.phase==='trial'&&c.asked&&c.mirror&&p.station===answer.station&&p.crew===answer.crew&&p.intensity===answer.intensity;
  return {c,stations,crew,answer,ready};
}

export function finalCourtMarkup(g,{panel=null,prompt=false,assets}) {
  const m=finalCourtModel(g);if(!m)return '';
  const {c,stations,crew,answer,ready}=m,p=c.pick,shown=c.mirror;
  const bound = boundFrontierKey(c);
  const suspect = c.final ? FINAL_BOUND_SPRITE : bound ? `img/${bound}.webp` : assets.foe;
  const station=stations.find(s=>s.def.k===p.station),keeper=crew.find(v=>v.k===p.crew);
  const answerStation=stations.find(s=>s.def.k===answer.station),answerKeeper=crew.find(v=>v.k===answer.crew);
  const choice=({kind,key,label,src,revealed=false,selected=false})=>{
    label=kind==='crew'?txName(label):tx(label);
    return `<button type="button" class="orb-choice${revealed?' is-revealed':''}" data-justice-choice="${kind}" data-value="${esc(key)}" aria-pressed="${selected}" aria-label="${esc(label+(revealed?tx(' · กระจกเฉลย'):''))}">${image(src)}<b>${esc(label)}</b>${revealed?'<span class="reveal-mark" aria-hidden="true">✓</span>':''}</button>`;
  };
  const groups=[
    {id:'power',label:t('trial.power'),picked:shown?tx('กระจกวิเศษ ✓'):'',choices:`<button type="button" class="orb-choice${shown?' is-revealed':''}" data-justice-mirror ${shown?'disabled':''}>${image(MAGIC_MIRROR_URL)}<b>${esc(tx('กระจกวิเศษ'))}</b><i>${esc(tx(shown?'ใช้แล้ว':'จำเป็น'))}</i></button>`},
    {id:'where',label:t('trial.where'),picked:station?.def.name,choices:stations.map(s=>choice({kind:'station',key:s.def.k,label:s.def.name,src:assets.station(s.def.k),revealed:shown&&s.def.k===answer.station,selected:p.station===s.def.k})).join('')},
    {id:'keeper',label:t('trial.who'),picked:txName(keeper?.name),choices:crew.map(v=>choice({kind:'crew',key:v.k,label:v.name,src:assets.crew(v.k),revealed:shown&&v.k===answer.crew,selected:p.crew===v.k})).join('')},
    {id:'force',label:t('trial.force'),picked:INTENSITY[p.intensity],choices:[1,2,3,4,5].map(n=>choice({kind:'intensity',key:n,label:INTENSITY[n],src:`img/icon-force-${n}.webp`,revealed:shown&&n===answer.intensity,selected:p.intensity===n})).join('')},
  ];
  const caseLabel=tx(c.final?'คดีสุดท้าย':'คดีนี้');
  const guidance=!shown?txf('เลือก พลัง → กระจกวิเศษ เพื่อเปิดเผยคำตัดสิน{case}',{case:caseLabel})
    :tx(ready?'เลือกครบตามกระจกแล้ว · ออกหมายได้':'เลือก ที่ไหน ใครคุม และความแรง ตามตัวเลือกที่มีเครื่องหมาย ✓');
  const hp=Math.round(g.hp),max=g.hpMax,mp=Math.round(g.mp),mpMax=g.mpMax;
  const trialText=bossArenaTrial(c),trojan=trialText&&c.zone==='cyberhell';
  const english=getLang()==='en', testimony=english?(trialText?.en || COURT_EN[c.zone] || trialText):trialText;
  const awaiting = `${txName(trojan ? testimony.name : c.name)} · ${t('court.awaiting')}`;
  return `<div class="hud trial-hud trial-comment8 final-boss-court" data-justice-phase="${esc(c.phase)}" style="background-image:url('${esc(assets.background)}')">
    <div class="cam-world" style="background-image:url('${esc(assets.background)}')"><div class="hud-stage cam-stage-box">
      <div class="fig you" data-cam="you">${image(assets.hero,txName('ยามา'))}<span class="nm">${esc(txName('ยามา'))}</span></div>
      <div class="fig foe bound-boss" data-cam="suspect">${image(suspect,c.final?txf('{name} แพ้แล้วและถูกจับมัด',{name:txName(c.name)}):awaiting)}<span class="nm">${esc(c.final?txf('{name} · ถูกพันธนาการ',{name:txName(c.name)}):awaiting)}</span></div>
    </div></div><div class="hud-scrim"></div>
    <span class="corner-tick tl"></span><span class="corner-tick tr"></span><span class="corner-tick bl"></span><span class="corner-tick br"></span>
    <div class="top-left-icons"><button class="trial-pause" data-justice-pause aria-label="${esc(t('trial.pause'))}">${image('img/ui/icon-pause.webp?v=dr1b1-icons')}</button><button class="icon-settings-mini" data-arena-settings aria-label="${esc(t('trial.settings'))}">${image('img/ui/icon-setting2.webp?v=dr1b1-icons')}</button></div>
    <button class="trial-close" data-close aria-label="${esc(tx('ปิด · บันทึกคดีไว้'))}">${image('img/ui/icon-close.webp?v=dr1b1-icons')}</button>
    <div class="hud-body"><div class="hud-stage"><span class="trial-case-no">${esc(t('trial.caseNo'))} · ${esc(c.final?tx('บอสโซน 4'):txName(c.name))}</span>
      <section class="comment8-menu" aria-label="${esc(tx('คำสั่งออกหมาย'))}"><div class="comment8-commands">
        ${groups.map((v,i)=>`<button type="button" class="court-command${v.picked?' has-selection':''}" data-court-panel="${v.id}" aria-expanded="${panel===v.id}" style="--command-index:${i}" ${!shown&&v.id!=='power'?'disabled':''}><span>${esc(v.label)}</span>${v.picked?`<span class="court-picked"><b>${esc(tx(v.picked))}</b></span>`:''}</button>`).join('')}
        <button type="button" id="justice-sentence" class="court-command court-issue${ready?' ready':''}" style="--command-index:4" ${ready?'':'disabled'}>${esc(t('trial.warrant'))}</button></div>
        ${groups.map(v=>`<div class="court-options${panel===v.id?' is-open':''}" data-court-options="${v.id}" aria-label="${esc(v.label)}" ${panel===v.id?'':'inert'}>${v.choices}</div>`).join('')}
        <small class="court-missing" role="status">${esc(guidance)}</small>
      </section></div>
      <div class="hud-right"><div class="trial-top-actions"><button type="button" data-justice-ask>${esc(tx('สอบสวน'))}<br>${esc(tx('ข้อกล่าวหา'))}</button><button type="button" data-justice-guide><img class="tab-ico" src="img/ui/icon-book.webp?v=dr1b1-icons" alt="">${esc(tx('คำแนะนำ'))}</button></div>
        <div class="hud-card hud-rec"><h4>${esc(t('trial.readAloud'))}</h4>${trialText?`<div class="deed allegation">${esc(tx(english?(trialText.readingEn || testimony.reading):trialText.reading))}</div><p>${esc(tx(testimony.face))}</p><p>${esc(tx(testimony.line))}</p>`:`<div class="deed allegation">${esc(txf('{name} ใช้อำนาจข่มเหงวิญญาณ ปิดกั้นเส้นทางชายแดน และก่อความเดือดร้อน',{name:txName(c.name)}))}</div><p>${esc(c.final?tx('บอสพ่ายแพ้แล้ว ถูกพันธนาการและนำมาต่อหน้าศาล'):t('court.brought'))}</p>`}</div>
        <div class="hud-card hud-opt"><h4>${esc(shown?tx('กระจกวิเศษเปิดเผยคำตัดสิน'):txf('{case} · ต้องใช้กระจกวิเศษ',{case:caseLabel}))}</h4>${shown?`<p data-justice-answer>${esc(tx('✓ สถานที่:'))} <b>${esc(tx(answerStation?.def.name))}</b><br>${esc(tx('✓ ผู้คุม:'))} <b>${esc(txName(answerKeeper?.name))}</b><br>✓ ${esc(answer.intensity===5?tx('ความแรงสูงสุด'):t('trial.force'))}: <b>${esc(tx(INTENSITY[answer.intensity]))}</b></p><p>${esc(tx('เปิดเมนูแต่ละหัวข้อ แล้วเลือกตัวเลือกที่มี ✓'))}</p>`:`<p>${esc(txf('นิรา: ขอให้ท่านเลือกพลังกระจกวิเศษ เพื่อเปิดเผยสถานที่ลงทัณฑ์ ผู้คุม และ{force}ก่อนออกหมายค่ะ',{force:trojan?t('trial.force'):tx('ความแรงสูงสุด')}))}</p><button type="button" data-justice-open-power>${esc(tx('เปิดเมนูพลัง'))}</button>`}</div>
        <div class="hud-card"><h4>${esc(t('trial.saveRecord'))}</h4><div class="hud-log">${esc(tx(shown?'กระจกวิเศษเปิดเผยความจริงครบแล้ว · รอคำตัดสินจากยามา':'นิราอ่านข้อกล่าวหาต่อหน้าศาลแล้ว · รอใช้พลังกระจกวิเศษ'))}</div><p>${esc(guidance)}</p>${trojan&&ready?(english?trialText.verdictEn:trialText.verdict).map(line=>`<p>${esc(tx(line))}</p>`).join(''):''}</div>
      </div></div>
    <div class="hud-bottom"><div class="port you">${image(assets.portrait,txName('ยามา'))}<span class="who2"><b>${esc(txName('ยามา'))}</b><small>${esc(tx('ตำแหน่ง · ยมบาทน้อย'))}</small><small>${esc(t('trial.hp'))} ${hp}/${max}</small><small>${esc(t('battle.mp'))} ${mp}/${mpMax}</small><span class="trial-mpbar"><i style="width:${Math.max(0,Math.min(100,100*mp/mpMax))}%"></i></span><span class="trial-hpbar"><i style="width:${Math.max(0,Math.min(100,100*hp/max))}%"></i></span></span></div></div>
    ${prompt?`<section class="final-court-prompt" role="dialog" aria-modal="true" aria-label="${esc(tx('เลือกพลังกระจกวิเศษ'))}"><h3>${esc(tx('เลือกพลังกระจกวิเศษ'))}</h3><p>${esc(tx('นิรา: คดีนี้ต้องใช้กระจกวิเศษค่ะ'))}<br>${esc(tx('เลือก พลัง → กระจกวิเศษ แล้วเลือกสถานที่ ผู้คุม และความแรงตามคำเฉลย'))}</p><button class="gold" type="button" data-justice-open-power>${esc(tx('เปิดเมนูพลัง'))}</button></section>`:''}
  </div>`;
}

export function mountFinalBossCourt(dialog,g,hooks) {
  const docket=bossJusticeCase(g);if(!docket?.final&&!docket?.arena||!['dais','trial'].includes(docket.phase))return;
  // Reading the dossier is the first step of the ordinary arena, and is persisted.
  if(docket.phase==='dais'){interrogateBoss(g);g.save();}
  let panel=null,prompt=!docket.mirror;
  const active=()=>dialog.open&&bossJusticeCase(g)===docket&&docket.phase==='trial';
  const paint=()=>{
    if(!active())return;
    const scroll=dialog.querySelector('.hud-right')?.scrollTop||0;
    // C1226-FIX: carry Yama's live picture across the repaint, as the ordinary room does - a new <img> showed the still painting again
    const keepYama=dialog.querySelector('.fig.you img[data-yama-idle]');
    dialog.innerHTML=finalCourtMarkup(g,{panel,prompt,assets:hooks.assets});
    if(keepYama)dialog.querySelector('.fig.you img')?.replaceWith(keepYama);
    dialog.querySelector('.hud-right').scrollTop=scroll;
    hooks.onPaint?.();
    const coach=dialog.querySelector('.final-court-prompt');
    if(coach){
      coach.querySelector('button').focus();
      coach.addEventListener('keydown',e=>{if(e.key==='Tab'){e.preventDefault();coach.querySelector('button').focus();}});
    }
    dialog.querySelectorAll('[data-court-panel]').forEach(el=>el.onclick=()=>{panel=panel===el.dataset.courtPanel?null:el.dataset.courtPanel;paint();});
    dialog.querySelectorAll('[data-justice-open-power]').forEach(el=>el.onclick=()=>{prompt=false;panel='power';paint();dialog.querySelector('[data-justice-mirror]')?.focus();});
    dialog.querySelector('[data-justice-mirror]')?.addEventListener('click',()=>{
      if(!active()||docket.mirror||!mirrorBoss(g))return;
      g.save();panel=null;prompt=false;paint();hooks.onMirror?.();
    });
    dialog.querySelectorAll('[data-justice-choice]').forEach(el=>el.onclick=()=>{
      if(!active()||!docket.mirror)return;
      docket.pick[el.dataset.justiceChoice]=el.dataset.justiceChoice==='intensity'?Number(el.dataset.value):el.dataset.value;
      g.save();panel=null;paint();
    });
    dialog.querySelector('[data-justice-ask]').onclick=()=>{if(active()){interrogateBoss(g);g.save();paint();}};
    dialog.querySelector('[data-justice-guide]').onclick=()=>{prompt=true;paint();};
    dialog.querySelector('[data-justice-pause]').onclick=()=>hooks.onPause?.();
    dialog.querySelector('#justice-sentence').onclick=()=>{
      if(!active()||!finalCourtModel(g).ready)return;
      const pick={...docket.pick};
      (hooks.lead||(act=>act()))(()=>{if(active()&&sentenceBoss(g,pick)){g.save();hooks.onSentence();}});
    };
    dialog.querySelector('.comment8-menu').addEventListener('keydown',e=>{if(e.key==='Escape'){panel=null;paint();}});
  };
  paint();
}
