from shot import *
if sys.argv[2]=="4":ev(Path("sync.js").read_text())
num=int(sys.argv[2])
print(ev("""async n=>{
 let g=G;g.party.members=['nira'];g.notices=[];g.storyQueue=[];g.battle=null;g.level=5;
 const {FRONTIER}=await import('./src/data.js'),{recordBossGuideWin}=await import('./src/boss-guides.js')
 g.giveLamp();g.bossCleared.asia=g.bossCleared.west=true;g.hp=g.hpMax=500
 recordBossGuideWin(g,{over:'win',zone:'west',kind:'zoneBoss'});g.home67={phase:'waiting'};g.player.x=FRONTIER.x;g.player.y=FRONTIER.y;g.joinHome67()
 for(let i=0;i<40&&g.storyQueue.length;i++)g.completeStory()
 g.notices=[];g.pendingReward=null;g.beginBorderDungeon('cyberhell')
 for(let i=1;i<n;i++)g.zoneEvents.west['colS'+i]='cleared'
 let B=g.startColosseumBout();B.prepStarted=true;
 let f=B.foes[0];f.hp=Math.floor(f.maxHp*.45);B.foeHp=f.hp
 f.sk={turns:6,pending:'colMove'+n,used:{},lastUse:{},spawned:0};
 B.turnQueue={version:1,wave:B.wave||0,round:3,remaining:[{id:f.id,side:'foe'},{id:'you',side:'ally'}]};g.beginBattleTurns()
 u.openBattle(()=>{});return [B.who,f.sp,f.skills?.length,g.currentBattleTurn(),g.battleActors().map(a=>a.id)]
 }""",num))
p.wait_for_timeout(650);step(400);p.wait_for_timeout(360)
rec('col'+str(num),80,fps=24)
b.close()
