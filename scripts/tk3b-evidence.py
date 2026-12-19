"""TK3b evidence: (A) no speech bubble over the crew while the talk box is open, (B) half-body portraits face the middle (flip).
  python3 scripts/serve-nocache.py 8957 &   then   python3 scripts/tk3b-evidence.py <outdir>   (BASE overrides the page URL)
Zone 1 at 1920x1080: talk with Taan (picture faces left on the right side: NOT flipped) and Plerng (faces right: flipped)."""
import os, sys
from playwright.sync_api import sync_playwright

BASE = os.environ.get('BASE', 'http://127.0.0.1:8957/index.html')
OUT = sys.argv[1] if len(sys.argv) > 1 else 'tk3b-shots'
os.makedirs(OUT, exist_ok=True)
src = open(os.path.join(os.path.dirname(__file__), 'tk2-evidence.py')).read().split('UNDER = ')[0]
src = src.replace("BASE = os.environ.get('BASE', 'http://127.0.0.1:8942/index.html')", "").replace("OUT = sys.argv[1] if len(sys.argv) > 1 else 'tk1-shots'", "").replace("os.makedirs(OUT, exist_ok=True)", "")
exec(src)

FLIP = """()=>{const s=document.getElementById('talk-stage');if(!s)return null;
  const t=e=>getComputedStyle(e.querySelector('img')).transform;
  return {hero:{cls:s.querySelector('.tk-hero').className,tf:t(s.querySelector('.tk-hero')),src:s.querySelector('.tk-hero img').getAttribute('src')},
          npc:{cls:s.querySelector('.tk-npc').className,tf:t(s.querySelector('.tk-npc')),src:s.querySelector('.tk-npc img').getAttribute('src')}}}"""
SAY = "(k)=>{const c=G.crew.find(c=>c.k===k);return c?{say:c.say||null,until:c.sayUntil||0,now:Date.now()}:null}"

with sync_playwright() as p:
    browser, pg, errs = boot(p, 1920, 1080)
    dismiss(pg)
    pg.evaluate("()=>{G.coin=50000;G.zoneEvents.th.frontierBreach='cleared';['taan','boon','plerng','kan','dam'].forEach(k=>G.hire(k));G.hireGuard();G.paused=false}"); pg.wait_for_timeout(800); dismiss(pg)
    pg.evaluate("()=>{G.paused=false}")
    for key, flipped, shot in (('taan', False, '01-taan-no-flip-no-bubble.png'), ('plerng', True, '02-plerng-flipped-no-bubble.png')):
        # a bark is pending on every crew member: it must be dropped, never drawn while the box is open
        pg.evaluate("()=>{G.crew.forEach(c=>{c.say='\"บทพูดทดสอบบนหัว\"';c.sayUntil=Date.now()+60000})}")
        pg.wait_for_timeout(300)
        before = f'{OUT}/00-{key}-bubble-BEFORE-talk.png'
        pg.screenshot(path=before)
        ok = open_by_key(pg, 'crew:' + key) or open_by_click(pg, 'crew:' + key)
        check(f'{key}: talk opens', ok)
        if not ok:
            continue
        pg.wait_for_timeout(2800)
        pg.evaluate("()=>{G.crew.forEach(c=>{if(c.x!=null)c.say=c.say})}")
        s = pg.evaluate(SAY, key); check(f'{key}: pending bark was dropped while talking', s and s['say'] is None, str(s))
        # a new bark is forced during the talk: still not drawn / cleared
        pg.evaluate("(k)=>{const c=G.crew.find(c=>c.k===k);c.say='\"bark ใหม่ระหว่างคุย\"';c.sayUntil=Date.now()+60000}", key); pg.wait_for_timeout(400)
        s = pg.evaluate(SAY, key); check(f'{key}: a new bark during the talk is cleared too', s and s['say'] is None, str(s))
        f = pg.evaluate(FLIP); print('  ', f, flush=True)
        check(f'{key}: yama (left) never flipped', 'flip' not in f['hero']['cls'] and f['hero']['tf'] in ('none', 'matrix(1, 0, 0, 1, 0, 0)'), str(f['hero']))
        want = 'flip' in f['npc']['cls']
        check(f'{key}: npc flipped = {flipped}', want == flipped and (f['npc']['tf'] == 'matrix(-1, 0, 0, 1, 0, 0)') == flipped, str(f['npc']))
        pg.screenshot(path=f'{OUT}/{shot}')
        closed_at = pg.evaluate("()=>Date.now()")
        pg.keyboard.press('Escape'); pg.wait_for_timeout(500)
        check(f'{key}: talk closed', stage(pg) is None)
        # the old bark (forced before / during the talk, 60 s long) must not be back; a bark that the game itself rolled after the close is a new one (4.2 s long)
        s = pg.evaluate(SAY, key); check(f'{key}: after closing, no old bark comes back', s and (s['say'] is None or s['until'] - 4200 >= closed_at - 50), str(s))
        dismiss(pg); pg.evaluate("()=>{G.paused=false}")
    # a bark after the box is closed works again (the map is as before)
    pg.evaluate("()=>{const c=G.crew.find(c=>c.k==='taan');c.say='\"หลังปิดกล่อง\"';c.sayUntil=Date.now()+60000}"); pg.wait_for_timeout(300)
    s = pg.evaluate(SAY, 'taan'); check('after closing: a new bark stays (map behaves as before)', s and s['say'] == '"หลังปิดกล่อง"', str(s))
    pg.screenshot(path=f'{OUT}/03-after-close-bark-back.png')
    check('no page errors', not errs, str(errs[:3]))
    browser.close()
print('FAILED: ' + ', '.join(fails) if fails else 'ALL PASS')
sys.exit(1 if fails else 0)
