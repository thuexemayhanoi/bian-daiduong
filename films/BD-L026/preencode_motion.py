"""Encode only already-received verified and visually sampled groups; matching clips are reused in edit_master."""
from pathlib import Path
import sys,concurrent.futures
from edit_master import overlay,b
p=Path(__file__).resolve().parent
gs=sys.argv[1:]
assert gs and set(gs)<=set(('angle','anatomy','reverse','tail','shelf','approach','dorsal','jaw','side','fin')),gs
names=[g+str(i) for g in gs for i in range(6)]
def f(n):
 src=p/'plates'/(n+'.mkv')
 assert src.exists()
 overlay(n,n)
 b.encode(n,src,p/'master/graphics'/(n+'-overlay.png'),False)
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:list(ex.map(f,names))
