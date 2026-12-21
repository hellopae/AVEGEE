from shot import *
def close():
 ev('document.querySelector("dialog[open]")?.close()');step(220)
def still(name,cmd,i=0):
 ev(cmd);step(330);p.wait_for_timeout(650);step(100)
 print(name,i,ev('document.querySelector("dialog[open]")?.innerText.slice(0,220)'))
 snap(name,i)
step(320)
ev("G.level=5; G.zoneEvents.cyberhell={cyberBreach:'cleared',cyberRescue:'cleared'};clearUnlocks();G.outfitsOwned=['th','asia','west','cyberhell'];G.weapons.owned.fafuen=true;G.notices=[];G.storyQueue=[]")
still('profile','u.openHeroProfile()')
still('outfit',"""u.closeHeroProfile();u.openBag();document.querySelector('#bag-tab-outfits').click()""")
still('outfit',"""document.querySelector('[data-bag-outfit=asia]').click()""",1)
assert ev('G.outfit')=='asia'
close()
p.keyboard.down('ArrowRight')
rec('dressed',24,fps=15)
p.keyboard.up('ArrowRight')
ev("G.setOutfit('th')")
still('weapon',"""u.openBag();document.querySelector('#bag-tab-weapons').click()""")
still('weapon',"""document.querySelector('[data-bag-weapon=fafuen]').click()""",1)
assert ev('G.weapons.equipped')=='fafuen'
close()
for who in ['dam','nira']:
 ev("k=>{let a=G.crew.find(a=>a.k===k);G.player.x=a.x;G.player.y=a.y;u.talkTo('crew:'+k,true)}",who)
 p.wait_for_timeout(600)
 rec('talk'+who,15,fps=8)
 still('quest'+who, "document.querySelector('[data-quest-owner]')?.click();if(!document.querySelector('dialog[open]'))u.openOwnerQuests('"+who+"')")
 still('quest'+who,"document.querySelector('[data-quest-next]')?.click()",1)
 assert ev("!!document.querySelector('.quest-accepted')"),who
 close()
b.close()
