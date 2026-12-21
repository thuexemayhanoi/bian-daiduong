// Deterministic engineering checks for revised SV072–076. They do not certify image QA.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import {buildPreviewAsset} from '../engine/asset-builders.js';

const dir=new URL('../../assets/',import.meta.url);
const start=id=>buildPreviewAsset(JSON.parse(fs.readFileSync(new URL(id+'.json',dir),'utf8')));
const box=o=>new THREE.Box3().setFromObject(o);
const vec=()=>new THREE.Vector3();
const actions=['cruise','attack_surge'];
function runFrames(update,fn){
 for(const action of actions)for(let frame=0;frame<48;frame++){update(frame/24,action);fn(frame,action);}
}
const results={};
{
 const {group,update}=start('SV072'),shrimp=group.getObjectByName('vent-shrimp'),crab=group.getObjectByName('vent-crab');
 assert(shrimp&&crab);
 const paddles=group.getObjectsByProperty('name','shrimp-swimmeret');assert.equal(paddles.length,10);
 let minGap=Infinity,minRot=Infinity,maxRot=-Infinity;
 runFrames(update,()=>{
   minGap=Math.min(minGap,box(crab).min.x-box(shrimp).max.x);
   minRot=Math.min(minRot,paddles[0].rotation.x);maxRot=Math.max(maxRot,paddles[0].rotation.x);
 });
 assert(minGap>.015,'SV072 bounding boxes intersect');
 assert(maxRot-minRot>.20,'SV072 missing swimmeret motion');
 results.SV072={sampledFrames:96,swimmerets:paddles.length,groupGap:minGap,swimmeretRange:[minRot,maxRot]};
}
{
 const {group,update}=start('SV073');
 const vertebral=group.getObjectsByProperty('name','vertebral-scute'),costal=group.getObjectsByProperty('name','costal-scute');
 assert.equal(vertebral.length,5);assert.equal(costal.length,8);
 const fore=group.getObjectsByProperty('name','front-flipper'),hind=group.getObjectsByProperty('name','hind-flipper');
 assert.equal(fore.length,2);assert.equal(hind.length,2);
 let a=Infinity,b=-Infinity;
 runFrames(update,()=>{a=Math.min(a,fore[0].rotation.z);b=Math.max(b,fore[0].rotation.z)});
 assert(b-a>.40);
 results.SV073={sampledFrames:96,vertebral:5,costal:8,frontFlippers:2,hindFlippers:2,frontRange:[a,b]};
}
{
 const {group,update}=start('SV074'),body=group.getObjectByName('dolphin-body'),tail=group.getObjectByName('dolphin-fluke-joint');
 assert(body&&tail);
 let maxRootError=0,minY=Infinity,maxY=-Infinity;
 const pos=body.geometry.getAttribute('position'),n=38;
 runFrames(update,()=>{
  const center=i=>{
   const t=vec();for(let k=0;k<n;k++)t.add(vec().fromBufferAttribute(pos,i*n+k));return t.multiplyScalar(1/n);
  };
  const a=center(0),b=center(1),f=(tail.position.z-a.z)/(b.z-a.z),anchor=a.clone().lerp(b,f);
  // Tail joint is attached inside the interpolated body; small allowance for nonlinear displacement.
  maxRootError=Math.max(maxRootError,anchor.distanceTo(tail.position));
  minY=Math.min(minY,tail.position.y);maxY=Math.max(maxY,tail.position.y);
 });
 assert(maxRootError<.015,'SV074 root is not following the fluke peduncle');
 assert(maxY-minY>.12);
 results.SV074={sampledFrames:96,tailRootMaxError:maxRootError,tailRange:[minY,maxY]};
}
{
 const {group,update}=start('SV075'),jelly=group.getObjectsByProperty('name','moon-jelly'),fringe=group.getObjectsByProperty('name','jelly-fringe');
 assert.equal(jelly.length,3);assert.equal(fringe.length,192);
 let a=Infinity,b=-Infinity;
 runFrames(update,()=>{a=Math.min(a,fringe[0].rotation.z);b=Math.max(b,fringe[0].rotation.z)});
 assert(b-a>.20);
 results.SV075={sampledFrames:96,models:3,illustrativeFringeCount:192,fringeRange:[a,b]};
}
{
 const {group,update}=start('SV076'),fins=group.getObjectsByProperty('name','squid-flex-fin');
 assert.equal(fins.length,10);
 let minY=Infinity,maxY=-Infinity,maxRootMovement=0;
 const initial=fins.map(f=>f.geometry.attributes.position.array.slice());
 runFrames(update,()=>{
   fins.forEach((f,j)=>{
    const v=f.geometry.attributes.position,mid=12*9+8;
    minY=Math.min(minY,v.getY(mid));maxY=Math.max(maxY,v.getY(mid));
    for(let r=0;r<25;r++){
      maxRootMovement=Math.max(maxRootMovement,Math.abs(v.getY(r*9)-initial[j][r*9*3+1]));
    }
   })
 });
 assert(maxRootMovement<1e-6,'SV076 membrane root should remain attached');
 assert(maxY-minY>.09);
 results.SV076={sampledFrames:96,fins:10,rootMovement:maxRootMovement,edgeRange:[minY,maxY]};
}
console.log(JSON.stringify(results,null,2));
console.log('PASS lot17 engineered constraints; visual, source fidelity and final shot QA still pending.');
