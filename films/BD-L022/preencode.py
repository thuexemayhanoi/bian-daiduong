from edit_master import *
names=[f'{g}{i}' for g in ['side','jaw','tail','dive','glide','shelf','surface','wide'] for i in range(4)]
for n in names:overlay(n,n)
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:list(ex.map(lambda n:b.encode(n,A/(n+'.mkv'),G/(n+'-overlay.png'),False),names))
