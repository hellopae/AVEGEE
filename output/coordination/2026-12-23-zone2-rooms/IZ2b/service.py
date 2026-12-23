exec(open(__file__.replace('service.py','capture.py')).read().split('with sync_playwright()')[0].replace('draw,step,plan,screen:',"draw,step,plan,room,screen:"))
with sync_playwright() as p:
 pg=mount(None,'?blockout=1',False,2)
 print(pg.evaluate("""async ()=>{
  window.reads=0;const proto=CanvasRenderingContext2D.prototype,read=proto.getImageData;
  proto.getImageData=function(...args){reads++;return read.apply(this,args)};
  const {canteenPoint}=await import('./src/canteen.js');
  const {STATIONS}=await import('./src/data.js');
  const def=STATIONS.find(s=>s.k==='canteen');
  g.stations=[{def}];
  const [x,y]=canteenPoint(g);
  window.workers=g.workerState.workers=Array.from({length:9},(_,i)=>({
   id:'worker:'+i,homeZone:'asia',mode:i<3?'cook':'auto',job:i<3?{kind:'cook',prep:i*380+1100,ms:1200}:i===8?{kind:'food',phase:'pickup'}:null,
   arrived:true,stamina:100,face:1,x,y
  }));
  window.serve=(d,meal,t=4000)=>{
   let w=workers[8];w.x=x+d;w.moving=!!(d-24);w.meal=meal;w.job.phase=meal?'deliver':'pickup';show(t);
  };
  rm.lock(true);place([455,428,'up']);
  for(let i=0;i<15;i++){serve(24,false);await new Promise(done=>setTimeout(done,60));}
  return [x,y,rm.room.cooks,rm.room.spots,reads];
 }"""))
 a=photo(pg);a.resize((1000,535)).save(dest/'occupied.png')
 pg.evaluate("serve(24,false,4600)")
 print('reduced diff',ImageChops.difference(a,photo(pg)).getbbox())
 out=Image.new('RGB',(3*442,2*410))
 for i,d in enumerate([108,63,24,24,63,108]):
  pg.evaluate("([d,m])=>serve(d,m)",[d,i>2])
  pg.wait_for_timeout(160)
  pg.evaluate("([d,m])=>serve(d,m)",[d,i>2])
  out.paste(photo(pg).crop((992,250,1876,1070)).resize((442,410)),(i%3*442,i//3*410))
 out.save(dest/'service.png')
 print('runtime reads',pg.evaluate('reads'))
 pg.context.browser.close()
