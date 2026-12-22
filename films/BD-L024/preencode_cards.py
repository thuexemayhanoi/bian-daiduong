from edit_master import *
available={s.stem for s in A.glob('*.mkv') if not s.stem.startswith('angle')}
names=[n for n in content if n != 'card_intro']
assert len(names)==15
for n in names:card(n,content[n],available)
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:list(ex.map(lambda n:b.encode(n,G/(n+'.png'),None,True),names))
