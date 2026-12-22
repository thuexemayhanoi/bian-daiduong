import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Raycaster,Vector3} from 'three';
import {buildSetDraft} from '../engine/draft-sets.js';

const def=JSON.parse(fs.readFileSync(new URL('../../assets/BC009.json',import.meta.url)));
assert.equal(def.scene.foundationStyle,'seated-stones');
const old=structuredClone(def);delete old.scene.foundationStyle;
function check(def){
  const {group}=buildSetDraft(def);
  group.updateMatrixWorld(true);
  const bed=group.getObjectByName('BC009 sediment');
  const ray=new Raycaster(),p=new Vector3(),from=new Vector3(),up=new Vector3(0,1,0),down=new Vector3(0,-1,0);
  const stats={};
  for(const name of ['wall','path']){
    let samples=0,gaps=0,visible=0,min=Infinity,max=-Infinity;
    group.traverse(s=>{
      if(s.name!==`BC009 ${name} stone`)return;
      p.setFromMatrixPosition(s.matrixWorld);
      ray.set(from.set(p.x,2,p.z),down);
      const floor=ray.intersectObject(bed,false)[0]?.point.y;
      const top=ray.intersectObject(s,false)[0]?.point.y;
      ray.set(from.set(p.x,-2,p.z),up);
      const bottom=ray.intersectObject(s,false)[0]?.point.y;
      assert([floor,top,bottom].every(Number.isFinite));
      const gap=bottom-floor;
      samples++;gaps+=Number(gap>.012);visible+=Number(top-floor>.025);
      min=Math.min(min,gap);max=Math.max(max,gap);
    });
    stats[name]={samples,gaps,visible,min:+min.toFixed(5),max:+max.toFixed(5)};
  }
  return stats;
}
const before=check(old),after=check(def);
for(const [n,sink] of [['wall',.038],['path',.018]]){
  assert(before[n].gaps>0&&after[n].gaps===0);
  assert(after[n].samples===before[n].samples);
  assert(after[n].visible===after[n].samples);
  assert(Math.abs(after[n].min+sink)<1e-5&&Math.abs(after[n].max+sink)<1e-5);
}
console.log(JSON.stringify({before,after}));
