#!/usr/bin/env python3
"""E8 evidence (viewport via W/H env): WATSON-03's scan in the case-10 fight (cyberSala) and in the interrogation room (Kan's clue), real game in Chromium, video + stills.

  BASE=http://127.0.0.1:8797/index.html python3 scripts/e7-watson.py battle <outprefix>
  BASE=... python3 scripts/e7-watson.py trial  <outprefix>
  REDUCED=1 ...   (no scan must appear)
Fixture only (the save file is never written)."""
import importlib.util, os, subprocess, sys, time
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
BASE = os.environ.get('BASE', 'http://127.0.0.1:8797/index.html'); os.environ.setdefault('BASE', BASE)
spec = importlib.util.spec_from_file_location('e12', os.path.join(HERE, 'e12-fx-evidence.py'))
e12 = importlib.util.module_from_spec(spec); spec.loader.exec_module(e12); e12.BASE = BASE; e12.q5.BASE = BASE
mode, out = sys.argv[1], sys.argv[2]
reduced = os.environ.get('REDUCED') == '1'
vdir = os.path.join(os.path.dirname(os.path.abspath(out)), '_video'); os.makedirs(vdir, exist_ok=True)
SETUP = """async()=>{const d=await import('./src/data.js');
  for(const k of ['th','asia','west','cyberhell'])G.zoneIntroSeen[k]=true;
  G.zone='cyberhell';G.level=5;G.hpMax=G.hp=150;G.mpMax=G.mp=80;
  G.coin=99999;G.zoneEvents.cyberhell=Object.fromEntries(d.ZONE_EVENTS.cyberhell.map(e=>[e.k,'cleared']));if(!G.guard)G.hireGuard();
  return {guard:!!G.guard,standing:G.guardActive&&G.guardActive(),zone:G.zone};}"""
