"""Decode the shipped assets independently, check registration, and build review copies."""
from pathlib import Path
from shutil import copyfile
from PIL import Image, ImageDraw, ImageFont, ImageSequence
import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
ART = ROOT / 'img/yama-animation-v1/th'
REVIEW = ROOT / 'output/review' / HERE.name
REVIEW.mkdir(parents=True, exist_ok=True)
NAMES = ('think','scratch','point','thumbsUp','doze')
GRAY = '#888888'
DARK = '#20212a'
GOLD = '#ffce75'
idle = Image.open(ART/'book-idle.webp').convert('RGBA').crop((0,0,320,480))
ref = np.asarray(idle)
rows = {}
times = [600,300,300,300,300,600]


def measure(im):
    a = np.asarray(im)
    y,x = np.where(a[:,:,3]>8)
    bottom = int(y.max()+1)
    top = int(y.min())
    feet = []
    for side,x0 in [(a[:,0:160],0),(a[:,160:],160)]:
        j,i = np.where(side[:,:,3]>8)
        feet.append((round(float(i[j==j.max()].mean()+x0),1),int(j.max()+1)))
    # Count new pale pixels on the outside contour, excluding enclosed regions.
    alpha = im.getchannel('A').copy()
    ImageDraw.floodfill(alpha,(0,0),255,thresh=8)
    exterior = (np.asarray(alpha)==255)&(a[:,:,3]<=8)
    rim = np.logical_or.reduce([np.roll(exterior,k,axis=dim)
                                for k in [-1,1] for dim in (0,1)])
    assert not (rim & (a[:,:,3]>8) & (a[:,:,:3].min(axis=2)>=220)).any()
    return feet,top,bottom-top,im.getbbox()


def font(size):
    path = Path('/System/Library/Fonts/Supplemental/Arial Bold.ttf')
    return ImageFont.truetype(str(path),size) if path.is_file() else ImageFont.load_default(size)


def label(canvas,x,y,text,pt=18,color='white',anchor='lm'):
    ImageDraw.Draw(canvas).text((x,y),text,font=font(pt),fill=color,anchor=anchor)


def publish(im,name):
    im.save(HERE/name)
    mirror(name)


def mirror(name):
    copyfile(HERE/name, REVIEW/name)
    assert (REVIEW/name).read_bytes()==(HERE/name).read_bytes()


def make_loop(name,frames):
    # One palette per pose to prevent color shifts on the static costume.
    rgb=[]
    for frame in [idle,*frames,idle]:
        base = Image.new('RGB',(320,480),GRAY)
        base.paste(frame,mask=frame)
        rgb.append(base)
    strip = Image.new('RGB',(320*6,480))
    for k,im in enumerate(rgb):
        strip.paste(im,(320*k,0))
    palette = strip.quantize(colors=256)
    seq=[im.quantize(palette=palette,dither=Image.Dither.NONE) for im in rgb]
    file=name+'.gif'
    seq[0].save(HERE/file,save_all=True,append_images=seq[1:],duration=times,
                disposal=1,loop=0,optimize=False)
    gif=Image.open(HERE/file)
    assert gif.size==(320,480) and gif.n_frames==6 and gif.info['loop']==0
    for k,frame in enumerate(ImageSequence.Iterator(gif)):
        assert frame.info['duration']==times[k]
        assert frame.convert('RGB').tobytes()==seq[k].convert('RGB').tobytes()
    mirror(file)


assert {f.name for f in ART.glob('trial-*.webp')}=={f'trial-{n}.webp' for n in NAMES}
measurements=[('book-idle',0,*measure(idle))]
for n in NAMES:
    row=Image.open(ART/f'trial-{n}.webp')
    assert row.format=='WEBP' and row.size==(1280,480) and row.mode=='RGBA' and row.n_frames==1
    frames=[row.crop((320*i,0,320*(i+1),480)) for i in range(4)]
    assert len({frame.tobytes() for frame in frames})==4
    for k,im in enumerate(frames):
        feet,top,height,box=measure(im)
        assert feet==measurements[0][2]
        # No visible pixels (the game's threshold) outside the fitted TH canvas.
        a8 = np.asarray(im)[:,:,3]>8
        assert not a8[:120].any()
        assert not a8[:,313:].any()
        assert min(box[0],box[1],320-box[2],480-box[3])>=20
        a=np.asarray(im)
        assert np.array_equal(a[390:],ref[390:])  # lower robe and both feet
        assert np.array_equal(a[328:352,120:150],ref[328:352,120:150])  # book/grip
        if n!='doze':
            assert (top,height)==(120,320)
            assert np.array_equal(a[:200],ref[:200])
        measurements.append((n,k,feet,top,height,box))
    rows[n]=frames
    make_loop(n,frames)
    print(n, '• 4 distinct frames, registered feet & book, clear margins, GIF verified')

# Native pixels. Uniform display crop keeps the same origin for all five columns.
W,H=264,352
sheet=Image.new('RGB',(5*W,112+5*(H+38)),DARK)
label(sheet,24,32,'YAMA   /   TH',27,GOLD)
label(sheet,sheet.width-24,32,'TRIAL     •     4 × 300 ms     /     1.2 s',18,anchor='rm')
for i,title in enumerate(['BOOK-IDLE    0','0    ENTER','1    HOLD','2    HOLD','3    RETURN']):
    label(sheet,i*W+112,85,title,17,GOLD if not i else 'white','mm')
for j,(n,frames) in enumerate(rows.items()):
    y=112+j*(H+38)
    label(sheet,22,y+19,f'0{j+1}',15,GOLD)
    label(sheet,62,y+19,n,20)
    for i,im in enumerate([idle,*frames]):
        cell=Image.new('RGB',(W,H),GRAY)
        cell.paste(im,(-46,-104),im)
        sheet.paste(cell,(i*W,y+38))
publish(sheet,'sheet.png')

# Simulate the game's fitted canvas and .88 scaling at two CSS image heights.
bg=Image.open(ROOT/'img/BG-Turn-Base.webp').convert('RGB')
preview=Image.new('RGB',(6*196,520),DARK)
for i,n in enumerate(['book-idle',*NAMES]):
    label(preview,i*196+98,24,n,18,GOLD,'mm')
    frame=idle if not i else rows[n][2]
    for y,h in [(86,97),(283,176)]:
        tile=bg.crop((90,260,482,260+(h+44)*2)).resize((196,h+44))
        fit=frame.crop((-7,120,313,440)).resize((h,h),Image.Resampling.LANCZOS)
        tile.paste(fit,((196-h)//2,20),fit)
        preview.paste(tile,(i*196,y))
for y,txt in [(65,'110 px  ×  0.88     /     97 px'),(262,'200 px  ×  0.88     /     176 px')]:
    label(preview,16,y,txt,16)
publish(preview,'scale.png')

lines=['| Pose | Frame | Left foot (x, y) | Right foot (x, y) | Δ feet | Crown y | Height | Alpha bounds |',
       '|---|---:|---|---|---:|---:|---:|---|']
for n,k,feet,top,h,b in measurements:
    lines.append(f'| {n} | {k} | {feet[0]} | {feet[1]} | 0 | {top} | {h} | {b} |')
notes=HERE/'NOTES.md'
if notes.exists():
    prefix=notes.read_text().split('<!-- measurements -->')[0]
    notes.write_text(prefix+'<!-- measurements -->\n\n'+'\n'.join(lines)+'\n')
print('20 frames • feet Δ 0 px • minimum margin',
      min(min(l,t,320-r,480-b) for *_,(l,t,r,b) in measurements),'px')
