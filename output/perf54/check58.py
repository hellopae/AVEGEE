"""FPS58 behaviour: idle poses still move, commands still play, the enemy answers.  python3 check58.py <port> <outdir> [W H DPR]
Cerberus fight: attack, then the three-way move. A zone 1 map fight: the enemy's idle sprite (combat-sprites) and Yama's resting sword."""
import json,os,sys,time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cerb58 import *
from playwright.sync_api import sync_playwright
port,out=sys.argv[1:3]; W,H,DPR=(int(sys.argv[3]),int(sys.argv[4]),float(sys.argv[5])) if len(sys.argv)>5 else (1792,958,2); os.makedirs(out,exist_ok=True)
tag=f'{W}x{H}'
# how often each picture in the arena changes while nobody commands, over 5 s
IDLE="""async()=>{const D=document.querySelector('#dlg'),seen={};const t0=performance.now()
 while(performance.now()-t0<5000){await new Promise(requestAnimationFrame)
  for(const [n,c] of [...D.querySelectorAll('.combat-arena canvas.combat-pose-atlas,.combat-arena canvas.yama-sword-idle,.combat-arena [data-crew-pick*=nira] canvas')].entries()){
   const f=c.dataset.frame||c.closest('[data-pose-frame]')?.dataset.poseFrame||'';const k=(c.className||'nira')+'#'+n;const s=seen[k]||(seen[k]=new Set());s.add(f)}}
 return Object.fromEntries(Object.entries(seen).map(([k,v])=>[k,v.size]))}"""
MENU="!!document.querySelector('#dlg [data-command=\"attack\"]:not([disabled])')&&!G.battle?.commandBusy"
def command(pg,steps,label):
    t=time.time()
    for q in steps:
        pg.locator(q).first.click(force=True,timeout=30000); pg.wait_for_timeout(700)
    pg.wait_for_timeout(1500)
    if label=='attack': pg.screenshot(path=f'{out}/{tag}-during-attack.jpg',type='jpeg',quality=85,scale='css')
    pg.wait_for_function(MENU+"||G.battle?.over",timeout=90000); print(tag,label,'done in %.1f s'%(time.time()-t),flush=True)
    pg.wait_for_timeout(1500)
with sync_playwright() as pw:
    with fight(pw,port,W=W,H=H,DPR=DPR) as (br,pg,team,errs):
        print(tag,team,'idle frames seen in 5 s',pg.evaluate(IDLE))
        pg.screenshot(path=f'{out}/{tag}-fight.jpg',type='jpeg',quality=85,scale='css')
        pg.evaluate("()=>{const b=G.battle;b.actorId='you';for(const f of b.foes){f.maxHp=9000;f.hp=9000}}")
        command(pg,['#dlg [data-command="attack"]','#dlg .fig.foe.choose-target'],'attack')
        pg.evaluate("()=>{const b=G.battle;G.abilities.teamJudgment=true;G.mp=G.mpMax;b.teamReadyTurn=0;b.turnQueue.remaining=[{id:'you',side:'ally'},...b.turnQueue.remaining.filter(t=>t.id!=='you')];G.beginBattleTurns();b.actorId='you';u.openBattle()}")
        pg.wait_for_timeout(2500)
        if pg.locator('#dlg [data-command="power"]').count():
            command(pg,['#dlg [data-command="power"]','#dlg [data-act="teamJudgment"]','#dlg .fig.foe.choose-target'],'team move')
        breathing=pg.evaluate("()=>document.getAnimations().filter(a=>a.animationName==='battleBreath').map(a=>[a.playState,Math.round(a.currentTime)])")
        pg.wait_for_timeout(300)
        print(tag,'after the turns breathing',breathing,pg.evaluate("()=>document.getAnimations().filter(a=>a.animationName==='battleBreath').map(a=>[a.playState,Math.round(a.currentTime)])"))
        pg.screenshot(path=f'{out}/{tag}-after-turns.jpg',type='jpeg',quality=85,scale='css')
        print(tag,'errors',errs)
        # a plain map fight in zone 1
        pg.evaluate("()=>{const D=document.querySelector('#dlg');if(D.open)D.close();G.battle=null}")
        r=pg.evaluate("""async()=>{await zone('th');stations();const ga=G.guardActive;G.guardActive=()=>false;G.mobs.push({id:901,kind:0,x:G.player.x,y:G.player.y});const b=G.startMobBattle(G.mobs.length-1);G.guardActive=ga;if(!b)return 'refused';u.openBattle()
          return await until(()=>D.querySelector('.combat-arena')&&!D.classList.contains('battle-staging'),60000)?'ok':'no arena'}""")
        if r=='ok':
            pg.wait_for_timeout(4000); print(tag,'map fight idle frames seen in 5 s',pg.evaluate(IDLE),'breathing',pg.evaluate("()=>document.getAnimations().filter(a=>a.animationName==='battleBreath').map(a=>a.playState)"))
            pg.screenshot(path=f'{out}/{tag}-map-fight.jpg',type='jpeg',quality=85,scale='css')
        else: print(tag,'map fight',r)
        print(tag,'errors',errs)
