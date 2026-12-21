import {legend} from './asset-legends.js';
import {ancientSwimmer} from './asset-swimmers.js';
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
// QA v1 controls: front/head transition is part of the primary surface, not an attached ellipsoid.
// Rows are [longitudinal z, horizontal radius, vertical radius, vertical center].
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
export function buildFossilsMythDraft(d){
 const swimmer=d&&(ancientSwimmer(d)||legend(d));
 if(swimmer)return swimmer;
 if(!d||!d.form)throw Error('Thiếu hồ sơ tạo hình hóa thạch/truyền thuyết');
 const g=new THREE.Group(),r=group(g),anim=[];
 const m={skin:surface(d.color),fin:surface(d.fin,{side:THREE.DoubleSide}),ink:surface('#132026'),bone:surface(d.bone??'#d8ccae'),eye:surface(d.eye??'#ac8450')};
 if(['SV057','SV058','SV059','SV060'].includes(d.id))qaMyth(d,r,anim,m);
 else if(d.form==='kraken')kraken(r,anim,m);else fossil(d,r,anim,m);
 g.userData={id:d.id,label:d.label,status:'draft_pending_visual_review',sourceTags:[d.evidence],shape:d.form};
 return {group:g,update(t,act){const surge=act==='attack_surge';r.rotation.z=.028*Math.sin(t*1.6)*(surge?1.45:1);r.rotation.x=.025*Math.sin(t*1.15);for(const f of anim)f(t,surge);}};
}
