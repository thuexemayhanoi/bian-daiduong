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
 if(def.builder==='lanternfish')return lanternfish(g,body);
 if(def.builder==='seadevil-male')return maleSeadevil(g,body);
 const skin=M('#9cabae',{vertexColors:true});
 const finMat=M('#465560',{side:THREE.DoubleSide});
 const eyes=M('#0e151a',{roughness:.23}),iris=M('#394751');
 const l=1.65,w=.30,h=.28;
 spindle([[-l,.002,.002],[-.68*l,w*.31,h*.30],[-.32*l,w*.84,h*.86],[0,w,h],[.36*l,w*.94,h*.82],[.60*l,w*.71,h*.53],[.87*l,w*.35,h*.35],[l,0,0]],skin,body);
 const tail=joint(body,-l*.84);
 fin(tail,finMat,[[0,.05],[-.18,.10],[-.63*l,.75],[-.5*l,.08],[-.59*l,-.51],[-.22,-.083],[0,-.05]]).rotation.y=-Math.PI/2;
 fin(body,finMat,[[.45*l,h*.51],[.09*l,h*2.8],[-.22*l,h*1.20],[-.53*l,h*.61]]).rotation.y=Math.PI/2;
 for(const sign of [-1,1]){
   const eyep=[sign*w*.875,h*.26,.43*l],r=.052;
   egg(body,iris,eyep,[r*.66,r,r]);egg(body,eyes,[eyep[0]+sign*r*.35,eyep[1],eyep[2]+r*.10],[r*.60,r*.76,r*.72]);
   const finJoint=joint(body,.06*l);finJoint.position.x=sign*w*.72;finJoint.position.y=-h*.32;
   fin(finJoint,finMat,[[0,0],[sign*w*2.9,-h*.35],[sign*w*.45,-h*.83],[0,-h*.58]]).rotation.x=Math.PI*.44;
   const mouth=egg(body,eyes,[sign*w*.31,-h*.40,.88*l],[.22,.022,.13]);mouth.rotation.y=sign*.49;
   for(let i=0;i<5;i++){
     const gill=egg(body,eyes,[sign*(w-.001),-h*.08,.11*l+i*.044],[.005,.104,.011]);gill.rotation.x=.18;
   }
 }
 return {group:g,update(t,action){const q=action==='attack_surge';tail.rotation.y=(q?.34:.21)*Math.sin(t*4);body.rotation.y=.08*Math.sin(3.3*t);body.rotation.x=(q?-.11:0)+.04*Math.sin(4*t);}};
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

