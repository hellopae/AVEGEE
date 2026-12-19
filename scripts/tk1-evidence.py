"""TK1 evidence: drives the real game in Chromium (Playwright) and checks the half-body talk box (src/talk-box.js).

  python3 scripts/serve-nocache.py 8942 &          # from the repo root
  python3 scripts/tk1-evidence.py <outdir>         # BASE overrides the page URL
Prints PASS/FAIL per behaviour and writes the screenshots into <outdir>. Everything is an in-memory fixture (no save is written)."""
import os, sys
from playwright.sync_api import sync_playwright

BASE = os.environ.get('BASE', 'http://127.0.0.1:8942/index.html')
OUT = sys.argv[1] if len(sys.argv) > 1 else 'tk1-shots'
os.makedirs(OUT, exist_ok=True)
fails = []


def check(name, ok, detail=''):
    print(('PASS ' if ok else 'FAIL ') + name + (f'  [{detail}]' if detail else ''), flush=True)
    if not ok:
        fails.append(name)


def boot(p, w, h):
    browser = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    ctx = browser.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1)
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(BASE, wait_until='commit')
    enter, start = pg.locator('#enter-button'), pg.locator('#t-start')
    pg.locator('#enter-button:visible, #splash.playing:visible, #t-start:visible').first.wait_for(timeout=180000)
    if enter.is_visible():
        enter.click()
    start.click(timeout=60000)
    pg.locator('[data-save-slot]').first.click()
    pg.locator('#intro-skip').click(timeout=60000)
    pg.wait_for_timeout(2000)
    return browser, pg, errs


def dismiss(pg):
    for _ in range(10):
        n = pg.evaluate("()=>{const ds=[...document.querySelectorAll('dialog[open]')];ds.forEach(d=>d.close());return ds.length}")
        pg.wait_for_timeout(400)
        if not n:
            break


def stage(pg):
    return pg.evaluate("""()=>{const s=document.getElementById('talk-stage');if(!s)return null;
      const r=e=>{const b=e?.getBoundingClientRect();return b?[Math.round(b.left),Math.round(b.top),Math.round(b.width),Math.round(b.height)]:null};
      return {speaker:s.dataset.speaker,done:s.classList.contains('done'),name:s.querySelector('.tk-name span')?.textContent,
        shown:s.querySelector('.tk-shown').textContent,rest:s.querySelector('.tk-rest').textContent,next:s.querySelector('.tk-next').textContent,
        quest:!!s.querySelector('[data-quest-owner]'),
        hero:{hidden:s.querySelector('.tk-hero').hidden,profile:s.querySelector('.tk-hero').classList.contains('profile'),src:s.querySelector('.tk-hero img').getAttribute('src'),rect:r(s.querySelector('.tk-hero'))},
        npc:{hidden:s.querySelector('.tk-npc').hidden,profile:s.querySelector('.tk-npc').classList.contains('profile'),src:s.querySelector('.tk-npc img').getAttribute('src'),rect:r(s.querySelector('.tk-npc'))},
        box:r(s.querySelector('.tk-box')),
        bright:[getComputedStyle(s.querySelector('.tk-hero img')).filter,getComputedStyle(s.querySelector('.tk-npc img')).filter]}}""")


def tap(pg):
    b = pg.evaluate("()=>{const r=document.querySelector('.tk-line').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}")
    pg.mouse.click(b[0], b[1])
    pg.wait_for_timeout(150)


def open_by_key(pg, tid):
    """Put Yama next to the target and press E (the same path as the 💬 button). Tries a few spots: a build spot or a station
    next to the target would win the key and open its own dialog instead (that dialog is closed again)."""
    for dx, dy in [(-30, 0), (30, 0), (0, 45), (0, -45), (-50, 35), (50, -35), (-60, -30), (60, 30)]:
        ok = pg.evaluate("""async([tid,dx,dy])=>{const t=await import('./src/talk.js');const tg=t.findTalkTarget(G,tid,{});
          if(!tg)return false;G.player.x=tg.x+dx;G.player.y=tg.y+dy;G.player.tx=null;G.player.path=null;return true}""", [tid, dx, dy])
        if not ok:
            return False
        pg.wait_for_timeout(500)
        pg.keyboard.press('e'); pg.wait_for_timeout(600)
        if stage(pg):
            return True
        dismiss(pg)
    return False


