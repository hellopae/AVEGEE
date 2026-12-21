from shot import *
mode=sys.argv[2]
ending=mode=='ending'
if ending:mode='combo'
if zone=='asia' and mode=='guard':ev('''()=>{const save=Storage.prototype.setItem; Storage.prototype.setItem=()=>{};try{window.__camera.setEnabled(false)}finally{Storage.prototype.setItem=save}}''')

print(ev("""([z,mode])=>{
 let g=G;g.level=5;for(let c of g.crew)c.morale=100;g.bossCleared.west=true;g.party.members=['nira','taan', z==='west'&&mode==='team'?'dam':z==='cyberhell'&&mode==='team'?'kan':'plerng'];g.giveLamp();g.notices=[];g.storyQueue=[]
 g.magic.lamp.level=4;g.magic.lamp.slots=['hanuman','wukong','musashi','thor']
 for(let k of g.magic.lamp.slots)g.magic.unlocked[k]=true
 Object.assign(g.abilities,{flameCharge:true,valkyrieSpear:true,teamJudgment:true,bigFire:true,ice:true,windFan:true});g.mp=g.mpMax=100;g.powers.ice=5
 if(mode==='blade'){g.weapons.owned.fafuen=true;g.weapons.equipped='fafuen'}
 if(mode==='combo'){
 g.zoneEvents.cyberhell={cyberRescue:'cleared',cyberBreach:'cleared',signalClose:'cleared'};g.refreshZoneEvents();
 g.party.finalMembers=g.crew.slice(0,5).map(c=>c.id);
 Object.assign(g.finalEventState(),{duelSeen:true,reinforcementsSeen:true,minionsCleared:3,rulersCleared:['th','asia','west','cyberhell'],phase:'bossReady',presentation:null});
 g.startFinalEncounter('boss')
 }
 else if(mode==='hanuman'){g.zoneEvents.th.prisonBreak='pending';g.startPrisonBreak()} else {g.bossPierCanTalk=()=>true;g.startZoneBoss('rematch')}
 let B=g.battle;
 if(z==='th' && mode!=='hanuman'){B.foes=B.foes.slice(0,1);B.selectedFoeId=B.foes[0].id}
 if (mode==='combo'){B.foes=B.foes.filter(f=>f.boss);B.selectedFoeId=B.foes[0].id;B.team=g.party.finalMembers;B.foes[0].hp=836}
 if(z==='cyberhell' && mode!=='combo'){
 let f=B.foes[0];Object.assign(f,{sp:'boss-frontier-cyberhell',who:'แม่ทัพปีศาจ'});B.who=f.who;B.sp=f.sp;B.foes=[f];B.selectedFoeId=f.id
 }
 if(['hanuman','wukong','musashi'].includes(mode)){
 B.foes.forEach(f=>f.hp=f.maxHp=Math.max(180,f.maxHp));B.summoned={key:mode,left:3,at:Date.now()-5000,leaving:0}
 }
 B.prepStarted=true;g.beginBattleTurns()
 window.pick=id=>{B.turnQueue.remaining=[id,'you',...g.battleActors().map(a=>a.id)].filter((v,i,a)=>a.indexOf(v)==i).map(id=>({id,side:'ally'})).concat(B.foes.map(f=>({side:'foe',id:f.id})));g.beginBattleTurns()}
 pick('you');u.openBattle(()=>{})
 return [B.sp,B.who,g.battleActors().map(a=>a.id),g.guard.id]
}""",[zone,mode]))
step(300);p.wait_for_timeout(4500);step(160)
def shot(name,who,cmd,n):
 print(name,ev("""([who,cmd])=>{pick(who);repaint();if(G.battle.actorId!==who)throw Error('actor '+G.battle.actorId+' expected '+who);window.act(cmd);return [G.battle.actorId,G.battle.commandBusy,G.battle.summoned?.key]}""",[who,cmd]))
 p.wait_for_timeout(250)
 if ending:
  for i in range(22):step(round(10000*(i+1)/24)-round(10000*i/24))
  rec('follow',160,fps=24)
 else:rec(name,n,fps=24)
 step(400)
 print(ev('[G.battle.commandBusy,G.battle.actorId,G.battle.summoned?.key,G.battle.foes[0].hp,statePhase()]'))
if mode in ('blade','fire','flameCharge'):shot(mode,'you','atk' if mode=='blade' else mode,68)
elif mode=='spear':
 shot('spear','you','valkyrieSpear',68)
elif mode=='team':
 actor,skill=('taan','laborJudgment') if zone in ('asia','cyberhell') else ('plerng','copperInferno')
 if zone=='west':actor,skill='dam','shadowCleaver'
 if zone=='cyberhell':actor,skill='kan','karmaFracture'
 who=zone+':'+actor
 print(ev("([id,s])=>{let z=G.training.zones[G.zone]||={};z[id]={moves:{[s]:{successes:2,high:true,unlocked:true}}};pick(id);return G.skillWhy(s)}",[who,skill]))
 shot('team'+zone,who,skill,69)
elif mode=='guard':
 shot('guard'+zone,ev('G.guard.id'),'guard',77)
elif mode=='combo':
 shot('combo','you','teamJudgment',279)
else:
 shot('move'+mode,'summon:'+mode,'helper:move',81)
print(ev('[G.battle?.comboHits, G.battle?.foes.map(x=>x.sp)]'))
b.close()
