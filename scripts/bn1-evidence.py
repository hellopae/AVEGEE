"""BN1 evidence: drives the real game in Chromium (Playwright) through E1-E3 (every step and one answer each), the three history cards and the granary keeper.
  python3 scripts/serve-nocache.py 8967 &          # from the repo root
  python3 scripts/bn1-evidence.py <outdir>         # BASE overrides the page URL
The game state is an in-memory fixture (conditions set by hand, the zones are changed with the game's own moveZone)."""
import os, sys
from playwright.sync_api import sync_playwright

BASE = os.environ.get('BASE', 'http://127.0.0.1:8967/index.html')
OUT = sys.argv[1] if len(sys.argv) > 1 else 'bn1-shots'
os.makedirs(OUT, exist_ok=True)
src = open(os.path.join(os.path.dirname(__file__), 'tk2-evidence.py'), encoding='utf-8').read()
a, b = src.index('fails = []'), src.index('def stage(pg):')
exec(src[a:b])

SETTLE = """()=>{G.storyQueue.length=0;G.notices.length=0;G.discoveryQueue=[];
  for(const k of ['pendingZone','pendingReward','pendingVerdict','pendingVerdictScene','pendingWarn','pendingRecovery','pendingDadPunish','pendingLevel','pendingZoneOpen','pendingOrderWarn','pendingKpi','pendingEvent'])G[k]=null;
  for(const d of document.querySelectorAll('dialog[open]'))d.close();
  G.paused=false}"""
TRAVEL = """async(to)=>{const z=await import('./src/zone-travel.js');const t=G.zoneTravel||z.initializeZoneTravel(G);
  t.visited[G.zone]=t.visited[to]=true;t.ports[G.zone]=t.ports[to]=true;Object.assign(G.player,G.harbourPoint());const ok=G.moveZone(to);G.onChange();return ok}"""
STEP = """()=>{const d=document.querySelector('dialog[open].story-talk, dialog[open].boon-event');if(!d)return null;
  const r=e=>{const b=e.getBoundingClientRect();return [Math.round(b.left),Math.round(b.top),Math.round(b.right),Math.round(b.bottom)]};
  const img=d.querySelector('.intro-comic-frame img');
  if(img){const c=d.querySelector('.intro-comic-caption');
    return {card:true,src:img.getAttribute('src'),loaded:img.complete&&img.naturalWidth>0,img:r(img),cap:c?r(c):null,text:c?.textContent.trim()}}
  const line=d.querySelector('.tk-line');if(!line)return null;
  const q=s=>d.querySelector(s);return {card:false,who:q('.tk-name span')?.textContent,text:q('.tk-shown').textContent+q('.tk-rest').textContent,
    hero:q('.tk-hero img')?.getAttribute('src'),npc:q('.tk-npc img')?.getAttribute('src'),
    box:r(q('.tk-box')),heroRect:r(q('.tk-hero')),npcRect:r(q('.tk-npc')),
    choices:[...d.querySelectorAll('[data-talk-choice]')].map(b=>b.textContent),reward:q('[data-boon-reward]')?.textContent||null}}"""


WHY = """async()=>{const b=await import('./src/boon-events.js');const keys=['battle','dadFight','pendingZone','mapTravel','bossWalk','bossPending','pendingReward','pendingVerdict','pendingVerdictScene','pendingWarn','pendingRecovery','pendingDadPunish','pendingLevel','pendingZoneOpen','pendingOrderWarn','pendingKpi','pendingEvent','over'];
  const j=await import('./src/boss-justice.js');return JSON.stringify({final:G.finalEventOnMap(),phase:G.finalEventState?.().phase,deva:G.devaVisits?.[G.zone]?.phase,justice:!!j.bossJusticePending(G,G.zone),zone:G.zone,busy:b.boonSceneBusy(G),due:b.boonEventDue(G)?.key,set:keys.filter(k=>G[k]),q:G.storyQueue.map(x=>x.key),n:G.notices,d:G.discoveryQueue?.length,ev:G.zoneEvents[G.zone],crew:G.crew.map(c=>[c.k,c.morale,c.recoverUntil]),nira:G.niraRest,dlg:[...document.querySelectorAll('dialog[open]')].map(d=>d.id+'.'+d.className),text:[...document.querySelectorAll('dialog[open]')].map(d=>d.textContent.replace(/\\s+/g,' ').slice(0,200)),paused:G.paused,loading:[G.assetsLoading,G.sceneLoading]})}"""


