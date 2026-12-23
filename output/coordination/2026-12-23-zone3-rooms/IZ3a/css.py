from pathlib import Path
import sys
script=Path(__file__).with_name('timing.py').read_text().split('with sync_playwright() as p:')[0]
css_sheet=None
for index,k in enumerate(['sala','krata','tarang','ngiw','lokan']):
 sys.argv=[__file__,k]
 exec(script)
 if css_sheet is None:css_sheet=Image.new('RGB',(576,360*5))
 with sync_playwright() as p:
  pg=mount(None,'?blockout=1',False,2)
  x,y=spots[6]
  pg.evaluate("p=>place([...p,'right'])",[x,y])
  css=pg.evaluate("""()=>[devicePixelRatio,...[...document.querySelectorAll('.st-room canvas')].map(c=>[c.width,c.height,+c.style.zIndex])]""")
  first=pg.screenshot()
  pg.evaluate('show(8100)')
  second=pg.screenshot()
  image=Image.open(io.BytesIO(first))
  changes=ImageChops.difference(image,Image.open(io.BytesIO(second))).getbbox()
  print(k,css,'stationary repeated screenshot difference',changes,flush=True)
  image.save(dest/'css-dpr2.jpg',quality=94,subsampling=0)
  css_sheet.paste(image.resize((576,360)),(0,360*index))
  pg.context.browser.close()
css_sheet.save(D/'css-review.jpg',quality=95)
