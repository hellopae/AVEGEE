from pathlib import Path
import io,json,statistics,subprocess,sys,re
from PIL import Image,ImageDraw,ImageFont,ImageChops
from playwright.sync_api import sync_playwright
D=Path(__file__).parent
spots=[(name,int(x),int(y)) for name in (D/'spotlist').read_text().splitlines() for name,x,y in [name.rsplit(' ',2)]]
def serve(route):
 path=route.request.url.split(':19714/')[1].split('?')[0]
 if path=='index.html':
  head=re.search(r'<script type="importmap">.*?</script>',(subprocess.check_output(['git','show','038e52b8:index.html'],text=True) if phase=='before' and mode!='light' else Path(path).read_text()),re.S)[0]
  return route.fulfill(body='<!doctype html><html>'+head+'<style>'+Path('src/dungeon-view.css').read_text()+'body{margin:0}#cv{width:100vw;height:100vh;display:block}</style><canvas id="cv"></canvas></html>',content_type='text/html')
 code=subprocess.check_output(['git','show','038e52b8:'+path]).decode() if phase=='before' and mode!='light' else Path(path).read_text()
 if path=='src/frontier.js':
  code=code.replace('  const view=blockout?courtyardView(loadImg(revisedImageUrl(blockout.atlas))', '  const atlasRec=blockout&&loadImg(revisedImageUrl(blockout.atlas));const view=blockout?courtyardView(atlasRec')
  code=code.replace('    nearId: () => nearId,','    draw, step, nearId: () => nearId,')
  code=code.replace('    if(layers)layers.depth(acts',"""    if(window.empty) for(let i=acts.length-1;i>=0;i--)if(!acts[i].still)acts.splice(i,1);
    window.bp={pos:[P.x*1672,P.y*941],hero:[px(P.x)/dpr,py(P.y)/dpr],box,alpha:typeof alpha==='number'?alpha:0,ready:bgRec.ok&&(!view||atlasRec.ok)&&foreground.every(p=>p.image.ok)};
    if(layers)layers.depth(acts""")
  # For the full-frame empty comparison only, use the native composition at 1x camera zoom.
  if mode in ('empty','light'):code=code.replace('COURTYARD_ZOOM[0]','1')
 route.fulfill(body=code,content_type='application/javascript')
def mount(pg):
 pg.on('requestfailed',lambda r:print('failed',r.failure,r.url.split('?')[0],flush=True))
 pg.route('**/img/**',lambda r:r.fulfill(path=r.request.url.split(':19714/')[1].split('?')[0]))
 pg.route('**/src/**',lambda r:r.fulfill(path=r.request.url.split(':19714/')[1].split('?')[0]))
 pg.on('pageerror',lambda e:print('ERROR',e,flush=True))
 pg.route('**/index.html*',serve)
 for path in ('frontier','frontier-navigation','frontier-layers','route-blockout/courtyard-light','route-blockout/courtyard-view'):
  pg.route('**/src/'+path+'.js*',serve)
 pg.goto('http://127.0.0.1:19714/index.html'+(('?blockout=1' if mode not in ('empty','sheet') else '?blockout=1&light=0') if phase=='after' else ('?blockout=1&light=0' if mode=='light' else '')))
 pg.evaluate("""async empty=>{
 window.empty=empty;
 const {createGame}=await import('./src/game.js');
 const g=createGame();g.zone='cyberhell';g.save=()=>true;g.onChange=()=>{};g.bossCleared.cyberhell=true;
 (await import('./src/zone-travel.js')).initializeZoneTravel(g);
 const {makeFrontierWalk,frontierSession,clearFrontierSession}=await import('./src/frontier.js');
 await (await import('./src/frontier-navigation.js')).prepareCourtyard?.('cyberhell');
 window.place=async([x,y,army])=>{
  window.walk?.destroy();
  clearFrontierSession();
  Object.assign(frontierSession(army?'cyberhell:cyberBreach':'cyberhell').player,{x:x/1672,y:y/941});
  window.walk=makeFrontierWalk(cv,g,{kinds:[],wave:1,alive:()=>true,invasionKey:army?'cyberBreach':null});
  for(let i=0;i<250;i++){
    walk.draw(1000);
    if(bp.ready)break;
    await new Promise(r=>setTimeout(r,12));
  }
  if(!bp.ready)throw Error('not loaded');
  for(let i=1;i<=5;i++)walk.draw(1000+i*40);
  return bp
 };
 await place([810,330,false])
 }""",mode=='empty')
 pg.wait_for_timeout(900)
