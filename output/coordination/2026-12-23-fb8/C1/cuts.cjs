const sharp=require('sharp'),W=1664,H=936;
(async()=>{
 const bg=await sharp('img/food-art/interior-asia-v1.webp').ensureAlpha().raw().toBuffer()
 const out='img/rooms-wide/asia-canteen-'
 const raw={width:W,height:H,channels:4}
 const all=Buffer.alloc(bg.length)
 async function cut(name,d,filter){
  const svg=Buffer.from('<svg width="1664" height="936"><path fill="white" d="'+d+'"/></svg>')
  const mask=await sharp(svg).ensureAlpha().raw().toBuffer()
  let v=Buffer.from(bg)
  for(let i=0;i<v.length;i+=4){
   v[i+3]=mask[i+3]
   if(v[i+3]&&filter&&!filter(i/4%W,Math.floor(i/4/W),v[i],v[i+1],v[i+2]))v[i+3]=0
   if(v[i+3])v.copy(all,i,i,i+4)
  }
  await sharp(v,{raw}).webp({lossless:true,effort:6}).toFile(out+name+'-v2.webp')
 }
 await cut('kitchen','M930 315L959 305L954 302Q946 295 959 299C961 280 1032 282 1034 299Q1047 298 1033 306L1020 318L1060 332L1060 395L931 358Z')
 await cut('counter',`M638 329L660 321V296L658 292L672 286V282H679V286L690 290V127L743 137V326L751 323
 Q737 294 756 294L759 285L764 286L766 292Q780 294 778 309Q805 295 826 313L851 318L875 327L880 338
 L901 337L942 351L946 358L966 359L997 370L995 376L1027 385L1039 395L1059 392L1071 395V389L1086 382V376H1093V382L1109 388V241L1162 252V452L1168 452
 L1168 411Q1163 391 1194 389Q1233 385 1236 404L1235 451L1286 468V478L1281 481V557L1270 559V552L1231 571V578L1221 582L1211 579V573L1153 553L1144 555L1137 553L1097 541V531L1087 534L1074 531V527L966 489L951 486V481L847 447L835 444V439L745 411L733 409L718 415L686 406V403L677 405L672 402V400L648 393L641 392V340L638 337Z`)
 await cut('prep',`M1252 415L1276 405L1295 396L1317 391L1316 382L1335 377L1351 381L1366 377L1392 385L1397 401L1421 413L1440 414L1441 450L1408 471V526L1398 531L1389 527V512L1273 474V464L1261 461V427L1252 424Z`)
 await cut('column','M1442 309H1496V536L1503 542V580L1471 598L1434 584V542L1441 538ZM1420 508Q1418 495 1441 498V549Q1415 551 1419 527Z')
 await cut('cask','M1343 490C1344 473 1396 473 1396 490L1392 530C1391 547 1347 547 1347 530Z')
 await cut('barrel','M488 331C488 319 526 318 526 331L523 360C521 370 493 370 491 360Z')
 // Each finial has a bead, collar, brass ball and post. The two lower stair posts straddle the frame.
 const posts=[[58,361,39,491],[277,483,42,632],[556,653,46,819],[875,842,55,985],[1186,680,48,846],[1436,547,42,684],[1335,855,48,980],[1573,697,42,870]]
 let silhouettes=''
 for(const [x,y,w,b] of posts){
  const r=w*.37,m=w/46
  silhouettes+=`M${x} ${y}q${r*.62} ${10*m} ${r*.37} ${14*m}c${r} ${5*m} ${r*.8} ${25*m} ${r*.14} ${26*m}l0 ${2*m}L${x+w/2} ${y+w}V${b}l${-w/2} 10l${-w/2} -10V${y+w}L${x-r*.51} ${y+42*m}v${-2*m}c${-r*.66} ${-1*m} ${-r*.86} ${-21*m} ${-r*.14} ${-26*m}Q${x-r*.6} ${y+8*m} ${x} ${y}Z`
 }
 await cut('posts',silhouettes)
 await cut('front',`M62 415L76 410L256 523V620L65 497Z M281 550L293 545L534 695V807L282 636Z
 M563 728L578 722L850 892V1000L564 823Z M902 902L1167 758L1178 764V852L902 1004Z
 M1194 750L1207 742L1326 901V989L1194 845Z M1443 605L1456 598L1554 728V850L1444 698Z M1578 778L1592 770L1664 861V968L1578 862Z
 M1184 797H1189V826L1207 836V887Q1206 903 1165 894V836L1184 826Z`,
 (x,y,r,g,b)=>{
  const top=x<277?410+(x-76)*.624:x<555?545+(x-293)*.624:x<874?722+(x-578)*.625:x<1187?758+(1167-x)*.544:x<1370?742+(x-1207)*1.33:x<1570?598+(x-1456)*1.33:770+(x-1592)*1.29
  if(y<top+25||x>=1164&&x<=1208&&y>815)return true
  return !(g>34&&r<1.44*g+3&&b>.70*g)
 })
 await sharp(all,{raw}).flatten({background:'#389388'}).webp({quality:96}).toFile(__dirname+'/cuts.webp')
 const hearth=Buffer.alloc(96*160*4)
 for(let i=0;i<96;i++)for(let j=0;j<80;j++){
   let x=985+i-48,y=365+j-58,k=(y*W+x)*4
   const inside=x>=962&&x<=1002&&y>=343+(x-962)*.24&&y<355+(x-962)*.32
   const row=inside?0:80, offset=((j+row)*96+i)*4
   if(inside){hearth.set([106+Math.floor(bg[k]*.18),32+Math.floor(bg[k+1]*.1),10,255],offset)}
   else if(x>951&&x<1016&&y>=332&&y<377)bg.copy(hearth,offset,k,k+4)
 }
 await sharp(hearth,{raw:{width:96,height:160,channels:4}}).webp({lossless:true}).toFile(out+'hearths-v2.webp')
})()
