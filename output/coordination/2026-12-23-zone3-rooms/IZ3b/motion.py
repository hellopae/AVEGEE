import ast
exec(open(__file__.replace('motion.py','capture.py')).read().split('with sync_playwright()')[0])
with sync_playwright() as p:
 pg=mount(None,'?blockout=1',False,2)
 pg.evaluate("""()=>{window.n=0;const proto=CanvasRenderingContext2D.prototype,read=proto.getImageData;proto.getImageData=function(...args){n++;return read.apply(this,args)};
  rm.lock(true);place([500,380,'up']);}""")
 pg.evaluate('show(5000)')
 a=photo(pg);pg.evaluate('show(5920)')
 b=photo(pg)
 print('reduced motion diff bbox',ImageChops.difference(a,b).getbbox())
 pg.emulate_media(reduced_motion='no-preference')
 pg.evaluate('show(7100)')
 a=photo(pg);pg.evaluate('show(7320)');b=photo(pg)
 print('active motion diff bbox',ImageChops.difference(a,b).getbbox())
 print('runtime reads',pg.evaluate('n'))
 pg.context.browser.close()
 if not (D/(key+'.fire')).exists():quit()
 pg=mount(None,'?blockout=1&light=0',False,2,True)
 pg.evaluate('rm.lock(true)')
 pts=ast.literal_eval((D/(key+'.fire')).read_text().split('points:')[1].replace("'",'"').strip().rstrip(',}').replace('true','True'))
 w0,h0=Image.open(D/(key+".png")).size
 points=[(round(x*1000/w0),round(y*535/h0-h*.45)) for x,y,w,h,*a in pts]
 out=Image.new('RGB',(960,320*len(points)))
 for i in range(8):
  pg.evaluate('t=>show(t)',7500+i*90)
  im=photo(pg)
  for j,(x,y) in enumerate(points):
   tile=im.crop((x*2-60,y*2-40,x*2+60,y*2+40))
   out.paste(tile.resize((240,160),0),(i%4*240,(i//4+j*2)*160))
 out.save(dest/'motion.jpg',quality=96,subsampling=0)
 if key=='krata':
  out=Image.new('RGB',(800,448))
  for i,point in enumerate([[785,302,'up'],[785,357,'up']]):
   print('forge',pg.evaluate('p=>place(p)',point))
   out.paste(photo(pg).crop((1466,480,1666,704)).resize((400,448),0),(i*400,0))
  out.save(dest/'depth.png')
 pg.context.browser.close()
