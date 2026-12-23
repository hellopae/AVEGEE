from pathlib import Path
import sys
s=Path(__file__).with_name('timing.py').read_text().replace("'capture.py'","'capture.py'").replace("dest/'times.json'","dest/('times-'+sys.argv[2]+'.json')")
i=s.rindex('with sync_playwright()')
s=s[:i]+'''
orig=load
def load(path,old):
 code=orig(path,old)
 if old:return code
 mode=sys.argv[2]
 if path=='src/room.js':
  if 'layer' in mode:code=code.replace('Object.assign(lightLayer.style, {', "Object.assign(lightLayer.style, {willChange:'transform',")
  if 'cache' in mode:code=code.replace("c.clearRect(0,0,w,h);\\n        lighting.finish(c", "lighting.finish(c").replace('P,HERO_H,motionTime,api.exitSpot);','P,HERO_H,motionTime,api.exitSpot,true);')
  if 'off' in mode:code=code.replace('lighting.finish(c,{ox:0,oy:0,w,h},P,HERO_H,motionTime,api.exitSpot);','')
 if 'cache' in mode and path=='src/route-blockout/room-light.js':
  code=code.replace('finish(ctx,box,hero,h,time,exit){','finish(ctx,box,hero,h,time,exit,retained){').replace('        lastX=hero.x;lastY=hero.y;\\n      }','        lastX=hero.x;lastY=hero.y;\\n      }else if(retained)return;\\n      if(retained)ctx.clearRect(0,0,box.w,box.h);')
 return code
''' +s[i:]
exec(s)
