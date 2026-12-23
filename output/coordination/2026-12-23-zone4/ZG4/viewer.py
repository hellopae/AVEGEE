from playwright.sync_api import sync_playwright
from PIL import Image
import io
from pathlib import Path
base=Path(__file__).parent
with sync_playwright() as p:
 b=p.chromium.launch(args=['--single-process','--no-zygote','--disable-gpu'])
 page=b.new_page(viewport={'width':1750,'height':1100})
 errs=[]
 page.route('**/*',lambda r:r.fulfill(path=r.request.url.split(':19714/')[1].split('?')[0]))
 page.on('pageerror',lambda e:errs.append(e))
 for name in ['courtyard-cyberhell']:
  page.add_init_script("document.addEventListener('DOMContentLoaded',()=>document.body.style.maxWidth='1722px')")
  page.goto('http://127.0.0.1:19714/_blockout.html?region='+name)
  page.wait_for_function("!document.querySelector('#position').textContent.includes('กำลัง')")
  print(name,page.locator('#bounds').text_content(),flush=True)
  page.locator('#model').uncheck()
  page.locator('#walk').check()
  page.locator('#cuts').check()
  if name=='courtyard-cyberhell':
   Image.open(io.BytesIO(page.locator('canvas').screenshot())).save(base/'viewer.webp',lossless=True,method=0)
  page.locator('#walk').uncheck()
  page.locator('#model').check()
  Image.open(io.BytesIO(page.locator('canvas').screenshot())).save(base/'model.webp',lossless=True,method=0)
  page.locator('#yaw').fill('30')
  Image.open(io.BytesIO(page.locator('canvas').screenshot())).save(base/'rotated.webp',lossless=True,method=0)
  assert page.locator('#cuts').is_disabled()
  page.locator('#reset').click()
  assert not page.locator('#cuts').is_disabled()
 assert not errs,errs
 b.close()
