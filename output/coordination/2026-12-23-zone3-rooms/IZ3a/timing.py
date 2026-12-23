from pathlib import Path
import sys
s=Path(__file__).with_name('capture.py').read_text().split('with sync_playwright()')[0]
s=s.replace("'width':1000,'height':535","'width':1440,'height':900").replace("+'<style>body{margin:0}", "+'<style>'+Path('src/compact-ui.css').read_text()+'body{margin:0}").replace('<div class="st-room">','<div class="st-room" style="position:relative;width:1440px;height:900px">')
exec(s)
with sync_playwright() as p:
 times=[];frames=[]
 for old in [True,False]:
  pg=mount(None,'?blockout=1',old,2,True)
  pg.wait_for_timeout(1100)
  print(pg.evaluate("""()=>{const gl=document.createElement('canvas').getContext('webgl');return [gl?.getParameter(gl?.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),cv.width,cv.height,document.querySelectorAll('.st-room canvas').length]}"""),flush=True)
  samples,delta=pg.evaluate("""async points=>{
    if(document.querySelectorAll('.st-room canvas').length<2||cv.width!==2880)throw Error('mount');
    let dt=[],samples=[],last=0;
    for(let i=-15;i<145;i++){
     const now=await new Promise(requestAnimationFrame);
     const [x,y]=points[Math.floor(Math.max(0,i)*points.length/145)];
     rm.place((x+.5)/1000,(y+.5)/535,'up');
     const start=performance.now();show(now);
     if(i>=0){samples.push(performance.now()-start);dt.push(now-last)}
     last=now;
    }
    return [samples,dt]
  }""",spots)
  times.append(samples);frames.append(delta)
  print(key,'base' if old else 'preview',len(samples),'draw median mean p95 max',statistics.median(samples),statistics.mean(samples),sorted(samples)[137],max(samples),'rAF median p95 late/145',statistics.median(delta),sorted(delta)[137],sum(v>20 for v in delta),flush=True)
  pg.context.browser.close()
 print('delta mean',statistics.mean(times[1])-statistics.mean(times[0]))
 (dest/'times.json').write_text(json.dumps(dict(draw=times,raf=frames)))
