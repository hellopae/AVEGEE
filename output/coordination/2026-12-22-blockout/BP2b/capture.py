import os,sys,io,json,subprocess,statistics,importlib.util
from PIL import Image,ImageDraw,ImageFont
from playwright.sync_api import sync_playwright
D=os.environ['D']
spec=importlib.util.spec_from_file_location('e12','scripts/e12-fx-evidence.py')
e12=importlib.util.module_from_spec(spec);spec.loader.exec_module(e12)
fix=[('08 West edge',386,512),('11 Pond post',736,425),('15 North near',913,221),('17 BP1 tower',1068,342),('18 BP1 corner',1006,323),('21 Rest behind',553,546)]
spots=[('Seam',1150,390),('East deck',1190,410),('East pier',1283,450),('East fire',1364,508),
 ('East bend',1463,527),('Outer rail',1440,596),('Return',1270,642),('Return fire',1109,684),
 ('Court stair',1033,679),('West column',698,663),('Cave mouth',829,648),('East column',942,667),
 ('Court west',637,736),('Court near',664,750),('Dock stair',842,802),('Wharf',823,896),
 ('Landing',894,881),('Lower road',1031,806),('Lower fire',1235,865),('Jade curve',1445,844),
 ('West lion',1440,781),('Gate',1515,774),('East lion',1576,794),('Jade bridge',1609,833)]
perf=[('owner-1',1002,329),('dense',1215,630)]
def capture(phase,dpr,bench):
 with sync_playwright() as p:
  b=p.chromium.launch(args=['--single-process','--no-zygote','--disable-gpu','--autoplay-policy=no-user-gesture-required'])
  pg=b.new_page(viewport={'width':1440,'height':900},device_scale_factor=dpr)
  pg.on('pageerror',lambda e:print('ERROR',e))
  def intercept(route):
   path=route.request.url.split(':8872/')[1].split('?')[0]
   code=subprocess.check_output(['git','show','c3c71538:'+path]).decode() if phase=='before' else open(path).read()
   if path=='src/dungeon-view.js':
    code=code.replace("const overlay=scenery&&silhouette?.(hero,t);","const overlay=scenery&&silhouette?.(hero,t);window.bp.overlay=overlay;")
    code=code.replace('render(enhanced?fxTime:t);','const start=performance.now();render(enhanced?fxTime:t);window.times?.push(performance.now()-start);').replace('const hero=position,nira=follower;', 'window.bp={mapRect,hero:screenPoint(position),pos:[position[0]*1672,position[1]*941],dpr,scenery:!!scenery};const hero=position,nira=follower;')
    if bench=='perf':
     code=code.replace("    const w=world(),mapRect=", """    if(window.owner){position=[1002/1672,329/941];follower=[1028/1672,327/941];}
    const w=world(),mapRect=""")
     code=code.replace("    if(scenery){\n      for(const piece of visibleScenery", """    if(window.owner){
      for(let i=actors.length-1;i>=0;i--)if(actors[i].kind==='guide')actors.splice(i,1);
      actors.push({p:[989/1672,324/941],kind:'guide',following:true});
      window.bp.trio=actors.filter(a=>['yama','guide','nira'].includes(a.kind)).map(a=>[a.kind,a.p[0]*1672,a.p[1]*941]);
    }
    if(scenery){
      for(const piece of visibleScenery""")
    code=code.replace("const sceneryFx={time:t","if(window.countNext){window.bp.items=actors.filter(a=>a.piece?.baked).length;window.countNext=false;window.sample=window.bp;}const sceneryFx={time:t")
   route.fulfill(body=code,content_type='application/javascript')
  for path in ['dungeon-view','dungeon-navigation','route-scenery','route-blockout/layout','route-blockout/baked','art','yama-animation']:pg.route('**/src/'+path+'.js*',intercept)
  pg.route('**/index.html*',lambda route:route.fulfill(body='<html><style>'+open("src/dungeon-view.css").read()+'.e12-host .dungeon-view{height:100%;border:0}</style></html>',content_type='text/html'))
  pg.goto('http://127.0.0.1:8872/index.html?blockout=1')
  pg.evaluate('''async()=>{const {createGame}=await import('./src/game.js');window.G=createGame();G.save=()=>{};G.onChange=()=>{};G.bossCleared.th=true;(await import('./src/zone-travel.js')).initializeZoneTravel(G)}''')
  zoom=bench=='fix'
  sheet=Image.new('RGB',(3*480,2*430) if zoom else (4*360,6*248),'#161d24')
  draw=ImageDraw.Draw(sheet)
  for i,(name,x,y) in enumerate(fix if zoom else perf if bench else spots):
   pg.evaluate('isOwner=>{window.owner=isOwner;window.bp=null;window.times=null}',name=='owner-1')
   print(name,pg.evaluate(e12.MOUNT,['asia',x/1672,y/941,0]),flush=True)
   pg.wait_for_function('window.bp?.scenery',timeout=20000)
   pg.evaluate("()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close())")
   pg.wait_for_timeout(1900 if bench=='perf' or not i else 700)
   pg.evaluate('window.countNext=true')
   pg.wait_for_function('!window.countNext')
   bp=pg.evaluate('window.sample')
   print(bp,flush=True)
   if bench=='perf':
    pg.evaluate('window.times=[]')
    pg.wait_for_function('times.length>=150',timeout=120000)
    values=pg.evaluate('times.slice(0,150)')
    print('TIMES',phase,dpr,name,statistics.median(values),statistics.mean(values),sorted(values)[134],flush=True)
    json.dump([bp,values],open(f'{D}/{phase}-{name}-{dpr}.json','w'))
   else:
    a=Image.open(io.BytesIO(pg.screenshot()))
    hx,hy=bp['hero']
    tx,ty=max(0,min(1080,round(hx-180))),max(0,min(680,round(hy-146)))
    if zoom:
     sx,sy=i%3*480,i//3*430
     tx,ty=round(hx-120),round(hy-122)
     box=tuple(v*dpr for v in (tx,ty,tx+240,ty+198))
     sheet.paste(a.crop(box).resize((480,396)),(sx,sy))
     u,v=bp['pos']
     draw.text((sx+9,sy+402),f'{name}  ({u:.1f}, {v:.1f})',fill='white',font=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf',18))
     sheet.save(f'{D}/fix-{phase}-dpr{dpr}.jpg',quality=95,subsampling=0)
     continue
    sx,sy=i%4*360,i//4*248
    sheet.paste(a.crop((tx,ty,tx+360,ty+220)),(sx,sy))
    u,v=bp['pos']
    draw.text((sx+7,sy+224),f'{i+1:02}  {name}  ({u:.1f}, {v:.1f})',fill='white',font=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf',16))
    sheet.save(D+'/sheet-'+phase+'.jpg',quality=94,subsampling=0)
  b.close()
capture(sys.argv[1],int(sys.argv[2]),sys.argv[3] if len(sys.argv)>3 else '')
