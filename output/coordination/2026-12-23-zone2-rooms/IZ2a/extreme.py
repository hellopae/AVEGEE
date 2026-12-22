exec(open(__file__.replace('extreme.py','capture.py')).read().split('with sync_playwright()')[0])
with sync_playwright() as p:
 pg=mount(None,'?blockout=1&light=0')
 use={'lokan':[[986,365],[949,385],[966,366],[987,351],[888,398]],'tarang':[[893,443],[898,429],[932,426]],'krata':[[339,452],[338,441],[400,443]],'sala':[[338,139],[891,298],[140,399]]}
 sheet=Image.new('RGB',(len(use[key])*252,436))
 for i,(x,y) in enumerate(use[key]):
  for j,d in enumerate(['up','right']):
   print(key,pg.evaluate('p=>place(p)',[x,y,d]))
   im=photo(pg).crop((x-42,y-60,x+42,y+12))
   sheet.paste(im.resize((252,216),0),(i*252,j*218))
 pg.context.browser.close()
 sheet.save(dest/'extreme.png')
