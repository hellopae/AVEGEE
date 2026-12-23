from pathlib import Path
exec((Path(__file__).parent/'capture.py').read_text().split('mode=sys.argv')[0].replace("g.bossCleared.cyberhell=true;","g.bossCleared.cyberhell=true;g.guard={morale:100};g.zoneEventStatus=()=> 'cleared';window.game=g;"))
phase='after';mode='live'
with sync_playwright() as p:
 b=p.chromium.launch(args=['--single-process','--no-zygote','--disable-gpu'])
 pg=b.new_page(viewport={'width':1440,'height':900},device_scale_factor=1,reduced_motion='no-preference')
 mount(pg)
 print(pg.evaluate("""async()=>{const {courtKeeper}=await import('./src/frontier.js');return courtKeeper(game)}"""))
 tiles=Image.new('RGB',(1440,900))
 for i,(x,y) in enumerate([(836,320),(1437,207),(708,276),(708,320),(708,738),(1376,689)]):
  bp=pg.evaluate('p=>place(p)',[x,y,False])
  pg.wait_for_timeout(250)
  pg.evaluate('()=>walk.draw(1200)')
  hx,hy=bp['hero']
  print((x,y),bp['pos'],bp['alpha'])
  tiles.paste(Image.open(io.BytesIO(pg.screenshot(clip=dict(x=max(0,min(960,round(hx-240))),y=max(0,min(450,round(hy-240))),width=480,height=450)))),(i%3*480,i//3*450))
 tiles.save(D/'live.webp',lossless=True,method=0)
 pg.evaluate('()=>place([820,519,true])')
 pg.wait_for_timeout(1800)
 pg.evaluate('()=>walk.draw(1440)')
 Image.open(io.BytesIO(pg.screenshot())).save(D/'army.webp',lossless=True,method=0)
 b.close()
