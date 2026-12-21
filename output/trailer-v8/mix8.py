"""Re-time V7 accents to the captured contacts. All voice clips are from this build."""
from render import *
import scipy.signal as sg
from scipy.io.wavfile import read,write
R=48000
def pcm(path,channels=1,extra=(),fx=()):
 return np.frombuffer(sp.check_output(['ffmpeg','-v','error',*extra,'-i',path,*fx,'-ar','48000','-ac',str(channels),'-f','f32le','-']),np.float32).reshape(-1,channels)
def music(d):
 # Preserve the approved opening, including the frame 450 music change, and the logo sting.
 score=Path('source/work/score7.wav' if d==140 else 'source/quick.wav')
 if score.exists():
  rate,orig=read(score)
  assert rate==R and len(orig)==d*R
  y=orig.astype(np.float32)/32768
 else:
  # No V7 score in a clean worktree. Fill just the bookends with game music.
  title=pcm(ROOT/'audio/bgm-title.mp3',2)
  y=np.zeros((d*R,2),np.float32)
  intro=int((20.25 if d==140 else 2.55)*R)
  end=int((5.25 if d==140 else 2.55)*R)
  title=title*(.094/title.std())
  y[:intro]=title[:intro]
  y[-end:]=title[-end:]
  y[-R:]*=np.linspace(1,0,R)[:,None]
 offset=20 if d==140 else 2.5
 end=135 if d==140 else 12.5
 raw=pcm(ROOT/'audio/bgm-battle.mp3',2,['-ss','9.75'],['-af','atempo=1.0588235294117647','-t','116'])
 if d==15:raw=raw[round(53.75*R):]
 j,k=round(offset*R),round(end*R)
 bed=raw[:k-j]
 power=(bed**2).mean(axis=1).reshape(-1,4800).mean(axis=1)
 level=np.sqrt(np.convolve(np.pad(power,(17,17),mode='edge'),np.hanning(35)/17,'valid'))
 bed=bed*np.interp(np.arange(len(bed))/4800,np.arange(len(level))+.5,.104/np.maximum(.03,level))[:,None]
 # Crossfade into the same tempo and source time as V7, clearing the old hits.
 ramp=np.ones(len(bed),np.float32)
 n=12000 if d==140 else 1900
 ramp[:n]=np.linspace(0,1,n);ramp[-n:]=np.linspace(1,0,n)
 y[j:k]+=ramp[:,None]*(bed-y[j:k])
 return y
def accents(y,seq):
 rng=np.random.default_rng(41)
 def put(s,x):
  i=round(s*R);n=min(len(y)-i,len(x))
  y[i:i+n]+=x[:n,None]
 def hit(s,v):
  t=np.arange(round(1.25*R))/R
  put(s,v*np.sin(6.283*(48*t-2.2*np.exp(-32*t)))*np.exp(-4*t)*np.sin(np.minimum(t/.003,1)*np.pi/2)**2)
 def wind(s,d,v,f):
  t=np.arange(round(d*R))/R
  x=sg.sosfilt(sg.butter(2,[150,f],fs=R,btype='band',output='sos'),rng.normal(size=len(t)))
  put(s,x/x.std()*v*np.sin(np.pi*(t/d)**2)**2)
 def bell(s,f,v):
  t=np.arange(2*R)/R
  x=sum(np.sin(6.283*f*k*t)*np.exp(-t*k*1.5)/k for k in [1,2.01,2.76,4.1])
  put(s,v*x*np.minimum(1,t*180))
 def impact(s,v):
  wind(s-.24,.25,.047,2650);hit(s,v);wind(s,.2,.063,4210);bell(s,293.66,.035)
 hits={}
 for r in seq:
  k=r['key'];t=r['start']/24
  if k in ('1','2','3','intro-panel-03-v2','hearing','end'):continue
  if k in ('outfit','weapon','questdam','questnira'):
   bell(t+nums(r).index(1)/24,740,.07)
  if k.startswith(('case','town','hike','final')) or k in ('EV2','EV16','talkdam','profile','minilan','minifire','beam'):
   wind(t-.26,.29,.033,1800)
  if k in ('beam','punish','lampV2','EV16','EV2','z4-events/cut-col-gate'):
   hit(t,.23);bell(t,330,.075)
  if k=='beam':bell(t+.71,880,.06)
  if k=='lampV2':
   for i,f in enumerate([440,659,880,1318]):bell(t+i*.085,f,.06)
  if k.startswith(('guard','team','col','move')) or k in ('spear','combo','follow','blade','fire','flameCharge'):
   if k!='follow':wind(t-.24,.27,.038,1950);hit(t,.15)
   for j,offset in enumerate(r['impacts']):
    frame=r['start']+offset
    hits.setdefault(k,[]).append(frame)
    impact(frame/24,.47 if k=='follow' else .28 if j==0 else .17)
 return hits

