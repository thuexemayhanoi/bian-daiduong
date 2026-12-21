"""Rebalance orphan cues without changing narration, speech timings or content."""
from pathlib import Path
import json, textwrap, functools
P=Path(__file__).resolve().parent;O=P/'master';T=json.loads((O/'timeline.json').read_text())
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
for l in T['lines']:
 groups=split(l['text']);weights=[len(x.replace('\n',' ')) for x in groups];p=l['start'];span=l['end']-p
 for x,w in zip(groups,weights):
  n=p+span*w/sum(weights);cues.append((p,n,x));p=n
assert min(b-a for a,b,_ in cues)>=1.2
(O/'13-BD-L009-balanced.vi.srt').write_text('\n'.join(f'{i}\n{stamp(a)} --> {stamp(b)}\n{t}\n' for i,(a,b,t) in enumerate(cues,1)),encoding='utf-8')
print(len(cues),'balanced cues, min duration',min(b-a for a,b,_ in cues))
