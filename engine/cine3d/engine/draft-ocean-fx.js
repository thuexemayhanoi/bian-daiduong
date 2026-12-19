import * as THREE from 'three';
const rnd=i=>{const s=Math.sin((i+37)*127.15)*43758.545;return s-Math.floor(s);};
export function buildDraftOceanFX(){
 const group=new THREE.Group(), animations=[];
 function place(x,z){const g=new THREE.Group();g.position.set(x,0,z);group.add(g);return g;}
 const mat=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.73,...o});
 const mesh=(g,geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;g.add(o);return o;};
 const plank=new THREE.PlaneGeometry(27,19);mesh(group,plank,mat('#173543'),0,-1.5,0).rotation.x=-Math.PI/2;
 const glowCanvas=typeof document==='undefined'?null:document.createElement('canvas');
 let glowMap=null;
 if(glowCanvas){glowCanvas.width=glowCanvas.height=64;const ctx=glowCanvas.getContext('2d'),r=ctx.createRadialGradient(32,32,2,32,32,31);
   r.addColorStop(0,'#fff');r.addColorStop(.17,'#d3fff488');r.addColorStop(.68,'#abffe61d');r.addColorStop(1,'#89ffe000');ctx.fillStyle=r;ctx.fillRect(0,0,64,64);
   glowMap=new THREE.CanvasTexture(glowCanvas);glowMap.colorSpace=THREE.SRGBColorSpace;
 }
 const emit=mat('#75d8c3',{emissive:'#77ffcb',emissiveIntensity:1.2});
 const a=place(-7,-4); for(let j=0;j<9;j++){const o=mesh(a,new THREE.SphereGeometry(.10+j*.027,12,8),emit.clone(),rnd(j)*2,Math.sin(j)*.85,rnd(j+8)*2);const halo=glowMap?new THREE.Sprite(new THREE.SpriteMaterial({map:glowMap,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})):null;
  if(halo){o.add(halo);halo.scale.setScalar(.43+j*.061);}
  animations.push(t=>{o.material.emissiveIntensity=.5+.9*(.5+.5*Math.sin(t*2+j));if(halo)halo.material.opacity=.35+.5*(.5+.5*Math.sin(t*2+j));});}
 const b=place(0,-4), points=[];
 for(let i=0;i<180;i++)points.push((rnd(i)-.5)*4,rnd(i+601)*4-1.3,(rnd(i+327)-.5)*3.8);
 const p=new THREE.BufferGeometry();p.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
 const cloud=new THREE.Points(p,new THREE.PointsMaterial({color:'#f1e6bb',size:.074,transparent:true,opacity:.71}));b.add(cloud);
 animations.push(t=>{const q=p.attributes.position;for(let i=0;i<q.count;i++)q.setY(i,((points[i*3+1]+1.3-t*(.06+.04*rnd(i))+400)%4)-1.3);q.needsUpdate=true;});
 const c=place(7,-4);for(let j=0;j<5;j++){
   const beam=new THREE.ShaderMaterial({uniforms:{strength:{value:.16},hue:{value:new THREE.Color('#8fdfcf')}},transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 v;uniform float strength;uniform vec3 hue;void main(){float edge=sin(3.141593*clamp(v.x,0.,1.));float fade=smoothstep(0.,.35,v.y)*(1.-smoothstep(.78,1.,v.y));gl_FragColor=vec4(hue,max(0.,edge)*fade*strength);}'});
   const light=mesh(c,new THREE.PlaneGeometry(.6+j*.12,4.4),beam,j*.37-.9,1.2,0);light.rotation.z=.28;
   animations.push(t=>{beam.uniforms.strength.value=.12+.18*(.5+.5*Math.sin(t*.9+j));});
 }
 const coast=place(-7,4), wave=new THREE.PlaneGeometry(4.7,4.1,28,20);
 const water=mesh(coast,wave,mat('#246d86',{metalness:.18,roughness:.29,side:THREE.DoubleSide}),0,.0,0);water.rotation.x=-Math.PI/2;
 animations.push(t=>{const q=wave.attributes.position;for(let i=0;i<q.count;i++){const x=q.getX(i),y=q.getY(i);q.setZ(i,.48*Math.sin(x*2.1-t*3.2)+.16*Math.sin(y*3-t*4.3+x));}q.needsUpdate=true;wave.computeVertexNormals();});
 const ice=place(0,4);for(let j=0;j<5;j++){const o=mesh(ice,new THREE.DodecahedronGeometry(.65-.07*(j%3),0),mat('#a0bdd7',{flatShading:true}),rnd(j+32)*2,0,rnd(j+71)*2);o.scale.set(1.44,.44,.83);animations.push(t=>{o.rotation.y=.2*Math.sin(t*.9+j);o.position.y=.15*Math.cos(t*.7+j);});}
 const vent=place(7,4);mesh(vent,new THREE.CylinderGeometry(.68,1,1.8,9),mat('#504f35'),0,-.45,0);
 for(let j=0;j<8;j++){const o=mesh(vent,new THREE.IcosahedronGeometry(.14+rnd(j+60)*.22,1),mat('#62644d'),.94*(rnd(j+61)-.5),-.18+rnd(j+54)*.56,.87*(rnd(j+66)-.5));o.scale.y=1.8;}
 const plumeMat=new THREE.PointsMaterial({color:'#c6c6c9',size:.105,transparent:true,opacity:.42,map:glowMap??null,depthWrite:false,alphaTest:.025});
 const pn=220,pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(pn*3),3));const pl=new THREE.Points(pg,plumeMat);vent.add(pl);
 animations.push(t=>{for(let j=0;j<pn;j++){const u=(rnd(j+123)+((t*.23)%1)+1)%1,angle=6.283*rnd(j+601)+t*.35+u*4,rad=.60*u*rnd(j+32);pg.attributes.position.setXYZ(j,rad*Math.cos(angle)+u*u*.55,.52+u*3.35,rad*Math.sin(angle));}pg.attributes.position.needsUpdate=true;pg.computeBoundingSphere();});
 return {group,update:(t)=>{for(const cb of animations)cb(t);},previewGroups:[a,b,c,coast,ice,vent],background:new THREE.Color('#13344b'),cameras:[
  {position:[-4,2,1],target:[-6,.35,-3]},{position:[1,2.1,2],target:[0,.5,-4]},{position:[7.8,2.7,2.5],target:[7,1.55,-4]},{position:[-4,2.55,11.8],target:[-7,-.05,4]},{position:[.6,3.5,10.5],target:[.9,.06,5]},{position:[9.7,2.1,10.2],target:[7,1.14,4]}
 ]};
}
