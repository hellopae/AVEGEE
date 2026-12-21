from paths import *
from playwright.sync_api import sync_playwright
from pathlib import Path
import os,sys,base64,json
import http.server as h,threading
class Handler(h.SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(ROOT),**kw)
 def do_GET(self):
  if self.path.split('?')[0] in ('/src/game.js','/src/ui.js'):
   data=game(self.path)
   self.send_response(200);self.send_header('Content-Type','application/javascript');self.send_header('Content-Length',str(len(data)));self.end_headers();self.wfile.write(data)
  else:super().do_GET()
 def log_message(self,*a): pass
assert 'fb5vc1' in (ROOT/'index.html').read_text()
print(ROOT)
sv=h.ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=sv.serve_forever,daemon=True).start()
pw=sync_playwright().start()
b=pw.chromium.launch(executable_path=BROWSER,args=['--single-process','--no-zygote','--disable-gpu','--disable-background-timer-throttling','--disable-dev-shm-usage'])
p=b.new_page(viewport={'width':1920,'height':1080},device_scale_factor=1)
p.on('pageerror',lambda e:print(str(e)[:130]))
zone=sys.argv[1] if len(sys.argv)>1 else "th"
def game(url):
 path=ROOT/('src/'+url.split('/')[-1].split('?')[0])
 code=path.read_text()
 if path.name=='game.js':code+='\n'+(HERE/'filmSetup.js').read_text()+'\nwindow.mk=mkCaseSoul;'
 if path.name=='ui.js':code=code.replace("    dlg.querySelectorAll('[data-execute]')","    window.act=executeCommand;window.repaint=paint;window.statePhase=()=>phase;\n    dlg.querySelectorAll('[data-execute]')")
 if path.name=="ui.js":code=code.replace("  function openMinigame(sk)", "  window.train8=openKrata;window.mini8=openMinigame; function openMinigame(sk)")
 if path.name=="ui.js":code+="\nexport {closeHeroProfile,openHeroProfile,openBag,openTalk,showVerdictCut,prepareVerdictArt};"
 if path.name=="ui.js":code=code.replace("R.mirrorPlaced=()=>", "window.optics8=mirrorCharge;R.mirrorPlaced=()=>")
 return code.encode()
lang=os.getenv('LANGUAGE8','th')
assert lang in ('en','th')
p.add_init_script("localStorage.setItem('avegee.lang','"+lang+"')")
if lang=='en':p.add_init_script(path='english.js')
if sys.argv[0].endswith('cases.py'):
 p.add_init_script("let seed8=41; Math.random=()=>((seed8=Math.imul(1664525,seed8)+1013904223>>>0)/4294967296)")
p.goto('http://127.0.0.1:%d/index.html'%sv.server_port,wait_until='domcontentloaded')
ev=p.evaluate
p.wait_for_function('!!window.G')
p.wait_for_timeout(1100)
ev(Path("clock8.js").read_text())
ev("async l=>(await import('./src/i18n.js')).setLang(l)",lang)
ev("""async z=>{window.u=await import(document.querySelector('script[src^="src/ui.js"]').src);filmSetup(G,z);clearUnlocks();G.taught.push("read","trial-calculation","interrogation-traits");u.startPlay(false)}""",zone)
p.add_style_tag(content='#boot,#enter-gate,#splash,#title{display:none!important}')
def step(ms):ev("dt=>tick8(dt)",ms)
cdp=p.context.new_cdp_session(p)
def snap(name,i):
 name="takes/"+lang+"/"+name
 Path(name).mkdir(parents=True,exist_ok=True)
 assert ev('[innerWidth,innerHeight,devicePixelRatio,document.documentElement.lang]')==[1920,1080,1,lang]
 if lang=='en':
  words=ev('localizeFrame()')
  with open('work/'+Path(name).name+'.jsonl','a' if i else 'w') as out: print(json.dumps(words,ensure_ascii=False),file=out)
 data=cdp.send("Page.captureScreenshot",{"format":"jpeg","quality":93,"optimizeForSpeed":True})
 Path(f'{name}/{i:03}.jpg').write_bytes(base64.b64decode(data['data']))
ev(Path('bounds.js').read_text())
step(75)
ev('document.querySelector("dialog[open]")?.close(); G.paused=false')
step(50)
def rec(name,n,events={},fps=24):
 stats=[]
 ev("""()=>{window.contacts=[];const c=window.__camera; if(c && typeof c.hitStop==='function'){const original=c.hitStop;c.hitStop=function(...args){contacts.push([performance.now(),...args]);return original.apply(this,args)}}}""")
 # Do not capture the hold after each attack or the unused mirror setup.
 last={'blade':20,'spear':59,'fire':56,'flameCharge':64,'combo':265,'finalkrajok':-1,'follow':145}
 for i in range(n):
  if i in events:ev(events[i]);p.wait_for_timeout(220)
  step(round((i+1)*1000/fps)-round(i*1000/fps))
  stats.append(ev("""()=>{for(let a of document.getAnimations()){if(a.saved===undefined){a.saved=performance.now();a.pause()}a.currentTime=performance.now()-a.saved}
  let q=s=>document.querySelector(s), b=G.battle, cut=q('.action-cutscene')
  return {t:performance.now(),zoom:window.__camera?.state().zoom,contacts:contacts.splice(0),card:cut?.querySelector('img')?.src.split('/img/').pop(),title:cut?.innerText,cls:cut?.className,pose:q('.fig.foe img')?.getAttribute('src'),tears:[...document.querySelectorAll('.is-relieved .relief-tear')].filter(x=>x.getClientRects().length).length,actor:b?.actorId,phase:window.statePhase?.(),dmg:b?.dmg?.foe,hp:b?.foes.map(f=>f.hp),bad:q('dialog[open]')?.innerText.match(/ตาของท่าน|เขาสวนกลับ|ลงมือได้อีก/)?.[0],frames:[...document.querySelectorAll('[data-pose-frame]')].map(x=>x.dataset.poseFrame)}
  }"""))
  if name in ('teamwest','guardasia','guardfixed','teamcyberhell','guardcyberhell'):
   sel='guard' if name.startswith('guard') else 'dam' if name=='teamwest' else 'kan'
   stats[-1]['actors']=ev('''k=>[bounds('.combat-arena [data-crew-pick="'+k+'"]'),bounds('.combat-arena .fig.foe'),G.battle.selectedFoeId,G.battle.dmg?.foeId]''',sel)
  if i<=last.get(name,64 if name.startswith(('guard','team','col','move')) else n):snap(name,i)
  if i%12==0:print(name,i,stats[-1],flush=True)
 (Path('takes')/lang/name/'log.json').write_text(json.dumps(stats,ensure_ascii=False,indent=1))
