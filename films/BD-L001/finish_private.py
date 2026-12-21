"""BD-L001 private review master. Reuse verified render release; never publish."""
import json, pathlib, subprocess, sys, time, re, shutil, hashlib, textwrap
import numpy as np
import soundfile as sf
from scipy.ndimage import uniform_filter1d
from scipy.signal import butter,sosfilt
from PIL import Image
R=pathlib.Path(__file__).resolve().parents[2]; O=pathlib.Path(sys.argv[1]).resolve(); O.mkdir(parents=True,exist_ok=True)
SEG=pathlib.Path(sys.argv[2]).resolve(); T=json.loads((R/'films/BD-L001/timeline.json').read_text()); L=json.loads((R/'films/BD-L001/lines.json').read_text())
sys.path.insert(0,str(R/'engine/cine3d/tools'));from ocean_audio import cue
def run(*args): subprocess.run(list(map(str,args)),check=True)
def probe(p): return json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(p)]))
def ff(*args): run('ffmpeg','-y','-hide_banner','-loglevel','error',*args)
def measure(p):
 x=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',str(p),'-map','0:a','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True,check=True).stderr
 return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',x)[-1]),float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS',x)[-1])
start=time.monotonic(); sr=48000; N=round(T['total']*sr); voice=np.zeros(N,np.float32); records=[]
for k,v in T['segments'].items():
 p=SEG/f'{k}.mp4'; s=probe(p); vs=next(x for x in s['streams'] if x['codec_type']=='video'); assert (vs['width'],vs['height'],vs['r_frame_rate'])==(1920,1080,'30/1'),vs; assert abs(float(s['format']['duration'])-(v['t1']-v['t0']))<.25,(k,s['format']['duration'],v)
print('Existing rendered segments verified, resolution/fps/duration',flush=True)
# exact voice model, synthesize each line; maintain original times with atempo only if needed, no truncation.
from vieneu import Vieneu
m=Vieneu(mode='v3turbo',device='cpu',backend='onnx',threads=2)
preset=m.get_preset_voice('Thiện Minh'); assert m.sample_rate==sr
V=O/'voice_tmp'; V.mkdir(exist_ok=True)
for i,l in enumerate(T['lines']):
 assert l['id']==f'l{i:02d}'
 y=np.asarray(m.infer(L['lines'][i]['vo'],voice=preset),dtype=np.float32).reshape(-1)
 assert np.isfinite(y).all() and len(y)>sr*.2 and np.abs(y).max()>.001
 raw=len(y)/sr; target=l['dur']; tempo=raw/target
 # Maintain measured natural speed when close. For significant differences, force matched timeline without clipping.
 if abs(raw-target)>.08:
  src=V/'raw.wav'; dst=V/'fit.wav'; sf.write(src,y,sr,subtype='PCM_16')
  tempo=max(.5,min(2.,tempo)); ff('-i',src,'-af',f'atempo={tempo:.8f}',dst); y,fs=sf.read(dst,dtype='float32'); assert fs==sr
 assert len(y)/sr<=target+1.45,(i,raw,target,tempo,len(y)/sr)
 ix=round(l['t']*sr); voice[ix:ix+len(y)]+=y
 records.append(dict(id=l['id'],start=l['t'],end=l['t']+len(y)/sr,raw=raw,tempo=tempo,text=l['sub']))
 print('voice',i+1,'/',len(T['lines']),round(raw,2),flush=True)
voice*=.50/max(np.max(np.abs(voice)),1e-6)
shutil.rmtree(V)
# original synthetic audio: shorter cue tiles, crossfades/timed chapter effects.
amb=np.zeros(N,np.float32); pad=np.zeros(N,np.float32)
def place(a,y,t,g):
 i=round(t*sr); j=min(N,i+len(y)); a[i:j]+=y[:j-i]*g
for seg,ts in T['segments'].items():
 for name,g in [('underwater_rumble',.045),('bubble_drift' if seg=='B' else 'suspense_drone',.018)]:
  at=ts['t0']
  while at<ts['t1']:
   dur=min(22.,ts['t1']-at+1)
   if dur<=0: break
   y=cue(name,dur,sr); y*=np.minimum(1,np.arange(len(y),dtype=np.float32)/(sr*.8))*np.minimum(1,np.arange(len(y)-1,-1,-1,dtype=np.float32)/(sr*.9))
   place(amb,y,at,g);at+=20.
for c in T['chapters'][1:]:
 place(amb,cue('sonar_ping',2.2,sr),c['t0']+.18,.026)
for l in T['lines']:
 if l['sub'].startswith('Khi một con mồi'):
  place(amb,cue('reveal_sting',2.8,sr),l['t']+1,.07);break
chords=[(110,130.81,164.81),(87.31,110,130.81),(65.405,98,130.81),(98,123.47,146.83)]
for k,at in enumerate(range(0,int(T['total']),12)):
 n=min(round(15*sr),N-at*sr);t=np.arange(n,dtype=np.float32)/sr
 env=np.minimum(1,t/2.5)*np.minimum(1,(t[-1]-t)/2.5)
 y=sum(np.sin(2*np.pi*f*t)*.4+np.sin(2*np.pi*f*1.003*t+.9)*.23 for f in chords[k%4])*env
 place(pad,y,at,.022)
