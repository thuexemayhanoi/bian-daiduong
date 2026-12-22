from edit_master import *
omit={'wide1','wide3','wide4','side3','side4','surface4'}
names=sorted(n.stem for n in A.glob('*.mkv') if n.stem not in omit and n.stem.rstrip('0123456789') not in ('reverse','approach'))
assert len(names)==54
for n in names:overlay(n,n)
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:list(ex.map(lambda n:b.encode(n,A/(n+'.mkv'),G/(n+'-overlay.png'),False),names))
