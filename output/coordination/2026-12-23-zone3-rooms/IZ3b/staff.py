exec(open(__file__.replace('staff.py','capture.py')).read().split('with sync_playwright()')[0])
with sync_playwright() as p:
 pg=mount(None,'?blockout=1',False,2)
 print(pg.evaluate("""async ()=>{
  const {teaRoomStaff,teaSeatPoint,TEA_ENTRY}=await import('./src/tea-staff-rest.js');
  window.reads=0;const proto=CanvasRenderingContext2D.prototype,read=proto.getImageData;
  proto.getImageData=function(...args){reads++;return read.apply(this,args)};
  g.workerState.workers=Array.from({length:15},(_,i)=>({
    id:'worker:'+i,homeZone:'west',mode:'auto',stamina:49,face:1,teaRest:{zone:'west',phase:'rest',seat:i}
  }));
  rm.lock(true);place([551,460,'up']);
  for(let i=0;i<15;i++){show(2400);await new Promise(done=>setTimeout(done,60))}
  for(const {point} of teaRoomStaff(g)){
    if(!rm.plan.clear(...TEA_ENTRY,...point))throw Error('seat blocked '+point)
  }
  return [teaRoomStaff(g).length,reads];
 }"""))
 a=photo(pg);a.resize((1000,535)).save(dest/'staff.png')
 pg.evaluate("show(4500)")
 print('reduced diff',ImageChops.difference(a,photo(pg)).getbbox())
 print('runtime reads',pg.evaluate('reads'))
 pg.context.browser.close()
