exec(open(__file__.replace('occupied.py','capture.py')).read().split('with sync_playwright()')[0])
with sync_playwright() as p:
 pg=mount(None,'?blockout=1',False,2)
 print(key,pg.evaluate("""async key=>{
  window.reads=0;
  const proto=CanvasRenderingContext2D.prototype,read=proto.getImageData;
  proto.getImageData=function(...args){reads++;return read.apply(this,args)};
  const crewK='taan';
  g.crew=[{k:crewK,morale:100,at:key}];
  const {STATIONS}=await import('./src/data.js');
  const {keeperPresent}=await import('./src/crew-presence.js');
  rm.st={def:STATIONS.find(d=>d.k===key),crewK,slots:[1,2,3].map(i=>({soul:{who:'Soul '+i,sp:i,id:i},intensity:1,progress:i,need:4}))};
  window.fill=t=>rm.draw(t,rm.st);
  for(let i=0;i<10;i++){fill(4400);await new Promise(done=>setTimeout(done,55));}
  fill(4500);return [keeperPresent(g,rm.st),rm.st.slots.length];
 }""",key))
 im=photo(pg)
 im.resize((1000,535)).save(dest/'occupied.png')
 pg.evaluate("fill(5560)")
 print('reduced motion diff bbox',ImageChops.difference(im,photo(pg)).getbbox())
 print('occupied runtime reads',pg.evaluate('reads'))
 pg.context.browser.close()
