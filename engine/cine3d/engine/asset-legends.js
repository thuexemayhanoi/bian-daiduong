// Literary and modern legends. Coordinates are stage units, never animal measurements.
import * as T from 'three';
import {attach,joint,mat,oval,grid,section,body,face,swim,foil,paired} from './asset-swimmers.js';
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

// A dark silhouette emerging through the surface, as in Edo-period illustrations.
function monk(g,updates){
 const figure=joint(g,'silhouette'),iris=mat('#cfcead',.32),dark=mat('#13232f',.22);
 const rows=[[-.22,.77,.62],[.064,1.158,.675],[.373,1.016,.563],[.589,.793,.416],
   [.753,.394,.325],[.88,.299,.284],[1.026,.417,.379],[1.315,.498,.461]];
 grid(figure,'monk',134,88,(u,a)=>{
  const y=2.11*u-.22;
  const r=Math.sqrt(Math.max(0,1-(clamp((y-1.315)/.575))**2));
  const [w,h]=section(rows,y),f=cos(a);
  const wet=.42+.23*f+.06*sin(29*a+sin(y*3))+.12*sin(y*5);
  return [w*r*sin(a),y,h*r*f,color('#0d1723').lerp(color('#2c4c68'),wet)];
 },.381);
 for(const side of [-1,1]){
  const eye=joint(figure,'eye',[side*.179,1.319,.427]);
  eye.rotation.y=side*.362;
  oval(eye,'orbit',dark,[0,0,0],[.109,.104,.043]);
  oval(eye,'iris',iris,[0,0,.028],[.08,.074,.028]);
  oval(eye,'pupil',dark,[0,0,.052],[.063,.058,.018]);
 }
 const water=grid(g,'wash',62,134,(u,a)=>{
  const r=u*(2.1+.13*sin(7*a)+.09*cos(17*a));
  const foam=clamp(.58+.53*sin(r*15+sin(8*a)+.78*cos(5*a+3*r))+.22*sin(23*a))**3;
  const c=color('#1b4760').lerp(color('#9cd4d3'),foam*clamp((2.07-r)*1.68));
  return [r*cos(a),.068*foam+.047*sin(10*r+3*a)*u,r*sin(a),c];
 },.34);
 const p=water.geometry.attributes.position,base=p.array.slice();
 updates.push((t,q)=>{
  figure.position.y=.084*(q+.4)*sin(t*3.13);
  figure.rotation.z=.123*sin(t*1.83);figure.rotation.y=.23*sin(t*1.23);
  for(let i=0;i<p.count;i++){
   const k=3*i,x=base[k],z=base[k+2],r=Math.hypot(x,z);
   const wave=sin(12*r-5*t+1.5*sin(8*x-2*z));
   p.setXYZ(i,x*(1+.023*wave),base[k+1]+.062*wave*clamp(r),z*(1+.023*wave));
  }
  p.needsUpdate=true;water.geometry.computeVertexNormals();water.geometry.computeBoundingBox();water.geometry.computeBoundingSphere();
 });
}

