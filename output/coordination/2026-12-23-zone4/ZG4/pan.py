from pathlib import Path
exec((Path(__file__).parent/'capture.py').read_text().split('mode=sys.argv')[0])
mode='perf'
with sync_playwright() as p:
 for dpr in [1,2]:
  for phase in ['before','after']:
   b=p.chromium.launch(args=['--single-process','--no-zygote','--disable-gpu'])
   pg=b.new_page(viewport={'width':1440,'height':900},device_scale_factor=dpr,reduced_motion='no-preference')
   mount(pg)
   data=pg.evaluate("""async()=>{
    await place([530,480,false])
    const start=bp.pos,ox=bp.box.ox,ms=[];
    dispatchEvent(new KeyboardEvent('keydown',{key:'d'}))
    for(let i=0;i<220;i++){
     await new Promise(requestAnimationFrame)
     walk.step(16)
     const t=performance.now();walk.draw(1300+i*16)
     if(i>=20)ms.push(performance.now()-t)
    }
    dispatchEvent(new KeyboardEvent('keyup',{key:'d'}))
    return {start,end:bp.pos,pan:bp.box.ox-ox,ms}
   }""")
   (D/f'{phase}-pan-{dpr}.json').write_text(json.dumps(data))
   times=data.pop('ms')
   print(phase,dpr,data,len(times),statistics.median(times),statistics.mean(times),sorted(times)[179],max(times),flush=True)
   b.close()
