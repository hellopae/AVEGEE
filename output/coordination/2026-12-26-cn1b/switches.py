from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.parse import urlsplit,unquote
from PIL import Image
import io,sys,re,mimetypes,json
D=Path(__file__).parent
def page_html():
 html=Path('index.html').read_text()
 html=html.replace("</head>","<style id=interrogation-role-styles>"+Path("src/interrogation-ui.css").read_text()+"</style></head>")
 def style(m):
  path=Path(m[1].split('?')[0])
  txt=path.read_text()
  txt=re.sub(r'url\((["\x27]?)(?!data:|/)([^)]*)\)',lambda t:'url('+t[1]+str(path.parent)+'/'+t[2]+')',txt)
  return '<style>'+txt+'</style>'
 html=re.sub('<link [^>]*https://fonts[^>]+>','',html)
 return re.sub(r'<link rel="stylesheet" href="([^"]+)"[^>]*>',style,html)
def serve(route):
 url=urlsplit(route.request.url)
 path=unquote(url.path[1:])
 if path=='index.html':return route.fulfill(body=page_html(),content_type='text/html')
 if url.hostname!='127.0.0.1' or not path.startswith(('src/','img/','audio/')) or not Path(path).resolve().is_relative_to(Path.cwd()) or not Path(path).is_file():
  errors.append('404 '+path);print(errors[-1],flush=True);return route.fulfill(status=404,body='')
 seen.add(path)
 route.fulfill(body=Path(path).read_bytes(),content_type=mimetypes.guess_type(path)[0] or 'application/octet-stream')
for zone,mode in [(z,m) for z in ['west','cyberhell'] for m in ['default','off','unlit']]:
 q={'default':'','off':'?blockout=0','unlit':'?blockout=1&light=0'}[mode]
 print('checking',zone,mode,flush=True)
 with sync_playwright() as p:
  errors=[];seen=set()
  b=p.chromium.launch(args=['--single-process','--no-zygote','--disable-gpu'])
  pg=b.new_page(viewport=dict(width=1440,height=900),device_scale_factor=2,reduced_motion='reduce')
  pg.route('**/*',serve)
  pg.on('pageerror',lambda e:errors.append(str(e)))
  pg.on('console',lambda m:errors.append(m.text[:240]) if m.type=='error' else None)
  try:
   pg.goto('http://127.0.0.1:19763/index.html'+q,timeout=60000)
   pg.wait_for_function('!!window.G',timeout=15000)
   print('loaded',zone,flush=True)
   pg.evaluate("""async z=>{
    const {openStation}=await import('./src/ui.js')
    const {STATIONS,syncSceneZone}=await import('./src/data.js')
    const g=window.G
    Object.assign(g,{zone:z,outfit:z,save:()=>true,onChange(){},paused:false})
    syncSceneZone(z)
    g.stations.push({def:STATIONS.find(s=>s.k==='canteen'),slots:[]})
    openStation('canteen')
   }""",zone)
   pg.wait_for_selector('dialog[open] .st-room',timeout=10000)
   pg.wait_for_function("!!window.__room",timeout=10000)
   pg.wait_for_timeout(800)
   shot=pg.screenshot()
   Image.open(io.BytesIO(shot)).convert('RGB').save(D/(zone+'-dialog-'+mode+'.webp'),quality=94)
   info=pg.evaluate("""()=>({spawn:__room.pos(),exit:__room.exitSpot,canvases:[...document.querySelectorAll('.st-room canvas')].map(v=>[v.width,v.height])})""")
   print(info,flush=True)
   assert all(w!=167 for w,h in info['canvases'])
   if mode=='unlit':
    assert info['spawn'][:2]==[.812,.834]
    pg.evaluate('()=>__room.walkTo(.884,.95)')
   else:
    assert info['spawn'][:2]==[.5,.9]
    pg.evaluate('()=>__room.walkTo(.5,.72)')
    pg.wait_for_function("window.__room && __room.pos()[1]<.75",timeout=10000)
    pg.evaluate('()=>__room.walkTo(.5,.90)')
   pg.wait_for_function("!document.querySelector('dialog[open] .st-room')",timeout=10000)
   print('walked to exit',flush=True)
   if mode=='unlit':
    assert all('img/rooms-wide/'+zone+'-canteen-'+k+'-v1.webp' in seen for k in 'counter kitchen prep column cask barrel posts front hearths'.split())
    assert 'img/food-art/interior-'+zone+'-v1.webp' in seen
   else:
    assert 'img/food-art/interior.webp' in seen
   assert not errors
   (D/(zone+'-dialog-'+mode+'.json')).write_text(json.dumps(dict(info=info,requests=sorted(seen),errors=errors),indent=2))
  finally:
   print('count',len(seen),'errors',errors[:10],flush=True)
   b.close()
