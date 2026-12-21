// Literary and modern legends. Coordinates are stage units, never animal measurements.
import * as T from 'three';
import {attach,joint,mat,oval,grid,section,body,face} from './asset-swimmers.js';
const {cos,sin,PI,pow,abs}=Math,tau=2*PI,V=T.Vector3,clamp=x=>T.MathUtils.clamp(x,0,1);
const color=c=>new T.Color(c);

// Move whole rings in the local frame of the spine, including their relief and pigment.
function skin(g,name,n,k,sample){
 const o=grid(g,name,n,k,(u,a)=>{
  const [w,h,c]=sample(u,a);
  return [-w*sin(a),h*cos(a),u,c];
 });
 const geo=o.geometry,p=geo.attributes.position,rest=p.array.slice();
 return (path,up=new V(0,1,0))=>{
  const x=new V(),y=new V(),z=new V();
  let prev=path(0),next=path(1/n);
  for(let i=0;i<=n;i++){
   const mid=path(i/n);
   if(i<n)next=path((i+1)/n);
   z.subVectors(next,prev).normalize();x.crossVectors(up,z).normalize();y.crossVectors(z,x);
   for(let j=i*k;j<(i+1)*k;j++){
    const a=rest[3*j],b=rest[3*j+1];
    p.setXYZ(j,mid.x+a*x.x+b*y.x,mid.y+a*x.y+b*y.y,mid.z+a*x.z+b*y.z);
   }
   prev=mid;
  }
  p.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();
 };
}

function serpent(g,updates,ring){
 const skinTone=ring?'#4f9083':'#5c8190',back=ring?'#235153':'#233c54';
 const belly=ring?'#cec191':'#b5b89a';
 const head=joint(g,'head',ring?[1.77,0,0]:[0,0,1.52]);
 const spec={skin:skinTone,back,belly,hinge:.06,eye:[.278,.176,.061],naris:[.747,.109],
   gape:ring?[.103,.022]:[.217,.163],teeth:ring?[10,9,.247,.801,.042]:[14,13,.259,.791,.091],
   stations:[[-.29,0,.019,.019],[-.184,.307,-.23,.257],[.053,.385,-.134,.331],
    [.21,.347,.003,.297],[.372,.286,.027,.199],[.648,.208,.014,.164],
    [.793,.182,.025,.175],[.876,.097,.048,.148],[.897,0,.091,.091]],
   chin:[[-.154,0,-.159,-.159],[.055,.305,-.252,.005],[.264,.289,-.212,-.032],
    [.531,.208,-.16,-.041],[.798,.144,-.121,-.033],[.865,0,-.071,-.071]]};
 body(head,spec);face(head,spec,updates);
 const n=ring?384:264;
 const bend=skin(g,'coils',n,80,(u,a)=>{
  const f=cos(a),rr=ring?.277:.323;
  const r=rr*pow(u,ring?.69:.82)*(1+.51*sin(PI*u));
  const angle=a*(ring?16:13),band=tau*(ring?48:30)*u+(ring?1.21:2.45)*cos(angle*.5)+(!ring?.21*sin(5*a+20*u):0);
  const ridge=pow(.5+.5*cos(angle),.46)*pow(.5+.5*cos(band),.39);
  const scute=clamp((f+.43)*4),plate=clamp(4*ridge);
  const d=r*(1+scute*ridge*(ring?.071:.103)+.027*sin(band)*clamp(-f));
  const c=color(skinTone).lerp(color(back),clamp(f))
   .lerp(color(belly),clamp((-f-.32)*2.3))
   .lerp(color(ring?'#c3ae76':'#9ec5be'),scute*ridge*(ring?.42:.228))
   .multiplyScalar(.58+.42*plate+.09*cos(27*u)+(ring?0:.108*sin(29*u+1.4*cos(a*3))));
  return [d,d*(ring?.98:.89),c];
 });
 updates.push((t,q)=>{
  if(ring){
   // The tip returns to the middle of the gape. Ease the radial offset at both ends.
   bend(u=>{
    const a=(tau-.373)*u+.373,w=sin(PI*u)**2;
    const r=1.77+w*(.13*sin(4*a-2.5*t)+.07*cos(2*a));
    const x=T.MathUtils.lerp(1.77,r*cos(a),T.MathUtils.smoothstep(u,.035,.27));
    return new V(x,-.065*clamp(1-4*u)+w*(.32+.13*q)*sin(a*2-1.86*t),r*sin(a)+.15*sin(10*PI*u)*clamp(1-10*u));
   });
  }else{
   bend(u=>new V((.57+.39*q)*(1-u)**1.48*sin(4*t-7*u),.175*sin(8*u-2*t)*(1-u),-2.71+4.24*u));
  }
 });
}

