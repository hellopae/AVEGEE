const sharp=require("sharp")
;(async()=>{
 const image=sharp('/Users/agapae/.codex/generated_images/01a2a2e3-0d91-75b3-bbe5-c5abd3e6ef70/exec-f0cf5deb-59f4-42e7-84b1-b37075bee3b1.png').resize(1664,959,{fit:'fill'}).extract({top:0,left:0,width:1664,height:936})
 const scene=await image.png().toBuffer()
 const barrel=await sharp(scene).extract({left:1342,top:476,width:54,height:68}).ensureAlpha().raw().toBuffer()
 const mask=Buffer.from('<svg width="54" height="68"><path fill="white" d="M1 14 Q1 3 23 2 Q49 1 53 14 L50 54 Q49 66 28 67 Q6 66 5 55Z"/></svg>')
 const cut=await sharp(barrel,{raw:{width:54,height:68,channels:4}}).composite([{input:mask,blend:"dest-in"}]).png().toBuffer()
 const small=await sharp(cut).resize(38,48).png().toBuffer()
 const shadow=Buffer.from('<svg width="52" height="18"><ellipse cx="26" cy="9" rx="24" ry="8" fill="#170f08" opacity=".52"/></svg>')
 const bg="img/food-art/interior-asia-v1.webp"
 await sharp(scene).composite([{input:shadow,left:485,top:356},{input:small,left:488,top:321}]).webp({quality:94,effort:6}).toFile(bg)
 const orig=await sharp('img/food-art/interior.webp').resize(1664,936,{fit:'fill'}).ensureAlpha(.5).png().toBuffer()
 await sharp(bg).composite([{input:orig}]).webp({quality:96}).toFile(__dirname+'/overlay.webp')
})()
