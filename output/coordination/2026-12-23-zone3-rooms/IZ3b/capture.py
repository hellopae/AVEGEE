from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,re,subprocess,io,base64,json,statistics
from PIL import Image,ImageDraw,ImageChops
D=Path(__file__).parent
key=sys.argv[1]
dest=D/key; dest.mkdir(exist_ok=True)
spots=json.loads((D/(key+'.points')).read_text())
base='74068ace'
def load(path,old):
 if old and (path in ['index.html','src/room.js','src/pot-souls.js'] or path.startswith('src/route-blockout/room')):
  return subprocess.check_output(['git','show',base+':'+path],text=True)
 return Path(path).read_text()
def mount(browser,query='',old=False,dpr=1,perf=False):
 browser=p.chromium.launch(args=['--single-process','--no-zygote','--disable-gpu'])
 pg=browser.new_page(viewport={'width':1000,'height':535},device_scale_factor=dpr,reduced_motion='no-preference' if perf else 'reduce')
 def serve(route):
  path=route.request.url.split(':19863/')[1].split('?')[0]
  if path=='index.html':
   head=re.search(r'<script type="importmap">.*?</script>',load(path,old),re.S)[0]
   return route.fulfill(body='<!doctype html><html>'+head+'<style>body{margin:0}.st-room{position:relative;width:100vw;height:100vh;overflow:hidden}.st-room canvas{width:100%;height:100%}#cv{width:100vw;height:100vh;display:block}</style><div class="st-room"><canvas id="cv"></canvas></div></html>',content_type='text/html')
  if not Path(path).is_file():print('404',path,flush=True);return route.fulfill(status=404,body='')
  if not path.endswith('.js'):return route.fulfill(path=path)
  code=load(path,old)
  if path=='src/room.js':
   code=code.replace('  const api = {','''  const api = { draw,step,plan,screen:()=>[px(P.x),py(P.y)],place(u,v,d){
     [P.x,P.y]=snap(u,v);direction=d;P.face=1;P.tx=P.ty=null;
   },''').replace('const flames = plan &&','const flames = !window.noFire && plan &&')
   # Only for empty comparisons remove dynamic actors, retaining cuts.
   code=code.replace('    const U = unit();\n    if (def.k', '    const cutCount=acts.length; const U = unit();\n    if (def.k').replace('    const paintActors = () => {','    if(window.empty)acts.splice(cutCount);const paintActors = () => {')
  route.fulfill(body=code,content_type='application/javascript')
 pg.on('pageerror',lambda e:print('ERROR',e,flush=True))
 pg.route('**/*',serve)
 pg.goto('http://127.0.0.1:19863/index.html'+query)
 pg.evaluate("""async ([key,blank,perf])=>{
    if(!perf)Object.defineProperty(performance,"now",{value:()=>2400});window.empty=window.noFire=blank;
    const art=await import('./src/art.js');art.bindZone(()=>'west');art.bindHeroStyle(()=>'west');
    const {createGame}=await import('./src/game.js');
    const g=window.g=createGame();g.zone='west';g.outfit='west';g.save=()=>true;g.onChange=()=>{};
    const {wideStationRoom}=await import('./src/room-art-assets.js');
    const {teaRoom}=await import('./src/tea-recovery.js'),{roomExit}=await import('./src/proximity.js'),{roomBackground}=await import('./src/zone-rooms.js');
    const r=wideStationRoom('west',key)??(key==='tea'?teaRoom('west'):{souls:[],crew:null,me:[.5,.9],walk:[.2,.65,.8,.94],act:[.5,.7]});
    const config=window.config={...r,image:roomBackground('west',key),exit:roomExit(key,'west',r)};
    const {makeRoom}=await import('./src/room.js');
    const {STATIONS}=await import('./src/data.js');
    const def=STATIONS.find(d=>d.k===key)||{k:key};
    window.rm=makeRoom(cv,g,def,config,config.image,null);
    if(!blank)rm.exitSpot=config.exit;
    window.show=(t=2400)=>rm.draw(t,null);
    window.place=([x,y,d])=>{rm.place((x+.5)/1000,(y+.5)/535,d);for(let i=0;i<6;i++)show(2200+40*i);return rm.pos().slice(0,2).map((a,i)=>+(a*(i?535:1000)).toFixed(1))};
    window.shot=(l=0,t=0,w=cv.width,h=cv.height)=>{let c=document.createElement('canvas');c.width=w;c.height=h;for(let e of [...cv.parentNode.querySelectorAll('canvas')].sort((a,b)=>a.style.zIndex-b.style.zIndex)){const a=e.getBoundingClientRect(),z=devicePixelRatio;c.getContext('2d').drawImage(e,z*a.left-l,z*a.top-t,z*a.width,z*a.height);}return c.toDataURL().split(',')[1]};
    for(let i=0;i<60;i++){show();await new Promise(r=>setTimeout(r,80));if(i>=12&&(blank||cv.dataset.yamaStyle)&&Array.from(document.querySelectorAll('canvas')).length>1)break}
    if(!blank&&!cv.dataset.yamaStyle)throw Error('Hero image unavailable')
    }""",[key,'empty' in query,perf])
 return pg
