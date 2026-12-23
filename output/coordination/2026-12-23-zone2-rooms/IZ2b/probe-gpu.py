from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 for options in [['--single-process','--no-zygote','--in-process-gpu','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist'],['--single-process','--no-zygote','--in-process-gpu','--enable-gpu']]:
  try:
   print(options,flush=True)
   b=p.chromium.launch(args=options,timeout=12000)
   pg=b.new_page()
   print(pg.evaluate("""()=>{let gl=document.createElement('canvas').getContext('webgl');return gl?.getParameter(gl?.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}"""),flush=True)
   b.close()
  except Exception as e:print(str(e)[:160])
