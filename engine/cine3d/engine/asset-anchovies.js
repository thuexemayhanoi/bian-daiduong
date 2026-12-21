// Northern anchovy feeding school. One model unit is a nominal fish length.
// A turn propagates down the school with small individual offsets.
import * as T from 'three';
import {grid,joint,mat,oval,section,swim} from './asset-swimmers.js';
const {cos,sin,PI}=Math,clamp=x=>T.MathUtils.clamp(x,0,1);
const color=h=>new T.Color(h);
const globe=new T.SphereGeometry(1,10,7),rim=mat('#d2c7a2'),pupil=mat('#061423');
function anchovy(parent){
 const g=joint(parent,'anchovy');
 const rows=[[-.39,.008,-.012,.012],[-.32,.019,-.023,.023],[-.116,.042,-.059,.057],
 [.085,.056,-.079,.078],[.23,.056,-.082,.079],[.285,.052,-.039,.079],[.342,.045,.002,.074],
 [.425,.034,.011,.059],[.451,.027,.011,.048],[.468,0,.027,.027]];
 const body=grid(g,'anchovy-body',64,28,(u,a)=>{
  const z=-.39+u*.858,[w,lo,hi]=section(rows,z),f=cos(a);
  const c=color('#93acb4').lerp(color('#11464a'),clamp(f*1.92))
   .lerp(color('#cbd3cb'),clamp(-f*2.12)).lerp(color('#e1e3d4'),.56*clamp(1-5*Math.abs(f-.12)));
  const seam=z-.198-.032*f*f;
  if(seam>0&&seam<.069)c.lerp(color('#acc1ac'),.42);
  if(Math.abs(seam)<.009)c.lerp(color('#592438'),.81);
  c.multiplyScalar(1+.127*sin(14*a+2.27*cos(151*z))*cos(141*z));
  c.multiplyScalar(.96+.051*cos(124*z+f*3));
  return [-w*sin(a),lo+(hi-lo)*(.5+.5*f),z,c];
 },.36);
 const parts=[body];
 for(const s of [-1,1]){
  // Forked caudal lobes and paired pectorals.
  parts.push(grid(g,'fork',11,8,(u,a)=>{
   const f=sin(PI*u)**.64;
   return [.008*f*cos(a),s*u*.114,-.371-.155*u**1.28-.036*(f+.68)*s*sin(a)*(1-u**3),color('#558490')];
  }));
  grid(g,'pectoral',8,8,(u,a)=>{
   const f=sin(PI*u)**.61;
   return [s*(.039+.059*u),-.031-.04*u+.013*f*cos(a),.218-.155*u+.04*s*f*sin(a),color('#809c9c')];
  });
  for(const [name,r,c,d] of [['orbit',.025,rim,0],['pupil',.017,pupil,.007]]){
   const eye=oval(g,name,c,[s*(.046+d),.037,.337],[.009,r,r]);
   eye.geometry=globe;
  }
 }
 for(const s of [-1,1]){
  const z=s>0?.021:-.149;
  parts.push(grid(g,s>0?'dorsal':'anal',9,8,(u,a)=>{
   const f=(1-u)**.65;
   return [.006*f*cos(a),s*((s>0?.062:.041)+(s>0?.083:.058)*u),z-u*.085-.068*s*sin(a)*f,color('#4a7380')];
  }));
 }
 const jaw=joint(g,'jaw',[0,-.034,.244]);
 grid(jaw,'dentary',14,14,(u,a)=>{
  const f=(1-u**3)**.56,c=color('#a7bebe').lerp(color('#805151'),clamp(2*cos(a)));
  return [-.045*f*sin(a),(.017+.011*(1-u))*f*cos(a)-.023+.044*u,.191*u,c];
 });
 grid(jaw,'gill',12,14,(u,a)=>{
  const r=.044*(1-u*u)**.67;
  return [-r*sin(a),r*cos(a)+.016*u,.09*u,color('#773943')];
 });
 const bend=swim(parts,.214,.576,15.01,9.54);
 return {g,pose(t,q){
  bend(t,q);
  jaw.rotation.x=.18+.146*sin(t*5.18);
 }};
}
export function anchovies(d){
 const group=new T.Group(),school=joint(group,'school');
 const members=Array.from({length:22},(_,i)=>{
  const a=2.399963*i,r=.268*Math.sqrt(i+.5),z=.911*cos(5.291*i)+.159*sin(3.182*i);
  const {g,pose}=anchovy(school);
  g.scale.setScalar(.846+.139*sin(3.61*i)**2);
  return {a,x:r*cos(a),y:r*sin(a),z,g,pose};
 });
 function update(t,action){
  const q=action==='attack_surge'?1:.65;
  school.rotation.y=.29*sin(2.02*t);
  school.rotation.z=.21*cos(1.83*t);
  for(const {a,x,y,z,g,pose} of members){
   const wave=t*2.7+z*.403,spread=.96+.062*cos(wave);
   g.position.set(x*spread+.022*sin(2*t+a),y*spread+.018*cos(3*t+a),z+.141*sin(wave));
   g.rotation.y=.103*q*sin(wave+a);
   g.rotation.x=.084*sin(wave-.44*a);
   pose(t+.11*a,q);
  }
 }
 group.userData={id:d.id,sourceTags:[d.evidence]};
 update(0);
 return {group,update};
}
