import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Raycaster,Vector3} from 'three';
import {buildSetDraft} from '../engine/draft-sets.js';

const def=JSON.parse(fs.readFileSync(new URL('../../assets/BC026.json',import.meta.url)));
const legacy=structuredClone(def);delete legacy.scene.glowStyle;
const models=[buildSetDraft(legacy),buildSetDraft(def)];
const result=models.map(m=>({count:0,below:0,outside:0,low:Infinity,high:-Infinity,points:m.group.children.find(o=>o.isPoints).geometry.attributes.position.count}));
const ray=new Raycaster();
const down=new Vector3(0,-1,0);
const rgb0=models[1].group.children.find(o=>o.isPoints).geometry.attributes.color.array.slice();
for(let f=0;f<24;f++){
  for(const [i,m] of models.entries()){
    m.update(f/12);m.group.updateMatrixWorld(true);
    const water=m.group.children.find(o=>o.isMesh);
    const cloud=m.group.children.find(o=>o.isPoints);
    const a=cloud.geometry.attributes.position,q=result[i];
    for(let j=f%7;j<a.count;j+=117){
      const x=a.getX(j),y=a.getY(j),z=a.getZ(j);
      assert([x,y,z].every(Number.isFinite));
      if(Math.abs(x)>=43.5||Math.abs(z)>=43.5)continue;
      ray.set(new Vector3(x,2,z),down);
      const hit=ray.intersectObject(water,false)[0];
      assert(hit,'expected surface hit within plane');
      const gap=y-hit.point.y;
      q.count++;q.below+=Number(gap<0);q.outside+=Number(gap<.013||gap>.037);
      q.low=Math.min(q.low,gap);q.high=Math.max(q.high,gap);
    }
  }
}
const rgb1=models[1].group.children.find(o=>o.isPoints).geometry.attributes.color.array;
assert.equal(result[0].points,result[1].points);
assert(result[0].below>0,'legacy must exhibit intersection in sampled positions');
assert(result[1].count>500&&result[1].outside===0,'new points must hug the rendered surface');
assert(rgb1.every(Number.isFinite));
const changing=rgb1.reduce((n,v,i)=>n+(i%3===2 && Math.abs(v-rgb0[i])>.02?1:0),0);
assert(changing>180,'expect varied local intensity over the diagnostic');
console.log(JSON.stringify({legacy:result[0],surface:result[1],pointsWithChangedBlueComponent:changing}));
