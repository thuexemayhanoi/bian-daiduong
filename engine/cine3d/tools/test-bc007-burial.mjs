import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Raycaster,Vector3} from 'three';
import {buildSetDraft} from '../engine/draft-sets.js';

const def=JSON.parse(fs.readFileSync(new URL('../../assets/BC007.json',import.meta.url)));
assert.equal(def.scene.sedimentStyle,'asymmetric-burial');
const old=structuredClone(def);delete old.scene.sedimentStyle;
function measure(def){
  const {group}=buildSetDraft(def);
  group.updateMatrixWorld(true);
  const bed=group.getObjectByName('BC007 depositional bed');
  const keel=group.getObjectByName('BC007 keel');
  const debris=group.children.filter(o=>o.name==='BC007 debris timber');
  const attr=keel.geometry.attributes.position;
  const ray=new Raycaster(),p=new Vector3(),origin=new Vector3(),down=new Vector3(0,-1,0);
  function h(x,z){
    ray.set(origin.set(x,3,z),down);
    const hit=ray.intersectObject(bed,false)[0];
    assert(hit);
    return hit.point.y;
  }
  let buried=0,visible=0,floaters=0,minDebris=Infinity,maxDebris=-Infinity;
  for(let i=0;i<attr.count;i++){
    p.fromBufferAttribute(attr,i).applyMatrix4(keel.matrixWorld);
    const delta=p.y-h(p.x,p.z);
    buried+=Number(delta<-.035);visible+=Number(delta>.035);
  }
  for(const tim of debris){
    p.set(0,-.5,0).applyMatrix4(tim.matrixWorld);
    const delta=p.y-h(p.x,p.z);
    minDebris=Math.min(minDebris,delta);
    maxDebris=Math.max(maxDebris,delta);
    floaters+=Number(delta>.025);
  }
  return {buried,visible,keelSamples:attr.count,debris:debris.length,floaters,minDebris:+minDebris.toFixed(5),maxDebris:+maxDebris.toFixed(5)};
}
const before=measure(old),after=measure(def);
assert(after.buried>before.buried&&after.visible>0);
assert(before.debris===after.debris&&before.floaters>0&&after.floaters===0);
assert(after.minDebris>=-.033&&after.maxDebris<=-.031);
console.log(JSON.stringify({before,after}));
