"""Cache the game's own static minimap terrain at its display size.
Run from the game root with python3 scripts/bake-route-minimaps.py after a tile change.
Requires Playwright Chromium. Markers, walk mask and camera are drawn live.
"""
from base64 import b64decode
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright


class LocalAssets(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


with ThreadingHTTPServer(('127.0.0.1', 0), LocalAssets) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch()
    page = browser.new_page()
    root = f'http://127.0.0.1:{server.server_port}/'
    page.route(root, lambda route: route.fulfill(content_type='text/html', body='<title>Route cache</title>'))
    page.goto(root)
    for key in ['th:asia', 'asia:west', 'west:cyberhell']:
        result = page.evaluate("""async id => {
          const {routeRow} = await import('./src/route-geometry.js');
          const {loadRouteScenery,drawSceneryPiece} = await import('./src/route-scenery.js');
          const {size,tiles} = routeRow(id).scenery;
          const {terrain} = await loadRouteScenery({size,tiles,layers:[]});
          const c = document.createElement('canvas');
          c.width=180; c.height=110;
          const ctx=c.getContext('2d');
          for(const tile of terrain)
            drawSceneryPiece(ctx,tile,{x:0,y:0,w:180,h:110},c);
          return c.toDataURL('image/webp', .95);
        }""", key)
        assert result.startswith('data:image/webp;base64,')
        filename = Path('img/frontier-route') / ('mini-' + key.replace(':', '-') + '.webp')
        filename.write_bytes(b64decode(result.split(',')[1]))
        print(filename, filename.stat().st_size)
    browser.close()
    server.shutdown()
