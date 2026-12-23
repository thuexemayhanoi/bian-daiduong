// Usage: node test.mjs /absolute/path/to/three.module.js
// Checks are technical only: no historical-authenticity, physical calibration or production QA claim.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {strict as assert} from 'node:assert';
import {build} from './assets.mjs';
const THREE = await import(process.argv[2] ? pathToFileURL(process.argv[2]).href : 'three');
const rows=JSON.parse(readFileSync(new URL('./matrix.json',import.meta.url),'utf8'));
const uids=new Set(),shapeHashes=new Set(),checks=[];
for(const row of rows) {
 const {id,category,sources}=row;
 assert(!uids.has(id),id);
 assert(/^PT8(?:1[6-9]|[2-5][0-9]|6[0-5])$/.test(id),id);
 assert.equal(category,+id.slice(2)<=840?'treasure':'props');
 assert(sources.length>=2 && sources.every(u=>new URL(u).protocol==='https:'));
 uids.add(id);
 const a = build(THREE,id);
 assert(a.isObject3D && a.userData.units==='m' && a.name===id,id);
 a.updateMatrixWorld(true);
 const bounds=new THREE.Box3().setFromObject(a), size=bounds.getSize(new THREE.Vector3());
 assert(!bounds.isEmpty() && size.toArray().every(x=>Number.isFinite(x)&&x>=.001&&x<2), id);
 assert(bounds.min.y>=-.06,id);
 const sh=createHash('sha256'); let verts=0, meshes=0;
 a.traverse(o=>{
  if(!o.isMesh) return;
  meshes++;
  const pos=o.geometry.getAttribute('position'),normal=o.geometry.getAttribute('normal');
  assert(pos.count>0 && normal.count===pos.count && pos.array.every(Number.isFinite),id);
  assert(o.material.isMeshStandardMaterial,id);
  let matrix=o.matrixWorld.elements;assert(matrix.every(Number.isFinite),id);
  verts+=pos.count; sh.update(Buffer.from(pos.array.buffer,pos.array.byteOffset,pos.array.byteLength)); sh.update(JSON.stringify(matrix));
 });
 assert(meshes>1 && verts>100,id);
 const sig=sh.digest('hex');assert(!shapeHashes.has(sig),'exact geometry/transform duplicate '+id);
 shapeHashes.add(sig); checks.push({id,meshes,verts,bounds_m:size.toArray().map(x=>+x.toFixed(4))});
}
assert.equal(rows.length,50);
assert.equal(rows.filter(row=>row.category==='treasure').length,25);
assert.throws(()=>build(THREE,'INVALID'),/Unknown/);
console.log(JSON.stringify({assetCount:rows.length,distinctGeometryTransforms:shapeHashes.size,three:THREE.REVISION,assets:checks},null,2));
