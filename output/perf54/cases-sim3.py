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
def layer(kinds,move):
    return ("(()=>{const cv=document.querySelector('#cv'),made=[];let n=0,on=true,last=0;const s=getComputedStyle(cv);for(const k of %r){const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;Object.assign(c.style,{position:s.position,left:s.left,top:s.top,width:cv.clientWidth+'px',height:cv.clientHeight+'px',pointerEvents:'none'});cv.before(c);const g=k==='gl'?c.getContext('webgl'):c.getContext('2d');if(k!=='gl'){g.fillStyle='#345';g.fillRect(0,0,c.width,c.height)}made.push([k,c,g])}const tick=t=>{if(!on)return;requestAnimationFrame(tick);n++;for(const [k,c,g] of made){if(%d)c.style.transform='translate('+(n%%7)+'px,'+(n%%5)+'px)';if(k==='gl'&&t-last>32){last=t;g.clearColor(0,.2,.4+(n%%9)/30,.5);g.clear(g.COLOR_BUFFER_BIT)}}};requestAnimationFrame(tick);window.__simoff=()=>{on=false;for(const [k,c,g] of made){if(k==='gl')g.getExtension('WEBGL_lose_context')?.loseContext();c.remove()}}})()"%(list(kinds),move),'window.__simoff()')
CASES=[('one2d-static',)+layer(['2d'],0),
 ('one2d-moving',)+layer(['2d'],1),
 ('oneGL-static',)+layer(['gl'],0),
 ('oneGL-moving',)+layer(['gl'],1),
 ('two2d-static',)+layer(['2d','2d'],0)]
