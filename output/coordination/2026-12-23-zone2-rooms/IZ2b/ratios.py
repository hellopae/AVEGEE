exec(open(__file__.replace('ratios.py','capture.py')).read().split('with sync_playwright()')[0].replace("draw,step,plan,screen:","draw,step,plan,lyingWidth,HERO_H,screen:"))
with sync_playwright() as p:
 pg=mount(None,'',True)
 print(pg.evaluate("""async()=>{
 const {artUrl}=await import('./src/art.js');
 const load=async (key,z)=>{let i=new Image();i.src=artUrl('hero-yama'+key,'webp',z);await i.decode();return i};
 let out={};
 for(let z of ['th','asia','west','cyberhell']){
  let stand=await load('',z);
  let d=await load('-unconscious',z),s=await load('-sleep',z);
  out[z]=[stand.src,rm.lyingWidth(s,stand)/rm.HERO_H,rm.lyingWidth(d,stand)/rm.HERO_H];
 }
 return out;
 }"""))
 pg.context.browser.close()
