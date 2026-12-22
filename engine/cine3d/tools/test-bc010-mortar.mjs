import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Raycaster,Vector3,Matrix4} from 'three';
import {buildSetDraft} from '../engine/draft-sets.js';

const def=JSON.parse(fs.readFileSync(new URL('../../assets/BC010.json',import.meta.url)));
assert.equal(def.scene.mosaicStyle,'bedded-tesserae');
const old=structuredClone(def);delete old.scene.mosaicStyle;
function measure(def){
  const {group}=buildSetDraft(def);group.updateMatrixWorld(true);
  const tiles=group.getObjectByName('BC010 tesserae'),mortar=group.getObjectByName('BC010 mortar'),bed=group.getObjectByName('BC010 ground');
  const ray=new Raycaster(),p=new Vector3(),q=new Vector3(),origin=new Vector3(),down=new Vector3(0,-1,0),up=new Vector3(0,1,0),m=new Matrix4();
  let floating=0,exposed=0,low=Infinity,high=-Infinity,baseAboveBed=0;
  for(let i=0;i<tiles.count;i++){
    tiles.getMatrixAt(i,m);
    p.set(0,-.5,0).applyMatrix4(m);q.set(0,.5,0).applyMatrix4(m);
    ray.set(origin.set(p.x,2,p.z),down);
    const floor=ray.intersectObject(mortar,false)[0]?.point.y;
    assert(Number.isFinite(floor));
    const gap=p.y-floor;
    floating+=Number(gap>.01);
    exposed+=Number(q.y>floor+.012);
    low=Math.min(low,gap);high=Math.max(high,gap);
    if(i%31===0){
      const terrain=ray.intersectObject(bed,false)[0]?.point.y;
      ray.set(origin.set(p.x,-2,p.z),up);
      const base=ray.intersectObject(mortar,false)[0]?.point.y;
      assert(Number.isFinite(terrain)&&Number.isFinite(base));
      baseAboveBed+=Number(base>terrain);
    }
  }
  return {count:tiles.count,floating,exposed,low:+low.toFixed(6),high:+high.toFixed(6),baseAboveBed,baseSamples:Math.ceil(tiles.count/31)};
}
const before=measure(old),after=measure(def);
assert.equal(before.count,after.count);
assert(before.floating===before.count&&after.floating===0&&after.exposed===after.count);
assert(after.low>-.010&&after.high<-.004);
assert(before.baseAboveBed>0&&after.baseAboveBed===0);
console.log(JSON.stringify({before,after}));
