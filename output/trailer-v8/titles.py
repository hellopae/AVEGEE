"""Render bilingual V8 captions in Chromium (Thai shaping)."""
from paths import *
from playwright.sync_api import sync_playwright
import base64
pairs={
 'combo':['ประสานพิพากษา','Team Judgment'],
 'finalngiw':['ดงต้นงิ้ว','Thorn Grove'],
 'mirror':['หอส่องกรรม','Mirror Tower'],
 'talkdam':['รับภารกิจจากเหล่ายมทูต','Take on the reapers’ quests'],
 'minilan':['ฝึกฝนผ่านมินิเกม','Train through minigames'],
 'dressed':['เปลี่ยนชุดยามา','Change Yama’s outfit'],
 'blade':['ดาบฟ้าฟื้น','Fa Fuen Blade'],
}
from inserts import labels,kickers
pairs.update(labels)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=BROWSER,args=['--single-process','--no-zygote','--disable-gpu'])
 p=b.new_page()
 for key,pair in pairs.items():
  for l,word in enumerate(pair):
   data=p.evaluate("""([word,l,kicker,legacy])=>{
    let canvas=document.createElement('canvas');canvas.width=1290;canvas.height=210
    let c=canvas.getContext('2d')
    c.scale(1.5,1.5)
    c.textAlign='center';c.font=l?'bold 41px Georgia':'bold 45px Thonburi'
    const limit=legacy?530:790
    let w=Math.min(limit,c.measureText(word).width)+66
    let g=c.createLinearGradient(430-w*.63,0,430+w*.63,0)
    for(let [at,a] of [[0,0],[.13,.76],[.5,.88],[.87,.76],[1,0]])g.addColorStop(at,'rgba(19,5,16,'+a+')')
    c.fillStyle=g;c.fillRect(0,26,860,88)
    for(let y of [25,114]){
     let line=c.createLinearGradient(430-w*.58,0,430+w*.58,0)
     line.addColorStop(0,'transparent');line.addColorStop(.5,'#ffcf74');line.addColorStop(1,'transparent')
     c.fillStyle=line;c.fillRect(0,y,860,1.5)
    }
    c.shadowBlur=6;c.shadowColor='black';c.shadowOffsetY=3
    let ink=c.createLinearGradient(0,48,0,91)
    ink.addColorStop(0,'#fffae8');ink.addColorStop(1,'#ffd08a')
    c.fillStyle=ink
    if(kicker){
     c.save();c.font=l?'bold 23px Georgia':'bold 25px Thonburi'
     c.fillText(kicker,430,50,limit);c.restore()
    }
    c.fillText(word,430,kicker?97:84,limit)
    return canvas.toDataURL().split(',')[1]
   }""",[word,l,kickers.get(key,("",""))[l],key in labels])
   (HERE/f'work/{key}-{l}.png').write_bytes(base64.b64decode(data))
 b.close()
