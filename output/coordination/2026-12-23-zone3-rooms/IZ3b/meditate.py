exec(open(__file__.replace('meditate.py','capture.py')).read().split('with sync_playwright()')[0])
with sync_playwright() as p:
 pg=mount(None,'?blockout=1')
 pg.evaluate("()=>{window.sit=false;window.stood=false;rm.meditate(()=>window.sit=true)}")
 pg.wait_for_timeout(350)
 out=Image.new('RGB',(1000,400))
 for i,cond in enumerate(['rm.pos()[0]>=.782','sit','stood']):
  print(pg.evaluate("""cond=>{for(let i=0;i<500;i++){
   if(eval(cond)){rm.breathPose(3);show();return [i,...rm.pos(),rm.plan.inside(...rm.pos())]}
   rm.step(16)
  }throw Error(cond)}""",cond))
  tile=photo(pg).crop((677,185,974,443))
  out.paste(tile,(i*333,0))
  if i==1:pg.evaluate('rm.standFromMeditation(()=>window.stood=true)')
 out.crop((0,0,963,258)).save(dest/'meditation.png')
 pg.context.browser.close()