// The two octopod legends share an arm rig. Cups track the moving underside.
function arms(g,updates,red){
 const cup=mat(red?'#f1b398':'#aac5c2'),rim=new T.TorusGeometry(.31,.139,5,9);
 for(let i=0;i<8;i++){
  const angle=tau*(i+.5)/8;
  const a=joint(g,'arm',[0,red?-.026:-.224,red?0:.37]);
  a.rotation.y=-angle;
  const length=(red?1.962:1.546)*(1+.11*cos(angle*3));
  const size=u=>(red?.164:.123)*(1-u)**1.08+.007;
  const bend=skin(a,'muscle',66,22,(u,phi)=>{
   const r=size(u),c=color(red?'#ad372b':'#47687b')
    .lerp(color(red?'#f6986d':'#a0b7b7'),clamp(.15+.81*sin(phi)));
   c.multiplyScalar(1+.131*sin(4*phi+32*u)*sin(6*phi-55*u));
   return [r,.911*r,c];
  });
  const cups=[];
  for(let j=0;j<15;j++)for(const side of [-1,1]){
   const o=attach(a,new T.Mesh(rim,cup),'cup');
   cups.push([o,.051+.058*j+side*.008,side]);
  }
  const samples=66,pts=Array.from({length:samples+1},()=>new V());
  const down=new V(),sideways=new V(),dir=new V();
  updates.push((t,q)=>{
   // Integrate the tangent instead of scaling the arm as it bends.
   const phase=2.36*t+2*angle;
   pts[0].set(red?.304:.296,red?.07:0,0);
   for(let j=1;j<=samples;j++){
    const u=j/samples;
    const pitch=red?-.32+.336*sin(phase-5*u)+u**3*(3.39+1.68*q+.795*cos(phase+1))
     :-.843+.187*sin(phase-5*u)-.237*sin(PI*u)+u**5*(3.39+1.195*q+.634*cos(phase+1));
    const yaw=(red?.137:.081)*sin(phase+4*u);
    dir.set(cos(pitch)*cos(yaw),sin(pitch),cos(pitch)*sin(yaw));
    pts[j].copy(pts[j-1]).addScaledVector(dir,length/samples);
   }
   // A constant lateral reference avoids flipping the cross section at a vertical tip.
   const z=new V(0,0,1);
   bend(u=>pts[Math.round(u*samples)],z);
   for(const [o,u,s] of cups){
    const j=Math.floor(u*samples),r=size(u);
    dir.subVectors(pts[j+1],pts[j]).normalize();
    sideways.crossVectors(z,dir).normalize();down.crossVectors(dir,sideways);
    o.position.lerpVectors(pts[j],pts[j+1],u*samples-j).addScaledVector(sideways,-.845*r).addScaledVector(down,.436*s*r);
    o.scale.setScalar(.869*r);
    o.quaternion.setFromUnitVectors(z,sideways.multiplyScalar(-1).addScaledVector(down,.36*s).normalize());
   }
  });
 }
}
function octopus(g,updates){
 const rows=[[-.147,.244,.214],[.077,.553,.476],[.273,.497,.421],[.474,.483,.448],
   [.656,.428,.459],[.953,.567,.619],[1.188,.503,.553],[1.427,.314,.387],[1.526,0,0]];
 grid(g,'mantle',104,64,(u,a)=>{
  const y=1.673*u-.147,[w,h]=section(rows,y);
  const freckle=sin(9*a+2*cos(21*y))*sin(37*y+3*sin(a*5));
  const r=1+.009*freckle;
  const c=color('#a72a21').lerp(color('#ed8860'),clamp(.29+.29*freckle+.203*sin(5*a+5*y)));
  return [w*r*sin(a),y,h*r*cos(a)-.36*u*u,c];
 },.46);
 for(const s of [-1,1]){
  const eye=joint(g,'eye',[s*.367,.509,.19]);eye.rotation.y=s*.708;
  oval(eye,'socket',mat('#a03627'),[0,0,0],[.197,.182,.166]);
  oval(eye,'iris',mat('#dfa94d'),[0,0,.115],[.141,.105,.079]);
  oval(eye,'slit',mat('#221b1b'),[0,0,.187],[.101,.025,.02]);
  oval(eye,'lid',mat('#c64d31'),[0,.094,.124],[.154,.059,.075]).rotation.z=s*.221;
 }
 arms(g,updates,true);
 updates.push(t=>{g.rotation.x=.09*sin(t*1.7);g.rotation.z=.071*sin(t*2.24);});
}

