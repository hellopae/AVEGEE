from pathlib import Path
import sys
s=Path(__file__).with_name('timing.py').read_text()
i=s.rindex('with sync_playwright()')
exec(s[:i])
orig=load
def load(path,old):
 code=orig(path,old)
 if path=='src/room.js':
  marks=['const dpr = Math.min(2, devicePixelRatio','roomFx.update(box,','drawForeground = roomOccluder','if (sheet) flames.queue','const U = unit();\n    if (def.k', 'fades = beginFades','if (bgSrc !== TH_LAN_BG) paintActors();','if (lighting && bg?.naturalWidth) {','for (const paint of nameplates) paint();']
  for j,mark in enumerate(marks):
   code=code.replace(mark,'if(window.times)window.times['+str(j)+']=performance.now();'+mark)
 return code
with sync_playwright() as p:
 for old in [True,False]:
  pg=mount(None,'?blockout=1',old,2,True)
  rows=pg.evaluate("""async points=>{
    let rows=[];
    for(let i=0;i<65;i++){
     const now=await new Promise(requestAnimationFrame);
     const [x,y]=points[i%points.length];rm.place((x+.5)/1000,(y+.5)/535,'up');
     window.times=[];show(now);times[9]=performance.now();if(i>4)rows.push(times);
    }
    return rows
  }""",spots)
  print(old,[round(statistics.mean([row[i+1]-row[i] for row in rows if row[i]!=None and row[i+1]!=None]or[0]),3) for i in range(9)],flush=True)
  pg.context.browser.close()
