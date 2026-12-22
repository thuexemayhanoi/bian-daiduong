from edit_master import *
names=[*(f'{g}{i}' for g in ('side','anatomy','shelf','reverse') for i in range(5)),'tail1','tail3','tail4']
assert len(names)==23
for n in names:overlay(n,n)
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:list(ex.map(lambda n:b.encode(n,A/(n+'.mkv'),G/(n+'-overlay.png'),False),names))
