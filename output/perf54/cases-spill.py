"""FPS56: how much of the view does the town's screen-blended spill actually light?"""
REWRITES={r'/src/route-blockout/town-light\.js':[("ctx.globalCompositeOperation='screen';ctx.drawImage(spill,0,0,width,height);","(window.__maps=[dusk,spill,width,height]);ctx.globalCompositeOperation='screen';ctx.drawImage(spill,0,0,width,height);")]}
CASES=[]
AFTER_OPEN="""(()=>{const [dusk,spill,W,H]=window.__maps,out={size:[spill.width,spill.height,W,H]}
 for(const [name,c] of [['spill',spill],['dusk',dusk]]){const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,sx=c.width/W,sy=c.height/H;let cells=0,lit=0,px=0
  for(let y=0;y<H;y+=128)for(let x=0;x<W;x+=128){cells++;let on=false;for(let v=Math.floor(y*sy);v<Math.min(c.height,Math.ceil((y+128)*sy))&&!on;v++)for(let u=Math.floor(x*sx);u<Math.min(c.width,Math.ceil((x+128)*sx));u++)if(d[(v*c.width+u)*4+3]){on=true;break}if(on)lit++}
  for(let i=3;i<d.length;i+=4)if(d[i])px++
  out[name]={cells:lit/cells,pixels:px/(c.width*c.height)}}
 return JSON.stringify(out)})()"""