function lusca(g,updates){
 const spec={skin:'#607e8d',back:'#253e56',belly:'#c2cbc0',hinge:1.008,eye:[1.401,.168,.072],
  gape:[.378,.143],teeth:[15,13,1.252,1.924,.106],
  stations:[[-1.756,0,0,0],[-1.565,.105,-.123,.131],[-1.07,.195,-.184,.218],
   [-.428,.354,-.307,.377],[.396,.471,-.422,.497],[.963,.452,-.309,.433],
   [1.182,.419,-.062,.387],[1.445,.352,.009,.312],[1.817,.236,.008,.219],
   [2.031,.147,.017,.153],[2.154,0,.081,.081]],
  chin:[[.91,0,-.111,-.111],[1.027,.307,-.253,.042],[1.211,.357,-.204,-.014],
   [1.612,.247,-.146,-.025],[1.879,.155,-.115,-.016],[2.006,0,-.062,-.062]]};
 const parts=[body(g,spec),foil(g,'dorsal',1,[[.294,.435,-.139,.064],[.543,.302,-.163,.056],
  [.854,.127,-.255,.026],[1.137,0,-.429,0]],spec,true)];
 face(g,spec,updates);
 for(const s of [-1,1]){
  for(let i=0;i<5;i++){
   const z=.665+.071*i,[w]=section(spec.stations,z);
   oval(g,'gill',mat('#273848'),[s*w,.051,z],[.014,.131,.017]).rotation.x=-.212;
  }
  const h=s>0?.84:.537;
  parts.push(foil(g,'tail',s,[[0,.174,-1.576,.081],[h*.39,.16,-1.736,.058],
    [h*.72,.091,-1.946,.034],[h,0,-2.17,0]],spec,true));
 }
 arms(g,updates,false);updates.push(swim(parts,-.394,.625,3.4,3));
}

function dragon(g,updates){
 const spec={skin:'#427a7d',back:'#173953',belly:'#d8bd88',hinge:.08,eye:[.357,.186,.064],
  gape:[.416,.231],naris:[.792,.114],teeth:[13,12,.291,.874,.124],
  stations:[[-.389,0,0,0],[-.157,.248,-.211,.281],[.032,.33,-.15,.374],[.226,.316,.003,.345],
   [.39,.269,.01,.273],[.644,.186,.01,.164],[.824,.174,.027,.201],[.952,0,.101,.101]],
  chin:[[-.143,0,-.131,-.131],[.042,.264,-.272,.006],[.263,.278,-.208,-.011],
   [.621,.176,-.134,-.018],[.859,.127,-.126,-.023],[.916,0,-.062,-.062]]};
 const head=joint(g,'head',[0,.637,1.463]);
 body(head,spec);face(head,spec,updates);
 for(const s of [-1,1]){
  const horn=skin(head,'horn',36,20,u=>{
   const r=.082*(1-u)**.76;
   return [r,r,color('#c2925d').lerp(color('#f1dbb0'),u)];
  });
  horn(u=>new V(s*(.196+.278*u),.218+.449*u+.083*sin(u*PI),.123-.737*u),new V(1,0,0));
  const whisker=skin(head,'barbel',52,12,u=>{
   const r=.018*(1-u**2);
   return [r,r,color('#dab271')];
  });
  updates.push(t=>whisker(u=>new V(s*(.107+.62*u),.092-.28*sin(PI*u)+.09*u*sin(t*3+4*u),.807+.15*sin(6*u)-.293*u)));
 }
 const bend=skin(g,'wyrm',298,72,(u,a)=>{
  const scale=(.51+.49*cos(27*u*tau+1.67*cos(6*a)))*(.5+.5*cos(12*a));
  const crest=clamp(17*(cos(a)-.942))**2*clamp(.5+.5*sin(17*u*tau))**2;
  const r=.286*u**.64*(1+.47*sin(u*PI))*(1+.085*scale);
  const c=color(spec.skin).lerp(color(spec.belly),clamp(.21-.95*cos(a)))
   .lerp(color('#c1995d'),clamp(crest+.33*scale)).multiplyScalar(.76+.27*scale);
  return [r,r*(1+.542*crest),c];
 });
 updates.push((t,q)=>{
  const a=.281+.143*sin(2.5*t);
  head.rotation.x=-a;
  bend(u=>new V((.65+.36*q)*sin(t*3.06-8*u)*(1-u)**1.4,
    .637-.867*(1-u)-.47*sin(PI*u)+.163*sin(t*2-8*u)*(1-u),-2.641+4.112*u));
 });
}

