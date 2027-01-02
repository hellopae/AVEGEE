"""FPS56: what the other full-view passes of the town cost after the fluid cut (served copies only)."""
def flag(n): return ('(window.__f??={}).%s=1'%n, 'window.__f.%s=0'%n)
on=lambda n:'window.__f?.%s'%n
REWRITES={
 r'/src/route-blockout/town-light\.js':[
  ("ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.drawImage(dusk,0,0,width,height);","ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';if(!%s)ctx.drawImage(dusk,0,0,width,height);"%on('noDusk')),
  ("ctx.globalCompositeOperation='screen';ctx.drawImage(spill,0,0,width,height);","ctx.globalCompositeOperation='screen';if(!%s)ctx.drawImage(spill,0,0,width,height);"%on('noSpill')),
 ],
 r'/src/town-lighting\.js':[
  ("if(!art.fire)return;","if(!art.fire||%s)return;"%on('noGlow')),
 ],
 r'/src/scene\.js':[
  ("drawTownTerrain(ctx,img,t,!!reducedMotion?.matches);","if(!%s) drawTownTerrain(ctx,img,t,!!reducedMotion?.matches);"%on('noTerrain')),
 ],
}
CASES=[(n,)+flag(n) for n in ('noDusk','noSpill','noGlow','noTerrain')]
CASES.append(('noLightNoGlow','(window.__f??={});Object.assign(window.__f,{noDusk:1,noSpill:1,noGlow:1})','Object.assign(window.__f,{noDusk:0,noSpill:0,noGlow:0})'))
