"""Rebuild row 0 (scenery without the painted flame) of west room hearth atlases.
  ROOT=<worktree> python3 hearth-patches.py <outdir> room ...
Input: the first-pass atlas img/rooms-wide/west-<room>-hearths-v1.webp (row 0 rough patch + mask, row 1 lip). Run once per first-pass atlas.
Only real flame pixels are replaced; posts, walls and floor stay the original painting; embers stay inside the bowl; the cleaned lip is merged in.
"""
import sys,numpy as np,cv2
from PIL import Image
import sys,re,os
from PIL import Image,ImageDraw
W=os.environ['ROOT'].rstrip('/')+'/'
s=open(W+'src/route-blockout/room-flames.js').read();s=s[s.index('const westHearths'):]
import json,subprocess
js=s[:s.index('\n};')+3].replace('const westHearths=','console.log(JSON.stringify(')[:-2]+'}));'
H=json.loads(subprocess.check_output(['node','-e',js]))
BG={k:f'img/rooms-wide/west-{k}-v1.webp' for k in H}
import glob
for k,v in H.items():
    c=[f for f in glob.glob(W+f'img/rooms-wide/west-{k}*.webp') if Image.open(f).size[0]==(1714 if k=="krajok" else 1716) and Image.open(f).convert('RGBA').getchannel('A').getextrema()[0]==255]
    BG[k]=[W+'img/food-art/interior.webp'] if k=='canteen' else [W+'img/tea-west-recovery.webp'] if k=='tea' else c

S=sys.argv[1].rstrip('/')+'/'
def fill(img,mask):
    # membrane: colours flow in from the border of the hole, no streaks
    a=img.astype(np.float32);hole=mask>0
    known=~hole;acc=a*known[...,None];w=known.astype(np.float32)
    lv=[(acc,w)]
    while min(lv[-1][1].shape)>2:
        A,B=lv[-1];lv.append((cv2.pyrDown(A),cv2.pyrDown(B)))
    est=lv[-1][0]/np.maximum(lv[-1][1],1e-6)[...,None]
    for A,B in reversed(lv[:-1]):
        up=cv2.resize(est,(B.shape[1],B.shape[0]),interpolation=cv2.INTER_LINEAR);k=np.clip(B,0,1)[...,None]
        est=np.where(B[...,None]>1e-3,A/np.maximum(B,1e-6)[...,None]*k+up*(1-k),up)
    out=np.where(hole[...,None],est,a)
    for _ in range(300):
        b=cv2.blur(out,(3,3));out=np.where(hole[...,None],b,a)
    return out
for k in sys.argv[2:]:
    o=np.array(Image.open(BG[k][0]).convert('RGB')).astype(int);f=W+f'img/rooms-wide/west-{k}-hearths-v1.webp'
    at=np.array(Image.open(f).convert('RGBA'));w,h,an=H[k]['tile'];P=H[k]['points'];rep=[]
    for i,p in enumerate(P):
        if k=='krata' and i<4: continue            # closed hearth mouths are fine
        x,y=int(p[0]-w/2),int(p[1]-an);cr=np.zeros((h,w,3),int);y0,x0=max(0,-y),max(0,-x)
        c=o[y+y0:y+h,x+x0:x+w];cr[y0:y0+c.shape[0],x0:x0+c.shape[1]]=c
        t=at[:h,i*w:i*w+w];M=t[...,3]>0
        R,G,B=cr[...,0],cr[...,1],cr[...,2];cold=len(p)>6 and p[6]
        if cold: fl=(B>170)&(G>120)&(B-R>40)|((R+G+B)>600)
        else: fl=((R>205)&(R-B>100))|((R>235)&(G>205))|((R>165)&(R-B>112)&(R-G>58))
        fl&=M
        # keep the blob joined to the fire itself; loose sparks go too, painted warm wood does not
        n,lab,st,_=cv2.connectedComponentsWithStats(cv2.dilate(fl.astype(np.uint8),np.ones((3,3))),connectivity=8)
        yy,xx=np.mgrid[:h,:w];seed=(np.abs(xx-w/2)<w*.16)&(yy<an+2)&(yy>an-26)&fl
        keep=np.isin(lab,[l for l in np.unique(lab[seed]) if l])
        spark=np.zeros_like(keep)
        for l in range(1,n):
            if st[l][4]<40 and abs(st[l][0]+st[l][2]/2-w/2)<w*.3 and st[l][1]<an: spark|=lab==l
        m=cv2.dilate(((keep|spark)).astype(np.uint8),np.ones((3,3)))
        m[~cv2.dilate(M.astype(np.uint8),np.ones((3,3))).astype(bool)]=0
        r=fill(cr,m)
        # inside the bowl keep the warm embers; the air above the far rim gets the scenery colours
        old=t[...,:3].astype(float);edge=an-.5*p[2];k2=np.clip((yy-edge+2)/4,0,1)[...,None]*M[...,None]*np.clip((p[2]*1.25-np.abs(xx-w/2))/3,0,1)[...,None]
        r=r*(1-k2)+old*k2
        a=cv2.GaussianBlur(m.astype(np.float32),(3,3),0);a=np.maximum(a,m)
        a=np.maximum(a,(k2[...,0]>0)*(t[...,3]/255.))
        lip=at[h:2*h,i*w:i*w+w];on=lip[...,3]>0          # the cleaned lip belongs to the scenery too
        r=np.where(on[...,None],lip[...,:3],r);a=np.where(on,1,a)
        t[...,:3]=np.clip(r,0,255);t[...,3]=(a*255).astype(np.uint8);t[t[...,3]==0]=0;at[:h,i*w:i*w+w]=t
    Image.fromarray(at).save(S+f'west-{k}-hearths-v1.webp',lossless=True,exact=True,quality=100,method=6);print(k,at.shape)
