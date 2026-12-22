import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Vector3} from 'three';
import {buildSetDraft} from '../engine/draft-sets.js';
const def=JSON.parse(fs.readFileSync(new URL('../../assets/BC008.json',import.meta.url)));
assert.equal(def.scene.slabFinish,'chipped-stone');
const old=structuredClone(def);delete old.scene.slabFinish;
function slabs(def){return buildSetDraft(def).group.children.filter(m=>m.name==='BC008 paving slab');}
const a=slabs(old),b=slabs(def);
assert.equal(a.length,b.length);
const profiles=new Set(),A=new Vector3(),B=new Vector3(),C=new Vector3();
const key=(...p)=>p.map(x=>Math.round(1e6*x)).join(',');
let tris=0,minRelief=Infinity,maxRelief=0;
for(const [i,m] of b.entries()){
  assert(m.position.equals(a[i].position)&&m.quaternion.equals(a[i].quaternion));
  const g=m.geometry,{position:p,normal:n,color:c}=g.attributes;
  assert(c.count===p.count&&n.array.every(Number.isFinite));
  const footprint=new Set(),edges=new Map();
  let min=Infinity,max=-Infinity;
  for(let j=0;j<p.count;j++){
    const x=p.getX(j),y=p.getY(j),z=p.getZ(j);
    assert(Math.abs(x)<=.420001&&Math.abs(z)<=.360001);
    footprint.add(key(x,z));
    if(y>0){min=Math.min(min,y);max=Math.max(max,y);}
  }
  assert.equal(footprint.size,8);
  profiles.add([...footprint].sort().join('|'));
  for(let t=0;t<p.count;t+=3){
    A.fromBufferAttribute(p,t);B.fromBufferAttribute(p,t+1);C.fromBufferAttribute(p,t+2);
    assert(B.clone().sub(A).cross(C.clone().sub(A)).lengthSq()>1e-10);
    for(const [v,w] of [[A,B],[B,C],[C,A]]){
      const x=key(v.x,v.y,v.z),y=key(w.x,w.y,w.z),k=x<y?x+';'+y:y+';'+x;
      const [count,dir]=edges.get(k)??[0,0];
      edges.set(k,[count+1,dir+(x<y?1:-1)]);
    }
  }
  assert([...edges.values()].every(([n,d])=>n===2&&d===0));
  tris+=p.count/3;
  minRelief=Math.min(minRelief,max-min);maxRelief=Math.max(maxRelief,max-min);
}
assert.equal(profiles.size,b.length);
assert(minRelief>.01&&maxRelief<.06);
console.log(JSON.stringify({slabs:b.length,closed:b.length,uniqueOutlines:profiles.size,triangles:tris,minRelief,maxRelief}));
