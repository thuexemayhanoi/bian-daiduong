from edit_master import *
names=[*(f'jaw{i}' for i in range(5)),*(f'approach{i}' for i in range(5)),'tail0','tail2']
assert len(names)==12
for n in names:overlay(n,n)
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:list(ex.map(lambda n:b.encode(n,A/(n+'.mkv'),G/(n+'-overlay.png'),False),names))