function cliff(g,updates){
 // A ledge under the cave mouth. Weathering runs vertically across bedding planes.
 grid(g,'rock',77,128,(u,a)=>{
  const h=sin(13*a+2*u)+.48*sin(37*a-3*u)+.26*sin(54*a+6*u);
  const layer=sin(37*u+sin(4*a)+.4*h);
  const crack=abs(sin(5*a+u*2+.21*h))**.37;
  const cap=clamp(14*u)**.43*clamp((1-u)*9)**.42;
  const r=cap*(.651+.078*h+.029*layer+.09*sin(7*a)+.148*crack+.15*(1-u));
  const c=color('#233346').lerp(color('#6d6453'),clamp(.4+.12*h+.16*layer+.16*cos(4*a)));
  return [1.88*r*cos(a),(2.07+.344*h+.076*sin(6*a))*u-1.49,-.886-r*sin(a)-.24*u,c];
 },.92);
 const bulk=mat('#885842'),ivory=mat('#dbc08e'),iris=mat('#d49a45'),dark=mat('#20181a');
 grid(g,'mantle',54,80,(u,a)=>{
  const r=Math.sqrt(4*u*(1-u))*(1+.04*cos(12*a+1.6*u));
  const c=color('#874733').lerp(color('#d0996d'),clamp(.38*sin(a)+.32+.18*cos(a*12)));
  return [-1.143*r*cos(a),u*1.19-.218,.694*r*sin(a)-.104,c];
 });
 const cord=(name,thickness,tip)=>skin(g,name,38,20,(u,a)=>{
  const r=thickness*(1-u)+tip*u;
  const c=color('#935f49').lerp(color('#dec19e'),clamp(-cos(a))*.71).multiplyScalar(.94+.066*sin(61*u));
  return [r,r,c];
 });
 for(let i=0;i<12;i++){
  const v=(i-5.5)/5.5,x=v*.9;
  const foot=cord('foot',.085,0);
  updates.push(t=>foot(u=>new V(x*(1+.59*u)+.035*sin(6*u+i+t*2),
    .242-u*(1.213+.154*cos(i*2.7)),.164+.59*u+.125*sin(7*u+t*2+i)),new V(0,0,1)));
 }
 for(let i=0;i<6;i++){
  const v=i-2.5,neck=cord('neck',.159,.132);
  const head=joint(g,'head');
  oval(head,'skull',bulk,[0,.04,.084],[.206,.193,.246]);
  oval(head,'snout',mat('#a37553'),[0,.075,.267],[.16,.099,.254]);
  const jaw=joint(head,'jaw',[0,-.056,.107]);
  oval(jaw,'chin',bulk,[0,-.036,.168],[.148,.059,.218]);
  oval(jaw,'tongue',mat('#773538'),[0,.009,.169],[.117,.025,.183]);
  for(const s of [-1,1]){
   oval(head,'brow',bulk,[s*.132,.164,.171],[.079,.054,.125]).rotation.z=s*.22;
   oval(head,'eye',iris,[s*.159,.122,.202],[.039,.041,.044]);
   oval(head,'pupil',dark,[s*.173,.13,.228],[.022,.026,.017]);
   oval(head,'naris',dark,[s*.071,.127,.436],[.024,.014,.038]);
  }
  // Three nested anterior arcs per mouth.
  for(let j=0;j<3;j++){
   const row=joint(head,'row');
   for(let k=-6;k<=6;k++){
    const a=k*.227,h=.104+.026*cos(k*2.39)-j*.015;
    const tooth=attach(row,new T.Mesh(new T.ConeGeometry(.014-j*.002,h,8),ivory),'tooth',
      [(.118-.026*j)*sin(a),.007+.004*cos(a),.239+(.209-.049*j)*cos(a)]);
    tooth.rotation.x=PI+.095;
   }
  }
  updates.push((t,q)=>{
   const phase=t*2.45+.93*i,reach=.18*q+.112*sin(phase);
   const path=u=>new V(v*(.288+.342*u)+.043*sin(5*u+phase),
    .55+u*(.76+.292*cos(v*1.12))+.176*sin(PI*u)+.092*u*sin(phase),
    .052+(.97+reach+.12*abs(v))*u-.154*sin(PI*u));
   neck(path);
   head.position.copy(path(1));head.rotation.set(.119+.093*sin(phase),v*.15+.093*cos(phase),.091*sin(phase));
   jaw.rotation.x=.435+.16*q+.111*sin(phase);
  });
 }
}

