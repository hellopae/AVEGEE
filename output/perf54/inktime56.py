"""FPS56: what reading one mask for its ink costs (once per mask, when it first loads).  python3 inktime56.py <port>"""
import glob,json,os,re,subprocess,sys,tempfile,time
from playwright.sync_api import sync_playwright
here=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,here); import guard
port=sys.argv[1]; root=os.path.dirname(os.path.dirname(here))
names=[os.path.relpath(p,root) for p in glob.glob(root+'/img/map-zone1/v5-fx/masks/*.webp')]
with sync_playwright() as pw, tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as prof:
    guard.start(prof)
    c=pw.chromium.launch_persistent_context(prof,executable_path='/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',headless=False,args=['--mute-audio','--no-first-run'])
    pg=c.pages[0]; pg.goto(f'http://127.0.0.1:{port}/README-none',wait_until='domcontentloaded')
    r=pg.evaluate("""async names=>{const {inkMap}=await import('/src/fluid-ink.js');const out=[]
      for(const n of names){const im=new Image();im.src='/'+n;await im.decode();const t=performance.now(),m=inkMap(im,3);out.push([n.split('/').pop(),im.naturalWidth,im.naturalHeight,+(performance.now()-t).toFixed(1),!!m])}return out}""",names)
    r.sort(key=lambda a:-a[3]); print(json.dumps({'masks':len(r),'worst':r[:4],'median':r[len(r)//2][3],'total':round(sum(a[3] for a in r),1),'unreadable':[a[0] for a in r if not a[4]]}))
    c.close()
