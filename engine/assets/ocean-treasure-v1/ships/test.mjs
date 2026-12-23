import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { performance } from 'node:perf_hooks';
import { build, pose, ids } from './assets.mjs';

const threePath=process.argv[2];
const T=threePath ? await import(pathToFileURL(resolve(threePath)).href) : await import('three');
const rows=JSON.parse(await readFile(new URL('./matrix.json',import.meta.url),'utf8'));
assert.deepEqual(rows.map(x=>x.id),[...ids]);
assert.equal(ids.length,15);
assert.equal(new Set(ids).size,15);
assert.throws(()=>build(T,'invalid'),RangeError);

function snapshot(g) {
  g.updateMatrixWorld(true);
  const b=new T.Box3().setFromObject(g);
  assert(!b.isEmpty());
  assert([...b.min.toArray(),...b.max.toArray()].every(Number.isFinite));
  const size=b.getSize(new T.Vector3());
  assert(size.x>5 && size.y>.5 && size.z>1 && size.x<90);
  let meshes=0, triangles=0;
  const visited=new Set();
  g.traverse(o=>{
    if(!o.isMesh)return;
    meshes++;
    assert(o.matrixWorld.elements.every(Number.isFinite));
    assert(o.material.isMeshStandardMaterial);
    const a=o.geometry.getAttribute('position');
    assert(a && a.count>=3);
    if(!visited.has(o.geometry)){
      visited.add(o.geometry);
      assert(a.array.every(Number.isFinite));
      const idx=o.geometry.index;
      assert(idx ? (idx.count%3===0&&idx.array.every(k=>k>=0&&k<a.count)) : a.count%3===0);
    }
    triangles+=(o.geometry.index?.count??a.count)/3;
  });
  assert(meshes>=40&&triangles>=1500, 'composition too sparse');
  return {meshes,triangles,bounds:size.toArray().map(x=>+x.toFixed(2))};
}
const shapes=new Set();
for (const row of rows) {
 const t=performance.now(),g=build(T,row.id);
 assert(row.sources.length>=2 && row.sources.every(x=>x.startsWith('https://')));
 const base=snapshot(g);
 const shape=JSON.stringify(base);
 assert(!shapes.has(shape),'same shape, not an independent asset');
 shapes.add(shape);
 assert.deepEqual(base,snapshot(build(T,row.id)),'non-deterministic shape');
 const start=g.rotation.x;
 pose(T,g,row.id,1.25);
 assert(row.animated ? Math.abs(start-g.rotation.x)>.015 : Math.abs(start-g.rotation.x)<1e-8);
 snapshot(g);
 console.log(JSON.stringify({id:row.id,...base,pose:row.animated?'verified roll response':'static',geometry_test_seconds:+((performance.now()-t)/1000).toFixed(4)}));
}
for (const id of ['PT801','PT804','PT810','PT813']) {
 const intact=snapshot(build(T,id,'intact'));
 const damaged=snapshot(build(T,id,'damaged'));
 const wreck=snapshot(build(T,id,'wreck'));
 assert.equal(new Set([intact,damaged,wreck].map(x=>JSON.stringify(x))).size,3);
}
console.log('PASS: 15 distinct builds and 4 sets of structural condition variants; not a render or editorial review.');
