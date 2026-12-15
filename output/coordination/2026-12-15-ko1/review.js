// Evidence only. Uses the shipped dialogs, a fresh in-memory game and the room's manual frame clock.
import {TUTOR} from './src/data.js';
import {AUDIO} from './src/sfx.js';
import {startPlay,openBattle} from './src/ui.js';
import {actorFromLegacy, syncRoster} from './src/roster.js';
import {teaRoom} from './src/tea-recovery.js';
const g=window.G, dlg=document.querySelector('#dlg'), wait=ms=>new Promise(r=>setTimeout(r,ms));
const report=value=>fetch('/report',{method:'POST',body:JSON.stringify(value)});
const check=(ok,msg)=>{if(!ok)throw new Error(msg)};
const until=async(fn,msg)=>{for(let i=0;i<150;i++){if(fn())return;await wait(80)}throw Error(msg+' '+dlg.innerText.slice(0,100))};
const shot=async name=>{
  await Promise.all([...dlg.querySelectorAll('img')].map(im=>im.decode().catch(()=>{})));
  await wait(260);
  let cv;
  if(name.startsWith('B-')){
    const room = dlg.querySelector('.st-room'), box=room.getBoundingClientRect();
    cv=document.createElement('canvas');cv.width=box.width;cv.height=box.height;
    const ctx=cv.getContext('2d');
    const layers=[...room.querySelectorAll('canvas')].sort((a,b)=>(parseInt(a.style.zIndex)||0)-(parseInt(b.style.zIndex)||0));
    for(const layer of layers)if(layer.width && layer.height)ctx.drawImage(layer,0,0,cv.width,cv.height);
    const bubble=dlg.querySelector('.nira-wakeup');
    if(bubble){
      const rect=bubble.getBoundingClientRect();
      const speech=await html2canvas(bubble,{scale:1,backgroundColor:null,logging:false});
      ctx.drawImage(speech,rect.left-box.left,rect.top-box.top);
    }
  } else cv=await html2canvas(dlg,{scale:1,backgroundColor:'#190e14',logging:false,imageTimeout:3000,ignoreElements:e=>e.id==='splash'||e.id==='title'||e.id==='enter-gate'});
  await fetch('/'+name+'.png',{method:'POST',body:await new Promise(r=>cv.toBlob(r))});
};
async function hanuman(){
  g.zoneCases.th=12;
  g.storyCaseDone.sitaledger=true;
  g.zoneEvents.th={prisonBreak:'cleared',devaTest:'cleared',frontierBreach:'cleared',sitaHanuman:'pending'};
  g.sitaChoice='hold';
  const b=g.startZoneEvent('sitaHanuman');
  b.youHp=1; g.enemyTarget=()=>({id:'you'});
  for(let i=0;i<8&&!b.over;i++)g.battleAct('atk');
  check(b.over==='lose','loss');
  openBattle();
  await until(()=>dlg.querySelector('[data-fin]'),'battle result');
  const finish=dlg.querySelector('[data-fin]');
  await report({button:finish.textContent});
  check(finish.textContent==='ฟังนางสีดา','wrong exit button');
  finish.click();
  await report({result:b.over, hp:g.hp, status:g.zoneEvents.th.sitaHanuman,queue:g.storyQueue, recovery:g.pendingRecovery});
  for(const [key,name] of [['sita-hanuman-lose','01-loss'],['sita-hanuman-win','02-stop'],['sita-phantom','04-phantom'],['sita-lamp','05-lamp'],['sita-return-hold','07-return']]){
    await until(()=>dlg.open && g.storyQueue[0]?.key===key && dlg.querySelector('[data-story-skip]'),key);
    await shot('A-'+name);
    if(['02-stop','05-lamp'].includes(name)){
      dlg.querySelector('[data-story-next]').click();
      await shot(name==='02-stop'?'A-03-apology':'A-06-flame');
    }
    dlg.querySelector('[data-story-skip]').click();
  }
  await until(()=>dlg.open && dlg.querySelector('[data-notice-ok]'),'notice');
  while(g.notices.length && g.notices[0]!=='lamp-received'){dlg.close();await wait(350)}
  await until(()=>dlg.open && g.notices[0]==='lamp-received','lamp');
  await report({owned:g.magic.lamp.owned,notice:g.notices[0],text:dlg.innerText});
  await shot('A-08-received');
  dlg.close();await wait(400);
}
async function tea(zone,skip){
  if(dlg.open)dlg.close();
  g.zone=zone;g.outfit=zone;g.hp=1;g.guard=actorFromLegacy({x:950,y:600},zone,'guard');
  g.roster={}; syncRoster(g);
  g.battle={kind:'mob',who:'KO1',over:'lose',youHp:0,zone};
  g.guard.morale=0;g.endBattle();
  await until(()=>dlg.open && dlg.querySelector('#st-cv'),'tea '+zone);
  const r=window.__room;
  await wait(1100); r.tick(0); await wait(600);
  const state=()=>({teaOpen:!!(dlg.open && dlg.querySelector('#st-cv')),zone,beat:r.recoveryBeat(),pos:r.pos(),hp:g.hp,guard:g.guard.morale,dialog:dlg.open,rest:g.pendingRecovery,
    cast:r.departures().map(p=>[p.actor.k,p.phase,...p.point])});
  if(skip){
    r.tick(2300);
    const button = dlg.querySelector(skip==='close'?'.st-controls [data-close]':'#st-skip-recovery');
    const box = button.getBoundingClientRect();
    check(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2)===button,'covered '+skip);
    button.click();
    await wait(500);await report({skip,...state()});
    check(!g.pendingRecovery && g.hp===g.hpMax && g.guard.morale===50 && state().teaOpen===(skip==='button'),skip);
    if(dlg.open)dlg.close();await wait(350);return;
  }
  let prev=0;
  for(const ms of [0,2100,2650,3700,5230,5450,5700,5980,6220,6800,7450,7690,8000,8490,9200,9850]){
    r.tick(ms-prev);prev=ms;await wait(160);r.tick(0);
    if(zone==='th'||ms===9850){await report({ms,...state()});await shot('B-'+zone+'-'+String(ms).padStart(5,'0'))}
  }
  check(!g.pendingRecovery && dlg.open && JSON.stringify(r.pos().slice(0,2))===JSON.stringify(teaRoom(zone).wake),'wake '+zone);
  r.walkTo(.5,.7);r.tick(200);await report({walk:state()});
  dlg.close();await wait(400);
}
async function review(){
  await report('begin');
  AUDIO.on=false;
  g.save=()=>true;
  g.taught=[...TUTOR.map(t=>t.k),'court-first-steps'];
  document.querySelector('#enter-gate').hidden=true;
  g.syncDiscoveries();while(g.discoveryQueue.length)g.acknowledgeDiscovery(g.discoveryQueue[0]);
  startPlay(false);
  await wait(600);
  await hanuman();
  // Step the room explicitly to sample the short transition without screenshot latency.
  const raf=window.requestAnimationFrame;
  window.requestAnimationFrame=fn=>fn.name==='frame'?0:raf.call(window,fn);
  for(const skip of ['button','close'])await tea('th',skip);
  for (const z of ['th','asia','west','cyberhell'])await tea(z);
  await report('done');
}
review().catch(e=>report(e.stack));
