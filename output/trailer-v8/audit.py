"""Read-only audit of deliverables. No access to the capture cache needed."""
from paths import ROOT,OUT
from compare import extract
from PIL import Image
import hashlib,json,numpy as np
def similarity(img,ref):
 def gray(im):
  return np.asarray(im.convert('L').resize((96,54)),dtype='float32')[6:43,11:85].flatten()
 with Image.open(ROOT/'img'/ref) as art:
  return round(float(np.corrcoef(gray(img),gray(art))[0,1]),3)
for lang in ('TH','EN'):
 for d in (15,140):
  info=json.loads((OUT/f'{lang}-{d}s.json').read_text())
  name=info['file']
  movie=OUT/name
  assert hashlib.sha256(movie.read_bytes()).hexdigest()==info['sha256']
  seq=info['cuts']
  pos=0
  for r in seq:
   assert r['start']==pos
   pos+=r['n']
  assert pos==d*24==info['decodedFrames']
  assert info['framesByType']['G']>pos/2
  assert not any(x in str(info).lower() for x in ('orochi','susano','kusanagi','verdict-hold','verdict-skip'))
  assert all(v['decodedCorrelation']>.88 and f'-{lang.lower()}-' in v['file'] for v in info['voices'])
  v=info['ffprobe']['streams'][0]
  assert (v['width'],v['height'],v['r_frame_rate'])==(1920,1080,'24/1')
  assert all(r['source']==f"takes/{lang.lower()}/{r['key']}" for r in seq if not r.get('keep') and r['key'] not in ('EV2','EV16'))
  assert info['framesByType']['G']==(195 if d==15 else 1971 if lang=='EN' else 1976)
  if lang=='EN':
   assert all(r['checkedTextFrames']>0 for r in seq if r['source'].startswith('takes/'))
   with Image.open(OUT/f'contact-EN-{d}s.jpg') as pic:
    assert pic.size==(3200,390*(d//5))
    pic.verify()
  print(name,'digest, timing, voices and take paths verified')
  if d==15:continue
  shots={r['key']:r for r in seq}
  assert set('profile outfit dressed weapon blade talkdam questdam questnira minilan minifire fire flameCharge beam finalngiw EV2 EV16 punish combo follow'.split())<=shots.keys()
  assert sum(r['key']=='punish' for r in seq)==1
  assert [r['key'] for r in seq][11:13]==['select','punish']
  assert any('team-name-A' in v['file'] and v['shot']=='combo' for v in info['voices'])
  assert any(v['shot']=='punish' and v['end']>shots['punish']['start']/24 for v in info['voices'])
  assert shots['follow']['cutsceneFrames']==36
  targets={746+3:'verdict/th-judge.webp',1754:'story-th-04.webp',2392:'z1-events/cut-sita-phantom-ledger-th.webp',3182:'skills-v1/cyberhell/yama-teamJudgment-rush.webp',3196:'skills-v1/cyberhell/yama-teamJudgment-front.webp'}
  frames=extract(movie,targets)
  matches={i:similarity(frames[i],ref) for i,ref in targets.items()}
  print('Decoded frame similarity',matches,flush=True)
  assert min(matches.values())>.75
