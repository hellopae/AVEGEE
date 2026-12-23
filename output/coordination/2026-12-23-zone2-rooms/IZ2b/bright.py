exec(open(__file__.replace('bright.py','capture.py')).read().split('with sync_playwright()')[0].replace('draw,step,plan,screen:',"draw,step,plan,bright:()=>lumCache.get(bgSrc),screen:"))
with sync_playwright() as p:
 pg=mount(None,'',True)
 print(pg.evaluate('rm.bright()'))
 print(pg.evaluate('rm.screen()'))
 pg.context.browser.close()
