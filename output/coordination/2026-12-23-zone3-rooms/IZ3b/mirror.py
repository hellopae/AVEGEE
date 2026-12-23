exec(open(__file__.replace('mirror.py','capture.py')).read().split('with sync_playwright()')[0])
with sync_playwright() as p:
 pg=mount(None,'?blockout=1',False,1)
 pg.evaluate("()=>{rm.mirrorState=()=>({placed:true,adjusting:true,item:'mirror',angle:40});show()}")
 pg.wait_for_timeout(800)
 out=Image.new('RGB',(1000,535))
 for i,(x,y) in enumerate([(735,309),(735,355),(795,289),(795,315)]):
  print(pg.evaluate('p=>place(p)',[x,y,'right']))
  im=photo(pg)
  if i==0:im.save(dest/'placed.png')
  out.paste(im.crop((640,152,890,382)),(i*250,0))
 out.crop((0,0,1000,230)).save(dest/'mirror.png')
 pg.context.browser.close()
