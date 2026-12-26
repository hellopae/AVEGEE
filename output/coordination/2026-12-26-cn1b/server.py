from pathlib import Path
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from urllib.parse import urlsplit,unquote
import mimetypes,subprocess,re,sys
D=Path(__file__).parent
rev='de9a9e2b'
def load(path,old=False):
 if old and (path=='index.html' or path.startswith('src/') and path.endswith('.js') and path[4:] in ['room.js','proximity.js','zone-rooms.js','canteen-room-motion.js','room-open-areas.js','route-blockout/rooms-baked.js','route-blockout/room-light.js','route-blockout/room-flames.js','route-blockout/room-floor.js'] or path=='img/rooms-wide/west-canteen-hearths-v1.webp'):
  return subprocess.check_output(['git','show',rev+':'+path])
 return Path(path).read_bytes()
class Server(BaseHTTPRequestHandler):
 def send(self,b,mime):
  self.send_response(200);self.send_header('Cache-Control','no-store')
  self.send_header('Content-Type',mime);self.send_header('Content-Length',str(len(b)));self.end_headers();self.wfile.write(b)
 def do_GET(self):
  path=unquote(urlsplit(self.path).path[1:])
  old=path.startswith('before/')
  path=path.removeprefix('before/')
  if path=='index.html':
   header=re.search('<script type="importmap">.*?</script>',load(path,old).decode(),re.S)[0]
   return self.send(('<!doctype html><meta charset="UTF-8"><link rel="icon" href="data:,"><title>AVEGEE CN1B</title>'+header+'<link rel="stylesheet" href="src/compact-ui.css"><style>body{margin:0;background:#141622;color:white}#msg{font:16px monospace}#game{position:relative;overflow:hidden;width:832px;height:468px}#game canvas{width:100%;height:100%}</style><div id="game" class="st-room"></div><div id="msg">Loading</div><script type=module>'+ (D/'run.js').read_text()+'</script>').encode(),'text/html')
  if path in ['west-points.json','cyberhell-points.json']:return self.send((D/path).read_bytes(),'application/json')
  if not (path.startswith(('img/','src/','audio/')) and Path(path).resolve().is_relative_to(Path.cwd()) and Path(path).is_file()):return self.send_error(404)
  b=load(path,old)
  if path=='src/room.js':
   b=b.replace(b'  const api = {',b'  const api = { draw,step,plan,').replace(b'const flames = plan &&',b'const flames = !window.noFire && plan &&').replace(b'    const U = unit();\n    if (def.k',b'    const cutCount=acts.length; const U = unit();\n    if (def.k').replace(b'    const paintActors = () => {',b'    if(window.empty)acts.splice(cutCount);const paintActors = () => {')
  self.send(b,mimetypes.guess_type(path)[0] or 'application/octet-stream')
 def do_POST(self):
  name=self.path[1:]
  if self.headers.get('Origin')!='http://127.0.0.1:19763' or not re.fullmatch('(west|cyberhell)-[a-z0-9-]+\.(webp|json)',name) or int(self.headers['Content-Length'])>10000000:return self.send_error(403)
  (D/name).write_bytes(self.rfile.read(int(self.headers['Content-Length'])))
  self.send(b'ok','text/plain')
ThreadingHTTPServer(('127.0.0.1',19763),Server).serve_forever()
