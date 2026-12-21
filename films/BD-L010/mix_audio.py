from pathlib import Path
import functools
import subprocess as sp,json,math,time,re,sys,wave,textwrap,concurrent.futures
import numpy as np
from scipy.ndimage import uniform_filter1d
P=Path(__file__).resolve().parent;R=P.parents[1]; O=P/'master'; O.mkdir(exist_ok=True)
sys.path.insert(0,str(R/'engine/cine3d/tools'));from ocean_audio import cue
T=json.loads((P/'lines.json').read_text()); plan=json.loads((R/'storyboards'/'BD-L010-plan.json').read_text())
sr=48000;start=time.monotonic();target=720; opening=4.; closing=8.; transition=2.0
raw=sum(json.loads((P/'voice/dur.json').read_text()).values());space=target-opening-closing-(len(T['chapters'])-1)*transition-.42*(len(T['lines'])-len(T['chapters']));VOICE=raw/space;print('computed tempo',VOICE,'natural',raw,flush=True); assert .75<=VOICE<=1.25,VOICE
def convert(l):
 b=sp.check_output(['ffmpeg','-hide_banner','-loglevel','error','-threads','1','-i',str(P/'voice'/f"{l['id']}.wav"),'-af',f'atempo={VOICE}','-ar',str(sr),'-ac','1','-f','f32le','-'])
 return np.frombuffer(b,np.float32)
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex: ys=list(ex.map(convert,T['lines']))
assert all(len(y)>sr*.2 and np.isfinite(y).all() for y in ys)
# Conform the natural narration to 12-minute budget with gentle pauses and chapter transitions.
target=720; opening=4.; closing=8.; transition=2.0
gap=(target-opening-closing-(len(T["chapters"])-1)*transition-sum(len(y)/sr for y in ys))/(len(ys)-len(T["chapters"]))
assert .2<=gap<=1.0,gap
print('natural tempo',VOICE,'voice secs',sum(len(y)/sr for y in ys),'gap',gap,flush=True)
N=target*sr;voice=np.zeros(N,np.float32);records=[];chapters=[];pos=opening;last=None
for l,y in zip(T['lines'],ys):
 if last!=l['ch']:
  ci=len(chapters)
  if ci: chapters[-1]['end']=pos-transition/2
  chapters.append(dict(id=l['ch'],title=plan['chapters'][ci]['title'],start=0 if ci==0 else pos-transition/2))
 ix=round(pos*sr); voice[ix:ix+len(y)]=y; end=(ix+len(y))/sr
 records.append(dict(id=l['id'],chapter=l['ch'],start=ix/sr,end=end,text=l['sub']));last=l['ch']
 k=len(records)
 pos=end+(transition if k<len(ys) and T['lines'][k]['ch']!=l['ch'] else gap if k<len(ys) else 0.)
chapters[-1]['end']=target
for c in chapters:
 c['start_frame']=round(c['start']*30);c['end_frame']=round(c['end']*30)
 c['start']=c['start_frame']/30;c['end']=c['end_frame']/30
voice*=.62/max(np.max(np.abs(voice)),1e-6)
amb=np.zeros(N,np.float32);pad=np.zeros(N,np.float32)
def place(a,y,t,g):
 i=round(t*sr);j=min(N,i+len(y));a[i:j]+=y[:j-i]*g
# Synthetic ambience, cue changes at chapter boundaries; no recordings of real extinct species.
for ci,c in enumerate(chapters):
 for at in np.arange(c['start'],c['end'],18.0):
  dur=min(20.0,target-at)
  if dur<=0:continue
  n=round(dur*sr);env=np.minimum(1,np.arange(n,dtype=np.float32)/(sr*1.5))*np.minimum(1,np.arange(n-1,-1,-1,dtype=np.float32)/(sr*1.5))
  y=cue('underwater_rumble' if ci>=2 else 'suspense_drone',dur,sr)
  place(amb,y[:n]*env[:len(y)],at,.038 if ci>=2 else .022)
  y=cue('bubble_drift',dur,sr);place(amb,y[:n]*env[:len(y)],at,.012 if ci>=2 else .005)
 if ci: place(amb,cue('sonar_ping',2.0,sr),c['start']+.1,.025)
 if ci in (1,3,5,7,9,11):place(amb,cue('reveal_sting',2.3,sr),c['start']+.1,.036)
