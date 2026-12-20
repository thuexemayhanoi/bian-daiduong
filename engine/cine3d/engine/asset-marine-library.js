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
export function makeExtraMarine(def){
 const g=new THREE.Group(), body=joint(g,0);
 if(def.builder==='marine-floc')return makeSnow(g,body);
 const big=def.builder==='megalodon',male=def.builder==='seadevil-male',lantern=def.builder==='lanternfish';
 const skin=M(big?'#9cabae':male?'#967d69':'#a9aaa4',{vertexColors:true,...(male?{roughness:.76}:{})});
 const finMat=M(big?'#465560':male?'#45362e':'#6f7c82',{side:THREE.DoubleSide});
 const eyes=M('#0e151a',{roughness:.23}), iris=M(big?'#394751':male?'#4c4941':'#778489');
 const l=big?1.65:1.0, w=big?.30:male?.16:.16,h=big?.28:male?.24:.23;
 spindle(male?[[-l,0,0],[-.91,.027,.042],[-.73,.063,.069],[-.53,.115,.117],[-.30,.146,.172],[-.06,.166,.207],[.19,.173,.197],[.40,.153,.167],[.58,.126,.128],[.74,.094,.092],[.88,.061,.059],[.97,.03,.032],[l,0,0]]:[[-l,.002,.002],[-.68*l,w*.31,h*.30],[-.32*l,w*.84,h*.86],[0,w,h],[.36*l,w*.94,h*.82],[.60*l,w*.71,h*.53],[.87*l,w*.35,h*.35],[l,0,0]],skin,body);
 const tail=joint(body,-l*.84);const tf=fin(tail,finMat,[[0,.05],[-.18,.10],[-.63*l,big?.75:male?.16:.38],[-.5*l,.08],[-.59*l,big?-.51:male?-.15:-.34],[-.22,-.083],[0,-.05]],lantern);tf.rotation.y=-Math.PI/2;
 if(!male){
   if(lantern){const adipose=fin(body,finMat,[[-.45,h*.66],[-.51,h*.84],[-.57,h*.72],[-.62,h*.49]],true);adipose.rotation.y=-Math.PI/2;}
   const f=fin(body,finMat,[[.45*l,h*.51],[.09*l,h*(big?2.8:1.75)],[-.22*l,h*1.20],[-.53*l,h*.61]],lantern);
   f.rotation.y=Math.PI/2;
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

// SV067. One non-living floc plus a separate illustrative planktonic copepod.
function strand(parent,points,width,mat){
  const path=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
  const s=mesh(parent,new THREE.TubeGeometry(path,10,width,5,false),mat);
  s.castShadow=false;
  return s;
}
function addPlankton(parent){
  const swimmer=joint(parent,0);
  swimmer.name='copepod';
  const shell=M('#ecbb7b',{roughness:.34,transparent:true,opacity:.76,depthWrite:false});
  const limbs=M('#ffe5bc',{roughness:.51});
  const gut=M('#b25228');
  const eye=M('#401e21',{roughness:.26});
  egg(swimmer,gut,[0,.004,.017],[.012,.014,.038]);
  egg(swimmer,shell,[0,0,.037],[.031,.031,.045]).castShadow=false;
  egg(swimmer,eye,[0,.021,.067],[.007,.007,.007]);
  for(let i=0;i<6;i++){
    const r=.029-i*.0043;
    egg(swimmer,shell,[0,0,.006-i*.014],[r,r,.013]).castShadow=false;
  }
  const arms=[],legs=[];
  for(const side of [-1,1]){
    const arm=joint(swimmer,.057);arm.position.x=side*.014;
    arms.push(arm);
    strand(arm,[[0,0,0],[.035*side,.015,.036],[.09*side,.028,.051],[.149*side,.045,.036]],.003,limbs);
    strand(swimmer,[[0,0,-.066],[.005*side,0,-.079],[.015*side,.003,-.095]],.0026,limbs);
    for(let i=0;i<4;i++){
      const leg=joint(swimmer,.025-.013*i);
      legs.push(leg);
      strand(leg,[[0,-.01,0],[.023*side,-.031,0],[.03*side,-.041,-.019]],.003,limbs);
    }
  }
  function swim(t){
    // Keep the two subjects on separate depth planes even at full roll.
    swimmer.position.set(.13+.056*Math.sin(t*3),.354+.036*Math.sin(t*3.6),.02+.08*Math.sin(2.8*t));
    swimmer.rotation.set(-.38+.21*Math.cos(3.6*t),-.62+.37*Math.sin(1.7*t),.37);
    arms.forEach((a,i)=>a.rotation.y=(i?1:-1)*.23*Math.sin(t*6));
    legs.forEach((l,i)=>l.rotation.x=.48*Math.sin(t*13-.7*(i%4)));
  }
  swim(0);return swim;
}
function makeSnow(g,body){
  body.name='aggregate';
  const swim=addPlankton(g);
  const debris=['#eddcbf','#9ba595','#c9ddda','#c2a576'].map(c=>M(c,{roughness:.89,side:THREE.DoubleSide}));
  const mucus=M('#ccd9c9',{transparent:true,opacity:.43,depthWrite:false});
  const speck=new THREE.IcosahedronGeometry(1,0);
  let seed=67012;
  const r=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const nodes=[[-.21,.022,-.18],[.07,.074,.095],[.18,-.093,-.26],[-.07,-.05,.28],[-.29,-.095,.135],[.285,-.045,.095]];
  for(const [i,center] of nodes.entries()){
    const tip=nodes[(i+1)%nodes.length];
    const blend=(p,q,k)=>p.map((v,j)=>v+(q[j]-v)*k);
    const scatter=(p,v)=>p.map((x,j)=>x+v*(r()-.5)*(j===1?.58:1));
    strand(body,[center,scatter(blend(center,tip,.42),.16),tip],.004,mucus);
    for(let b=0;b<6;b++){
      const end=scatter(center,.41);
      const elbow=scatter(blend(center,end,.6),.13);
      strand(body,[center,elbow,end],.0017+.0029*r(),mucus);
      for(let n=0;n<12;n++){
        const p=scatter(n<6?blend(center,elbow,r()):blend(elbow,end,r()),.071);
        const s=.004+.025*r()**3;
        const f=mesh(body,speck,debris[Math.floor(4*r())],p,[s*(.61+r()),s*(.16+.46*r()),s]);
        f.rotation.set(r()*3,r()*3,r()*3);
        f.castShadow=s>.012;
      }
      if(b%2===0){
        const frustule=mesh(body,new THREE.CylinderGeometry(.015,.013,.027,9,1,true),debris[1],end);
        frustule.rotation.set(r()*3,r()*3,r()*3);
      }
    }
  }
  return {group:g,update(t){
    swim(t);
    body.rotation.set(.09*Math.sin(t*.61),.31*t,.1*Math.sin(t*.43));
    body.position.set(.055*Math.sin(t*.51),-.095*Math.tanh(t*.45),.032*Math.sin(t*.37));
  }};
}
