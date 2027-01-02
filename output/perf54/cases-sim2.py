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

def css(text): return ("(()=>{const s=document.createElement('style');s.id='fps56css';s.textContent=%r;document.head.append(s)})()"%text, "document.getElementById('fps56css')?.remove()")
NOFX=css('*,*::before,*::after{backdrop-filter:none!important;filter:none!important;mix-blend-mode:normal!important}')
NOUI=css('.stage>*:not(.scene-box),.scene-box>*:not(canvas),#map-vignette{display:none!important}')
OPAQUE=LAYERS_ON.replace("const g=add(),f=add(),g2=g.getContext('2d');","const g=add(),f=add(),g2=g.getContext('2d',{alpha:false});")
UNDER='window.__simoff()'
def plus(x): return (x[0]+';'+LAYERS_ON, UNDER+';'+x[1])
CASES=[('layers',LAYERS_ON,UNDER),
 ('opaqueGround+layers',OPAQUE,UNDER),
 ('noCssFx',)+NOFX,
 ('noCssFx+layers',)+plus(NOFX),
 ('noUI',)+NOUI,
 ('noUI+layers',)+plus(NOUI)]
AFTER_OPEN="""(()=>{const out=[];for(const el of document.querySelectorAll('*'))for(const p of [null,'::before','::after']){const s=getComputedStyle(el,p);if(p&&s.content==='none')continue;const r=el.getBoundingClientRect();if(!r.width||s.visibility==='hidden'||s.display==='none'||+s.opacity===0)continue;const b=s.backdropFilter,m=s.mixBlendMode,f=s.filter,a=s.animationName;if((b&&b!=='none')||m!=='normal'||(f!=='none'&&r.width*r.height>4000)||el.tagName==='CANVAS')out.push([el.tagName+(el.id?'#'+el.id:'')+'.'+el.className+(p||''),b,m,f.slice(0,30),Math.round(r.width)+'x'+Math.round(r.height)])}return JSON.stringify(out)})()"""