def clear(pg, rounds=12):
    """Skip / close whatever else is on the screen (arrival pictures, notices) until it stays free."""
    calm = 0
    for _ in range(rounds * 3):
        r = pg.evaluate("""()=>{const d=document.querySelector('dialog[open]');
          if(d){const k=d.querySelector('[data-story-skip]');if(k)k.click();else d.close();return d.className}return null}""")
        pg.evaluate("()=>{G.storyQueue.length=0;G.notices.length=0;G.discoveryQueue=[];for(const k of ['pendingEvent','pendingLevel','pendingKpi','pendingOrderWarn','pendingZoneOpen','pendingWarn','pendingReward'])G[k]=null;G.paused=false}")
        pg.wait_for_timeout(350)
        calm = 0 if r else calm + 1
        if calm >= 2:
            return


def play(pg, tag, pick):
    """Wait for the scene, go through every step (one screenshot each), press choice `pick`, go through the answer."""
    # other windows may still come first (arrival pictures, merchant talk): pass them, then OUR scene must open with nobody calling it
    mark = {'e1': 'เสียงอาวุธที่ชายแดน', 'e2': 'ที่ปลายลานพิพากษา', 'e3': 'ข้างแท่นตัดสิน บัฟเฟอร์'}[tag.split('-')[0]]
    ours = "(m)=>{const d=document.querySelector('dialog[open]');if(!d)return 'none';const t=d.querySelector('.tk-shown')?d.querySelector('.tk-shown').textContent+d.querySelector('.tk-rest').textContent:d.textContent;return t.includes(m)?'ours':'other'}"
    for _ in range(80):
        r = pg.evaluate(ours, mark)
        if r == 'ours':
            break
        if r == 'other':
            print('    passing another window first:', pg.evaluate("()=>document.querySelector('dialog[open]')?.textContent.replace(/\\s+/g,' ').slice(0,90)"), flush=True)
            clear(pg)
        else:
            pg.wait_for_timeout(500)
    else:
        check(f'{tag}: the scene opens by itself', False, pg.evaluate(WHY)); return []
    check(f'{tag}: the scene opens by itself', True)
    seen, chosen = [], False
    for n in range(1, 40):
        pg.wait_for_timeout(1700)
        s = pg.evaluate(STEP)
        if s is None:
            break
        pg.screenshot(path=f'{OUT}/{tag}-{n:02d}{"-answer" if chosen else ""}.png')
        print('   ', tag, n, s, flush=True)
        seen.append(s)
        if s['card']:
            pg.locator('dialog[open] [data-story-next]').first.click()
        elif s['choices']:
            pg.locator(f'dialog[open] [data-talk-choice="{pick}"]').click(); chosen = True
        else:
            pg.locator('dialog[open] .tk-next').click()
    pg.wait_for_timeout(2500)
    check(f'{tag}: closed after the answer and does not come back', pg.evaluate(STEP) is None or not pg.evaluate(STEP)['hero'] or '/boon-' not in str(pg.evaluate(STEP).get('hero')), str(pg.evaluate(STEP)))
    return seen


