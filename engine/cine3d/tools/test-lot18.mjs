// Engineering-only verification for SV077–080; not visual QA or biology certification.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import {buildPreviewAsset} from '../engine/asset-builders.js';
const root=new URL('../../assets/',import.meta.url);
const build=id=>buildPreviewAsset(JSON.parse(fs.readFileSync(new URL(id+'.json',root),'utf8')));
const pose=(update,fn)=>{for(const action of ['cruise','attack_surge'])for(let i=0;i<48;i++){update(i/12,action);fn();}};
const result={};
{
 const {group,update}=build('SV077'),body=group.getObjectByName('humpback-body'),tail=group.getObjectByName('humpback-fluke-joint');
 assert(body&&tail);const p=body.geometry.attributes.position;
 let maxError=0,lo=Infinity,hi=-Infinity;
 const center=i=>{const v=new THREE.Vector3();for(let k=0;k<36;k++)v.add(new THREE.Vector3().fromBufferAttribute(p,i*36+k));return v.multiplyScalar(1/36);};
 pose(update,()=>{const a=center(0),b=center(1),v=a.clone().lerp(b,(tail.position.z-a.z)/(b.z-a.z));maxError=Math.max(maxError,v.distanceTo(tail.position));lo=Math.min(lo,tail.position.y);hi=Math.max(hi,tail.position.y);});
 assert(maxError<.02);assert(hi-lo>.15);
 result.SV077={frames:96,rootMaxError:maxError,tailRange:[lo,hi]};
}
{
 const {group,update}=build('SV078'),star=group.getObjectByName('benthic-star'),feet=group.getObjectsByProperty('name','star-tube-foot-proxy');
 assert(star);assert.equal(feet.length,80);
 let lo=Infinity,hi=-Infinity;pose(update,()=>{lo=Math.min(lo,star.scale.x);hi=Math.max(hi,star.scale.x);});
 assert(hi-lo>.04);
 result.SV078={frames:96,illustrativeTubeFeet:feet.length,starXScaleRange:[lo,hi]};
}
{
 const {group,update}=build('SV079'),branches=group.getObjectsByProperty('name','coral-organic-branch');
 assert.equal(branches.length,28);
 pose(update,()=>{for(const o of branches){assert(o.geometry.attributes.position.array.every(Number.isFinite));}});
 result.SV079={frames:96,curvedBranches:branches.length};
}
{
 const {group,update}=build('SV080');
 const first=new THREE.Box3().setFromObject(group).getSize(new THREE.Vector3());let lo=Infinity,hi=-Infinity;
 pose(update,()=>{const span=new THREE.Box3().setFromObject(group).getSize(new THREE.Vector3()).x;lo=Math.min(lo,span);hi=Math.max(hi,span);});
 assert(first.length()>0);assert(hi-lo>.10);
 result.SV080={frames:96,wingExtent:[lo,hi]};
}
console.log(JSON.stringify(result,null,2));console.log('PASS lot18 engineering checks only; visual QA pending.');
