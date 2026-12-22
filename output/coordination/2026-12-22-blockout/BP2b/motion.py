from playwright.sync_api import sync_playwright
import importlib.util, json
from pathlib import Path
spec=importlib.util.spec_from_file_location('e12','scripts/e12-fx-evidence.py')
e12=importlib.util.module_from_spec(spec);spec.loader.exec_module(e12)
D=Path(__file__).parent
with sync_playwright() as p:
 for dpr in (1,2):
  b=p.chromium.launch(args=['--single-process','--no-zygote','--disable-gpu'])
  pg=b.new_page(viewport={'width':1440,'height':900},device_scale_factor=dpr)
  errors=[]
  pg.on('pageerror',lambda e:errors.append(str(e)))
  def instrument(r):
   code=open('src/dungeon-view.js').read().replace('const paintDepthItem=(ctx,a)=>{','''const paintAndRestore=(ctx,a)=>{''').replace('    actors.sort((a,b)=>compareSceneryDepth', '''    const paintDepthItem=(ctx,a)=>{
      if(a.kind!=='yama')return paintAndRestore(ctx,a);
      let shadows=0;
      const {drawImage,ellipse}=ctx;
      ctx.ellipse=function(...args){shadows++;return ellipse.apply(this,args)};
      ctx.drawImage=function(img,...args){
        if(!a.overlay)window.base={img,args:JSON.stringify(args),t};
        else window.frames.push({x:hero[0]*1672,y:hero[1]*941,moving,t,alpha:this.globalAlpha,shadows,
          same:window.base.img===img&&window.base.t===t&&window.base.args===JSON.stringify(args)});
        return drawImage.call(this,img,...args);
      };
      try{paintAndRestore(ctx,a)}finally{ctx.drawImage=drawImage;ctx.ellipse=ellipse}
    };
    actors.sort((a,b)=>compareSceneryDepth''',1).replace('if(overlay)actors.push','window.progress=[hero[0]*1672,hero[1]*941,overlay];if(overlay)actors.push')
   r.fulfill(body=code,content_type='application/javascript')
  pg.route('**/src/dungeon-view.js*',instrument)
  pg.route('**/index.html*',lambda r:r.fulfill(body='<html><style>'+open("src/dungeon-view.css").read()+'.e12-host .dungeon-view{height:100%;border:0}</style></html>',content_type='text/html'))
  pg.goto('http://127.0.0.1:8872/index.html?blockout=1')
  pg.evaluate('''async()=>{window.frames=[];const {createGame}=await import('./src/game.js');window.G=createGame();G.save=()=>{};G.onChange=()=>{};G.bossCleared.th=true;(await import('./src/zone-travel.js')).initializeZoneTravel(G)}''')
  pg.evaluate(e12.MOUNT,['asia',1068/1672,342/941,0])
  pg.wait_for_function('window.frames.some(f=>f.alpha>.54)')
  pg.wait_for_timeout(500)
  pg.locator('.e12-host .dungeon-stage > canvas').first.focus()
  pg.keyboard.down('d')
  try:pg.wait_for_function('progress[0]>1094 && progress[2]===0',timeout=12000)
  finally:pg.keyboard.up('d')
  frames=pg.evaluate('frames')
  print('DPR',dpr,'frames',len(frames),'moving',sum(f['moving'] for f in frames),'end',pg.evaluate('progress'),'errors',errors,flush=True)
  json.dump(frames,open(D/f'motion-{dpr}.json','w'))
  assert not errors and any(f['moving'] for f in frames)
  assert all(f['same'] and f['shadows']==0 for f in frames)
  assert any(f['moving'] and 0<f['alpha']<.54 for f in frames)
  b.close()
