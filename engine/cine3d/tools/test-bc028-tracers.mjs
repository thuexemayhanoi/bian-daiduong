import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Raycaster,Vector3} from 'three';
import {buildSetDraft} from '../engine/draft-sets.js';

const def=JSON.parse(fs.readFileSync(new URL('../../assets/BC028.json',import.meta.url)));
const m=buildSetDraft(def),water=m.group.children.find(o=>o.isMesh),cloud=m.group.children.find(o=>o.isPoints);
const pos=cloud.geometry.attributes.position,col=cloud.geometry.attributes.color;
assert.equal(pos.count,2100);assert.equal(col.itemSize,4);
m.group.updateMatrixWorld(true);
const ray=new Raycaster(),down=new Vector3(0,-1,0),before=new Float32Array(pos.count),priorAlpha=new Float32Array(pos.count);
let wraps=0,maxSeam=0,minGap=Infinity,maxGap=-Infinity,checks=0;
const up=[0,0],downstream=[0,0];
for(let f=0;f<=120;f++){
  m.update(f/60);
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),a=col.getW(i);
    assert([x,y,z,a].every(Number.isFinite));
    assert(a>=0 && a<=1);
    if(f&&z<before[i]){
      assert(before[i]-z>25);
      wraps++;maxSeam=Math.max(maxSeam,a,priorAlpha[i]);
    }
    if(f&&z>=before[i])assert(z-before[i]<=.033);
    before[i]=z;priorAlpha[i]=a;
    if(f%5===0&&i%93===0){
      ray.set(new Vector3(x,8,z),down);
      const hit=ray.intersectObject(water,false)[0];
      assert(hit);
      const gap=y-hit.point.y;
      checks++;minGap=Math.min(minGap,gap);maxGap=Math.max(maxGap,gap);
    }
    if(f%5===0){
      const bin=z<-3?up:z>6?downstream:null;
      if(bin){bin[0]+=x*x;bin[1]++;}
    }
  }
}
const widthRatio=Math.sqrt((downstream[0]/downstream[1])/(up[0]/up[1]));
assert(wraps>80&&maxSeam<.002);
assert(checks>=500&&minGap>.05&&maxGap<.70);
console.log(JSON.stringify({wraps,maxSeam,checks,minGap,maxGap,downstreamToUpstreamRmsWidth:widthRatio}));
assert(widthRatio>1.35);
