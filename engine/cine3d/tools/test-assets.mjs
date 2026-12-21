import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import { LOOKS } from '../engine/looks.js';
import { OCEAN_SETS } from '../engine/ocean-sets.js';
import { makeCharacter, pose } from '../engine/rig.js';
import { buildPreviewAsset, graphicMarkup } from '../engine/asset-builders.js';
const dir=new URL('../../assets/',import.meta.url);
const read=n=>JSON.parse(fs.readFileSync(new URL(n,dir),'utf8'));
const cat=read('catalog.json');
const sizes={SV:80,PT:26,BC:31,NG:10,DH:8,AT:6};
const expected=Object.entries(sizes).flatMap(([p,c])=>Array.from({length:c},(_,i)=>p+String(i+1).padStart(3,'0'))).sort();
assert.deepEqual(cat.map(x=>x.id).sort(),expected);
const snap=g=>{g.updateMatrixWorld(true);const o=[];
 g.traverse(n=>{
   o.push(...n.matrixWorld.elements);
   // Charybdis animates vertices in place, with a fixed world matrix.
   if(g.userData.id==='SV054'&&n.name==='water'){
     for(const vertex of n.geometry.attributes.position.array)o.push(vertex);
   }
 });
 return o;};
const tris=g=>{let n=0;g.traverse(o=>{if(o.isMesh)n+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);});return n;};
const ids=process.argv.slice(2);
const extras=ids.some(id=>id.startsWith('XP'))?read('supplements.json'):[];
assert(extras.every(x=>/^XP\d{3}$/.test(x.id)&&x.scope==='OPTIONAL_NOT_PART_OF_161'));
for(const id of ids){
 const d=read(id+'.json');assert.equal(d.id,id);assert([...cat,...extras].some(e=>e.id===id));
 if(d.type==='graphic'||d.type==='audio'){
   const wide=graphicMarkup(d,'wide'),vert=graphicMarkup(d,'vertical');
   assert(wide.includes('viewBox="0 0 768 432"'));assert(vert.includes('viewBox="0 0 450 800"'));
   assert(d.labels.every(x=>wide.includes(x)&&vert.includes(x)));
   if(d.builder==='esca-diagram')for(const svg of [wide,vert]){
     for(const name of ['marker','legend'])assert.deepEqual([...svg.matchAll(new RegExp('data-'+name+'="([123])"','g'))].map(m=>m[1]),['1','2','3']);
     assert(svg.includes('Melanocetus johnsonii')&&svg.includes('KHÔNG THEO TỈ LỆ'));
   }
   assert(!/NaN|Infinity/.test(wide+vert));console.log(id,'PASS SVG canvas and labels; not visual');continue;
 }
 if(id==='SV001'){
   for(const filmScale of [1,10]){
     const character=makeCharacter(LOOKS.photoreal,{kind:'asset',def:d,filmScale});
     const size=new THREE.Box3().setFromObject(character).getSize(new THREE.Vector3());
     assert(Math.abs(size.z-d.length_m*filmScale)<1e-6);
     const light=character.getObjectByProperty('isPointLight',true);
     for(const action of ['attack','idle_swim']){
       pose(character,{T:1.25,action});
       assert(light.intensity>0 && light.intensity<.1);
       assert(light.distance>size.z*.15 && light.distance<size.z*.4);
       character.traverse(o=>{
         if(o.isMesh)assert(o.geometry.attributes.position.array.every(Number.isFinite));
       });
     }
   }
 }
 let g,tick;
 if(d.type==='set'&&d.preset&&d.builder!=='set-draft'){const b=OCEAN_SETS[d.preset](LOOKS.photoreal,d.options);g=b.group;tick=b.update;}
 else if(d.builder==='engine-kind'){g=makeCharacter(LOOKS.photoreal,d.spec);tick=(t,a)=>pose(g,{T:t,u:.63,action:a});}
 else{const b=buildPreviewAsset(d);g=b.group;tick=b.update;}
 if(['SV002','SV003','SV004','SV005'].includes(id)){
   const lenses=g.getObjectsByProperty('name','lens'),hood=g.getObjectByName('dome');
   const teeth=g.getObjectsByProperty('name','fang');
   const barb=g.getObjectByName('barbel'),sac=g.getObjectByName('sac'),throat=g.getObjectByName('throat');
   const sample=(o,i)=>o.localToWorld(new THREE.Vector3().fromBufferAttribute(o.geometry.attributes.position,i));
   let maxLens=0,minGap=Infinity,maxBarb=-Infinity,maxThroat=0;
   for(const act of ['cruise','attack_surge'])for(let f=0;f<48;f++){
     tick(f/24,act);g.updateMatrixWorld(true);
     if(id==='SV003'){
       assert.equal(lenses.length,2);
       for(const l of lenses)for(let i=0;i<l.geometry.attributes.position.count;i++){
         maxLens=Math.max(maxLens,hood.worldToLocal(sample(l,i)).length());
       }
     }
     if(id==='SV002'||id==='SV004'){
       const upper=teeth.filter(t=>t.parent===g),lower=teeth.filter(t=>t.parent!==g);
       assert.equal(upper.length,id==='SV002'?12:16);assert.equal(upper.length,lower.length);
       const lines=ts=>ts.map(t=>Array.from({length:11},(_,i)=>{
          const a=sample(t,8*i),b=sample(t,8*i+4);
          return {p:a.clone().lerp(b,.5),r:a.distanceTo(b)/2};
       }));
       const top=lines(upper),bottom=lines(lower);
       for(const row of top)for(const col of bottom)for(const a of row)for(const b of col){
         minGap=Math.min(minGap,a.p.distanceTo(b.p)-a.r-b.r);
       }
       if(barb)for(let i=8*6;i<barb.children[0].geometry.attributes.position.count;i++){
          maxBarb=Math.max(maxBarb,g.worldToLocal(sample(barb.children[0],i)).y);
       }
     }
     if(id==='SV005'){
       maxThroat=Math.max(maxThroat,throat.worldToLocal(sample(sac,0)).length());
       const tail=g.getObjectByName('eel-back'),end=g.getObjectByName('caudal-tip');
       assert(end.getWorldPosition(new THREE.Vector3()).distanceTo(sample(tail,80*36))<.004);
     }
   }
   console.log(id,id==='SV003'?{maxLens}:id==='SV005'?{maxThroat}:barb?{minGap,maxBarb}:{minGap});
   assert(maxLens<1 && minGap>.001 && maxBarb<-.175 && maxThroat<1);
 }
 if(['SV006','SV007','SV008'].includes(id)){
   const glass=id==='SV007';
   const limbs=g.getObjectsByProperty('name',glass?'short-arm':'webbed-arm');
   const threads=g.getObjectsByProperty('name',glass?'tentacle':'filament');
   assert.equal(limbs.length,8);
   assert.equal(threads.length,id==='SV008'?0:2);
   assert.equal(g.getObjectsByProperty('name','swimming-fin').length,2);
   const point=(o,i)=>new THREE.Vector3().fromBufferAttribute(o.geometry.attributes.position,i);
   let gap=Infinity;
   for(const action of ['cruise','attack_surge'])for(let i=0;i<48;i++){
     tick(i/24,action);
     const rows=glass?36:40;
     for(let r=0;r<=rows;r++){
       const pts=(glass?[...limbs,...threads]:limbs).map(limb=>{
         const a=point(limb,r*12),b=point(limb,r*12+6);
         return [a.clone().lerp(b,.5),a.distanceTo(b)*.5];
       });
       for(let j=0;j<pts.length;j++)for(let k=0;k<j;k++){
         const [a,ra]=pts[j],[b,rb]=pts[k];
         gap=Math.min(gap,a.distanceTo(b)-ra-rb);
       }
     }
     if(id==='SV006'){
        for(const thread of threads)for(let j=9;j<49;j++){
          const p=point(thread,j*7);
          assert(Math.hypot(p.x,p.y)>.2);
        }
     }
   }
   console.log(id,'minimum sampled arm separation',gap);assert(gap>.001);
 }
 if(['SV009','SV010','SV022','SV023'].includes(id)){
   const whale=id==='SV022'||id==='SV023';
   const body=g.getObjectByName(whale?'cetacean-body':'demersal-body');
   const end=g.getObjectByName(whale?'fluke-joint':'caudal');
   const fins=g.getObjectsByProperty('name',whale?'whale-flipper':'pectoral');
   if(whale)assert.equal(g.getObjectsByProperty('name','fluke-lobe').length,2);
   assert.equal(fins.length,2);
   const ray=new THREE.Raycaster(),down=new THREE.Vector3(0,-1,0);
   let count=0;
   for(const action of ['cruise','attack_surge'])for(let i=0;i<48;i++){
     tick(i/24,action);g.updateMatrixWorld(true);
     assert(body.geometry.attributes.position.array.every(Number.isFinite));
     const bumps=g.getObjectsByProperty('name','knuckle');
     assert.equal(bumps.length,id==='SV023'?6:0);
     for(const joint of [...fins,end,...bumps]){
       const c=joint.getWorldPosition(new THREE.Vector3());
       ray.set(c.clone().addScaledVector(down,-1),down);
       const top=ray.intersectObject(body)[0];
       ray.set(c.clone().addScaledVector(down,1),down.clone().negate());
       const bottom=ray.intersectObject(body)[0];
       if(top && bottom && top.point.y>c.y && bottom.point.y<c.y)count++;
     }
   }
   console.log(id,'attachment points inside body',count);assert.equal(count,id==='SV023'?864:288);
 }
 if(id==='SV011'||id==='SV012'){
   const find=name=>g.getObjectsByProperty('name',name);
   assert.equal(find('gill-slit').length,id==='SV011'?10:12);
   const teeth=find('cusp'),body=find('shark-skin')[0],root=find('dental-root')[0];
   assert.equal(teeth.length,id==='SV011'?40:120);
   let clearance=1,travel=0;
   for(const action of ['cruise','attack_surge'])for(let i=0;i<48;i++){
     tick(i/24,action);g.updateMatrixWorld(true);
     const heights=teeth.map(m=>root.worldToLocal(m.localToWorld(new THREE.Vector3(0,.5,0))).y);
     clearance=Math.min(clearance,Math.min(...heights.slice(teeth.length/2))-Math.max(...heights.slice(0,teeth.length/2)));
     assert(body.geometry.attributes.position.array.every(Number.isFinite));
     travel=Math.max(travel,Math.abs(body.geometry.attributes.position.getX(0)));
   }
   console.log(id,'vertical cusp gap and lateral tail travel',clearance,travel);
   assert(clearance>.01 && travel>.25);
   for(const m of teeth){
     const base=m.localToWorld(new THREE.Vector3(0,-.5,0)),bed=m.parent.children.find(n=>n.name==='tooth-bed');
     const dir=new THREE.Vector3(0,1,0);
     for(const sign of [1,-1]){
       const ray=new THREE.Raycaster(base.clone().addScaledVector(dir,sign),dir.clone().multiplyScalar(-sign));
       assert(ray.intersectObject(bed)[0]?.distance<1,'detached dental cusp '+m.position.toArray());
     }
   }
 }
 if(id==='SV013'){
   const stems=g.getObjectsByProperty('name','riftia-tube');
   assert.equal(stems.length,23);
   const plumes=g.getObjectsByProperty('name','red-plume');
   assert.equal(plumes.length,23);
   g.updateMatrixWorld(true);
   const zero=stems.map(o=>o.matrixWorld.clone());
   let gap=Infinity;
   for(let k=0;k<241;k++){
     const y=.005*k,sections=[];
     for(const stem of stems){
       const pos=stem.geometry.attributes.position,level=60*(1-y/pos.getY(0));
       if(level<0)continue;
       const i=Math.min(Math.floor(level),59),read=(row,j)=>new THREE.Vector3().fromBufferAttribute(pos,row*14+j);
       const sample=j=>read(i,j).lerp(read(i+1,j),level-i);
       const l=sample(0),r=sample(7),p=stem.localToWorld(l.clone().lerp(r,.5)),w=l.distanceTo(r)/2;
       for(const [point,width] of sections)gap=Math.min(gap,p.distanceTo(point)-w-width);
       sections.push([p,w]);
     }
   }
   console.log(id,'minimum tube clearance at 241 levels',gap);assert(gap>.01);
   for(let f=0;f<96;f++){
     tick(f/24,f<48?'cruise':'attack_surge');g.updateMatrixWorld(true);
     assert(stems.every((m,i)=>m.matrixWorld.equals(zero[i])));
     assert(plumes.every(m=>m.scale.y>.27 && m.scale.y<=1));
   }
 }
 if(id==='SV014'){
   for(const [name,n] of [['walking-leg',14],['pereonite',7],['pleonite',5],['antenna',2]])assert.equal(g.getObjectsByProperty('name',name).length,n);
   let gap=Infinity,lowest=Infinity,highest=-Infinity;
   const feet=g.getObjectsByProperty('name','foot');
   assert.equal(feet.length,14);
   for(const action of ['cruise','attack_surge'])for(let i=0;i<48;i++){
     tick(i/24,action);g.updateMatrixWorld(true);
     const boxes=feet.map(m=>new THREE.Box3().setFromObject(m,true));
     for(let j=0;j<14;j++){
       lowest=Math.min(lowest,boxes[j].min.y);highest=Math.max(highest,boxes[j].min.y);
       if(j%7)gap=Math.min(gap,boxes[j-1].min.z-boxes[j].max.z);
     }
   }
   console.log(id,'foot box gap, vertical range',gap,lowest,highest);
   assert(gap>0 && highest-lowest>.02);
 }
 if(id==='SV015'||id==='SV016'){
   const atolla=id==='SV016';
   const arms=g.getObjectsByProperty('name',atolla?'marginal':'helmet-tentacle');
   assert.equal(arms.length,atolla?20:12);
   if(atolla){
     const long=g.getObjectsByProperty('name','trailer');
     assert.equal(long.length,1);
     arms.push(long[0]);
   }
   let gap=Infinity;
   for(const action of ['cruise','attack_surge'])for(let i=0;i<48;i++){
     tick(i/24,action);g.updateMatrixWorld(true);
     for(let j=0;j<=(atolla?40:38);j++){
       const ring=[];
       for(const arm of arms){
         const pos=arm.geometry.attributes.position;
         const point=k=>arm.localToWorld(new THREE.Vector3().fromBufferAttribute(pos,10*j+k));
         const a=point(0),b=point(5),p=a.clone().lerp(b,.5),r=a.distanceTo(b)/2;
         for(const [center,radius] of ring)gap=Math.min(gap,center.distanceTo(p)-r-radius);
         ring.push([p,r]);
       }
     }
   }
   console.log(id,'minimum clearance at matching tentacle stations',gap);assert(gap>.05);
 }
 if(id==='SV017'){
   const find=name=>g.getObjectsByProperty('name',name);
   for(const [name,n] of [['kiwa-leg',6],['kiwa-arm',2],['pincer',4],['setae',4]])assert.equal(find(name).length,n);
   let gap=Infinity;
   for(const action of ['cruise','attack_surge'])for(let i=0;i<48;i++){
     tick(i/24,action);g.updateMatrixWorld(true);
     for(const arm of find('kiwa-arm')){
       const [a,b]=arm.getObjectsByProperty('name','pincer').map(m=>new THREE.Box3().setFromObject(m,true));
       gap=Math.min(gap,Math.max(a.min.x-b.max.x,b.min.x-a.max.x));
     }
   }
   console.log(id,'minimum pincer box gap',gap);assert(gap>.002);
 }
 if(id==='SV018'){
   const mantle=g.getObjectByName('mantle'),shell=g.getObjectByName('iron-shell');
   assert.equal(g.getObjectsByProperty('name','sclerite').length,276);
   const p=shell.geometry.attributes.position,v=new THREE.Vector3();
   let minOverlap=Infinity;
   for(const action of ['cruise','attack_surge'])for(let i=0;i<48;i++){
     tick(i/24,action);g.updateMatrixWorld(true);
     const intoMantle=mantle.matrixWorld.clone().invert().multiply(shell.matrixWorld);
     let inside=0;
     for(let j=0;j<p.count;j++)if(v.fromBufferAttribute(p,j).applyMatrix4(intoMantle).lengthSq()<1)inside++;
     minOverlap=Math.min(minOverlap,inside);
   }
   console.log(id,'minimum shell vertices inside mantle',minOverlap);assert(minOverlap>0);
 }
 if(id==='PT011'){
   assert.equal(g.userData.displayOnly,true);
   const shape=g.getObjectByName('float-shell'),ball=g.getObjectByName('observation-ball');
   const bounds=o=>new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3());
   const aspect=bounds(shape).y/bounds(shape).z,relative=bounds(ball).y/bounds(shape).z;
   console.log('PT011 projected float and ball heights / float length',aspect,relative);
   assert(Math.abs(aspect-.25)<.02&&Math.abs(relative-.17)<.015);
   const local=ball.position.clone();
   for(let i=0;i<=48;i++){tick(i/24);assert(ball.position.equals(local));}
 }
 if(id==='SV070'){
   const body=g.getObjectByName('gel').geometry.attributes.position;
   const fins=g.getObjectsByProperty('name','softFin');
   assert.equal(fins.length,2);assert.equal(g.getObjectsByProperty('name','chestFan').length,2);
   for(let i=0;i<=48;i++){
     tick(i/24,'cruise');
     for(const fin of fins){
       const v=fin.geometry.attributes.position;
       for(let j=0;j<v.count;j+=2){
         // Median fin center and torso center share a displacement along the full swimming wave.
         const center=(body.getX(j*20)+body.getX(j*20+20))/2;
         assert(Math.abs(v.getX(j)-center)<1e-6);
         assert.equal(v.getZ(j),body.getZ(j*20));
       }
     }
   }
 }
 if(id==='SV071'){
   for(const [name,n] of [['gnathopod',4],['coxa',14],['uropod',6],['telsonLobe',2]]){
     assert.equal(g.getObjectsByProperty('name',name).length,n);
   }
   const claws=g.getObjectsByProperty('name','gnathopod');
   let last;
   for(let i=0;i<48;i++){
     tick(i/24,'cruise');
     const xyz=claws.map(o=>o.getWorldPosition(new THREE.Vector3()));
     if(last)xyz.forEach((v,k)=>assert(v.distanceTo(last[k])<.055));
     last=xyz;
   }
 }
 if(id==='SV068'){
   for(const n of ['hindWeb','foreWeb'])assert.equal(g.getObjectsByProperty('name',n).length,2);
   const rear=g.getObjectByName('hind'),coat=g.getObjectByName('coat');
   assert.equal(coat.geometry.attributes.color.count,coat.geometry.attributes.position.count);
   for(let i=0;i<48;i++){
     tick(i/24,'cruise');
     assert.equal(rear.rotation.x,0);
     assert(Math.abs(rear.rotation.y-.42*Math.sin(i*3.9/24-.82))<1e-6);
   }
 }
 if(id==='BC018'){
   const bed=g.getObjectByName('silt'),lamp=g.getObjectByName('inspection-light');
   assert(bed.receiveShadow&&lamp.castShadow&&lamp.isSpotLight);
   assert.equal(g.getObjectsByProperty('isDirectionalLight',true).length,0);
   const b=g.getObjectByName('hadal-motes');
   tick(0);const rest=b.position.clone();tick(1.5);assert(b.position.distanceTo(rest)>.1);
   const ray=new THREE.Raycaster();
   let minClearance=Infinity;
   for(let i=0;i<24;i++){
     const u=i/23,f=u*u*(3-2*u);
     ray.set(new THREE.Vector3(-2.91+3.65*f,1.83-.69*f,5.56-1.4*f),new THREE.Vector3(0,-1,0));
     const floor=ray.intersectObject(bed)[0];assert(floor);
     minClearance=Math.min(minClearance,floor.distance);
   }
   // Relative relief across the patch only. No georeferencing or absolute depths.
   const xSection=Array.from({length:81},(_,i)=>{
     ray.set(new THREE.Vector3(i*.25-10,12,0),new THREE.Vector3(0,-1,0));
     return ray.intersectObject(bed)[0].point.y;
   });
   const relief=h=>Math.max(...h)-Math.min(...h);
   const ratio=relief(xSection.slice(28,53))/relief(xSection);
   console.log('BC018 central relief / full section',ratio);
   assert(ratio>0 && ratio<.2);
   assert(minClearance>1);console.log('BC018 minimum camera clearance',minClearance);
 }
 if(id==='BC003'){
   const dome=g.getObjectByName('upperWater');
   assert.equal(dome.material.side,THREE.BackSide);
   assert.equal(g.children.filter(c=>c.isPoints).length,3);
   tick(1.35);
   assert.equal(dome.material.uniforms.time.value,1.35);
   for(const [pos] of d.scene.cameras)assert(new THREE.Vector3(...pos).length()<dome.geometry.parameters.radius);
 }
 if(id==='NG003'){
   const feet=g.getObjectsByProperty('name','shoe'),rope=g.getObjectByName('rope');
   const coil=g.getObjectByName('hanging-coil'),vec=()=>new THREE.Vector3();
   assert.equal(feet.length,2);
   tick(0,'work');
   const marks=feet.map(f=>f.getWorldPosition(vec()));
   assert(Math.abs(marks[0].y-marks[1].y)<.005);
   for(let i=0;i<=96;i++){
     tick(i/24,'work');
     g.updateMatrixWorld(true);
     feet.forEach((foot,j)=>assert(foot.getWorldPosition(vec()).distanceTo(marks[j])<1e-6,'Foot slide'));
     const end=rope.localToWorld(vec().set(0,.5,0));
     assert(end.distanceTo(coil.getWorldPosition(vec()))<1e-6,'Grip slip');
     assert(coil.localToWorld(vec().set(0,-.3,0)).y<end.y-.291,'Coil hangs down');
   }
 }
 if(id==='PT018'){
   assert.equal(g.getObjectsByProperty('name','mast').length,2);
   const sails=g.getObjectsByProperty('name','square-sail');
   assert.equal(sails.length,6);
   for(const panel of [...sails,g.getObjectByName('jib')]){
     const p=panel.geometry.attributes.position;
     tick(0);
     const rest=p.array.slice();
     tick(.6);
     assert(p.array.every(Number.isFinite));
     assert.deepEqual(p.array.slice(0,3),rest.slice(0,3));
     assert.notDeepEqual(p.array,rest);
     tick(0);
     assert.deepEqual(p.array,rest);
   }
 }
 if(id==='SV024'){
   const short=g.getObjectsByProperty('name','short-arm'),long=g.getObjectsByProperty('name','feeding-tentacle');
   assert.equal(short.length,8);
   assert.equal(long.length,2);
   assert.equal(g.getObjectsByProperty('name','posterior-fin').length,2);
   const zSize=o=>new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3()).z;
   const ratio=zSize(g.getObjectByName('mantle'))/zSize(g);
   console.log(id,'mantle length / total',ratio);
   assert(ratio>.27&&ratio<.31);
   // Compare the rings in common local space along the shared Z axis.
   for(let f=0;f<48;f++){
     tick(f/24,'cruise');
     for(let step=0;step<=120;step++){
       const z=.22+.023*step,prior=[];
       for(const o of short.concat(long)){
         const p=o.geometry.attributes.position;
         const end=p.getZ(p.count-1);
         if(z>end)continue;
         const idx=(p.count/16-1)*(z-p.getZ(0))/(end-p.getZ(0));
         const a=Math.floor(idx)*16,b=Math.min(p.count-16,a+16),u=idx%1;
         const get=i=>new THREE.Vector3().fromBufferAttribute(p,a+i).lerp(new THREE.Vector3().fromBufferAttribute(p,b+i),u);
         const center=get(0).lerp(get(8),.5),radius=center.distanceTo(get(0));
         for(const old of prior)assert(center.distanceTo(old.center)>radius+old.radius,'Arm intersection at '+z+' t='+f);
         prior.push({center,radius});
       }
     }
   }
 }
 if(id==='SV025'){
   const get=n=>g.getObjectsByProperty('name',n);
   const arms=get('short-arm'),long=get('tentacle'),clubs=get('tentacle-club');
   assert.equal(arms.length,8);assert.equal(long.length,2);assert.equal(clubs.length,2);
   assert.equal(get('colossal-fin').length,2);
   for(const club of clubs)assert.equal(club.getObjectsByProperty('name','swivel').length,24);
   const zSize=o=>new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3()).z;
   const ratio=zSize(get('colossal-mantle')[0])/zSize(g);
   console.log(id,'mantle length / total',ratio);assert(ratio>.43&&ratio<.48);
   let gap=Infinity;
   for(const action of ['cruise','attack_surge'])for(let f=0;f<48;f++){
     tick(f/24,action);
     for(let step=0;step<110;step++){
       const z=.13+.01*step,prior=[];
       for(const o of arms.concat(long)){
         const p=o.geometry.attributes.position,end=p.getZ(p.count-1);
         if(z>end)continue;
         const idx=(p.count/14-1)*(z-p.getZ(0))/(end-p.getZ(0));
         const a=Math.floor(idx)*14,b=Math.min(p.count-14,a+14);
         const get=i=>new THREE.Vector3().fromBufferAttribute(p,a+i).lerp(new THREE.Vector3().fromBufferAttribute(p,b+i),idx%1);
         const center=get(0).lerp(get(7),.5),radius=center.distanceTo(get(0));
         for(const old of prior)gap=Math.min(gap,center.distanceTo(old.center)-radius-old.radius);
         prior.push({center,radius});
       }
     }
   }
   console.log(id,'arm gap past crown',gap);assert(gap>0);
 }
 if(['SV026','SV027','SV028','SV029'].includes(id)){
   const find=n=>g.getObjectsByProperty('name',n);
   const shark=id==='SV026'||id==='SV027',sail=id==='SV029';
   const body=find('pelagic-skin')[0],fin=find('caudal-lobe');
   assert.equal(find('pectoral').length,2);assert.equal(fin.length,2);
   assert.equal(find('operculum-or-slit').length,shark?10:2);
   assert.equal(find('pelvic').length,id==='SV028'?0:2);
   const size=m=>new THREE.Box3().setFromObject(m,true).getSize(new THREE.Vector3());
   if(id==='SV027'){
     const ratio=size(find('cephalofoil')[0]).x/size(g).z;
     console.log(id,'head width / total length',ratio);assert(ratio>.23&&ratio<.27);
   }
   if(!shark){
     const p=body.geometry.attributes.position;
     const box=new THREE.Box3(),v=new THREE.Vector3();
     for(let i=0;i<p.count;i++)if(Math.abs(p.getZ(i)-1.14)<.014)box.expandByPoint(v.fromBufferAttribute(p,i));
     const b=box.getSize(v),ratio=b.x/b.y;
     console.log(id,'bill section width / height',ratio);assert(sail?Math.abs(ratio-1)<.06:ratio>2.6&&ratio<3.4);
   }
   let low=Infinity,high=-Infinity,closed=0,open=0;
   for(const action of ['cruise','attack_surge'])for(let f=0;f<48;f++){
     tick(f/24,action);g.updateMatrixWorld(true);
     const x=fin[0].geometry.attributes.position.getX(54*18);
     low=Math.min(low,x);high=Math.max(high,x);
     for(const m of [...fin,...find('pectoral'),...find('sail')]){
       assert(m.geometry.attributes.position.array.every(Number.isFinite));
       assert(m.geometry.boundingBox.intersectsBox(body.geometry.boundingBox));
     }
     if(sail){
       const cloth=find('sail')[0],p=cloth.geometry.attributes.position;
       let height=0;
       for(let j=0;j<p.count;j+=39)height=Math.max(height,p.getY(j+38)-p.getY(j));
       if(f===0)closed=height;
       if(f===24)open=height;
       if(f===47)assert(Math.abs(height-closed)<.01);
     }
   }
   console.log(id,'lateral tip travel',high-low);assert(high-low>.55);
   if(sail){console.log(id,'sail folded and raised',closed,open);assert(open>.58&&closed<.13);}
 }
 if(['SV030','SV031','SV032','SV033','SV034'].includes(id)){
   const find=n=>g.getObjectsByProperty('name',n);
   const counts={
     SV030:{dorsal:2,'upper-tooth':20,'lower-tooth':20},
     SV031:{'ring-arm':8},
     SV032:{'walking-leg':6,'compound-eye':2,club:2,abdomen:6},
     SV033:{'rhopalial-eye':24,pedalium:4,'box-thread':36},
     SV034:{'rock-fin':2,'dorsal-spine':13}
   };
   for(const [name,count] of Object.entries(counts[id]))assert.equal(find(name).length,count,name);
   const instance=makeCharacter(LOOKS.photoreal,{kind:'asset',def:d,filmScale:1});
   const size=new THREE.Box3().setFromObject(instance).getSize(new THREE.Vector3());
   assert(Math.abs(size[d.measure_axis]-d.length_m)<1e-6);
   let gap=Infinity,lo=Infinity,hi=-Infinity;
   const v=new THREE.Vector3();
   for(const action of ['cruise','attack_surge'])for(let i=0;i<48;i++){
     tick(i/24,action);g.updateMatrixWorld(true);
     let x;
     if(id==='SV030'){
       const tip=m=>m.localToWorld(new THREE.Vector3(0,.5,0)).y;
       const top=find('upper-tooth').map(tip),bottom=find('lower-tooth').map(tip);
       gap=Math.min(gap,...top.map((y,j)=>y-bottom[j]));
       x=find('barracuda')[0].geometry.attributes.position.getX(0);
     }
     if(id==='SV031'){
       const arms=find('ring-arm');
       for(let j=15;j<=130;j++){
         const sections=arms.map(o=>{
           const p=o.geometry.attributes.position,a=v.fromBufferAttribute(p,32*j);
           const pos=new THREE.Vector3().fromBufferAttribute(p,32*j+16).lerp(a,.5);
           return {pos,r:pos.distanceTo(a)};
         });
         sections.forEach(({pos,r},k)=>{
           const b=sections[(k+1)%8];
           gap=Math.min(gap,pos.distanceTo(b.pos)-r-b.r);
         });
       }
       x=arms[0].geometry.attributes.position.getZ(130*32);
     }
     if(id==='SV032'){
       const clubs=find('club'),legs=find('walking-leg');
       const front=Math.min(...clubs.map(o=>new THREE.Box3().setFromObject(o,true).min.z));
       gap=Math.min(gap,front-Math.max(...legs.map(o=>new THREE.Box3().setFromObject(o,true).max.z)));
       x=clubs[0].getWorldPosition(v).z;
     }
     if(id==='SV033'){
       for(const pad of find('pedalium')){
         const threads=pad.getObjectsByProperty('name','box-thread');
         assert.equal(threads.length,9);
         for(let k=0;k<=30;k++){
           let prev=-Infinity;
           for(const o of threads){
             const p=o.geometry.attributes.position;
             const idx=.018*k*38/(-p.getY(p.count-1)-.162);
             const a=Math.floor(idx)*7;
             const right=THREE.MathUtils.lerp(p.getX(a),p.getX(a+7),idx%1);
             gap=Math.min(gap,right-.01808-prev);
             prev=right;
           }
         }
       }
       x=find('box-bell')[0].parent.scale.x;
     }
     if(id==='SV034'){
       const fin=find('rock-fin');
       const boxes=fin.map(o=>new THREE.Box3().setFromObject(o,true));
       gap=Math.min(gap,boxes[1].min.x-boxes[0].max.x);
       x=fin[0].rotation.z;
     }
     lo=Math.min(lo,x);hi=Math.max(hi,x);
   }
   console.log(id,'sampled clearance and motion range',gap,hi-lo);
   assert(gap>0 && hi-lo>.05);
   if(id==='SV030'){
     for(const m of [...find('upper-tooth'),...find('lower-tooth')]){
       const root=m.localToWorld(new THREE.Vector3(0,-.5,0));
       const bed=m.name==='upper-tooth'?find('barracuda')[0]:m.parent.children[0];
       for(const sign of [1,-1]){
         const dir=new THREE.Vector3(0,sign,0);
         const ray=new THREE.Raycaster(root.clone().add(dir),dir.negate());
         assert(ray.intersectObject(bed)[0]?.distance<1,'detached '+m.name+' '+m.position.toArray());
       }
     }
   }
 }
 if(['SV035','SV037','SV038','SV039','SV040','SV041','SV042','SV043','SV044','SV045','SV046','SV047','SV048','SV049','SV050'].includes(id)){
   const find=n=>g.getObjectsByProperty('name',n);
   const [top,bottom,pairs]={
    SV035:[30,20,0],SV037:[44,30,2],SV038:[18,22,1],SV039:[0,0,2],SV040:[42,40,2],
    SV041:[36,34,2],SV042:[22,20,2],SV043:[42,42,2],SV044:[60,58,2],SV045:[22,22,1],
    SV046:[58,54,2],SV047:[0,0,2],SV048:[32,30,2],SV049:[0,0,2],SV050:[42,28,2]
   }[id];
   assert.equal(find('upper-tooth').length,top);
   assert.equal(find('lower-tooth').length,bottom);
   assert.equal(find('shoulder').length,pairs*2);
   assert.equal(find('orbit').length,2);
   if(id==='SV035'||id==='SV048')for(const name of ['dorsal','anal'])assert.equal(find(name).length,1);
   if(id!=='SV035')assert.match(d.label,/tái dựng/);
   if(id==='SV039')assert.equal(find('blade').length,4);
   if(id==='SV045'){
     assert.equal(find('toe').length,6);assert.equal(find('cusp').length,48);
   }
   if(['SV038','SV045'].includes(id))assert.equal(find('fluke').length,2);
   if(['SV037','SV039','SV043','SV044','SV047','SV048','SV050'].includes(id))assert.equal(find('caudal').length,2);
   const instance=makeCharacter(LOOKS.photoreal,{kind:'asset',def:d,filmScale:1});
   assert(Math.abs(new THREE.Box3().setFromObject(instance).getSize(new THREE.Vector3()).z-d.length_m)<1e-6);
   const trunk=find('body')[0],chin=find('chin')[0];
   const row=lower=>find(lower?'lower-tooth':'upper-tooth');
   const axis=['SV038','SV045'].includes(id)?'y':'x',v=new THREE.Vector3();
   let lo=Infinity,hi=-Infinity,gap=Infinity,finGap=Infinity;
   for(const action of ['cruise','attack_surge'])for(let i=0;i<48;i++){
     tick(i/24,action);g.updateMatrixWorld(true);
     if(id==='SV042'){
       const skull=find('skull')[0];
       assert(Math.abs(skull.rotation.y)<=.149);
       const tip=skull.localToWorld(new THREE.Vector3(0,.108,2.5));
       const p=trunk.geometry.attributes.position;
       assert(trunk.localToWorld(v.fromBufferAttribute(p,p.count-1)).distanceTo(tip)<1e-5);
     }
     const tail=trunk.geometry.attributes.position;
     const x=v.fromBufferAttribute(tail,0)[axis];
     lo=Math.min(lo,x);hi=Math.max(hi,x);
     for(const fin of find('shoulder')){
       const origin=fin.getWorldPosition(v);
       for(const sign of [-1,1]){
         const dir=new THREE.Vector3(sign,0,0);
         const ray=new THREE.Raycaster(origin.clone().addScaledVector(dir,2),dir.negate());
         assert(ray.intersectObject(trunk)[0]?.distance<2,'fin root outside '+id);
       }
     }
     if(pairs===2){
       const front=find('front'),rear=find('rear');
       for(const [k,m] of front.entries()){
         const a=new THREE.Box3().setFromObject(m,true),b=new THREE.Box3().setFromObject(rear[k],true);
         finGap=Math.min(finGap,a.min.z-b.max.z);
       }
     }
     // Compare in skull space to remove roll. Test the closest opposing crowns.
     const tips=lower=>row(lower).map(o=>g.worldToLocal(o.localToWorld(new THREE.Vector3(0,o.geometry.parameters.height,0))));
     if(top){
       const upper=tips(false),lower=tips(true);
       for(const a of upper)for(const b of lower){
         if(Math.abs(a.z-b.z)<.09)gap=Math.min(gap,a.y-b.y);
       }
     }else if(id==='SV047'){
       const crowns=find('crown');
       assert.equal(crowns.length,117);
       const points=crowns.map(o=>g.worldToLocal(o.localToWorld(new THREE.Vector3(0,.90*o.geometry.parameters.height,0))));
       for(const tip of points){
         assert(Math.abs(tip.x)<1e-6);
         if(tip.y<-.17)continue;
         const dir=new THREE.Vector3(0,-1,0).transformDirection(g.matrixWorld);
         const ray=new THREE.Raycaster(g.localToWorld(tip).addScaledVector(dir,.5),dir.negate());
         const hit=ray.intersectObject(trunk)[0];
         assert(hit);
         gap=Math.min(gap,hit.distance-.5);
       }
     }else if(id==='SV049'){
       // The lower beak must stay behind the downward hook.
       const p=chin.geometry.attributes.position;
       for(let j=0;j<p.count;j++)gap=Math.min(gap,2.446-g.worldToLocal(chin.localToWorld(v.fromBufferAttribute(p,j))).z);
     }else{
       const blades=lower=>find('blade').filter(o=>(o.parent.name==='jaw')===lower)
         .map(o=>new THREE.Box3().setFromObject(o,true));
       const upper=blades(false),lower=blades(true);
       assert.equal(upper.length,2);
       gap=Math.min(gap,...upper.map((a,j)=>a.min.y-lower[j].max.y));
     }
   }
   console.log(id,axis,'sweep',hi-lo,'gape',gap,'fin separation',pairs===2?finGap:'N/A');
   assert(hi-lo>.05&&gap>0&&gap<Infinity&&finGap>0);
   for(const lower of [false,true])for(const o of row(lower)){
     const root=o.getWorldPosition(v);
     for(const sign of [1,-1]){
       const dir=new THREE.Vector3(0,sign,0);
       const ray=new THREE.Raycaster(root.clone().addScaledVector(dir,2),dir.negate());
       assert(ray.intersectObject(lower?chin:trunk)[0]?.distance<2,'detached '+o.name+' '+o.position.toArray());
     }
   }
 }
 if(['SV052','SV053','SV054','SV055','SV056'].includes(id)){
   const named=n=>g.getObjectsByProperty('name',n);
   assert(d.label.includes('Truyền thuyết')&&!d.length_m);
   if(id==='SV053'){
     for(const [name,count] of Object.entries({foot:12,head:6,neck:6,row:18,tooth:234}))assert.equal(named(name).length,count);
   }
   if(id==='SV056')for(const n of ['eye','arm','fluke'])assert.equal(named(n).length,2);
   const names={SV052:'coils',SV053:'head',SV054:'water',SV055:'coils',SV056:'fluke'};
   const obj=named(names[id])[0];
   let min=Infinity,max=-Infinity,clear=Infinity;
   for(const action of ['cruise','attack_surge'])for(let i=0;i<48;i++){
     tick(i/24,action);g.updateMatrixWorld(true);
     const p=obj.geometry?.attributes.position,v=new THREE.Vector3();
     let delta;
     if(id==='SV053'){
       const heads=named('head'),necks=named('neck');
       for(const [k,h] of heads.entries()){
         const a=necks[k].geometry.attributes.position;
         const center=new THREE.Vector3();
         for(let j=a.count-20;j<a.count;j++)center.add(v.fromBufferAttribute(a,j));
         assert(center.divideScalar(20).distanceTo(h.position)<1e-5);
         for(const other of heads.slice(k+1)){
           const snout=o=>o.getObjectByName('snout').getWorldPosition(new THREE.Vector3());
           clear=Math.min(clear,snout(h).distanceTo(snout(other))-.508,h.position.distanceTo(other.position)-.492);
         }
       }
       delta=heads[0].position.z;
     }else if(id==='SV054'){
       delta=p.getY(0);
       assert.equal(named('spray')[0].count,387);
       const rgba=obj.geometry.attributes.color;
       for(let j=0;j<186;j++)assert.equal(rgba.getW(p.count-1-j),0);
       for(let j=186;j<p.count;j+=29){
         const r=k=>Math.hypot(p.getX(k),p.getZ(k));
         assert(r(j)>r(j-186));
         assert(Number.isFinite(p.getY(j)));
       }
     }else if(id==='SV056'){
       delta=p.getZ(p.count-1);
       const arms=named('arm').map(a=>new THREE.Box3().setFromObject(a,true));
       clear=Math.min(clear,arms[1].min.x-arms[0].max.x);
     }else{
       delta=id==='SV052'?p.getX(0):p.getY(80*165);
       if(id==='SV055'){
         // Tip must sit in open space between the upper and lower jaws.
         const origin=obj.localToWorld(new THREE.Vector3().fromBufferAttribute(p,0));
         for(const s of [-1,1]){
           const ray=new THREE.Raycaster(origin,new THREE.Vector3(0,s,0));
           const hit=ray.intersectObject(named(s>0?'body':'chin')[0])[0];
           assert(hit&&hit.distance<.16);
           clear=Math.min(clear,hit.distance);
           // Also check the moving tail section inside the gape.
           for(let k=80;k<80*9;k+=40){
             const point=obj.localToWorld(v.fromBufferAttribute(p,k));
             const probe=new THREE.Raycaster(point,ray.ray.direction);
             const wall=probe.intersectObject(named(s>0?'body':'chin')[0])[0];
             if(wall)clear=Math.min(clear,wall.distance);
           }
         }
       }else{
         const tip=o=>o.localToWorld(new THREE.Vector3(0,o.geometry.parameters.height,0));
         const lower=named('lower-tooth').map(tip);
         for(const a of named('upper-tooth').map(tip))for(const b of lower)
           if(Math.abs(a.z-b.z)<.075)clear=Math.min(clear,a.y-b.y);
       }
     }
     min=Math.min(min,delta);max=Math.max(max,delta);
   }
   console.log(id,'range',min,max,'clearance',Number.isFinite(clear)?clear:'N/A');
   assert(max-min>.05&&clear>0);
   if(id==='SV054')assert(max-min>.84);
 }
 if(['SV057','SV058','SV059','SV060','SV061'].includes(id)){
   const get=n=>g.getObjectsByProperty('name',n);
   assert(d.label.includes('Truyền thuyết')&&!d.length_m);
   if(id==='SV057')assert.equal(get('eye').length,2);
   if(id==='SV058'||id==='SV060'){
     assert.equal(get('arm').length,8);
     assert.equal(get('cup').length,240);
   }
   if(id==='SV059')for(const n of ['horn','barbel'])assert.equal(get(n).length,2);
   if(id==='SV060')assert.equal(get('gill').length,10);
   if(id==='SV061'){
     const island=get('island')[0],trunk=get('body')[0];
     assert.equal(get('hearth').length,9);
     for(const stone of get('hearth')){
       const ray=new THREE.Raycaster(stone.position,new THREE.Vector3(0,-1,0));
       assert(ray.intersectObject(island)[0]?.distance<.042);
     }
     // Shore ring should run into the stationary section of the back.
     const p=island.geometry.attributes.position;
     for(let k=p.count-132;k<p.count;k++){
       const origin=new THREE.Vector3().fromBufferAttribute(p,k),dir=new THREE.Vector3(0,-1,0);
       const ray=new THREE.Raycaster(origin.clone().addScaledVector(dir,-2),dir);
       assert(ray.intersectObject(trunk)[0]?.distance<2,'floating shore '+origin.toArray());
     }
   }
   let gap=Infinity,low=Infinity,high=-Infinity;
   const v=new THREE.Vector3();
   for(const action of ['cruise','attack_surge'])for(let frame=0;frame<48;frame++){
     tick(frame/24,action);g.updateMatrixWorld(true);
     let value;
     if(id==='SV057'){
       const p=get('monk')[0],water=get('wash')[0];
       const box=o=>new THREE.Box3().setFromObject(o,true);
       value=get('silhouette')[0].position.y;
       gap=Math.min(gap,box(get('eye')[0]).min.y-box(water).max.y);
       assert(box(p).min.y<box(water).max.y);
     }else if(id==='SV058'||id==='SV060'){
       const arms=get('muscle'),other=[];
       for(const [index,arm] of arms.entries()){
         const p=arm.geometry.attributes.position;
         const samples=[];
         // Compare outer bounds of separate arms beyond their shared web.
         for(let i=12;i<=66;i+=2){
           const center=new THREE.Vector3();
           for(let j=0;j<22;j++)center.add(v.fromBufferAttribute(p,22*i+j));
           arm.localToWorld(center.divideScalar(22));
           const radius=((id==='SV058'?.164:.123)*(1-i/66)**1.08+.007)*1.26;
           for(const b of other)gap=Math.min(gap,center.distanceTo(b.center)-radius-b.radius);
           if(id==='SV060'&&i>=24&&i%8===0){
             // A ray from below must reach the arm before the belly or chin.
             const up=new THREE.Vector3(0,1,0);
             const ray=new THREE.Raycaster(center.clone().addScaledVector(up,-2),up,0,2+radius);
             assert(!ray.intersectObjects([get('body')[0],get('chin')[0]]).length,'arm vs belly '+index+' '+i);
           }
           samples.push({center,radius});
           if(i===66&&index===0)value=center.y;
         }
         other.push(...samples);
       }
     }else if(id==='SV059'){
       const tip=o=>o.localToWorld(new THREE.Vector3(0,o.geometry.parameters.height,0));
       const lower=get('lower-tooth').map(tip);
       for(const a of get('upper-tooth').map(tip))for(const b of lower)
         if(Math.abs(a.z-b.z)<.096)gap=Math.min(gap,a.y-b.y);
       value=get('wyrm')[0].geometry.attributes.position.getX(0);
     }else{
       value=get('body')[0].geometry.attributes.position.getY(0);
       const paddle=new THREE.Box3().setFromObject(get('front')[0],true);
       const tail=new THREE.Box3().setFromObject(get('fluke')[0],true);
       gap=Math.min(gap,paddle.min.z-tail.max.z);
     }
     low=Math.min(low,value);high=Math.max(high,value);
   }
   console.log(id,'range',low,high,'clearance',gap);
   assert(gap>0&&Number.isFinite(gap)&&high-low>.075);
 }
 if(/^SV06[2-6]$/.test(id)){
   const get=n=>g.getObjectsByProperty('name',n);
   const V=THREE.Vector3;
   assert(!d.length_m);
   if(id==='SV066'){
    assert.equal(d.species_reference,'Engraulis mordax');
    for(const n of ['anchovy','dorsal','anal','jaw'])assert.equal(get(n).length,22);
    for(const n of ['fork','pectoral'])assert.equal(get(n).length,44);
   }else assert(d.label.includes('Truyền thuyết'));
   if(id==='SV063')assert.equal(get('trunk').length,1);
   if(id==='SV064')for(const n of ['barbel','branch','horn'])assert.equal(get(n).length,2);
   if(id==='SV065')for(const n of ['hand','eye','cuff','fluke'])assert.equal(get(n).length,2);
   let low=Infinity,high=-Infinity,gap=Infinity;
   for(const action of ['cruise','attack_surge'])for(let frame=0;frame<48;frame++){
    tick(frame/24,action);g.updateMatrixWorld(true);
    let value;
    if(id==='SV062'){
     const feeding=get('feeding')[0],jaw=get('jaw')[0];
     const top=get('body')[0].geometry.attributes.position,chin=get('chin')[0].geometry.attributes.position;
     value=jaw.rotation.x;
     // Along the forward half of the jaws, compare the upper and lower midlines.
     for(let i=24;i<46;i++){
      const v=feeding.worldToLocal(jaw.localToWorld(new V().fromBufferAttribute(chin,i*80)));
      for(let j=0;j<=224;j++){
       const k=80*j+40;
       if(Math.abs(top.getZ(k)-v.z)<.019)gap=Math.min(gap,top.getY(k)-v.y);
      }
     }
    }else if(id==='SV063'||id==='SV064'){
     const head=get('head')[0];
     const end=o=>head.worldToLocal(o.localToWorld(new V(0,o.geometry.parameters.height,0)));
     const bottom=get('lower-tooth').map(end);
     for(const a of get('upper-tooth').map(end))for(const b of bottom)
      if(Math.abs(a.z-b.z)<.085)gap=Math.min(gap,a.y-b.y);
     value=get('river')[0].geometry.attributes.position.getX(0);
    }else if(id==='SV065'){
     value=get('tail')[0].geometry.attributes.position.getY(0);
     const body=new THREE.Box3().setFromObject(get('tunic')[0],true);
     for(const hand of get('hand')){
      const box=new THREE.Box3().setFromObject(hand,true);
      gap=Math.min(gap,Math.max(box.min.x-body.max.x,body.min.x-box.max.x));
     }
    }else{
     const inverse=get('school')[0].matrixWorld.clone().invert(),boxes=[];
     // Compute bounds in the turning school's coordinate system.
     for(const fish of get('anchovy')){
      const box=new THREE.Box3(),v=new V();
      fish.traverse(o=>{
       if(!o.isMesh)return;
       const p=o.geometry.attributes.position,m=inverse.clone().multiply(o.matrixWorld);
       for(let i=0;i<p.count;i++)box.expandByPoint(v.fromBufferAttribute(p,i).applyMatrix4(m));
      });
      for(const b of boxes){
       const a=box.min.clone().sub(b.max).max(b.min.clone().sub(box.max));
       gap=Math.min(gap,Math.max(a.x,a.y,a.z));
      }
      boxes.push(box);
     }
     value=get('school')[0].rotation.y;
    }
    low=Math.min(low,value);high=Math.max(high,value);
   }
   console.log(id,'range',low,high,'clearance',gap);
   assert(gap>0&&Number.isFinite(gap)&&high-low>.1);
 }
 if(id==='SV051'){
   assert.equal(d.length_m,undefined);
   assert(d.label.includes('Truyền thuyết'));
   const arms=g.getObjectsByProperty('name','kraken-arm');
   assert.equal(arms.length,8);
   // Sweep sampled cross sections of distinct arms, excluding their common root.
   for(let f=0;f<48;f++){
     tick(f/24,'cruise');
     g.updateMatrixWorld(true);
     const other=[];
     for(const arm of arms){
       const path=arm.children.find(o=>o.geometry.type==='TubeGeometry').geometry.parameters.path;
       const sections=[];
       for(let j=12;j<=64;j+=2){
         const u=j/64,p=arm.localToWorld(path.getPointAt(u)),r=(.305*(1-u)**1.25+.014)*1.14;
         for(const b of other)assert(p.distanceToSquared(b.p)>(r+b.r)**2,'Kraken arms overlap');
         sections.push({p,r});
       }
       other.push(...sections);
     }
   }
 }
 if(id==='BC031'){
   assert.equal(g.getObjectsByProperty('name','headland').length,3);
   const swell=g.getObjectByName('swell');
   const p=swell.geometry.attributes.position;
   tick(0);
   const rest=p.array.slice();
   for(let f=1;f<=24;f++){
     tick(f/12);
     assert.equal(swell.material.uniforms.time.value,f/12);
     for(let i=0;i<p.count;i+=19){
       assert(Math.abs(p.getY(i))<.56,'Swell outside viewing range');
       assert.equal(p.getX(i),rest[3*i]);
       assert.equal(p.getZ(i),rest[3*i+2]);
     }
   }
   assert.notDeepEqual(p.array,rest);
   tick(0);
   assert.deepEqual(p.array,rest);
 }
 if(id==='BC030'){
   assert.equal(g.getObjectsByProperty('name','bench').length,40);
   const floor=g.getObjectByName('shelf'),tufts=g.getObjectsByProperty('name','tuft');
   assert.equal(tufts.length,31);
   g.updateMatrixWorld(true);
   for(const tuft of tufts){
     const root=tuft.getWorldPosition(new THREE.Vector3());
     const ray=new THREE.Raycaster(root.clone().add(new THREE.Vector3(0,2,0)),new THREE.Vector3(0,-1,0));
     const hit=ray.intersectObject(floor)[0];
     assert(hit && hit.point.y >= root.y && hit.point.y-root.y<.10);
   }
   const rest=tufts.map(t=>t.rotation.z);
   tick(.41);
   assert(tufts.every((t,i)=>t.rotation.z!==rest[i]));
   tick(0);
 }
 if(id==='SV021'){
   const rig=makeCharacter(LOOKS.photoreal,{kind:'asset',def:d,filmScale:1});
   assert(Math.abs(new THREE.Box3().setFromObject(rig).getSize(new THREE.Vector3()).z-4.25)<1e-6);
   for(const [name,n] of [['gill',10],['keel',2],['pectoral',2],['dorsal',1]])assert.equal(g.getObjectsByProperty('name',name).length,n);
   const tail=g.getObjectByName('fluke');
   for(let i=0;i<=48;i++){
     tick(i/24,'cruise');
     assert.equal(tail.rotation.x,0);
     assert(Math.abs(tail.rotation.y-.36*Math.sin(i/24*3.25-.92))<1e-6);
   }
 }
 if(id==='SV036'||id==='SV069'){
   const whale=id==='SV069',fin=g.getObjectByName('fluke');
   const bounds=o=>new THREE.Box3().setFromObject(o);
   const rest=bounds(g),len=rest.max.z-rest.min.z;
   const rig=makeCharacter(LOOKS.photoreal,{kind:'asset',def:d,filmScale:1});
   assert(Math.abs(bounds(rig).getSize(new THREE.Vector3()).z-(whale?2.5:15))<1e-6);
   if(!whale){
     const gills=g.getObjectsByProperty('name','gill');
     assert.equal(gills.length,10);
     const last=Math.min(...gills.map(o=>bounds(o).min.z));
     const head=(rest.max.z-last)/len;
     const tail=bounds(fin).getSize(new THREE.Vector3()).y/len;
     const dorsal=(bounds(g.getObjectByName('dorsal')).max.y-bounds(g.getObjectByName('torso')).max.y)/len;
     assert(Math.abs(head-.29)<.016&&Math.abs(tail-.24)<.012&&Math.abs(dorsal-.10)<.015);
     console.log('SV036 head, caudal height, exposed dorsal / total length',head,tail,dorsal);
   }
   tick(.54,'cruise');
   assert(Math.abs(fin.rotation[whale?'x':'y'])>.1);
   assert.equal(fin.rotation[whale?'y':'x'],0);
 }
 if(id==='SV020'){
   const rig=makeCharacter(LOOKS.photoreal,{kind:'asset',def:d,filmScale:1});
   assert(Math.abs(new THREE.Box3().setFromObject(rig).getSize(new THREE.Vector3()).z-.025)<1e-6);
   assert(!rig.getObjectByProperty('isLight',true));
   assert(!rig.getObjectByName('photophore'));
 }
 if(id==='SV019'){
   const lights=g.getObjectsByProperty('name','photophore');
   assert.equal(lights.length,20);
   for(let i=0;i<10;i++){
     const p=lights[i].position,q=lights[i+10].position;
     assert.deepEqual([-p.x,p.y,p.z],q.toArray());
     if(i)assert(p.z<lights[i-1].position.z);
   }
   const rig=makeCharacter(LOOKS.photoreal,{kind:'asset',def:d,filmScale:1});
   assert(Math.abs(new THREE.Box3().setFromObject(rig).getSize(new THREE.Vector3()).z-.08)<1e-6);
 }
 if(id==='SV067'){
   const floc=g.getObjectByName('aggregate'),plankton=g.getObjectByName('copepod');
   const bounds=o=>new THREE.Box3().setFromObject(o);
   assert.equal(bounds(g).getSize(new THREE.Vector3()).z,bounds(floc).getSize(new THREE.Vector3()).z);
   let last=Infinity;
   for(let i=0;i<=240;i++){
     tick(i/24);g.updateMatrixWorld(true);
     assert(floc.position.y<last);last=floc.position.y;
     assert(bounds(floc).max.y<bounds(plankton).min.y,'Snow touches plankton');
   }
 }
 for(const action of ['cruise','attack_surge','idle_swim']){
   tick(.5,action);
   const before=snap(g); assert(before.every(Number.isFinite));
   tick(2.73,action);const moved=snap(g);assert(moved.every(Number.isFinite));
   if(d.type==='animal'||d.type==='human')assert.notDeepEqual(moved,before);
   tick(.5,action);assert.deepEqual(snap(g),before);
 }
 const box=new THREE.Box3().setFromObject(g);assert(!box.isEmpty());assert([...box.min.toArray(),...box.max.toArray()].every(Number.isFinite));
 const count=tris(g);assert(count>0&&count<175000,`${id}: ${count} over FAST budget`);
 console.log(id,'PASS deterministic finite transforms; triangles='+count+'; not visual');
}
console.log('Registry verified: 161 unique expected IDs; tested assets:',ids.length);
