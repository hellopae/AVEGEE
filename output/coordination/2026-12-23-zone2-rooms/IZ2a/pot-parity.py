exec(open(__file__.replace('pot-parity.py','capture.py')).read().split('with sync_playwright()')[0])
fixture=(D/'occupied.py').read_text().split('"""')[1]
with sync_playwright() as p:
 for query in ['', '?blockout=0','?blockout=1']:
  frames=[]
  for old in ([True,False] if '1' not in query else [False]):
   pg=mount(None,query,old,2)
   assert pg.evaluate(fixture,key)==[True,3]
   trace=pg.evaluate("""()=>{
    let calls=[];
    const proto=CanvasRenderingContext2D.prototype;
    for(const k of Object.getOwnPropertyNames(proto)){
     if(k==='constructor'||typeof Object.getOwnPropertyDescriptor(proto,k)?.value!=='function')continue;
     const f=proto[k];proto[k]=function(...args){if(this.canvas===cv)calls.push([k,this.globalAlpha,this.globalCompositeOperation,...args.map(o=>o?.src?.split('?')[0]||o?.tagName||o)]);return f.apply(this,args)}
    }
    fill(4500);return calls}""")
   im=photo(pg)
   frames.append((trace,im))
   if query=='?blockout=1':
    pg.evaluate('fill(5500)')
    assert not ImageChops.difference(im,photo(pg)).getbbox()
    assert pg.evaluate('reads')==0
    print('occupied reduced two times identical, zero runtime reads')
   pg.context.browser.close()
  if len(frames)==2:
   assert frames[0][0]==frames[1][0] and not ImageChops.difference(frames[0][1],frames[1][1]).getbbox()
   print(query,'occupied commands match',len(frames[0][0]),'zero pixels changed')
