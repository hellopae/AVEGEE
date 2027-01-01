import {registerGpuLossReset} from './gpu-budget.js';
// Volumetric light baked once. Per-frame work is two small blits, not a triangle fan or pixel readback.
let texture, warming;
registerGpuLossReset('sun-shafts',()=>{texture=undefined;warming=null;});   // T1c: blank after a GPU loss
export const SUN_SHAFTS=Object.freeze({width:384,height:512,peak:.24});
// Start during the border loading screen. Never run the full per-pixel
// pass in the first visible frame, or publish a pre-reset image.
export function warmSunShafts(){
 if(texture!==undefined || warming || typeof requestAnimationFrame!=='function')return;
 const job=warming=bakeShafts();
 const step=()=>{
  if(warming!==job)return;
  const result=job.next();
  if(result.done){texture=result.value;warming=null;}
  else requestAnimationFrame(step);
 };
 requestAnimationFrame(step);
}
function shaftTexture(){
 if(texture!==undefined)return texture;
 if(warming)return null;
 const job=bakeShafts();
 let result;
 do{result=job.next();}while(!result.done);
 return texture=result.value;
}
function* bakeShafts(){
 if(typeof document==='undefined')return null;
 const canvas=document.createElement('canvas');canvas.width=SUN_SHAFTS.width;canvas.height=SUN_SHAFTS.height;
 const ctx=canvas.getContext('2d'),image=ctx?.createImageData?.(canvas.width,canvas.height);if(!image?.data)return null;
 const d=image.data,W=canvas.width,H=canvas.height;
 // Accumulate one shaft at a time. Each row has constant spread and
 // falloff. Outside four spreads the contribution is below 4e-13.
 const shafts=[[.28,.022,.8],[.39,.045,1],[.55,.018,.6],[.72,.055,.75],[.86,.025,.45]];
 const row=new Float64Array(W);
 for(let y=0;y<H;y++){
  if(y && y%32===0)yield;
  const v=y/H;
  row.fill(0);
  for(const [start,width,power] of shafts){
   const centre=start-v*.24,spread=width*(.45+v*1.7);
   const left=Math.max(0,Math.floor((centre-4*spread)*W));
   const right=Math.min(W,Math.ceil((centre+4*spread)*W));
   for(let x=left;x<right;x++){
    const cross=(x/W-centre)/spread;
    row[x]+=Math.exp(-cross*cross*1.8)*power;
   }
  }
  const fade=Math.pow(Math.sin(Math.PI*v),.75),floor=Math.exp(-Math.pow((v-.84)/.1,2))*.2;
  for(let x=0;x<W;x++){
   const u=x/W,haze=.72+.14*Math.sin(v*19+u*13)+.09*Math.sin(u*83-v*47);
   const alpha=Math.min(1,row[x])*haze*(fade+floor)*SUN_SHAFTS.peak;
   const i=(y*W+x)*4;d[i]=255;d[i+1]=248;d[i+2]=211;d[i+3]=Math.round(Math.max(0,alpha)*255);
  }
 }
 ctx.putImageData(image,0,0);return canvas;
}
export function drawAsiaSunRays(ctx,view,time,{reduced=false,strength=1}={}){
 if(!view||view.w<=0||view.h<=0)return false;const art=shaftTexture();if(!art)return false;
 const t=reduced?0:time/1000,drift=Math.sin(t*.11)*view.w*.018;
 ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=strength*(.8+.08*Math.sin(t*.19));
 ctx.drawImage(art,view.x+drift,view.y,view.w,view.h);
 ctx.globalAlpha=strength*.20;ctx.drawImage(art,view.x+view.w*.045-drift*.4,view.y-view.h*.025,view.w*.94,view.h*1.04);
 ctx.restore();return true;
}
