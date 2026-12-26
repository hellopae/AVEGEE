from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.parse import urlsplit,unquote
import mimetypes,subprocess,json,re
D=Path(__file__).parent
exec((D/'server.py').read_text().split('class Server')[0])
def serve(route):
 path=unquote(urlsplit(route.request.url).path[1:])
 if path=='index.html':
  imports=re.search('<script type="importmap">.*?</script>',load(path,old).decode(),re.S)[0]
  return route.fulfill(body='<!doctype html>'+imports+'<style>body{margin:0}.st-room{position:relative;width:832px;height:468px}.st-room canvas{width:100%;height:100%}</style><div class="st-room" id="room"></div>',content_type='text/html')
 if not path.startswith(('src/','img/','audio/')) or not Path(path).is_file():print('404',path,flush=True);return route.fulfill(status=404,body='')
 route.fulfill(body=load(path,old),content_type=mimetypes.guess_type(path)[0] or 'application/octet-stream')
test="""async ([zone,keys])=>{
 let seed=254
 Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 Object.defineProperty(performance,'now',{value:()=>2400})
 const art=await import('./src/art.js');art.bindZone(()=>zone);art.bindHeroStyle(()=>zone)
 const {createGame}=await import('./src/game.js'),{STATIONS,ROOM_DEFAULT}=await import('./src/data.js')
 const {roomBackground}=await import('./src/zone-rooms.js'),{roomExit}=await import('./src/proximity.js')
 const {teaRoom}=await import('./src/tea-recovery.js'),{wideStationRoom}=await import('./src/room-art-assets.js')
 const {makeRoom,TH_CANTEEN_ROOM}=await import('./src/room.js')
 const g=createGame();Object.assign(g,{zone,outfit:zone,save:()=>true,onChange(){},paused:false})
 const target=document.querySelector('.st-room')
 const images=[],Native=Image
 window.Image=class extends Native{constructor(...a){super(...a);images.push(this)}}
 let results={}
 for(const k of keys){
  const cv=document.createElement('canvas');target.append(cv)
  const def=STATIONS.find(s=>s.k===k)??{k}
  const base=wideStationRoom(zone,k)??(k==='tea'?teaRoom(zone):{...ROOM_DEFAULT,souls:[],crew:null,me:[.5,.9],walk:[.2,.65,.8,.94],act:[.5,.7],...zone==='th'?TH_CANTEEN_ROOM:{}})
  const bg=roomBackground(zone,k),rm=makeRoom(cv,g,def,base,bg,null)
  rm.exitSpot={reach:.1,...roomExit(k,zone,base),label:'ออกไปแผนที่'}
  for(let i=0;i<22;i++){
   rm.tick(0)
   let queue=images.splice(0).filter(im=>im.src)
   if(queue.length)await Promise.allSettled(queue.map(im=>im.decode()))
   if(i===9)await new Promise(r=>setTimeout(r,120))
  }
  const joined=document.createElement('canvas');joined.width=cv.width;joined.height=cv.height
  const ctx=joined.getContext('2d')
  for(let layer of [...target.children].sort((a,b)=>a.style.zIndex-b.style.zIndex)){
   let r=layer.getBoundingClientRect();ctx.drawImage(layer,r.left,r.top,r.width,r.height)
  }
  const hash=await crypto.subtle.digest('SHA-256',ctx.getImageData(0,0,cv.width,cv.height).data)
  results[k]=[bg,cv.dataset.yamaStyle,Array.from(new Uint8Array(hash)).map(n=>n.toString(16).padStart(2,'0')).join('')]
  rm.destroy();target.replaceChildren()
 }
 return results
}"""
results={}
with sync_playwright() as p:
 for z in ['th','asia','west','cyberhell']:
  keys=['sala','krata','lan','dab','ngiw','lokan','tarang','sawan','krajok','tea']+(['canteen'] if z in ('asia','th') else [])
  for old in [True,False]:
   b=p.chromium.launch(args=['--single-process','--no-zygote','--disable-gpu'])
   page=b.new_page(device_scale_factor=1,viewport=dict(width=832,height=468),reduced_motion='reduce')
   page.route('**/*',serve)
   page.goto('http://127.0.0.1:19763/index.html?blockout=1')
   entries=page.evaluate(test,[z,keys])
   print(z,old,len(entries),flush=True)
   if old:results[z]=entries
   else:
    for k in keys:
     if results[z][k]!=entries[k]:print('mismatch',z,k,results[z][k],entries[k])
    results[z+'-now']=entries
    (D/'other-rooms.json').write_text(json.dumps(results,indent=2))
   b.close()
