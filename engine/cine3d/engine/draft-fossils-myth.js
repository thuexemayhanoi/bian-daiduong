// Original low-poly visual hypotheses. All lengths on these rigs are composition dimensions, not specimen measurements.
import * as THREE from 'three';
const V=(v)=>new THREE.Vector3(...v);
const ball=new THREE.SphereGeometry(1,20,12);
function surface(c,extra={}){return new THREE.MeshStandardMaterial({color:c,roughness:.67,...extra});}
function group(root,p=[0,0,0]){const a=new THREE.Group();a.position.set(...p);root.add(a);return a;}
function mesh(root,g,m,p=[0,0,0],s=[1,1,1]){const a=new THREE.Mesh(g,m);a.position.set(...p);a.scale.set(...s);a.castShadow=true;a.receiveShadow=true;root.add(a);return a;}
const ell=(root,m,p,s)=>mesh(root,ball,m,p,s);
function taper(root,m,a,b,r0,r1){const d=V(b).sub(V(a));const o=mesh(root,new THREE.CylinderGeometry(r1,r0,d.length(),10),m,V(a).add(V(b)).multiplyScalar(.5).toArray());o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return o;}
function blade(root,m,p,q){
 const g=new THREE.BufferGeometry(),o=[];
 for(const i of [[0,1,2],[0,2,3],[0,3,1]])for(const j of i)o.push(...q[j]);
 g.setAttribute('position',new THREE.Float32BufferAttribute(o,3));g.computeVertexNormals();
 return mesh(root,g,m,p);
}
function fusiform(root,base,belly,rings){
 const verts=[],col=[],is=[],n=24; const c0=new THREE.Color(base),c1=new THREE.Color(belly);
 for(const r of rings)for(let j=0;j<n;j++){
   const u=j/n*Math.PI*2; const y=Math.sin(u);
   verts.push(Math.cos(u)*r[1],y*r[2]+(r[3]??0),r[0]);
   col.push(...c0.clone().lerp(c1,Math.max(0,-y)*.85).toArray());
 }
 for(let k=0;k<rings.length-1;k++)for(let j=0;j<n;j++){const a=k*n+j,b=k*n+(j+1)%n;is.push(a,b,a+n,b,b+n,a+n);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(is);g.computeVertexNormals();
 return mesh(root,g,surface('#ffffff',{vertexColors:true}));
}
function eyes(r,m,x,y,z,s){
 for(const k of [-1,1]){
   ell(r,m,[k*x,y,z],[s*.72,s,s]);ell(r,surface('#10161a',{roughness:.25}),[k*(x+s*.5),y,z+s*.14],[s*.56,s*.67,s*.69]);
 }
}
function teeth(root,m,w,z,y,count,sz,flipped=false){
 for(let j=0;j<count;j++){const a=(j+.5)/count*Math.PI;
   const t=mesh(root,new THREE.ConeGeometry(sz*.29,sz*(.72+.38*Math.sin(a)),7),m,[Math.cos(a)*w,y,z+Math.sin(a)*w*.27]);
   if(!flipped)t.rotation.z=Math.PI;
 }
}
function chain(root,m,first,step,radii,phase,amplitude,anim,axis='y'){
 let n=group(root,first);
 for(let i=0;i<radii.length-1;i++){
   const r=radii[i],z=radii[i+1];taper(n,m,[0,0,0],step,r,z);ell(n,m,[0,0,0],[r,r,r]);
   anim.push((t,q)=>{n0.rotation[axis]=amplitude*Math.sin(t*2.2-i*.78+phase)*(q?1.34:1);});const n0=n;
   n=group(n,step);
 }
 return n;
}
function fluke(r,m,w,h,vertical){
 for(const s of [-1,1])
 blade(r,m,[0,0,0],vertical?[[0,0,.12],[0,s*h,-w],[.025,s*h*.8,-w*1.26],[0,0,-w*.48]]:[[0,0,.1],[s*w,.04,-h],[s*w*.83,-.03,-h*1.32],[0,0,-h*.65]]);
}
function flipper(p,m,sgn,w,z,y,span,curve,anim,phase){
 const j=group(p,[sgn*w,y,z]);
 blade(j,m,[0,0,0],[[0,.02,.35],[sgn*span,.02,-curve],[sgn*span*.79,-.055,-curve-.31],[0,0,-.27]]);
 anim.push((t,act)=>{j.rotation.z=sgn*(.08+.21*Math.sin(t*2.4+phase))*(act?1.32:1);j.rotation.y=sgn*.12*Math.sin(t*2+phase);});
}
function fossil(d,r,anim,m){
 const {skin,fin,ink,bone,eye}=m, q=d.form, s=d.shape;
 const [w,h,l,n,head,fins]=s;
 fusiform(r,d.color,d.belly,[[-l*.74,0,0],[-l*.65,w*.34,h*.40],[-l*.32,w*.82,h*.74],[0,w,h],[l*.48,w*.82,h*.79],[l*.71,w*.53,h*.57],[l*.80,0,0]]);
 const joint=group(r,[0,h*.19,l*.59]);let skull=joint;
 if(n>.35){
  skull=chain(joint,skin,[0,.025,0],[0,.026,n/5],[w*.49,w*.43,w*.36,w*.31,w*.26,w*.24],.2,.10,anim,'y');
 }else{joint.position.z+=n;}
 const [aw,ah,al]=[w*head[0],h*head[1],head[2]];
 ell(skull,skin,[0,ah*.14,al*.36],[aw,ah,al]);eyes(skull,eye,aw*.82,ah*.42,al*.49,Math.max(.052,ah*(q==='ichthyosaur'?.48:.18)));
 if(q==='sperm'){
  mesh(skull,new THREE.BoxGeometry(aw*1.54,ah*1.02,al*1.36,2,2,3),skin,[0,ah*.29,al*.75]);
  eyes(skull,eye,aw*.83,ah*.20,-al*.1,ah*.17);
 }
 if(q==='ichthyosaur')ell(skull,skin,[0,-ah*.29,al*1.12],[aw*.72,ah*.39,al*.73]);
 if(q==='placoderm'){
  for(const k of [-1,1]){
   ell(skull,fin,[k*aw*.86,ah*.23,al*.32],[aw*.20,ah*.95,al*.78]);
   const p=mesh(skull,new THREE.BoxGeometry(aw*.78,ah*.23,al*.97),fin,[k*aw*.46,ah*.86,al*.31]);p.rotation.y=k*.19;
  }
 }
 if(q==='helicoprion'){
   const j=group(skull,[0,-ah*.36,al*.64]);const path=[];
   for(let k=0;k<=45;k++){const u=k/45,th=u*Math.PI*3.9,rad=al*(.07+.43*u);path.push(new THREE.Vector3(0,Math.sin(th)*rad,Math.cos(th)*rad));}
   mesh(j,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path),43,.028,6,false),bone);
   for(let k=9;k<45;k+=2){const p=path[k],a=mesh(j,new THREE.ConeGeometry(.03,.116,7),bone,p.toArray());a.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),p.clone().normalize());}
   anim.push((t,act)=>{j.rotation.x=.08*Math.sin(t*2)+(act?.16:0);});
 }else{
   const jaw=group(skull,[0,-ah*.50,-al*.19]);
   const apex=q==='turtle'?1.08:1.21;
   ell(jaw,skin,[0,-ah*.10,al*.73],[aw*.79,ah*.30,al*apex*.75]);ell(jaw,ink,[0,ah*.12,al*.88],[aw*.68,ah*.13,al*.60]);
   if(q==='placoderm'){
     for(const k of [-1,1]){const b=mesh(jaw,new THREE.ConeGeometry(aw*.24,ah*.68,4),bone,[k*aw*.35,ah*.04,al*1.37]);b.scale.z=.43;}
   }else if(q!=='turtle'){
     teeth(skull,bone,aw*.67,al*.82,-ah*.48,15,ah*.20);
     teeth(jaw,bone,aw*.61,al*1.06,ah*.18,13,ah*(q==='bonyfish'?.35:.17),true);
   }
   if(q==='turtle')ell(skull,bone,[0,-ah*.20,al*1.13],[aw*.72,ah*.35,al*.49]);
   anim.push((t,act)=>{jaw.rotation.x=(act?.35:.05)+.04*Math.sin(t*2.5);});
 }
 if(q==='turtle'){
   const shell=ell(r,fin,[0,h*.35,-l*.09],[w*1.05,h*.80,l*.77]);
   const cap=ell(r,skin,[0,h*.29,-l*.09],[w*1.02,h*.80,l*.76]);
   for(let j=0;j<5;j++)for(const k of [-1,1]){
     const u=(j-2)/2;
     ell(r,fin,[k*w*.78,h*(.66- Math.abs(u)*.13),u*l*.62],[w*.18,h*.035,l*.052]);
   }
   shell.rotation.y=.02;cap.receiveShadow=true;
 }
 for(const k of [-1,1]){
   flipper(r,fin,k,w*.77,l*.36,-h*.29,fins,.64,anim,.30);
   if(['mosasaur','pliosaur','plesio','turtle'].includes(q))flipper(r,fin,k,w*.72,-l*.44,-h*.29,fins*(q==='turtle'?.66:.88),.55,anim,1.55);
   if(q==='basilosaurus')flipper(r,fin,k,w*.51,-l*.61,-h*.34,fins*.29,.23,anim,1.55);
 }
 if(['ichthyosaur','helicoprion','bonyfish'].includes(q)){
  blade(r,fin,[0,h*.76,l*.10],[[0,0,.55],[.02,h*.75,-.19],[.015,h*.36,-.56],[0,0,-.73]]);
 }
 const tails=d.tail; const tail=chain(r,skin,[0,0,-l*.57],[0,0,-tails/4],[w*.50,w*.36,w*.28,w*.19,w*.095],0,.18,anim,['sperm','basilosaurus'].includes(q)?'x':'y');
 if(!['turtle','plesio','pliosaur'].includes(q))
    fluke(tail,fin,w*(q==='sperm'?2.3:1.7),h*(q==='bonyfish'?1.53:1.0),!['sperm','basilosaurus'].includes(q));
}
function curlingArms(r,m,d,anim,n=8){
 const span=d.span??1.8;
 for(let i=0;i<n;i++){
  const ang=(i/n)*Math.PI*2, arm=group(r,[Math.cos(ang)*.41,-.26,Math.sin(ang)*.41]);
  arm.rotation.y=-ang;
  let node=arm;
  for(let k=0;k<6;k++){
   const h=k/6,len=span*(.20-.055*h),rad=(d.form==='lusca'?.16:.12)*(1-.86*h),s=Math.sin(ang*2+k);
   const a=node;
   taper(a,m.skin,[0,0,0],[len,-.10+s*.038,.045],rad,rad*.85);
   ell(a,m.skin,[0,0,0],[rad,rad,rad]);
   if(k<5)for(const f of [.27,.70]){
     const cup=mesh(a,new THREE.TorusGeometry(rad*.47,rad*.12,5,10),m.bone,[len*f,-.10*f-rad*.75,rad*.25]);cup.rotation.x=Math.PI/2;
   }
   anim.push((t,act)=>{a.rotation.z=.13*Math.sin(t*2.3+ang-.64*k)+.078*k+(act?.072:0);a.rotation.y=.15*Math.sin(t*2.1+ang-.58*k);});
   node=group(a,[len,-.10+s*.038,.045]);
  }
 }
}
function serpent(r,m,d,anim){
 const n=d.form==='jormungandr'?18:d.form==='bakunawa'?13:12;
 let prev=group(r,[0,0,.55]);
 for(let k=0;k<n;k++){
  const u=k/n,dt=.33+(1-u)*.13;
  const rad=(d.form==='leviathan'?.43:.29)*(1-u*.88),c=prev;
  taper(prev,m.skin,[0,0,0],[0,0,-dt],rad,rad*.93);ell(prev,m.skin,[0,0,0],[rad,rad*.93,rad]);
  if(d.id==='SV052'){
   const sc=surface(k%2?'#6d837b':'#587973',{roughness:.62});
   for(const angle of [-.92,-.46,0,.46,.92]){
    const a=ell(prev,sc,[Math.sin(angle)*rad*.86,Math.cos(angle)*rad*.86,-dt*.44],[rad*.26,rad*.20,dt*.39]);a.rotation.z=-angle;
   }
 }else if(k%2===0&&d.form!=='jormungandr')mesh(prev,new THREE.ConeGeometry(rad*.44,rad*.93,4),m.fin,[0,rad*.99,-dt*.33]).rotation.x=.17;
  anim.push((t,act)=>{c.rotation.y=Math.sin(t*1.57-.38*k)*(.11+.012*k)*(act?1.17:1);c.rotation.x=.073*Math.sin(t*1.5-.49*k);});
  prev=group(prev,[0,0,-dt]);
 }
 fluke(prev,m.fin,.34,.42,true);
 const f=group(r,[0,.055,.59]),tall=d.form==='leviathan'?.47:.35;
 if(d.id==='SV052'){
  contourSkin(f,[[-.51,.19,.174,.011],[-.30,.35,.295,.040],[.013,.428,.365,.067],[.37,.40,.325,.066],[.68,.315,.237,.026],[.926,.263,.159,.022],[1.11,0,0,.026]],'#536d68','#a5ae8c',{armored:true});
  eyes(f,m.eye,.338,.257,.407,.071);
 }else{ell(f,m.skin,[0,.08,.32],[.51,tall,.71]);ell(f,m.skin,[0,-.058,.74],[.35,.23,.43]);eyes(f,m.eye,.40,.26,.56,.083);}
 const jaw=group(f,[0,-.32,.20]);ell(jaw,m.skin,[0,.02,.48],[.34,.13,.55]);ell(jaw,m.ink,[0,.11,.49],[.28,.064,.49]);
 teeth(f,m.bone,.29,.84,-.24,11,.107);
 if(d.form==='bakunawa'){
   for(const k of [-1,1]){
     taper(f,m.fin,[k*.23,.29,.18],[k*.44,.64,-.32],.088,.005);
     const j=group(f,[k*.31,-.039,.67]),curve=new THREE.CatmullRomCurve3([[0,0,0],[k*.31,-.16,.22],[k*.57,-.07,.09]].map(V));
     mesh(j,new THREE.TubeGeometry(curve,12,.018,6,false),m.fin);
   }
 }
 if(d.form==='leviathan'){
  for(let i=0;i<4;i++)for(const k of [-1,1])ell(f,m.fin,[k*(.43-i*.025),.21+i*.068,-.20+i*.102],[.066,.058,.083]);
 }
 anim.push((t,q)=>{jaw.rotation.x=(q?.42:.08)+.06*Math.sin(t*2);f.rotation.x=.09*Math.sin(t*1.7);});
}
function sixNecks(r,m,anim){
 const rock=mesh(r,new THREE.IcosahedronGeometry(1,1),m.fin,[0,-.31,-.25],[1.14,1.12,.91]);rock.rotation.y=.16;
 ell(r,m.skin,[0,.40,.23],[.74,.50,.60]);
 for(let i=0;i<6;i++){
  const j=group(r,[(i-2.5)*.26,.63,.29]);j.rotation.y=(i-2.5)*.24;
  const ww=.14+.015*(i%2),head=chain(j,m.skin,[0,0,0],[0,.17,.29],[ww,ww*.83,ww*.73,ww*.67],i,.17,anim,'x');
  ell(head,m.skin,[0,.04,.19],[.16,.13,.28]);eyes(head,m.eye,.127,.09,.27,.041);
  const jaw=group(head,[0,-.089,.11]);ell(jaw,m.ink,[0,0,.17],[.13,.044,.18]);teeth(head,m.bone,.116,.31,-.045,7,.048);
  anim.push((t,q)=>{jaw.rotation.x=.08*Math.sin(t*2+i)+(q?.36:.06);});
 }
 for(let i=0;i<6;i++)for(const k of [-1,1])taper(r,m.skin,[k*.48,.08,(i-2.5)*.18],[k*(.81+.082*(i%2)),-.59,(i-2.5)*.23],.059,.024);
}
function vortex(r,m,anim){
 for(let j=0;j<8;j++){
  const layers=j/7,root=group(r,[0,-layers*1.37,0]),p=[];
  const n=60;
  for(let i=0;i<=n;i++){
   const u=i/n,ang=u*Math.PI*2.0+j*.78,rr=(1.6-layers*1.44)*(1-.25*u);
   p.push(new THREE.Vector3(Math.cos(ang)*rr,Math.sin(ang*3)*.04,Math.sin(ang)*rr));
  }
  const tide=surface(j%2===0?'#3ba9ae':'#b0dfd6',{transparent:true,opacity:.80,metalness:.08,depthWrite:false});
  mesh(root,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p),n,.039*(1-layers*.48),8,false),tide);
  anim.push((t,q)=>{root.rotation.y=(1.05+layers*.62)*t*(q?1.18:1);});
 }
 ell(r,m.ink,[0,-1.4,0],[.21,.065,.21]);
}
function figure(r,m,d,anim){
 const um=d.form==='umibozu';
 ell(r,m.skin,[0,.30,0],[um?.81:.67,.83,um?.49:.35]);
 const head=group(r,[0,1.06,.14]);ell(head,m.skin,[0,.14,0],[um?.43:.34,um?.47:.31,.31]);
 if(um)eyes(head,m.eye,.20,.17,.24,.062);
 else{
  for(const k of [-1,1])ell(head,m.ink,[k*.12,.15,.296],[.035,.025,.012]);
  for(const k of [-1,1]){
   const j=group(r,[k*.23,-.34,-.03]);ell(j,m.skin,[k*.14,-.45,-.24],[.17,.63,.19]);ell(j,m.skin,[k*.25,-.91,-.20],[.16,.23,.28]);
   anim.push((t,q)=>{j.rotation.x=k*.22*Math.sin(t*2.2)*(q?1.2:.8);});
  }
 }
 for(const k of [-1,1]){
  const p=group(r,[k*.51,.75,.005]);
  ell(p,m.skin,[k*.29,-.34,.05],[.26,.66,.20]).rotation.z=k*.52;
  ell(p,m.skin,[k*.58,-.71,.16],[.19,.33,.17]).rotation.z=k*.58;
  anim.push((t,q)=>{p.rotation.z=k*(.10+.16*Math.sin(t*2.2)+(q?.25:0));});
 }
 anim.push((t)=>{head.rotation.x=.08*Math.sin(t);});
}
// An island-like back and heaving branches from the legend. Stage units only.
function kraken(r,anim,m){
 const dome=new THREE.SphereGeometry(1,112,56),pos=dome.attributes.position,colors=[];
 const peak=(x,z,a,b,w)=>Math.exp(-((x-a)**2+(z-b)**2)/w);
 for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),z=pos.getZ(i),y=pos.getY(i);
   const crag=.58*peak(x,z,-.23,-.1,.048)+.37*peak(x,z,.33,-.31,.078)
     +.33*peak(x,z,-.56,.26,.052)+.27*peak(x,z,.46,.31,.042);
   const ridge=.055*Math.sin(16*x+7*z)*Math.cos(11*z-4*x)+.03*Math.sin(29*z+7*x)
     +.014*Math.cos(61*x-27*z)+.009*Math.cos(125*z+31*x);
   const hill=Math.max(0,y)**1.45*(crag+ridge);
   pos.setXYZ(i,1.36*x*(1+.048*Math.sin(5*z)),.14+.64*y+hill,1.25*z-.05);
   const c=new THREE.Color('#264848').lerp(new THREE.Color('#607665'),.5+.44*y)
     .lerp(new THREE.Color('#7e7159'),Math.min(1,Math.max(0,(y-.46)*1.65)))
     .lerp(new THREE.Color('#b6aa83'),Math.max(0,hill-.16));
   colors.push(...c.multiplyScalar(.88+ridge*2.65+.10*Math.sin(27*y+6*x)).toArray());
 }
 dome.computeVertexNormals();
 dome.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 mesh(r,dome,surface('#ffffff',{vertexColors:true,roughness:.73}));
 const pupil=surface('#091b1f',{roughness:.19});
 const iris=surface('#e68c35',{emissive:'#7a3108',roughness:.26});
 for(const side of [-1,1]){
   const orbit=group(r,[side*.46,.327,1.059]);
   orbit.rotation.y=side*.4;
   ell(orbit,m.skin,[0,0,0],[.31,.205,.155]);
   ell(orbit,iris,[0,-.011,.107],[.17,.099,.078]);
   ell(orbit,pupil,[0,-.008,.171],[.119,.026,.022]);
   ell(orbit,m.skin,[0,.107,.093],[.24,.07,.077]).rotation.z=side*.24;
 }
 const sucker=new THREE.TorusGeometry(1,.27,6,10),rim=surface('#b78c65');
 for(let i=0;i<8;i++){
   const arm=group(r);
   arm.name='kraken-arm';
   arm.rotation.y=(i+.5)*Math.PI/4;
   const lift=[.32,1.67,.76,1.28,.57,1.85,1.17,.39][i],k=i%2?1:-1;
   const curl=new THREE.CatmullRomCurve3([
     [0,.03,.82],[.07,-.08,1.4],[.09*k,-.20,1.9],
     [.37*k,.03,2.32],[.44*k,.48*lift,2.46],[.26*k,.92*lift,2.39],
     [-.03*k,lift,2.22],[-.16*k,.85*lift,2.15],[-.13*k,.75*lift,2.19]
   ].map(V));
   const n=64,segments=16,geo=new THREE.TubeGeometry(curl,n,1,segments,false);
   const p=geo.attributes.position,tones=[];
   for(let j=0;j<=n;j++){
     const u=j/n,center=curl.getPointAt(u),radius=.305*(1-u)**1.25+.014;
     for(let b=0;b<=segments;b++){
       const ix=j*(segments+1)+b;
       const normal=new THREE.Vector3().fromBufferAttribute(geo.attributes.normal,ix);
       const point=center.clone().addScaledVector(normal,radius*(1+.046*Math.cos(b*Math.PI*.5)));
       p.setXYZ(ix,...point.toArray());
       const c=new THREE.Color('#356362').lerp(new THREE.Color('#b37c59'),Math.max(0,normal.z)*.86);
       tones.push(...c.multiplyScalar(.91+.095*Math.sin(j*.63+b)).toArray());
     }
     if(j>=12&&j<56&&j%3===0){
       const tangent=curl.getTangentAt(u);
       const dir=new THREE.Vector3(0,-1,0).lerp(new THREE.Vector3(0,0,1),Math.min(1,u*1.85));
       dir.addScaledVector(tangent,-dir.dot(tangent)).normalize();
       const s=radius*.32;
       const cup=mesh(arm,sucker,rim,center.clone().addScaledVector(dir,radius*.98).toArray(),[s,s,s]);
       cup.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),dir);
     }
   }
   geo.setAttribute('color',new THREE.Float32BufferAttribute(tones,3));
   geo.computeVertexNormals();
   mesh(arm,geo,surface('#ffffff',{vertexColors:true,roughness:.38}));
   anim.push((t,surge)=>{
     arm.scale.y=1+.083*Math.sin(2.65*t+i);
     arm.rotation.x=(surge?.095:.057)*Math.sin(2.2*t+i*2.4);
     arm.rotation.y=(i+.5)*Math.PI/4+.065*Math.sin(1.8*t-i);
   });
 }
 // Broken wave crests connect the spray to the waterline.
 for(let i=0;i<16;i++){
   const pts=[];
   for(let j=0;j<=18;j++){
     const a=(i+j/20)*Math.PI/8,d=1.37+.19*Math.sin(8*a+2.18)+.041*Math.sin(29*a);
     pts.push(V([d*Math.sin(a),.028*Math.sin(32*a),d*Math.cos(a)]));
   }
   const wave=mesh(r,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),28,.044,6,false),surface('#7ba8a6'));
   wave.scale.y=.63;
   anim.push(t=>{wave.position.y=.049+.045*Math.sin(4*t+i*Math.PI);});
 }
 const foam=surface('#bbd8ce',{roughness:.65}),bead=new THREE.IcosahedronGeometry(1,0);
 for(let i=0;i<330;i++){
   const a=i*2.39996323,d=1.35+.24*Math.sin(i*5.7)**2+.22*Math.sin(8*a+2.18);
   const s=.009+.034*Math.sin(i*3.7)**4;
   const drop=mesh(r,bead,foam,[Math.sin(a)*d,0,Math.cos(a)*d],[s,s*.75,s*1.7]);
   drop.rotation.y=a+1.3;
   anim.push(t=>{drop.position.y=.04+.035*Math.sin(4*t+8*a)+.16*Math.max(0,Math.cos(4*t-i))**8;});
 }
}
function myth(d,r,anim,m){
 if(['leviathan','jormungandr','bakunawa'].includes(d.form)){serpent(r,m,d,anim);return;}
 if(d.form==='scylla'){sixNecks(r,m,anim);return;}
 if(d.form==='charybdis'){vortex(r,m,anim);return;}
 if(['ningen','umibozu'].includes(d.form)){figure(r,m,d,anim);return;}
 const clean=d.form==='akkorokamui';
 if(d.form==='kraken')return kraken(r,anim,m);
 if(d.form==='lusca'){
  fusiform(r,d.color,d.belly,[[-1.63,0,0],[-1.24,.22,.21],[-.7,.37,.42],[0,.56,.61],[.65,.47,.48],[.96,.38,.28],[1.22,0,0]]);
  const tail=group(r,[0,0,-1.4]);fluke(tail,m.fin,.65,.51,true);
  blade(r,m.fin,[0,.4,-.23],[[0,0,.48],[.015,.67,-.25],[.02,.32,-.56],[0,0,-.72]]);
  ell(r,m.ink,[0,-.22,.89],[.36,.15,.40]);eyes(r,m.eye,.42,.21,.75,.056);
  anim.push((t,q)=>{tail.rotation.y=.24*Math.sin(t*2.5)*(q?1.2:1);});
 } else {
  ell(r,m.skin,[0,.43,-.33],[.68,.76,.78]);ell(r,m.skin,[0,-.10,.38],[.64,.44,.55]);eyes(r,m.eye,.50,.10,.66,clean?.108:.085);
 }
 curlingArms(r,m,d,anim,8);
}
// QA v1 controls: front/head transition is part of the primary surface, not an attached ellipsoid.
// Rows are [longitudinal z, horizontal radius, vertical radius, vertical center].
const QA_FOSSIL={
 SV037:{ring:[[-2.68,.026,.063,.012],[-2.26,.064,.116,.010],[-1.64,.163,.203,.006],[-1.05,.288,.280,.014],[-.43,.395,.363,.028],[.37,.385,.342,.065],[.88,.254,.260,.092],[1.31,.239,.235,.092],[1.76,.189,.143,.052],[2.10,.137,.105,.022],[2.23,0,0,.016]],tails:'mosasaur',tailz:-2.66,flips:[[-.71,.294,-.13,.64],[.40,.334,-.14,.83]],eye:[.227,.165,1.41,.063],jaw:[.112,1.08,.169,.93,.095,.102],skin:'#526b61',bottom:'#a4ab8e',fin:'#567467',freq:2.1,roll:.055},
 SV038:{ring:[[-2.84,.040,.062,0],[-2.13,.087,.120,0],[-1.64,.235,.230,0],[-1.04,.430,.419,.031],[-.41,.565,.550,.052],[.54,.587,.562,.073],[1.29,.556,.535,.057],[1.72,.513,.491,.049],[2.18,.487,.434,.013],[2.39,.391,.334,-.015],[2.52,0,0,-.040]],tails:'whale',tailz:-2.84,flips:[[.58,.491,-.24,.91]],eye:[.528,.083,1.39,.067],jaw:[.195,1.13,.340,1.03,.115,.125],skin:'#546778',bottom:'#9caeae',fin:'#526875',freq:1.55,roll:.025},
 SV039:{ring:[[-1.80,.018,.04,0],[-1.44,.052,.106,0],[-1.15,.144,.232,0],[-.83,.304,.360,.03],[-.34,.437,.408,.05],[.28,.482,.435,.046],[.69,.478,.396,.060],[1.04,.411,.284,.10],[1.26,.294,.190,.04],[1.46,.220,.128,-.05],[1.54,0,0,-.075]],tails:'fish',tailz:-1.79,flips:[[.004,.421,-.135,.59]],eye:[.411,.137,.845,.074],jaw:[.197,.625,.240,.77,.141,.03],skin:'#775f44',bottom:'#b8aa84',fin:'#766342',freq:1.85,roll:.037,armored:true},
 SV040:{ring:[[-2.15,.018,.025,0],[-1.88,.071,.073,0],[-1.52,.163,.141,0],[-1.05,.288,.243,.013],[-.32,.454,.334,.038],[.31,.413,.329,.035],[.72,.264,.233,.035],[.99,.237,.215,.049],[1.18,.302,.231,.066],[1.53,.274,.171,.045],[1.89,.177,.101,.025],[2.08,0,0,.023]],tails:'taper',tailz:-2.13,flips:[[-.70,.303,-.087,.99],[.33,.389,-.102,.90]],eye:[.261,.122,1.27,.066],jaw:[.112,.940,.182,.987,.104,.089],skin:'#527878',bottom:'#a5bbb0',fin:'#507877',freq:1.72,roll:.035},
 SV041:{ring:[[-2.23,.027,.034,0],[-1.89,.106,.081,0],[-1.49,.224,.175,0],[-1.05,.374,.284,.039],[-.36,.565,.377,.049],[.34,.578,.403,.047],[.82,.384,.275,.062],[1.15,.333,.251,.057],[1.49,.432,.321,.055],[1.87,.402,.247,.029],[2.21,.303,.161,.010],[2.37,0,0,0]],tails:'taper',tailz:-2.16,flips:[[-.69,.427,-.126,1.17],[.43,.507,-.136,1.00]],eye:[.394,.143,1.47,.073],jaw:[.135,1.17,.256,1.10,.121,.113],skin:'#567269',bottom:'#b5b7a0',fin:'#446952',freq:1.61,roll:.029},
 SV042:{ring:[[-1.81,0,0,.015],[-1.51,.083,.086,.014],[-1.12,.209,.154,.01],[-.70,.360,.268,.030],[-.1,.451,.318,.052],[.42,.316,.269,.074],[.67,.22,.186,.089],[1.05,.144,.141,.075],[1.60,.116,.124,.031],[2.20,.100,.110,.026],[2.82,.093,.103,.044],[3.39,.087,.095,.062],[3.59,.127,.104,.079],[3.79,.153,.122,.059],[3.96,.101,.076,.034],[4.05,0,0,.034]],tails:'taper',tailz:-1.47,neckFlex:true,flips:[[-.67,.304,-.097,.89],[.28,.375,-.103,1.02]],eye:[.128,.105,3.75,.034],jaw:[.054,3.60,.091,.47,.046,.038],skin:'#587e6d',bottom:'#a6bba0',fin:'#48756b',freq:1.51,roll:.029},
 SV043:{ring:[[-2.70,.018,.062,0],[-2.16,.092,.120,.012],[-1.58,.226,.241,.035],[-.93,.479,.475,.050],[-.27,.605,.537,.068],[.41,.580,.499,.055],[.84,.402,.376,.067],[1.19,.317,.271,.054],[1.55,.297,.242,.055],[1.78,.207,.172,.023],[2.12,.134,.079,.008],[2.35,0,0,.001]],tails:'fish',tailz:-2.67,flips:[[.48,.473,-.192,1.02]],eye:[.314,.175,1.51,.084],jaw:[.131,1.24,.150,1.02,.082,.046],skin:'#526e7b',bottom:'#afc2bb',fin:'#456579',freq:1.66,roll:.041,dorsal:.24},
 SV044:{ring:[[-2.56,.023,.061,0],[-2.13,.091,.108,.012],[-1.56,.187,.205,.025],[-.89,.413,.402,.029],[-.22,.440,.439,.056],[.48,.406,.390,.067],[.97,.332,.288,.089],[1.31,.296,.254,.089],[1.49,.222,.180,.060],[1.95,.123,.085,.006],[2.32,.058,.064,-.006],[2.47,0,0,-.012]],tails:'fish',tailz:-2.54,flips:[[.54,.369,-.120,.90]],eye:[.291,.162,1.26,.115],jaw:[.069,1.11,.145,1.32,.055,.055],skin:'#47657e',bottom:'#91b5bd',fin:'#405d73',freq:2.24,roll:.049,dorsal:.60},
 SV045:{ring:[[-3.48,0,0,-.074],[-3.25,.076,.092,-.070],[-2.84,.109,.134,-.064],[-2.38,.164,.171,-.045],[-1.78,.256,.231,-.020],[-1.04,.387,.314,.015],[-.21,.449,.411,.044],[.52,.396,.382,.049],[1.10,.302,.268,.062],[1.54,.277,.242,.036],[1.89,.175,.133,-.004],[2.31,.147,.091,-.017],[2.46,0,0,-.023]],tails:'whale',tailz:-3.40,flips:[[.80,.344,-.136,.64],[-1.38,.263,-.150,.25]],eye:[.250,.095,1.57,.063],jaw:[.122,1.18,.135,1.11,.074,.084],skin:'#506d78',bottom:'#a4b7b2',fin:'#5d7780',freq:1.67,roll:.024,smallfluke:true,spineFlex:true},
 SV046:{ring:[[-2.19,0,0,0],[-1.81,.107,.086,.019],[-1.20,.266,.223,.036],[-.89,.421,.319,.046],[-.28,.520,.388,.062],[.34,.507,.378,.072],[.77,.372,.300,.070],[1.10,.340,.310,.084],[1.49,.391,.315,.078],[1.73,.349,.211,.011],[2.05,.270,.165,-.006],[2.23,.203,.104,-.007],[2.52,0,0,-.017]],tails:'taper',tailz:-2.17,flips:[[-.74,.415,-.118,1.14],[.41,.458,-.140,1.18]],eye:[.344,.173,1.52,.072],jaw:[.123,1.05,.231,1.40,.131,.128],skin:'#516b76',bottom:'#b6bfad',fin:'#41636e',freq:1.81,roll:.031},
 SV047:{ring:[[-2.34,.015,.051,0],[-2.00,.056,.098,.016],[-1.49,.132,.197,.041],[-1.01,.252,.306,.040],[-.30,.343,.439,.032],[.30,.360,.441,.041],[.79,.309,.359,.080],[1.21,.256,.294,.075],[1.46,.228,.253,.047],[1.76,.166,.149,.027],[1.96,0,0,.021]],tails:'fish',tailz:-2.32,flips:[[.36,.308,-.143,.88]],eye:[.243,.183,1.26,.063],jaw:[.159,.98,.140,.87,.109,.023],whorl:true,skin:'#66736a',bottom:'#b4b8a0',fin:'#526a68',freq:1.99,roll:.032,dorsal:.52},
 SV048:{ring:[[-2.20,.011,.037,0],[-1.86,.065,.114,0],[-1.34,.143,.262,0],[-.70,.242,.433,.010],[-.13,.326,.497,.028],[.51,.357,.457,.026],[.97,.302,.366,.047],[1.31,.306,.339,.019],[1.67,.231,.248,.016],[1.96,.175,.191,.065],[2.10,0,0,.129]],tails:'fish',tailz:-2.17,flips:[[.42,.289,-.125,.64]],eye:[.302,.180,1.27,.106],jaw:[.242,1.06,.185,1.0,.151,.116],skin:'#526d7b',bottom:'#b4c8ba',fin:'#4a6270',freq:2.31,roll:.054,dorsal:.45,fang:true},
 SV049:{ring:[[-1.83,0,0,.005],[-1.64,.106,.082,0],[-1.27,.380,.150,.031],[-.86,.680,.232,.030],[-.23,.793,.256,.048],[.39,.714,.222,.069],[.71,.509,.176,.072],[.92,.269,.177,.079],[1.13,.227,.171,.091],[1.38,.271,.208,.097],[1.58,.218,.157,.075],[1.76,.143,.103,.045],[1.85,0,0,.015]],tails:'taper',tailz:-1.53,flips:[[-.90,.551,-.100,.76],[.57,.571,-.111,1.49]],eye:[.219,.192,1.47,.072],jaw:[.092,1.31,.148,.56,.052,.0],skin:'#817e59',bottom:'#b5aa81',fin:'#7a7856',freq:1.82,roll:.037,shell:true},
 SV050:{ring:[[-2.31,.021,.055,.008],[-2.0,.068,.098,.013],[-1.54,.171,.199,.028],[-1.04,.302,.290,.029],[-.31,.442,.417,.042],[.34,.459,.378,.051],[.81,.362,.299,.069],[1.16,.346,.298,.075],[1.43,.399,.310,.064],[1.75,.369,.223,.025],[2.04,.281,.157,.018],[2.16,0,0,0]],tails:'mosasaur',tailz:-2.29,flips:[[-.73,.348,-.156,.84],[.41,.410,-.157,.81]],eye:[.319,.173,1.50,.067],jaw:[.169,1.09,.257,1.01,.154,.145],skin:'#6b7154',bottom:'#b6b292',fin:'#616a54',freq:1.98,roll:.044},
};
function contourSkin(root,rows,c0,c1,option={}){
 const pos=[],colors=[],ix=[],R=38,S=34;
 const a=new THREE.Color(c0),b=new THREE.Color(c1),shellColor=new THREE.Color('#565335');
 const outline=new THREE.CatmullRomCurve3(rows.map(e=>new THREE.Vector3(e[0],e[1],e[2])));
 const center=new THREE.CatmullRomCurve3(rows.map(e=>new THREE.Vector3(e[0],e[3]??0,0)));
 for(let i=0;i<=R;i++){
  let u=i/R,o=outline.getPoint(u),c=center.getPoint(u).y;
  for(let j=0;j<S;j++){
   const t=j/S*Math.PI*2,co=Math.cos(t),si=Math.sin(t),n=Math.sin(o.x*25+t*11)*Math.cos(o.x*37-t*23),f=1+n*(option.armored?.022:.011);
   const x=co*Math.max(0,o.y)*f,y=si*Math.max(0,o.z)*f+c;
   pos.push(x,y,o.x);
   const tone=a.clone().lerp(b,Math.max(0,(-si+.17)*.83));
   if(option.shell){
     const across=Math.max(0,Math.min(1,(si-.09)*3.3)),along=Math.max(0,Math.min(1,(.77-o.x)*2.8, (o.x+1.38)*2.8));
     const grain=.83+.17*Math.sin(11*o.x)*Math.cos(9*t);
     tone.lerp(shellColor,across*along*grain);
   }
   const pattern=.93+.065*Math.sin(o.x*9.3+co*4.2)+.066*n;
   const armored=option.armored&&o.x>.29;
   tone.multiplyScalar(pattern*(armored?1.10:1));colors.push(tone.r,tone.g,tone.b);
  }
 }
 for(let i=0;i<R;i++)for(let j=0;j<S;j++){
  const a0=i*S+j,b0=i*S+(j+1)%S;ix.push(a0,b0,a0+S,b0,b0+S,a0+S);
 }
 const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));gg.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));gg.setIndex(ix);gg.computeVertexNormals();
 return mesh(root,gg,surface('#ffffff',{vertexColors:true,roughness:option.armored?.61:.46}));
}
// Skin-thickness-preserving fin with curved leading and trailing edges, not a single quad.
function foil(root,m,rows,axis='x'){
 const N=16,n=rows.length,ps=[],ix=[];
 for(const [reach,center,chord,dep,offset=0] of rows)for(let j=0;j<N;j++){
  const u=j/N*Math.PI*2,z=center+Math.cos(u)*chord,y=offset+Math.sin(u)*dep;
  ps.push(...(axis==='x'?[reach,y,z]:[y,reach,z]));
 }
 for(let i=0;i<n-1;i++)for(let j=0;j<N;j++){const a=i*N+j,b=i*N+(j+1)%N;ix.push(a,b,a+N,b,b+N,a+N);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(ps,3));g.setIndex(ix);g.computeVertexNormals();return mesh(root,g,m);
}
function qaMyth(d,r,anim,m){
 const id=d.id;
 if(id==='SV053'){
  const rock=surface('#434f4f',{roughness:1,flatShading:true}), wet=surface('#617172',{roughness:.77,flatShading:true}),body=surface('#665c55',{roughness:.62});
  for(let j=0;j<11;j++){
   const u=j*2.399963,rr=.3+(j%5)*.153,o=mesh(r,new THREE.DodecahedronGeometry(1,0),j%3?rock:wet,[Math.sin(u)*rr,-.78+(j%4)*.238,-.68+Math.cos(u)*rr],[.41+(j%3)*.15,.47+(j%4)*.14,.37+(j%4)*.14]);o.rotation.set(.17*j,u,.2*j);
  }
  ell(r,body,[0,.27,-.21],[.64,.44,.62]);
  for(let i=0;i<6;i++){
   const v=(i-2.5)*.255,j=group(r,[v,.48+(i%3)*.087,.13]);j.rotation.y=v*.35;
   const h=chain(j,body,[0,0,0],[v*.088,.137+.024*(i%2),.285],[.15,.121,.105,.098],i,.20,anim,'x');
   contourSkin(h,[[-.18,.084,.067,0],[.02,.137,.129,.033],[.15,.149,.125,.058],[.25,.096,.070,.027],[.40,.102,.058,.001],[.46,0,0,.014]],'#796e5e','#a2987e');
   eyes(h,surface('#ac9b7f'),.114,.103,.218,.033);
   const jaw=group(h,[0,-.048,.15]);ell(jaw,body,[0,0,.18],[.089,.050,.161]);teeth(h,m.bone,.079,.338,-.030,7,.038);teeth(jaw,m.bone,.077,.18,.014,6,.033,true);
   anim.push((t,q)=>{jaw.rotation.x=.07*Math.sin(t*2+i)+(q?.49:.10);});
   for(const k of [-1,1]){
    const p=group(r,[k*(.38+(i%2)*.10),.004,-.09-i*.11]);
    taper(p,body,[0,0,0],[k*.23,-.16,.29],.045,.033);taper(p,body,[k*.23,-.16,.29],[k*.39,-.38,.35],.033,.018);
    anim.push(t=>{p.rotation.x=.11*Math.sin(t*2+i);});
   }
  }
  return;
 }
 if(id==='SV054'){
  const g=new THREE.BufferGeometry(),ps=[],col=[],ix=[],S=80,N=23;
  const rim=new THREE.Color('#4b948f'),abyss=new THREE.Color('#09252c'),foam=surface('#cee8d6',{roughness:.51,transparent:true,opacity:.78,depthWrite:false});
  for(let j=0;j<=N;j++){
   const v=.045+.955*j/N;
   for(let k=0;k<S;k++){
    const a=k/S*Math.PI*2,water=-.80*Math.exp(-v*4.5)-.060*(1-v)*Math.sin(a*5+v*11);
    ps.push(v*1.85*Math.cos(a),water,v*1.85*Math.sin(a));
    col.push(...abyss.clone().lerp(rim,Math.max(0,Math.min(1,v+.12*Math.cos(a*5+v*19)))).toArray());
   }
  }
  for(let j=0;j<N;j++)for(let k=0;k<S;k++){const a=j*S+k,b=j*S+(k+1)%S;ix.push(a,a+S,b,b,a+S,b+S);}
  g.setAttribute('position',new THREE.Float32BufferAttribute(ps,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(ix);g.computeVertexNormals();
  const sw=group(r);const m0=mesh(sw,g,surface('#fff',{vertexColors:true,side:THREE.DoubleSide,roughness:.32,metalness:.12}));m0.castShadow=false;
  for(let j=0;j<7;j++){
   const a=(j/7)*Math.PI*2,ps0=[];
   for(let k=0;k<=23;k++){
    const u=k/23,v=.87-.64*u+.016*Math.sin(u*34+j),b=a+u*Math.PI*1.63;
    ps0.push(new THREE.Vector3(v*1.85*Math.cos(b),-.80*Math.exp(-v*4.5)+.018+.010*Math.sin(j+k),v*1.85*Math.sin(b)));
   }
   const line=mesh(sw,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ps0),24,.014+.004*(j%3),5,false),foam);line.castShadow=false;
  }
  for(let j=0;j<64;j++){const a=j*2.399963,v=.30+.64*((j%23)/23),spr=ell(sw,foam,[v*1.85*Math.cos(a),-.80*Math.exp(-v*4.5)+.04,v*1.85*Math.sin(a)],[.014+(j%3)*.006,.011,.020+(j%4)*.006]);spr.castShadow=false;}
  anim.push((t,q)=>{sw.rotation.y=(q?1.05:.76)*t;sw.scale.y=1+.23*Math.sin(t*2.8);});
  return;
 }
 if(id==='SV055'){
  let prev=group(r,[0,0,.25]);
  for(let j=0;j<26;j++){
   const u=j/26,dt=.295,rad=.31*(1-.78*u),a=prev;
   taper(a,m.skin,[0,0,0],[0,0,-dt],rad,rad*.969);ell(a,m.skin,[0,0,-.008],[rad*.998,rad*.912,rad*.44]);
   for(const k of [-1,1]){
    const sc=ell(a,surface(k===1?'#64867b':'#557267',{roughness:.66}),[k*rad*.54,rad*.56,-.142],[rad*.29,rad*.158,.126]);sc.rotation.z=k*.37;
   }
   anim.push((t,q)=>{a.rotation.y=.139+.095*Math.sin(t*1.62-j*.37)+(q?.04:0);a.rotation.x=.010+.008*Math.sin(t*1.19-j*.27);});
   prev=group(a,[0,0,-dt]);
  }
  taper(prev,m.skin,[0,0,0],[0,.03,-.35],.073,.004);
  const f=group(r,[0,.019,.17]);contourSkin(f,[[-.25,.263,.225,.025],[0,.314,.272,.026],[.29,.345,.239,.018],[.62,.227,.155,-.038],[.84,.142,.099,-.073],[.98,0,0,-.09]],'#4a7165','#98a887');
  eyes(f,m.eye,.271,.151,.456,.051);
  const jaw=group(f,[0,-.17,.14]);contourSkin(jaw,[[0,.138,.066,-.007],[.26,.196,.096,-.018],[.55,.157,.091,-.024],[.74,0,0,-.027]],'#43675d','#a5ad84');teeth(f,m.bone,.168,.64,-.18,9,.055);
  anim.push((t,q)=>{jaw.rotation.x=(q?.36:.059)+.035*Math.sin(t*2.7);});
  return;
 }
 if(id==='SV058'||id==='SV060'){
  const oct=id==='SV058';
  const skin=surface(oct?'#a15446':'#5a7882',{roughness:oct?.64:.52});
  if(oct){
   contourSkin(r,[[-1.56,0,0,.21],[-1.30,.340,.382,.21],[-.90,.501,.479,.22],[-.54,.529,.446,.168],[-.19,.455,.354,.038],[.12,.366,.289,-.067],[.38,.362,.269,-.060],[.59,.315,.248,-.092],[.76,.200,.153,-.151],[.81,0,0,-.134]],'#934838','#c88567');
   eyes(r,surface('#ba9861'),.302,.103,.571,.067);
   for(let j=0;j<70;j++){
    const a=j*2.3999631,z=-1.16+(j%17)*.056,y=.20+Math.sin(a)*.391,x=Math.cos(a)*(.39+.06*Math.cos((j%17)/17*Math.PI));
    if(y<.05)continue;
    const ra=.020+.003*(j%7);ell(r,surface(j%3?'#ad5c49':'#793f3e',{roughness:.73}),[x,y,z],[ra*1.17,ra*.61,ra]);
   }
  }else{
   contourSkin(r,[[-1.76,0,0,0],[-1.46,.127,.130,.016],[-1.06,.251,.246,.047],[-.43,.421,.426,.053],[.16,.466,.390,.061],[.58,.398,.333,.058],[.88,.324,.262,.046],[1.12,.271,.155,-.011],[1.37,.136,.087,-.036],[1.51,0,0,-.052]],'#526e7d','#a9bab2');
   const fin=surface('#405866',{roughness:.48,side:THREE.DoubleSide}),t=group(r,[0,0,-1.71]),dor=group(r,[0,.38,-.34]);
   foil(dor,fin,[[0,0,.37,.050],[.26,-.15,.25,.031],[.49,-.36,.11,.018],[.64,-.49,0,0]],'y');
   for(const k of [-1,1]){
    const u=k===1?.59:.39;foil(t,fin,[[0,-.03,.125,.043],[k*u*.41,-.18,.185,.044],[k*u*.80,-.33,.108,.031],[k*u,-.54,0,0]],'y');
    for(let i=0;i<5;i++){
     const gi=ell(r,surface('#2f4950',{roughness:.66}),[k*(.421-i*.013),.058-i*.022,.45-i*.074],[.012,.093,.021]);gi.rotation.z=k*.21;gi.rotation.x=-.13;
    }
   }
   eyes(r,surface('#728d90'),.352,.150,.846,.065);
   const jaw=group(r,[0,-.198,.56]);contourSkin(jaw,[[0,.149,.079,0],[.24,.208,.095,.001],[.57,.184,.073,.036],[.76,0,0,.049]],'#617d83','#abbbaf');
   teeth(r,m.bone,.205,1.05,-.124,12,.069);
   anim.push((t0,q)=>{t.rotation.y=.27*Math.sin(t0*2.2)*(q?1.18:1);jaw.rotation.x=(q?.42:.070)+.042*Math.sin(t0*2.2);});
  }
  const aBase=group(r,oct?[0,-.104,.46]:[0,-.254,.25]);
  for(let i=0;i<8;i++){
   const ang=i*Math.PI/4,stem=group(aBase,[Math.cos(ang)*.276,-(i%2)*.033,Math.sin(ang)*.276]);stem.rotation.y=-ang;
   const speed=oct?1.84:2.32;let node=stem;
   for(let k=0;k<7;k++){
    const u=k/7,ra=(oct?.138:.111)*(1-u*.87),seg=node,len=(oct?.318:.261)*(1-u*.14)*(1+.10*Math.sin(ang*3));
    const rise=(oct?-.037:-.095)+.060*Math.sin(ang*2+k*.55);
    taper(seg,skin,[0,0,0],[len,rise,.046],ra,ra*.87);ell(seg,skin,[0,0,0],[ra,ra,ra*.96]);
    if(k<6)for(const f of [.30,.71])for(const side of [-1,1]){
     const rim=mesh(seg,new THREE.TorusGeometry(ra*.31,ra*.10,5,11),m.bone,[len*f,rise*f-ra*.79,side*ra*.40]);rim.rotation.x=Math.PI/2;
    }
    anim.push((t,q)=>{seg.rotation.y=.085*Math.sin(t*speed+ang-.67*k)+(oct?.043:-.018);seg.rotation.z=.15*Math.sin(t*(speed+.29)+ang-.52*k)+.022*k+(q?.12:.018);});
    node=group(seg,[len,rise,.046]);
   }
  }
  return;
 }
 if(id==='SV059'){
  let prev=group(r,[0,.022,.42]);
  const membrane=surface('#48695d',{side:THREE.DoubleSide,roughness:.62});
  for(let j=0;j<18;j++){
   const u=j/18,dt=.324,rad=.325*(1-u*.83),a=prev;
   taper(a,m.skin,[0,0,0],[0,0,-dt],rad,rad*.961);ell(a,m.skin,[0,0,-.026],[rad*.984,rad*.899,rad*.57]);
   if(j<13)foil(a,membrane,[[rad*.85,-.071,.132,.026],[rad*(1.67-.32*u),-.223,.047,.012],[rad*(1.89-.2*u),-.281,0,0]],'y');
   anim.push((t,q)=>{a.rotation.y=.106+.101*Math.sin(t*1.6-j*.37)+(q?.019:0);a.rotation.x=.008+.009*Math.sin(t*1.43-j*.39);});
   prev=group(a,[0,0,-dt]);
  }
  taper(prev,m.skin,[0,0,0],[0,.044,-.319],.066,.008);
  const f=group(r,[0,.035,.36]);
  contourSkin(f,[[-.21,.194,.201,0],[.08,.326,.267,.021],[.28,.342,.242,.033],[.58,.262,.181,-.008],[.83,.172,.104,-.029],[.98,0,0,-.031]],'#4b705c','#a4a982');
  eyes(f,m.eye,.294,.155,.43,.052);
  const jaw=group(f,[0,-.154,.18]);
  contourSkin(jaw,[[0,.153,.067,.010],[.21,.183,.102,-.012],[.56,.155,.075,-.018],[.78,0,0,-.023]],'#4f6a5d','#a3aa82');
  teeth(f,m.bone,.188,.64,-.139,11,.061);
  for(const k of [-1,1]){
   taper(f,m.fin,[k*.181,.203,.15],[k*.389,.579,-.108],.072,.009);
   taper(f,m.fin,[k*.389,.579,-.108],[k*.471,.573,-.238],.011,.002);
   const pts=[[k*.183,-.072,.54],[k*.481,-.174,.72],[k*.623,-.103,.673],[k*.681,-.042,.587]].map(V);
   mesh(f,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),17,.018,6,false),m.fin);
  }
  anim.push((t,q)=>{jaw.rotation.x=(q?.38:.068)+.033*Math.sin(t*2.5);});
  return;
 }
 const umi=id==='SV057',ms=surface(umi?'#27363e':'#bfcfd1',{roughness:umi?.51:.65}),ink=surface(umi?'#495d5e':'#6e8183',{roughness:.71});
 const torso=group(r);torso.rotation.x=-Math.PI/2;
 contourSkin(torso,umi?[[-1.01,0,0,0],[-.65,.575,.376,.05],[-.25,.68,.411,.05],[.29,.603,.342,.05],[.49,.383,.299,.04],[.60,.305,.275,.017],[.84,.318,.306,0],[1.11,.294,.265,-.005],[1.28,.205,.182,-.012],[1.37,.106,.080,-.011],[1.41,0,0,-.01]]:[[-1.23,0,0,0],[-.89,.218,.166,0],[-.47,.365,.214,.012],[.01,.474,.280,.006],[.37,.432,.251,-.007],[.60,.293,.212,-.04],[.76,.243,.206,-.082],[.99,.276,.264,-.100],[1.20,.272,.251,-.068],[1.33,.174,.150,-.058],[1.39,.064,.063,-.054],[1.41,0,0,-.052]],umi?'#1f303a':'#b8cccc',umi?'#344953':'#d3dbd2');
 for(const k of [-1,1]){
   const a=group(r,[k*(umi?.335:.347),.35,.019]);
   ell(a,ms,[k*.233,-.39,.025],[umi?.23:.175,umi?.712:.701,.15]).rotation.z=k*.47;
   if(!umi) {
     ell(a,ms,[k*.49,-.814,.042],[.123,.318,.114]).rotation.z=k*.40;
     const leg=group(r,[k*.128,-.55,-.071]);ell(leg,ms,[k*.075,-.46,-.04],[.145,.64,.15]).rotation.z=k*.08;
     ell(leg,ms,[k*.143,-.95,.008],[.107,.245,.206]).rotation.x=.16;
     anim.push(t=>{leg.rotation.x=k*.19*Math.sin(t*1.85);});
   }
   ell(r,ink,[k*(umi?.109:.077),.98,umi?.297:.338],[umi?.046:.028,.022,.012]);
   anim.push((t,q)=>{a.rotation.z=k*(.10+.16*Math.sin(t*1.7)+(q?.21:0));});
 }
 if(umi){
   const pool=group(r,[0,-.71,0]),wat=surface('#466f76',{roughness:.40,transparent:true,opacity:.72,depthWrite:false});
   for(let i=0;i<5;i++){
     const rr=.67+.12*i,pts=[];
     for(let j=0;j<=34;j++){
       const a=i*1.173+j/34*Math.PI*1.25;pts.push(new THREE.Vector3(rr*Math.sin(a),Math.sin(a*4+i)*.028-.013*i,rr*Math.cos(a)));
     }
     const o=mesh(pool,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),35,.024,6,false),wat);o.castShadow=false;
   }
   anim.push(t=>{pool.rotation.y=.27*t;pool.position.y=-.71+.06*Math.sin(t*1.65);});
 }
 anim.push((t,q)=>{r.rotation.x=(umi?.04:.20)*Math.sin(t*1.16)+(q?.088:0);r.position.y=.038*Math.sin(t*1.36);});
}
function qaFossil(d,r,anim,m,p){
 const finskin=surface(p.fin,{side:THREE.DoubleSide,roughness:.47}),face=surface(p.skin,{roughness:p.armored?.51:.52}),palate=surface('#382b2d',{roughness:.56});
 const skin=contourSkin(r,p.ring,p.skin,p.bottom,p);
 const facePart=p.neckFlex?group(r):r;
 const [x,y,z,e]=p.eye;eyes(facePart,m.eye,x,y,z,e);
 for(const k of [-1,1]){
   const small=['SV042','SV043','SV044','SV045','SV046','SV047','SV048','SV049','SV050'].includes(d.id);
   const nostril=ell(facePart,surface('#23363a',{roughness:.67}),[k*x*(small?.30:.635),y*(small?.395:.67),z+(small?.18:p.armored?.37:.50)],[e*.41,e*.34,e*.67]);nostril.rotation.y=k*-.42;
 }
 const [h,jz,w,reach,thick,ts]=p.jaw;
 const jaw=group(facePart,[0,-h,jz]),tip=reach;
 contourSkin(jaw,[[-.13,0,0,0],[.02,w*.72,thick*.80,-.015],[tip*.32,w,thick,-.073],[tip*.72,w*.83,thick*.77,-.097],[tip*.93,w*.52,thick*.52,-.090],[tip,0,0,-.070]],p.skin,p.bottom);
 ell(jaw,palate,[0,-.014,tip*.53],[w*.78,thick*.32,tip*.40]);
 if(p.whorl){
   const j=group(jaw,[0,.022,tip*.80]), pp=[];
   for(let k=0;k<=60;k++){
     const u=k/60,th=u*Math.PI*4.21,rr=.027+.195*u;pp.push(new THREE.Vector3(0,Math.sin(th)*rr,Math.cos(th)*rr));
   }
   mesh(j,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pp),44,.017,6,false),surface('#8d795d'));
   for(let k=15;k<60;k+=2){const p0=pp[k],tooth=mesh(j,new THREE.ConeGeometry(.018,.045+.034*k/60,7),m.bone,p0.toArray());tooth.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),p0.clone().normalize());}
 }else if(p.shell){
   for(const k of [-1,1])for(let i=0;i<4;i++){
     const a=ell(r,surface('#767351',{roughness:.77}),[k*(.29+.066*(i%2)),.278-.019*i,.36-i*.34],[.071,.025,.18]);a.rotation.y=k*.33;
   }
   ell(facePart,surface('#817859'),[0,.013,1.64],[.146,.108,.148]);
 }else if(p.armored){
   for(const k of [-1,1]){
     const rail=ell(r,surface('#66513c',{roughness:.6}),[k*.425,.142,.53],[.085,.180,.394]);rail.rotation.y=k*.084;
     for(let j=0;j<3;j++){
       const zz=.42+.21*j,b=.355-.027*j;
       const plate=mesh(r,new THREE.BoxGeometry(.10,.016,.37,2,1,3),surface('#8c7253'),[k*b,.368-.065*j,zz]);plate.rotation.z=-k*.53;plate.rotation.y=k*.29;
     }
     const bladeG=new THREE.ConeGeometry(.092,.23,4);
     mesh(jaw,bladeG,surface('#b39d78'),[k*.120,-.009,.64],[1.12,.70,.84]).rotation.z=k*.10;
   }
 }else{
   teeth(facePart,m.bone,w*.97,jz+tip*.74,-h*.72,d.id==='SV038'?10:12,ts);
   teeth(jaw,m.bone,w*.88,tip*.70,.010,d.id==='SV038'?11:12,ts*.75,true);
 }
 anim.push((t,q)=>{jaw.rotation.x=(q?(p.whorl?.51:p.shell?.09:.244):(p.whorl?.20:.048))+.025*Math.sin(t*2.7);});
 for(const k of [-1,1])for(let i=0;i<p.flips.length;i++){
   const [fZ,fX,fY,span]=p.flips[i],fl=group(r,[k*fX,fY,fZ]);
   foil(fl,finskin,[[0,0,.315,.064],[k*span*.20,-.02,.276,.054,-.017],[k*span*.53,-.188,.186,.041,-.054],[k*span*.80,-.35,.111,.025,-.095],[k*span,-.535,0,0,-.07]]);
   anim.push((t,q)=>{fl.rotation.z=k*(.12+.24*Math.sin(t*p.freq+i*.98))*(q?1.24:1);fl.rotation.y=k*.18*Math.sin(t*p.freq+i*.98+.30);});
 }
 if(p.dorsal){
   const dorsal=group(r,[0,.43,-.37]);foil(dorsal,finskin,[[0,-.04,.39,.075],[p.dorsal*.38,-.135,.28,.061],[p.dorsal*.72,-.26,.17,.037],[p.dorsal,-.43,0,0]],'y');
 }
 const root=group(r,[0,0,p.tailz]);
 if(p.tails==='whale'){
   for(const k of [-1,1]){const u=p.smallfluke?.68:1;foil(root,finskin,[[0,-.163,.292,.05],[k*.31*u,-.20,.31,.052],[k*.66*u,-.34,.18,.034],[k*1.07*u,-.58,0,0]]);}
   anim.push((t,q)=>{root.rotation.x=.31*Math.sin(t*p.freq)*(q?1.23:1);});
 }else if(p.tails==='mosasaur'||p.tails==='fish'){
   const mos=p.tails==='mosasaur';
   for(const k of [-1,1]){
    const tall=mos?(k===1?.66:.83):(k===1?.64:.39);
    foil(root,finskin,[[0,-.105,.177,.044],[k*tall*.29,-.18,.203,.040],[k*tall*.60,-.34,.140,.029],[k*tall,-.56,0,0]],'y');
   }
   anim.push((t,q)=>{root.rotation.y=.23*Math.sin(t*p.freq)*(q?1.40:1);});
 }else{
   const tip=ell(root,face,[0,0,-.14],[.05,.052,.18]);anim.push((t)=>{tip.rotation.y=.16*Math.sin(t*p.freq);});
 }
 if(p.neckFlex||p.spineFlex){
   const attr=skin.geometry.getAttribute('position'), rest=attr.array.slice();
   const ease=(u)=>Math.min(1,Math.max(0,u))**2;
   const delta=(z,t,q)=>p.neckFlex?ease((z-.65)/2.87)*.28*Math.sin(t*1.25)*(q?1.35:1):ease((-z-.34)/3.06)*.48*Math.sin(t*1.67+z*.56)*(q?1.24:1);
   anim.push((t,q)=>{
     if(p.neckFlex)facePart.position.x=delta(3.56,t,q);
     if(p.spineFlex)root.position.y=delta(p.tailz,t,q);
     for(let k=0;k<attr.count;k++){
       const n=k*3,off=delta(rest[n+2],t,q);
       attr.setXYZ(k,rest[n]+(p.neckFlex?off:0),rest[n+1]+(p.spineFlex?off:0),rest[n+2]);
     }
     attr.needsUpdate=true;skin.geometry.computeVertexNormals();skin.geometry.computeBoundingBox();skin.geometry.computeBoundingSphere();
   });
 }
 anim.push((t,q)=>{r.rotation.z=p.roll*Math.sin(t*p.freq)*(q?1.35:1);r.rotation.x=.021*Math.cos(t*1.25);});
}
export function buildFossilsMythDraft(d){
 if(!d||!d.form)throw Error('Thiếu hồ sơ tạo hình hóa thạch/truyền thuyết');
 const g=new THREE.Group(),r=group(g),anim=[];
 const m={skin:surface(d.color),fin:surface(d.fin,{side:THREE.DoubleSide}),ink:surface('#132026'),bone:surface(d.bone??'#d8ccae'),eye:surface(d.eye??'#ac8450')};
 if(QA_FOSSIL[d.id])qaFossil(d,r,anim,m,QA_FOSSIL[d.id]);
 else if(['SV053','SV054','SV055','SV056','SV057','SV058','SV059','SV060'].includes(d.id))qaMyth(d,r,anim,m);
 else if(d.evidence==='Truyền thuyết')myth(d,r,anim,m);else fossil(d,r,anim,m);
 g.userData={id:d.id,label:d.label,status:'draft_pending_visual_review',sourceTags:[d.evidence],shape:d.form};
 return {group:g,update(t,act){const surge=act==='attack_surge';r.rotation.z=.028*Math.sin(t*1.6)*(surge?1.45:1);r.rotation.x=.025*Math.sin(t*1.15);for(const f of anim)f(t,surge);}};
}
