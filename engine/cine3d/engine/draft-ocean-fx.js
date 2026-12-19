import * as THREE from 'three';
const rnd=i=>{const s=Math.sin((i+37)*127.15)*43758.545;return s-Math.floor(s);};
export function buildDraftOceanFX(){
 const group=new THREE.Group(), animations=[];
 function place(x,z){const g=new THREE.Group();g.position.set(x,0,z);group.add(g);return g;}
 const mat=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.73,...o});
 const mesh=(g,geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;g.add(o);return o;};
 const plank=new THREE.PlaneGeometry(27,19);mesh(group,plank,mat('#173543'),0,-1.5,0).rotation.x=-Math.PI/2;
 const emit=mat('#75d8c3',{emissive:'#77ffcb',emissiveIntensity:1.2});
 const a=place(-7,-4); for(let j=0;j<9;j++){const o=mesh(a,new THREE.SphereGeometry(.10+j*.027,12,8),emit.clone(),rnd(j)*2,Math.sin(j)*.85,rnd(j+8)*2);animations.push(t=>{o.material.emissiveIntensity=.5+.9*(.5+.5*Math.sin(t*2+j));});}
 const b=place(0,-4), points=[];
 for(let i=0;i<180;i++)points.push((rnd(i)-.5)*4,rnd(i+601)*4-1.3,(rnd(i+327)-.5)*3.8);
 const p=new THREE.BufferGeometry();p.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
 const cloud=new THREE.Points(p,new THREE.PointsMaterial({color:'#f1e6bb',size:.074,transparent:true,opacity:.71}));b.add(cloud);
 animations.push(t=>{const q=p.attributes.position;for(let i=0;i<q.count;i++)q.setY(i,((points[i*3+1]+1.3-t*(.06+.04*rnd(i))+400)%4)-1.3);q.needsUpdate=true;});
 const c=place(7,-4);for(let j=0;j<5;j++){const light=mesh(c,new THREE.ConeGeometry(.3+j*.09,4.4,13,1,true),new THREE.MeshBasicMaterial({color:'#8fdfcf',opacity:.13,transparent:true,depthWrite:false,side:THREE.DoubleSide}),j*.40-1,1.2,0);light.rotation.z=.24;animations.push(t=>{light.material.opacity=.07+.11*(.5+.5*Math.sin(t*.9+j));});}
 const coast=place(-7,4), wave=new THREE.PlaneGeometry(4.7,4.1,28,20);
 const water=mesh(coast,wave,mat('#246d86',{metalness:.18,roughness:.29,side:THREE.DoubleSide}),0,.0,0);water.rotation.x=-Math.PI/2;
 animations.push(t=>{const q=wave.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i);q.setZ(i,.48*Math.sin(x*2.1-t*3.2)+.16*Math.sin(y*3-t*4.3+x));}q.needsUpdate=true;wave.computeVertexNormals();});
 const ice=place(0,4);for(let j=0;j<5;j++){const o=mesh(ice,new THREE.DodecahedronGeometry(.65-.07*(j%3),0),mat('#a0bdd7',{flatShading:true}),rnd(j+32)*2,0,rnd(j+71)*2);o.scale.set(1.44,.44,.83);animations.push(t=>{o.rotation.y=.2*Math.sin(t*.9+j);o.position.y=.15*Math.cos(t*.7+j);});}
 const vent=place(7,4);mesh(vent,new THREE.CylinderGeometry(.68,1,1.8,9),mat('#504f35'),0,-.45,0);
 for(let j=0;j<12;j++){const o=mesh(vent,new THREE.SphereGeometry(.31,11,7),mat('#73808b',{transparent:true,opacity:.3,depthWrite:false}),0,0,0);animations.push(t=>{const u=((j/12+t*.29)%1+1)%1;o.position.set(.48*Math.sin(t+j)*u,.6+2.8*u,.29*Math.cos(t+j)*u);o.scale.setScalar(.55+1.3*u);o.material.opacity=.34*(1-u);});}
 return {group,update:(t)=>{for(const cb of animations)cb(t);},background:new THREE.Color('#13344b'),cameras:[
  {position:[0,15,20],target:[0,0,0]},{position:[-11,7,6],target:[-1,0,-2]},{position:[11,8,11],target:[2,0,2]}
 ]};
}
