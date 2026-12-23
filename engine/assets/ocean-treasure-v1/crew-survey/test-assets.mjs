// Node/CPU mesh test; explicit path to Three.js 0.170 module as used by Cine3D.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {build,pose} from './assets.mjs';

assert(process.argv[2], 'Usage: node test-assets.mjs /absolute/path/to/three.module.js');
const THREE=await import(pathToFileURL(process.argv[2]));
const matrix=JSON.parse(await readFile(new URL('./matrix.json',import.meta.url),'utf8'));
assert.equal(matrix.length,30);
assert.throws(()=>build(THREE,'PT881'));
const register = new Set();
const round = x => Number(x.toFixed(5));
const output=[];
for(const a of matrix){
  const start=performance.now();
  const model=build(THREE,a.id);
  assert(model.isObject3D && model.name===a.id,a.id);
  model.updateWorldMatrix(true,true);
  const state=[];
  let faces=0;
  model.traverse(node=>{
    if(!node.isMesh) return;
    const p=node.geometry.getAttribute('position');
    assert(p?.count>=3 && p.array.every(Number.isFinite),a.id);
    assert(node.material.isMeshStandardMaterial,a.id);
    const triangles=(node.geometry.index?.count??p.count)/3;
    assert(Number.isInteger(triangles) && triangles>0,a.id);
    faces+=triangles;
    const hash=createHash('sha256').update(Buffer.from(p.array.buffer,p.array.byteOffset,p.array.byteLength)).digest('hex');
    state.push([hash,node.matrixWorld.elements.map(round)]);
  });
  assert(state.length>=5 && faces<50000,a.id);
  const sig=createHash('sha256').update(JSON.stringify(state)).digest('hex');
  assert(!register.has(sig),a.id+' duplicate shape/transforms (materials ignored)');
  register.add(sig);
  const base=new THREE.Box3().setFromObject(model,true);
  assert(!base.isEmpty(),a.id);
  const first=base.getSize(new THREE.Vector3()).toArray();
  assert(first.every(x=>Number.isFinite(x)&&x>.025&&x<3),a.id);
  for(const t of [0,.25,.6,1]){
    pose(THREE,model,a.id,t);
    model.updateWorldMatrix(true,true);
    const moved=new THREE.Box3().setFromObject(model,true);
    assert(moved.getSize(new THREE.Vector3()).toArray().every(x=>Number.isFinite(x)&&x>.025&&x<3),a.id);
  }
  output.push({id:a.id,meshes:state.length,triangles:faces,bounds_m:first.map(round),geometry_sha256:sig,check_msec:round(performance.now()-start)});
}
console.log(JSON.stringify({checks:'bounds, finite geometry, material class, triangle counts, material-independent uniqueness, sampled transforms',engine:`three r${THREE.REVISION}`,assets:output},null,2));
