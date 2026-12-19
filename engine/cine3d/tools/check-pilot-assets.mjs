import fs from 'node:fs';
import assert from 'node:assert/strict';
const root=new URL('../../../',import.meta.url);
const read=p=>JSON.parse(fs.readFileSync(new URL(p,root),'utf8'));
const b=read('engine/assets/catalog.json'), extras=read('engine/assets/supplements.json');
const src=read('engine/pilots/asset-dependencies.json');
const paths=new Set(b.map(x=>x.id)), supplemental=new Set(extras.map(x=>x.id));
assert.equal(paths.size,161);assert.equal(src.pilots.length,5);
const all=new Set();
for(const p of src.pilots){
 assert(p.assets.length&&p.limits);
 for(const id of p.assets){assert(paths.has(id));all.add(id);}
 for(const id of p.supplements){assert(supplemental.has(id));all.add(id);}
 for(const id of p.roles){assert(src.roles[id]);assert(paths.has(src.roles[id].asset));all.add(src.roles[id].asset);}
}
for(const id of all)assert.equal(read('engine/assets/'+id+'.json').id,id);
console.log(JSON.stringify({pilots:src.pilots.length,bible:paths.size,extras:supplemental.size,referenced:all.size,missing:0,readiness:'DRAFT_ONLY_NOT_QA_OR_PRODUCTION'}));
