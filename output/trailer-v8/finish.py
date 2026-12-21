"""Mux, decode every video and audio frame, correlate the actual decoded vocals with source PCM."""
from mix8 import *
import hashlib,collections,re

def finish(d,lang):
 stem=f'{lang}-{d}'
 seq=json.loads(Path(f'work/{stem}-0.json').read_text())
 cues=json.loads(Path(f'work/{stem}-audio.json').read_text())
 movie=OUT/f'AVEGEE-V8-{lang.upper()}-{d}s.mp4'
 if movie.exists():
  size=sp.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=width,height','-of','csv=p=0',movie],text=True).strip()
  if size=='1280,720':
   backup=OUT/'old-720p'/movie.name
   backup.parent.mkdir(exist_ok=True)
   if backup.exists():raise FileExistsError(backup)
   movie.rename(backup)
 sp.run(['ffmpeg','-v','error','-xerror','-y','-i',f'work/{stem}-0.mp4','-i',f'work/{stem}.wav','-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','256k','-movflags','+faststart',movie],check=True)
 meta=json.loads(sp.check_output(['ffprobe','-v','error','-show_entries','format=duration,size:stream=codec_name,width,height,pix_fmt,r_frame_rate,nb_frames,sample_rate,channels,duration,start_time','-of','json',movie]))
 v,a=meta['streams']
 assert v['codec_name']=='h264' and (v['width'],v['height'])==(W,H) and v['r_frame_rate']=='24/1'
 assert a['codec_name']=='aac' and a['channels']==2 and a['sample_rate']=='48000'
 assert all(abs(float(m['duration'])-d)<.001 for m in (meta['format'],v,a))
 assert int(v['nb_frames'])==24*d
 print('Decoding',movie.name,flush=True)
 # Both streams in one strict pass. Count presentation timestamps from decoded YUV.
 cmd=['ffmpeg','-v','error','-xerror','-err_detect','explode','-threads','5','-i',movie,'-map','0:v','-fps_mode','passthrough','-f','framemd5','-','-map','0:a','-ac','1','-f','f32le','-y',f'work/{stem}.pcm']
 frames=sp.check_output(cmd,text=True).splitlines()
 assert any(x.startswith('#tb 0: 1/24') for x in frames)
 pts=[int(line.split(',')[2]) for line in frames if not line.startswith('#')]
 assert pts==list(range(24*d))
 decoded=np.fromfile(f'work/{stem}.pcm',np.float32)
 assert 0<=len(decoded)-d*R<1024
 for cue in cues['voices']:
  assert f'-{lang}-' in cue['file']
  x=pcm(ROOT/'audio/voice'/cue['file'])[:,0]
  i=round(cue['start']*R)
  z=decoded[i:i+len(x)]
  corr=float(np.corrcoef(x,z)[0,1])
  cue['decodedCorrelation']=round(corr,4)
  assert corr>.88,(cue,corr)
 types=''.join(r['types'] for r in seq)
 counts=collections.Counter(types)
 assert len(types)==d*24 and counts['G']>d*12
 for r in seq:
  assert r['types']==classify(r)
  r['cutsceneFrames']=r.pop('types').count('C')
  if r.get('keep'):assert r['key'] in ('1','2','3','intro-panel-03-v2','lampV2','z4-events/cut-col-gate','end')
  if r.get('keep') and not r['source'].endswith('.mp4'):r['rebuilt']=True
  if r['source'].startswith('takes/'):
   assert r['source']==f"takes/{lang}/{r['key']}"
   if lang=='en':
    observations=Path(f"work/{r['key']}.jsonl").read_text().splitlines()
    assert len(observations)>r['b'],r['key']
    for i in set(nums(r)):
     assert not re.search('[ก-๛]',observations[i]),(r['key'],i,observations[i])
    r['checkedTextFrames']=len(set(nums(r)))
   log=Path(r['source'])/'log.json'
   if log.exists():
    data=json.loads(log.read_text())
    assert not any(data[i]['cls'] and not data[i]['card'] for i in nums(r)),r
 if d==140:
  assert next(r for r in seq if r['key']=='follow')['cutsceneFrames']==36
  assert next(r for r in seq if r['key']=='punish')['start']==746
 digest=hashlib.sha256(movie.read_bytes()).hexdigest()
 report=dict(file=movie.name,capture=dict(viewport=[W,H],deviceScaleFactor=1,language=lang),
  scoreSource=('V7' if Path('source/work/score7.wav' if d==140 else 'source/quick.wav').exists() else 'game music with reconstructed opening and ending'),sha256=digest,ffprobe=meta,decodedFrames=len(pts),decodedMonoSamples=len(decoded),framesByType=counts,**cues,cuts=seq)
 (OUT/f'{lang.upper()}-{d}s.json').write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
 print(movie.name,counts,min(v['decodedCorrelation'] for v in cues['voices']),digest,flush=True)
if __name__=='__main__':
 for dur in [15,140]:
  for language in ['th','en']:finish(dur,language)
