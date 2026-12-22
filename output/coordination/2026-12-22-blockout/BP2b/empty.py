import os,io,json
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
D=Path(__file__).parent
with sync_playwright() as p:
 b=p.chromium.launch(args=['--single-process','--no-zygote','--disable-gpu'])
 pg=b.new_page()
 pg.route('**/index.html*',lambda r:r.fulfill(body='<html></html>',content_type='text/html'))
 pg.goto('http://127.0.0.1:8872/index.html')
 pg.evaluate("""async()=>{
 const {routeRow}=await import('./src/route-geometry.js');
 const {junctionLayout}=await import('./src/route-blockout/layout.js');
 const {drawRouteTerrain,drawSceneryPiece,visibleScenery,compareSceneryDepth,loadRouteScenery}=await import('./src/route-scenery.js')
 const row=routeRow('th:asia');
 const both=await Promise.all([0,1].map(i=>loadRouteScenery(junctionLayout(row,'?blockout='+i).scenery)))
 window.draw=(scale,keep)=>{
 const images=both.map((s,i)=>{
 const c=document.createElement('canvas'),ctx=c.getContext('2d',{willReadFrequently:true})
 c.width=Math.round(1672*scale);c.height=Math.round(941*scale)
 const rect={x:0,y:0,w:c.width,h:c.height},view={width:c.width,height:c.height}
 ctx.imageSmoothingQuality='high'
 drawRouteTerrain(ctx,s.terrain,rect,view,1,false);
 const pieces=visibleScenery(s,[],rect,view).slice().sort((a,b)=>compareSceneryDepth(a.depth,b.depth,true,true));
 for(const piece of pieces)drawSceneryPiece(ctx,piece,rect,view,null,{time:0,reduced:true})
 if(keep)window['empty'+i]=c;
 return ctx.getImageData(0,0,c.width,c.height).data;
 })
 const [a,b]=images;let changed=0,mae=0,max=0,over=0
 for(let i=0;i<a.length;i+=4){
 let peak=0;
 for(let j=0;j<4;j++){const d=Math.abs(a[i+j]-b[i+j]);peak=Math.max(peak,d);mae+=d}
 if(peak)changed++;
 if(peak>10)over++;
 max=Math.max(max,peak)
 }
 return {scale,pixels:a.length/4,changed,over,max,mae:mae/(a.length*.75)}
 }
 }""")
 for scale in [1,2,2.2,3]:
  print(pg.evaluate('s=>draw(s,s===1)',scale),flush=True)
 for i,label in enumerate(['off','on']):
  import base64
  raw=pg.evaluate("i=>window['empty'+i].toDataURL().split(',')[1]",i)
  Image.open(io.BytesIO(base64.b64decode(raw))).save(D/f'empty-{label}.webp',lossless=True)
 b.close()