function island(g,updates){
 const spec={skin:'#557278',back:'#334c52',belly:'#c2b896',hinge:1.04,eye:[1.438,.065,.055],
  stations:[[-1.953,0,0,0],[-1.779,.144,-.104,.098],[-1.491,.237,-.14,.156],
   [-1.078,.425,-.237,.339],[-.475,.609,-.376,.526],[.235,.688,-.441,.61],
   [.833,.638,-.397,.496],[1.155,.59,-.157,.396],[1.321,.536,-.083,.337],
   [1.759,.396,-.066,.226],[2.032,.257,-.061,.154],[2.151,0,.046,.046]],
  chin:[[.872,0,-.241,-.241],[1.104,.526,-.364,-.086],[1.516,.418,-.294,-.112],
   [1.99,.23,-.212,-.102],[2.106,0,-.136,-.136]],
  gape:[.023,.042],rate:2.6,flippers:[[.715,.487,-.126,.805,.227,.699,-.46,.214]]};
 const parts=[body(g,spec)];
 face(g,spec,updates);paired(g,spec,updates);
 for(const s of [-1,1])parts.push(foil(g,'fluke',s,[[0,.182,-1.821,.062],[.296,.286,-1.974,.067],
  [.593,.21,-2.095,.048],[.941,0,-2.42,0]],spec));
 const peak=(x,z,a,b,r)=>Math.exp(-((x-a)**2+(z-b)**2)/r);
 grid(g,'island',82,132,(u,a)=>{
  const r=u*(.983+.033*cos(9*a)+.042*sin(5*a));
  const x=.607*r*cos(a),z=1.146*r*sin(a)+.043;
  const rocks=.49*peak(x,z,.094,-.431,.084)+.29*peak(x,z,-.176,.262,.053)+.158*peak(x,z,.275,.241,.043);
  const noise=.056*sin(28*z+12*x)*cos(23*x)+.027*sin(57*x+4*z)*cos(48*z)+.016*sin(82*z+13*x);
  const h=.652-.165*r-.493*r**6+(noise+rocks)*(1-r**4);
  const c=color('#785d43').lerp(color('#d4b07b'),clamp((r-.53)*4))
   .lerp(color('#6f8944'),clamp(.67+noise*7-abs(h-.685)*4)).multiplyScalar(.9+2.7*noise);
  return [x,h,z,c];
 },.91);
 // A cold hearth, embedded in the sand, marks the landing in the bestiary.
 for(let j=0;j<9;j++){
  const a=tau*j/9,x=.065+.119*cos(a),z=.432+.104*sin(a);
  const ray=new T.Raycaster(new V(x,2,z),new V(0,-1,0));
  const hit=ray.intersectObject(g.getObjectByName('island'))[0];
  oval(g,'hearth',mat('#493e34'),[x,hit.point.y+.012,z],[.042,.042,.041]);
 }
 updates.push(swim(parts,-1.13,.444,2.68,2.44,true));
 updates.push(t=>{g.rotation.x=.056*sin(t*1.57);g.rotation.z=.051*sin(t*1.67);});
}