with sync_playwright() as p:
    W, H = int(os.environ.get('W', 1440)), int(os.environ.get('H', 900))
    browser, pg, errs = boot(p, W, H)
    dismiss(pg)
    # ---- E1 (Zone 1)
    pg.evaluate("()=>{G.coin=50000;G.zoneEvents.th.frontierBreach='cleared';G.hire('boon');G.paused=false}")
    before = pg.evaluate("()=>({coin:G.coin,tea:G.inventory.tea||0})")
    s = play(pg, 'e1', 0)
    check('e1: picture card first', bool(s) and s[0]['card'] and 'cut-boon-incense-th' in s[0]['src'] and s[0]['loaded'])
    after = pg.evaluate("()=>({coin:G.coin,tea:G.inventory.tea||0,seen:!!G.storySeen['boon-e1']})")
    check('e1: reward once (40 coins, 1 tea)', after['seen'] and after['tea'] == before['tea'] + 1 and after['coin'] >= before['coin'] + 40, f'{before} -> {after}')
    # ---- E2 (Zone 2)
    clear(pg)
    pg.evaluate("()=>{G.bossCleared.th=true;G.storySeen['z2-guanyin-thanks-ok']=true}")
    check('travel to Zone 2', pg.evaluate(TRAVEL, 'asia'))
    pg.wait_for_timeout(2500); clear(pg)
    pg.evaluate("()=>{G.coin=50000;G.hire('boon');G.paused=false}")
    s = play(pg, 'e2', 1)
    cards = [x['src'].split('/')[-1] for x in s if x['card']]
    check('e2: he bows, then she smiles', cards == ['cut-megumi-bow-asia.webp', 'cut-guanyin-smile-asia.webp'], str(cards))
    for x in s:
        if x['card'] and x['cap']:
            check('e2/e-card: the text does not cover the picture ' + x['src'].split('/')[-1], x['cap'][1] >= x['img'][3] - 2 or x['cap'][3] <= x['img'][1] + 2, f"img {x['img']} text {x['cap']}")
    # ---- granary keeper (Megumi's relative case is unlocked by hiring him, once the zone's opening is passed)
    clear(pg)
    got = pg.evaluate("()=>{G.zoneEvents.asia.asiaDevaTest='cleared';G.kinRest={};G.storySeen['deva-asia']=true;G.queue=G.queue.filter(s=>!s.kin);G.held=(G.held||[]).filter(s=>!s.kin);for(const k of ['chaincmd','deserter','fakecup','A2'])G.kinSeen[k]=true;G.ensureKinCases();const i=G.queue.findIndex(s=>s.case==='granarysister');if(i<0)return null;const [s]=G.queue.splice(i,1);G.queue.unshift(s);G.onChange();return {who:s.who,name:s.name,kin:s.kin,notices:[...G.notices]}}")
    check('granary keeper soul is queued with the new words', bool(got) and 'เมกุมิ' not in got['who'], str(got))
    if got:
        pg.wait_for_timeout(2500)
        print('    notice:', pg.evaluate("()=>document.querySelector('dialog[open]')?.textContent.replace(/\\s+/g,' ').slice(0,300)"), flush=True)
        pg.locator('dialog[open] .tk-line').click(); pg.wait_for_timeout(300)   # finish the typing
        pg.screenshot(path=f'{OUT}/granary-01-notice.png')
        clear(pg)
        pg.evaluate("()=>{const s=G.queue[0];s.arrived=true;G.onChange()}"); pg.wait_for_timeout(1500)
        trial = pg.locator('#hud-trial')
        if trial.count() and trial.is_enabled():
            trial.click(); pg.wait_for_timeout(3000)
            print('    trial:', pg.evaluate("()=>document.querySelector('dialog[open]')?.textContent.replace(/\\s+/g,' ').slice(0,400)"), flush=True)
            pg.screenshot(path=f'{OUT}/granary-02-trial.png')
        else:
            print('    trial button not ready', flush=True)
    # ---- E3 (Zone 4)
    clear(pg)
    pg.evaluate("()=>{G.bossCleared.asia=G.bossCleared.west=true;G.zoneEvents.west={colS10:'cleared'};G.zoneEvents.cyberhell={cyberRescue:'cleared'};}")
    check('travel to Zone 4', pg.evaluate(TRAVEL, 'cyberhell'))
    pg.wait_for_timeout(2500); clear(pg)
    pg.evaluate("""()=>{G.coin=50000;G.zoneEvents.cyberhell={cyberRescue:'cleared'};G.storyCaseDone.kin9=true;
      for(const k of ['kinBoonGrand','kinBoonCousin'])G.sideQuests[k]={step:3,choice:0,done:true,reward:{coin:0,items:{},seen:true}};G.hire('boon');G.paused=false}""")
    s = play(pg, 'e3', 0)
    cards = [x['src'].split('/')[-1] for x in s if x['card']]
    check('e3: the screen picture', cards == ['cut-buffer-three-cyberhell.webp'], str(cards))
    # ---- history cards (the book button)
    clear(pg)
    pg.evaluate("()=>{for(const z of ['th','asia','cyberhell'])G.talk.seen['met:boon@'+z]=true}")
    pg.locator('#hud-book').click(); pg.wait_for_timeout(2000)
    print('    book:', pg.evaluate("()=>[[...document.querySelectorAll('dialog[open]')].map(d=>d.id+'.'+d.className),[...document.querySelectorAll('[data-history]')].map(a=>a.dataset.history)]"), flush=True)
    for z in ('th', 'asia', 'cyberhell'):
        card = pg.locator(f'article[data-history="crew:boon@{z}"]')
        if card.count():
            card.first.scroll_into_view_if_needed(); pg.wait_for_timeout(500)
            print('   ', z, card.first.inner_text(), flush=True)
            card.first.screenshot(path=f'{OUT}/history-{z}-card.png')
            pg.screenshot(path=f'{OUT}/history-{z}.png')
        check(f'history card {z}', card.count() > 0)
    check('no page errors', not errs, str(errs[:3]))
    browser.close()
print('FAILED: ' + ', '.join(fails) if fails else 'ALL PASS')
sys.exit(1 if fails else 0)