// A local patch of water, fading into the surrounding sea. No exposed underside.
function whirlpool(g,updates){
 const n=124,k=186;
 const surface=grid(g,'water',n,k,(u,a)=>[0,0,0,color('#397087')],.54);
 const geo=surface.geometry,p=geo.attributes.position;
 const colors=new T.BufferAttribute(new Float32Array(4*p.count),4);
 geo.setAttribute('color',colors);
 surface.material.transparent=true;surface.castShadow=false;
 const drops=attach(g,new T.InstancedMesh(new T.IcosahedronGeometry(1,0),mat('#b9dbd9'),387),'spray');
 drops.castShadow=false;drops.frustumCulled=false;
 const drop=new T.Object3D();
 const deep=color('#092536'),crest=color('#338291'),foam=color('#e0eee5'),c=new T.Color();
 updates.push(t=>{
  const lift=(1-cos(3.35*t))*.5;
  for(let i=0;i<drops.count;i++){
   const u=(i*.618034+t*(.86+.36*sin(i*13)**2))%1;
   const r=.58+.37*u+.24*sin(23*i),a=i*2.39996-.89*t;
   const h=lift*(.21+(.126+.42*sin(5*i)**4)*4*u*(1-u));
   drop.position.set(r*cos(a),h-.063,r*sin(a));
   const s=(.008+.019*cos(21*i)**4)*sin(PI*u)*lift;
   drop.scale.set(s,1.48*s,s);drop.updateMatrix();drops.setMatrixAt(i,drop.matrix);
  }
  drops.instanceMatrix.needsUpdate=true;drops.computeBoundingBox();drops.computeBoundingSphere();
  for(let i=0;i<=n;i++){
   const u=i/n,r=2.58*u;
   const wall=.56*Math.exp(-7*u),curl=Math.exp(-((u-.32)**2)*45);
   const h=-(1-.81*lift)*wall*2.27+.27*lift*curl;
   for(let j=0;j<k;j++){
    const a=j*tau/k,arm=5*a-15*u+5*t+sin(3*a+11*u-3*t)+.54*cos(7*a+28*u-4*t);
    const noise=.53*cos(16*a-21*u+7*t)+.26*sin(32*a+89*u-6*t)+.21*cos(7*a-76*u+7*t);
    const lace=clamp(2.6*(cos(arm)+.78*noise-.72))*(.57+.43*cos(39*u+12*a));
    const wave=.059*cos(arm)+.021*noise+.017*lace;
    const height=h+wave*clamp(9*u)*clamp(3*u)*(.23+.54*curl+.61*lift*curl);
    const radius=r*(1+.031*sin(a*7+4*u+t)+.013*sin(a*17-6*t));
    const m=i*k+j;
    p.setXYZ(m,radius*cos(a),height,radius*sin(a));
    c.copy(deep).lerp(crest,clamp(.39+.41*curl+wave+.23*lift)*clamp(6*u))
     .lerp(foam,clamp(lace+.37*noise+.41*lift*curl-.19)*clamp(9*u)*clamp(3-3*u));
    colors.setXYZW(m,c.r,c.g,c.b,clamp((1-u)*5.1+.19*noise-.21));
   }
  }
  colors.needsUpdate=p.needsUpdate=true;
  geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();
 });
}

