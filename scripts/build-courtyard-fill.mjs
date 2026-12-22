// Run from repo root with libwebp's dwebp and cwebp. Only synthesize the
// thin band that the moving camera can reveal. Keep courtyard.webp intact.
import {execFileSync} from 'node:child_process';
import {baked} from '../src/route-blockout/courtyard-baked.js';
import {courtyardFaces} from '../src/route-blockout/courtyard-depth.js';

const dir='img/frontier-courtyards/th/';
const [,,w,h]=baked.bounds;
const options={maxBuffer:8*1024*1024};
const pam=execFileSync('dwebp',[dir+'courtyard.webp','-quiet','-pam','-o','-'],options);
const offset=pam.indexOf('ENDHDR\n')+7;
const pixels=pam.subarray(offset);
if(pixels.length!==w*h*4)throw Error('unexpected courtyard dimensions');
const result=Buffer.alloc(pam.length);
pam.copy(result,0,0,offset);
const plate=result.subarray(offset);
const mask=new Uint8Array(w*h);
for(const {outline} of courtyardFaces(baked)){
  // Even-odd scan conversion at texel centres.
  for(let y=.5;y<h;y++){
    const xs=[];
    for(let i=0,j=outline.length-2;i<outline.length;j=i,i+=2){
      const a=outline[i+1],b=outline[j+1];
      if((a>y)!==(b>y))xs.push(outline[i]+(outline[j]-outline[i])*(y-a)/(b-a));
    }
    xs.sort((a,b)=>a-b);
    for(let k=0;k<xs.length;k+=2){
      const start=Math.floor(y)*w;
      mask.fill(1,start+Math.round(xs[k]),start+Math.round(xs[k+1]));
    }
  }
}

// Propagate several neighbouring texels inward, keeping the ground and
// sky on their own sides of the contour. A diagonal counts as one step.
// 24 covers the sum of the largest foreground and backdrop excursions.
const adjacent=[-w-1,-w,-w+1,-1,1,w-1,w,w+1];
const inside=mask.slice();
const seeds=new Int32Array(w*h);
for(let ring=1;ring<=24;ring++){
  const next=[];
  for(let i=0;i<mask.length;i++){
    if(!mask[i])continue;
    let n=0,r=0,g=0,b=0,nearest=Infinity;
    for(const step of adjacent){
      const j=i+step;
      if(mask[j]!==0)continue;
      const src=plate[j*4+3]?plate:pixels;
      const seed=inside[j]?seeds[j]:j;
      const d=(seed%w-i%w)**2+(Math.floor(seed/w)-Math.floor(i/w))**2;
      if(d<nearest){nearest=d;seeds[i]=seed;}
      const weight=Math.abs(step)===w||Math.abs(step)===1?2:1;
      n+=weight;
      r+=src[4*j]*weight;g+=src[4*j+1]*weight;b+=src[4*j+2]*weight;
    }
    if(n){
      next.push(i);
      plate[4*i]=Math.round(r/n);plate[4*i+1]=Math.round(g/n);
      plate[4*i+2]=Math.round(b/n);plate[4*i+3]=255;
    }
  }
  for(const i of next)mask[i]=0;
}
// Recover surface grain from just beyond the nearest outline. On the
// portal jambs, follow the tree line horizontally into the opening.
for(let i=0;i<seeds.length;i++){
  if(!plate[4*i+3])continue;
  const x=i%w,y=Math.floor(i/w);
  let sample=2*seeds[i]-i;
  const portal=y>=55&&y<=119&&x>750&&x<895;
  const sky=y>=21&&y<55&&x>788&&x<857;
  if(sky)sample=(45+Math.floor(y/6)%6)*w+822+Math.round((x-822)*.4);
  else if(portal)sample=y*w+(x<822?1549:1737)-x;
  if(sample<0||sample>=inside.length||inside[sample])continue;
  const weight=sky?1:portal?.94:.52;
  for(let k=0;k<3;k++)plate[4*i+k]=Math.round(
    plate[4*i+k]*(1-weight)+pixels[sample*4+k]*weight);
}
execFileSync('cwebp',['-quiet','-q','94','-m','6','-o',dir+'px1-fill.webp','--','-'],
  {...options,input:result});
