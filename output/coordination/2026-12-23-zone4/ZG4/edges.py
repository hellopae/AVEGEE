# Standalone light fixture only, no game loop. Inspect the isolated,
# fully rendered tiles from test code, never on the game path.
from pathlib import Path
exec((Path(__file__).parent/'capture.py').read_text().split('mode=sys.argv')[0])
phase='after';mode='edges'
with sync_playwright() as p:
 b=p.chromium.launch(args=['--single-process','--no-zygote','--disable-gpu'])
 pg=b.new_page()
 pg.route('**/index.html*',serve)
 pg.route('**/src/**',lambda r:r.fulfill(path=r.request.url.split(':19714/')[1].split('?')[0]))
 pg.goto('http://127.0.0.1:19714/index.html?blockout=1')
 tiles=pg.evaluate("""async()=>{
  const {baked}=await import('./src/route-blockout/courtyard-cyberhell-baked.js');
  const {courtyardLight}=await import('./src/route-blockout/courtyard-light.js');
  const c=document.createElement('canvas');c.width=1672;c.height=941;
  const light=courtyardLight(baked);
  const ctx=c.getContext('2d'),sprites=new Set();
  const draw=CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage=function(tile,...args){
    if(tile instanceof HTMLCanvasElement)sprites.add(tile);
    draw.call(this,tile,...args)
  };
  const box={ox:0,oy:0,w:1672,h:941};
  light.draw(ctx,box,1000,true);
  light.draw(ctx,box,1000,true,true);
  return [...sprites].map(tile=>{
    const w=tile.width,h=tile.height;
    const pixels=tile.getContext('2d').getImageData(0,0,w,h).data;
    let edge=0,peak=0;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const a=pixels[(x+y*w)*4+3];
      if(!(x&&y&&x<w-1&&y<h-1))edge=Math.max(edge,a);
      peak=Math.max(peak,a);
    }
    return [w,h,edge,peak];
  })
 }""")
 for w,h,edge,peak in tiles:
  print(w,h,'edge',edge,'peak',peak,flush=True)
 for w,h,edge,peak in tiles:
  if (w,h)!=(418,236): assert not edge and peak
 b.close()
