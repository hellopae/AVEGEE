"""FPS58: what runs while the fight only waits for a command - frame callbacks and timers by source line, CSS animations, canvas draws.
  python3 census58.py <port> <out.json>"""
import json,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cerb58 import *
from playwright.sync_api import sync_playwright
HOOK="""(()=>{const at=()=>(new Error().stack||'').split('\\n').slice(3,6).map(l=>(l.match(/\\/src\\/([^?:]+)[^:]*:(\\d+)/)||[]).slice(1).join(':')).filter(Boolean).join('<')||'?'
 const S=window.__S={};const add=(k,ms)=>{const r=S[k]||(S[k]=[0,0]);r[0]++;r[1]+=ms}
 const wrap=(name,key)=>{const raw=window[name].bind(window);window[name]=(cb,...a)=>{if(typeof cb!=='function')return raw(cb,...a);const w=key+' '+at();return raw((...x)=>{const t=performance.now();try{cb(...x)}finally{add(w,performance.now()-t)}},...a)}}
 wrap('requestAnimationFrame','raf');wrap('setTimeout','timeout');wrap('setInterval','interval')
 const ids=new WeakMap();let n=0
 for(const m of ['drawImage','clearRect','fillRect','getImageData','putImageData','fill','stroke']){const own=CanvasRenderingContext2D.prototype[m];CanvasRenderingContext2D.prototype[m]=function(...a){const c=this.canvas;if(!ids.has(c))ids.set(c,++n);add('2d '+m+' #'+ids.get(c)+' '+(c.className||'-')+' '+c.width+'x'+c.height+(c.isConnected?' on':' off'),0);return own.apply(this,a)}}
})()"""
port,out=sys.argv[1],sys.argv[2]
with sync_playwright() as pw:
    with fight(pw,port,init=[HOOK]) as (br,pg,team,errs):
        print(team)
        pg.evaluate("()=>{for(const k in __S)delete __S[k]}"); pg.wait_for_timeout(5000)
        stats=pg.evaluate("()=>__S")
        anims=pg.evaluate("""()=>document.getAnimations().filter(a=>a.playState==='running').map(a=>{const e=a.effect?.target,t=a.effect?.getTiming?.()||{};const r=e?.getBoundingClientRect();return [a.animationName||a.transitionProperty||'js',String(e?.className?.baseVal??e?.className??'').slice(0,50),a.effect?.pseudoElement||'',t.duration,String(t.iterations),r?Math.round(r.width)+'x'+Math.round(r.height):'',e?.closest('dialog')?'dlg':'page',Object.keys(a.effect?.getKeyframes?.()[0]||{}).filter(k=>!['offset','easing','composite','computedOffset'].includes(k)).join('+')]})""")
        layers=pg.evaluate(BENCH.split('LAYERS="""')[1].split('"""')[0])
        pg.screenshot(path=out.replace('.json','.jpg'),type='jpeg',quality=85,scale='css')
        json.dump({'team':team,'stats':stats,'anims':anims,'layers':layers,'errors':errs},open(out,'w'),ensure_ascii=False,indent=1)
        print('errors',errs[:3])