// Membrane and rays share the same sampled rim and root. All coordinates are [x,y,z].
function filament(parent,points,radius,mat){
 const path=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
 return mesh(parent,new THREE.TubeGeometry(path,points.length*3,radius,5,false),mat);
}
function fan(parent,root,rim,count,membrane,wire){
 const edge=new THREE.CatmullRomCurve3(rim.map(p=>new THREE.Vector3(...p)));
 const v=[...root],idx=[];
 for(let j=0;j<=2*count;j++){
   const p=edge.getPoint(j/(2*count));
   v.push(...p.toArray());
   if(j)idx.push(0,j,j+1);
   if(j%2===0){
     const stem=p.clone().lerp(new THREE.Vector3(...root),.5);
     filament(parent,[root,stem.toArray(),p.toArray()],.0027,wire);
   }
 }
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));
 geo.setIndex(idx);geo.computeVertexNormals();
 mesh(parent,geo,membrane);
}
function lanternfish(g,body){
 const rings=[[-.91,0,0],[-.84,.035,.054],[-.72,.045,.063],[-.56,.071,.088],
   [-.33,.116,.146],[-.04,.154,.195],[.19,.165,.218],[.36,.162,.219],[.58,.148,.194],
   [.71,.134,.168],[.82,.11,.129],[.92,.074,.081],[.98,.041,.045],[1,0,0]];
 const skin=M('#b4c8cb',{vertexColors:true,roughness:.34,metalness:.31});
 const bodyMesh=spindle(rings,skin,body);
 const tint=bodyMesh.geometry.attributes.color;
 for(let i=0;i<tint.count;i++){
   const a=Math.sin(2*Math.PI*(i%28)/28);
   const c=new THREE.Color('#e1d2b8').lerp(new THREE.Color('#324354'),(a+1)/2);
   if(a>.1)c.lerp(new THREE.Color('#253541'),a*.47);
   tint.setXYZ(i,c.r,c.g,c.b);
 }
 const flank=(sign,z,h)=>onFlank(rings,sign,z,h);
 const membrane=M('#879dab',{transparent:true,opacity:.62,side:THREE.DoubleSide,depthWrite:false});
 const rays=M('#5b7481'),seam=M('#253340'),silver=M('#bac6c4',{metalness:.25});
 const eye=M('#0b131f',{roughness:.16}),iris=M('#9d8b6a',{roughness:.3});
 const phot=M('#b7eee3',{emissive:'#5fcdce',emissiveIntensity:.64});
 const gleam=M('#deeff5',{emissive:'#bfe9ff',emissiveIntensity:.5});
 const tail=joint(body,-.81);
 fan(tail,[0,0,0],[[0,.047,.03],[0,.21,-.35],[0,.276,-.53],[0,.09,-.405],[0,0,-.35],
   [0,-.09,-.405],[0,-.254,-.53],[0,-.21,-.35],[0,-.046,.03]],18,membrane,rays);
 fan(body,[0,.17,.1],[[0,.2,.3],[0,.354,.09],[0,.305,-.052],[0,.115,-.31]],12,membrane,rays);
 fan(body,[0,-.1,-.36],[[0,-.16,-.17],[0,-.226,-.36],[0,-.116,-.6],[0,-.066,-.59]],9,membrane,rays);
 egg(body,rays,[0,.092,-.57],[.014,.044,.067]).rotation.x=.52;
 const fins=[];
 for(const s of [-1,1]){
   const eyeAt=flank(s,.706,.26);eyeAt[0]-=s*.016;
   egg(body,iris,eyeAt,[.042,.098,.098]);
   egg(body,eye,[eyeAt[0]+s*.014,eyeAt[1],.71],[.045,.083,.082]);
   egg(body,gleam,[eyeAt[0]+s*.05,eyeAt[1]+.036,.733],[.005,.009,.01]);
   const line=(pairs,r,m)=>filament(body,pairs.map(([z,h])=>flank(s,z,h)),r,m);
   line([[.999,-.03],[.96,-.23],[.86,-.34],[.73,-.36],[.616,-.26]],.008,seam);
   line([[.515,.69],[.436,.48],[.398,.09],[.41,-.38],[.482,-.75]],.008,seam);
   line([[.518,.68],[.45,.47],[.413,.09],[.425,-.38],[.495,-.75]],.006,silver);
   line([[.405,.24],[.18,.24],[-.04,.23],[-.33,.14],[-.56,.05],[-.76,0]],.0037,silver);
   const fin=joint(body,.324);fin.position.set(...flank(s,.324,-.145));fins.push(fin);
   fan(fin,[0,0,0],[[s*.12,.018,-.31],[s*.11,-.046,-.267],[s*.065,-.085,-.174],[s*.027,-.065,-.08]],7,membrane,rays);
   fan(body,[s*.043,-.164,.025],[[s*.088,-.259,-.14],[s*.092,-.258,-.052],[s*.068,-.209,.026]],4,membrane,rays);
   for(const [z,h] of [[.583,-.51],[.353,-.58],[.23,-.63],[.113,-.66],[-.017,-.67],[-.19,-.61],[-.295,-.52],[-.4,-.42],[-.50,-.36],[-.656,-.24]]){
     const p=flank(s,z,h);
     egg(body,seam,p,[.012,.023,.024]);
     const lamp=egg(body,phot,[p[0]+s*.008,p[1]-.004,z],[.012,.014,.016]);
     lamp.name='photophore';
   }
 }
 return {group:g,update(t,action){
   const surge=action==='attack_surge',p=t*(surge?10:6);
   tail.rotation.y=(surge?.41:.26)*Math.sin(p-.7);
   body.rotation.y=.065*Math.sin(p);
   body.rotation.z=.036*Math.sin(t*2.4);
   body.rotation.x=(surge?-.11:0)+.028*Math.sin(3*t);
   fins.forEach((f,i)=>f.rotation.y=(i?1:-1)*.145*Math.sin(p+.35));
 }};
}

 // Interpolate the spindle surface at a fractional height, including the taper at both ends.
