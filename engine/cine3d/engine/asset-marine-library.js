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
function fin(parent,m,points,smooth=false){
 const shape=new THREE.Shape();shape.moveTo(...points[0]);if(smooth) shape.splineThru(points.slice(1).map(v=>new THREE.Vector2(...v)));else points.slice(1).forEach(x=>shape.lineTo(...x));shape.closePath();
 return mesh(parent,new THREE.ExtrudeGeometry(shape,{depth:.025,bevelEnabled:false}),m);
}
// Subtle, schematic soft rays on both sides of a flattened fin; not a species-diagnostic ray count.
function finRays(f,material,root,tips){
 for(const z of [-.001,.026])for(const [x,y] of tips){
   const [sx,sy]=root;
   const curve=new THREE.CatmullRomCurve3([
     new THREE.Vector3(sx,sy,z),
     new THREE.Vector3(sx+(x-sx)*.56,sy+(y-sy)*.49,z),
     new THREE.Vector3(x,y,z),
   ]);
   mesh(f,new THREE.TubeGeometry(curve,6,.0023,4,false),material).castShadow=false;
 }
}
export function makeExtraMarine(def){
 const g=new THREE.Group(), body=joint(g,0);
 if(def.builder==='marine-floc'){
   // Marine snow: pale, translucent, loosely bound flecks in mucus (MBARI imagery), not opaque pebbles.
   const colors=['#efeee6','#dcd8c8','#f6f5ef','#c9cdc4'].map(c=>M(c,{roughness:.92,transparent:true,opacity:.62,emissive:'#8f9894',emissiveIntensity:.10,depthWrite:false}));
   const grain=new THREE.IcosahedronGeometry(1,1);
   let seed=67012;const r=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
   const lobes=[[-.20,.02,-.14,.30],[.14,.09,.12,.27],[.13,-.13,-.28,.21],[-.10,-.07,.26,.18]];
   const veil=M('#e9efe9',{roughness:.9,transparent:true,opacity:.10,depthWrite:false,emissive:'#7d8783',emissiveIntensity:.06});
   const veilShape=new THREE.SphereGeometry(1,18,12);
   const xyz=veilShape.attributes.position;
   for(let i=0;i<xyz.count;i++){
     const x=xyz.getX(i),y=xyz.getY(i),z=xyz.getZ(i);
     const ripple=1+.16*Math.sin(3.8*x+2.7*y)*Math.cos(4.1*z-2*y)+.09*Math.sin(6*x-3*y+2*z);
     xyz.setXYZ(i,x*ripple,y*ripple,z*ripple);
   }
   veilShape.computeVertexNormals();
   for(const [x,y,z,radius] of lobes){
     const v=mesh(body,veilShape,veil,[x,y,z],[radius*1.05,radius*.62,radius*.95]);v.castShadow=false;
     for(let n=0;n<46;n++){
       const a=r()*Math.PI*2,h=2*r()-1,k=radius*Math.cbrt(r()),q=Math.sqrt(1-h*h);
       const size=.008+.034*r()**2;
       const p=mesh(body,grain,colors[Math.floor(r()*colors.length)],
         [x+k*q*Math.cos(a),y+k*h*.57,z+k*q*Math.sin(a)],[size*(.85+r()*.96),size*(.4+r()*.40),size]);
       p.rotation.set(r()*3,r()*3,r()*3);p.castShadow=false;
     }
   }
   // Short, curved filaments locally embedded in the lobes; no central spokes.
   for(let n=0;n<11;n++){
     const [x,y,z,k]=lobes[n%lobes.length],a=n*2.39996;
     const curve=new THREE.CatmullRomCurve3([
       [x,y,z],[x+.55*k*Math.cos(a),y+.31*k,z+.53*k*Math.sin(a)],
       [x+k*Math.cos(a),y+.13*k,z+k*Math.sin(a)],
       [x+1.11*k*Math.cos(a),y-.26*k,z+1.1*k*Math.sin(a)],
     ].map(v=>new THREE.Vector3(...v)));
     mesh(body,new THREE.TubeGeometry(curve,7,.0038,4,false),colors[n%3]);
   }
   return {group:g,update(t){
     const phase=Math.max(0,t);
     body.rotation.set(.14*Math.sin(phase*.61),.31*phase,.19*Math.sin(phase*.43));
     body.position.set(.055*Math.sin(phase*.51),-.095*Math.tanh(phase*.45),.032*Math.sin(phase*.37));
   }};
 }
 const big=def.builder==='megalodon',male=def.builder==='seadevil-male',lantern=def.builder==='lanternfish';
 const skin=M(big?'#9cabae':male?'#a58e7b':'#a9aaa4',{vertexColors:true,...(male?{roughness:.76}:{})});
 const finMat=M(big?'#465560':male?'#59483d':'#6f7c82',{side:THREE.DoubleSide});
 const eyes=M('#0e151a',{roughness:.23}), iris=M(big?'#394751':male?'#4c4941':'#778489');
 const l=big?1.65:1.0, w=big?.30:male?.16:.16,h=big?.28:male?.24:.23;
 spindle(male?[[-l,0,0],[-.91,.027,.042],[-.73,.063,.069],[-.53,.115,.117],[-.30,.146,.172],[-.06,.166,.207],[.19,.173,.197],[.40,.153,.167],[.58,.126,.128],[.74,.094,.092],[.88,.061,.059],[.97,.03,.032],[l,0,0]]:[[-l,.002,.002],[-.68*l,w*.31,h*.30],[-.32*l,w*.84,h*.86],[0,w,h],[.36*l,w*.94,h*.82],[.60*l,w*.71,h*.53],[.87*l,w*.35,h*.35],[l,0,0]],skin,body);
 const tail=joint(body,-l*.84);const tf=fin(tail,finMat,[[0,.05],[-.18,.10],[-.63*l,big?.75:male?.16:.38],[-.5*l,.08],[-.59*l,big?-.51:male?-.15:-.34],[-.22,-.083],[0,-.05]],lantern);tf.rotation.y=-Math.PI/2;
 const rayMat=lantern?M('#95a2a6',{roughness:.72}):null;
 if(lantern)finRays(tf,rayMat,[-.14,0],[[-.48,.24],[-.43,.16],[-.42,.09],[-.42,-.055],[-.47,-.126],[-.52,-.21]]);
 if(!male){
   if(lantern){const adipose=fin(body,finMat,[[-.45,h*.66],[-.51,h*.84],[-.57,h*.72],[-.62,h*.49]],true);adipose.rotation.y=-Math.PI/2;}
   const f=fin(body,finMat,[[.45*l,h*.51],[.09*l,h*(big?2.8:1.75)],[-.22*l,h*1.20],[-.53*l,h*.61]],lantern);
   f.rotation.y=Math.PI/2;
   if(lantern)finRays(f,rayMat,[.17,.148],[[.20,.247],[.13,.319],[.05,.333],[-.045,.301],[-.14,.27],[-.20,.231]]);
 }
 for(const sign of [-1,1]){
   const eyep=[sign*w*(lantern?.73:.875),h*.26,.43*l],r=big?.052:male?.039:.075;
   egg(body,iris,eyep,[r*.66,r,r]);egg(body,eyes,[eyep[0]+sign*r*.35,eyep[1],eyep[2]+r*.10],[r*.60,r*.76,r*.72]);
   const finJoint=joint(body,.06*l);finJoint.position.x=sign*w*.72;finJoint.position.y=-h*.32;
   fin(finJoint,finMat,[[0,0],[sign*w*(big?2.9:.95),-h*.35],[sign*w*.45,-h*.83],[0,-h*.58]]).rotation.x=Math.PI*.44;
   if(lantern){
     const pelvic=fin(body,finMat,[[0,0],[sign*.07,-.012],[sign*.061,-.049],[sign*.017,-.071],[-sign*.006,-.035]],true);
     pelvic.position.set(sign*.071,-.167,-.18);pelvic.rotation.x=.84;
   }
   if(big){ const mouth=egg(body,eyes,[sign*w*.31,-h*.40,.88*l],[.22,.022,.13]);mouth.rotation.y=sign*.49; }
   if(big)for(let i=0;i<5;i++){
     const gill=egg(body,eyes,[sign*(w-.001),-h*.08,.11*l+i*.044],[.005,.104,.011]);gill.rotation.x=.18;
   }
   if(!big&&!male){
     const phot=M('#a5dfd6',{emissive:'#63a9aa',emissiveIntensity:.45});
     for(let j=0;j<9;j++){const y=-h*(.38+.11*Math.sin(j));egg(body,phot,[sign*w*(.94-.044*j),y,.40-l*j*.126],[.014,.016,.018]);}
   }
   if(male){
     const line=new THREE.CatmullRomCurve3([[sign*.14,-.061,.48],[sign*.109,-.064,.655],[sign*.074,-.053,.80],[sign*.039,-.036,.93],[0,-.024,.986]].map(v=>new THREE.Vector3(...v)));
     mesh(body,new THREE.TubeGeometry(line,14,.004,6,false),M('#332925',{roughness:.86}));
   }
 }
 return {group:g,update(t,action){const q=action==='attack_surge';tail.rotation.y=(q?.34:.21)*Math.sin(t*(big?4:7));body.rotation.y=.08*Math.sin(3.3*t);body.rotation.x=(q?-.11:0)+.04*Math.sin(4*t);}};
}
