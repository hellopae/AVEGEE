"""FPS56: how many rectangles the shader cut makes, and how much area it leaves out."""
REWRITES={r'/src/fluid-shader\.js':[("export function liquidRuns(sp, geo) {","export function liquidRuns(sp, geo) { const __r=liquidRunsRaw(sp, geo),__s=(window.__runs??={pieces:0,runs:0,kept:0,full:0,empty:0}); __s.pieces++; __s.runs+=__r.length; __s.full+=geo.lw*geo.lh; for(const r of __r)__s.kept+=r[2]*r[3]; if(!__r.length)__s.empty++; return __r; }\nfunction liquidRunsRaw(sp, geo) {")]}
CASES=[]
AFTER_OPEN="""(async()=>{window.__runs=null;const at=performance.now();await new Promise(r=>setTimeout(r,2000));const s=window.__runs;return JSON.stringify({...s,perPiece:s.runs/s.pieces,keptShare:s.kept/s.full,emptyShare:s.empty/s.pieces})})()"""