# Original harmonic beds in restrained documentary tone.
chords=[(65.406,98,155.563),(77.782,116.541,174.614),(58.270,87.307,146.832),(69.296,103.826,164.814)]
for i,at in enumerate(range(0,target,12)):
 n=min(round(15*sr),N-at*sr);t=np.arange(n,dtype=np.float32)/sr
 e=np.minimum(1,t/2.4)*np.minimum(1,(t[-1]-t)/2.4)
 y=sum(.34*np.sin(2*np.pi*f*t+.4*i)+.16*np.sin(2*np.pi*f*1.003*t+.8) for f in chords[i%4])*e
 place(pad,y,at,.027)
detect=uniform_filter1d(np.abs(voice),size=12000);duck=uniform_filter1d(np.where(detect>.009,.37,1.).astype(np.float32),size=19200)
mix=np.stack((voice+(amb+pad)*duck,voice+(np.roll(amb,370)+pad*.93)*duck),axis=1);mix[:sr]*=np.linspace(0,1,sr)[:,None];mix[-sr*2:]*=np.linspace(1,0,sr*2)[:,None]
wav=O/'mix.wav'
with wave.open(str(wav),'wb') as w:
 w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes(np.clip(mix*32767,-32768,32767).astype('<i2').tobytes())
del mix,voice,amb,pad,detect,duck
def measure(f):
 x=sp.run(['ffmpeg','-hide_banner','-nostats','-i',str(f),'-map','0:a','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True,check=True).stderr
 return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',x)[-1]),float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS',x)[-1])
I,pk=measure(wav);gain=-14-I+.35;out=O/'audio.m4a'
for j in range(5):
 sp.run(['ffmpeg','-y','-loglevel','error','-i',str(wav),'-af',f'volume={gain:.3f}dB,alimiter=limit=0.69:attack=3:release=70:level=false','-c:a','aac','-b:a','192k',str(out)],check=True)
 I,pk=measure(out);print('AAC loudness',I,pk,flush=True)
 if abs(I+14)<=.5 and pk<=-1.5:break
 gain+=-14-I
 if pk>-1.5:gain-=.5
assert abs(I+14)<=.5 and pk<=-1.5
def wrap(words):return textwrap.wrap(' '.join(words),width=42,break_long_words=False,break_on_hyphens=False)
def split(text):
 words=text.split();total=len(' '.join(words))
 for n in range(1,6):
  goal=total/n
  @functools.lru_cache(None)
  def dp(i,k):
   if k==0:return (0,[]) if i==len(words) else (float('inf'),[])
   best=(float('inf'),[])
   for j in range(i+1,len(words)-(k-1)+1):
    ls=wrap(words[i:j])
    if len(ls)>2:break
    txt=' '.join(words[i:j]);cost,tail=dp(j,k-1)
    cost+=(len(txt)-goal)**2
    if j<len(words) and not words[j-1].endswith((',', '.', ';', ':', '?','!')):cost+=4
    if cost<best[0]:best=cost,['\n'.join(ls)]+tail
   return best
  cost,parts=dp(0,n)
  if parts:return parts
 raise ValueError(text)
def stamp(t):
 m=round(1000*t);h,m=divmod(m,3600000);mi,m=divmod(m,60000);s,m=divmod(m,1000);return f'{h:02}:{mi:02}:{s:02},{m:03}'
cues=[]
for l in records:
 groups=split(l['text'])
 p=l['start']; weights=list(map(len,groups));span=l['end']-p
 for x,w in zip(groups,weights):
  n=p+span*w/sum(weights);cues.append((p,n,x));p=n
(O/'14-BD-L010.vi.srt').write_text('\n'.join(f'{i}\n{stamp(a)} --> {stamp(b)}\n{t}\n' for i,(a,b,t) in enumerate(cues,1)),encoding='utf-8')
(O/'timeline.json').write_text(json.dumps(dict(id=T['id'],title=T['title'],duration=target,voice=T['voice'],voice_tempo=VOICE,srt_cues=len(cues),chapters=chapters,lines=records,lufs=I,true_peak_dbtp=pk,audio_seconds=time.monotonic()-start),ensure_ascii=False,indent=2))
print('AUDIO READY',target,'s',len(cues),'cues',time.monotonic()-start,flush=True)


