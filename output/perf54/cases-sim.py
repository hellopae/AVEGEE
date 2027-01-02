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
LAYERS_ON="""(()=>{const cv=document.querySelector('#cv'),add=(gl)=>{const c=document.createElement('canvas');c.className='fps56sim';const W=cv.clientWidth+192,H=cv.clientHeight+192;c.width=W*devicePixelRatio;c.height=H*devicePixelRatio;
 const s=getComputedStyle(cv);Object.assign(c.style,{position:s.position,left:s.left,top:s.top,width:W+'px',height:H+'px',pointerEvents:'none'});cv.before(c);return c};
 const g=add(),f=add(),g2=g.getContext('2d');g2.fillStyle='#345';g2.fillRect(0,0,g.width,g.height);const gl=f.getContext('webgl');let n=0,last=0,on=true;
 const tick=t=>{if(!on)return;requestAnimationFrame(tick);n++;g.style.transform=f.style.transform='translate('+(-96+n%7)+'px,'+(-96+n%5)+'px)';if(t-last>32){last=t;gl.enable(gl.SCISSOR_TEST);gl.scissor(0,0,f.width/3,f.height/2);gl.clearColor(0,.2,.4+(n%9)/30,.5);gl.clear(gl.COLOR_BUFFER_BIT)}};requestAnimationFrame(tick);
 window.__simoff=()=>{on=false;gl.getExtension('WEBGL_lose_context')?.loseContext();g.remove();f.remove()}})()"""
def both(*ns):
    a,b=flags(*ns); return (a+LAYERS_ON+';',b+'window.__simoff();')
T=('noFrameBlit','noShaderBlit','noCopy')
CASES=[('simTwoLayers',LAYERS_ON,'window.__simoff()'),
 ('noTransfer',)+flags(*T),
 ('noTransfer+layers',)+both(*T),
 ('noTransfer+noTerrain+layers',)+both(*T,'noTerrain'),
 ('noFluid+noTerrain+layers',)+both('noShader','noFrames','noTerrain'),
 ('noShaderBlit+noCopy',)+flags('noShaderBlit','noCopy'),
 ('noFrameBlit',)+flags('noFrameBlit')]
