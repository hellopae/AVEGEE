import {frontierSession} from './src/frontier.js';
import {TUTOR,STATIONS,ZONE_EVENTS,FRONTIER} from './src/data.js';
import {AUDIO} from './src/sfx.js';
import * as ui from './src/ui.js';
import {interrogateBoss,mirrorBoss,sentenceBoss,bossJusticeAnswer} from './src/boss-justice.js';
import {storyOf} from './src/story.js';
const g=window.G,$=s=>document.querySelector(s),dlg=$('#dlg'),wait=ms=>new Promise(r=>setTimeout(r,ms));
const prefix=location.pathname.split('/')[1],after=prefix==='after',mode=location.search.slice(1);
const report=(...v)=>fetch('/report',{method:'POST',body:JSON.stringify([prefix,...v])});
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
const until=async(fn,msg)=>{for(let i=0;i<150;i++){if(fn())return;await wait(80)}throw Error(msg+' '+dlg.innerText.slice(0,100))};
const click=s=>{check($(s),'missing '+s);$(s).click()};
async function send(name,cv){
 const body=await new Promise(r=>cv.toBlob(r));
 await fetch('/'+prefix+'-'+name+'.png',{method:'POST',body});
}
async function shot(name,el=dlg){
 await wait(650);
 await report(name,dlg.open?dlg.innerText.slice(0,130):'map');
 if(el instanceof HTMLCanvasElement)return send(name,el);
 const cv=await html2canvas(el,{scale:1,backgroundColor:null,logging:false,imageTimeout:2200,
   // html2canvas does not understand the native dialog top layer or isolation:isolate.
   // Preserve the browser's layer order in the capture clone only.
   onclone:doc=>{
     const world=doc.querySelector('dialog[open] .reward-world-image');
     if(world)world.style.zIndex='0';
     const receipt=doc.querySelector('dialog.battle-reward[open]');
     if(receipt)receipt.style.zIndex='2147483647';
   },
   ignoreElements:e=>['boot','splash','title','enter-gate'].includes(e.id)});
 await send(name,cv);
}
const station=k=>STATIONS.find(d=>d.k===k);
function build(k){if(!g.has(k))g.stations.push({def:station(k),build:0,slots:[],fire:0})}
async function close(){dlg.close();await wait(350)}
async function town(k){
 const d=station(k);
 Object.assign(g.player,{x:d.x,y:d.y+10,tx:null,ty:null,path:null});ui.refresh();await wait(800);
}
async function review(){
 AUDIO.on=false;g.save=()=>true;g.taught=[...TUTOR.map(t=>t.k),'court-first-steps'];
 $('#enter-gate').hidden=true;
 g.syncDiscoveries();while(g.discoveryQueue.length)g.acknowledgeDiscovery(g.discoveryQueue[0]);
 ui.startPlay(false);await wait(1000);g.coin=900;g.onChange=()=>{};
 if(dlg.open)await close();
 await report('begin',mode,g.stations.map(s=>s.def.k));
 if(!mode||mode==='main'||mode==='border'||mode==='recheck'){
   g.zoneCases.th=9;g.zoneEvents.th={prisonBreak:'cleared',devaTest:'cleared',frontierBreach:'pending'};
   Object.assign(g.player,{x:FRONTIER.x,y:FRONTIER.y});ui.openBorder();
   await until(()=>$('#frw-cv'),'frontier');await shot('EV8-entry');
   for(const button of ['back','start']){
    click('#frw-nira');await wait(240);if($('[data-frontier-crew]'))click('[data-frontier-crew]');click('[data-frontier-'+button+']');await wait(800);
    await shot('EV8-'+button);await report('enemies',$('#frw-count').textContent);
    if(after){
      const boss=frontierSession('th:frontierBreach').enemies.find(e=>e.id==='breach:boss');
      check(boss?.boss,'missing invasion boss');
      await report('boss after Nira',button,boss.id,boss.name);
    }
   }
   g.zoneEvents.th.frontierBreach='cleared';await close();if(mode==='border'||mode==='recheck')return;
   g.zoneCases.th=12;g.storyCaseDone.sitaledger=true;g.sitaChoice='hold';
   ui.openZoneEventAlert(ZONE_EVENTS.th.find(e=>e.k==='sitaHanuman'));
   await shot('UI20-alert');click('[data-event-prep=nira]');await shot('UI20');
   if(after){check(dlg.classList.contains('team-manage'),'team dialog');click('[data-team-party]')}
   await close();check($('[data-event-prep=nira]'),'did not return');await shot('UI20-return');await close();
   ui.openDlg('intro-comic-dialog');ui.renderStoryComic(dlg,storyOf('sita-hanuman-open-hold'),()=>dlg.close());click('[data-story-next]');
   await shot('TX18');await close();
   build('dab');ui.openStation('dab');await wait(800);await shot('MP1a-UI1b');
   click('[data-npc=sword-training]');await shot('MP1a-training');await close();
 }
 if(mode==='win'||mode==='court'||mode==='receipt'){
   g.zoneCases.th=9;g.zoneEvents.th={prisonBreak:'cleared',devaTest:'cleared',frontierBreach:'pending'};
   const b=g.startFrontierBreach();check(b,'breach did not start');
   for(let wave=1;wave<=4;wave++){
     for(const f of b.foes){f.hp=1;f.atk=[0,0]}
     for(const f of b.foes){g.selectFoe(f.id);g.battleAct('atk')}
     if(wave<4)g.advanceFrontierBreachWave();
   }
   g.completeBattleInterlude();g.breachFinaleStrike();g.endBattle();
   await report('win',b.over,b.justiceDocket,g.pendingReward,g.notices,g.has('canteen'));
   check(b.over==='win' && b.justiceDocket,'court');
   while(g.storyQueue.length)g.completeStory();
   interrogateBoss(g);mirrorBoss(g);
   check(sentenceBoss(g,bossJusticeAnswer(g)),'sentence');
   while(g.storyQueue.length)g.completeStory();
   check(!g.bossJustice.active,'release');
   if(mode==='receipt'){
     for(let i=0;i<120 && document.documentElement.dataset.bootReady!=='true';i++)await wait(500);
     await wait(2000);
   }
   await wait(900);
   ui.openBattleReward();await wait(850);
   const world=$('.reward-world-image');
   if(world)await world.decode();
   if(mode==='receipt'){
     check(after?!world:world?.naturalWidth>0,'receipt backdrop');
     await report('receipt',world?.src||'town',g.zone,g.player.x,g.player.y);
     await shot('UI13-receipt',document.body);
     return;
   }
   await shot('UI13',document.body);await close();
   if(after){check(g.notices.includes('build-open-canteen'),'missing notice');ui.openStoryNotice('build-open-canteen');await shot('EV14-notice');await close()}
   const old=g.snapshot();delete old.canteenVersion;g.restore(old);
   await town('canteen');await shot('EV14',document.body);
   await report('kitchen after legacy reload',g.has('canteen'));
   if(after)check(!g.has('canteen'),'auto construction');
 }
 if(mode==='labels'){
   g.zoneEvents.th={prisonBreak:'cleared'};g.zoneCases.th=6;g.level=2;
   for(const k of ['sawan','lokan']){
     await town(k);await wait(1700);
     await report('E',k,$('#town-action').innerText);
     await shot('UI2-E-'+k,document.body);
     if(after)check(!$('#town-action').innerText.includes('เปิด'),'lock text');
   }
 }
 if(mode==='build'){
   g.zoneCases.th=9;g.zoneEvents.th={prisonBreak:'cleared',devaTest:'cleared',frontierBreach:'cleared'};
   await town('canteen');await wait(2400);
   await report('E','canteen',$('#town-action').innerText);
   check(!g.has('canteen') && !g.buildLocked('canteen'),'expected an empty lot');
   await shot('EV14-lot',document.body);
   document.addEventListener('keydown',async e=>{
     if(!e.isTrusted||e.code!=='KeyE')return;
     await wait(500);await report('E pressed',e.isTrusted,dlg.innerText);
     await shot('EV14-build');
     check($('#bd') && !$('#bd').disabled,'build option unavailable');
     click('#bd');await wait(700);
     await report('ordered',g.has('canteen'),g.stations.map(s=>s.def.k));
     check(g.has('canteen'),'build command failed');
     await shot('EV14-ordered',document.body);
     window.top.location='/before?receipt';
   });
 }
 if(mode==='deva'||mode==='counter'){
   g.zoneEvents.th={prisonBreak:'cleared',devaTest:'pending'};
   const b=g.startDevaTest();check(b,'deva');ui.openBattle();
   await wait(1200);await report('deva',Array.from(dlg.querySelectorAll('button')).filter(b=>b.offsetWidth).map(b=>b.outerHTML.slice(0,115)).slice(-16));
   await shot('BT23b');
   if(mode==='counter'){
     click('[data-command=attack]');await wait(200);
     if($('.choose-target'))click('.choose-target');
     await wait(600);
     await report('battle action',b.turn,b.lastAction?.action,dlg.innerText.slice(-250));
     check(!dlg.innerText.includes('เขาสวนกลับ'),'red counter label');
     await shot('BT23b-action');
   }
 }
 if(!mode||mode==='town'){
   g.zoneEvents.th={prisonBreak:'cleared'};g.zoneCases.th=6;g.level=2;
   for(const k of ['sawan','lokan','lan','krajok']){await town(k);await shot('UI2-'+k,$('#cv'))}
   await town('dab');g.mobs.push({id:2026,x:g.player.x+12,y:g.player.y+8,kind:0,hp:10});
   await wait(650);if(after){check(g.battle?.kind==='mob','auto fight');await shot('EV6b')}else await shot('EV6b',document.body);
 }
 if(['breath','manual','mouse','key','frames',''].includes(mode)){
   if(dlg.open)await close();g.battle=null;g.mobs=[];build('sawan');ui.openStation('sawan');
   await wait(1000);
   const R=window.reviewRoom;
   const frame=async label=>{
     const cv=document.createElement('canvas');cv.width=1400;cv.height=750;
     const ctx=cv.getContext('2d');
     for(const layer of [...dlg.querySelectorAll('.st-room canvas')].sort((a,b)=>(+a.style.zIndex||0)-(+b.style.zIndex||0))){
       if(layer.width && layer.height)ctx.drawImage(layer,0,0,1400,750);
     }
     await report('frame',label,R.pos(),R.isLocked());
     await send('RM15-'+label,cv);
   };
   if(mode==='frames'){
     const raf=window.requestAnimationFrame;
     window.requestAnimationFrame=fn=>fn.name==='frame'?0:raf.call(window,fn);
     await wait(400);
     await frame('00');
   }
   click('#st-drill');
   if(mode==='frames'){
     for(let i=1;i<=32;i++){
       for(let j=0;j<4;j++)R.tick(50);
       if(i<16||i%5===0)await frame('sit-'+String(i).padStart(2,'0'));
       if(!$('.approaching'))break;
     }
   }
   await until(()=>$('.mg-stage button.gold:not(:disabled)')&&!$('.approaching'),'start');
   // For trusted input tests advance the panel clock to each overlap, then wait for physical input.
   let tick;
   if(['mouse','key'].includes(mode)){
     const raf=requestAnimationFrame;
     window.requestAnimationFrame=fn=>fn.name==='loop'?(tick=fn,0):raf.call(window,fn);
   }
   click('.mg-stage button.gold');await until(()=>$('.tr-hold'),'hold');
   const b=$('.tr-hold'),r=b.getBoundingClientRect();
   await report('button',r,document.elementsFromPoint(r.x+r.width/2,r.y+r.height/2).map(e=>e.className||e.id||e.tagName));
   for(const event of ['pointerdown','pointerup','keyup','keydown','pointercancel','lostpointercapture'])b.addEventListener(event,e=>report(event,e.isTrusted,e.key,$('.meditation-wave')?.style.transform,b.ariaPressed));
   new MutationObserver(()=>{const t=$('.tr-info')?.textContent;if(t&&!t.includes('0/5')&&t.split(' ·')[0]!==b.last){b.last=t.split(' ·')[0];report('score',t)}}).observe($('.mg-stage'),{subtree:true,childList:true});
   if(mode==='frames'){
     await wait(800);R.tick(0);await frame('seated');
     await shot('MN15c-RM15');click('.mg-x');
     for(let i=1;i<=12;i++){
       R.tick(100);await frame('rise-'+String(i).padStart(2,'0'));
     }
     R.tick(2000);await frame('stand');check(!R.isLocked(),'movement still locked');
     R.walkTo(.70,.74);for(let i=0;i<10;i++)R.tick(50);await frame('walk');
     check(R.pos()[0]<.775,'cannot walk');
   } else if(tick){
     let now=0,hits=0;tick(now);
     const advance=n=>{for(let i=0;i<n;i++)tick(now+=100)};
     advance(mode==='mouse'?24:10);
     const down=mode==='mouse'?'pointerdown':'keydown',up=mode==='mouse'?'pointerup':'keyup';
     b.addEventListener(down,e=>{if(e.isTrusted&&mode==='key'&&['Enter',' '].includes(e.key)&&!e.repeat)advance(14)});
     b.addEventListener(up,async e=>{
       if(!e.isTrusted||mode==='key'&&!['Enter',' '].includes(e.key))return;
       tick(now);hits++;
       const score=$('.tr-info')?.textContent||$('.mg-stage').innerText;
       const logged=report('trusted',mode,hits,score);
       check(hits===5?g.stationDrills.sawan===1:score.includes(hits+'/5'),'wrong score');
       if(hits<5)advance(mode==='mouse'?35:21);
       else {await logged;await wait(1500);await shot('MN15c-'+mode+'-5');click('.mg-stage button');await report('unlocked',R.pos(),R.isLocked());if(mode==='key')window.top.location='/after?mouse';else window.top.location='/after?recheck'}
     });
   } else if(mode!=='manual')await shot('MN15c-RM15');
 }
 await report('done',mode)
}
review().then(()=>{const next={"beforereceipt":"after?receipt","afterrecheck":"before?labels","beforelabels":"after?labels","afterlabels":"before?counter","beforecounter":"after?counter","aftercounter":"after?build","beforecourt":"after?court","aftercourt":"after?key","beforeborder":"before?win","beforewin":"before?deva","beforedeva":"after?main","aftermain":"after?win","afterwin":"after?town","aftertown":"after?deva","afterdeva":"after?frames","afterframes":"after?mouse"}[prefix+mode];if(next)window.top.location="/"+next}).catch(e=>report(e.stack));
