from shot import *
for z,to in zip(['th','asia','west','cyberhell'],['asia','west','cyberhell',None]):
 ev("""z=>{filmSetup(G,z);G.notices=[];G.storyQueue=[];G.battle=null;G.zoneTravel.active=null;G.paused=false;clearUnlocks();G.onChange()}""",z)
 step(180);p.wait_for_timeout(650)
 ev("document.querySelector('dialog[open]')?.close();G.paused=false")
 p.keyboard.down('ArrowDown');step(310)
 rec('town'+z,25,fps=15)
 p.keyboard.up('ArrowDown')
 if to:
  print(ev("""async to=>{
   const {FRONTIER}=await import('./src/data.js'),g=G
   Object.assign(g.player,{x:FRONTIER.x,y:FRONTIER.y})
   g.bossCleared[g.zone]=true
   g.zoneTravel.visited[g.zone]=true
   if(g.zone==='west'){
    g.bossCleared.asia=true;g.giveLamp()
    const {recordBossGuideWin}=await import('./src/boss-guides.js')
    recordBossGuideWin(g,{over:'win',zone:'west',kind:'zoneBoss'});g.home67={phase:'waiting'};g.joinHome67()
    for(let i=0;i<40&&g.storyQueue.length;i++)g.completeStory()
    g.notices=[];g.pendingReward=null
   }
   const ok=g.beginBorderDungeon(to);if(ok)u.openDungeon();return ok
  }""",to))
  step(230);p.wait_for_timeout(900)
  print(ev("document.querySelector('dialog[open]')?.innerText.slice(0,180)"))
  ev("document.querySelector('.dungeon-stage canvas')?.focus()")
  p.keyboard.down('ArrowRight');p.keyboard.down('ArrowUp');step(350)
  rec('hike'+z,28,fps=16)
  p.keyboard.up('ArrowRight');p.keyboard.up('ArrowUp')
  ev("document.querySelector('dialog[open]')?.close()");step(200)
b.close()
