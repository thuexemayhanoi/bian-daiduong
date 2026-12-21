import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Raycaster,Vector3} from 'three';
import {buildSetDraft} from '../engine/draft-sets.js';

const def=JSON.parse(fs.readFileSync(new URL('../../assets/BC020.json',import.meta.url)));
assert.equal(def.scene.crestStyle,'steep-forward-face');
const old=structuredClone(def);delete old.scene.crestStyle;
const ray=new Raycaster(), origin=new Vector3(),down=new Vector3(0,-1,0);
function get(t){
  const scene=buildSetDraft(t), water=scene.group.children.find(o=>o.geometry?.type==='PlaneGeometry');
  const cloud=scene.group.getObjectByName('BC020 crest foam'), a=cloud.geometry.attributes.position;
  assert.equal(a.count,2150);
  function y(x,z){
    ray.set(origin.set(x,12,z),down);
    const h=ray.intersectObject(water,false)[0]?.point.y;
    assert(Number.isFinite(h));
    return h;
  }
  let min=Infinity,max=-Infinity,below=0,samples=0;
  for(let f=0;f<24;f++){
    scene.update(f/12);scene.group.updateMatrixWorld(true);
    for(let i=f%31;i<a.count;i+=31){
      const gap=a.getY(i)-y(a.getX(i),a.getZ(i));
      min=Math.min(min,gap);max=Math.max(max,gap);
      below+=Number(gap<0);samples++;
    }
  }
  scene.update(0);scene.group.updateMatrixWorld(true);
  return {below,samples,min:+min.toFixed(5),max:+max.toFixed(5),
    face:[y(0,-5.5),y(0,-4),y(0,-2.5)].map(x=>+x.toFixed(5))};
}
const before=get(old),after=get(def);
assert(before.below>0&&after.below===0);
assert(after.min>=.0189&&after.max<=.1141);
assert(after.face[0]>before.face[0]+.2&&after.face[2]<before.face[2]-.2);
assert(Math.abs(after.face[1]-before.face[1])<.14);
console.log(JSON.stringify({before,after}));