function ningen(g,updates){
 // Featureless cetacean-like silhouette with paddle arms and a forked fluke.
 const rows=[[-1.61,.061,.038,0],[-1.31,.174,.143,0],[-.83,.262,.231,.023],
  [-.376,.392,.301,.057],[.245,.479,.333,.082],[.476,.431,.303,.087],
  [.694,.238,.205,.105],[.811,.269,.247,.131],[1.136,.295,.274,.139],
  [1.328,.207,.172,.139],[1.42,0,0,.139]];
 const tone=(u,a)=>color('#7798b3').lerp(color('#dadfdc'),clamp(.41+.32*cos(a)+.16*u+.047*sin(7*a+16*u)));
 const torso=skin(g,'torso',128,56,(u,a)=>{
  const y=3.03*u-1.61;
  let [w,h]=section(rows,y);
  if(y>1.136){
   const f=Math.sqrt(Math.max(0,1-((y-1.136)/.284)**2));
   w=.295*f;h=.274*f;
  }
  return [w,h,tone(u,a)];
 });
 const ink=mat('#406074',.38);
 for(const s of [-1,1]){
  oval(g,'eye',ink,[s*.103,1.068,.395],[.031,.019,.013]).rotation.y=s*.35;
  const arm=skin(g,'arm',54,28,(u,a)=>{
   const w=section([[0,.121],[.198,.163],[.62,.105],[.85,.115],[.956,.081],[1,0]],u)[0];
   return [w,.74*w,tone(u,a)];
  });
  const fluke=skin(g,'fluke',42,26,(u,a)=>{
   const w=section([[0,.092],[.306,.153],[.58,.118],[.838,.074],[1,0]],u)[0];
   return [w,.53*w,tone(u,a)];
  });
  updates.push((t,q)=>{
   const phase=2.44*t,delta=.17*sin(phase-1.31);
   arm(u=>new V(s*(.337+(.573+.186*q+.121*sin(phase))*u+.076*sin(PI*u)),
    .378-u*(1.073-.15*q),.073+u*(.236*cos(phase-.42)+.065)),new V(0,0,1));
   fluke(u=>new V(s*(.01+.64*u),-1.52-.346*u-.069*sin(PI*u),delta+.063*u*sin(phase-1.72)),new V(0,0,1));
  });
 }
 oval(g,'mouth',ink,[0,.951,.393],[.064,.009,.011]);
 updates.push(t=>{
  torso(u=>{
   const y=3.03*u-1.61;
   return new V(0,y,section(rows,y)[2]+.17*clamp(-y/1.48)**2*sin(2.44*t-1.31));
  },new V(0,0,1));
  g.rotation.x=.069*sin(t*2.44);
 });
}

const draw={SV052:(g,u)=>serpent(g,u,false),SV053:cliff,SV054:whirlpool,
 SV055:(g,u)=>serpent(g,u,true),SV056:ningen};
export function legend(d){
 if(!draw[d.id])return;
 const group=new T.Group(),updates=[];
 draw[d.id](group,updates);
 group.userData={id:d.id,label:d.label,status:d.status,sourceTags:[d.evidence],shape:d.form};
 function update(t,action){
  for(const move of updates)move(t,action==='attack_surge'?1:.4);
 }
 update(0,'cruise');
 return {group,update};
}
