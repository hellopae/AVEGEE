from pathlib import Path
exec(Path(__file__).with_name('capture.py').read_text().split('with sync_playwright()')[0].replace('draw,step,plan,screen:', 'draw,step,plan,frame:()=>box,screen:'))
with sync_playwright() as p:
 pg=mount(None,'?blockout=1')
 pg.evaluate("""()=>{
  window.hits=0;
  rm.onPracticeProp=()=>{hits++;rm.walkTo(...config.practice.approach)};
  window.tap=([x,y])=>{
    let {ox,oy,w,h}=rm.frame();
    cv.dispatchEvent(new PointerEvent('pointerdown',{clientX:ox+w*x,clientY:oy+h*y,bubbles:true}));
  };
  window.go=(u,v)=>{
    let i=0,pts=[];
    for(;i<1200;i++){
      rm.step(16);
      const [x,y]=rm.pos();
      if(!rm.plan.inside(x,y))throw Error('left floor');
      pts.push([x,y]);
      if(Math.hypot(x-u,y-v)<.0000001)break;
    }
    if(i>=1200)throw Error('blocked '+[u,v]);
    show();return pts;
  }
 }""")
 if key=='dab':
  print(pg.evaluate("""()=>{
    tap(config.practice.prop);
    if(hits!==1)throw Error('practice hit');
    const pts=go(...config.practice.approach);
    return [hits,pts.length,rm.pos()];
  }"""))
  photo(pg).save(dest/'practice.png')
 elif key=='lan':
  steps=[];out=Image.new('RGB',(4*345,3*255))
  for i,(x,y) in enumerate([(950,355),(911,355),(898,367),(851,377),(791,365),(743,322),(720,327),(747,286),(792,304),(839,320),(855,337),(740,417.3)]):
   pts=pg.evaluate('([x,y])=>{tap([x/1000,y/535]);return go(x/1000,y/535)}',[x,y])
   print(x,y,len(pts))
   steps+=pts;out.paste(photo(pg).crop((600,168,1000,464)).resize((345,255)),(345*(i%4),255*(i//4)))
  print('training',pg.evaluate('rm.inTrainingReach()'))
  out.save(dest/'gate.png')
  (dest/'gap-path.json').write_text(json.dumps(steps))
 pg.context.browser.close()
