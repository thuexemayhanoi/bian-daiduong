import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Raycaster,Vector3} from 'three';
import {buildSetDraft} from '../engine/draft-sets.js';
const def=JSON.parse(fs.readFileSync(new URL('../../assets/BC012.json',import.meta.url)));
assert.equal(def.scene.anchorFinish,'weathered-rims');
const old=structuredClone(def);delete old.scene.anchorFinish;
function measure(def){
  const {group}=buildSetDraft(def);
  group.updateMatrixWorld(true);
  const meshes=[];
  group.traverse(m=>{if(m.name==='BC012 stone anchor')meshes.push(m)});
  assert.equal(meshes.length,3);
  const ray=new Raycaster(),start=new Vector3(),dir=new Vector3(0,-1,0);
  let open=0,blocked=0,triangles=0,segments=0;
  for(const m of meshes){
    const {position:p,normal:n}=m.geometry.attributes;
    assert(p.array.every(Number.isFinite)&&n.array.every(Number.isFinite));
    triangles+=p.count/3;
    segments=m.geometry.parameters.options.bevelSegments;
    function hits(x,z){
      start.set(x,3,z).applyMatrix4(m.matrixWorld);
      ray.set(start,dir);
      return ray.intersectObject(m,false).length;
    }
    for(const [x,z] of [[0,-.54],[-.29,.32],[.31,.29]]){
      for(const [dx,dz] of [[0,0],[.035,0],[-.035,0],[0,.035],[0,-.035]]){
        assert.equal(hits(x+dx,z+dz),0);
        open++;
      }
    }
    assert(hits(0,.03)>0);
    blocked++;
  }
  return {open,blocked,triangles,segments};
}
const before=measure(old),after=measure(def);
assert.equal(after.segments,3);assert(before.segments<after.segments);
console.log(JSON.stringify({before,after}));
