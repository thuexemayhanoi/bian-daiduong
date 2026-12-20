import {whiteShark} from './asset-neogene.js';
// First-pass procedural ocean rigs. Normalized geometry; scene preview applies display length.
import * as T from 'three';
const sphere=new T.SphereGeometry(1,20,12);
const cone=new T.ConeGeometry(1,1,10);
const mat=(color,opts={})=>new T.MeshStandardMaterial({color,roughness:.66,...opts});
const ink=mat('#141a23'), ivory=mat('#e5d7ad'), eye=mat('#070c13',{roughness:.18});
const make=(parent,geo,material,p=[0,0,0],s=[1,1,1])=>{
 const m=new T.Mesh(geo,material);m.position.set(...p);m.scale.set(...s);m.castShadow=!material.transparent;m.receiveShadow=true;parent.add(m);return m;
};
const ell=(p,m,v,s)=>make(p,sphere,m,v,s);
function joint(p,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);p.add(g);return g;}
function panel(parent,m,pts){
 const path=new T.Shape();path.moveTo(...pts[0]);for(const p of pts.slice(1))path.lineTo(...p);path.closePath();
 return make(parent,new T.ExtrudeGeometry(path,{depth:.014,bevelEnabled:false}),m);
}
function line(parent,m,points,r=.026,n=12){
 const pts=points.map(p=>new T.Vector3(...p));
 return make(parent,new T.TubeGeometry(new T.CatmullRomCurve3(pts),n,r,6,false),m);
}
function tooth(p,x,y,z,len,down=true){const a=make(p,cone,ivory,[x,y,z],[len*.20,len,len*.20]);if(down)a.rotation.x=Math.PI;return a;}
function spindle(parent,m,pts,sides=24,sharpCountershade=false){
 const v=[],idx=[],normal=[];
 for(const [z,w,h,y=0] of pts)for(let j=0;j<sides;j++){
  const t=2*Math.PI*j/sides; v.push(w*Math.sin(t),y+h*Math.cos(t),z);
  const c=new T.Color().lerpColors(new T.Color('#faf2d6'),new T.Color('#33465b'),sharpCountershade?T.MathUtils.smoothstep(Math.cos(t),-.32,.11):.5+.5*Math.cos(t));normal.push(c.r,c.g,c.b);
 }
 for(let k=0;k<pts.length-1;k++)for(let i=0;i<sides;i++){
  const a=k*sides+i,b=k*sides+(i+1)%sides;idx.push(a,b,a+sides,b,b+sides,a+sides);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('color',new T.Float32BufferAttribute(normal,3));g.setIndex(idx);g.computeVertexNormals();return make(parent,g,m);
}
const ridge=(parent,m,pts)=>line(parent,m,pts,.014,16);
function ring(parent,m,r,pos,angle=0){const x=make(parent,new T.TorusGeometry(r,r*.17,6,14),m,pos);x.rotation.x=angle;return x;}
function tail(parent,m,z,h,d=.4){
 const g=joint(parent,0,0,z);
 panel(g,m,[[0,.06],[-.12,.15],[-d*.95,h],[-d*.67,.01],[-d*.98,-h*.72],[-.10,-.13],[0,-.05]]).rotation.y=-Math.PI/2;
 return g;
}
function bodyFish(d,g,sk,fin,updates){
 const P=d.profile,{w,h,l,nose,eyeR}=P, f=d.variant;
 const root=joint(g),ts=[];
 const skin=mat(d.color,{vertexColors:true,side:T.DoubleSide});
 if(f==='sperm'){
  spindle(root,skin,[[-l,0,0],[-l*.78,w*.24,h*.23],[-l*.4,w*.74,h*.7],[0,w,h],[l*.40,w*.97,h*1.02],[l*.87,w*.88,h*.97],[l*.97,w*.63,h*.8],[l,0,0]]);
 }else if(f==='stone'){
  spindle(root,skin,[[-l,0,0],[-l*.72,w*.37,h*.41],[-l*.32,w*.81,h*.85],[0,w,h],[l*.4,w*.94,h*.82],[l*.72,w*.69,h*.61],[l*.92,w*.53,h*.40],[l,0,0]]);
 }else{
  spindle(root,skin,[[-l,0,0],[-l*.72,w*.31,h*.29],[-l*.36,w*.82,h*.81],[0,w,h],[l*.35,w*(P.head??.83),h*(P.head??.83)],[l*.78,w*.54,h*.53],[l*nose,w*.28,h*.24],[l,0,0]],f==='white'?36:24,f==='white');
 }
 let tg=tail(root,fin,-l*.91,h*(P.tail??1.65),l*.43);
 if(['orca','sperm'].includes(f))tg.children[0].rotation.z=Math.PI/2;
 ts.push((t,q)=>q*.53*Math.sin(t*(P.speed??4)-.44));
 for(const s of [-1,1]){
  const gg=joint(root,s*w*.74,-h*.28,.09*l);
  panel(gg,fin,[[0,0],[s*w*(P.flipper??2.1),-h*.52],[s*w*1.12,-h*.71],[s*w*.29,-h*.36]]).rotation.x=Math.PI*.36;
  updates.push((t,q)=>{gg.rotation.x=.13*Math.sin(t*2.35+s)*q});
  if(f!=='barreleye'){
   const p=[s*w*(f==='hammer' ? 2.25:.76),h*(f==='stone'?.56:.38),l*(f==='sperm'?.33:.59)];ell(root,eye,p,[eyeR*.67,eyeR,eyeR]);
   ell(root,ivory,[p[0]+s*eyeR*.46,p[1]+eyeR*.29,p[2]+eyeR*.16],[eyeR*.16,eyeR*.18,eyeR*.16]);
  }
  if(f==='orca'){
   ell(root,mat('#f9f3e7'),[s*w*.80,h*.48,l*.38],[w*.09,h*.27,l*.22]);
   ell(root,mat('#e7e4d8'),[s*w*.71,-h*.55,-l*.19],[w*.09,h*.29,l*.43]);
  }
  if(['white','tiger','hammer','goblin'].includes(f)){
   for(let i=0;i<5;i++) ridge(root,ink,[[s*w*.84,h*.36,l*.18-i*l*.047],[s*w*.98,-h*.10,l*.17-i*l*.047],[s*w*.82,-h*.42,l*.21-i*l*.047]]);
  }
  if(f==='tiger'||f==='barracuda')for(let i=0;i<7;i++){
   const z=l*.30-i*l*.16;ridge(root,ink,[[s*w*.63,h*.68,z],[s*w*.83,h*.31,z+l*.028],[s*w*.86,h*.12,z-l*.055]]);
  }
 }
 if(f==='hammer')ell(root,sk,[0,h*.27,l*.65],[w*2.48,h*.39,l*.22]);
 if(f==='barreleye'){
  const closure=mat('#71e6ad',{transparent:true,opacity:.32,depthWrite:false,roughness:.16});
  ell(root,closure,[0,h*.44,l*.46],[w*1.02,h*.92,l*.44]);
  for(const s of [-1,1]){
   const tube=mat('#73d367',{emissive:'#3d9c64',emissiveIntensity:.20});
   ell(root,tube,[s*w*.37,h*.57,l*.54],[w*.24,h*.54,l*.125]);
   ell(root,eye,[s*w*.37,h*.92,l*.55],[w*.22,h*.12,l*.111]);
  }
 }
 if(f==='goblin'||f==='sword'||f==='sail'){
  const ext=f==='goblin'?l*.45:f==='sword'?l*.76:l*.49;
  spindle(root,skin,[[l*.60,w*.28,h*.22,h*.03],[l*.93,w*.18,h*.15,h*.05],[l+ext,w*.001,h*.001,h*.12]]);
 }
 if(f==='white'){
  const small=panel(root,fin,[[-l*.58,h*.26],[-l*.68,h*.56],[-l*.82,h*.32],[-l*.86,h*.18]]);
  small.rotation.y=Math.PI/2;
  for(const side of [-1,1])line(root,ink,[[side*w*.59,-h*.19,l*.69],[side*w*.38,-h*.19,l*.83],[side*w*.18,-h*.16,l*.94]],.005,9);
 }
 if(P.dorsal){
   const dorsal=panel(root,fin,[[l*.45,h*.61],[l*(f==='sail'?.21:-.02),h*P.dorsal],[-l*.24,h*(f==='sail'?P.dorsal*.90:1.17)],[-l*.59,h*.54]]);
   dorsal.rotation.y=Math.PI/2;
   if(f==='sail')for(let i=0;i<9;i++){
    const z=l*(.27-i*.081);
    ridge(root,sk,[[.014,h*.74,z+.14],[.014,h*(P.dorsal*.73-.035*i),z-.09]]);
   }
 }
 const j=joint(root,0,-h*.36,l*.60);
 if(f==='blob'){
  ell(root,sk,[0,-h*.13,l*.68],[w*.53,h*.66,l*.39]);
  ell(root,ink,[0,-h*.39,l*.87],[w*.52,h*.10,l*.055]);
 }else if(f==='fang'||f==='barracuda'||f==='goblin'){
  ell(j,ink,[0,0,l*.13],[w*.72,h*.25,l*.28]);
  ell(j,sk,[0,-h*.17,l*.09],[w*.70,h*.15,l*.25]);
  for(let k=-3;k<=3;k++)tooth(j,k*w*.16,-h*.03,l*.28,w*(Math.abs(k)===2&&f==='fang'?.65:.28),false);
 }else ell(j,ink,[0,0,l*.19],[w*.56,h*.072,l*.102]);
 if(f==='snailfish')ell(root,mat('#e9c2ae'),[0,-h*.70,l*.08],[w*.56,h*.21,l*.28]);
 if(f==='stone')for(let i=0;i<12;i++){
  const z=l*(.39-i*.065);tooth(root,0,h*(.72+.18*Math.sin(i*.4)),z,h*(.25+.22*Math.sin(i*.2)),false);
  ell(root,fin,[w*.51*Math.sin(i*3.22),h*.57,z],[w*.25,h*.33,l*.103]);
 }
 updates.push((t,q)=>{root.rotation.z=.05*Math.sin(t*1.6);tg.rotation.y=ts[0](t,q);if(['orca','sperm'].includes(f)){tg.rotation.y=0;tg.rotation.x=ts[0](t,q);}j.rotation.x=f==='goblin'?.31*q*Math.sin(t*2.0):.10*q*Math.sin(t*2.2);if(f==='goblin')j.position.z=l*(.60+Math.max(0,Math.sin(t*2))*q*.18);});
}
function serpentine(d,g,sk,fin,updates){
 const f=d.variant,h=f==='gulper'?.19:.15,w=f==='gulper'?.35:.19,segments=[];let parent=g;
 const skin=mat(d.color,{vertexColors:true,side:T.DoubleSide});
 ell(g,sk,[0,.035,.28],[w,h,.42]);
 const jaw=joint(g,0,-h*.21,.29);
 if(f==='gulper'){
  ell(jaw,ink,[0,-.07,.30],[.37,.14,.47]);ell(jaw,sk,[0,-.215,.23],[.35,.094,.41]);
  const bill=ell(g,sk,[0,.043,.48],[.34,.061,.37]);bill.rotation.x=-.14;
 }else{
  ell(jaw,ink,[0,0,.24],[w*.71,h*.37,.245]);
  ell(jaw,sk,[0,-h*.30,.25],[w*.73,h*.22,.22]);
  for(let i=0;i<6;i++)tooth(jaw,(i-2.5)*w*.22,-h*.15,.42,h*(f==='dragon'?.64:.40),false);
 }
 for(const s of [-1,1])ell(g,eye,[s*w*.68,h*.37,.48],[.036,.043,.045]);
 for(let i=0;i<9;i++){
  let a=joint(parent,0,0,i===0?-.036:-.206),r=w*(1-.092*i);
  spindle(a,skin,[[-.25,r*.75,r*.63],[-.12,r,r*.72],[.046,r*.97,r*.77]]);
  if(f==='moray'||f==='frilled')panel(a,fin,[[.02,r*.45],[-.08,r*1.20],[-.24,r*.87],[-.25,r*.39]]).rotation.y=Math.PI/2;
  if(f==='dragon')for(const s of [-1,1])ell(a,mat('#e7b07d',{emissive:'#9e4c36',emissiveIntensity:.46}),[s*r*.73,-r*.50,-.15],[.016,.018,.019]);
  segments.push(a);parent=a;
 }
 if(f==='gulper')ell(parent,mat('#ffdfa8',{emissive:'#df6e44',emissiveIntensity:.54}),[0,0,-.25],[.022,.025,.033]);
 if(f==='frilled')for(let i=0;i<6;i++)for(const s of [-1,1])ridge(g,mat('#9a5b68'),[[s*w*.81,h*.53,.16-i*.037],[s*w*1.04,0,.14-i*.037],[s*w*.78,-h*.52,.16-i*.037]]);
 if(f==='dragon')line(g,mat('#c5b478'),[[0,-h*.69,.52],[0,-.23,.61],[.03,-.33,.44]],.012);
 if(f==='moray')for(let k=0;k<16;k++){
  const seg=segments[Math.floor(k/2)];const side=k%2===0?1:-1;
  ell(seg,mat('#d4bd74'),[side*w*.85*(1-.044*k),.032*Math.sin(k),-.08],[.021,.035,.027]);
 }
 updates.push((t,q)=>{for(let i=0;i<segments.length;i++)segments[i].rotation.y=(.14+q*.16)*Math.sin(t*4-i*.71);jaw.rotation.x=(f==='gulper'?.25:.10)*q*Math.sin(t*2.3);});
}
function cephalopod(d,g,sk,fin,updates){
 const f=d.variant,oct=['dumbo','rings'].includes(f),vamp=f==='vampire',glass=f==='glass',giant=f==='giantsquid',thick=f==='colossal';
 const r=oct?.43:thick?.40:.32,l=oct?.55:giant?1.03:thick?.81:.67;
 const mantle=glass?mat('#b9cadc',{transparent:true,opacity:.40,depthWrite:false,roughness:.22}):sk;
 ell(g,mantle,[0,.02,-.29],[r,r*.89,l]);ell(g,sk,[0,.01,.27],[r*.65,r*.63,.28]);
 if(glass){ell(g,mat('#d75953',{transparent:true,opacity:.62}),[0,-.055,-.48],[.096,.083,.39]);}
 const arms=[];
 for(let i=0;i<(oct||vamp?8:10);i++){
  const a=i*(2*Math.PI)/(oct||vamp?8:10),rad=.17;
  const x=Math.cos(a),y=Math.sin(a);const p=joint(g,x*rad,y*rad,.40);
  const len=i>=8?(giant?1.35:thick?.84:.78):oct?.79:thick?.64:.57;
  line(p,sk,[[0,0,0],[x*.10,y*.10,len*.45],[x*.27,y*.24,len*.83],[x*.38,y*.28,len]],i>=8?.036:(oct?.078:.054),15);
  if(vamp)panel(p,fin,[[0,0],[x*.22,len*.23],[x*.38,len*.52],[x*.22,len*.85],[x*.04,len*.62]]).rotation.x=Math.PI/2;
  if(!glass)for(let b=0;b<6;b++){
    const sc=b/7;let p0=ell(p,fin,[x*.27*sc,y*.21*sc-.036,len*(.19+sc*.78)],[.028,.020,.027]);
    if(thick&&i>=8){p0=tooth(p,x*.24*sc,y*.22*sc-.028,len*(.20+sc*.76),.055);p0.rotation.y=b*.18;}
  }
  if(i>=8)ell(p,fin,[x*.40,y*.28,len*.96],[.041,.051,.119]);
  arms.push(p);
 }
 for(const s of [-1,1]){
  ell(g,eye,[s*r*.56,.097,.30],[.079,.091,.079]);ell(g,ivory,[s*r*.60,.129,.354],[.023,.030,.017]);
  const f0=joint(g,s*r*.79,f==='dumbo'?.17:-.02,-l*.46);
  if(f==='dumbo'){ell(f0,fin,[s*.18,.03,0],[.288,.065,.29]);}
  else panel(f0,fin,[[0,0],[s*(thick?.47:.33),-.23],[s*.18,-.62],[0,-.44]]).rotation.x=-Math.PI/2;
  updates.push((t,q)=>{f0.rotation.z=s*(.19*Math.sin(t*(f==='dumbo'?4.3:2.5))+.16*q);});
 }
 if(f==='rings'){
  const glow=mat('#58e6ff',{emissive:'#2aabed',emissiveIntensity:.56});
  for(let i=0;i<12;i++){
   const a=i*2.399,p=ring(g,glow,.056,[r*.76*Math.cos(a),.32+.047*Math.sin(2*a),-.31+.40*Math.sin(a)],-Math.PI*.36);
   p.rotation.z=a; if(i<8) ring(arms[i],glow,.042,[0,.042,.29],-Math.PI*.35);
  }
 }
 updates.push((t,q)=>{for(let i=0;i<arms.length;i++){arms[i].rotation.x=(.18+.16*q)*Math.sin(t*3.35+i*.82);arms[i].rotation.y=.15*Math.sin(t*2.9+i*1.41);}});
}
function medusa(d,g,sk,fin,updates){
 const box=d.variant==='boxjelly',atolla=d.variant==='atolla',r=atolla?.63:.58;
 const j=joint(g),flesh=mat(d.color,{opacity:.60,transparent:true,roughness:.36,depthWrite:false,side:T.DoubleSide});
 if(box){
  const shape=new T.Shape(),p=.48,c=.095;
  shape.moveTo(-p+c,-p);shape.lineTo(p-c,-p);shape.quadraticCurveTo(p,-p,p,-p+c);shape.lineTo(p,p-c);shape.quadraticCurveTo(p,p,p-c,p);shape.lineTo(-p+c,p);shape.quadraticCurveTo(-p,p,-p,p-c);shape.lineTo(-p,-p+c);shape.quadraticCurveTo(-p,-p,-p+c,-p);
  const b=make(j,new T.ExtrudeGeometry(shape,{depth:.40,bevelEnabled:true,bevelSize:.09,bevelThickness:.08,bevelSegments:3,steps:1}),flesh,[0,.36,0]);b.rotation.x=Math.PI/2;
 }else{
  make(j,new T.SphereGeometry(r,24,12,0,Math.PI*2,0,Math.PI*.53),flesh,[0,.24,0],[1,atolla?.42:.82,1]);
  ring(j,fin,r*.94,[0,.24,0],Math.PI/2);ring(j,sk,r*(atolla?.53:.77),[0,atolla?.41:.62,0],Math.PI/2);
 }
 ell(j,sk,[0,.23,0],[r*.46,.18,r*.44]);
 const n=box?16:atolla?22:12;
 for(let i=0;i<n;i++){
  const a=i*2*Math.PI/n,u=Math.cos(a),v=Math.sin(a);
  const sx=box?(i%2===0?1:-1)*.44:u*r*.89,sz=box?((i/2|0)%2===0?1:-1)*.44:v*r*.89;
  const b=joint(j,sx,.23,sz),L=box?.86+.17*(i%4):.58+.12*(i%4);
  line(b,box?flesh:fin,[[0,0,0],[u*.04,-L*.30,v*.07],[u*.13,-L*.67,v*.12],[u*.20,-L,v*.18]],box?.010:.014,16);
  updates.push((t,q)=>{b.rotation.x=.23*Math.sin(t*3.1+i*.65)*q;b.rotation.z=.18*Math.sin(t*2.8+i*.50);});
 }
 updates.push((t,q)=>{const k=.073*Math.sin(t*3.8);j.scale.set(1+k,1-k*1.7,1+k);j.position.y=.075*q*Math.sin(t*2.3);});
}
function benthic(d,g,sk,fin,updates){
 const f=d.variant;
 if(f==='tube'){
  const n=17;
  for(let i=0;i<n;i++){
   const a=i*2.399,r=.49*Math.sqrt(i/n),x=r*Math.cos(a),z=r*Math.sin(a),h=.80+.79*((i*7)%n)/n;
   const tube=joint(g,x,0,z);
   line(tube,fin,[[0,0,0],[x*.12,h*.4,z*.20],[x*.30,h*.80,z*.49],[x*.44,h,z*.68]],.035+.015*(i%3),14);
   const plume=joint(tube,x*.44,h,z*.68);
   for(let k=0;k<7;k++){
    const q=k*2*Math.PI/7;
    const q0=ell(plume,sk,[.056*Math.cos(q),.14,.056*Math.sin(q)],[.044,.155,.042]);q0.rotation.set(.28*Math.sin(q),0,-.28*Math.cos(q));
   }
   updates.push((t,q)=>{tube.rotation.z=.065*Math.sin(t*1.8+i*.37)*q;tube.rotation.x=.045*Math.sin(t*1.4+i*.58);});
  }return;
 }
 if(f==='snail'){
  const foot=joint(g),S=mat('#191e22',{metalness:.32,roughness:.59});
  ell(foot,S,[0,.14,.04],[.35,.17,.64]);
  const whorl=[];
  for(let i=0;i<70;i++){
   const k=i/69,r=.32*Math.exp(-1.33*k),a=k*2*Math.PI*2.8;
   whorl.push([r*Math.cos(a),.37+.42*k+r*.42*Math.sin(a),-.14+.36*k]);
  }
  line(foot,sk,whorl,.105,55);
  ell(foot,sk,[0,.48,-.20],[.27,.35,.34]);
  for(let n=0;n<42;n++){
   const a=n*2*Math.PI/42,x=.32*Math.cos(a),z=.55*Math.sin(a);
   const b=make(foot,cone,S,[x,.17,z],[.051,.13,.054]);b.rotation.x=.3*Math.sin(a);b.rotation.z=-.3*Math.cos(a);
  }
  for(const s of [-1,1])line(foot,S,[[s*.12,.20,.39],[s*.24,.38,.57],[s*.28,.38,.72]],.021);
  updates.push((t,q)=>{foot.position.z=.042*q*Math.sin(t*1.5);foot.scale.z=1+.04*Math.sin(t*2.3);});return;
 }
 const iso=f==='isopod',shr=f==='mantis',yeti=f==='yeti';
 const w=iso?.40:shr?.23:.43, h=iso?.19:shr?.24:.28,L=iso?.70:shr?.93:.51;
 if(yeti)ell(g,sk,[0,.19,0],[w,h,L]);
 else for(let i=0;i<8;i++){
  const z=L*(.73-i*.206);const near=Math.sin((i+.7)*Math.PI/9);
  ell(g,i%2===0?sk:fin,[0,.12,z],[w*(.52+.48*near),h*(.55+.45*near),L*.19]);
 }
 for(const s of [-1,1]){
  const head=joint(g,s*w*.77,.20,L*.70);
  line(head,fin,[[0,0,0],[s*.12,.06,.17],[s*.25,.08,iso?.49:.30]],.020);
  ell(head,eye,[s*.115,.08,.103],[.047,shr?.067:.036,.054]);
  const n=iso?7:shr?5:4;
  for(let i=0;i<n;i++){
   const z=L*(.59-i*1.15/n),j=joint(g,s*w*.76,.10,z);
   line(j,fin,[[0,0,0],[s*.15,.06,.025],[s*(yeti?.49:.31),-.15,-.10],[s*(yeti?.61:.40),-.30,-.08]],yeti?.065:.034,10);
   updates.push((t,q)=>{j.rotation.x=.16*q*Math.sin(t*5+i*1.25+s);j.rotation.y=.21*Math.sin(t*4+i*.85+s)*q;});
  }
  if(!iso){
   const claw=joint(g,s*w*.61,.11,L*.66);
   line(claw,fin,[[0,0,0],[s*.23,.12,.16],[s*.30,.10,.48]],.071,14);
   ell(claw,sk,[s*.29,.105,.53],[.104,.08,.16]);
   if(yeti){
    for(let i=0;i<14;i++){const z=.13+i*.024;line(claw,ivory,[[s*(.18+.003*i),.16,z],[s*(.28+.006*i),.28,z+.023],[s*(.30+.008*i),.27,z+.079]],.008,5);}
    for(const k of [-1,1])line(claw,sk,[[s*.29,.10,.60],[s*.29+k*.08,.11,.72],[s*.28+k*.06,.12,.80]],.028,10);
   }
   updates.push((t,q)=>{claw.rotation.x=.28*q*Math.sin(t*3.27+s*.9);});
  }
 }
 if(shr)for(let i=-2;i<=2;i++){
  const A=ell(g,fin,[i*.082,.13,-L*.82],[.105,.037,.23]);A.rotation.y=i*.33;
 }
}
// QA refinements use continuous tapered lofts so disconnected cuffs do not show in posed turnarounds.
function taperedSkin(parent, material, fn, rows=42, sides=18) {
 const g=new T.BufferGeometry(), p=new Float32Array((rows+1)*sides*3), inds=new Uint16Array(rows*sides*6);
 for(let i=0,k=0;i<rows;i++)for(let j=0;j<sides;j++){
   const a=i*sides+j,b=i*sides+(j+1)%sides;
   inds[k++]=a;inds[k++]=b;inds[k++]=a+sides;inds[k++]=b;inds[k++]=b+sides;inds[k++]=a+sides;
 }
 g.setIndex(new T.BufferAttribute(inds,1));g.setAttribute('position',new T.BufferAttribute(p,3));
 const mesh=make(parent,g,material);
 function sample(t,q) {
  for(let i=0,k=0;i<=rows;i++)for(let j=0;j<sides;j++){
   const a=fn(i/rows,j/(sides)*Math.PI*2,t,q);p[k++]=a[0];p[k++]=a[1];p[k++]=a[2];
  }
  g.attributes.position.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere();g.computeBoundingBox();
 }
 sample(0,0);return {mesh,sample};
}
function staticWeb(parent,material,vertices,faces){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices.flat(),3));g.setIndex(faces);g.computeVertexNormals();return make(parent,g,material);
}
// SV002–005. Stations run from tail to snout, with an outward winding.
function deepLoft(parent,material,stations){
 return taperedSkin(parent,material,(u,a)=>{
  const q=u*(stations.length-1),i=Math.min(Math.floor(q),stations.length-2);
  const [z,w,h,y]=stations[i].map((v,k)=>T.MathUtils.lerp(v,stations[i+1][k],q-i));
  return [-w*Math.sin(a),y+h*Math.cos(a),z];
 },stations.length-1,36).mesh;
}
function rayFin(parent,m,origin,edge,tint='#8c897d',radius=.003){
 const fin=joint(parent,...origin),curve=new T.CatmullRomCurve3(edge.map(p=>new T.Vector3(...p)));
 const rays=mat(tint,{transparent:true,opacity:.7}),v=[[0,0,0]],idx=[];
 for(let i=0;i<=20;i++){
   const p=curve.getPoint(i/20).toArray();v.push(p);
   if(i)idx.push(0,i,i+1);
   if(i%2===0)line(fin,rays,[[0,0,0],p.map(c=>.5*c),p],radius,4);
 }
 staticWeb(fin,m,v,idx);return fin;
}
function fang(parent,m,start,tip,r){
 const path=new T.QuadraticBezierCurve3(new T.Vector3(...start),new T.Vector3(
  (start[0]+tip[0])/2,(start[1]+tip[1])/2,start[2]+.022),new T.Vector3(...tip));
 // Taper even at the hooked end.
 const tooth=taperedSkin(parent,m,(u,a)=>{
   const p=path.getPoint(u),d=path.getTangent(u),w=r*(1-u)**.85;
   return [p.x+w*Math.cos(a),p.y+d.z*w*Math.sin(a),p.z-d.y*w*Math.sin(a)];
 },10,8).mesh;
 tooth.name='fang';return tooth;
}
function livingFang(d,g,updates){
 const skull=mat('#604c43',{roughness:.53}),bone=mat('#9a7460'),skin=mat('#493e3a',{roughness:.49});
 const web=mat('#594b44',{transparent:true,opacity:.58,side:T.DoubleSide});
 const trunk=deepLoft(g,skin,[[-.81,0,0,0],[-.73,.036,.048,0],[-.63,.055,.068,0],[-.48,.089,.109,.008],
  [-.33,.132,.168,.016],[-.16,.162,.248,.025],[0,.199,.306,.036],[.16,.224,.344,.043],
  [.28,.235,.348,.054],[.38,.218,.317,.091],[.49,.194,.247,.143],[.58,.166,.176,.183],
  [.67,.121,.101,.204],[.742,.065,.052,.217],[.767,0,0,.212]]);
 const colors=[];
 const vertices=trunk.geometry.attributes.position;
 for(let i=0;i<vertices.count;i++){
   const y=vertices.getY(i),z=vertices.getZ(i);
   const v=.88-.37*y+.17*Math.sin(157*y+51*z)*Math.cos(51*z-9*y);
   colors.push(v,v*.93,v*.87);
 }
 trunk.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));skin.vertexColors=true;
 const jaw=joint(g,0,-.182,.324);jaw.name='mandible';
 deepLoft(jaw,skull,[[-.12,0,0,0],[0,.169,.064,0],[.161,.184,.073,.014],[.34,.145,.059,.058],[.437,.078,.041,.107],[.47,0,0,.139]]);
 deepLoft(jaw,ink,[[0,0,0,.033],[.09,.148,.043,.04],[.25,.145,.035,.061],[.424,0,0,.143]]);
 const enamel=mat('#d1c7ae',{roughness:.28});
 for(const s of [-1,1]){
   line(g,bone,[[s*.002,.177,.759],[s*.115,.131,.663],[s*.179,.019,.559],[s*.199,-.094,.457],[s*.177,-.191,.345]],.016);
   line(jaw,bone,[[0,.141,.46],[s*.118,.103,.383],[s*.17,.066,.24],[s*.175,.033,.037]],.016);
   for(let i=0;i<6;i++){
     const x=s*[.041,.087,.124,.143,.156,.167][i],z=.435-.053*i,y=.137-.017*i;
     const h=[.177,.126,.065,.051,.071,.046][i];
     fang(jaw,enamel,[x,y-.012,z],[x*.95,y+h,z-.035],i<2?.012:.007);
     fang(g,enamel,[x,.182-i*.043,.743-.051*i],[x*.91,.181-i*.043-h*.425,.716-.051*i],i<2?.010:.006);
   }
   ell(g,bone,[s*.166,.24,.535],[.031,.063,.058]);
   ell(g,eye,[s*.184,.242,.543],[.026,.049,.047]);
   ell(g,ivory,[s*.206,.259,.55],[.004,.007,.007]);
   for(let k=0;k<3;k++){
    line(g,k===1?ink:skull,[[s*.106,.346,.43-k*.042],[s*.213,.18,.397-k*.053],[s*.23,.018,.314-k*.04],[s*.185,-.171,.295-k*.042]],.011);
   }
   line(g,skull,[[s*.018,.207,.745],[s*.117,.31,.584],[s*.133,.34,.454],[s*.09,.344,.314]],.009);
   line(g,skull,[[s*.165,.16,.591],[s*.209,.119,.473],[s*.225,.01,.351]],.008);
   const arm=rayFin(g,web,[s*.196,-.10,.105],[[s*.11,.09,-.111],[s*.154,.062,-.182],[s*.155,-.061,-.224],[s*.073,-.114,-.105]]);
   rayFin(g,web,[s*.045,-.228,-.023],[[s*.11,-.125,-.114],[s*.049,-.105,-.171],[0,0,-.107]]);
   updates.push((t,q)=>{arm.rotation.y=s*q*.35*Math.sin(3.8*t);});
 }
 rayFin(g,web,[0,.18,-.18],[[0,.153,.2],[0,.204,.105],[0,.125,-.099],[0,-.011,-.271],[0,-.102,-.37]]);
 rayFin(g,web,[0,-.085,-.45],[[0,-.071,.093],[0,-.127,.041],[0,-.05,-.082],[0,.03,-.166]]);
 const fork=rayFin(g,web,[0,0,-.693],[[0,.173,-.25],[0,.114,-.298],[0,0,-.216],[0,-.103,-.29],[0,-.157,-.254]]);
 updates.push((t,q,act)=>{
  jaw.rotation.x=(act==='attack_surge'?.25:.12)+.052*Math.sin(3.5*t);
  fork.rotation.y=q*.52*Math.sin(5*t);
  g.rotation.y=.044*Math.sin(t*5-.7);
 });
}
function livingBarrel(d,g,updates){
 const skin=mat('#333231',{roughness:.45});
 const fin=mat('#676756',{transparent:true,opacity:.53,side:T.DoubleSide});
 const glass=mat('#88c7c7',{transparent:true,opacity:.35,depthWrite:false,roughness:.16,metalness:.19});
 deepLoft(g,skin,[[-.81,0,0,0],[-.73,.062,.103,0],[-.55,.126,.169,0],[-.38,.188,.229,.002],
 [-.13,.237,.259,0],[.08,.242,.263,-.016],[.185,.238,.236,-.045],[.26,.233,.199,-.076],[.34,.23,.138,-.14],
 [.44,.219,.122,-.151],[.56,.179,.103,-.148],[.672,.118,.067,-.14],[.743,0,0,-.112]]);
 const hood=make(g,new T.SphereGeometry(1,48,32),glass,[0,-.014,.396],[.258,.265,.34]);hood.name='dome';
 const stalk=mat('#497663',{roughness:.41}),lens=mat('#8bd56e',{roughness:.18}),socket=mat('#27372f');
 for(const s of [-1,1]){
  const p=joint(g,s*.092,-.046,.422);p.name='eye-tube';
  ell(p,socket,[0,.015,0],[.083,.081,.084]);
  make(p,new T.CylinderGeometry(.078,.073,.116,32),stalk,[0,.087,0]);
  ell(p,lens,[0,.14,0],[.078,.061,.078]).name='lens';
  ring(p,socket,.068,[0,.131,0],Math.PI/2);
  ell(g,mat('#3a5048'),[s*.092,-.054,.675],[.032,.026,.018]);
  ell(g,eye,[s*.096,-.053,.69],[.014,.021,.008]);
  line(g,mat('#a99981'),[[0,-.103,.741],[s*.055,-.119,.725],[s*.09,-.123,.692]],.007,8);
  line(g,mat('#516155'),[[s*.178,.118,.195],[s*.242,-.052,.116],[s*.199,-.165,.119]],.01);
  const hand=rayFin(g,fin,[s*.211,-.113,.125],[[s*.161,.085,-.173],[s*.257,.042,-.267],[s*.294,-.109,-.331],[s*.257,-.173,-.256],[s*.079,-.104,-.11]]);
  const pelvic=rayFin(g,fin,[s*.139,-.15,-.222],[[s*.157,.031,-.086],[s*.261,-.031,-.216],[s*.25,-.164,-.286],[s*.178,-.22,-.217],[s*.02,-.12,-.089]]);
  updates.push((t,q,act)=>{
   p.rotation.x=(act==='attack_surge'?1.12:.76)*(.52+.48*Math.sin(t*2.68));
   hand.rotation.z=s*q*.267*Math.sin(2.6*t);pelvic.rotation.z=s*q*.156*Math.sin(2.6*t-.7);
  });
 }
 rayFin(g,fin,[0,.155,-.4],[[0,.086,.133],[0,.213,.006],[0,.199,-.083],[0,.133,-.139],[0,-.02,-.1]]);
 rayFin(g,fin,[0,-.131,-.535],[[0,-.063,.127],[0,-.16,.05],[0,-.155,-.068],[0,.02,-.147]]);
 const te=rayFin(g,fin,[0,0,-.694],[[0,.221,-.226],[0,.18,-.271],[0,.02,-.203],[0,-.16,-.249],[0,-.212,-.212]]);
 updates.push((t,q)=>{te.rotation.y=.37*Math.sin(t*3.4)*q;g.rotation.y=.036*Math.sin(t*2.22);});
}
function livingContinuousEel(d,g,updates){
 const gulp=d.variant==='gulper';
 const skin=mat(gulp?'#42343a':'#312c31',{roughness:.48}),rim=mat(gulp?'#6c5058':'#514047');
 const web=mat('#887983',{transparent:true,opacity:.44,side:T.DoubleSide}),inside=mat('#311e27');
 const len=gulp?2.19:2.44, h=gulp?.142:.172,w=gulp?.121:.13;
 const swim=(u,t,q)=>[u*u*(.076+.28*q)*Math.sin(t*4.6-u*(gulp?9.74:7.3)),u*.05*Math.sin(t*2.7-u*6.1),-len*u];
 const radius=u=>gulp?.021+.979*(1-u)**2.2:.14+.86*(1-u**1.63);
 const skinPoint=(u,a,t,q)=>{
   const [x,y,z]=swim(u,t,q),r=radius(u);
   return [x+Math.sin(a)*w*r,y+Math.cos(a)*h*r,z];
 };
 const trunk=taperedSkin(g,skin,skinPoint,80,36);trunk.mesh.name='eel-back';
 // Dorsal and anal folds are sampled in the same moving coordinates as the skin.
 const folds=[-1,1].map(s=>taperedSkin(g,web,(v,a,t,q)=>{
   const u=gulp?.015+.764*v:.737+.193*v;
   const [x,y,z]=swim(u,t,q),r=radius(u);
   const size=(gulp?.032*(1-v)**.48:.048)*Math.sin(Math.PI*v)**.69;
   return [x+.003*Math.sin(a),y+s*(.91*h*r+size*(1+Math.cos(a))),z];
 },54,8));
 // Keep the head/trunk seam closed even as the tail flexes.
 const jaw=joint(g);jaw.name='hinge';
 let brow;
 const tip=joint(g);tip.name='caudal-tip';
 if(gulp){
   // Wide buccal floor, a single flexible sac with a narrow tip and side pleats.
   brow=deepLoft(g,skin,[[0,w,h,0],[.05,.128,.143,.008],[.19,.142,.124,.039],
    [.448,.122,.09,.085],[.602,.084,.059,.12],[.704,.041,.031,.144],[.751,0,0,.157]]);
   jaw.position.set(0,-.078,.035);
   ell(jaw,skin,[0,-.032,.035],[.124,.097,.115]).name='throat';
   const pouch=taperedSkin(jaw,mat('#4c333d',{roughness:.69}),(u,a,t,q)=>{
     const k=Math.sin(Math.PI*u)**.58*(1.42-u),height=(.052+.091*q+.023*Math.sin(t*3))*k;
     return [-.17*k*Math.sin(a),.162*u-height*(1-Math.cos(a)),.723*u-.01];
   },34,32);
   pouch.mesh.name='sac';
   for(const s of [-1,1]){
    line(g,rim,[[s*.085,-.091,.031],[s*.116,-.043,.205],[s*.089,.04,.425],[s*.042,.10,.635],[0,.157,.749]],.01,27);
    ell(g,eye,[s*.058,.161,.63],[.017,.016,.019]);
    ell(g,ivory,[s*.068,.169,.639],[.005,.004,.005]);
    rayFin(g,web,[s*.119,-.013,.033],[[s*.053,.049,-.038],[s*.064,-.021,-.078],[s*.026,-.039,-.02]]);
    for(const phase of [.4,.85,1.35]){
      const fold=taperedSkin(jaw,rim,(u,a,t,q)=>{
        const k=Math.sin(Math.PI*u)**.58*(1.42-u),height=(.052+.091*q+.023*Math.sin(t*3))*k;
        return [s*(.17*k*Math.sin(phase)+.005*Math.cos(a)),.162*u-height*(1-Math.cos(phase))+.006*Math.sin(a),.723*u-.01];
      },34,6);
      updates.push(fold.sample);
    }
   }
   ell(tip,mat('#d89c88',{emissive:'#83392e'}),[0,0,0],[.011,.011,.026]);
   updates.push(pouch.sample);
 }else{
   brow=deepLoft(g,skin,[[0,w,h,0],[.049,.132,.172,.002],[.162,.139,.165,.015],
    [.271,.137,.131,.044],[.39,.109,.086,.081],[.467,.061,.044,.072],[.496,0,0,.061]]);
   jaw.position.set(0,-.112,.105);
   deepLoft(jaw,skin,[[-.075,0,0,0],[0,.115,.065,0],[.163,.134,.052,.023],[.316,.09,.041,.051],[.393,0,0,.093]]);
   deepLoft(jaw,inside,[[0,0,0,.058],[.148,.108,.022,.067],[.276,.094,.023,.089],[.369,0,0,.101]]);
   const lamp=mat('#a23a38',{emissive:'#922320',emissiveIntensity:.48});
   const pearl=mat('#9ea4ab',{emissive:'#779494',emissiveIntensity:.36});
   for(const s of [-1,1]){
     ell(g,eye,[s*.097,.094,.392],[.032,.046,.042]);
     ell(g,lamp,[s*.098,.046,.379],[.013,.009,.029]);
     line(g,rim,[[s*.077,.145,.231],[s*.142,.032,.124],[s*.123,-.083,.128]],.008);
     for(let i=0;i<8;i++){
       const x=s*(.033+.082*Math.sin(i*.238)),z=.457-.034*i;
       const size=[.050,.032,.046,.03,.038,.022,.032,.019][i];
       fang(g,ivory,[x,.04-i*.011,z],[x*.96,.04-i*.011-size,z-.025],.006);
       fang(jaw,ivory,[x*.89,.093-i*.007,z-.091],[x*.86,.093-i*.007+size*.74,z-.118],.005);
     }
     for(let k=0;k<2;k++)for(let i=0;i<26;i++){
       const u=.015+.032*i+.009*k;
       const pt=ell(g,pearl,[0,0,0],[.005,.005,.0075]);
       updates.push((t,q)=>pt.position.set(...skinPoint(u,s*(1.85+k*.61),t,q)));
     }
   }
   const lure=joint(jaw,0,.025,.269);lure.name='barbel';
   line(lure,mat('#947174'),[[0,0,0],[0,-.148,-.102],[.023,-.181,-.349],[.037,-.194,-.778],[.043,-.251,-1.06]],.006,24);
   ell(lure,lamp,[.043,-.251,-1.06],[.013,.012,.022]);
   updates.push((t,q)=>{lure.rotation.y=.124*q*Math.sin(t*3.4);});
   rayFin(tip,web,[0,0,0],[[0,.095,-.131],[0,.064,-.16],[0,0,-.093],[0,-.068,-.162],[0,-.094,-.123]]);
 }
 updates.push((t,q,act)=>{
   trunk.sample(t,q);for(const f of folds)f.sample(t,q);
   // Reversed ring indexing at the shoulder, outward radial normals on both sides.
   for(const mesh of [trunk.mesh,brow]){
     const n=mesh.geometry.attributes.normal;
     for(let j=0;j<36;j++){
       const a=(mesh===brow?-1:1)*j*Math.PI/18;
       n.setXYZ(j,Math.sin(a),Math.cos(a),0);
     }
     n.needsUpdate=true;
   }
   jaw.rotation.x=(act==='attack_surge'?(gulp?.49:.29):(gulp?.16:.14))+.055*Math.sin(3.2*t);
   if(!gulp)jaw.getObjectByName("barbel").rotation.x=-jaw.rotation.x-.052;
   tip.position.set(...swim(1,t,q));
   tip.rotation.y=.28*q*Math.sin(t*4.6-7.52);
 });
}
// The eight arms and the connecting veil use the same continuous centre lines.
// SV006 collects particles with two extra filaments. SV008 swims with paired fins.
function veiledSwimmer(d,g,updates){
 const vampire=d.variant==='vampire';
 const skin=mat(vampire?'#964732':'#a18e9c',{roughness:.49});
 const cloak=mat(vampire?'#975241':'#ad9ead',{side:T.DoubleSide,roughness:.51});
 const tissue=mat(vampire?'#84392a':'#b7a6ab',{roughness:.44});
 const bud=mat(vampire?'#daa071':'#d5b6a5');
 deepLoft(g,skin,vampire?[
   [-.923,0,0,0],[-.885,.092,.083,0],[-.78,.157,.154,0],[-.59,.203,.193,.012],[-.41,.207,.202,0],
   [-.329,.181,.17,0],[-.306,.172,.167,0],[-.251,.193,.184,0],[-.15,.196,.186,0],[-.04,.159,.155,0],[.04,0,0,0]
 ]:[
   [-.947,0,0,.08],[-.91,.107,.105,.083],[-.823,.191,.182,.076],[-.684,.239,.226,.061],
   [-.527,.246,.23,.042],[-.358,.234,.211,.022],[-.238,.247,.224,0],[-.106,.226,.195,-.011],
   [-.022,.189,.166,-.016],[.083,0,0,-.031]
 ]);
 for(const s of [-1,1]){
   const pos=vampire?[s*.186,.03,-.171]:[s*.227,.042,-.215];
   ell(g,tissue,pos,[.043,.069,.061]);
   const iris=ell(g,mat(vampire?'#2b546d':'#694948',{roughness:.2}),[pos[0]+s*.023,pos[1],pos[2]],[.034,.048,.05]);
   ell(iris,eye,[s*.637,0,0],[.52,.68,.76]);
   ell(iris,ivory,[s*1.1,.26,.18],[.07,.116,.12]);
   const fin=joint(g,s*(vampire?.122:.151),vampire?.024:.069,vampire?-.604:-.428);fin.name='swimming-fin';
   const flap=taperedSkin(fin,tissue,(u,a,t,q)=>{
     const span=Math.sin(Math.PI*u)**.54,phase=t*(vampire?3.8:3.24);
     const radius=(vampire?.13:.17)*span*(.89+.15*u);
     return [s*(u*(vampire?.312:.425)-.025),.03*u+.103*u*u*Math.sin(phase-1.48)-.036*span*Math.sin(a),
      radius*Math.cos(a)*s-.12*u*u];
   },26,18);
   updates.push((t,q)=>{
     fin.rotation.z=s*((vampire?.53:.74)+(vampire?.49:.465)*Math.sin(t*(vampire?3.8:3.24)));
     flap.sample(t,q);
   });
   if(vampire){
     ell(g,mat('#acb3ac',{emissive:'#527681',emissiveIntensity:.25}),[s*.127,.093,-.761],[.018,.014,.024]);
     const thread=taperedSkin(g,mat('#d3b08a'),(u,a,t,q)=>{
       const bend=.59+.096*Math.sin(2.31*t+s*.45);
       return [s*(.132+u**.82*bend)+.004*Math.cos(a),-.087-.19*u+.105*u*u*Math.cos(4*u+2.7*t)+.004*Math.sin(a),-.134+u*(s>0?.90:.766)+.044*Math.sin(6*u)];
     },48,7);
     thread.mesh.name='filament';updates.push(thread.sample);
   }
 }
 const count=8,step=Math.PI*2/count;
 const path=(u,a,t,q)=>{
   const pulse=.5+.5*Math.cos(3.06*t-2.1*u);
   const expand=vampire?.115+.368*pulse+.068*q:.097+.111*pulse;
   const radius=(vampire?.131:.114)+(vampire?u**1.2*expand:.066*Math.sin(2.37*u)+expand*u+.044*Math.sin(4*u+1.42*t+a)*u)+.023*Math.sin(a*3+2*u+t)*u;
   const z=-.116-(vampire?0:.058*u**6)+u*(vampire?1.189-.18*pulse:1.11+.074*Math.sin(3*a+1.1*t));
   const drop=vampire?.026*u*Math.sin(t*2):-.295*u**3+.08*u*Math.sin(t*3+2*a);
   return [radius*Math.cos(a),radius*Math.sin(a)+drop,z];
 };
 const span=96,rows=23;
 const veil=taperedSkin(g,cloak,(v,a,t,q)=>{
   const valley=Math.sin(a*4)**2;
   const u=v*(vampire?.893-.126*valley:.644-.118*valley);
   const p=path(u,a,t,q),fold=valley*v*(vampire?.044:.022);
   return [p[0]-fold*Math.cos(a),p[1]-fold*Math.sin(a),p[2]];
 },rows,span);
 veil.mesh.name='veil';updates.push(veil.sample);
 for(let i=0;i<count;i++){
   const a=i*step;
   const arm=taperedSkin(g,vampire?tissue:skin,(u,b,t,q)=>{
      const p=path(u,a,t,q),r=(vampire?.031:.039)*(1-u)**.69+.0014;
      return [p[0]+r*Math.cos(b),p[1]+r*Math.sin(b),p[2]];
   },40,12);
   arm.mesh.name='webbed-arm';updates.push(arm.sample);
   for(let j=0;j<9;j++){
     const u=.208+.077*j;
     const nub=ell(g,bud,[0,0,0],vampire?[.006,.019,.007]:[.009,.007,.011]);
     nub.rotation.z=a-Math.PI/2;
     updates.push((t,q)=>{
       const p=path(u,a,t,q),offset=(vampire?.031:.039)*(1-u)**.69+.007;
       nub.position.set(p[0]-offset*Math.cos(a),p[1]-offset*Math.sin(a),p[2]);
     });
   }
 }
}
function glassSquid(d,g,updates){
 // Cranchiidae. Outline based on Galiteuthis phyllura.
 const glass=mat('#91d3de',{roughness:.215,opacity:.205,transparent:true,depthWrite:false});
 const flesh=mat('#b1907e',{transparent:true,opacity:.79,roughness:.42,depthWrite:false});
 const fin=mat('#89c8d5',{transparent:true,opacity:.35,roughness:.44,depthWrite:false});
 deepLoft(g,glass,[[-1.1,0,0,0],[-.91,.05,.051,0],[-.68,.104,.111,.002],[-.413,.144,.149,.01],
    [-.206,.161,.168,.018],[0,.155,.15,.016],[.142,.128,.117,0],[.231,.062,.071,0],[.262,0,0,0]]).name='clear-mantle';
 ell(g,flesh,[0,0,.213],[.094,.094,.109]);
 const organ=mat('#9a9690',{roughness:.42});
 deepLoft(g,organ,[[-.333,0,0,-.021],[-.321,.029,.033,-.025],[-.291,.055,.059,-.032],[-.248,.069,.067,-.046],
   [-.199,.072,.057,-.058],[-.158,.055,.044,-.064],[-.129,.028,.021,-.069],[-.113,0,0,-.067]]);
 for(let i=0;i<5;i++)ell(g,mat('#ab7253'),[.008,-.004+i*.011,-.205+i*.016],[.009,.009,.013]);
 line(g,mat('#769294'),[[0,-.037,-.21],[0,-.051,-.103],[0,0,.066],[0,.001,.163]],.012);
 for(const s of [-1,1]){
   line(g,fin,[[0,0,-1.087],[s*.082,.031,-.693],[s*.127,.075,-.288],[s*.078,.064,.156]],.005);
   const wing=joint(g,s*.009,0,-1.016);
   wing.name='swimming-fin';
   const f=ell(wing,fin,[s*.042,0,-.072],[.078,.017,.193]);f.rotation.y=-s*.46;
   const iris=ell(g,mat('#854735',{metalness:.23,roughness:.25}),[s*.082,0,.215],[.045,.067,.066]);
   ell(iris,eye,[s*.607,0,0],[.57,.67,.664]);
   ell(iris,ivory,[s*1.088,.31,.09],[.137,.147,.1]);
   updates.push(t=>{wing.rotation.z=s*.62*Math.sin(3.14*t);});
 }
 for(let i=0;i<10;i++){
   const a=2*Math.PI*i/10,long=i===6||i===9;
   const length=long?.596:.415+.06*Math.sin(a);
   const arm=taperedSkin(g,flesh,(u,b,t,q)=>{
     const r=long?.007+.014*Math.sin(Math.PI*u**5):.016*(1-u)**.58+.001;
     const spread=.063+.027*u+.019*u*Math.sin(2.9*t-1.37*u)*q;
     return [spread*Math.cos(a)+r*Math.cos(b),spread*Math.sin(a)+r*Math.sin(b)+.084*u*u*Math.sin(3*t-u),.269+u*length];
   },36,12);
   arm.mesh.name=long?'tentacle':'short-arm';updates.push(arm.sample);
 }
}
// SV009 and SV010. Two different silhouettes for life near the seafloor.
function demersalFish(d,g,upd){
 const blob=d.variant==='blob';
 const skin=mat(blob?'#695857':'#be7385',{roughness:blob?.62:.42,vertexColors:true});
 const edge=mat(blob?'#80767b':'#bb7485',{transparent:true,opacity:.69,side:T.DoubleSide,roughness:.52});
 const lip=mat(blob?'#957772':'#ba7582'),shadow=mat(blob?'#443632':'#873d4b');
 const body=deepLoft(g,skin,blob?[
  [-.81,0,0,0],[-.73,.051,.057,0],[-.581,.085,.084,0],[-.375,.151,.119,-.012],[-.129,.232,.17,-.012],
  [.068,.324,.218,-.01],[.207,.378,.245,-.012],[.34,.411,.262,-.02],[.469,.389,.242,-.031],
  [.589,.336,.201,-.048],[.686,.271,.152,-.062],[.761,.196,.087,-.079],[.823,.081,.052,-.077],[.84,0,0,-.071]
 ]:[
  [-.876,0,0,.005],[-.808,.028,.044,.004],[-.675,.059,.071,.007],[-.525,.095,.103,.01],[-.35,.121,.139,.01],
  [-.092,.159,.194,.009],[.108,.205,.239,-.007],[.29,.241,.259,-.021],[.418,.234,.233,-.022],[.543,.191,.18,-.033],
  [.631,.139,.119,-.053],[.695,.074,.077,-.062],[.73,0,0,-.076]
 ]);
 body.name='demersal-body';
 const pos=body.geometry.attributes.position,rest=pos.array.slice(),colors=[];
 for(let i=0;i<pos.count;i++){
   const y=pos.getY(i),z=pos.getZ(i);
   const freckle=.2*Math.cos(i*54.923)*Math.sin(i*134.25);
   const v=(blob?.85:1)-y*.66+freckle*(blob?1:.35)+.08*Math.cos(z*36+7*y);
   colors.push(v,v*(blob?1:.93),v*(blob?1.11:.99));
 }
 body.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const outer=blob?[[0,-.084,.836],[.117,-.083,.806],[.196,-.077,.765],[.262,-.056,.697],[.332,-.067,.58],[.345,-.089,.517]]:
   [[0,-.078,.728],[.071,-.079,.699],[.113,-.087,.662],[.153,-.091,.589],[.15,-.101,.53]];
 const mouth=[...outer.slice(1).reverse().map(([x,y,z])=>[-x,y,z]),...outer];
 line(g,lip,mouth.map(([x,y,z])=>[x,y-.019,z-.007]),blob?.016:.012,36);
 line(g,shadow,mouth,blob?.008:.006,36);
 const fins=[];
 for(const s of [-1,1]){
   const irisPos=blob?[s*.281,.058,.547]:[s*.149,.048,.54];
   const iris=ell(g,lip,irisPos,blob?[.055,.057,.064]:[.044,.046,.048]);
   ell(iris,eye,[s*.43,.15,.54],[.64,.62,.56]);
   ell(iris,ivory,[s*.73,.41,.91],[.095,.113,.099]);
   line(g,lip,blob?[[s*.282,.12,.436],[s*.376,.026,.363],[s*.349,-.106,.247]]:
    [[s*.147,.118,.405],[s*.224,.002,.36],[s*.201,-.134,.276]],.006);
   const base=blob?[s*.337,-.088,.172]:[s*.197,-.091,.301];
   const hand=rayFin(g,edge,base,blob?[
    [s*.139,.067,-.073],[s*.244,.042,-.212],[s*.276,-.11,-.343],[s*.157,-.166,-.407],[s*.035,-.05,-.372]
   ]:[[s*.158,.07,-.089],[s*.277,.021,-.168],[s*.225,-.096,-.288],[s*.067,-.185,-.224],[s*.01,-.19,-.064]],blob?'#a99793':'#db8595',.005);
   hand.name='pectoral';fins.push([s,hand]);
   if(!blob)for(let i=0;i<3;i++){
     line(g,lip,[[s*.173,-.159,.233],[s*(.14-.015*i),-.218,.218+i*.046],[s*.084,-.245,.192+i*.066]],.006);
   }
 }
 if(blob){
   const buff=mat('#a18b7d',{roughness:.84});
   // Broken, sparse light flecks along the cheek and back, following the ring normals.
   for(let i=0;i<98;i++){
     const j=(i*137.672)%1,r=6+Math.floor((i*113.247)%5);
     const angle=Math.sin(i*12.12)*1.62,slot=(36+Math.floor(angle*18/Math.PI))%36;
     const a=new T.Vector3().fromBufferAttribute(pos,r*36+slot);
     const b=new T.Vector3().fromBufferAttribute(pos,(r+1)*36+slot);
     ell(g,buff,a.lerp(b,j).toArray(),[.003+j*.004,.003+j*.004,.004+j*.004]);
   }
 }
 const endZ=blob?-.723:-.798;
 const end=rayFin(g,edge,[0,0,endZ],[[0,.112,-.203],[0,.061,-.252],[0,0,-.268],[0,-.097,-.242],[0,-.109,-.169]],blob?'#997974':'#bd7283');
 end.name='caudal';
 const lateral=(z,t,q)=>Math.max(0,-z)**2*Math.sin((blob?2.9:4.63)*t+z*4.7)*q*(blob?.095:.274);
 // Both fringes and the tail follow the same wave. Interpolate the body ring heights.
 for(const s of [-1,1]){
   const last=blob?(s>0?7:4):(s>0?7:5);
   const fringe=taperedSkin(g,edge,(u,a,t,q)=>{
     const k=1+u*(last-1),i=Math.min(Math.floor(k),last-1);
     const at=ring=>36*ring+(s>0?0:18);
     const value=offset=>T.MathUtils.lerp(rest[at(i)*3+offset],rest[at(i+1)*3+offset],k-i);
     const z=value(2),h=value(1);
     const ridge=(blob?.034:.052)*Math.sin(Math.PI*u)**.68*(1+.05*Math.cos(94*u));
     return [lateral(z,t,q)+s*.005*Math.sin(a),h*.924+s*ridge*(1+Math.cos(a)),z];
   },56,8);upd.push(fringe.sample);
 }
 upd.push((t,q)=>{
   for(let i=0;i<pos.count;i++)pos.setX(i,rest[i*3]+lateral(rest[i*3+2],t,q));
   pos.needsUpdate=true;body.geometry.computeVertexNormals();body.geometry.computeBoundingBox();body.geometry.computeBoundingSphere();
   end.position.x=lateral(endZ,t,q);
   end.rotation.y=Math.atan((lateral(endZ+.01,t,q)-lateral(endZ-.01,t,q))/.02);
   for(const [s,p] of fins){
     p.rotation.z=s*(blob?.125:.25)*q*Math.sin(3.8*t);
     p.rotation.y=s*(blob?.112:.178)*Math.sin(3.8*t+.7);
   }
 });
}
function livingRiftia(d,g,upd){
 const c=mat('#cabca3',{roughness:.81}), shade=mat('#9e846f',{roughness:.83}), clay=mat('#bab19d',{roughness:.85});
 const plume=mat('#a32d4b',{roughness:.67}), bright=mat('#ca445d',{roughness:.56}), cuff=mat('#e0cdb2',{roughness:.74});
 for(let i=0;i<12;i++){
  const a=i*2.399963,r=.46*Math.sqrt(i/11),x=r*Math.cos(a),z=r*Math.sin(a),h=.66+.84*((i*7)%12)/11;
  const tubeRoot=joint(g,x,0,z),bendX=.16*Math.sin(i*3.1)+x*.19,bendZ=.15*Math.cos(i*2.4)+z*.18,rad=.024+.012*(i%3);
  const location=u=>[bendX*u*u,h*u,bendZ*u*u];
  taperedSkin(tubeRoot,i%3===2?clay:c,(u,a)=>{const q=location(1-u);let t=rad*(.95+.1*u+.033*Math.cos(70*u));return [q[0]+Math.cos(a)*t,q[1],q[2]+Math.sin(a)*t];},30,10);
  for(let k=1;k<6;k++){
   const u=(k+.38*Math.sin(i*k))/7; ring(tubeRoot,k%3===0?shade:c,rad*.98,location(u),Math.PI/2);
  }
  const hood=joint(tubeRoot,...location(1)); ring(hood,cuff,rad, [0,0,0],Math.PI/2);
  const crown=joint(hood,0,-.009,0); const base=ell(crown,plume,[0,.058,0],[rad*.67,.080,rad*.76]);
  for(let j=0;j<10;j++){
   const t=2*Math.PI*j/10;
   const end=.162+.032*Math.sin(j*1.51+i),rr=.024+.019*Math.sin(j*.56+i*.25)**2;
   line(crown,j%3===0?bright:plume,[[.011*Math.sin(t),.018,.011*Math.cos(t)],[rr*.45*Math.sin(t),.079,rr*.45*Math.cos(t)],[rr*Math.sin(t),end,rr*Math.cos(t)]],.0095,8);
  }
  upd.push((t,q,act)=>{
   tubeRoot.rotation.x=.023*Math.sin(t*1.8+i*.9);
   tubeRoot.rotation.z=.032*Math.sin(t*1.75+i*.7);
   const retreat=(act==='attack_surge'?1:.40)*(.29+.53*Math.max(0,Math.sin(t*2+i*.54)));
   crown.position.y=-.010-.071*retreat;crown.scale.set(1-.26*retreat,1-.40*retreat,1-.26*retreat);
  });
 }
}
function livingIsopod(d,g,upd){
 const root=joint(g), armor=mat('#a49a90',{roughness:.64,side:T.DoubleSide}), dorsal=mat('#b1a8a0',{roughness:.79,side:T.DoubleSide});
 const border=mat('#5c524f',{roughness:.68,side:T.DoubleSide}), leg=mat('#9f8e85',{roughness:.72});
 const P=15;
 function plate(width,depth,height,z,i){
  const v=[],ind=[],L=10;
  for(let k=0;k<=L;k++){
   const f=k/L;
   for(let j=0;j<=P;j++){const a=Math.PI*j/P,x=Math.cos(a)*width*(1-.14*f),y=Math.sin(a)*height*(.72+.28*Math.sin(f*Math.PI));v.push([x,.10+y,z+(f-.5)*depth+.064*Math.cos(a)**2*(.15+f)]);}
  }
  for(let k=0;k<L;k++)for(let j=0;j<P;j++){
   const a=k*(P+1)+j;ind.push(a,a+1,a+P+1,a+1,a+P+2,a+P+1);
  }
  staticWeb(root,i%3===0?dorsal:armor,v,ind);
  const loc=v.slice(0,P+1);
  line(root,border,loc,.011,16);
 }
 for(let i=0;i<7;i++)plate(.358+.05*Math.sin(.39*i),.175,.207-.007*i,.50-.154*i,i);
 for(let i=0;i<5;i++)plate(.278-.022*i,.105,.150-.010*i,-.518-.069*i,7+i);
 plate(.241,.31,.108,-.859,13);
 const head=ell(root,armor,[0,.149,.626],[.259,.155,.196]);
 for(const s of [-1,1]){
  ell(root,eye,[s*.173,.207,.708],[.041,.033,.029]);
  const flag=joint(root,s*.122,.144,.637);
  line(flag,leg,[[0,0,0],[s*.092,.061,.211],[s*.138,.048,.397],[s*.193,.087,.526]],.015,18);
  line(flag,border,[[s*.061,.014,.05],[s*.119,.007,.16],[s*.126,.034,.315]],.010,12);
  const urop=ell(root,armor,[s*.186,.057,-.906],[.105,.026,.256]);urop.rotation.y=s*.36;
  for(let i=0;i<7;i++){
   const p=joint(root,s*(.19+.015*Math.sin(i*.61)),.064,.484-i*.153);
   const upper=joint(p),lower=joint(upper,s*.184,-.050,-.055);
   line(upper,leg,[[0,0,0],[s*.088,-.004,.018],[s*.184,-.050,-.055]],.037,8);
   ell(lower,border,[0,0,-.009],[.043,.04,.037]);
   line(lower,leg,[[0,0,0],[s*.039,-.103,-.025],[s*.016,-.175,-.011],[s*.054,-.194,-.075]],.026,10);
   upd.push((t,q)=>{upper.rotation.y=.22*q*Math.sin(5*t-s*.8+i*.73);lower.rotation.x=.22*q*Math.sin(5*t+i*.73+s*.82);});
  }
  upd.push((t,q)=>{flag.rotation.y=s*.16*Math.sin(t*3.2)*q;});
 }
 upd.push(t=>{root.rotation.x=.02*Math.sin(t*2.4);});
}
function livingGoblin(d,g,upd){
 const r=joint(g), sk=mat('#b69799',{roughness:.67,vertexColors:true,side:T.DoubleSide}), flesh=mat('#b28b8e',{roughness:.66}), color=mat('#988086',{side:T.DoubleSide,roughness:.59}), inner=mat('#412c3c');
 spindle(r,sk,[[-1.13,0,0],[-.96,.069,.073],[-.68,.132,.106],[-.38,.212,.170],[0,.234,.231],[.33,.221,.237,.012],[.60,.184,.185,.06],[.79,.141,.123,.094],[.94,.107,.065,.13],[1.16,.073,.042,.13],[1.48,0,0,.105]],38);
 const hinge=joint(r,0,-.102,.524),upper=joint(hinge,0,.039,.186),lower=joint(hinge,0,-.022,.132);
 ell(hinge,inner,[0,-.012,.180],[.142,.078,.227]);ell(lower,flesh,[0,-.066,.14],[.133,.052,.19]);ell(upper,flesh,[0,.010,.127],[.126,.043,.169]);
 for(const s of [-1,1]){
  for(let i=0;i<8;i++){const x=s*(.028+i*.012),z=.282-.019*i;
   const a=tooth(upper,x,-.022,z,.054-.003*i);a.rotation.x=Math.PI+.19;a.rotation.z=s*.16;
   const b=tooth(lower,x,-.018,z,.048-.002*i,false);b.rotation.x=.14;b.rotation.z=-s*.18;}
  ell(r,eye,[s*.146,.117,.712],[.021,.027,.023]);
  for(let k=0;k<5;k++){
   const z=.27-k*.039; ridge(r,inner,[[s*(.188+.003*k),.067,z],[s*(.22+.002*k),-.038,z+.015],[s*.194,-.122,z+.034]]);
  }
  const p=joint(r,s*.167,-.097,.122);
  staticWeb(p,color,[[0,.022,.11],[s*.32,-.052,.071],[s*.395,-.108,-.11],[s*.278,-.111,-.269],[0,-.049,-.214]],[0,1,4,1,2,4,2,3,4]);
  const pelvic=joint(r,s*.127,-.079,-.452);
  panel(pelvic,color,[[0,0],[s*.131,-.071],[s*.179,-.118],[0,-.17]]).rotation.x=Math.PI*.46;
  upd.push((t,q)=>{p.rotation.z=s*.13*q*Math.sin(t*2.9);pelvic.rotation.z=s*.11*Math.sin(t*3.1);});
 }
 panel(r,color,[[.15,.186],[.026,.349],[-.18,.305],[-.34,.19],[-.44,.169]]).rotation.y=Math.PI/2;
 panel(r,color,[[-.482,.115],[-.543,.225],[-.735,.179],[-.822,.104]]).rotation.y=Math.PI/2;
 const e=joint(r,0,0,-.975);
 panel(e,color,[[.030,.047],[-.133,.097],[-.419,.329],[-.552,.385],[-.449,.098],[-.289,.043],[-.283,-.045],[-.205,-.085],[-.047,-.071],[.028,-.028]]).rotation.y=-Math.PI/2;
 upd.push((t,q,act)=>{
  let pulse=act==='attack_surge'?.32+.075*Math.cos(t*3.3):.026*(.5+.5*Math.sin(t*2.3));
  hinge.position.z=.524+pulse;hinge.position.y=-.102-pulse*.22;lower.rotation.x=-pulse*1.58;upper.rotation.x=pulse*.17;
  e.rotation.y=.33*q*Math.sin(t*2.68);r.rotation.z=.048*Math.sin(t*1.38);
 });
}
function livingFrill(d,g,upd){
 const r=joint(g), sk=mat('#74635d',{roughness:.65,side:T.DoubleSide}), brown=mat('#6b5150',{roughness:.73,side:T.DoubleSide}), flesh=mat('#8d7466'), dark=mat('#402e33');
 const bend=(u,t,q)=>[u*u*(.13+.30*q)*Math.sin(t*4.28-u*10.2),u*.027*Math.cos(t*2.5-u*5)];
 const blank=taperedSkin(r,sk,(u,a,t,q)=>{
  const x=bend(u,t,q),d=.014+.986*(1-u)**.79;
  return [x[0]+.199*d*Math.sin(a),x[1]+.148*d*Math.cos(a),.14-2.01*u];
 },54,24);
 spindle(r,mat('#7e695e',{vertexColors:true,side:T.DoubleSide}),[[-.091,.156,.092],[.030,.174,.135],[.215,.195,.151],[.351,.186,.132],[.482,.127,.085],[.56,.076,.049],[.593,0,0]],33);
 const jaw=joint(r,0,-.062,.236);
 ell(r,dark,[0,-.039,.425],[.124,.058,.184]);ell(jaw,flesh,[0,-.050,.140],[.139,.044,.198]);
 for(const s of [-1,1]){
  ell(r,eye,[s*.150,.064,.418],[.024,.028,.031]);
  for(let i=0;i<6;i++){
   let z=.242-.057*i;
   line(r,mat(i%2===0?'#ad7470':'#98635f'),[[s*.141,.101,z+.024],[s*.181,.00,z],[s*.156,-.071,z-.013],[s*.099,-.115,z+.014],[s*.049,-.124,z+.017]],.014,19);
  }
  for(let k=0;k<8;k++){
   const p=[s*(.043+.009*k),-.017,.308-.029*k];const central=tooth(jaw,...p,.051,false);central.rotation.x=.29;
   for(const side of [-1,1]){const b=tooth(jaw,p[0]+.010*side,p[1],p[2]-.002,.036,false);b.rotation.z=side*.30;b.rotation.x=.24;}
  }
  const p=joint(r,s*.149,-.074,.003);
  panel(p,brown,[[0,0],[s*.18,-.03],[s*.216,-.16],[s*.097,-.22],[0,-.135]]).rotation.x=Math.PI*.41;
  upd.push((t,q)=>{p.rotation.z=s*.14*q*Math.sin(t*3.77);});
 }
 const fin=joint(r),tailRoot=joint(r);
 panel(fin,brown,[[.245,.066],[.091,.167],[-.079,.17],[-.320,.079],[-.323,.026],[.24,.033]]).rotation.y=Math.PI/2;
 panel(tailRoot,brown,[[.16,.049],[.050,.139],[-.451,.192],[-.334,.070],[-.146,-.032],[-.023,-.083],[.14,-.024]]).rotation.y=-Math.PI/2;
 upd.push((t,q,act)=>{
  blank.sample(t,q);jaw.rotation.x=-(act==='attack_surge'?.35:.14)+.07*Math.sin(t*2.7);
  for(const [obj,u] of [[fin,.75],[tailRoot,.968]]){const [x,y]=bend(u,t,q),[x2]=bend(u+.015,t,q);obj.position.set(x,y,.14-2.01*u);obj.rotation.y=Math.atan2(x2-x,-.03)-Math.PI;}
 });
}
function livingCoronates(d,g,upd){
 const at=d.variant==='atolla', bell=joint(g);
 const ruby=mat(at?'#8c3748':'#903d50',{transparent:true,opacity:.79,depthWrite:false,roughness:.35,side:T.DoubleSide});
 const shadow=mat('#612d44',{roughness:.42,transparent:true,opacity:.83,depthWrite:false});
 const stripe=mat('#b76473',{roughness:.38,transparent:true,opacity:.84,depthWrite:false,side:T.DoubleSide});
 let curve=at?[[.001,.30],[.085,.30],[.18,.26],[.277,.239],[.325,.188],[.344,.134],[.409,.138],[.49,.129],[.578,.08],[.60,.025],[.557,.012],[.495,.023],[.414,-.02],[.328,-.048],[.235,-.063],[.001,-.074]]:[[.001,.738],[.075,.709],[.137,.633],[.228,.523],[.305,.396],[.382,.267],[.41,.172],[.392,.139],[.422,.115],[.47,.060],[.50,.031],[.492,.000],[.433,-.017],[.310,-.03],[.001,-.030]];
 const lathe=make(bell,new T.LatheGeometry(curve.map(([r,h])=>new T.Vector2(r,h)),52),ruby);
 ring(bell,shadow,at?.341:.401,[0,at?.145:.136,0],Math.PI/2);
 ell(bell,shadow,[0,-.048,0],[at?.30:.255,.068,at?.30:.255]);
 const n=at?22:12,r=at?.55:.464;
 const loc=[];
 for(let i=0;i<n;i++){
  const a=i*2*Math.PI/n,s=Math.sin(a),c=Math.cos(a),A=[c*r,-.006,s*r],t=joint(bell,...A);
  const d=at&&i===0?1.37:(at?.52:.77)+.08*Math.sin(i*2.6);
  const paddle=ell(bell,stripe,[c*(r-.013),.014,s*(r-.013)],[.052,.030,.044]);paddle.rotation.y=-a;
  line(bell,stripe,[[c*(r*.44),at?.23:.294,s*(r*.44)],[c*(r*.73),at?.12:.212,s*(r*.73)],[c*r,.039,s*r]],.008,15);
  const tube=taperedSkin(t,shadow,(u,a,x,q)=>{
   const k=.002+.015*(1-u)**.7, wave=(u**1.42)*.22*Math.sin(x*3.51+i*.52+u*5.1)*q;
   return [c*(u*.14+wave)+k*Math.sin(a),-u*d,s*(u*.14+wave)+k*Math.cos(a)];
  },22,10);loc.push(tube);
 }
 upd.push((t,q)=>{const k=.075*(.5+.5*Math.sin(t*4.8));bell.scale.set(1+k,1-.83*k,1+k);bell.rotation.x=.075*Math.sin(t*2.29);for(const z of loc)z.sample(t,q);});
}
function livingYeti(d,g,upd){
 const shell=mat('#cfc0a5',{roughness:.8}), clawMat=mat('#d8c9b0',{roughness:.74}), lower=mat('#aa9c86',{roughness:.77}), hair=mat('#dacfac',{roughness:.90});
 ell(g,shell,[0,.178,-.056],[.374,.191,.502]);ell(g,lower,[0,.130,-.324],[.272,.096,.271]);
 for(let n=0;n<4;n++)for(const s of [-1,1]){
  const z=-.293+.171*n;
  line(g,lower,[[s*.338,.17,z],[s*.261,.272,z-.057],[s*.12,.329,z-.069]],.011,13);
 }
 for(const s of [-1,1]){
  line(g,lower,[[s*.095,.214,.331],[s*.159,.259,.439],[s*.199,.253,.517]],.016,12);
  ell(g,clawMat,[s*.140,.207,.405],[.036,.033,.039]);
  for(let i=0;i<4;i++){
   const p=joint(g,s*.267,.126,.213-i*.177);
   line(p,shell,[[0,0,0],[s*.183,.042,-.032],[s*.284,.022,-.120]],.060-i*.006,12);
   const knee=joint(p,s*.280,.019,-.114);
   line(knee,lower,[[0,0,0],[s*.090,-.133,-.026],[s*.181,-.216,-.015],[s*.221,-.196,.035]],.039-i*.004,13);
   const toe=ell(knee,lower,[s*.212,-.207,.023],[.037,.029,.075]);toe.rotation.y=s*.32;
   upd.push((t,q)=>{p.rotation.y=.20*q*Math.sin(t*5.1+i*.82+s);knee.rotation.x=.22*q*Math.sin(t*5.1+i*.82-s);});
  }
  const arm=joint(g,s*.250,.173,.264);
  line(arm,shell,[[0,0,0],[s*.262,.058,.062],[s*.343,.072,.257],[s*.369,.069,.524]],.083,16);
  const hand=joint(arm,s*.368,.069,.523);
  ell(hand,clawMat,[0,.009,.109],[.092,.059,.176]);
  line(hand,shell,[[s*.056,.014,.177],[s*.065,.024,.287],[s*.019,.004,.354]],.047,13);
  const thumb=joint(hand,-s*.047,0,.172);
  line(thumb,shell,[[0,0,0],[-s*.041,.013,.101],[s*.043,-.005,.163]],.036,12);
  for(let i=0;i<76;i++){
   const a=i*2.399963,b=i/76,z=.08+b*.665,x=s*(.253+.115*Math.min(1,b*1.8)+.066*Math.cos(a)),y=.074+.064*Math.sin(a);
   line(arm,hair,[[x,y,z],[x+s*(.033+.018*Math.sin(i)),y+.021*Math.cos(a),z+.024],[x+s*(.071+.036*(.5+.5*Math.sin(i*7.4))),y+.035*Math.sin(a),z+.072]],.0038,5);
  }
  upd.push((t,q)=>{arm.rotation.y=s*.22*q*Math.sin(t*2.9+s*.52);arm.rotation.x=.16*Math.sin(t*2.8);thumb.rotation.z=s*.32*Math.sin(t*5.7)*q;});
 }
}
function livingScaledSnail(d,g,upd){
 const skin=mat('#514441',{roughness:.79}), scales=mat('#272929',{roughness:.7,metalness:.12,side:T.DoubleSide});
 const shell=mat('#383333',{roughness:.74,metalness:.18,side:T.DoubleSide}), lip=mat('#282323',{roughness:.68});
 const foot=joint(g);
 ell(foot,skin,[0,.091,.049],[.366,.102,.614]);ell(foot,skin,[0,.130,.394],[.196,.126,.301]);
 const angle=u=>u*2*Math.PI*3.1;
 const outer=taperedSkin(foot,shell,(u,a)=>{
  const q=.045*Math.exp(2.22*u),theta=angle(u), tube=.023*Math.exp(2.84*u);
  return [(.75*q+.72*tube*Math.cos(a))*Math.cos(theta),.59-.25*u+(q+.90*tube*Math.cos(a))*Math.sin(theta),-.24+.39*u+tube*.60*Math.sin(a)];
 },110,22);
 for(let k=0;k<15;k++){
  const u=.69+.30*k/15,a=angle(u),q=.045*Math.exp(2.22*u),s=.023*Math.exp(2.84*u);
  if(k%4===0)line(foot,lip,Array.from({length:11},(_,i)=>{const t=(i/10)*Math.PI*1.36;return [(.75*q+.724*s*Math.cos(t))*Math.cos(a),.59-.25*u+(q+.910*s*Math.cos(t))*Math.sin(a),-.24+.39*u+s*.608*Math.sin(t)];}),.005,12);
 }
 for(let j=0;j<3;j++)for(let k=0;k<36;k++){
  const a=(k+.31*j)*2*Math.PI/36,r=.86+.061*j, x=.351*Math.cos(a)*r,z=.562*Math.sin(a)*r,side=j*.022;
  const p=joint(foot,x,.098-side,z);
  p.rotation.y=-a+.14;
  staticWeb(p,scales,[[0,0,.02],[.082,.003,0],[.106,.044,-.025],[.074,.071,-.038],[.009,.048,-.025]],[0,1,4,1,2,4,2,3,4]);
 }
 const feelers=[];
 for(const s of [-1,1]){
  const b=joint(foot,s*.118,.199,.487);line(b,skin,[[0,0,0],[s*.036,.095,.087],[s*.105,.108,.188]],.017,17);feelers.push(b);
 }
 upd.push((t,q)=>{foot.position.z=.046*q*Math.sin(t*1.6);foot.scale.z=1+.036*Math.sin(t*2.31);for(let i=0;i<2;i++)feelers[i].rotation.x=.15*Math.sin(t*2.5+i*.70);});
}
function livingWhales(d,g,upd){
 const orca=d.variant==='orca', root=joint(g);
 const material=mat('#d1d1cf',{vertexColors:true,roughness:.57,side:T.DoubleSide}), c0=mat(orca?'#203240':'#626d73',{roughness:.64,side:T.DoubleSide});
 const skin=spindle(root,material,orca?[[-1.365,0,0],[-1.19,.070,.084],[-.91,.135,.12],[-.53,.266,.225],[-.244,.332,.276],[0,.360,.289],[.30,.347,.280],[.53,.295,.251],[.74,.257,.221,.017],[.94,.179,.162,.026],[1.08,.098,.092,-.004],[1.164,0,0,-.010]]:[[-1.51,0,0],[-1.27,.063,.052],[-.93,.123,.089],[-.611,.208,.153],[-.27,.288,.212],[.06,.330,.270],[.362,.364,.311],[.635,.355,.333,.058],[.868,.338,.331,.069],[1.07,.329,.32,.053],[1.209,.298,.281,.044],[1.310,.220,.210,.021],[1.34,0,0,.031]],64);
 // Material color lives on the continuous skin rather than off-body white meshes.
 const p=skin.geometry.attributes.position,c=skin.geometry.attributes.color;
 const black=new T.Color('#1a2530'),white=new T.Color('#e7e3da'),sg=new T.Color('#6e828e'),dull=new T.Color('#50616c'),cc=new T.Color();
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  if(orca){
   const eyePatch=((z-.634)/.185)**2+((y-.102)/.103)**2<1&&Math.abs(x)>.17;
   const belly=y<-.19+Math.max(0,z-.62)*.24||z<-.24&&z>-.81&&y<-.155+(.37-Math.abs(z+.47))*.28;
   const saddle=z<.10&&z>-.363&&y>.126&&((z+.121)/.29)**2+((y-.222)/.092)**2<1;
   cc.copy(eyePatch||belly?white:saddle?sg:black);
  }else cc.copy(dull).multiplyScalar(1.06+.11*Math.sin(i*.051)+.15*Math.max(-.25,-y));
  c.setXYZ(i,cc.r,cc.g,cc.b);
 }
 c.needsUpdate=true;
 const tailRoot=joint(root,0,-.003,orca?-1.242:-1.391);
 for(const s of [-1,1]){
  const fl=staticWeb(tailRoot,c0,[[0,.022,.08],[s*.22,.030,.093],[s*.458,.025,.051],[s*(orca?.72:.78),.053,-.066],[s*.439,.026,-.267],[s*.192,.012,-.293],[0,0,-.225]],[0,1,6,1,5,6,1,2,5,2,3,4,2,4,5]);
  line(tailRoot,c0,[[0,.022,.080],[s*.22,.03,.093],[s*.458,.025,.051],[s*(orca?.72:.78),.053,-.066]],.034,18);
  const b=joint(root,s*.266,-.150,orca?.408:.305);
  staticWeb(b,c0,[[0,.019,.08],[s*.25,-.031,.021],[s*.402,-.126,-.14],[s*.367,-.162,-.311],[s*.261,-.110,-.424],[s*.093,-.045,-.309],[0,-.008,-.233]],[0,1,6,1,5,6,1,2,5,2,3,4,2,4,5]);
  line(b,c0,[[0,.019,.08],[s*.25,-.031,.021],[s*.402,-.126,-.14],[s*.367,-.162,-.311]],.040,17);
  ell(root,eye,[s*(orca?.238:.328),orca?.037:-.105,orca?.823:.616],[.021,.028,.026]);
  if(!orca){
   line(root,c0,[[s*.029,-.178,1.165],[s*.123,-.213,1.043],[s*.208,-.239,.807],[s*.230,-.223,.620]],.024,19);
   for(let i=0;i<7;i++){
    const z=-.593+i*.143;line(root,mat('#454f57',{roughness:.74}),[[s*(.199+.013*i),.090,z],[s*(.218+.016*i),.005,z-.03],[s*(.196+.007*i),-.078,z+.025]],.007,9);
   }
  }
  upd.push((t,q)=>{b.rotation.z=s*.12*q*Math.sin(t*2.76);});
 }
 if(orca){
   panel(root,c0,[[.226,.206],[.089,.762],[-.025,1.033],[-.145,.855],[-.19,.526],[-.382,.257],[-.479,.222]]).rotation.y=Math.PI/2;
 }else{
   panel(root,c0,[[.086,.19],[-.105,.297],[-.237,.323],[-.392,.26],[-.637,.161],[-.82,.118]]).rotation.y=Math.PI/2;
   ell(root,eye,[-.151,.305,1.037],[.081,.020,.043]);
 }
 upd.push((t,q)=>{tailRoot.rotation.x=.24*q*Math.sin(t*3.71);root.rotation.x=.067*Math.sin(t*1.91);});
}
// Rest pose along +Z. The two feeding tentacles extend beyond the eight arms.
function architeuthis(g,upd){
 const root=joint(g);
 const flesh=mat('#a4514a',{roughness:.42,side:T.DoubleSide}),rim=mat('#d29686',{roughness:.43});
 const mantle=spindle(root,mat('#ffffff',{vertexColors:true,side:T.DoubleSide,roughness:.47}),
   [[-1.28,0,0],[-1.225,.046,.041],[-1.14,.077,.064],[-1,.107,.093],[-.88,.13,.115],[-.69,.147,.136],
    [-.49,.156,.142],[-.32,.151,.139],[-.17,.138,.124],[-.064,.137,.121],[-.044,.145,.126],[-.034,.122,.103]],64);
 mantle.name='mantle';
 const colors=mantle.geometry.attributes.color;
 for(let i=0;i<colors.count;i++){
   const a=i/64*Math.PI*2;
   const pigment=.96+.072*Math.sin(i*3.47)+.06*Math.cos(10*a+i*.1);
   const c=new T.Color('#923c31').lerp(new T.Color('#d58170'),.39-.38*Math.cos(a));
   colors.setXYZ(i,...c.multiplyScalar(pigment).toArray());
 }
 ell(root,flesh,[0,-.005,.019],[.119,.112,.186]);
 ell(root,flesh,[0,0,.126],[.128,.124,.081]);
 ell(root,rim,[0,-.09,.018],[.04,.042,.116]).rotation.x=.22;
 for(const s of [-1,1]){
   ell(root,rim,[s*.095,.017,.067],[.065,.075,.082]);
   ell(root,eye,[s*.128,.015,.071],[.041,.058,.064]);
   ell(root,ivory,[s*.165,.032,.08],[.006,.01,.009]);
   // Rounded posterior fins, flexing progressively away from the mantle.
   const wing=taperedSkin(root,mat('#b4665b',{side:T.DoubleSide,roughness:.45}),(u,a,t,q)=>{
     const width=.207*Math.pow(Math.sin(Math.PI*u),.63)*(1.12-.37*u);
     const v=(1+Math.cos(a))*.5;
     return [s*(.03+.059*u+width*v),.014+width*(.11*v+.07*Math.sin(a)+.38*v*v*q*Math.sin(3.7*t+u*2)), -1.235+.438*u];
   },34,26);
   wing.mesh.name='posterior-fin';
   upd.push(wing.sample);
 }
 const lip=new T.TorusGeometry(1,.24,5,9);
 for(let i=0;i<10;i++){
   const long=i>=8;
   const angle=(long?(i===8?7:8):i===7?9:i)*Math.PI/5;
   const length=long?2.86:.92+.055*Math.cos(i*1.77);
   const pos=(u,t,q)=>{
     const a=angle+.105*u*Math.sin(3*t-6*u+i*.57);
     const d=long?.112+.59*u:.108+.21*u+.032*u*Math.sin(2*t+i);
     return [d*Math.cos(a)+.049*u*u*Math.sin(2.5*t-6*u),
       d*Math.sin(a)+.127*q*u*u*Math.sin(3.3*t-7*u+i*.3),.137+length*u];
   };
   const radius=u=>long?.013+.009*(1-u)+.024*Math.exp(-((u-.937)**2)/.0016)-.014*u**78:.003+.029*(1-u)**.77;
   const tube=taperedSkin(root,flesh,(u,a,t,q)=>{
     const [x,y,z]=pos(u,t,q),r=radius(u);
     return [x+r*Math.cos(a),y+r*Math.sin(a),z];
   },long?96:36,16);
   tube.mesh.name=long?'feeding-tentacle':'short-arm';
   const cups=[];
   for(let j=0;j<(long?24:16);j++){
     const u=long?.889+.004*j:.12+.047*j;
     const size=radius(u)*.27;
     const ring=make(root,lip,rim,[0,0,0],[size,size,size]);
     cups.push({ring,u,a:angle+Math.PI+(j%2?-.34:.34)});
   }
   upd.push((t,q)=>{
     tube.sample(t,q);
     for(const {ring,u,a} of cups){
       const [x,y,z]=pos(u,t,q),r=radius(u);
       const normal=new T.Vector3(Math.cos(a),Math.sin(a),0);
       ring.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),normal);
       ring.position.set(x,y,z).addScaledVector(normal,r);
     }
   });
 }
 upd.push((t,q)=>{
   const breath=1+.045*q*Math.sin(3.7*t);
   mantle.scale.set(breath,breath,1);
   root.rotation.y=.072*Math.sin(t*2);
 });
 for(const fn of upd)fn(0,0);
}
function livingGiantSquid(d,g,upd){
 const stout=d.variant==='colossal';
 const root=joint(g), flesh=mat('#a36768',{roughness:.62,side:T.DoubleSide}), skin=mat('#a56262',{roughness:.57,vertexColors:true,side:T.DoubleSide}), thin=mat('#98636d',{roughness:.63,side:T.DoubleSide,transparent:true,opacity:.86});
 spindle(root,skin,stout?[[-1.03,0,0],[-.862,.224,.201],[-.637,.326,.298],[-.396,.399,.328],[-.168,.404,.327],[-.007,.323,.281],[.123,.233,.221]]:[[-1.257,0,0],[-1.067,.164,.148],[-.79,.249,.212],[-.407,.310,.265],[-.193,.294,.238],[-.007,.257,.213],[.123,.208,.198]],40);
 ell(root,flesh,[0,-.011,.197],[.212,.193,.261]);
 for(const s of [-1,1]){
  ell(root,mat('#c48b84',{roughness:.53}),[s*.172,.043,.237],[.076,.098,.102]);ell(root,eye,[s*(stout?.221:.219),.042,.239],[stout?.069:.057,stout?.093:.073,stout?.088:.076]);
  ell(root,ivory,[s*.247,.064,.272],[.013,.016,.013]);
  const f=joint(root,s*(stout?.233:.172),.014,stout?-.615:-.785);if(stout)f.scale.set(1.38,1.27,1.13);
  staticWeb(f,thin,[[0,.026,.203],[s*.192,.029,.112],[s*.305,.031,-.158],[s*.267,.017,-.293],[s*.133,.003,-.398],[0,-.009,-.419]],[0,1,5,1,2,5,2,3,4,2,4,5]);
  line(f,flesh,[[0,.026,.203],[s*.192,.029,.112],[s*.305,.031,-.158],[s*.267,.017,-.293],[s*.133,.003,-.398]],.012,15);
  upd.push((t,q)=>{f.rotation.z=s*.20*Math.sin(t*3.7)*q;});
 }
 for(let i=0;i<10;i++){
  const A=i>=8?3.74+(i-8)*1.43:2*Math.PI*i/8, long=i>=8,len=long?(stout?1.11:1.75):stout?.73:.630;
  const f=(u,t,q)=>[(.139+(long?.24:.17)*u)*Math.cos(A)+.048*u*Math.sin(t*3.8+i+u*4),(.135+u*.23)*Math.sin(A)+.08*q*u*Math.sin(t*3.52+u*5.1+i*.42),.356+len*u-(long?.13:.065)*u*u];
  const a=taperedSkin(root,flesh,(u,ang,t,q)=>{const x=f(u,t,q),r=.002+(long?(stout?.038:.028):(stout?.057:.047))*(1-u)**.64;return[x[0]+r*Math.cos(ang),x[1]+r*Math.sin(ang),x[2]];},32,12);
  const knobs=[];
  if(long){
   const club=ell(root,flesh,[0,0,0],[.043,.056,.148]);knobs.push([club,.965]);
   for(let j=0;j<11;j++){const cup=ell(root,mat('#b6172c',{roughness:.63}),[0,0,0],[.013,.009,.012]);knobs.push([cup,.881+.01*j,j%2?-.021:.020]);}if(stout)for(let j=0;j<10;j++){const hooks=make(root,new T.TorusGeometry(.019,.005,5,9,Math.PI*1.28),ivory);hooks.rotation.y=(j%2)*1.37;knobs.push([hooks,.888+.01*j,j%2?-.025:.024]);}
  }else for(let j=0;j<6;j++)knobs.push([ell(root,thin,[0,0,0],[.018,.013,.017]),.23+.118*j,-.017]);
  upd.push((t,q)=>{
   a.sample(t,q);for(const [obj,u,dx] of knobs){const p=f(u,t,q);obj.position.set(p[0]+(dx??0),p[1]+(dx===undefined?0:-.036),p[2]);}
  });
 }
 upd.push((t,q)=>{root.rotation.z=.048*Math.sin(t*3.1);});
}
function livingStreamFish(d,g,upd) {
 const f=d.variant,tiger=f==='tiger',hammer=f==='hammer',sail=f==='sail',shark=tiger||hammer;
 const r=joint(g), w=tiger?.292:hammer?.226:sail?.180:.22,h=tiger?.259:hammer?.225:sail?.210:.247;
 const model=mat('#e4dfcc',{vertexColors:true,side:T.DoubleSide,roughness:.55}), fins=mat(shark?'#70818a':sail?'#516b8b':'#526b80',{side:T.DoubleSide,roughness:.62});
 const membrane=mat(sail?'#3765a1':'#6496a6',{side:T.DoubleSide,transparent:true,opacity:.79,roughness:.60});
 const marks=mat('#303940'), face=mat(tiger?'#748187':'#647589');
 const fin=joint(r,0,0,.210);
 let endpoints=[[-1.26,0,0],[-1.09,w*.18,h*.22],[-.86,w*.27,h*.33],[-.66,w*.51,h*.58],[-.42,w*.79,h*.86],[-.19,w*.95,h*.96],[.09,w,h],[.34,w*.95,h*.92],[.60,w*.87,h*.78],[.80,w*.69,h*.54,.018],[.97,w*.44,h*.33,.034],[1.04,0,0,.047]];
 if(tiger)endpoints=endpoints.slice(0,-3).concat([[.74,w*.88,h*.67,.011],[.89,w*.71,h*.44,.031],[.99,w*.42,h*.27,.028],[1.035,0,0,.025]]);
 if(hammer)endpoints=endpoints.slice(0,-2).concat([[.86,w*.60,h*.43,.042],[1.013,.045,.047,.047]]);
 const pts=[];
 for(let j=0;j<endpoints.length-1;j++){
  const a=endpoints[j],b=endpoints[j+1];
  for(let i=0;i<4;i++){
   pts.push(Array.from({length:4},(_,k)=>(a[k]??0)*(1-i/4)+(b[k]??0)*i/4));
  }
 }
 pts.push(endpoints.at(-1));const surface=spindle(r,model,pts,48);
 const p=surface.geometry.attributes.position,c=surface.geometry.attributes.color;
 const lower=new T.Color(shark?'#e4d9bc':'#ccdbdc'),dorsum=new T.Color(tiger?'#6a7979':hammer?'#758787':'#295673'), bars=new T.Color('#485651'), col=new T.Color();
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  col.lerpColors(lower,dorsum,Math.max(0,Math.min(1,.54+y*3.6)));
  if(tiger&&y>-.052&&z<.46&&z>-.91){
   const rag=.041*Math.sin(y*42)+.030*Math.sin(y*79+z*14);const gate=Math.sin((z+2*y+rag)*36);
   if(gate>.54)col.lerp(bars,Math.min(.84,(y+.085)*3.9));
  }
  c.setXYZ(i,col.r,col.g,col.b);
 }
 c.needsUpdate=true;
 if(hammer){
  for(const s of [-1,1]){
   const t=joint(r,s*.010,.041,.815);
   // Bilateral head is a continuous broad blade, not a floating capsule.
   staticWeb(t,face,[[0,-.052,-.09],[s*.34,-.025,-.126],[s*.491,-.019,-.052],[s*.508,.016,.108],[s*.371,.035,.193],[s*.092,.046,.202],[0,.039,.19],[s*.27,.062,.064]],
   [0,1,7,1,2,7,2,3,7,3,4,7,4,5,7,5,6,7,6,0,7,0,6,1,1,6,2,2,6,5,2,5,3,3,5,4]);
   ell(t,eye,[s*.494,.013,.089],[.027,.035,.029]);ell(t,ivory,[s*.514,.028,.102],[.007,.009,.007]);
   line(t,marks,[[s*.147,.015,.207],[s*.236,.015,.199],[s*.292,.019,.193]],.006,12);
  }
 } else for(const s of [-1,1]){
  ell(r,eye,[s*w*.694,h*.24,.737],[.023,.028,.032]);ell(r,ivory,[s*w*.771,h*.29,.749],[.006,.008,.007]);
 }
 if(!shark){
  spindle(r,mat(sail?'#51738d':'#557f91',{side:T.DoubleSide}),[[.787,.095,.051,.023],[1.051,sail?.054:.075,.038,.041],[1.209,sail?.036:.062,sail?.031:.016,.049],[1.57,sail?.019:.032,sail?.019:.014,.047],[sail?1.689:1.946,.001,.001,.041]],25);
  if(sail)for(const s of [-1,1]){
   const v=joint(r,s*.080,-.123,.31);line(v,fins,[[0,0,0],[s*.027,-.063,-.24],[s*.073,-.075,-.435],[s*.079,-.071,-.659]],.009,20);
   for(let j=0;j<9;j++)ell(r,mat('#5e89ae',{roughness:.57}),[s*.146,-.018,.36-j*.075],[.019,.022,.012]);
   upd.push((t,q)=>{v.rotation.z=s*.11*Math.sin(t*3.1)*q;});
  }
 }
 for(const s of [-1,1]){
  const z=shark?.795:.833;
  line(r,marks,[[s*w*.077,-h*.29,z+.198],[s*w*.438,-h*.38,z+.089],[s*w*.68,-h*.30,z-.039]],.011,13);
  if(shark)for(let i=0;i<5;i++){
   const z=.36-i*.042;line(r,marks,[[s*w*.792,h*.296,z],[s*w*.968,h*.043,z+.014],[s*w*.867,-h*.42,z+.035]],.009,13);
  }
  const f0=joint(r,s*w*.722,-h*.41,.29);
  staticWeb(f0,fins,[[0,.002,.125],[s*.233,-.051,.051],[s*(shark?.551:.333),-.134,-.191],[s*.311,-.098,-.293],[s*.16,-.036,-.292],[0,-.005,-.204]],[0,1,5,1,4,5,1,2,3,1,3,4]);
  upd.push((t,q)=>{f0.rotation.z=s*.12*Math.sin(t*4.3)*q;});
 }
 if(sail){
  const base=[[0,.151],[.019,.237],[-.069,.465],[-.125,.622],[-.266,.735],[-.416,.754],[-.557,.707],[-.674,.622],[-.763,.494],[-.834,.375],[-.916,.174],[-1.062,.047]];
  const web=panel(fin,membrane,base.concat([[-.995,.035],[-.672,.106],[-.30,.176],[-.106,.159]]));web.rotation.y=-Math.PI/2;
  for(let i=2;i<=10;i++){
   const [z,y]=base[i];line(fin,mat('#698cb5',{side:T.DoubleSide,roughness:.70}),[[.008,.155+i*.001,z+.079],[.010,y*.68,z+.037],[0,y,z]],.0060,12);
  }
  upd.push((t,q,act)=>{fin.scale.y=(act==='attack_surge'?.88:.66)+.19*Math.sin(t*2.97);});
 }else{
 const a=panel(r,fins,[[-.101,.17],[-.156,hammer?.91:shark?.64:.454],[-.323,hammer?.72:.465],[-.41,.33],[-.593,.177],[-.699,.152]]);a.rotation.y=Math.PI/2;
 panel(r,fins,[[-.733,.077],[-.799,.219],[-.908,.172],[-1.031,.082]]).rotation.y=Math.PI/2;
 }
 const t=joint(r,0,0,-1.148);
 const blade=shark?[[.078,.022],[-.123,.124],[-.377,.415],[-.522,.448],[-.387,.089],[-.284,-.040],[-.349,-.243],[-.321,-.341],[-.234,-.223],[-.043,-.091],[.07,-.045]]:[[.068,.023],[-.115,.113],[-.378,.413],[-.481,.568],[-.439,.329],[-.327,.091],[-.204,.007],[-.341,-.173],[-.442,-.449],[-.442,-.508],[-.302,-.308],[-.078,-.107],[.065,-.032]];
 panel(t,fins,blade).rotation.y=-Math.PI/2;
 upd.push((x,q)=>{t.rotation.y=.37*q*Math.sin(x*(shark?3.25:5.33));r.rotation.z=.06*Math.sin(x*(shark?2.35:3.11));});
}
function livingBarracuda(d,g,upd){
 const r=joint(g),skin=mat('#bdd2c5',{side:T.DoubleSide,vertexColors:true,roughness:.48}),fin=mat('#658482',{side:T.DoubleSide,roughness:.64}), lip=mat('#8da29b'), dark=mat('#3a4950'), pale=mat('#eff0d8');
 const P=spindle(r,skin,[[-1.34,0,0],[-1.17,.072,.069],[-.93,.158,.143],[-.67,.189,.166],[-.39,.20,.18],[-.16,.219,.205],[.15,.219,.204],[.41,.223,.194],[.66,.198,.150],[.897,.168,.091,.036],[1.08,.128,.056,.030],[1.236,.002,.003,.014]],42);
 const mandible=joint(r,0,-.076,.558);
 spindle(mandible,mat('#a2b0a4',{vertexColors:true,side:T.DoubleSide}),[[-.13,.103,.054],[.13,.158,.052],[.402,.126,.048],[.626,.085,.036],[.745,.004,.006]],30);
 ell(mandible,dark,[0,.010,.442],[.117,.032,.280]);
 for(const s of [-1,1]){
  ell(r,eye,[s*.157,.076,.826],[.037,.049,.044]);
  ell(r,pale,[s*.177,.102,.836],[.011,.014,.009]);
  for(let i=0;i<9;i++){
   const a=.099+i*.004,x=s*a,z=.669-i*.054;
   tooth(mandible,x,.050,z,.052+i%2*.019,false).rotation.x=-.23;
   tooth(r,x*.955,.005,z+.533,.053+i%3*.009,true).rotation.y=s*.21;
  }
  for(let i=0;i<10;i++){
   const zz=.37-.154*i,q=Math.max(.59,1-.012*i*i), k=Math.sin(i*2.1);
   line(r,marksOnce(),[[s*.119*q,.134*q,zz+.07],[s*.198*q,.078*q,zz-.002],[s*.201*q,-.023*q,zz-.027],[s*.201*q,-.066*q,zz+.073*k]],.014,13);
  }
  const p=joint(r,s*.146,-.069,.47);
  panel(p,fin,[[0,.04],[s*.285,-.057],[s*.221,-.207],[s*.05,-.21]]).rotation.x=Math.PI*.36;
  upd.push((t,q)=>{p.rotation.z=s*.13*q*Math.sin(t*4.77);});
 }
 panel(r,fin,[[.045,.13],[.075,.372],[-.121,.322],[-.254,.242],[-.330,.137]]).rotation.y=-Math.PI/2;
 panel(r,fin,[[-.72,.095],[-.735,.264],[-.899,.214],[-.99,.08]]).rotation.y=-Math.PI/2;
 panel(r,fin,[[-.67,-.09],[-.724,-.244],[-.894,-.20],[-.994,-.076]]).rotation.y=-Math.PI/2;
 const e=tail(r,fin,-1.220,.265,.381);
 upd.push((t,q,act)=>{mandible.rotation.x=-(act==='attack_surge'?.34:.105)+.056*Math.sin(t*3.76);e.rotation.y=.42*q*Math.sin(t*6.1);r.rotation.z=.034*Math.sin(t*2.11);});
}
const stripeInk=mat('#556c68',{roughness:.73});
const marksOnce=()=>stripeInk;
function livingBlueRings(d,g,upd){
 const r=joint(g),body=mat('#b48f6c',{roughness:.7,side:T.DoubleSide}),armskin=mat('#bd996e',{roughness:.61,side:T.DoubleSide}), blue=mat('#61bad7',{emissive:'#277dae',emissiveIntensity:.57}), brown=mat('#65516b',{roughness:.70}), cupMat=mat('#a48270',{roughness:.81});
 ell(r,body,[0,.132,-.465],[.269,.234,.495]);ell(r,body,[0,.013,.021],[.216,.181,.234]);
 const t=2*Math.PI;
 for(let i=0;i<22;i++){
  const a=i*2.3999632,z=-.849+i*.030,b=(1-((z+.465)/.495)**2)**.5;
  const x=Math.cos(a)*b*.275,y=.132+Math.sin(a)*b*.240;
  const k=.037+.011*Math.sin(i*3.5);
  const under=ring(r,brown,k,[x,y,z]);const glow=ring(r,blue,k*.79,[x,y,z]);glow.position.add(new T.Vector3(Math.cos(a),Math.sin(a),Math.sin(i*.79)*.25).normalize().multiplyScalar(.006));
  const norm=new T.Vector3(Math.cos(a),Math.sin(a),Math.sin(i*.79)*.25).normalize();
  under.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),norm);glow.quaternion.copy(under.quaternion);
 }
 for(const s of [-1,1]){
  ell(r,body,[s*.169,.069,.087],[.074,.061,.066]);ell(r,eye,[s*.213,.078,.112],[.041,.034,.032]);
  ell(r,ivory,[s*.244,.093,.132],[.013,.011,.009]);
 }
 for(let i=0;i<8;i++){
  const a=t*i/8,A=Math.cos(a),B=Math.sin(a),len=.67+.13*Math.sin(i*2.13);
  function fp(u,t,q){
   const f=(u+.07)*.55,w=(u*u*.26)*Math.sin(t*4.1+i*1.7+u*5)*q;
   return [A*f+B*w,B*f*.56+A*w*.54-.12*u,.19+u*len-.28*u*u*Math.sin(a)**2];
  }
  const arm=taperedSkin(r,armskin,(u,x,t,q)=>{
   const p=fp(u,t,q),v=.004+.047*(1-u)**.73;return[p[0]+v*Math.cos(x),p[1]+v*Math.sin(x),p[2]];
  },26,11);
  const bits=[];
  for(let j=0;j<9;j++){
   const u=.166+.077*j;
   for(const n of [-1,1])bits.push([ring(r,cupMat,.011-.004*u,[0,0,0],Math.PI/2),u,n*.015,-.041]);
   if(j%3===0)bits.push([ring(r,blue,.025-.012*u,[0,0,0],Math.PI/2),u,0,.031]);
  }
  upd.push((t,q)=>{arm.sample(t,q);for(const [o,u,x,y] of bits){const p=fp(u,t,q);o.position.set(p[0]+x,p[1]+y*(1-u*.55),p[2]);}});
 }
}
function livingMantis(d,g,upd){
 const r=joint(g),base=mat('#748e75',{roughness:.60,side:T.DoubleSide}), shell=mat('#668f89',{roughness:.58,side:T.DoubleSide}), seam=mat('#a46b5a',{roughness:.72,side:T.DoubleSide}), claws=mat('#929973',{roughness:.60}), leg=mat('#ac7364'), pupil=mat('#644752',{roughness:.30});
 spindle(r,shell,[[-.82,0,0],[-.71,.104,.075],[-.55,.18,.129],[-.32,.213,.159],[-.03,.218,.175],[.16,.202,.187],[.38,.215,.146],[.52,.159,.102],[.601,0,0]],29);
 for(let i=0;i<7;i++){
  const z=.190-i*.127, w=.200-.012*i;
  const plate=make(r,new T.SphereGeometry(1,24,13,0,Math.PI*2,0,Math.PI/2),i%2===0?shell:base,[0,.09,z],[w,.135,.126]);
  for(const s of [-1,1])line(r,seam,[[s*w*.50,.198,z-.043],[s*w*.89,.146,z-.073],[s*w*.91,.080,z-.063]],.011,10);
 }
 const tail=joint(r,0,0,-.686);
 for(const s of [-1,1]){
  panel(tail,seam,[[0,0],[s*.198,-.044],[s*.283,-.186],[s*.205,-.29],[s*.101,-.23],[0,-.164]]).rotation.x=Math.PI/2;
  const e=joint(r,s*.120,.081,.461);
  line(e,base,[[0,0,0],[s*.024,.052,.086],[s*.062,.121,.132]],.033,12);
  ell(e,pupil,[s*.062,.122,.138],[.051,.066,.068]);
  for(let i=-1;i<=1;i++)line(e,claws,[[s*.103,.115+i*.016,.116],[s*.107,.118+i*.016,.139],[s*.102,.117+i*.016,.161]],.0045,8);
  const c=joint(r,s*.175,-.049,.399);
  line(c,leg,[[0,0,0],[s*.118,.015,.012],[s*.169,-.014,.155]],.051,14);
  const arm=joint(c,s*.170,-.013,.155);
  ell(arm,claws,[s*.006,-.009,.075],[.071,.072,.128]);
  line(arm,seam,[[s*.011,-.009,.146],[s*.075,.028,.207],[s*.062,.040,.302],[s*.019,.037,.318]],.039,16);
  line(r,leg,[[s*.085,.021,.521],[s*.169,.029,.656],[s*.241,.075,.801]],.011,18);
  for(let i=0;i<5;i++){
   const z=.25-i*.162,j=joint(r,s*.150,-.035,z);
   line(j,leg,[[0,0,0],[s*.046,-.064,.009],[s*.102,-.145,-.056],[s*.127,-.162,-.103]],.023,10);
   upd.push((t,q)=>{j.rotation.x=.24*Math.sin(t*5.73+s*.48+i*.61)*q;});
  }
  upd.push((t,q,act)=>{e.rotation.y=s*.19*Math.sin(t*3.36);c.rotation.y=s*.16*q*Math.sin(t*2.93);arm.rotation.x=(act==='attack_surge'?.47:.16)*Math.sin(t*4.4+s*.73);});
 }
 upd.push((t,q)=>{tail.rotation.x=.16*q*Math.sin(t*5.11);});
}
function livingBoxJelly(d,g,upd){
 const jelly=joint(g), transparent=mat('#a5c8ce',{transparent:true,opacity:.38,depthWrite:false,side:T.DoubleSide,roughness:.23}), edge=mat('#c2cdca',{transparent:true,opacity:.51,depthWrite:false,side:T.DoubleSide,roughness:.38});
 const outer=taperedSkin(jelly,transparent,(u,a)=>{const q=.468- .284*u**3.4, power=.40+.32*u,k=.009;return[(Math.cos(a)<0?-1:1)*Math.abs(Math.cos(a))**power*q,.637*u,(Math.sin(a)<0?-1:1)*Math.abs(Math.sin(a))**power*q];},27,56);
 ell(jelly,transparent,[0,.642,0],[.207,.075,.198]);ell(jelly,edge,[0,.285,0],[.123,.154,.09]);
 for(const l of [-1,1])for(const k of [-1,1]){
  const cluster=joint(jelly,l*.367,-.005,k*.367);
  ell(cluster,edge,[0,.000,0],[.073,.06,.108]);
  line(jelly,edge,[[l*.367,.002,k*.367],[l*.383,.19,k*.365],[l*.337,.377,k*.330],[l*.225,.547,k*.208],[l*.090,.657,k*.086]],.014,19);
  for(let i=0;i<6;i++){
   const ang=i*.80,l0=.72+.23*(.5+.5*Math.sin(i*2.7+l*.73+k*.43)),nom=[.015*Math.cos(ang),-.022,.015*Math.sin(ang)];
   const b=taperedSkin(cluster,edge,(u,a,t,q)=>{
    let v=.013*(1-u)**.68+.002,u1=u*u*.21*Math.sin(t*3.02+u*8+i*.404)*q;
    return[nom[0]+l*.138*u+u1+v*Math.cos(a),nom[1]-l0*u,nom[2]+k*.092*u-u1*.62+v*Math.sin(a)];
   },23,10);
   upd.push((t,q)=>b.sample(t,q));
  }
 }
 upd.push((t,q)=>{let p=.071*Math.sin(t*4.3);jelly.scale.set(1+p,1-.78*p,1+p);jelly.rotation.y=.065*Math.sin(t*1.68);});
}
function livingStone(d,g,upd){
 const r=joint(g),stone=mat('#8c7159',{vertexColors:true,roughness:.90,side:T.DoubleSide}), wart=mat('#766454',{roughness:.87}), fine=mat('#84796a',{roughness:.84,side:T.DoubleSide}), marks=mat('#45382e');
 spindle(r,stone,[[-.89,0,0],[-.73,.062,.059],[-.54,.144,.101,-.05],[-.304,.289,.178,-.049],[-.067,.381,.226,-.054],[.188,.411,.284,-.025],[.327,.382,.304,.013],[.485,.299,.240,.037],[.63,.218,.156,.033],[.725,0,.006,-.005]],43);
 const m=joint(r,0,-.063,.390);
 ell(m,marks,[0,.026,.139],[.212,.068,.188]);ell(m,wart,[0,-.035,.105],[.223,.072,.175]);
 for(let i=0;i<13;i++){
  const z=.416-i*.071,h=.116+.084*Math.sin((i+1)*Math.PI/14);
  const cone=tooth(r,.012*Math.sin(i*3.1),.249-.0085*(i**1.34),z,h,false);cone.material=fine;cone.rotation.x=-.38-.16*Math.sin(i*.51);
  const v=ell(r,wart,[.052*Math.sin(i*2.7),.233-.008*(i**1.32),z],[.081,.048,.039]);v.rotation.z=i*.39;
 }
 for(const s of [-1,1]){
  const e=ell(r,wart,[s*.173,.208,.518],[.088,.070,.071]);e.rotation.z=s*.35;
  ell(r,eye,[s*.208,.237,.538],[.028,.026,.026]);
  const f=joint(r,s*.290,-.133,.134);
  staticWeb(f,fine,[[0,0,.057],[s*.195,-.009,.072],[s*.363,.012,-.051],[s*.398,-.041,-.192],[s*.274,-.063,-.289],[s*.075,-.063,-.253],[0,-.012,-.126]],[0,1,6,1,5,6,1,2,5,2,3,4,2,4,5]);
  for(let i=0;i<8;i++)line(f,wart,[[0,0,.021],[s*.168,-.007,-.008-i*.014],[s*(.333-.011*i),-.017-i*.008,-.043-i*.033]],.011,10);
  for(let i=0;i<19;i++){
   const a=i*2.399,zz=.45-i*.046,w=.251+.071*Math.sin(i*.182),y=Math.cos(a)*.140;
   ell(r,i%3===0?fine:wart,[s*w*.93,y,zz],[.067,.062,.045]);
  }
  upd.push((t,q)=>{f.rotation.z=s*.15*q*Math.sin(t*3.7);});
 }
 const e=joint(r,0,0,-.791);panel(e,fine,[[.035,0],[-.131,.092],[-.242,.058],[-.266,0],[-.227,-.09],[-.066,-.049]]).rotation.y=-Math.PI/2;
 upd.push((t,q)=>{m.rotation.x=-.075-.09*q*Math.sin(t*2.17);e.rotation.y=.21*q*Math.sin(t*2.88);});
}
function livingMoray(d,g,upd){
 const r=joint(g),skin=mat('#80764e',{side:T.DoubleSide,roughness:.66}), shade=mat('#665b3b',{roughness:.63,side:T.DoubleSide}), patch=mat('#a69564',{roughness:.67}), dark=mat('#4b422e',{roughness:.67}), mouth=joint(r,0,-.046,.171);
 const bend=(u,t,q)=>[u*u*(.185+.31*q)*Math.sin(t*4.7-u*10.9),u*.047*Math.sin(t*2.62-u*6.1)];
 const length=2.12,h=.172,w=.171;
 const curve=taperedSkin(r,skin,(u,a,t,q)=>{
  const [x,y]=bend(u,t,q),s=.009+.991*(1-u)**.73;
  return[x+Math.sin(a)*w*s,y+Math.cos(a)*h*s,.173-length*u];
 },56,26);
 const curtain=taperedSkin(r,shade,(u,a,t,q)=>{
  const x=.054+u*.925, [bx,by]=bend(x,t,q),s=.009+.991*(1-x)**.76, h0=.15+.08*Math.sin(u*Math.PI);
  return [bx+.010*Math.sin(a)*s,by+(.07+h0*.47+.102*Math.cos(a))*s,.173-length*x];
 },55,12);
 spindle(r,mat('#8b8054',{vertexColors:true,side:T.DoubleSide}),[[-.131,.096,.101],[-.006,.147,.165],[.173,.167,.182],[.332,.142,.141,.031],[.468,.122,.108,.040],[.573,.086,.069,.036],[.614,0,0,.031]],34);
 ell(r,ink,[0,-.027,.430],[.135,.049,.164]);ell(mouth,shade,[0,-.061,.139],[.134,.040,.247]);
 for(const s of [-1,1]){
  ell(r,eye,[s*.121,.072,.463],[.026,.028,.031]);ell(r,ivory,[s*.14,.083,.469],[.006,.007,.005]);
  line(r,shade,[[s*.089,.054,.526],[s*.113,.069,.557],[s*.139,.063,.574]],.018,10);
  ell(r,dark,[s*.153,-.048,.187],[.010,.024,.017]);
  for(let i=0;i<8;i++){
   const x=s*(.041+i*.008),z=.380-.029*i;
   tooth(mouth,x,-.025,z,.029+.041*(1-i/9),false).rotation.x=.17;tooth(r,x,.016,z+.129,.026+.041*(1-i/9),true);
  }
 }
 const mottles=[];
 for(let i=0;i<66;i++){
  const a=i*2.399,u=.030+.875*i/67,q=.023+.021*Math.sin(i*11.7);
  const k=ell(r,i%4===0?dark:patch,[0,0,0],[.013,.018+q*.29,.021+q*.39]);k.rotation.y=.61*Math.sin(i*6.1);mottles.push([k,a,u]);
 }
 upd.push((t,q,act)=>{
  curve.sample(t,q);curtain.sample(t,q);mouth.rotation.x=-(act==='attack_surge'?.41:.215)+.105*Math.sin(t*2.57);
  for(const [k,a,u] of mottles){const [x,y]=bend(u,t,q),s=.009+.991*(1-u)**.73;k.position.set(x+Math.sin(a)*w*s*.97,y+Math.cos(a)*h*s*.97,.173-length*u);k.rotation.z=-a;}
 });
}
export function buildLivingDraft(d){
 if(d.id==='SV021')return whiteShark();
 const group=new T.Group(),updates=[],skin=mat(d.color),fin=mat(d.accent,{side:T.DoubleSide});
 if(d.qaRevision==='dec20-body-v2'){
 const hi={fang:livingFang,barreleye:livingBarrel,dragon:livingContinuousEel,gulper:livingContinuousEel,vampire:veiledSwimmer,glass:glassSquid,dumbo:veiledSwimmer,blob:demersalFish,tube:livingRiftia,isopod:livingIsopod,snailfish:demersalFish,goblin:livingGoblin,frilled:livingFrill,crown:livingCoronates,atolla:livingCoronates,yeti:livingYeti,snail:livingScaledSnail,orca:livingWhales,sperm:livingWhales,giantsquid:(_,g,u)=>architeuthis(g,u),colossal:livingGiantSquid,tiger:livingStreamFish,hammer:livingStreamFish,sword:livingStreamFish,sail:livingStreamFish,barracuda:livingBarracuda,rings:livingBlueRings,mantis:livingMantis,boxjelly:livingBoxJelly,stone:livingStone,moray:livingMoray}[d.variant];
 if(!hi)throw Error('Missing QA builder '+d.variant);hi(d,group,updates);
 }else switch(d.family){
 case 'fish':bodyFish(d,group,skin,fin,updates);break;
 case 'eel':serpentine(d,group,skin,fin,updates);break;
 case 'cephalopod':cephalopod(d,group,skin,fin,updates);break;
 case 'jelly':medusa(d,group,skin,fin,updates);break;
 case 'benthic':benthic(d,group,skin,fin,updates);break;
 default:throw new Error('Unsupported living draft '+d.family);
 }
 return {group,update(t,act='cruise'){const q=act==='attack_surge'?1:act==='idle_swim'?.35:.65;for(const f of updates)f(t,q,act);group.rotation.z=.023*Math.sin(t*1.7);}};
}
