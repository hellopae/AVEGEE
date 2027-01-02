"""FPS56 second pass: upper bound of layering (no transfer at all) and where the rest of the frame goes."""
on=lambda n:'window.__f?.%s'%n
def flags(*ns): return (''.join('(window.__f??={}).%s=1;'%n for n in ns), ''.join('window.__f.%s=0;'%n for n in ns))
REWRITES={
 r'/src/town-fluid-fx\.js':[
  ("if (fluidShaderActive(st.shader)) drawn +=","if (!%s && fluidShaderActive(st.shader)) drawn +="%on('noShader')),
  ("for (const item of st.plan) {","for (const item of (%s?[]:st.plan)) {"%on('noFrames')),
  ("function composite(ctx, st, layer, geo, blend, opacity) {","function composite(ctx, st, layer, geo, blend, opacity) { if(%s)return;"%on('noFrameBlit')),
  ("if (p.kind === 'tile') {\n    const level","if (p.kind === 'tile' && !%s) {\n    const level"%on('noTileFill')),
  ("function clipToMask(g, st, p, rect) {","function clipToMask(g, st, p, rect) { if(%s)return;"%on('noMaskClip')),
  ("for (const sp of p.spots) {","for (const sp of (%s?[]:p.spots)) {"%on('noSpotDraw')),
 ],
 r'/src/fluid-shader\.js':[
  ("function blit(ctx, source, sx, sy, geo, dx, dy) {","function blit(ctx, source, sx, sy, geo, dx, dy) { if(%s)return;"%on('noShaderBlit')),
  ("sg.globalCompositeOperation = 'copy'; sg.drawImage(gc, 0, 0);","sg.globalCompositeOperation = 'copy'; if(!%s) sg.drawImage(gc, 0, 0);"%on('noCopy')),
  ("gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);","if(!%s) gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);"%on('noGLDraw')),
 ],
 r'/src/scene\.js':[
  ("drawTownTerrain(ctx,img,t,!!reducedMotion?.matches);","if(!%s) drawTownTerrain(ctx,img,t,!!reducedMotion?.matches);"%on('noTerrain')),
 ],
}
CASES=[('noTransfer',)+flags('noFrameBlit','noShaderBlit','noCopy'),
 ('noGLDraw',)+flags('noGLDraw'),
 ('noMaskClip',)+flags('noMaskClip'),
 ('noTerrain',)+flags('noTerrain'),
 ('noFluid',)+flags('noShader','noFrames'),
 ('noFluidNoTerrain',)+flags('noShader','noFrames','noTerrain')]
