import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {build,buildSet,ids,pose} from './assets.mjs';

const require = createRequire(import.meta.url);
const THREE=await import(process.env.TREASURE_THREE || require.resolve('three'));
const records = JSON.parse(readFileSync(new URL('./matrix.json',import.meta.url)));
assert.equal(records.length,20);
assert.deepEqual(records.map(entry=>entry.id),ids);
assert.throws(()=>build(THREE,'BC799'),RangeError);

function check(asset) {
  asset.updateMatrixWorld(true);
  const signature=createHash('sha256');
  const box=new THREE.Box3().setFromObject(asset);
  assert(!box.isEmpty());
  const dims=box.getSize(new THREE.Vector3());
  assert([...box.min,...box.max,...dims].every(Number.isFinite));
  assert(dims.x>.6&&dims.y>.01&&dims.z>.2);
  let meshCount=0,triangles=0;
  asset.traverse(o=>{
    assert(o.matrixWorld.elements.every(Number.isFinite));
    if(o.isMesh){
      const p=o.geometry.attributes.position;
      assert(p.count>=3 && p.array.every(Number.isFinite));
      const n=o.geometry.attributes.normal;
      assert(n&&n.count===p.count&&n.array.every(Number.isFinite));
      assert(o.material.isMeshStandardMaterial);
      const idx=o.geometry.index;
      if(idx)assert(idx.array.every(v=>v>=0&&v<p.count));
      signature.update(JSON.stringify(o.matrixWorld.elements));
      signature.update(Buffer.from(p.array.buffer,p.array.byteOffset,p.array.byteLength));
      meshCount++;
      triangles+=(idx?.count||p.count)/3;
    }
  });
  assert(meshCount>=12&&triangles>250&&triangles<50000);
  return {meshCount,triangles,dims: dims.toArray().map(v=>+v.toFixed(3)),hash:signature.digest('hex')};
}
const signatures=new Set();
for(const id of ids){
  const q=build(THREE,id);const base=check(q);
  assert.equal(check(build(THREE,id)).hash,base.hash);
  const set=buildSet(THREE,id);
  assert.equal(check(set.group).hash,base.hash);
  assert(set.fog.far>set.fog.near&&set.light.sunDir.length===3);
  set.update(1.375);check(set.group);set.update(0);assert.equal(check(set.group).hash,base.hash);
  assert(!signatures.has(base.hash));signatures.add(base.hash);
  pose(THREE,q,id,1);check(q);
  pose(THREE,q,id,2);check(q);
  pose(THREE,q,id,0);assert.equal(check(q).hash,base.hash);
  console.log(id,base.meshCount,base.triangles,base.dims.join('x'));
}
console.log('PASS 20/20 geometry, palette/material types, local framing bounds, unique deterministic builds, pose replay; not editorial QA');
