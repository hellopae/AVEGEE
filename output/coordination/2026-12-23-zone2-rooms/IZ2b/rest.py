exec(open(__file__.replace('rest.py','capture.py')).read().split('with sync_playwright()')[0].replace('value:()=>2400','value:()=>window.now??2400'))
with sync_playwright() as p:
 pg=mount(None,'?blockout=1')
 pg.evaluate("""()=>{
 window.reads=0;const proto=CanvasRenderingContext2D.prototype,read=proto.getImageData;
 proto.getImageData=function(...args){reads++;return read.apply(this,args)};
 g.hp=1;g.mp=0;window.now=2400;
 window.walk=to=>{
  rm.walkTo(...to);let end=rm.plan.snap(...to);
  for(let i=0;i<500;i++){now+=16;rm.step(16);let [x,y]=rm.pos();
   if(!rm.plan.inside(x,y))throw Error('left floor');
   if(Math.hypot(x-end[0],y-end[1])<.00001)return}
  throw Error('no arrival')
 };
 window.advance=t=>{now+=t;rm.step(t);show(now)};
 }""")
 out=Image.new('RGB',(1092,3*192),'#262321')
 for i,(label,op,x) in enumerate([
  ('seat','walk(config.act)',280),('hop','if(!rm.setSit(true))throw Error("sit");advance(280)',280),
  ('sit','advance(280)',280),('stand','if(!rm.setSit(false))throw Error("rise");advance(1000)',280),
  ('bed','walk(config.bed)',664),('jump','if(!rm.setSleep())throw Error("sleep");advance(280)',664),
  ('nap','advance(280)',664),('awake','advance(5000);advance(600)',664),
  ('lie','g.hp=1;g.pendingRecovery={zone:"asia",stage:"return"};rm.setSleep(true)',664),
  ('run','advance(1800);advance(650)',602),('say','advance(650)',658),
  ('awake','advance(2000);advance(600)',664)]):
  pg.evaluate('()=>{'+op+';show(now)}')
  pg.wait_for_timeout(180)
  print(label,pg.evaluate('()=>{show(now);return [rm.pos(),rm.sitting(),rm.sleepPhase(),rm.recoveryBeat(),reads]}'))
  tile=photo(pg).crop((x-135,141,x+135,333))
  if i==9:tile=photo(pg).crop((x-135,249,x+135,441))
  out.paste(tile.resize((273,192)),(i%4*273,i//4*192))
 out.save(dest/'rest.png')
 assert pg.evaluate('!reads && !rm.sleeping() && rm.pos()[1]===config.wake[1]')
 pg.context.browser.close()
