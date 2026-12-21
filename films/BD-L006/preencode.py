import edit_master as e,concurrent.futures,json
names=json.loads((e.P/'accepted.json').read_text())
jobs=[]
for n in names:
 if not (e.A/(n+'.mp4')).exists():continue
 e.overlay(n,n);jobs.append((n,e.A/(n+'.mp4'),e.G/(n+'-overlay.png'),False))
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:list(ex.map(lambda x:e.b.encode(*x),jobs))
