"""FPS56: the fluid layer with and without the cell cutting, same clock, same camera, pixel by pixel.
  python3 parity56.py <port> <out.json> <mode high|performance> <zone ...>    Env: PICS=<dir> saves a side-by-side picture of the worst view."""
import json,os,re,subprocess,sys,tempfile,time,base64
from playwright.sync_api import sync_playwright
here=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,here); import guard
port,out,mode=sys.argv[1:4]; zones=sys.argv[4:]
src=open(os.path.join(here,'bench.py')).read().split('def scene_list(pg):')[0]
exec(src.replace("port,outdir,label,mode=sys.argv[1:5]; wanted=sys.argv[5:]\nos.makedirs(os.path.join(outdir,label),exist_ok=True)",""))
def ink(route):
    body=route.fetch().text(); old="export function worthCutting(runs, w, h, limit = .85) {"
    assert old in body
    route.fulfill(body=body.replace(old,old+" if (window.__nocut) return [[0, 0, w, h]];"),content_type='text/javascript; charset=utf-8')
# one view: compose whole (nocut), then cut, at the same animation clock; `moved` also shifts the camera and takes the 30 Hz reuse path
COMPARE="""async([level,px,py,moved])=>{const fx=await import('./src/town-fluid-fx.js'),ter=await import('./src/town-terrain.js?v=k1d')
  __freeze(false);u.setMapZoom(level);Object.assign(G.player,{x:px,y:py,path:null});await wait(2600);__freeze(true,false);await wait(200)
  const cv=document.querySelector('#cv'),m=cv.getContext('2d').getTransform()
  const shot=(nocut,raw)=>{window.__nocut=nocut;const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;const g=c.getContext('2d');g.setTransform(m);ter.drawTownTerrain(g,null,0,true);fx.drawTownFluidFx(g,raw,{});
    if(moved){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);g.setTransform(m.a,0,0,m.d,m.e+7.4,m.f-3.3);ter.drawTownTerrain(g,null,0,true);fx.drawTownFluidFx(g,raw,{})}
    return c}
  let R=performance.now()+1000
  for(let i=0;i<60;i++){shot(true,R-=10);await wait(30)}
  const a=shot(true,R-=50),b=shot(window.__control?true:false,R-=50);window.__nocut=false
  const A=a.getContext('2d').getImageData(0,0,a.width,a.height).data,B=b.getContext('2d').getImageData(0,0,b.width,b.height).data
  let diff=0,big=0,max=0,box=[1e9,1e9,-1,-1];const pts=[];const heat=document.createElement('canvas');heat.width=a.width;heat.height=a.height;const hg=heat.getContext('2d');hg.drawImage(a,0,0);hg.fillStyle='rgba(0,0,0,.6)';hg.fillRect(0,0,a.width,a.height);hg.fillStyle='#0f0';for(let i=0;i<A.length;i+=4){let d=0;for(let k=0;k<4;k++)d=Math.max(d,Math.abs(A[i+k]-B[i+k]));if(d){diff++;if(d>2){big++;const X=(i/4)%a.width,Y=Math.floor(i/4/a.width);box=[Math.min(box[0],X),Math.min(box[1],Y),Math.max(box[2],X),Math.max(box[3],Y)];if(pts.length<6)pts.push([X,Y,[A[i],A[i+1],A[i+2]],[B[i],B[i+1],B[i+2]]]);hg.fillRect((i/4)%a.width,Math.floor(i/4/a.width),1,1)}if(d>max)max=d}}
  // how much the layer itself changes the ground (so that an empty layer cannot pass)
  const bare=document.createElement('canvas');bare.width=a.width;bare.height=a.height;const bg=bare.getContext('2d');bg.setTransform(moved?new DOMMatrix([m.a,0,0,m.d,m.e+7.4,m.f-3.3]):m);ter.drawTownTerrain(bg,null,0,true)
  const C=bg.getImageData(0,0,a.width,a.height).data;let painted=0;for(let i=0;i<A.length;i+=4)if(Math.abs(A[i]-C[i])+Math.abs(A[i+1]-C[i+1])+Math.abs(A[i+2]-C[i+2])>3)painted++
  const stats=fx.townFluidFxStats()
  const thumb=c=>{const t=document.createElement('canvas');t.width=896;t.height=Math.round(896*c.height/c.width);t.getContext('2d').drawImage(c,0,0,t.width,t.height);return t}
  const p=document.createElement('canvas'),ta=thumb(a),tb=thumb(b);p.width=1800;p.height=ta.height;p.getContext('2d').drawImage(ta,0,0);p.getContext('2d').drawImage(tb,904,0)
  return {size:[a.width,a.height],px:a.width*a.height,diff,big,max,painted,box,pts,drawn:stats.drawn,shader:stats.shader,pic:p.toDataURL('image/jpeg',.9),heat:thumb(heat).toDataURL('image/jpeg',.9)}}"""
VIEWS=[(0,700,520),(1,800,520),(2,1900,1300),(3,700,1700),(1,2600,700),(2,3000,1900)]
res={}
with sync_playwright() as pw, tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as prof:
    guard.start(prof)
    c=pw.chromium.launch_persistent_context(prof,executable_path=BRAVE,headless=False,no_viewport=True,args=['--mute-audio','--start-maximized','--no-first-run','--window-position=0,0','--window-size=1792,1095'],ignore_default_args=['--enable-automation'])
    pg=c.pages[0]; errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:200])); pg.route(re.compile(r'/src/ui\.js'),ui); pg.route(re.compile(r'/src/fluid-ink\.js'),ink)
    pg.add_init_script(INIT%mode); pg.add_init_script(FREEZE)
    if os.environ.get('CONTROL'): pg.add_init_script('window.__control=1')
    pg.goto(f'http://127.0.0.1:{port}/?blockout=1',wait_until='domcontentloaded'); pg.bring_to_front()
    pg.wait_for_function("window.G&&document.documentElement.dataset.bootReady==='true'&&(!document.querySelector('#enter-gate').hidden||document.querySelector('#splash').hidden)",timeout=240000)
    if pg.locator('#enter-button').is_visible(): pg.locator('#enter-button').click()
    pg.locator('#t-start').wait_for(timeout=120000); print(pg.evaluate(SETUP),flush=True); pg.wait_for_timeout(2000)
    for z in zones:
        pg.evaluate("async z=>{__freeze(false);await zone(z);u.setFullMap(false)}",z)
        for n,(level,px,py) in list(enumerate(VIEWS))[:int(os.environ.get('NV','6'))]:
            for moved in ([True] if os.environ.get('MOVED') else ([False,True] if n<2 else [False])):
                r=pg.evaluate(COMPARE,[level,px,py,moved]); pic=r.pop('pic'); heat=r.pop('heat')
                key=f'{z}-{mode}-v{n}{"-moved" if moved else ""}'
                res[key]=r; print(key,r,flush=True)
                if r['big'] and os.environ.get('HEAT'): open(os.path.join(os.environ['HEAT'],key+'-heat.jpg'),'wb').write(base64.b64decode(heat.split(',')[1]))
                json.dump(res,open(out,'w'))
                if os.environ.get('PICS') and (n==1 or r['big']): open(os.path.join(os.environ['PICS'],f'{key}-whole-vs-cut.jpg'),'wb').write(base64.b64decode(pic.split(',')[1]))
    if errs: print('page errors',errs[:5])
    c.close()
