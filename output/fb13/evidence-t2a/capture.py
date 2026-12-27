"""Serve this worktree at 127.0.0.1:8891, then run python3 capture.py [port]."""
from pathlib import Path
import signal
import sys
from playwright.sync_api import sync_playwright

out = Path(__file__).resolve().parent
port = int(sys.argv[1]) if len(sys.argv) > 1 else 8891
if port == 8942:
    raise SystemExit("Use the isolated worktree server")
signal.alarm(55)
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chromium")
    for name in ("tea", "e1"):
        page = browser.new_page(viewport={"width": 1500, "height": 810}, locale="th-TH")
        page.set_default_timeout(12000)
        page.goto(f"http://127.0.0.1:{port}/?blockout=1", wait_until="domcontentloaded")
        page.wait_for_function("!!window.G")
        page.evaluate("""async name => {
          const ui = await import('./src/ui.js'), {STATIONS,syncSceneZone} = await import('./src/data.js');
          const g = window.G;
          g.save = () => true;
          g.zone = g.outfit = 'asia';
          syncSceneZone?.('asia');
          g.casesDone = 3;
          g.stations = STATIONS.map(def => ({def,slots:[],build:0,fire:0}));
          g.taught.push('trial-calculation','interrogation-traits');
          ui.startPlay(false);
          if (name === 'tea') return ui.openStation('tea');
          const {CASES_BY_ZONE} = await import('./src/cases.js');
          g.usedCases = CASES_BY_ZONE.asia.map(c=>c.k).filter(k=>k!=='A7');
          const soul = g.nextNamedCase([]);
          if (soul?.case !== 'A7') throw Error('Missing A7');
          // Show the exact e1 denial through the game's testimony player.
          soul.said = [{kind:'deny',text:JSON.stringify(soul.lines[0].t)}];
          g.queue = [soul];
          ui.openTrial();
        }""", name)
        page.wait_for_selector(".st-room canvas" if name == "tea" else ".tk-court .fig.you[style*='--tk-h'] img:not(.fx)")
        if name == "e1":
            page.wait_for_selector(".trial-talk .tk-stage.done .tk-shown")
        page.wait_for_timeout(1800)
        page.screenshot(path=out / f"browser-{name}.png")
        page.close()
    browser.close()
