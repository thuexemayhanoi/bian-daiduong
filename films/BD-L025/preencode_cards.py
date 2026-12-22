from edit_master import *
names=[n for n,v in content.items() if v[1].startswith('diagram_')]
for n in names:card(n,content[n],set())
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:list(ex.map(lambda n:b.encode(n,G/(n+'.png'),None,True),names))
print('Preencoded cards',len(names))
