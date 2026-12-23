from pathlib import Path
import hashlib
exec((Path(__file__).parent/'capture.py').read_text().split('mode=sys.argv')[0])
mode='commands'
# Use the same import map harness as the contact sheets. Check all previous preview zones.
def commands(pg):
 pg.route('**/src/**',lambda r:r.fulfill(path=r.request.url.split(':19714/')[1].split('?')[0]))
 pg.route('**/img/**',lambda r:r.fulfill(path=r.request.url.split(':19714/')[1].split('?')[0]))
 pg.route('**/index.html*',serve)
 for path in ('frontier','frontier-navigation','frontier-layers','route-blockout/courtyard-light','route-blockout/courtyard-view'):
  pg.route('**/src/'+path+'.js*',serve)
 # The legacy hero uses its own real-time clock even with a fixed draw(t).
 pg.add_init_script('Object.defineProperty(performance,"now",{value:()=>1500})')
 pg.goto('http://127.0.0.1:19714/index.html?blockout=1')
 return pg.evaluate("""async()=>{
 const {createGame}=await import('./src/game.js');
 const {initializeZoneTravel}=await import('./src/zone-travel.js');
 const {makeFrontierWalk,frontierSession,clearFrontierSession}=await import('./src/frontier.js');
 const traces={};
 let ops=null;
 const marker=a=>a instanceof HTMLImageElement?a.src:a instanceof HTMLCanvasElement?[a.dataset.frontierLayer,a.width,a.height]:a;
 const proto=CanvasRenderingContext2D.prototype;
 for(const k of Object.getOwnPropertyNames(proto)){
  const p=Object.getOwnPropertyDescriptor(proto,k);
  if(k==='constructor'||!p.configurable)continue;
  if(typeof p.value==='function'){
   Object.defineProperty(proto,k,{...p,value:function(...args){
    if(ops)ops.push([marker(this.canvas),k,...args.map(marker)]);
    return p.value.apply(this,args)
   }});
  }else if(p.set)Object.defineProperty(proto,k,{...p,set(a){
    if(ops)ops.push([marker(this.canvas),k,marker(a)]);
    p.set.call(this,a);
  }});
 }
 for(const zone of ['th','asia','west']){
  await (await import('./src/frontier-navigation.js')).prepareCourtyard(zone);
  const g=createGame();g.zone=zone;g.save=()=>true;g.onChange=()=>{};g.bossCleared[zone]=true;
  initializeZoneTravel(g);
  clearFrontierSession();
  const rec=frontierSession(zone).player;
  const w=makeFrontierWalk(cv,g,{kinds:[],wave:1,alive:()=>true});
  for(let i=0;i<500;i++){
    w.draw(1000);
    if(bp.ready)break;
    await new Promise(r=>setTimeout(r,10));
  }
  if(!bp.ready)throw Error(zone+' incomplete');
  await new Promise(r=>setTimeout(r,600));
  for(let i=0;i<6;i++)w.draw(1000+i*40);
  const spots=[[.485,.35],[.18,.41],[.4,.79],[.8,.37],[.5,.88]];
  // Populate each sprite size and facing before recording.
  for(let i=0;i<3;i++){
    for(const [x,y] of spots){rec.x=x;rec.y=y;w.draw(1500);}
    await new Promise(r=>setTimeout(r,200));
  }
  ops=[];
  for(const [x,y] of spots){
    rec.x=x;rec.y=y;w.draw(1500);
  }
  traces[zone]=ops;ops=null;w.destroy()
 }
 if(performance.getEntriesByType('resource').some(e=>e.name.match(/courtyard-cyberhell-baked/)))throw Error('eager import');
 return traces
}""")
with sync_playwright() as p:
 for dpr in [1,2]:
  for phase in ['before','after']:
   b=p.chromium.launch(args=['--single-process','--no-zygote','--disable-gpu'])
   pg=b.new_page(viewport={'width':1440,'height':900},device_scale_factor=dpr,reduced_motion='reduce')
   trace=commands(pg)
   b.close()
   if phase=='before':base=trace
   for name,ops in trace.items():
    print(phase,dpr,name,len(ops),hashlib.sha256(json.dumps(ops).encode()).hexdigest(),flush=True)
    if ops!=base[name]:
     for i,(a,o) in enumerate(zip(base[name],ops)):
      if a!=o:print('first mismatch',i,a,o);break
     raise AssertionError(name)