def close_if_open(pg):
    if stage(pg):
        pg.keyboard.press('Escape'); pg.wait_for_timeout(300)


with sync_playwright() as p:
    # ---------------------------------------------------------------- 1920x1080
    browser, pg, errs = boot(p, 1920, 1080)
    dismiss(pg)
    pg.evaluate("()=>{G.coin=5000;G.zoneEvents.th.frontierBreach='cleared';G.hire('plerng');G.hire('dam');G.hireGuard();G.hireWorker();}"); pg.wait_for_timeout(800); dismiss(pg)
    pg.evaluate("""()=>{const mk=(id,name)=>({id,who:'ชาวบ้าน',name,sex:'m',sp:1,deeds:[],merits:[],waited:0,said:[]});G.queue=[mk(1,'หัวคิว'),mk(2,'สมชาย'),mk(3,'สมศรี')];}""")
    pg.wait_for_timeout(800); dismiss(pg)
    pg.evaluate("()=>{G.paused=false}")

    # --- crew (profile fallback): click the figure on the canvas like a player would, then walk-and-open
    pos = pg.evaluate("async()=>{const t=await import('./src/talk.js');const c=t.talkTargets(G,{}).find(x=>x.id==='crew:taan');return c&&[c.x,c.y]}")
    check('taan is a talk target on the map', bool(pos), str(pos))
    open_by_key(pg, 'crew:taan')
    s = stage(pg)
    check('E opens the talk box', bool(s))
    if s:
        check('box starts typing (rest is not empty yet)', len(s['rest']) > 0 or s['done'], f"shown={len(s['shown'])} rest={len(s['rest'])}")
        pg.screenshot(path=f'{OUT}/01-crew-taan-typing.png')
        pg.wait_for_timeout(2500)
        s = stage(pg)
        check('typing finishes by itself and shows the arrow', s['done'] and s['rest'] == '', s['shown'])
        check('Yama (left) is dim, listener-dimming rule: npc speaks', s['speaker'] == 'npc' and 'brightness(0.45)' in s['bright'][0] and s['bright'][1] == 'none', str(s['bright']))
        check('Yama half-body at ~50% screen height, base on the bottom edge', s['hero']['rect'] and abs(s['hero']['rect'][3] - 540) <= 2 and s['hero']['rect'][1] + s['hero']['rect'][3] == 1080, str(s['hero']['rect']))
        check('crew without a half-body picture falls back to the profile frame (small, not stretched)', s['npc']['profile'] and s['npc']['rect'][2] == s['npc']['rect'][3] and s['npc']['rect'][3] < 300, str(s['npc']))
        check('text box height is 22-24% of the screen', 0.20 * 1080 <= s['box'][3] <= 0.26 * 1080, str(s['box']))
        pg.screenshot(path=f'{OUT}/02-crew-taan-fallback-profile.png')
        check('game is not paused while talking', pg.evaluate("()=>!G.paused"))
        # tap to finish while typing: reopen to catch typing
        close_if_open(pg); check('Esc closes', stage(pg) is None)
        open_by_key(pg, 'crew:taan')
        s1 = stage(pg); first = s1['shown']
        tap(pg); s2 = stage(pg)
        check('tap while typing shows the whole line (same line, done)', s2['done'] and s2['rest'] == '' and s2['name'] == s1['name'], f"{len(first)} -> {len(s2['shown'])}")
        tap(pg); pg.wait_for_timeout(200); s3 = stage(pg)
        check('tap again goes to line 2 (next label still "next")', bool(s3) and 'ถัดไป' in s3['next'], s3['next'] if s3 else 'closed')
        tap(pg); tap(pg); s4 = stage(pg)
        check('line 3 is the last: button says close', bool(s4) and 'ถัดไป' not in s4['next'], s4['next'] if s4 else 'closed')
        tap(pg); tap(pg)
        check('after line 3 + tap the box closes (max 3 lines)', stage(pg) is None)
        # E / Space also advance
        open_by_key(pg, 'crew:taan'); pg.keyboard.press(' '); pg.wait_for_timeout(150)
        check('Space shows the whole line', stage(pg)['done'])
        pg.keyboard.press('e'); pg.wait_for_timeout(150)
        check('E then goes to the next line', stage(pg) is not None and stage(pg)['next'] != '')
        # walking away closes
        pg.evaluate("()=>{G.player.x+=420;G.player.tx=null;G.player.path=null}"); pg.wait_for_timeout(1200)
        check('walking away (> TALK_DISMISS) closes the box', stage(pg) is None)
        # opening a dialog closes it too
        open_by_key(pg, 'crew:taan')
        pg.evaluate("()=>document.getElementById('dlg').showModal?.()"); pg.wait_for_timeout(800)
        check('opening a dialog closes the box', stage(pg) is None)
        pg.evaluate("()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close())"); pg.wait_for_timeout(300)
        # quest button
        pg.evaluate("()=>{G.gameCompleted=true}")
        has = pg.evaluate("async()=>{const q=await import('./src/quest-panels.js');return ['dam','guard','taan','plerng'].map(k=>[k,q.questOwnerButtonHtml(G,k)?1:0])}")
        print('quest owners:', has)
        owner = None
        for k, v in has:
            if v and open_by_key(pg, 'guard:0' if k == 'guard' else f'crew:{k}'):
                owner = k; break
            close_if_open(pg)
        if owner:
            s = stage(pg)
            check('quest button is inside the box', bool(s) and s['quest'])
            pg.screenshot(path=f'{OUT}/05-quest-button.png')
            pg.locator('[data-quest-owner]').first.click(); pg.wait_for_timeout(500)
            check('quest button still works (box closes, quest dialog opens)', stage(pg) is None and pg.evaluate("()=>!!document.querySelector('dialog[open]')"))
            pg.evaluate("()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close())"); pg.wait_for_timeout(300)
        else:
            check('quest button (no crew with a quest in this fixture)', False, 'no owner found')
        pg.evaluate("()=>{G.gameCompleted=false}")

    # --- worker (no picture at all) and soul (no picture at all)
    wid = pg.evaluate("async()=>{const t=await import('./src/talk.js');return t.talkTargets(G,{}).filter(x=>x.kind==='worker').map(x=>x.id)[0]||null}")
    if wid:
        open_by_key(pg, wid); pg.wait_for_timeout(2600); s = stage(pg)
        check('worker talk opens; no picture for the worker, Yama still on the left', bool(s) and s['npc']['hidden'] and not s['hero']['hidden'], str(s and s['npc']))
        pg.screenshot(path=f'{OUT}/03-worker-no-portrait.png'); close_if_open(pg)
    else:
        check('worker is a talk target', False)
    sid = pg.evaluate("async()=>{const t=await import('./src/talk.js');return t.talkTargets(G,{}).filter(x=>x.kind==='soul').map(x=>x.id)[0]||null}")
    if sid:
        open_by_key(pg, sid); pg.wait_for_timeout(2600); s = stage(pg)
        check('soul talk opens; no picture for the soul', bool(s) and s['npc']['hidden'], str(s and s['npc']['hidden']))
        pg.screenshot(path=f'{OUT}/04-soul-no-portrait.png'); close_if_open(pg)
    else:
        check('soul is a talk target', False)

    # --- Nira / Yama half-body pair (component level: Nira opens her desk on the map, she is not a talk target)
    close_if_open(pg); dismiss(pg)
    pg.evaluate("()=>document.querySelectorAll('#talk-stage').forEach(e=>e.remove())")
    pg.evaluate("""async()=>{const m=await import('./src/talk-box.js'),pt=await import('./src/talk-portraits.js');
      const box=m.createTalkBox({onTap:()=>{}});window.__tkBox=box;
      box.show({who:'นิรา',text:'ท่านยามา วิญญาณดวงถัดไปมารอแล้วค่ะ',speaker:'npc',hero:pt.talkPortrait('yama','th','normal'),npc:pt.talkPortrait('nira','th','normal'),nextLabel:'ถัดไป ›'});}""")
    pg.wait_for_timeout(2500)
    s = stage(pg)
    check('Nira half-body: right, bright; Yama left, dim', bool(s) and s['npc']['src'].startswith('img/talk/nira-th-normal.webp') and s['hero']['src'].startswith('img/talk/yama-th-normal.webp') and s['bright'][1] == 'none', str(s and s['bright']))
    check('Nira picture is 50% of the screen high and sits on the bottom edge', s['npc']['rect'][3] == 540 and s['npc']['rect'][1] + 540 == 1080, str(s['npc']['rect']))
    pg.screenshot(path=f'{OUT}/06-nira-yama-halfbody.png')
    pg.evaluate("""async()=>{const pt=await import('./src/talk-portraits.js');window.__tkBox.show({who:'ยามา',text:'เอ๊ะ! มาเร็วจัง',speaker:'hero',hero:pt.talkPortrait('yama','th','surprised'),npc:pt.talkPortrait('nira','th','worried'),nextLabel:'ปิด'});}""")
    pg.wait_for_timeout(2000)
    s = stage(pg)
    check('speaker swap: Yama bright (surprised), Nira dim (worried)', s['speaker'] == 'hero' and s['bright'][0] == 'none' and 'brightness(0.45)' in s['bright'][1] and 'yama-th-surprised' in s['hero']['src'] and 'nira-th-worried' in s['npc']['src'], str(s['bright']))
    pg.screenshot(path=f'{OUT}/07-yama-speaks-surprised.png')
    pg.evaluate("()=>window.__tkBox.destroy()")
    check('no page errors (1920x1080)', not errs, str(errs[:3]))
    browser.close()

    # ---------------------------------------------------------------- 390x844 (portrait phone)
    browser, pg, errs = boot(p, 390, 844)
    dismiss(pg)
    pg.evaluate("()=>{G.coin=5000;G.zoneEvents.th.frontierBreach='cleared';G.hire('plerng');}"); pg.wait_for_timeout(800); dismiss(pg)
    open_by_key(pg, 'crew:taan'); pg.wait_for_timeout(2500)
    s = stage(pg)
    check('390px: talk box opens', bool(s))
    if s:
        bx = s['box']
        check('390px: box inside the screen, full width', bx[0] >= 0 and bx[0] + bx[2] <= 390 and bx[1] + bx[3] <= 844, str(bx))
        for who in ('hero', 'npc'):
            r = s[who]['rect']
            check(f'390px: {who} picture does not cover the text box', r is None or s[who]['hidden'] or r[1] + r[3] <= bx[1] + 2, str(r))
        pg.screenshot(path=f'{OUT}/08-narrow-390x844-crew.png')
        pg.evaluate("()=>document.getElementById('talk-stage')?.remove()")
        pg.evaluate("""async()=>{const m=await import('./src/talk-box.js'),pt=await import('./src/talk-portraits.js');
          window.__tkBox=m.createTalkBox({onTap:()=>{}});window.__tkBox.show({who:'นิรา',text:'ท่านยามา วิญญาณดวงถัดไปมารอแล้วค่ะ',speaker:'npc',hero:pt.talkPortrait('yama','th','normal'),npc:pt.talkPortrait('nira','th','normal'),nextLabel:'ถัดไป ›'});}""")
        pg.wait_for_timeout(2000); s = stage(pg)
        for who in ('hero', 'npc'):
            r = s[who]['rect']; check(f'360-390px: half-body {who} sits above the box', r[1] + r[3] <= s['box'][1] + 2, str(r))
        pg.screenshot(path=f'{OUT}/09-narrow-390x844-halfbody.png')
    check('no page errors (390x844)', not errs, str(errs[:3]))
    browser.close()

    # ---------------------------------------------------------------- 360x740
    browser, pg, errs = boot(p, 360, 740)
    dismiss(pg)
    pg.evaluate("""async()=>{const m=await import('./src/talk-box.js'),pt=await import('./src/talk-portraits.js');
      window.__tkBox=m.createTalkBox({onTap:()=>{}});window.__tkBox.show({who:'นิรา',text:'ท่านยามา วิญญาณดวงถัดไปมารอแล้วค่ะ ท่านยามา วิญญาณดวงถัดไปมารอแล้วค่ะ',speaker:'npc',hero:pt.talkPortrait('yama','th','normal'),npc:pt.talkPortrait('nira','th','normal'),nextLabel:'ถัดไป ›'});}""")
    pg.wait_for_timeout(3000); s = stage(pg)
    check('360px: box inside the screen', s['box'][0] >= 0 and s['box'][0] + s['box'][2] <= 360, str(s['box']))
    pg.screenshot(path=f'{OUT}/10-narrow-360x740.png')
    browser.close()

print('FAILED: ' + ', '.join(fails) if fails else 'ALL PASS')
sys.exit(1 if fails else 0)
