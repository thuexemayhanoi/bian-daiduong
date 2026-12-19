import * as THREE from 'three';
const M=(color,opts={})=>new THREE.MeshStandardMaterial({color,roughness:.57,...opts});
function mesh(parent,geo,mat,p=[0,0,0],s=[1,1,1]){
 const x=new THREE.Mesh(geo,mat);x.position.set(...p);x.scale.set(...s);x.castShadow=true;x.receiveShadow=true;parent.add(x);return x;
}
const sphere=new THREE.SphereGeometry(1,16,12);
const egg=(p,m,v,s)=>mesh(p,sphere,m,v,s);
function joint(p,z){const j=new THREE.Group();j.position.z=z;p.add(j);return j;}
// Closed index surface given sorted z radius stations; the two ends collapse at the pole.
function spindle(stations,skin,p){
 const a=[],c=[],N=28;
 for(const [z,w,h] of stations)for(let j=0;j<N;j++){
   const th=2*Math.PI*j/N; a.push(Math.cos(th)*w,Math.sin(th)*h,z);
   const v=new THREE.Color().lerpColors(new THREE.Color('#9da9a1'),new THREE.Color('#556371'),.5+.5*Math.sin(th)); c.push(v.r,v.g,v.b);
 }
 const idx=[];for(let i=0;i<stations.length-1;i++)for(let j=0;j<N;j++){
   const u=i*N+j,v=i*N+(j+1)%N;idx.push(u,v,u+N,v,v+N,u+N);
 }
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(a,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(c,3));geo.setIndex(idx);geo.computeVertexNormals();
 return mesh(p,geo,skin);
}
function fin(parent,m,points){
 const shape=new THREE.Shape();shape.moveTo(...points[0]);points.slice(1).forEach(x=>shape.lineTo(...x));shape.closePath();
 return mesh(parent,new THREE.ExtrudeGeometry(shape,{depth:.025,bevelEnabled:false}),m);
}
export function makeExtraMarine(def){
 const g=new THREE.Group(), body=joint(g,0);
 if(def.builder==='marine-floc'){
   const core=M('#aa9470',{roughness:1}), chips=M('#ccd0b3',{roughness:.96}), arms=[];
   for(let i=0;i<41;i++){
    const a=i*2.3999632297,u=(i+.5)/41,t=.16+.37*Math.sqrt(u), a0=[Math.cos(a)*t+.09*Math.sin(i),Math.sin(a*1.54)*t*.66,Math.sin(a)*t*.83],b=a0.map((v,k)=>v*.71+.055*Math.sin(i*3.2+k));
    const ra=.027+.059*(1-u);
    const p=egg(body,i%3===0?chips:core,a0,[ra*1.5,ra*.63,ra]);p.rotation.y=a;
    const x0=a0.map((v,k)=>v*.51+.091*Math.sin(a*1.6+k*3));
    const curve=new THREE.CatmullRomCurve3([x0,b,a0].map(k=>new THREE.Vector3(...k)));
    mesh(body,new THREE.TubeGeometry(curve,6,.008+(i%4)*.002,5,false),core);
    arms.push(p);
   }
   return {group:g,update(t){body.rotation.y=.51*t;body.rotation.z=.18*Math.sin(t*.75);body.position.y=.028*Math.sin(t*.92);}};
 }
 const big=def.builder==='megalodon',male=def.builder==='seadevil-male';
 const skin=M(big?'#9cabae':male?'#806755':'#a9aaa4',{vertexColors:true});
 const finMat=M(big?'#465560':male?'#45362e':'#6f7c82',{side:THREE.DoubleSide});
 const eyes=M('#0e151a',{roughness:.23}), iris=M(big?'#394751':male?'#4c4941':'#a4a399');
 const l=big?1.65:1.0, w=big?.30:male?.16:.16,h=big?.28:male?.24:.23;
 spindle([[-l,.002,.002],[-.68*l,w*.31,h*.30],[-.32*l,w*.84,h*.86],[0,w,h],[.36*l,w*.94,h*.82],[.60*l,w*.71,h*.53],[.87*l,w*.35,h*.35],[l,0,0]],skin,body);
 const tail=joint(body,-l*.84);const tf=fin(tail,finMat,[[0,.05],[-.18,.10],[-.63*l,big?.75:male?.21:.38],[-.5*l,.08],[-.59*l,big?-.51:male?-.19:-.34],[-.22,-.083],[0,-.05]]);tf.rotation.y=-Math.PI/2;
 if(!male){
   if(!big){const adipose=fin(body,finMat,[[.55,h*.42],[.49,h*.75],[.39,h*.54],[.32,h*.39]]);adipose.rotation.y=-Math.PI/2;}
   const f=fin(body,finMat,[[.45*l,h*.51],[.09*l,h*(big?2.8:1.75)],[-.22*l,h*1.20],[-.53*l,h*.61]]);
   f.rotation.y=Math.PI/2;
 }
 for(const sign of [-1,1]){
   const eyep=[sign*w*.875,h*.26,.43*l],r=big?.052:male?.039:.095;
   egg(body,iris,eyep,[r*.66,r,r]);egg(body,eyes,[eyep[0]+sign*r*.35,eyep[1],eyep[2]+r*.10],[r*.60,r*.76,r*.72]);
   const finJoint=joint(body,.06*l);finJoint.position.x=sign*w*.72;finJoint.position.y=-h*.32;
   fin(finJoint,finMat,[[0,0],[sign*w*(big?2.9:.95),-h*.35],[sign*w*.45,-h*.83],[0,-h*.58]]).rotation.x=Math.PI*.44;
   if(big){ const mouth=egg(body,eyes,[sign*w*.31,-h*.40,.88*l],[.22,.022,.13]);mouth.rotation.y=sign*.49; }
   if(big)for(let i=0;i<5;i++){
     const gill=egg(body,eyes,[sign*(w-.001),-h*.08,.11*l+i*.044],[.005,.104,.011]);gill.rotation.x=.18;
   }
   if(!big&&!male){
     const phot=M('#a5dfd6',{emissive:'#63a9aa',emissiveIntensity:.45});
     for(let j=0;j<9;j++){const y=-h*(.38+.11*Math.sin(j));egg(body,phot,[sign*w*(.94-.044*j),y,.40-l*j*.126],[.014,.016,.018]);}
   }
   if(male){ const lip=egg(body,finMat,[sign*w*.75,-h*.26,.78*l],[w*.13,.025,.11]);lip.rotation.y=sign*.25;const jaw=egg(body,eyes,[sign*w*.58,-h*.25,.75*l],[w*.42,h*.19,.13]);jaw.rotation.y=sign*.30;}
 }
 return {group:g,update(t,action){const q=action==='attack_surge';tail.rotation.y=(q?.34:.21)*Math.sin(t*(big?4:7));body.rotation.y=.08*Math.sin(3.3*t);body.rotation.x=(q?-.11:0)+.04*Math.sin(4*t);}};
}