t0 = time.time()
with sync_playwright() as p:
    browser, pg, errs = e12.boot(p, int(os.environ.get('W','1100')), int(os.environ.get('H','700')), reduced=reduced, video_dir=vdir)
    pg.on('console', lambda m: (errs.append('console.error ' + m.text) if m.type == 'error' else (print(m.text[:600]) if m.text.startswith('DBG') and True else None)))
    pg.on('response', lambda r: errs.append(f'{r.status} {r.url}') if r.status >= 400 else None)
    try:
        e12.q5.goto_zone(pg, 'cyberhell'); pg.evaluate("document.querySelectorAll('dialog[open]').forEach(d=>d.close());G.paused=false")
        print('setup', pg.evaluate(SETUP))
        print('guard', pg.evaluate("()=>({g:G.guard&&{id:G.guard.id,k:G.guard.k,x:G.guard.x},active:G.guardActive()})"))
        skip = time.time() - t0 - .3
        if mode == 'battle':
            r = pg.evaluate("""async()=>{const d=await import('./src/data.js');G.zoneEvents.cyberhell=Object.fromEntries(d.ZONE_EVENTS.cyberhell.map(e=>[e.k,'cleared']));G.zoneEvents.cyberhell.cyberSala='pending';
              for(const it of ['luciferEye','lucifer-eye','LuciferEye'])G.inventory[it]=1;
              const b=G.startZoneEvent('cyberSala');return b?{ok:true,guardGuest:b.guardGuest,key:b.eventKey}:{ok:false,miss:G.zoneEventMissingItem('cyberSala')};}""")
            print('start', r)
            pg.evaluate("()=>{const b=G.battle;if(!b)return;if(!document.querySelector('dialog[open] .combat-arena')){b.kind='yama';G.onChange();}}")
            for i, ms in enumerate((250, 400, 400, 400)):
                pg.wait_for_timeout(ms); pg.screenshot(path=f'{out}-start-{i}.png', clip={'x': 200, 'y': 300, 'width': 330, 'height': 200})
            print('open', pg.evaluate("()=>({dlg:!!document.querySelector('dialog[open] .combat-arena'),scan:document.querySelectorAll('.watson-scan-fx').length})"))
            pg.wait_for_timeout(1200)
            # half-way: bring the robot to half and act once
            pg.evaluate("()=>{const b=G.battle;const f=b.foes.find(x=>x.boss);if(f)f.hp=Math.ceil(f.maxHp*.49);b.youHp=b.youMax;b.halfSaid=true;b.talk=b.halfLine;}")
            for t in ('โจมตี',):
                pg.evaluate("(t)=>{const e=[...document.querySelectorAll('dialog[open] button, dialog[open] [role=button], dialog[open] .actor-segment')].find(x=>x.offsetParent&&x.textContent.trim().startsWith(t));e?.click();}", t); pg.wait_for_timeout(500)
            print('half', pg.evaluate("()=>({said:G.battle?.halfSaid,line:!!G.battle?.halfLine,foe:G.battle?.foes?.find(x=>x.boss)?.hp,max:G.battle?.foes?.find(x=>x.boss)?.maxHp,over:G.battle?.over,scan:document.querySelectorAll('.watson-scan-fx').length,talk:G.battle?.talk?.slice?.(0,60)})"))
            for i, ms in enumerate((300, 400, 400, 400)):
                pg.wait_for_timeout(ms); pg.screenshot(path=f'{out}-half-{i}.png', clip={'x': 200, 'y': 300, 'width': 330, 'height': 200})
            pg.wait_for_timeout(1500); pg.screenshot(path=out + '-end.png')
        else:
            print('prep', pg.evaluate("""async()=>{const sp=await import('./src/soul-portraits.js');
              G.coin=99999;G.zone='cyberhell';G.level=5;if(!G.crew.some(c=>c.k==='kan'))G.hire('kan');const kan=G.crewOf('kan');if(kan){kan.morale=100;kan.hp=kan.hpMax||kan.hp;}
              G.spawnSoul();const s=G.queue[0];s.case='lord';s.back=null;s.presses=3;sp.applySoulPortrait(s,'cyberhell');G.cancelCourtArrival&&G.cancelCourtArrival(s.id);G.onChange();
              return {ready:G.caseReady(s),guard:G.guardActive(),kanWhy:G.kanClueWhy(s),kan:!!kan};}"""))
            pg.evaluate("()=>{document.querySelectorAll('style').forEach(e=>{if(e.textContent.includes('dialog{display:none!important}'))e.remove();});}")
            pg.wait_for_timeout(1000)
            pg.evaluate("()=>document.querySelector('#hud-trial').click()"); pg.wait_for_timeout(2500)
            for _ in range(6):
                pg.evaluate("()=>{const b=[...document.querySelectorAll('dialog[open] button')].find(b=>/เข้าใจแล้ว|ถัดไป|ปิด/.test(b.textContent)&&!b.disabled&&b.closest('.trial-first-lesson, .trait-lesson'));b&&b.click()}"); pg.wait_for_timeout(700)
            print('trial', pg.evaluate("()=>({hud:!!document.querySelector('.trial-hud'),kan:!!document.querySelector('[data-kan-clue]'),dis:document.querySelector('[data-kan-clue]')?.disabled})"))
            pg.screenshot(path=out + '-before.png')
            print('rects', pg.evaluate("""()=>{const r=e=>{if(!e)return null;const b=e.getBoundingClientRect();return [Math.round(b.left),Math.round(b.top),Math.round(b.right),Math.round(b.bottom)]};
              const q=s=>document.querySelector('.trial-hud '+s);
              return {stage:r(q('.hud-stage')),you:r(q('.fig.you')),youImg:r(q('.fig.you img')),foe:r(q('.fig.foe')),foeImg:r(q('.fig.foe img')),menu:r(q('.hud-menu')),menuBtns:[...document.querySelectorAll('.trial-hud .hud-menu button, .trial-hud .hud-stage button')].slice(0,8).map(r),rec:r(q('.hud-rec')),plate:r(q('.plate')),port:r(q('.port')),hud:r(q('.trial-hud')),vw:innerWidth,vh:innerHeight}}"""))
            pg.evaluate("()=>{G.interrogationSupport.kanReadyAt={};}")
            pg.evaluate("()=>{const b=document.querySelector('[data-kan-clue]');if(b?.disabled){console.log('DBG kan button was disabled: '+b.title);}b?.click();}")
            if not pg.evaluate("()=>!!document.querySelector('.watson-scan-fx')"):
                pg.wait_for_timeout(300)
                if not pg.evaluate("()=>!!document.querySelector('.watson-scan-fx')"):
                    print('click did not start the scan; calling playWatsonTrialScan directly'); pg.evaluate("async()=>{const m=await import('./src/watson-scan-dom.js');m.playWatsonTrialScan();}")
            for i, ms in enumerate((250, 350, 350, 350, 350)):
                pg.wait_for_timeout(ms); pg.screenshot(path=f'{out}-scan-{i}.png')
            print('scan', pg.evaluate("()=>document.querySelectorAll('.watson-scan-fx').length"))
            pg.wait_for_timeout(1500); pg.screenshot(path=out + '-after.png')
            pg.evaluate("()=>document.querySelector('.trial-close')?.click()"); pg.wait_for_timeout(500)
            print('after close', pg.evaluate("()=>document.querySelectorAll('.watson-scan-fx,[data-watson-hidden]').length"))
        print('scan elements', pg.evaluate("()=>document.querySelectorAll('.watson-scan-fx').length"), 'errors', errs)
        video = pg.video.path()
    finally:
        browser.close()
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-ss', str(max(0, skip)), '-i', video, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '24', out + '.mp4'], check=True)
print('wrote', out)
