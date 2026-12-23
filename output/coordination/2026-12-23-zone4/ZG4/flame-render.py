from pathlib import Path
exec((Path(__file__).parent/'capture.py').read_text().split('mode=sys.argv')[0])
mode='sheet'
phase='after'
fires=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""import {baked} from './src/route-blockout/courtyard-cyberhell-baked.js';console.log(JSON.stringify(baked.fires))"""]))
with sync_playwright() as p:
 for dpr in [1,2]:
  b=p.chromium.launch(args=['--single-process','--no-zygote','--disable-gpu'])
  pg=b.new_page(viewport={'width':1440,'height':900},device_scale_factor=dpr,reduced_motion='reduce')
  mount(pg)
  def shot(empty):
   pg.evaluate('empty=>{window.empty=empty;walk.draw(1200)}',empty)
   return Image.open(io.BytesIO(pg.screenshot(clip=dict(x=sx-26,y=sy-26,width=52,height=52)))).convert('RGB')
  for key,x,y,cy,r in fires:
   if y>750 and not key.endswith('stair'):continue
   bp=pg.evaluate('p=>place(p)',[x,cy+(43 if key.endswith('stair') else 29 if key.endswith('bank') or key.endswith('north') else 19),False])
   box=bp['box']
   sx=round((box['ox']+box['w']*x/1672)/dpr)
   sy=round((box['oy']+box['h']*cy/941)/dpr)
   im=shot(False)
   empty=shot(True)
   dif=ImageChops.difference(im,empty)
   centre=dif.crop((22*dpr,22*dpr,30*dpr,30*dpr))
   print(dpr,key,bp['pos'],bp['alpha'],'core',centre.getbbox(),'in-frame',dif.getbbox(),'RGB',im.getpixel((26*dpr,26*dpr)),flush=True)
   assert not centre.getbbox()
   if y<750:
    bp=pg.evaluate('p=>place(p)',[x,y+7,False])
    box=bp['box']
    sx=round((box['ox']+box['w']*x/1672)/dpr)
    sy=round((box['oy']+box['h']*cy/941)/dpr)
    im=shot(False)
    empty=shot(True)
    diff=ImageChops.difference(im,empty)
    print(dpr,key,'front',bp['pos'],'flame change',diff.crop((21*dpr,21*dpr,31*dpr,31*dpr)).getbbox(),flush=True)
  b.close()
