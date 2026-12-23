exec(open(__file__.replace('paths.py','capture.py')).read().split('with sync_playwright()')[0])
with sync_playwright() as p:
 pg=mount(None,'?blockout=1',False,1)
 result=pg.evaluate("""async ([k,points])=>{
  const {wideStationRoom}=await import('./src/room-art-assets.js');
  const r=config;
  const guard=k==='krata'?[.42,.74]:['dab','sawan'].includes(k)?[.41,.74]:r.crew;
  const queue=[...points.map(([x,y])=>[(x+.5)/1000,(y+.5)/535]),r.crew,guard,...r.souls,r.practice?.approach,r.wake,r.item,r.bed&&rm.plan.snap(...r.bed),k==="tea"?rm.plan.snap(...r.act):r.act,r.training,[r.exit.x,r.exit.y],r.me].filter(Boolean);
  let result=[];
  for(const pt of queue){
    rm.walkTo(...pt);
    let i=0,pos;
    for(;i<1200;i++){
      rm.step(16);
      pos=rm.pos().slice(0,2);
      if(!rm.plan.inside(...pos))throw new Error('left floor '+pos);
      if(Math.hypot(pos[0]-pt[0],pos[1]-pt[1])<.0000001)break;
    }
    if(pt===r.act&&!rm.inReach())throw new Error('act not accessible');
    if(pt===r.training&&!rm.inTrainingReach())throw new Error('training not accessible');
    result.push({target:pt,got:pos,n:i+1});
  }
  return result;
 }""",[key,spots])
 pg.context.browser.close()
 print(key,len(result),'stops',sum(x['n'] for x in result),'steps',flush=True)
 for r in result:
  if r['n']>1200:print('stuck',r)
 (dest/'paths.json').write_text(json.dumps(result,indent=2))
 assert all(r['n']<=1200 for r in result)
