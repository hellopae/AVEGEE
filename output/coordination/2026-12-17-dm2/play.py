"""Run from the worktree root with a static server on port 8712. No game hooks."""
import json, os, tempfile, time, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

out = Path(__file__).resolve().parent
retry = '--retry' in sys.argv
if retry:
    out = out/'retry'
    out.mkdir(exist_ok=True)
url = 'http://127.0.0.1:8712/?demo=1'
events, errors = [], []
start = time.monotonic()

def log(name):
    row = [round(time.monotonic()-start, 1), name]
    events.append(row)
    print(*row, flush=True)

def shot(name):
    page.screenshot(path=out/(name+'.jpg'), quality=85)
    log(name)

def saved():
    return page.evaluate("JSON.parse(localStorage.getItem('avegee.demo.save.slot.1.v1'))")

def open_slot():
    global ctx, page, click, wait, loc
    ctx = pw.chromium.launch_persistent_context(profile, headless=True,
        executable_path=os.getenv('CHROME_SHELL'), args=['--single-process','--disable-gpu'],
        viewport={'width':1366,'height':768})
    page = ctx.pages[0]
    page.set_default_timeout(90000)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('response', lambda r: errors.append([r.status,r.url]) if r.status>=400 else None)
    click, wait, loc = page.click, page.wait_for_timeout, page.locator
    page.goto(url,wait_until='domcontentloaded')
    loc('#boot').wait_for(state='hidden')
    page.wait_for_selector('#enter-button:visible,#splash.playing,#splash.gone')
    if loc('#enter-button').is_visible(): click('#enter-button')
    if loc('#splash-skip').is_visible(): click('#splash-skip')
    click('#t-start')
    click('[data-save-slot="1"]')
    log('slot opened')

def fight():
    boss = False
    for i in range(40):
        loc('[data-command=attack], [data-story-next], [data-fin]').first.wait_for()
        if loc('[data-story-next], [data-fin]').count(): break
        if loc('.boss-foe').count() and not boss:
            wait(600)
            shot('07-boss')
            boss = True
        click('[data-command=attack]')
        loc('[data-foe-id].choose-target').first.click()
        wait(900)
    assert boss and 'ประสาน' in loc('#dlg').inner_text()
    wait(600)
    shot('07-unlock')
    click('[data-story-next]')
    wait(2500)
    shot('07-combo')
    click('[data-fin]')
    loc('[data-story-next]').wait_for()
    wait(900)
    shot('08-guard')
    click('[data-story-next]')
    wait(1000)
    assert 'ข้าชื่อกุมภัณฑ์' in loc('#dlg').inner_text()
    shot('08-name')
    click('[data-story-next]')
    loc('[data-demo-replay]').wait_for()
    shot('08-end')
    g = saved()
    assert g['casesDone']==g['zoneCases']['th']==1
    assert g['guard'] and g['abilities']['teamJudgment']
    assert g['storySeen']['z1-guard-name'] and g['zoneEvents']['th']['frontierBreach']=='cleared'

def run():
    open_slot()
    click('#intro-next')
    wait(800)
    shot('01-intro')
    for _ in range(4): click('#intro-next')
    click('#dlg [data-close]')
    click('#hud-open-court')
    wait(1800)
    shot('02-ferry')
    click('#demo-route')
    page.get_by_role('button', name='สร้างกระทะทองแดง',exact=True).first.click()
    click('#bd')
    wait(1800)
    shot('03-construction')
    click('#demo-route')
    click('[data-lesson-done]')
    while loc('[data-trait-lesson-next]').is_visible(): click('[data-trait-lesson-next]')
    click('[data-line="0"]' if retry else '[data-line="2"]')
    if retry: wait(3100)
    for panel, option in [('where','[data-pickkey="st"]'),('keeper','[data-k="taan"]'),('force','[data-v="3"]')]:
        click('[data-court-panel="'+panel+'"]')
        click('.court-options.is-open '+option)
    click('#t-go')
    loc('[data-verdict-scene-done]').wait_for()
    assert ('พบหลักฐานการโกงก่อน' if retry else 'ยังไม่พบหลักฐาน') in loc('#dlg').inner_text()
    wait(900)
    shot('04-correct' if retry else '04-wrong')
    click('[data-verdict-scene-done]')
    if not retry: click('#dlg [data-close]')
    page.wait_for_function("()=>JSON.parse(localStorage.getItem('avegee.demo.save.slot.1.v1')).demoTransits.some(v=>v.departAt+4500<Date.now())")
    shot('05-escort')
    if retry:
        for i in range(4):
            wait(3400)
            shot('05-follow-'+str(i))
    loc('[data-demo-continue]').wait_for()
    wait(1500)
    shot('05-station')
    click('[data-demo-continue]')
    loc('[data-demo-fight]').wait_for()
    shot('06-bridge')
    click('[data-demo-fight]')
    loc('[data-command=attack]').wait_for()
    wait(1000)
    assert '1/1' in loc('#dlg').inner_text()
    shot('06-wave')
    if retry:
        for i in range(300):
            loc('[data-command=attack], [data-fin]').first.wait_for()
            if loc('[data-fin]').count(): break
            if loc('.boss-foe').count():
                click('[data-command=defense]')
            else:
                click('[data-command=attack]')
                loc('[data-foe-id].choose-target').first.click()
            if i%10==0: log('turn '+str(i))
            wait(450)
        assert 'สู้ใหม่' in loc('[data-fin]').inner_text()
        shot('07-defeat')
        wait(1000)
        click('[data-fin]')
        loc('[data-command=attack]').wait_for()
        hud=loc('#dlg').inner_text()
        assert '1/1' in hud and '40/40' in hud and hud.count('100/100')==4
        shot('07-retry')
        return
    ctx.close()
    log('browser closed during battle')
    open_slot()
    loc('[data-demo-fight]').wait_for()
    assert 'สู้ใหม่' in loc('[data-demo-fight]').inner_text()
    shot('06-reopen')
    click('[data-demo-fight]')
    fight()

if __name__=='__main__':
    with tempfile.TemporaryDirectory(dir='.') as profile, sync_playwright() as pw:
        profile=str(Path(profile).resolve())
        try:
            run()
        finally:
            (out/'browser.json').write_text(json.dumps(dict(url=url,events=events,errors=errors),ensure_ascii=False,indent=2)+'\n')
            ctx.close()
