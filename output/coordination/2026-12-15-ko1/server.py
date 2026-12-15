"""From repo root run python3 output/coordination/2026-12-15-ko1/server.py and open http://127.0.0.1:8942/ko1."""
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
        url = self.path.split('?')[0]
        if url == '/ko1':
            data = b'<body style="margin:0"><iframe style="border:0;width:1440px;height:960px" src="/review"></iframe></body>'
        elif url == '/review':
            data = Path('index.html').read_bytes().replace(b'</body>',b'<script src="/capture.js"></script><script type="module" src="/review.js"></script></body>')
        elif url == '/capture.js': data = library
        elif url == '/review.js': data = (out/'review.js').read_bytes()
        else: return super().do_GET()
        self.send_response(200)
        self.send_header('Content-Type','application/javascript' if url.endswith('.js') else 'text/html; charset=utf-8')
        self.end_headers()
        self.wfile.write(data)
    def do_POST(self):
        if self.headers.get('Origin') != 'http://127.0.0.1:8942': return self.send_error(403)
        size = int(self.headers['Content-Length'])
        if size > 12000000: return self.send_error(413)
        if self.path == '/report':
            print(self.rfile.read(size).decode(), flush=True)
        elif re.fullmatch('/[AB]-[a-z0-9-]+.png',self.path):
            (out/self.path[1:]).write_bytes(self.rfile.read(size))
            print(self.path,flush=True)
        else: return self.send_error(400)
        self.send_response(204)
        self.end_headers()
ThreadingHTTPServer(('127.0.0.1',8942), Review).serve_forever()
