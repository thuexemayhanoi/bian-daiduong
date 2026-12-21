import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Raycaster,Vector3} from 'three';
import {buildSetDraft} from '../engine/draft-sets.js';

const def=JSON.parse(fs.readFileSync(new URL('../../assets/BC021.json',import.meta.url)));
const {group,update}=buildSetDraft(def);
const rain=group.getObjectByName('BC021 descending rain');
const {position:p,color:c}=rain.geometry.attributes;
assert.equal(p.count,4400);
assert.equal(c.itemSize,4);
const water=group.children.find(o=>o.geometry?.type==='PlaneGeometry');
const ray=new Raycaster(),origin=new Vector3(),down=new Vector3(0,-1,0);
let checks=0,minClearance=Infinity,wraps=0,maxWrapAlpha=0,fallSamples=0;
let prev=p.array.slice(),prevColor=c.array.slice();
for(let f=1;f<=36;f++){
  update(f/12);
  group.updateMatrixWorld(true);
  for(let i=0;i<p.count;i+=2){
    const delta=p.getY(i)-prev[3*i+1],alpha=c.getW(i+1);
    assert(alpha>=0&&alpha<=.39);
    if(delta>0){
      wraps++;
      maxWrapAlpha=Math.max(maxWrapAlpha,alpha,prevColor[4*(i+1)+3]);
    }else{
      assert(delta<-.23&&delta>-.52);
      assert(Math.abs(p.getX(i)-prev[3*i]+.22*delta)<6e-6);
      fallSamples++;
    }
    if(alpha>.001&&(i/2)%107===f%11){
      for(const vertex of [i,i+1]){
        ray.set(origin.set(p.getX(vertex),12,p.getZ(vertex)),down);
        const h=ray.intersectObject(water,false)[0]?.point.y;
        assert(Number.isFinite(h));
        minClearance=Math.min(minClearance,p.getY(vertex)-h);
        checks++;
      }
    }
  }
  prev.set(p.array);
  prevColor.set(c.array);
}
assert(checks>1000&&minClearance>.02);
assert(wraps>1000&&maxWrapAlpha<.006);
console.log(JSON.stringify({streaks:p.count/2,fallSamples,wraps,maxWrapAlpha,minClearance,waterRaySamples:checks}));
