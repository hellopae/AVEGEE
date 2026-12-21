from shot import *
p.add_style_tag(content="#st-actions,#st-left,#st-npc,.st-bottom-left,.st-controls,#st-alert{display:none!important}")
for room,keeper in [('krata','plerng'),('lokan','taan'),('ngiw','dam'),('krajok','kan'),('lan','boon')]:
 ev("""([k,c])=>{
 G.level=5;clearUnlocks();G.notices=[];G.storyQueue=[];G.crew.forEach(m=>m.at=m.k==c?k:null)
 const s=G.stations.find(st=>st.def.k==k)
 s.crewK=c;s.intensity=3
 s.slots=(k==='krata'?['คนงาน','เจ้าของกิจการ','อดีตข้าราชการ']:['เสมียน','ผู้บริหาร','หญิงชรา']).map((who,i)=>({soul:{...G.queue[0],id:30+i,who,name:who,sp:'spirit-'+(k==='krata'?['worker','business','officer']:['clerk','executive','elder-woman'])[i]},progress:11000+5000*i,elapsedMs:11000+5000*i,need:60000,durationMs:60000,intensity:3+i,sentenceClock:1,pendingUntil:0}))
 u.openStation(k)
 }""",[room,keeper])
 step(440);p.wait_for_timeout(550);step(160)
 if room!='lan':
  ev('()=>{let [x,y]=__room.pos();__room.walkTo(x-.13,y-.06)}')
  rec('final'+room,35,fps=15)
 if room=='krata':
  ev("train8(true);document.querySelector('.g5-trainee button')?.click()")
  print(ev("document.querySelector('#mg-ov').innerText"))
  p.wait_for_timeout(500);step(430)
  rec('minifire',36,{i:"document.querySelector('.fire-ready[data-fire]')?.click()" for i in range(36)},18)
  ev("document.querySelector('.mg-x')?.click()")
 if room=='lan':
  ev("mini8('lan');document.querySelector('.mg-start')?.click()")
  print(ev("document.querySelector('#mg-ov').innerText"))
  rec('minilan',32,{i:"document.querySelector('.mg-lan-tap')?.click()" for i in range(0,32,2)},16)
  ev("document.querySelector('.mg-x')?.click()")
 ev('document.querySelector("dialog[open]")?.close()');step(240)
b.close()
