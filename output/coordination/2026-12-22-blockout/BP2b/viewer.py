from playwright.sync_api import sync_playwright
from PIL import Image
import io
from pathlib import Path
base=Path(__file__).parent
with sync_playwright() as p:
 b=p.chromium.launch(args=['--single-process','--no-zygote','--disable-gpu'])
 page=b.new_page(viewport={'width':1440,'height':1100})
 errs=[]
 page.on('pageerror',lambda e:errs.append(e))
 for name in ['all','east','middle','cave','dock','jade']:
  page.goto('http://127.0.0.1:8872/_blockout.html?region='+name)
  page.wait_for_function("!document.querySelector('#position').textContent.includes('กำลัง')")
  print(name,page.locator('#bounds').text_content(),flush=True)
  page.locator('#model').uncheck()
  page.locator('#walk').check()
  page.locator('#cuts').check()
  if name=='all':
   Image.open(io.BytesIO(page.locator('canvas').screenshot())).save(base/'viewer.webp',lossless=True)
  page.locator('#yaw').fill('45')
  assert page.locator('#cuts').is_disabled()
  page.locator('#reset').click()
  assert not page.locator('#cuts').is_disabled()
 assert not errs,errs
 b.close()
