import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Raycaster,Vector3} from 'three';
import {buildSetDraft} from '../engine/draft-sets.js';

const def=JSON.parse(fs.readFileSync(new URL('../../assets/BC029.json',import.meta.url)));
const {group}=buildSetDraft(def),shells=[];
group.traverse(o=>{if(o.name==='BC029 shell')shells.push(o);});
assert.equal(shells.length,14);
group.updateMatrixWorld(true);
const terrain=group.children.find(o=>o.geometry?.type==='PlaneGeometry');
const ray=new Raycaster(),down=new Vector3(0,-1,0);
const A=new Vector3(),B=new Vector3(),C=new Vector3(),normal=new Vector3(),point=new Vector3();
let triangles=0,mixed=0,samples=0;
for(const m of shells){
  const {position:p,normal:n,color}=m.geometry.attributes,idx=m.geometry.index.array,edges=new Map();
  assert(p.array.every(Number.isFinite)&&n.array.every(Number.isFinite));
  assert.equal(color.count,p.count);
  let volume=0,low=Infinity,high=-Infinity;
  for(let t=0;t<idx.length;t+=3){
    const [a,b,c]=idx.subarray(t,t+3);
    A.fromBufferAttribute(p,a);B.fromBufferAttribute(p,b);C.fromBufferAttribute(p,c);
    volume+=A.dot(normal.crossVectors(B,C))/6;
    assert(normal.subVectors(B,A).cross(C.sub(A)).lengthSq()>1e-14);
    for(const [from,to] of [[a,b],[b,c],[c,a]]){
      const k=from<to?from*p.count+to:to*p.count+from;
      const [count,dir]=edges.get(k)??[0,0];
      edges.set(k,[count+1,dir+(from<to?1:-1)]);
    }
  }
  assert(volume>0);
  assert([...edges.values()].every(([count,dir])=>count===2&&dir===0));
  for(let j=0;j<p.count;j+=11){
    point.fromBufferAttribute(p,j).applyMatrix4(m.matrixWorld);
    ray.set(new Vector3(point.x,3,point.z),down);
    const hit=ray.intersectObject(terrain,false)[0];assert(hit);
    const gap=point.y-hit.point.y;
    low=Math.min(low,gap);high=Math.max(high,gap);samples++;
  }
  assert(high>.03);
  mixed+=Number(low<-.008);
  triangles+=idx.length/3;
}
assert.equal(mixed,shells.length,'all shells should visibly intersect the local seabed');
console.log(JSON.stringify({closedManifoldShells:shells.length,shellTriangles:triangles,buriedAndVisible:mixed,terrainRaySamples:samples}));
