const sharp=require('sharp'),fs=require('fs'),path=__dirname+'/',rows=require(path+'after.json').record.filter(r=>r.file.endsWith('-d2.webp')).slice(1,41)
const format={quality:92}
async function sheet(prefix,source,cols,W,H){
 let prints=[]
 for(const [i,[file,label,x,y]] of source.entries()){
   let img=sharp(file)
   if(x!=null){
    let X=Math.max(0,Math.min(1664-W,Math.round(x*1664-W/2))),Y=Math.max(0,Math.min(936-H,Math.round(y*936-H*.70)))
    img=img.extract({left:X,top:Y,width:W,height:H})
   }
   const left=i%cols*W,top=Math.floor(i/cols)*(H+32)
   prints.push({input:await img.resize(W,H,{fit:'contain',background:'#141920'}).webp(format).toBuffer(),left,top})
   prints.push({input:Buffer.from('<svg width="'+W+'" height="32"><text x="12" y="21" font-family="Helvetica" font-size="15" fill="#fae3ac">'+label+'</text></svg>'),left,top:top+H})
 }
 await sharp({create:{width:cols*W,height:(H+32)*Math.ceil(source.length/cols),channels:3,background:'#18222A'}}).composite(prints).webp(format).toFile(path+prefix+'.webp')
}
;(async()=>{
 const src=rows.map(r=>[path+'frames/'+r.file,r.file.slice(6,-8),...r.actual.slice(0,2)])
 await sheet('details',src,5,260,170)
 for(const d of [1,2])await sheet('overview-d'+d,['before','after'].flatMap(t=>['spawn','overview','under-pine','stair-middle'].map(n=>[path+'frames/'+t+'-'+n+'-d'+d+'.webp',t.toUpperCase()+'   /   '+n+'   /   DPR '+d])).sort((a,b)=>['spawn','overview','under-pine','stair-middle'].indexOf(a[1].split('   /   ')[1])-['spawn','overview','under-pine','stair-middle'].indexOf(b[1].split('   /   ')[1])),2,832,468)
 const P='/Users/agapae/Documents/Work PAE/Claude/AGAPAE Agent/Output/Claudy/2026-12-23-avegee-fb8/input/'
 await sheet('palette',[['img/food-art/interior-asia-v1.webp','FB8-C1    /    Canteen'],...['dab','sala','lan'].map(k=>['img/rooms-wide/asia-'+k+'.webp','Asia    /    '+k]),[P+'m2.png','Reference    /    m2'],[P+'m3.png','Reference    /    m3']],2,832,468)
})()
