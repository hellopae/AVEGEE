"""Run from the checkout with Python Playwright and Chromium. JSON goes to stdout."""
import json
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright, Error

ROOT = Path(__file__).resolve().parents[1]


class Static(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


PROBE = r"""
localStorage.setItem('avegee.lang','en');
(() => {
  const thai = /[\u0e00-\u0e7f]/u;
  const hits = new Map();
  const selector = el => {
    const path = [];
    for (;el && el.localName;el=el.parentElement) {
      if (el.id) { path.unshift('#'+CSS.escape(el.id)); break; }
      if (!el.parentNode) { path.unshift(el.localName); break; }
      path.unshift(el.localName+':nth-child('+(1+[...el.parentNode.children].indexOf(el))+')');
    }
    return path.join(' > ') || 'offscreen';
  };
  function record(el,source,text,canvas=false) {
    if (!thai.test(text)) return;
    const key = source+'\0'+text+'\0'+(canvas ? el.id : selector(el));
    if (hits.has(key)) return;
    const file = canvas ? new Error().stack?.match(/src\/[^?\s)]+\.js(?:\?[^:\s)]*)?:\d+:\d+/)?.[0] : undefined;
    hits.set(key,{source,text,selector:selector(el),file});
  }
  for(const ctx of [window.CanvasRenderingContext2D,window.OffscreenCanvasRenderingContext2D]){
    if(!ctx) continue;
    for(const method of ['fillText','strokeText']){
      const original=ctx.prototype[method];
      ctx.prototype[method]=function(text,...args){
        record(this.canvas,method,String(text),true);
        return original.call(this,text,...args);
      };
    }
  }
  const onscreen = r => r.width && r.height && r.right>0 && r.bottom>0 && r.top<innerHeight && r.left<innerWidth;
  window.en2Scan = () => {
    const root = [...document.querySelectorAll('dialog[open]')].at(-1) || document.body;
    const range=document.createRange();
    for(const el of [root,...root.querySelectorAll('*')]){
      if(!el.checkVisibility({opacityProperty:true,visibilityProperty:true}) ||
         ![...el.getClientRects()].some(onscreen)) continue;
      for(const attr of ['title','aria-label','placeholder','alt'])
        record(el,attr,el.getAttribute(attr)||'');
      for(const pseudo of ['::before','::after']){
        const style=getComputedStyle(el,pseudo);
        if(style.display!=='none' && style.visibility==='visible') record(el,pseudo,style.content);
      }
      for(const node of el.childNodes){
        if(node.nodeType!==Node.TEXT_NODE || !thai.test(node.data)) continue;
        range.selectNodeContents(node);
        if([...range.getClientRects()].some(onscreen)) record(el,'text',node.data.trim());
      }
    }
    const result=[...hits.values()];
    hits.clear();
    return result;
  };
  window.en2Reset=()=>hits.clear();
})();
"""


def inspect(page, report):
    page.set_default_timeout(2800)
    page.add_init_script(PROBE)
    page.goto(report['url'], wait_until='domcontentloaded', timeout=20000)
    page.wait_for_function("window.G && document.documentElement.lang==='en' && !document.documentElement.hasAttribute('data-en-boot')", timeout=15000)
    page.wait_for_function("""document.documentElement.dataset.bootReady === 'true' &&
        (!document.querySelector('#enter-gate').hidden || document.querySelector('#splash').hidden)""", timeout=22000)
    if page.locator('#enter-button').is_visible():
        page.locator('#enter-button').click()
    page.locator('#t-start').wait_for(timeout=6000)
    # Use the existing review entry points with a fresh in-memory game.
    page.evaluate("""async()=>{
      const ui=await import('./src/ui.js');
      const {TUTOR}=await import('./src/data.js');
      G.taught=[...TUTOR.map(step=>step.k),'trial-calculation'];
      ui.startPlay(false);
    }""")

    def visit(name, selector, action=None):
        try:
            page.evaluate('en2Reset()')
            if action:
                action()
            page.locator(selector).first.wait_for(state='visible')
            page.wait_for_timeout(400)
            if selector != '#dlg.discovery[open]' and page.locator('#dlg.discovery[open]').is_visible():
                discoveries()
                page.locator(selector).first.wait_for(state='visible')
            report['screens'][name] = page.evaluate('en2Scan()')
        except Error as error:
            report['errors'].append(f'{name}: {error}')

    discovery_count = 0

    def discoveries():
        nonlocal discovery_count
        dialog = page.locator('#dlg.discovery[open]')
        for _ in range(20):
            if not dialog.is_visible():
                return
            discovery_count += 1
            name = 'discovery' if discovery_count == 1 else f'discovery-{discovery_count}'
            visit(name, '#dlg.discovery[open]')
            dialog.locator('[data-close]').first.click()
            page.wait_for_timeout(250)
        if dialog.is_visible():
            report['errors'].append('discovery: still open after 20 dismissals')

    def close():
        page.evaluate("document.querySelector('dialog[open]')?.close()")
        page.wait_for_timeout(250)
        discoveries()

    def click(selector):
        return lambda: page.locator(selector).first.click()

    def review(code):
        return lambda: page.evaluate("async()=>{const ui=await import('./src/ui.js');"+code+"}")

    discoveries()
    visit('town', '#cv')
    discoveries()
    visit('trial', '.trial-hud', review('ui.openTrial()'))
    close()
    visit('team', 'dialog.team-manage[open]', click('#team-hud [data-team-manage]'))
    close()
    visit('journal', '#help-quests-panel', review("ui.openHelp('quests')"))
    visit('guide', '#help-guide-panel', click('#help-guide-tab'))
    close()
    for tab in ['items', 'outfits', 'weapons']:
        visit(tab, '#bag-panel-'+tab, click('#hud-bag' if tab=='items' else '#bag-tab-'+tab))
    close()
    visit('settings', 'dialog.settings-modal[open] #s-save', click('#hud-settings'))
    close()
    visit('krata', '#st-cv', review("ui.openStation('krata')"))
    close()
    visit('battle', '.combat-arena', review('G.startBattle(G.queue[0]);ui.openBattle()'))


def main():
    report = {'screens': {}, 'errors': []}
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Static, directory=str(ROOT))) as server:
        report['url'] = f'http://127.0.0.1:{server.server_port}/index.html'
        threading.Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as pw:
                browser = pw.chromium.launch()
                page = browser.new_page(viewport={'width': 1600, 'height': 950}, reduced_motion='reduce')
                page.on('pageerror', lambda error: report['errors'].append(str(error)))
                inspect(page, report)
                browser.close()
        except Error as error:
            report['errors'].append(str(error).split('Call log:')[0])
        finally:
            server.shutdown()
            print(json.dumps(report, ensure_ascii=False, indent=2))
    return int(bool(report['errors']))


if __name__ == '__main__':
    raise SystemExit(main())
