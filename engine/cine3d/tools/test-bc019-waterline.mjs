import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Raycaster,Vector3} from 'three';
import {buildSetDraft} from '../engine/draft-sets.js';

const def=JSON.parse(fs.readFileSync(new URL('../../assets/BC019.json',import.meta.url)));
assert.equal(def.scene.iceMotion,'local-waterline');
const legacy=structuredClone(def);
delete legacy.scene.iceMotion;
const ray=new Raycaster(),origin=new Vector3(),down=new Vector3(0,-1,0);
const up=new Vector3(0,1,0),normal=new Vector3();
function measure(def){
  const {group,update}=buildSetDraft(def);
  const ocean=group.children.find(o=>o.geometry?.type==='PlaneGeometry');
  const floes=group.children.filter(o=>o.name==='BC019 floe');
  assert.equal(floes.length,47);
  let offWater=0,samples=0,maxTilt=0,maxDraftError=0;
  for(let frame=0;frame<96;frame++){
    update(frame/12);
    group.updateMatrixWorld(true);
    for(const f of floes){
      const slab=f.children.find(o=>o.geometry?.type==='ExtrudeGeometry');
      assert(slab);
      const {depth,bevelThickness}=slab.geometry.parameters.options;
      ray.set(origin.set(f.position.x,3,f.position.z),down);
      const h=ray.intersectObject(ocean,false)[0]?.point.y;
      const top=ray.intersectObject(slab,false)[0]?.point.y;
      assert(Number.isFinite(h)&&Number.isFinite(top));
      // ExtrudeGeometry bottom is local y=-bevelThickness. The center ray
      // crosses parallel cap planes; the projected vertical extent is h/n.y.
      normal.copy(up).applyQuaternion(f.quaternion);
      const base=top-(depth+2*bevelThickness)/normal.y;
      offWater+=Number(h<base||h>top);
      maxDraftError=Math.max(maxDraftError,Math.abs((h-f.position.y)-.30*depth));
      maxTilt=Math.max(maxTilt,Math.acos(Math.min(1,normal.y)));
      samples++;
    }
  }
  return {offWater,samples,maxTilt:+maxTilt.toFixed(5),maxDraftError:+maxDraftError.toFixed(5)};
}
const before=measure(legacy),after=measure(def);
assert(before.offWater>0);
assert.equal(after.offWater,0);
assert(after.maxTilt<.22);
assert(after.maxDraftError<.08);
console.log(JSON.stringify({before,after}));
