"""FPS58 before/after: (1) where the breathing boss is on screen over 2.4 s, (2) the same still moment of the fight (weather off, breathing held
at the same point) for a pixel comparison, (3) the fight with weather as the player sees it.   python3 shots58.py <port> <outdir> <label>"""
import json,os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cerb58 import *
from playwright.sync_api import sync_playwright
port,out,label=sys.argv[1:4]; os.makedirs(out,exist_ok=True)
SAMPLE="""async()=>{const el=document.querySelector('#dlg .fig.foe'),seen=[];const t0=performance.now()
 while(performance.now()-t0<2500){await new Promise(requestAnimationFrame);seen.push(getComputedStyle(el).translate)}
 const ys=seen.map(s=>parseFloat(s.split(' ')[1]||0));let changes=0,step=0;for(let i=1;i<ys.length;i++)if(ys[i]!==ys[i-1]){changes++;step=Math.max(step,Math.abs(ys[i]-ys[i-1]))}
 return {frames:seen.length,changesPerSecond:+(changes/2.5).toFixed(1),top:+Math.min(...ys).toFixed(2),bottom:+Math.max(...ys).toFixed(2),largestStepCssPx:+step.toFixed(3)}}"""
HOLD="""()=>{document.querySelector('#dlg .cam-world').classList.add('cam-frozen')
 return new Promise(r=>setTimeout(()=>{for(const a of document.getAnimations())if(a.animationName==='battleBreath'){a.pause();a.currentTime=600}setTimeout(r,600)},200))}"""
with sync_playwright() as pw:
    with fight(pw,port) as (br,pg,team,errs):
        motion=pg.evaluate(SAMPLE); print(label,'breathing',motion)
        pg.screenshot(path=f'{out}/{label}-weather.png')
    with fight(pw,port,init=["localStorage.setItem('avegee.weather','off')"]) as (br,pg,team,errs2):
        pg.evaluate(HOLD); pg.screenshot(path=f'{out}/{label}-still.png')
    json.dump({'team':team,'motion':motion,'errors':errs+errs2},open(f'{out}/{label}.json','w'))
    print(label,'errors',errs+errs2)