function onFlank(rings,sign,z,h){
   const i=rings.findIndex(v=>v[0]>=z);
   const a=rings[i-1],b=rings[i],f=(z-a[0])/(b[0]-a[0]);
   const lerp=k=>a[k]+f*(b[k]-a[k]);
   return [sign*lerp(1)*Math.sqrt(1-h*h),lerp(2)*h,z];
}
// Male Melanocetus. No illicium, esca, photophores or local lights.
function maleSeadevil(g,body){
 const rings=[[-.9,0,0],[-.81,.031,.048],[-.646,.051,.067],[-.49,.073,.092],
   [-.31,.102,.128],[-.11,.13,.165],[.157,.151,.194],[.325,.16,.202],
   [.49,.157,.191],[.67,.138,.162],[.797,.11,.122],[.925,.074,.073],[.983,.038,.038],[1,0,0]];
 const skin=M('#997e72',{vertexColors:true,roughness:.55});
 const torso=spindle(rings,skin,body);
 const tint=torso.geometry.attributes.color;
 for(let i=0;i<tint.count;i++){
   const a=Math.sin(2*Math.PI*(i%28)/28);
   const c=new THREE.Color('#bcad93').lerp(new THREE.Color('#47444d'),(a+1)/2);
   tint.setXYZ(i,c.r,c.g,c.b);
 }
 const wing=M('#705c54',{transparent:true,opacity:.69,side:THREE.DoubleSide,depthWrite:false});
 const ray=M('#91776a'),eye=M('#10101a',{roughness:.2}),iris=M('#967653',{roughness:.39});
 const mouth=M('#261e1e'),rim=M('#503c34'),spot=M('#dddebd');
 const tail=joint(body,-.79),fins=[];
 fan(tail,[0,0,0],[[0,.034,.02],[0,.115,-.26],[0,.15,-.451],[0,0,-.51],[0,-.145,-.45],[0,-.10,-.25],[0,-.034,.02]],10,wing,ray);
 fan(body,[0,.088,-.37],[[0,.127,-.24],[0,.201,-.398],[0,.166,-.562],[0,.061,-.695]],12,wing,ray);
 fan(body,[0,-.073,-.46],[[0,-.1,-.35],[0,-.161,-.506],[0,-.057,-.69]],5,wing,ray);
 for(const s of [-1,1]){
   const side=(z,h)=>onFlank(rings,s,z,h);
   const e=side(.607,.287);e[0]-=s*.008;
   egg(body,iris,e,[.032,.069,.069]);
   egg(body,eye,[e[0]+s*.011,e[1],.611],[.029,.058,.058]);
   egg(body,spot,[e[0]+s*.037,e[1]+.023,.622],[.004,.008,.007]);
   // Paired olfactory area in front of the eyes.
   const nose=side(.806,.27);
   egg(body,rim,nose,[.017,.028,.052]).rotation.y=-s*.22;
   egg(body,mouth,[nose[0]+s*.014,nose[1]+.007,.815],[.005,.01,.021]).rotation.y=-s*.22;
   filament(body,[side(.999,0),side(.97,-.21),side(.925,-.32),side(.795,-.37),side(.731,-.34)],.007,mouth);
   filament(body,[side(.461,.03),side(.405,-.21),side(.425,-.51),side(.49,-.67)],.006,mouth);
   const fin=joint(body,.349);fin.position.set(...side(.349,-.22));fins.push(fin);
   fan(fin,[0,0,0],[[s*.10,.025,-.225],[s*.142,-.054,-.293],[s*.118,-.12,-.242],[s*.063,-.099,-.114]],9,wing,ray);
 }
 return {group:g,update(t,action){
   const p=t*(action==='attack_surge'?10:7.5);
   body.rotation.y=.079*Math.sin(p);
   body.rotation.x=.035*Math.sin(t*3.6);
   tail.rotation.y=.315*Math.sin(p-.73);
   fins.forEach((f,i)=>f.rotation.y=(i?1:-1)*.188*Math.cos(p));
 }};
}
