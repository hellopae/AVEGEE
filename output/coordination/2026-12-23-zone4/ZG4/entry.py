from pathlib import Path
exec((Path(__file__).parent/'capture.py').read_text().split('mode=sys.argv')[0])
phase='after'; mode='entry'
with sync_playwright() as p:
 for early in [True,False]:
  b=p.chromium.launch(args=['--single-process','--no-zygote','--disable-gpu'])
  pg=b.new_page(viewport={'width':1440,'height':900},device_scale_factor=2)
  pg.route('**/img/**',lambda r:r.fulfill(path=r.request.url.split(':19714/')[1].split('?')[0]))
  pg.route('**/src/**',lambda r:r.fulfill(path=r.request.url.split(':19714/')[1].split('?')[0]))
  pg.route('**/index.html*',serve)
  pg.goto('http://127.0.0.1:19714/index.html?blockout=1')
  r=pg.evaluate("""async early=>{
    const {createGame}=await import('./src/game.js');
    const {makeFrontierWalk,frontierSession}=await import('./src/frontier.js');
    const nav=await import('./src/frontier-navigation.js');
    const g=createGame(); g.zone='cyberhell';g.save=()=>true;g.onChange=()=>{};
    (await import('./src/zone-travel.js')).initializeZoneTravel(g);
    const files=()=>performance.getEntriesByType('resource').filter(e=>e.name.includes('courtyard-cyberhell-baked')).length;
    if(files()||nav.courtyardFor('cyberhell'))throw Error('eager');
    const player=frontierSession('cyberhell').player;
    Object.assign(player,{x:966/1672,y:295/941});
    const api=makeFrontierWalk(cv,g,{kinds:[],alive:()=>true,wave:1});
    const started=api.start();
    if(early)api.destroy();
    await started;
    const layers=()=>document.querySelectorAll('.frontier-layers').length;
    if(early&&layers())throw Error('late layers');
    if(!early){
     await new Promise(r=>setTimeout(r,1200));
     if(!layers()||!nav.frontierWalkable('cyberhell',player.x,player.y)||!files())throw Error('missing preview');
    }
    const result={early,files:files(),layers:layers(),x:player.x*1672,y:player.y*941};
    api.destroy();
    if(layers())throw Error('cleanup');
    return result;
  }""",early)
  print(r,flush=True)
  pg.close()
  b.close()
