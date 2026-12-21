window.bounds=(sel)=>{
 let el=document.querySelector(sel)
 if(!el)return null
 let a=[...el.querySelectorAll('canvas.combat-pose-atlas,img:not(.fx)')].find(x=>x.getBoundingClientRect().width&&+getComputedStyle(x).opacity>0)
 if(!a)return null
 let rect=a.getBoundingClientRect(),w=a.naturalWidth||a.width,h=a.naturalHeight||a.height
 if(!a.getContext){let c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(a,0,0);a=c}
 let d=a.getContext('2d').getImageData(0,0,w,h).data,l=w,r=0,t=h,b=0
 for(let i=3;i<d.length;i+=4)if(d[i]>40){let x=(i>>2)%w,y=Math.floor((i>>2)/w);l=Math.min(l,x);r=Math.max(r,x+1);t=Math.min(t,y);b=Math.max(b,y+1)}
 if(!r)return null
 return {id:el.dataset.crewPick||el.dataset.foeId,phase:el.dataset.dashPhase,mode:el.dataset.poseMode,frame:el.dataset.poseFrame,l:Math.round(rect.left+rect.width*l/w),r:Math.round(rect.left+rect.width*r/w),height:Math.round((b-t)*rect.height/h),width:Math.round(rect.width*(r-l)/w)}
}
void 0
