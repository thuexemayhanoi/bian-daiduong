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
  if(k%2===0&&d.form!=='jormungandr')mesh(prev,new THREE.ConeGeometry(rad*.44,rad*.93,4),m.fin,[0,rad*.99,-dt*.33]).rotation.x=.17;
  anim.push((t,act)=>{c.rotation.y=Math.sin(t*1.57-.38*k)*(.11+.012*k)*(act?1.17:1);c.rotation.x=.073*Math.sin(t*1.5-.49*k);});
  prev=group(prev,[0,0,-dt]);
 }
 fluke(prev,m.fin,.34,.42,true);
 const f=group(r,[0,.055,.59]),tall=d.form==='leviathan'?.47:.35;
 ell(f,m.skin,[0,.08,.32],[.51,tall,.71]);ell(f,m.skin,[0,-.058,.74],[.35,.23,.43]);eyes(f,m.eye,.40,.26,.56,.083);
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
function myth(d,r,anim,m){
 if(['leviathan','jormungandr','bakunawa'].includes(d.form)){serpent(r,m,d,anim);return;}
 if(d.form==='scylla'){sixNecks(r,m,anim);return;}
 if(d.form==='charybdis'){vortex(r,m,anim);return;}
 if(['ningen','umibozu'].includes(d.form)){figure(r,m,d,anim);return;}
 const clean=d.form==='akkorokamui',kr=d.form==='kraken';
 if(kr){
  const stone=mesh(r,new THREE.IcosahedronGeometry(1,2),m.fin,[0,.31,-.21],[1.51,.42,1.13]);stone.rotation.y=.25;
  const ridges=[[-.93,.43,.13,.39,.20,.45],[-.54,.55,-.52,.38,.21,.29],[.18,.65,-.49,.54,.20,.38],[.76,.49,-.32,.43,.14,.46]];
  for(const [x,y,z,sx,sy,sz] of ridges){
    const ridge=mesh(r,new THREE.IcosahedronGeometry(1,1),m.fin,[x,y,z],[sx,sy,sz]);ridge.rotation.set(x*.27,.53*x,-.32*z);
  }
  for(let i=0;i<12;i++){
   const a=i*2.39996323,d0=.20+.069*i,rad=.135+.02*(i%3);
   const slab=mesh(r,new THREE.IcosahedronGeometry(1,0),m.fin,[d0*Math.cos(a),.48+.10*Math.sin(i),d0*Math.sin(a)-.30],[rad*1.38,rad,rad*.75]);
   slab.rotation.set(a*.37,a,.2*i);
  }
 }
 if(d.form==='lusca'){
  fusiform(r,d.color,d.belly,[[-1.63,0,0],[-1.24,.22,.21],[-.7,.37,.42],[0,.56,.61],[.65,.47,.48],[.96,.38,.28],[1.22,0,0]]);
  const tail=group(r,[0,0,-1.4]);fluke(tail,m.fin,.65,.51,true);
  blade(r,m.fin,[0,.4,-.23],[[0,0,.48],[.015,.67,-.25],[.02,.32,-.56],[0,0,-.72]]);
  ell(r,m.ink,[0,-.22,.89],[.36,.15,.40]);eyes(r,m.eye,.42,.21,.75,.056);
  anim.push((t,q)=>{tail.rotation.y=.24*Math.sin(t*2.5)*(q?1.2:1);});
 } else {
  ell(r,m.skin,[0,kr?.01:.43,-.33],[kr?1.22:.68,kr?.39:.76,kr?1.03:.78]);ell(r,m.skin,[0,-.10,.38],[.64,.44,.55]);eyes(r,m.eye,.50,.10,.66,clean?.108:.085);
 }
 curlingArms(r,m,d,anim,8);
}
export function buildFossilsMythDraft(d){
 if(!d||!d.form)throw Error('Thiếu hồ sơ tạo hình hóa thạch/truyền thuyết');
 const g=new THREE.Group(),r=group(g),anim=[];
 const m={skin:surface(d.color),fin:surface(d.fin,{side:THREE.DoubleSide}),ink:surface('#132026'),bone:surface(d.bone??'#d8ccae'),eye:surface(d.eye??'#ac8450')};
 if(d.evidence==='Truyền thuyết')myth(d,r,anim,m);else fossil(d,r,anim,m);
 g.userData={id:d.id,label:d.label,status:'draft_pending_visual_review',sourceTags:[d.evidence],shape:d.form};
 return {group:g,update(t,act){const surge=act==='attack_surge';r.rotation.z=.028*Math.sin(t*1.6)*(surge?1.45:1);r.rotation.x=.025*Math.sin(t*1.15);for(const f of anim)f(t,surge);}};
}