env=uniform_filter1d(np.abs(voice),size=12000); duck=uniform_filter1d(np.where(env>.01,.32,1.).astype(np.float32),size=19200)
left=voice+(amb+pad*duck); right=voice+(np.roll(amb,420)+pad*duck)*.95
mix=np.stack((left,right),axis=1); mix[:sr//2]*=np.linspace(0,1,sr//2)[:,None]; mix[-sr*2:]*=np.linspace(1,0,sr*2)[:,None]
sf.write(O/'mix.wav',mix,sr,subtype='PCM_24');del mix,voice,amb,pad,left,right,env,duck
def stamp(sec):
 ms=round(sec*1000);h,ms=divmod(ms,3600000);m,ms=divmod(ms,60000);s,ms=divmod(ms,1000);return f'{h:02}:{m:02}:{s:02},{ms:03}'
cues=[]
for l in records:
 parts=textwrap.wrap(l['text'],width=41,break_long_words=False,break_on_hyphens=False); groups=['\n'.join(parts[j:j+2]) for j in range(0,len(parts),2)]
 pos=l['start']; span=l['end']-pos; weights=[len(x.replace('\n',' ')) for x in groups]
 for g,w in zip(groups,weights):
  end=pos+span*w/sum(weights);cues.append((pos,end,g));pos=end
(O/'01-BD-L001.vi.srt').write_text('\n'.join(f'{j}\n{stamp(a)} --> {stamp(b)}\n{x}\n' for j,(a,b,x) in enumerate(cues,1)),encoding='utf-8')
(O/'voice_timing.json').write_text(json.dumps(records,ensure_ascii=False,indent=2))
# crop the original repo's 16:9 diagram from its presentation preview, explicitly labelled illustration.
for id_ in ('DH002','DH005'):
 Image.open(R/f'previews/{id_}.jpg').crop((48,226,608,541)).save(O/f'{id_}.png')
lst=O/'concat.txt';lst.write_text(''.join(f"file '{(SEG/(k+'.mp4')).resolve()}'\n" for k in 'ABC'))
vfilter=[];inputs=['-f','concat','-safe','0','-i',str(lst)]
last='0:v'
for j,d in enumerate(T['diagrams'],1):
 a,b=d['t0'],d['t1']; inputs.extend(['-loop','1','-t',str(b-a+1),'-i',str(O/f"{d['id']}.png")])
 vfilter.append(f"[{j}:v]scale=1536:864,format=rgba,fade=in:st=0:d=0.5:alpha=1,fade=out:st={b-a-.5:.3f}:d=0.5:alpha=1,setpts=PTS+{a:.3f}/TB[d{j}]")
 vfilter.append(f"[{last}][d{j}]overlay=(W-w)/2:(H-h)/2:enable='between(t,{a:.3f},{b:.3f})'[v{j}]");last=f'v{j}'
font='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
vfilter.append(f"[{last}]drawtext=fontfile={font}:text='CGI minh họa · Giọng đọc AI':fontsize=26:fontcolor=white@0.78:box=1:boxcolor=black@0.35:boxborderw=8:x=w-tw-32:y=27,fade=in:st=0:d=1,fade=out:st={T['total']-1.5:.2f}:d=1.5[v]")
ff(*inputs,'-filter_complex_threads','2','-filter_complex',';'.join(vfilter),'-map','[v]','-an','-c:v','libx264','-preset','ultrafast','-crf','24','-maxrate','1800k','-bufsize','3600k','-threads','3','-pix_fmt','yuv420p','-r','30','-t',str(T['total']),O/'picture.mp4')
# Normalize and mux, remeasure actual encoded audio; output private review.
I,tp=measure(O/'mix.wav');gain=-14-I; out=O/'01-BD-L001-Ca-can-cau.mp4'
for j in range(4):
 ff('-i',O/'picture.mp4','-i',O/'mix.wav','-i',O/'01-BD-L001.vi.srt','-map','0:v','-map','1:a','-map','2:s','-c:v','copy','-af',f'volume={gain:.3f}dB,alimiter=limit=0.69:attack=3:release=65:level=false,aresample=48000','-c:a','aac','-b:a','192k','-c:s','mov_text','-metadata:s:s:0','language=vie','-movflags','+faststart','-t',str(T['total']),out)
 I,tp=measure(out); print('audio',I,tp,flush=True)
 if abs(I+14)<=.5 and tp<=-1.5:break
 gain+=-14-I
 if tp>-1.5:gain-=.5
assert abs(I+14)<=.5 and tp<=-1.5,(I,tp)
p=probe(out);vid=next(s for s in p['streams'] if s['codec_type']=='video');assert vid['width']==1920 and vid['height']==1080 and vid['r_frame_rate']=='30/1'; assert abs(float(p['format']['duration'])-T['total'])<.15
run('ffmpeg','-v','error','-i',out,'-map','0:v','-map','0:a','-f','null','-')
report={'id':'BD-L001','status':'TECHNICAL PASS / EDITORIAL REVIEW REQUIRED','title':L['title'],'duration':float(p['format']['duration']),'width':1920,'height':1080,'fps':30,'codec':'H264/AAC','voice':'VieNeu-TTS v3 Turbo / Thiện Minh','lufs':I,'true_peak_dbtp':tp,'srt_cues':len(cues),'sha256':hashlib.file_digest(out.open('rb'),'sha256').hexdigest(),'bytes':out.stat().st_size,'post_seconds':round(time.monotonic()-start,2),'API_USD':0,'source_render':'bd-l001-render A/B/C','limitations':'Existing CGI renders; technical checks do not establish editorial or asset QA.'}
(O/'01-BD-L001-QA.json').write_text(json.dumps(report,indent=2,ensure_ascii=False));shutil.copy(R/'thumbnails/BD-L001.jpg',O/'01-BD-L001-thumbnail.jpg')
for t in (15,100,200,230,330,470):
 ff('-ss',str(t),'-i',out,'-frames:v','1','-vf','scale=640:360',O/f'still-{t}.jpg')
print(json.dumps(report,ensure_ascii=False),flush=True)
