"""FPS58 shared: open the owner's Cerberus fight (Yama + Nira + Musashi, command menu) in headless Brave on the AMD card, 1792x958 @2x, High graphics.
Refuses to start while the owner is using Brave. Only closes the browser it opened."""
import os,re,subprocess,sys,time
from contextlib import contextmanager
here=os.path.dirname(os.path.abspath(__file__))
BRAVE='/Applications/Brave Browser.app/Contents/MacOS/Brave Browser'
BENCH=open(os.path.join(here,'bench.py')).read()
SETUP=BENCH.split('SETUP="""')[1].split('"""')[0]
def therm():
    s=subprocess.run(['pmset','-g','therm'],capture_output=True,text=True).stdout
    m=re.search(r'CPU_Speed_Limit\s*=\s*(\d+)',s); return int(m.group(1)) if m else 100
def owner_busy():
    rows=[l.split(None,3) for l in subprocess.run(['ps','axo','pid=,ppid=,%cpu=,command='],capture_output=True,text=True).stdout.splitlines()]
    mains={r[0] for r in rows if len(r)>3 and r[3].startswith(BRAVE) and '--type=' not in r[3] and '--headless' not in r[3] and 'playwright' not in r[3]}
    return [float(r[2]) for r in rows if len(r)>3 and r[1] in mains and '--type=renderer' in r[3] and float(r[2])>20]
def gpu_util():
    t=subprocess.run(['ioreg','-r','-c','AMDRadeonX6000_AMDNavi14GraphicsAccelerator','-d','1','-l','-w0'],capture_output=True,text=True).stdout
    m=re.search(r'"Device Utilization %"=(\d+)',t); return int(m.group(1)) if m else None
def ui(route):
    r=route.fetch(); route.fulfill(response=r,body=r.text()+'\nexport const bench={openFrontierWalk,openDungeon,startPlay,refresh,openStation,openBattle,openTrial,setMapZoom,setFullMap};')
OPENFIGHT="""async o=>{await zone('asia');stations();G.outfit=o;G.bossGuides={version:2,zones:{asia:{won:true,following:true,farewell:false}}};G.abilities.teamJudgment=true;G.abilities.flameCharge=true;G.abilities.bigFire=true;G.mp=G.mpMax;
 (G.zoneEvents.asia||={}).z3Cerberus='pending';const b=G.startZoneEvent('z3Cerberus');if(!b)return 'refused';b.prepStarted=true;G.weapons.owned.chain=true;G.weapons.equipped='chain';u.openBattle();
 if(!await until(()=>D.querySelector('.combat-arena')&&!D.classList.contains('battle-staging'),60000))return 'arena did not open';return 'ok '+G.battleActors().map(a=>a.k).join(',')+' | '+b.foes.map(f=>f.sp).join(',')}"""
FLAGS=['--mute-audio','--no-first-run','--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--force_high_performance_gpu']
@contextmanager
def fight(pw,port,init=(),query='',W=1792,H=958,DPR=2,outfit='west',route=None):
    if owner_busy(): sys.exit('owner is using Brave (renderer > 20% CPU) - not starting')
    br=pw.chromium.launch(executable_path=BRAVE,headless=True,args=FLAGS)
    try:
        c=br.new_context(viewport={'width':W,'height':H},device_scale_factor=DPR); pg=c.new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)[:300])); pg.route(*(route or (re.compile(r'/src/ui\.js'),ui)))
        pg.add_init_script("localStorage.setItem('avegee.lang','th');localStorage.setItem('avegee.graphics','high');")
        for s in init: pg.add_init_script(s)
        pg.goto(f'http://127.0.0.1:{port}/?blockout=1'+query,wait_until='domcontentloaded')
        pg.wait_for_function("window.G&&document.documentElement.dataset.bootReady==='true'&&(!document.querySelector('#enter-gate').hidden||document.querySelector('#splash').hidden)",timeout=120000)
        if pg.locator('#enter-button').is_visible(): pg.locator('#enter-button').click()
        pg.locator('#t-start').wait_for(timeout=60000)
        pg.evaluate("()=>{window.__keep=[G.onChange,G.save]}"); pg.evaluate(SETUP); pg.evaluate("()=>{[G.onChange,G.save]=window.__keep}")
        pg.wait_for_timeout(1000)
        r=pg.evaluate(OPENFIGHT,outfit)
        if not r.startswith('ok'): raise SystemExit(r)
        pg.wait_for_timeout(5000)
        yield br,pg,r,errs
    finally:
        br.close()