// The mouth of the stationary whale points upwards, opening into the presumed surface.
// The bait aggregation belongs to the scene so it is not baked into this asset.
function hafgufa(root,updates){
 const g=joint(root,'feeding',[0,0,0]);
 const spec={skin:'#44657a',back:'#263647',belly:'#c7bda8',hinge:.521,eye:[.793,.112,.069],
  stations:[[-2.04,0,0,0],[-1.813,.139,-.123,.152],[-1.24,.294,-.218,.327],
   [-.52,.531,-.437,.538],[.081,.689,-.554,.648],[.477,.702,-.403,.631],
   [.752,.672,-.03,.53],[1.109,.61,.005,.427],[1.742,.46,.011,.284],
   [2.117,.238,.03,.242],[2.219,0,.121,.121]],
  chin:[[.274,0,-.24,-.24],[.507,.604,-.525,-.056],[.874,.663,-.503,-.064],
   [1.448,.564,-.362,-.076],[1.97,.356,-.259,-.081],[2.151,.167,-.19,-.069],[2.218,0,-.128,-.128]],
  gape:[.04,.96],rate:1.66,flippers:[[.115,.51,-.184,1.049,.237,.773,-.39,.174]]};
 const parts=[body(g,spec)];
 face(g,spec,[]);paired(g,spec,updates);
 const jaw=g.getObjectByName('jaw');
 // A long open hold followed by a short closure. Keep the chin clear of the palate.
 updates.push((t,q)=>{
  g.rotation.x=-1.035-.026*sin(2.35*t);
  jaw.rotation.x=.026+(1.05+.11*q)*(1-Math.exp(-4.8*(1+cos(2.76*t+1.52))));
 });
 for(const s of [-1,1])parts.push(foil(g,'fluke',s,[[0,.145,-1.923,.063],[.32,.237,-2.006,.072],
   [.629,.184,-2.169,.047],[1.009,0,-2.482,0]],spec));
 const chin=jaw.getObjectByName('chin');
 const {position,color:pigment}=chin.geometry.attributes;
 for(let j=0;j<position.count;j++){
  const a=tau*(j%80)/80,c=color('#875050');
  const stripe=.5+.5*cos(a*34);
  if(cos(a)>.61)c.lerp(color('#be7d73'),stripe*.48);
  else c.set('#d7ceb3').lerp(color('#796e62'),.56*stripe);
  pigment.setXYZ(j,c.r,c.g,c.b);
 }
 updates.push(swim(parts,-1.04,.365,1.832,2.02,true));
}

function riverMonster(g,updates,makara){
 const head=joint(g,'head',[0,.171,1.413]);
 const spec={skin:makara?'#bc7440':'#31786e',back:makara?'#6e362b':'#173942',
  belly:makara?'#f3c781':'#c4c991',hinge:.103,eye:[.357,.182,.074],
  gape:makara?[.371,.144]:[.263,.265],teeth:makara?[8,7,.345,.859,.101]:[12,11,.327,.906,.074],
  stations:[[-.314,0,.022,.022],[-.158,.311,-.283,.319],[.062,.368,-.171,.384],
   [.291,.352,.012,.342],[.56,.273,.021,.217],[.839,.21,.024,.182],[.931,.167,.025,.206],[1.005,0,.092,.092]],
  chin:[[-.117,0,-.179,-.179],[.107,.327,-.276,-.014],[.464,.283,-.19,-.026],
   [.849,.186,-.146,-.042],[.942,.119,-.132,-.037],[.988,0,-.082,-.082]]};
 body(head,spec);face(head,spec,updates);
 if(makara){
  const trunk=skin(head,'trunk',72,28,(u,a)=>{
   const r=(.157-.063*sin(u*PI*.84)+.026*clamp(9*u-8))*(1+.032*sin(122*u));
   const c=color(spec.skin).lerp(color('#d49957'),.43+.27*cos(a)).multiplyScalar(.91+.087*cos(122*u));
   return [r,r,c];
  });
  // Curl the upper lip back on itself. The tip stays open around a flared rim.
  trunk(u=>new V(0,.134+.724*u+.097*sin(PI*u),.732+.433*sin(3.43*u)),new V(1,0,0));
  for(const s of [-1,1]){
   const fan=foil(head,'ear',s,[[0,.108,.004,.047],[.202,.272,-.126,.074],[.541,0,-.404,0]],spec);
   fan.position.set(.233*s,.111,.042);fan.rotation.z=s*.68;
   const ring=attach(head,new T.Mesh(new T.TorusGeometry(.118,.019,9,36),mat('#d3a254')),'cheek');
   ring.rotation.y=s*PI/2;ring.position.set(.357*s,.099,.06);
  }
 }else{
  for(const s of [-1,1]){
   for(const branch of [false,true]){
    const horn=skin(head,branch?'branch':'horn',34,14,u=>{
     const r=(branch?.045:.079)*(1-u)**.62;
     return [r,r,color('#857457').lerp(color('#efdba3'),u)];
    });
    horn(u=>{
     const w=branch?.39+.36*u:u;
     return new V(s*(.18+.198*w),.239+.302*w+.098*sin(PI*w)+(branch?.205*u:0),.142-.691*w);
    },new V(1,0,0));
   }
   const barb=skin(head,'barbel',48,14,u=>[.025*(1-u),.022*(1-u),color('#dec08b')]);
   updates.push(t=>barb(u=>new V(s*(.137+.427*u),.082-.412*u+.088*u*sin(7*u+4*t),.932-.772*u)));
  }
 }
 const bend=skin(g,'river',310,88,(u,a)=>{
  const f=cos(a),r=pow(u,.73)*(.332+(makara?.327:.092)*sin(PI*u));
  const scute=(.5+.5*cos(14*a))*(.5+.5*cos(34*tau*u+2.4*cos(7*a)));
  const spine=clamp((f-.96)*26)**3*(.48+.47*sin(15*tau*u));
  const fin=clamp(1-u*(makara?4:7))**2.36*pow(abs(f),5);
  const d=r*(1+.084*scute),w=d*(makara?.8:.91);
  const c=color(spec.skin).lerp(color(spec.back),clamp(f))
   .lerp(color(spec.belly),clamp(-f*1.4-.31)).lerp(color(makara?'#ffb644':'#79a381'),.28*scute+.6*spine)
   .lerp(color(makara?'#c34829':'#236156'),clamp(fin*7)).multiplyScalar(.73+.269*scute+.072*sin(37*u+2*a));
  const leaf=(makara?.369:.29)*sin(PI*clamp(u*(makara?4:7)))**.69;
  return [w,d*(1+.63*spine)+leaf*pow(abs(f),7),c];
 });
 updates.push((t,q)=>{
  head.rotation.x=-.11-.087*sin(2.04*t);
  bend(u=>{
   const h=1-u;
   const y=.171-.483*h+(makara?1.02*h**3:.283*h*sin(2.46*t-7*u));
   const wave=(makara?.43:.785)*h**1.48*(.69+.42*q)*sin(3.6*t-(makara?5:9)*u);
   return new V(wave,y,1.437-h*(makara?3.63:4.17));
  });
 });
}

