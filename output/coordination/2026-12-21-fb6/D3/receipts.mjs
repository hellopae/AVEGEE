import {readFileSync,writeFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import * as mastery from '../../../../src/station-mastery.js';
import * as LAMP from '../../../../src/lamp.js';
import {drills} from '../../../../src/minigames/station-drills.js';
import {createRequire} from 'node:module';
const {loadImage,createCanvas,GlobalFonts}=createRequire(import.meta.url)('/Users/agapae/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/@napi-rs/canvas');
GlobalFonts.registerFromPath('/System/Library/Fonts/Supplemental/Thonburi.ttc','Thon');
const out=import.meta.dirname;
const read=s=>readFileSync(s,'utf8'),ui=read('src/ui.js'),index=read('index.html');
const css=index.split('<style>')[1].split('</style>')[0]+'\n'+read('src/minigames/training/training.css')+'\n'+read('src/battle-result.css');
const g={zone:'th',hpMax:100,hp:100,mpMax:64,mp:64,inventory:{},save:()=>true};
LAMP.ensureMagic(g).lamp.owned=true;
const render=runInNewContext(ui.slice(ui.indexOf('function drillResultHtml('),ui.indexOf('function openStation(k,'))+';drillResultHtml',
 {...mastery,g,LAMP,esc:s=>s,getLang:()=> 'th',itemImg:()=>'<img src="img/item-food.webp" alt="">'});
const embed=src=>'data:image/webp;base64,'+readFileSync(src.split('?')[0]).toString('base64');
const bg=await loadImage('img/rooms-wide/th-sawan.webp');
const preview=createCanvas(1024,548),ctx=preview.getContext('2d');
ctx.drawImage(bg,0,0,1024,548);ctx.fillStyle='#18071a66';ctx.fillRect(0,0,1024,548);
function panel(x,y,w,h,bg,stroke){
 ctx.fillStyle=bg;ctx.strokeStyle=stroke;ctx.beginPath();ctx.roundRect(x,y,w,h,10);ctx.fill();ctx.stroke();
}
function line(text,x,y,size,color,align='center'){
 ctx.textAlign=align;ctx.fillStyle=color;ctx.font='bold '+size+'px Thon';ctx.fillText(text,x,y);
}
for(const name of ['after','lan','krajok','lokan','replay','failed']){
 const k=drills[name]?name:'sawan';g.save=()=>name!=='failed';
 const receipt=mastery.saveDrillWin(g,k);
 const html=render(k,receipt,true);
 const embedded=html.replace(/<img ([^>]+)>/g,'<img $1/>').replace(/src="([^"]+)"/g,(_,url)=>'src="'+embed(url)+'"');
 const background=embed('img/rooms-wide/th-'+(k==='lokan'?'lokan-ice-v2':k)+'.webp');
 const body='<div xmlns="http://www.w3.org/1999/xhtml" data-room="'+k+'" style="position:relative;width:100%;height:100%;background:center/cover url('+background+');font:16px var(--font-sans);color:var(--foreground)"><div class="mg-ov mg-train station-scene" id="mg-ov" style="--room-image:none"><div class="mg-head"><b>'+drills[k].name+'</b><button class="mg-x">✕ ปิด</button></div><div class="mg-stage">'+embedded+'</div></div></div>';
 for(const [w,h,label] of [[1024,548,name],...(name==='after'?[[390,310,'small']]:[])]){
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'"><style><![CDATA['+css.replace(/url\((?!data:)[^)]+\)/g,'none')+']]></style><foreignObject width="100%" height="100%">'+body+'</foreignObject></svg>';
 writeFileSync(out+'/RV2b-'+label+'.svg',svg);
 }
 if(name!=='after')continue;
 const images=[...html.matchAll(/<img[^>]*src="([^"?]+)/g)].map(m=>m[1]);
 const [glow,banner,icon]=await Promise.all(images.map(src=>loadImage(src)));
 const words=[...html.matchAll(/>([^<>]+)</g)].map(m=>m[1].trim()).filter(Boolean);
 console.log(words);
 panel(292,142,440,300,'#241521','#ca9b53');panel(296,146,432,292,'#321f29','#81603c');
 ctx.globalAlpha=.23;ctx.drawImage(glow,412,103,200,200);ctx.globalAlpha=1;
 ctx.drawImage(banner,342,155,340,76);line(words[0],512,200,23,'#ffe5ac');line(words[1],512,254,15,'#ffdfaa');
 panel(313,268,398,72,'#190f1a','#825530');ctx.drawImage(icon,326,282,44,44);
 line(words[2],382,300,16,'#fff3db','left');line(words[3],382,322,13,'#dfcbb6','left');line(words[4],692,314,30,'#ffdb85','right');
 ctx.fillStyle='#7a603a';ctx.fillRect(313,355,398,1);
 const gold=ctx.createLinearGradient(0,370,0,414);gold.addColorStop(0,'#ffe09b');gold.addColorStop(1,'#ba8341');
 panel(422,370,180,44,gold,'#e5c074');line(words[5],512,398,16,'#251509');
 writeFileSync(out+'/RV2b-canvas-preview.png',preview.toBuffer('image/png'));
}
