from shot import *
step(300)
if zone=='th':
 ev('G.courtArrivals=[];G.courtClosed=false;G.queue[0].who="เจ้าของกิจการ";G.queue[0].sp="spirit-business";u.openTrial()')
 step(330)
 def click(x):return "document.querySelector('"+x+"')?.click()"
 rec('hearing',36,{4:click('[data-line]:not(:disabled)'),19:click('[data-line]:not(:disabled)')},9)
 rec('select',36,{1:click('[data-court-panel=where]'),11:click('[data-k=krata][data-pickkey]'),18:click('[data-court-panel=force]'),30:click('[data-pickkey=inten][data-v="3"]')},9)
 ev("u.showVerdictCut('punish',u.prepareVerdictArt('th'))");p.wait_for_timeout(650);step(410)
 snap('punish',0)
 ev('document.querySelector("dialog[open]")?.close()');step(250)
for z,file,key in [('th','z1-wanthong','WANTHONG_CASE'),('asia','z2-events','APE_CASE'),('west','z3d-cases','CASE_REDHOOD'),('cyberhell','z4c-cases','CASE_AISCAM')]:
 print(ev("""async ([z,f,k])=>{filmSetup(G,z);const c=(await import('./src/'+f+'.js'))[k];const s=mk(c);G.queue=[s];G.courtArrivals=[];G.courtClosed=false;u.openTrial();return [s.who,s.name,s.sp]}""",[z,file,key]))
 step(290);p.wait_for_timeout(480);step(100)
 print(ev('G.queue[0].lines'));rec('case'+z,17,{4:'document.querySelector(`[data-line="${G.queue[0].lines.findIndex(l=>l.kind==="deny")}"]`)?.click()'},9)
 ev('document.querySelector("dialog[open]")?.close()');step(260)
b.close()
