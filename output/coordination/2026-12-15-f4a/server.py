"""Run from repository root, then open http://127.0.0.1:8954/after or /before in Brave."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import re, tarfile, hashlib, base64, io, urllib.request
out = Path(__file__).parent
# Only the evidence page uses html2canvas. Verify the npm package before serving it.
archive = urllib.request.urlopen('https://registry.npmjs.org/html2canvas/-/html2canvas-1.4.1.tgz').read()
assert base64.b64encode(hashlib.sha512(archive).digest()).decode() == 'fPU6BHNpsyIhr8yyMpTLLxAbkaK8ArIBcmZIRiBLiDhjeqvXolaEmDGmELFuX9I4xDcaKKcJl+TKZLqruBbmWA=='
library = tarfile.open(fileobj=io.BytesIO(archive)).extractfile('package/dist/html2canvas.min.js').read()
class Review(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
    def end_headers(self):
        self.send_header('Cache-Control','no-store')
        super().end_headers()
    def do_GET(self):
        from subprocess import check_output
        url = self.path.split('?')[0]
        if url=='/capture.js': data=library
        elif url.endswith("/review.js"):data=(out/'review.js').read_bytes()
        elif url in ['/before','/after']:
            data=('<body style="margin:0"><iframe style="border:0;width:1440px;height:820px" src="'+self.path.replace(url,url+'/index.html')+'"></iframe>').encode()
        elif re.match('^/(before|after)/',url):
            _,version,name=url.split('/',2)
            if not name.startswith(('src/','img/','audio/','index.html')) or '..' in name: return self.send_error(404)
            self.path='/'+name
            if name not in ['index.html','src/ui.js','src/game.js','src/room.js','src/scene.js','src/crew-presence.js','src/unlocks.js','src/town-map.js','src/z1-events.js','src/minigames/training/training.css','src/minigames/training/breath.js']:
                return super().do_GET()
            data=check_output(['git','show','792ed439:'+name]) if version=='before' else Path(name).read_bytes()
            if name=='index.html':
                data=data.replace(b'</body>', b'<script src="/capture.js"></script><script type="module" src="review.js"></script></body>')
            if name=='src/ui.js':
                data=data.replace(b'R = makeRoom(cv2',b'window.reviewRoom = R = makeRoom(cv2')
                data+=b'\nexport {openFrontierWalk, openZoneEventAlert, openDlg, renderStoryComic, openBattleReward,openStoryNotice,refresh};'
        else:return self.send_error(404)
        self.send_response(200)
        self.send_header('Content-Type', 'application/javascript' if url.endswith('.js') else 'text/css' if url.endswith('.css') else 'text/html; charset=utf-8')
        self.end_headers()
        self.wfile.write(data)
    def do_POST(self):
        if self.headers.get('Origin')!='http://127.0.0.1:8954':return self.send_error(403)
        size=int(self.headers['Content-Length'])
        if size>16000000:return self.send_error(413)
        if self.path=='/report':print(self.rfile.read(size).decode(),flush=True)
        elif re.fullmatch('/(before|after)-[a-zA-Z0-9-]+.png',self.path):
            (out/self.path[1:]).write_bytes(self.rfile.read(size))
            print(self.path,flush=True)
        else:return self.send_error(400)
        self.send_response(204)
        self.end_headers()
ThreadingHTTPServer(('127.0.0.1',8954),Review).serve_forever()
