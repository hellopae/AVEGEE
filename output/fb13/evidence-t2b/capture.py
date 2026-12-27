"""Run python3 capture.py [port] against the isolated worktree server."""
from pathlib import Path
import re
import signal
import sys

from playwright.sync_api import sync_playwright

out = Path(__file__).resolve().parent
port = int(sys.argv[1]) if len(sys.argv) > 1 else 8891
if port == 8942:
    raise SystemExit("Use the isolated worktree server")
signal.alarm(55)


def expose_preparation(route):
    # Expose only the real post-intro entry point in this browser session.
    response = route.fetch()
    route.fulfill(response=response, body=response.text() + "\nwindow.showPrep = openFrontier;\n")


with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chromium")
    page = browser.new_page(locale="th-TH", viewport={"width": 1440, "height": 900})
    page.set_default_timeout(8000)
    page.route(re.compile(r"/src/ui\.js(?:\?.*)?$"), expose_preparation)
    page.goto(f"http://127.0.0.1:{port}/?blockout=1", wait_until="domcontentloaded")
    page.wait_for_function("!!window.showPrep && !!window.G")
    for name, zone, key in [
        ("zone1", "th", "frontierBreach"),
        ("zone2", "asia", "asiaRageBreach"),
        ("zone3", "west", "westVampireBreach"),
        ("zone4", "cyberhell", "cyberBreach"),
        ("fixed", "asia", "signalAsia"),
        ("zone2-mobile", "asia", "asiaRageBreach"),
    ]:
        if name.endswith("mobile"):
            page.set_viewport_size({"width": 390, "height": 844})
        page.evaluate("""async ([zone,key]) => {
          const ui = await import('./src/ui.js');
          const {syncSceneZone,ZONE_EVENTS} = await import('./src/data.js');
          const {actorFromLegacy} = await import('./src/roster.js');
          const {setLang} = await import('./src/i18n.js');
          await setLang('th');
          const g = window.G;
          g.save = () => true;
          g.zone = g.outfit = zone;
          syncSceneZone(zone);
          g.crew = [...g.crew.filter(c=>c.self), ...['taan','nira','plerng','boon','dam','kan']
            .map(k=>actorFromLegacy({x:600,y:460},zone,k))];
          g.guard = actorFromLegacy({x:600,y:460},zone,'guard');
          g.frontierOf().team = ['plerng','boon'].slice(0,g.partyMax());
          g.zoneEvents[zone] = {devaTest:'cleared',[key]:'pending'};
          g.storySeen['breach-talk:'+zone+':'+key] = true;
          g.eventMapClosed[zone+':'+key] = true;
          ui.startPlay(false);
          window.showPrep(false,key,true,true);
          const root = document.querySelector('dialog.team-manage[open]');
          const ev = ZONE_EVENTS[zone].find(e=>e.k===key);
          if (!root.innerText.includes('1/'+ev.waves.length) ||
              root.querySelector('[data-personnel-tab="workers"]') ||
              !!root.querySelector('[data-team-party]') === !!ev.signal)
            throw Error('Unexpected lineup: '+key);
          await document.fonts.ready;
          await Promise.all([...root.querySelectorAll('img')].map(img=>img.decode()));
        }""", [zone, key])
        page.wait_for_selector("dialog.team-manage[open] [data-frontier-start]")
        page.screenshot(path=out / f"{name}.png", animations="disabled")
    page.locator('[data-frontier-back]').click()
    page.wait_for_selector('dialog[open] #frw-cv')
    browser.close()
