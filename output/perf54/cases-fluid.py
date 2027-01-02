"""FPS56: which part of drawTownFluidFx costs the frame (served copies only)."""
def flag(n): return ('(window.__f??={}).%s=1'%n, 'window.__f.%s=0'%n)
on=lambda n:'window.__f?.%s'%n
REWRITES={
 r'/src/town-fluid-fx\.js':[
  ("if (fluidShaderActive(st.shader)) drawn +=","if (!%s && fluidShaderActive(st.shader)) drawn +="%on('noShader')),
  ("for (const item of st.plan) {","for (const item of (%s?[]:st.plan)) {"%on('noFrames')),
  ("function composite(ctx, st, layer, geo, blend, opacity) {","function composite(ctx, st, layer, geo, blend, opacity) { if(%s)return;"%on('noFrameBlit')),
 ],
 r'/src/fluid-shader\.js':[
  ("function blit(ctx, source, sx, sy, geo, dx, dy) {","function blit(ctx, source, sx, sy, geo, dx, dy) { if(%s)return;"%on('noShaderBlit')),
  ("sg.globalCompositeOperation = 'copy'; sg.drawImage(gc, 0, 0);","sg.globalCompositeOperation = 'copy'; if(!%s) sg.drawImage(gc, 0, 0);"%on('noCopy')),
 ],
}
CASES=[(n,)+flag(n) for n in ('noShader','noFrames','noFrameBlit','noShaderBlit','noCopy')]
CASES.append(('noFluid','(window.__f??={}).noShader=window.__f.noFrames=1','window.__f.noShader=window.__f.noFrames=0'))
