import * as T from 'three';
const mat=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.68,...o});
const mesh=(g,geo,m,p=[0,0,0],s=[1,1,1])=>{const o=new T.Mesh(geo,m);o.position.set(...p);o.scale.set(...s);o.castShadow=true;o.receiveShadow=true;g.add(o);return o;};
const rng=n=>{const v=Math.sin(n*31.344+2.72)*45721.23;return v-Math.floor(v);};
const box=(g,m,p,s)=>mesh(g,new T.BoxGeometry(...s),m,p);
const pipe=(g,m,p,r,h)=>mesh(g,new T.CylinderGeometry(r,r,h,24),m,p);
export function buildPilotSupplement(d){
 const g=new T.Group();
 if(d.builder==='fossil-tooth'){
    const s=new T.Shape();
    s.moveTo(-.53,.02);s.quadraticCurveTo(-.49,-.39,-.24,-.26);s.quadraticCurveTo(0,-.11,.23,-.27);s.quadraticCurveTo(.40,-.35,.51,.04);
    s.quadraticCurveTo(.12,.24,.015,.74);s.quadraticCurveTo(-.10,.34,-.53,.02);
    mesh(g,new T.ExtrudeGeometry(s,{depth:.16,bevelEnabled:true,bevelThickness:.04,bevelSize:.022,bevelSegments:2}),mat('#735745'));
    const enamel=new T.Shape();enamel.moveTo(-.49,.025);
    for(let j=0;j<=18;j++){const u=j/18;enamel.lineTo(-.49+u*.51+(j%2===1?-.018:0),.025+.71*u);}
    for(let j=1;j<=18;j++){const u=j/18;enamel.lineTo(.02+u*.46+(j%2===1?.018:0),.735-.7*u);}
    enamel.quadraticCurveTo(-.015,-.017,-.49,.025);
    mesh(g,new T.ExtrudeGeometry(enamel,{depth:.17,bevelEnabled:true,bevelThickness:.029,bevelSize:.012,bevelSegments:2}),mat('#b7a28a'));
    return {group:g,update:t=>{g.rotation.y=.09*Math.sin(t*.73);}};
 }
 if(d.builder==='temp-rock-reef'||d.builder==='temperate-rock-reef'){
    const rockM=[mat('#72665b'),mat('#6f7470'),mat('#53585c')], eel=mat('#5e7547',{side:T.DoubleSide,transparent:true,opacity:.9}), p=new T.PlaneGeometry(36,31,30,26);
    const pos=p.attributes.position;for(let j=0;j<pos.count;j++){const x=pos.getX(j),y=pos.getY(j);pos.setZ(j,.22*Math.sin(y*.65+.18*x)+.15*Math.cos(x*.57));}p.computeVertexNormals();
    mesh(g,p,mat('#877c69'),[0,-.5,0]).rotation.x=-Math.PI/2;
    for(let j=0;j<41;j++){const x=18*(rng(j)-.5), z=19*(rng(j+911)-.5);const o=mesh(g,new T.IcosahedronGeometry(.8+rng(j+127)*1.54,1),rockM[j%3],[x,-.22,z],[1.45,.49+rng(j+43)*.42,.78]);o.rotation.y=6.28*rng(j+88);}
    const fronds=[];for(let j=0;j<18;j++){const x=14*(rng(j+301)-.5),z=12*(rng(j+199)-.5),o=mesh(g,new T.PlaneGeometry(.40+rng(j)*.33,1.1+rng(j+37)*.73,1,4),eel,[x,.37,z]);o.rotation.y=6.28*rng(j);fronds.push(o);}
    return {group:g,background:new T.Color('#245268'),fog:new T.Fog('#245268',8,33),cameras:[{position:[8,7,14],target:[0,.2,0]},{position:[-9,3.9,13],target:[0,.45,0]},{position:[-5,13,7],target:[0,.1,0]}],update:t=>fronds.forEach((o,i)=>o.rotation.x=.21*Math.sin(i+t*.95))};
 }
 const dark=mat('#2c3c45',{metalness:.21}),blue=mat('#345669'), pale=mat('#adbaae'), yellow=mat('#d6bb61'), glass=mat('#75a9ba',{roughness:.17,metalness:.27}), clip=[];
 if(d.builder==='rov-optics'){
   box(g,blue,[0,0,0],[.73,.37,.29]);const cam=pipe(g,dark,[0,.02,.24],.16,.35);cam.rotation.x=Math.PI/2;
   const lens=pipe(g,glass,[0,.02,.416],.12,.027);lens.rotation.x=Math.PI/2;
   for(const h of [-1,1]){
     box(g,dark,[h*.40,0,.08],[.104,.13,.42]);const lamp=pipe(g,mat('#cee3d8',{emissive:'#8dcdd3',emissiveIntensity:.47}),[h*.40,0,.31],.073,.023);lamp.rotation.x=Math.PI/2;clip.push(lamp);
   }
   box(g,yellow,[0,-.203,0],[.76,.04,.35]);
 }else{
   box(g,dark,[0,-.31,0],[.82,.06,.57]);box(g,dark,[0,.31,0],[.82,.06,.57]);
   for(const x of [-.32,0,.32])for(const z of [-.16,.16]){
    pipe(g,pale,[x,-.01,z],.082,.60);pipe(g,dark,[x,.305,z],.094,.058);pipe(g,blue,[x,-.305,z],.091,.044);
   }
 }
 return {group:g,update:t=>{g.rotation.z=.032*Math.sin(t*.84);clip.forEach(k=>k.material.emissiveIntensity=.46+.09*Math.sin(t*1.1));}};
}
