exec(open(__file__.replace('chains.py','capture.py')).read().split('with sync_playwright()')[0])
with sync_playwright() as p:
 pg=mount(None,'?blockout=1',False,2,False)
 print(pg.evaluate("""async()=>{g.held=[1,2,3].map(id=>({id,name:'Soul '+id,sp:id}));
 for(let i=0;i<9;i++){show();await new Promise(r=>setTimeout(r,60))}
 return g.held.length}"""))
 im=photo(pg);im.resize((1000,535)).save(dest/'actors.png')
 pg.evaluate('show(3900)')
 print('still',ImageChops.difference(im.crop((628,38,1350,654)),photo(pg).crop((628,38,1350,654))).getbbox())
 print(pg.evaluate("""()=>{window.done=0;const ok=g.held.map(s=>rm.prisonEscort(s.id,()=>done++));show(3600);return ok}"""))
 photo(pg).resize((1000,535)).save(dest/'escort.png')
 print(pg.evaluate('()=>{show(4800);return done}'))