def photo(pg):
 return Image.open(io.BytesIO(base64.b64decode(pg.evaluate('shot()')))).convert('RGB')
def lights(browser):
 for label,q in [('after','?blockout=1&light=0'),('light','?blockout=1')]:
  pg=mount(browser,q)
  pg.evaluate("place([500,398,'up'])")
  photo(pg).save(dest/(label+'.png'))
  print(label,pg.evaluate("Array.from(document.querySelectorAll('canvas'),c=>[c.width,c.height,c.style.zIndex])"))
  pg.context.browser.close()
def sheet(browser):
 out=Image.new('RGB',(4*336,len(spots)*348),'#191b24')
 label=ImageDraw.Draw(out)
 for phase,query in [('before',''),('after','?blockout=1&light=0'),('light','?blockout=1')]:
  pg=mount(browser,query,phase=='before')
  print(phase,pg.evaluate('[cv.dataset.yamaStyle,rm.plan?.zone,cv.width]'),flush=True)
  pg.evaluate("place([500,398,'up'])")
  photo(pg).save(dest/(phase+'.png'))
  if phase!='after':
   for i,(x,y) in enumerate(spots):
    for j,d in enumerate(['up','right']):
     a,b=pg.evaluate('p=>place(p)',[x,y,d])
     assert pg.evaluate('cv.dataset.yamaDirection')==d
     a0,b0=pg.evaluate('()=>rm.screen()')
     l=min(916,max(0,round(a0)-42));t=min(453,max(0,round(b0)-68))
     png=pg.evaluate('p=>shot(...p)',[l,t,84,82])
     c=Image.open(io.BytesIO(base64.b64decode(png))).resize((336,328),0)
     u=(j+2*(phase=='light'))*336;v=i*348
     out.paste(c,(u,v))
     label.text((u+5,v+330),f'{i+1:02d} {phase} {d}  ({a},{b})',fill='white')
  pg.context.browser.close()
 out.save(dest/'edges-4x.jpg',quality=96,subsampling=0)
 out.resize((672,len(spots)*174)).save(dest/'review.png')
def parity(browser):
 for q in ['', '?blockout=0','?blockout=1&light=0&empty']:
  pair=[]
  for old in [True,False]:
   pg=mount(browser,q,old)
   trace=pg.evaluate("""()=>{const a=[],proto=CanvasRenderingContext2D.prototype;
   for(const k of Object.getOwnPropertyNames(proto)){
     if(k==='constructor'||typeof Object.getOwnPropertyDescriptor(proto,k)?.value!=='function')continue;
     const f=proto[k];proto[k]=function(...args){if(this.canvas===cv)a.push([k,this.globalAlpha,this.globalCompositeOperation,...args.map(o=>o?.src?.split('?')[0]||o?.tagName||o)]);return f.apply(this,args)}}
    show();return a}""")
   pair.append((photo(pg),trace));pg.context.browser.close()
  diff=ImageChops.difference(pair[0][0],pair[1][0])
  n=sum(v!=(0,0,0) for v in diff.get_flattened_data())
  print(q,'pixels',n,diff.getbbox(),'commands',len(pair[0][1]),len(pair[1][1]),pair[0][1]==pair[1][1],flush=True)
  if n:diff.save(dest/'diff.png')
  assert not n and ('empty' in q or pair[0][1]==pair[1][1])
def timing(browser):
 times=[]
 for old in [True,False]:
  pg=mount(browser,'?blockout=1',old,2,True)
  samples=pg.evaluate("""async points=>{const a=[];for(let i=0;i<12*(points.length+1);i++){
   await new Promise(requestAnimationFrame);
   const [x,y]=points[Math.floor(i/12)%points.length];if(i%12===0)rm.place(x/1000,y/535,'up');
   const start=performance.now();show(4000+i*16.67);if(i>=12)a.push(performance.now()-start)
  }return a}""",spots)
  times.append(samples);pg.context.browser.close()
  print('DPR2',old,statistics.median(samples),statistics.mean(samples),sorted(samples)[int(.95*len(samples))],max(samples),flush=True)
 print('delta mean',statistics.mean(times[1])-statistics.mean(times[0]))
 (dest/'times.json').write_text(json.dumps(times))
with sync_playwright() as p:
 b=None
 for f in sys.argv[2:] or ['sheet','parity','timing']:globals()[f](b)