def mix(d,lang,base):
 seq=[setup(d,lang,r) for r in edit(d)]
 y=base.copy();hits=accents(y,seq)
 at={r['key']:r['start'] for r in seq}
 gain=np.ones(len(y),np.float32);voc=np.zeros(len(y),np.float32)
 voices=[]
 def line(key,offset,name,actor='yama'):
  path=ROOT/f'audio/voice/{actor}-{lang}-{name}.mp3'
  x=pcm(path)[:,0]
  a=(at[key]+offset)*2000;b=a+len(x)
  assert not np.any(voc[a:b]),name
  # Level against active 20ms blocks, retain all leading and trailing consonants.
  rms=np.sqrt(np.mean(x[:len(x)//960*960].reshape(-1,960)**2,axis=1))
  scale=min(.82/max(abs(x)),.17/np.sqrt(np.mean(rms[rms>.016]**2)))
  voc[a:b]=x*scale
  env=np.interp(np.arange(-7200,len(x)+14400),[-7200,0,len(x),len(x)+14400],[1,.235,.235,1])
  gain[a-7200:b+14400]=np.minimum(gain[a-7200:b+14400],env)
  voices.append(dict(shot=key,file=path.name,start=a/R,end=b/R))
 if d==140:
  if lang=='th':line('punish',-11,'verdict-punish')
  else:
   line('punish',-22,'team-finish-B')
   line('punish',5,'team-finish-A')
  line('blade',11,'attack-A')
  line('fire',0,'fire-A')
  line('teamth',5,'copperInferno','skill')
  line('movehanuman',3,'hanuman','skill')
  line('movemusashi',3,'musashi','skill')
  line('combo',0,'team-name-A')
  line('combo',43,'team-start-A')
  line('follow',1,'team-finish-B' if lang=='en' else 'team-finish-A')
 else:line('blade',5,'attack-A')
 line('movewukong',1,'wukong','skill')
 y*=gain[:,None]
 for v in voices:
  a,b=round(v['start']*R),round(v['end']*R)
  v['voiceOverBedDb']=round(float(20*np.log10(voc[a:b].std()/y[a:b].std())),2)
 y+=voc[:,None]
 # Soft knee above -3 dBFS. Leave headroom for AAC reconstruction.
 mag=np.abs(y)
 y=np.sign(y)*(.69+.20*np.tanh((np.maximum(mag,.69)-.69)/.20)-(np.maximum(.69-mag,0)))
 write(f'work/{lang}-{d}.wav',R,(y*32767).astype('int16'))
 Path(f'work/{lang}-{d}-audio.json').write_text(json.dumps(dict(voices=sorted(voices,key=lambda s:s['start']),hits=hits),indent=2))
 print(lang,d,hits,[(s['file'],s['voiceOverBedDb']) for s in voices],flush=True)
if __name__=='__main__':
 for d in (15,140):
  base=music(d)
  for lang in ['th','en']:mix(d,lang,base)
