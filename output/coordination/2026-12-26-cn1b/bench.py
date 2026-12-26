from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,urllib.request,urllib.error
zone=sys.argv[1]
D=Path(__file__).parent
def serve(r):
 req=r.request
 try:
  assert req.url.startswith('http://127.0.0.1:19763/')
  u=urllib.request.Request(req.url, data=req.post_data_buffer,headers={'Origin':'http://127.0.0.1:19763'})
  with urllib.request.urlopen(u) as f:
   data=f.read()
   if 'index.html' in req.url:
    data=data.replace(b'<link rel="stylesheet" href="src/compact-ui.css">',b'<style>'+Path('src/compact-ui.css').read_bytes()+b'</style>')
   r.fulfill(body=data,content_type=f.headers['Content-Type'])
 except urllib.error.HTTPError as e:
  print(e,req.url,flush=True);r.fulfill(status=e.code,body='')
with sync_playwright() as p:
 b=p.chromium.launch(args=['--single-process','--no-zygote','--disable-gpu'])
 print(b.version,flush=True)
 page=b.new_page(device_scale_factor=2,viewport=dict(width=1440,height=900))
 page.route('**/*',serve)
 page.on('pageerror',lambda e: print('ERROR',e,flush=True))
 page.on('console',lambda m:print(m.type,m.text[:220],flush=True) if m.type=='error' else None)
 page.on('framenavigated',lambda f:print(f.url,flush=True))
 for phase in sys.argv[2:] or ['before','after','unlit','empty','motion','perf-base','perf-next','original','default','off-old','off']:
  page.emulate_media(reduced_motion='no-preference' if phase.startswith('perf') or phase=='motion' else 'reduce')
  path='/before' if phase in ['before','perf-base','original','off-old'] else ''
  query='' if phase in ['original','default'] else '?blockout=0' if phase.startswith('off') else '?blockout=1&light=0' if phase in ['unlit','empty'] else '?blockout=1'
  page.goto('about:blank')
  page.goto('http://127.0.0.1:19763'+path+'/index.html'+query+'#zone='+zone+'&phase='+phase)
  page.get_by_text('done 0 errors').wait_for(timeout=60000)
  print(phase,'done',flush=True)
 b.close()