font=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf',15)
def capture(pg,dpr):
 if mode=='motion':
  data=pg.evaluate("""async dpr=>{
   const {frontierSession}=await import('./src/frontier.js');
   const {frontierWalkable,frontierSnap,frontierSegmentClear}=await import('./src/frontier-navigation.js');
   const pt=([x,y])=>[x/1672,y/941];
   const details=[];
   let time=2000;
   for(const [start,target] of [
     [[810,330],[836,179]],[[665,345],[708,266]],[[711,270],[708,332]],[[955,343],[965,262]],
     [[288,532],[264,450]],[[316,440],[339,389]],[[412,410],[504,299]],[[1021,399],[1066,277]],
     [[1192,478],[1229,368]],[[1472,528],[1392,427]],[[1432,508],[1446,604]],
     [[821,513],[708,743]],[[829,538],[973,743]],[[836,762],[927,914]]
   ]){
    await place([...start,false]);
    const P=frontierSession('cyberhell').player;
    if(Math.hypot(...pt(start).map((v,i)=>frontierSnap('cyberhell',pt(start))[i]-[P.x,P.y][i]))>1e-6)throw Error('recovery '+start);
    let {ox,oy,w,h}=bp.box;
    const goal=frontierSnap('cyberhell',pt(target));
    const x=(ox+target[0]*w/1672)/dpr,y=(oy+target[1]*h/941)/dpr;
    if(x<0||y<0||x>1440||y>900){details.push({start,target,offscreen:true});continue;}
    const pos=bp.pos;
    cv.dispatchEvent(new PointerEvent('pointerdown',{clientX:x,clientY:y,bubbles:true}));
    const dest=[P.tx,P.ty];
    let steps=0;
    if(!P.tx)throw Error('no path '+target);
    while(P.tx!==null&&steps<1000){
      const a=[P.x,P.y];walk.step(16);steps++;
      if(!frontierWalkable('cyberhell',P.x,P.y)||!frontierSegmentClear('cyberhell',a,[P.x,P.y]))throw Error('blocked '+[P.x,P.y]);
    }
    for(let i=0;i<5;i++){time+=50;walk.draw(time)}
    const distance=Math.hypot((goal[0]-P.x)*1672,(goal[1]-P.y)*941);
    details.push({start,pos,target,end:bp.pos,distance,steps,alpha:bp.alpha});
   }
   return details
  }""",dpr)
  (D/f'motion-{dpr}.json').write_text(json.dumps(data,indent=2))
  for a in data:print(dpr,a,flush=True)
  return
 if mode=='perf':
  for army,x,y in [(False,708,276),(True,820,519)]:
   pg.evaluate('p=>place(p)',[x,y,army])
   times=pg.evaluate("""async()=>{const a=[];for(let i=0;i<175;i++){
    await new Promise(requestAnimationFrame);
    const t=performance.now();walk.draw(1300+i*16.67);if(i>=25)a.push(performance.now()-t)
   }return a}""")
   name='army' if army else 'arc'
   print(phase,dpr,name,len(times),statistics.median(times),statistics.mean(times),sorted(times)[134],flush=True)
   (D/f'{phase}-{name}-{dpr}.json').write_text(json.dumps(times))
  return
 if mode=='light':
  pg.evaluate('async()=>{await place([836,762,false]);walk.draw(1200)}')
  im=Image.open(io.BytesIO(pg.screenshot())).convert('RGB')
  im.save(D/f'light-{phase}.webp',lossless=True,method=0)
  if phase=='after':
   pair=Image.new('RGB',(1672,1882))
   pair.paste(Image.open(D/'light-before.webp'))
   pair.paste(im,(0,941));pair.save(D/'light.jpg',quality=95,subsampling=0)
  return
 if mode=='empty':
  pg.evaluate('()=>walk.draw(1200)')
  im=Image.open(io.BytesIO(pg.screenshot())).convert('RGB')
  im.save(D/f'empty-{phase}-{dpr}.webp',lossless=True,method=0)
  if phase=='after':
   diff=ImageChops.difference(im,Image.open(D/f'empty-before-{dpr}.webp').convert('RGB'))
   print('Empty',dpr,im.size,'changed',sum(p!=(0,0,0) for p in diff.get_flattened_data()),'bbox',diff.getbbox(),flush=True)
  return
 out=[]
 for i,(name,x,y) in enumerate(spots):
  bp=pg.evaluate('p=>place(p)',[x,y,False])
  hx,hy=bp['hero']
  tx,ty=max(0,min(1190,round(hx-125))),max(0,min(724,round(hy-121)))
  shot=pg.screenshot(clip=dict(x=tx,y=ty,width=250,height=176))
  im=Image.open(io.BytesIO(shot)).convert('RGB')
  assert im.width==250*dpr
  sheet.paste(im.resize((250,176)),(i%3*508+(dpr-1)*252,i//3*206))
  u,v=bp['pos']
  draw.text((i%3*508+4,i//3*206+180),f'{i+1:02}  {name}  ({u:.1f}, {v:.1f})    DPR 1   /   2',fill='white',font=font)
  out.append(dict(label=name,target=[x,y],**bp))
  print(phase,dpr,i+1,name,x,y,'->',u,v,bp['alpha'],flush=True)
 (D/f'{phase}-{dpr}.json').write_text(json.dumps(out))
 sheet.save(D/f'sheet-{phase}.jpg',quality=95,subsampling=0)
mode=sys.argv[1]
for phase in sys.argv[2:] or ['before','after']:
 sheet=Image.new('RGB',(1524,((len(spots)+2)//3)*206),'#141d26')
 draw=ImageDraw.Draw(sheet)
 for dpr in ([1] if mode=='light' else [1,2]):
  with sync_playwright() as p:
   b=p.chromium.launch(args=['--single-process','--no-zygote','--disable-gpu'])
   pg=b.new_page(viewport={'width':1672,'height':941} if mode in ("empty","light") else {'width':1440,'height':900},device_scale_factor=dpr,reduced_motion='reduce' if mode in ("empty","light") else 'no-preference')
   mount(pg);capture(pg,dpr)
   b.close()