// Original adult sea guardian, clothed in a woven, high-necked swimming tunic.
function merfolk(g,updates){
 const spec={skin:'#248581',back:'#133f57',belly:'#adcda5'};
 const tail=grid(g,'tail',149,62,(u,a)=>{
  const z=-1.853+2.144*u,f=cos(a);
  const r=.066+.33*u**1.2+.048*sin(PI*u);
  const scale=(.5+.5*cos(16*a))*(.5+.5*sin(23*tau*u+1.53*cos(8*a)));
  const c=color(spec.skin).lerp(color(spec.back),.56*clamp(f))
    .lerp(color(spec.belly),clamp(.38-.56*f)).lerp(color('#d0cf7a'),.31*scale)
    .multiplyScalar(.72+.34*scale);
  return [-r*sin(a),(.79*r+.018)*(1+.076*scale)*f,z,c];
 });
 const fins=[tail];
 for(const s of [-1,1]){
  fins.push(foil(g,'fluke',s,[[0,.129,-1.941,.047],[.27,.245,-2.033,.052],
   [.461,.207,-2.121,.032],[.73,.087,-2.309,.019],[.856,0,-2.51,0]],spec));
 }
 updates.push(swim(fins,.06,1.026,3.61,4.13,true));
 const bronze=mat('#dea657',.37),cloth=mat('#22456b'),hair=mat('#291d28'),skinMat=mat('#b66e48');
 grid(g,'tunic',69,48,(u,a)=>{
  const z=.047+1.26*u;
  const [w,h]=section([[.047,.392,.314],[.178,.405,.334],[.484,.334,.271],[.974,.443,.315],[1.148,.472,.299],[1.307,.171,.158]],z);
  const band=u<.132||u>.931||abs(u-.193)<.012;
  const c=color(band?'#cc853a':'#214467').lerp(color('#277a81'),clamp(.56+.57*cos(a*8+z))*(band?.12:.49))
   .multiplyScalar(.883+.087*sin(a*18+u*11)+.061*sin(z*71));
  return [-w*sin(a),h*cos(a),z,c];
 });
 oval(g,'collar',bronze,[0,.024,1.286],[.241,.214,.085]);
 oval(g,'neck',skinMat,[0,.093,1.439],[.165,.167,.282]);
 const faceRoot=joint(g,'face',[0,.17,1.765]);
 oval(faceRoot,'skull',skinMat,[0,.042,0],[.287,.363,.297]);
 oval(faceRoot,'chin',skinMat,[0,-.108,.091],[.226,.21,.217]);
 oval(faceRoot,'nose',skinMat,[0,-.034,.289],[.05,.092,.063]);
 oval(faceRoot,'lip',mat('#703545'),[0,-.161,.287],[.096,.021,.022]);
 const ink=mat('#1e1421'),white=mat('#e7dcc5');
 for(const s of [-1,1]){
  oval(faceRoot,'ear',skinMat,[.267*s,-.013,.024],[.056,.098,.052]);
  oval(faceRoot,'earring',bronze,[.288*s,-.098,.034],[.028,.056,.028]);
  oval(faceRoot,'eye',white,[.114*s,.043,.265],[.076,.044,.033]).rotation.y=.336*s;
  oval(faceRoot,'iris',ink,[.109*s,.044,.289],[.035,.041,.021]);
  oval(faceRoot,'catchlight',white,[.107*s,.058,.307],[.009,.009,.009]);
  oval(faceRoot,'brow',hair,[.115*s,.126,.253],[.085,.021,.027]).rotation.z=-s*.118;
  const arm=joint(g,'sleeve',[s*.395,.029,1.08]);
  oval(arm,'upper',cloth,[s*.307,0,0],[.448,.131,.137]);
  const elbow=joint(arm,'elbow',[s*.671,0,0]);
  oval(elbow,'forearm',cloth,[s*.249,0,0],[.339,.105,.108]);
  oval(elbow,'cuff',bronze,[s*.49,0,0],[.076,.078,.088]);
  oval(elbow,'hand',skinMat,[s*.666,0,0],[.217,.052,.101]);
  oval(elbow,'thumb',skinMat,[s*.614,0,.077],[.095,.044,.048]).rotation.y=-s*.45;
  updates.push((t,q)=>{
   const p=t*2.94+.079*s;
   arm.rotation.set(.23*sin(p),s*(.319+.207*q*sin(p)),s*(-.176+.226*cos(p)),'YZX');
   elbow.rotation.y=s*(.288+.23*sin(p-.877));
   elbow.rotation.z=-s*(.235+.198*cos(p-.877));
  });
 }
 oval(faceRoot,'hair',hair,[0,.144,-.099],[.312,.344,.337]);
 for(let j=-4;j<=4;j++){
  const a=j*.216;
  oval(faceRoot,'braid',hair,[.272*sin(a),.124+.222*cos(a),-.047],[.071,.118,.324]).rotation.x=.372;
 }
 oval(faceRoot,'bun',hair,[0,.48,-.288],[.187,.212,.19]);
 oval(faceRoot,'band',bronze,[0,.398,-.189],[.18,.068,.173]).rotation.x=-.67;
 updates.push(t=>{faceRoot.rotation.y=.174*sin(2.58*t);faceRoot.rotation.x=.056*cos(2.81*t);});
}

const draw={SV052:(g,u)=>serpent(g,u,false),SV053:cliff,SV054:whirlpool,
 SV055:(g,u)=>serpent(g,u,true),SV056:ningen,SV057:monk,SV058:octopus,SV059:dragon,SV060:lusca,SV061:island,
 SV062:hafgufa,SV063:(g,u)=>riverMonster(g,u,true),SV064:(g,u)=>riverMonster(g,u,false),SV065:merfolk};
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
