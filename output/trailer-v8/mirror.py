from shot import *
p.add_style_tag(content='#st-actions,#st-left,#st-npc,.st-bottom-left,.st-controls,#st-alert{display:none!important}')
print(ev("""()=>{G.level=5;G.powerOf('mirror').ammo=0;G.zoneEvents.th.devaTest='cleared';clearUnlocks();G.notices=[];G.storyQueue=[];u.openStation('krajok');return G.canChargeTowerTreasure('mirror')}"""))
step(200);p.wait_for_timeout(900)
ev('__room.walkTo(.68,.64)')
for i in range(8):
 step(300)
 if ev("Math.hypot(__room.pos()[0]-.735,__room.pos()[1]-.615)<.1"):break
print(ev("""async()=>{let m=await import('./src/mirror-charge.js'),r=__room;
 let ok=optics8.place({id:'mirror',src:'img/item-mirror.webp',name:'Mirror'})
 let el=document.querySelector('.st-room'),o=r.anchor(0,0),asp=(r.anchor(1,0)[0]-o[0])*el.clientWidth/((r.anchor(0,1)[1]-o[1])*el.clientHeight)
 window.aim8=Math.round(m.mirrorSolution(asp,m.MIRROR_ROOM_LAYOUT))
 window.turn8=n=>{let slider=document.querySelector('.mirror-puzzle-footer input');slider.value=n;slider.oninput()}
 return [ok,asp,aim8,r.pos(),m.nearMirror(r.pos())]}"""))
step(220);p.wait_for_timeout(900)
rec('beam',40,{i:f'turn8((aim8+{28-2*i})%180)' for i in range(15)},16)
print(ev("[__room.mirrorState(),document.querySelector('[data-target]').getAttribute('opacity')]"))
assert ev("document.querySelector('[data-target]').getAttribute('opacity')==='1'")
b.close()
