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
 const rock=mat('#454444',{flatShading:true}),ash=mat('#716657',{flatShading:true});
 const tube=mat('#ffffff',{vertexColors:true,roughness:.81}),lip=mat('#dbc7ab');
 const crimson=mat('#ab2935',{roughness:.53}),rose=mat('#d14e52'),deep=mat('#7a2428');
 make(g,new T.DodecahedronGeometry(1,1),rock,[0,-.045,0],[.47,.104,.447]);
 for(let i=0;i<44;i++){
  const a=2.4*i,r=.424*Math.sqrt(i/44),w=.075+.076*Math.sin(i*7)**2;
  const stone=make(g,new T.IcosahedronGeometry(1,1),i%4?rock:ash,[r*Math.cos(a),-.02,r*Math.sin(a)],[w,.061+w*.4,w]);
  stone.rotation.set(.3*Math.sin(a),a,.5*Math.cos(a));
 }
 for(let i=0;i<23;i++){
  const a=i*2.399963,r=.333*Math.sqrt(i/22),x=r*Math.cos(a),z=r*Math.sin(a);
  const h=(i>13?.23:.77)+.49*Math.sin(i*3.87+1.2)**2;
  const rad=(i>13?.013:.024)+.009*Math.sin(i*1.25)**2;
  const root=joint(g,x,0,z);root.name='vent-base';
  const axis=u=>[.146*u*u+x*.65*u,h*u,z*.66*u-.045*u*u];
  const shaft=taperedSkin(root,tube,(v,b)=>{
   const u=1-v,[X,Y,Z]=axis(u),w=rad*(.86+.14*u+.03*Math.sin(i+u*95));
   return [X+Math.cos(b)*w,Y,Z+Math.sin(b)*w];
  },60,14).mesh;
  shaft.name='riftia-tube';
  const colors=[];
  for(let j=0;j<61*14;j++){
   const f=Math.floor(j/14)/60,c=.87-.57*f+.043*Math.sin(89*f+i)+.023*Math.cos(j*13);
   colors.push(c,c*(.88-.22*f),c*(.74-.39*f));
  }
  shaft.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const cuff=joint(root,...axis(1));ring(cuff,lip,rad,[0,0,0],Math.PI/2);
  ell(cuff,deep,[0,-.002,0],[rad,.005,rad]);
  const crown=joint(cuff);crown.name='red-plume';cuff.rotation.y=-a+.25;
  // Branchial plume folded along a central ridge.
  const spine=u=>[rad*(u*.39+5.2*u*u),rad*(9.91*u-4.71*u*u),0];
  const point=(u,s)=>{const p=spine(u),w=rad*Math.sin(Math.PI*u)**.63;return [p[0]+.55*w,p[1]-1.28*w,s*w*1.34];};
  line(crown,rose,Array.from({length:11},(_,i)=>spine(i/10)),rad*.136,16);
  for(const s of [-1,1]){
   const v=[],idx=[];
   for(let j=0;j<=24;j++){
    const u=j/24,p=spine(u),q=point(u,s),k=j*2;
    v.push(p,q);
    if(j)idx.push(k-2,k-1,k,k-1,k+1,k);
    if(j&&j<24&&j%2===0)line(crown,j%6?crimson:rose,[p,[q[0],p[1]-.17*rad,q[2]*.71],q],rad*.133,3);
   }
   staticWeb(crown,mat('#a92436',{side:T.DoubleSide}),v,idx);
  }
  upd.push((t,q,act)=>{
   const pull=(act==='attack_surge'?.72:.21)*(.5-.5*Math.cos(t*2+i*.51));
   crown.scale.set(1-pull,1-pull,1-.52*pull);crown.rotation.z=.12*Math.sin(2.1*t+i);
  });
 }
}
function livingIsopod(d,g,upd){
 const armor=mat('#92808e',{roughness:.49,side:T.DoubleSide}),tergite=mat('#9e8995',{roughness:.57,side:T.DoubleSide});
 const seam=mat('#67565f'),edge=mat('#c6b9b1'),leg=mat('#937e80'),under=mat('#756067');
 const trunk=deepLoft(g,under,[[-1.01,0,0,.11],[-.89,.246,.077,.109],[-.65,.292,.113,.131],
  [-.44,.34,.153,.152],[-.18,.366,.163,.159],[.17,.367,.166,.163],[.45,.33,.161,.158],[.63,.26,.115,.119],[.76,0,0,.119]]);
 trunk.name='isopod-core';trunk.scale.set(.82,.75,1);trunk.position.y=.012;
 function plate(width,depth,height,z,i){
  const v=[],ind=[],L=9,P=30;
  for(let k=0;k<=L;k++)for(let j=0;j<=P;j++){
   const f=k/L,a=Math.PI*j/P,w=Math.cos(a),l=Math.sin(a);
   v.push([w*width*(1-.066*f),.064+height*l*(.967+.033*Math.sin(f*Math.PI))-.036*w*w*(1-f),
      z+(f-.5)*depth-w*w*(i<7?.066:.039)*(1-.62*f)]);
  }
  for(let k=0;k<L;k++)for(let j=0;j<P;j++){
   const a=k*(P+1)+j;ind.push(a,a+1,a+P+1,a+1,a+P+2,a+P+1);
  }
  const panel=staticWeb(g,i%3===0?tergite:armor,v,ind);panel.name=i<7?'pereonite':'pleonite';
  line(g,edge,v.slice(0,P+1),.006,32);
  line(g,seam,v.slice(0,P+1).map(([x,y,z])=>[x*.991,y-.005,z-.008]),.008,32);
  for(const start of [0,P])line(g,edge,Array.from({length:L+1},(_,j)=>v[start+j*(P+1)]),.006,10);
 }
 for(let i=0;i<7;i++)plate(.373+.065*Math.sin(.46*i),.178,.255+.056*Math.sin(.51*i),.52-.148*i,i);
 for(let i=0;i<5;i++)plate(.372-.014*i,.097,.229-.016*i,-.479-.063*i,7+i);
 ell(g,armor,[0,.118,-.859],[.299,.088,.234]);
 for(let j=-5;j<=5;j++){
  const x=j*.049,z=-.857-.208*Math.sqrt(1-(x/.299)**2);
  const tip=make(g,cone,tergite,[x,.113,z],[.024,.142-.008*Math.abs(j),.022]);tip.rotation.x=-Math.PI/2;
 }
 ell(g,tergite,[0,.151,.623],[.285,.16,.204]);
 const front=ell(g,armor,[0,.221,.66],[.286,.104,.184]);
 front.rotation.x=.14;
 for(const s of [-1,1]){
  const globe=ell(g,eye,[s*.228,.154,.728],[.046,.046,.066]);globe.rotation.y=s*.62;
  ell(g,leg,[s*.077,.089,.765],[.063,.065,.07]);
  const flag=joint(g,s*.118,.143,.759);flag.name='antenna';
  const pts=[[0,0,0],[s*.048,.01,.092],[s*.119,.032,.18],[s*.181,.041,.282],[s*.231,.067,.449],[s*.26,.049,.571]];
  for(let k=0;k<5;k++){
   const a=pts[k],b=pts[k+1],r=.021-k*.0036;
   line(flag,k>2?seam:leg,[a,a.map((v,i)=>(v+b[i])/2),b],r,6);
   ell(flag,edge,a,[r,r,r]);
  }
  line(g,leg,[[s*.051,.132,.774],[s*.057,.184,.924],[s*.136,.18,1.067]],.011,12);
  for(const i of [0,1]){
   const urop=ell(g,i?armor:tergite,[s*(.22+i*.076),.092-i*.028,-.88+i*.054],[.09,.03,.216]);urop.rotation.y=-s*(.33+.10*i);
  }
  for(let i=0;i<7;i++){
   const p=joint(g,s*.231,.079,.478-i*.145);p.name='walking-leg';
   const direction=i<3?1:-1;
   const end=joint(p,s*.124,-.055,direction*.037);
   line(p,leg,[[0,0,0],[s*.087,-.011,0],end.position.toArray()],.033,9);
   ell(end,seam,[0,0,0],[.033,.033,.032]);
   line(end,leg,[[0,0,0],[s*.044,-.078,direction*.025],[s*.08,-.125,direction*.085]],.022,9);
   const tip=line(end,seam,[[s*.08,-.125,direction*.085],[s*.073,-.143,direction*.11],[s*.044,-.153,direction*.135]],.011,8);
   tip.name='foot';
   upd.push((t,q)=>{
    const a=t*4.82+1.28*i+(s===1?Math.PI:0);
    p.rotation.y=s*.245*q*Math.sin(a);end.rotation.x=-direction*.39*q*Math.max(0,Math.cos(a));
   });
  }
  upd.push((t,q)=>{flag.rotation.y=s*.21*Math.sin(t*3.17+s*.36)*q;});
 }
}
// The caudal web and posterior fins sample the same wave in model coordinates as the spine.
function deepShark(d,g,upd){
 const long=d.variant==='frilled';
 const skin=mat(long?'#96796b':'#bf9296',{roughness:.52}),ventral=mat(long?'#917866':'#c69799');
 const web=mat(long?'#684f46':'#857d89',{side:T.DoubleSide,roughness:.57});
 const crease=mat(long?'#462e26':'#753e4a'),pale=mat(long?'#967468':'#c79096'),dark=mat('#3f2430');
 const body=joint(g),shaft=long?[
  [-1.6,0,0,.122],[-1.42,.016,.035,.11],[-1.22,.032,.045,.086],[-.94,.054,.061,.036],
  [-.70,.069,.071,0],[-.39,.094,.092,0],[.08,.106,.105,0],[.5,.124,.114,0],
  [.88,.123,.113,0],[1.026,.123,.116,0],[1.16,.117,.107,.006],[1.305,.111,.076,.036],
  [1.47,.091,.05,.047],[1.555,.058,.036,.041],[1.586,0,0,.032]
 ]:[
  [-1.6,0,0,.091],[-1.53,.012,.022,.09],[-1.4,.022,.044,.084],[-1.21,.031,.037,.068],
  [-.88,.051,.059,.042],[-.52,.063,.069,.002],[-.32,.082,.09,0],[.04,.102,.107,0],
  [.42,.128,.129,0],[.7,.146,.138,0],[.94,.142,.135,.004],[1.07,.113,.095,.033],
  [1.15,.098,.062,.054],[1.27,.08,.027,.077],[1.39,.062,.018,.077],[1.56,.018,.005,.07],[1.6,0,0,.069]
 ];
 const trunk=deepLoft(body,skin,shaft);
 trunk.name='shark-skin';
 const colors=[];
 for(let i=0;i<shaft.length*36;i++){
  const y=Math.cos(i%36*Math.PI/18),tone=.68-.28*y+.022*Math.sin(23*i);
  colors.push(tone,tone+.024,tone+.033);
 }
 skin.vertexColors=true;
 trunk.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const fin=(origin,edge)=>rayFin(body,web,origin,edge,long?'#775c50':'#96838a',.0016);
 const median=(z,y,pts)=>fin([0,y,z],pts.map(([dz,dy])=>[0,dy,dz]));
 if(long){
  median(-.92,.036,[[.17,.027],[-.25,.073],[-.68,.086],[-.45,-.06],[-.18,-.17],[-.02,-.136],[.14,-.032]]);
  median(-.53,.06,[[.19,.02],[-.05,.123],[-.21,.116],[-.184,.017],[-.09,-.01]]);
  median(-.53,-.059,[[.22,-.025],[-.01,-.131],[-.18,-.108],[-.16,-.026],[-.05,.012]]);
 }else{
  median(-.89,.017,[[.4,-.026],[-.46,.064],[-.69,.074],[-.628,.002],[-.51,.011],[-.17,-.104],[.095,-.189],[.28,-.109],[.4,-.044]]);
  for(const [z,y] of [[.30,.084],[-.35,.054]])median(z,y,[[.17,.022],[-.026,.106],[-.117,.101],[-.081,.051],[-.14,.02],[-.074,-.014]]);
  median(-.39,-.061,[[.16,-.014],[-.057,-.08],[-.15,-.074],[-.128,-.015],[-.064,.01]]);
 }
 const cheeks=joint(g,0,long?-.01:-.038,long?1.185:1.012);
 const lower=joint(cheeks),L=long?.385:.305,W=long?.096:.092;
 // A continuous throat joins both dental arches. The joint stays buried during protrusion.
 ell(cheeks,dark,[0,-.011,L*.34],[W,.052,L*.53]);
 for(const j of [-1,1]){
  const arch=j===1?cheeks:lower;
  deepLoft(arch,ventral,[[-.051,0,0,0],[0,W,.049,j*.014],[L*.4,W,.031,j*.046],[L*.78,.85*W,.019,j*.052],[L*.96,.5*W,.014,j*.05],[L,0,0,j*.048]]).name='tooth-bed';
  for(const s of [-1,1])for(let k=0;k<10;k++){
   const x=s*W*(.12+.655*Math.sin(k*.20)),z=L*(.967-.042*k);
   for(const a of long?[-1,0,1]:[0]){
    const len=(a===0?.033:.021)*(1-.021*k);
    const toothMesh=tooth(arch,x+a*.005,j*(.050-len*.40),z-.004*Math.abs(a),len,j>0);
    toothMesh.rotation.z=j*a*.29;toothMesh.name='cusp';
   }
  }
 }
 cheeks.name='dental-root';
 if(!long){
  const throat=ell(g,ventral,[0,-.057,.985],[.094,.069,.107]);
  upd.push((t,q,act)=>{
   const extension=(act==='attack_surge'?1:.43)*(.5-.5*Math.cos(t*3.25))**2;
   throat.scale.z=.107+.055*extension;throat.position.z=.985+.034*extension;
  });
 }
 for(const s of [-1,1]){
  const fold=staticWeb(cheeks,mat(long?'#876658':'#b77383',{side:T.DoubleSide}),
     [[s*W*.63,.035,.006],[s*W*.93,.04,L*.57],[s*W*.84,-.046,L*.55],[s*W*.71,-.04,.005]],[0,1,2,2,3,0]);
  upd.push((t,q,act)=>{
   const a=.047+.20*(act==='attack_surge'?1:.43)*(.5-.5*Math.cos(t*3.25))**2;
   const p=fold.geometry.attributes.position;
   p.setXYZ(2,s*W*.96,-.046*Math.cos(a)-L*.55*Math.sin(a),L*.55*Math.cos(a)-.046*Math.sin(a));
   p.needsUpdate=true;fold.geometry.computeVertexNormals();
  });
  const p=long?[s*.098,.056,1.42]:[s*.099,.065,1.13];
  ell(g,mat('#ae9481'),p,[.017,.021,.028]);
  ell(g,eye,[p[0]+s*.006,p[1],p[2]],[.016,.017,.021]);
  for(let i=0;i<(long?6:5);i++){
   const z=long?1.136-i*.037+.004*Math.cos(2*i):.939-i*.045,w=long?.12:.145,h=long?.11:.128;
   const pts=[[.73,.72,.012],[.97,.33,.008],[1,0,0],[.91,-.42,-.013],[.60,-.78,-.022],[.17,-.96,-.014]];
   if(long&&i===0)pts.push([0,-1,-.01]);
   const slit=line(g,crease,pts.map(([x,y,b])=>[s*x*w,h*y,z+b]),.008,14);slit.name='gill-slit';
   line(g,pale,pts.map(([x,y,b])=>[s*x*w*(long?1.047:1.015),h*y,z+b-.013+(long?.016*y:0)]),long?.014:.007,16);
  }
  const wing=fin([s*.081,-.042,long?.89:.669],[[0,-.01,.064],[s*.104,-.072,-.01],[s*.178,-.157,-.17],[s*.13,-.114,-.235],[s*.027,-.045,-.118],[0,0,-.111]]);
  fin([s*.052,-.049,long?-.073:.013],[[0,0,.12],[s*.074,-.054,.01],[s*.11,-.079,-.167],[s*.06,-.037,-.213],[0,0,-.139]]);
  upd.push((t,q)=>{wing.rotation.z=s*.11*q*Math.sin(t*2.7);});
 }
 const deforms=[];
 body.updateMatrixWorld(true);
 body.traverse(m=>{
  if(!m.isMesh)return;
  const local=m.matrixWorld.clone(),inv=local.clone().invert(),v=new T.Vector3();
  const a=m.geometry.attributes.position,rest=a.array.slice();
  if(!rest.some((n,i)=>i%3===2&&n+local.elements[14]<.72))return;
  deforms.push((t,q)=>{
   for(let i=0;i<a.count;i++){
    v.fromArray(rest,i*3).applyMatrix4(local);
    const u=Math.max(0,(.72-v.z)/2.32);
    v.x+=u*u*(long?.47:.32)*q*Math.sin(t*3.5-u*(long?8.8:4.7));
    v.applyMatrix4(inv);a.setXYZ(i,v.x,v.y,v.z);
   }
   a.needsUpdate=true;m.geometry.computeVertexNormals();m.geometry.computeBoundingBox();m.geometry.computeBoundingSphere();
  });
 });
 upd.push((t,q,act)=>{
  const pulse=(act==='attack_surge'?1:.43)*(.5-.5*Math.cos(t*3.25))**2;
  lower.rotation.x=.047+.20*pulse;
  if(!long){cheeks.position.z=1.012+.097*pulse;cheeks.position.y=-.038-.030*pulse;}
  for(const f of deforms)f(t,q);
 });
}
function helmetJelly(d,g,upd){
 const dome=joint(g),pulse=joint(dome);dome.name='helmet';
 const glass=(color,opacity)=>mat(color,{roughness:.31,transparent:true,opacity,depthWrite:false,side:T.DoubleSide});
 const rind=glass('#c08273',.37),lobe=glass('#a53938',.65),rim=glass('#ca7663',.68);
 const core=mat('#72252e',{roughness:.4}),red=mat('#9a3338',{roughness:.47});
 const curve=[[.003,.66],[.069,.656],[.152,.63],[.226,.58],[.31,.487],[.384,.413],[.415,.321],
  [.436,.273],[.435,.221],[.408,.18],[.389,.167],[.421,.145],[.45,.108],[.454,.057],[.44,.035],[.30,.057],[.001,.098]];
 make(pulse,new T.LatheGeometry(new T.SplineCurve(curve.reverse().map(p=>new T.Vector2(...p))).getPoints(56),80),rind).renderOrder=4;
 ell(pulse,core,[0,.292,0],[.235,.314,.235]);
 ell(pulse,red,[0,.104,0],[.345,.092,.345]);
 const band=make(pulse,new T.TorusGeometry(.397,.011,9,64),rim,[0,.164,0]);band.rotation.x=Math.PI/2;
 const arms=[],coral=mat('#c1534d',{roughness:.52});
 for(let i=0;i<16;i++){
  const a=(i+.5)*Math.PI/8,s=Math.sin(a),c=Math.cos(a);
  const flap=ell(pulse,lobe,[.42*c,.004,.42*s],[.058,.127,.081]);flap.rotation.y=-a;flap.rotation.z=.21;
  const ped=ell(pulse,red,[.367*c,.08,.367*s],[.042,.082,.066]);ped.rotation.y=-a;
  if(i%4===3)continue; // Four sensory positions, twelve tentacles.
  const length=.84+.24*Math.cos(i*2.15)**2;
  const arm=taperedSkin(pulse,coral,(u,b,t,q)=>{
   const r=.010+.023*(1-u)**1.68;
   const drift=.175*Math.sin(t*3.65-5*u+i*.413)*u*q;
   const dist=.403+.133*Math.sin(3.12*u)+drift+.058*u;
   return [c*dist-r*Math.sin(b),.058-length*u,s*dist+r*Math.cos(b)];
  },38,10);
  arm.mesh.name='helmet-tentacle';arms.push(arm);
 }
 for(let i=0;i<8;i++){
  const a=i*Math.PI*.25,s=Math.sin(a),c=Math.cos(a);
  line(pulse,rim,[[.134*c,.581,.134*s],[.237*c,.419,.237*s],[.30*c,.26,.30*s],[.33*c,.147,.33*s]],.01,16);
 }
 upd.push((t,q)=>{
  const k=.5-.5*Math.cos(4.66*t);
  pulse.scale.set(.925+.121*k,1.055-.104*k,.925+.121*k);
  dome.position.y=.047*Math.sin(t*4.66-.91);
  dome.rotation.x=.08*Math.sin(t*2.44);
  for(const arm of arms)arm.sample(t,q);
 });
}
function livingCoronates(d,g,upd){
 const dome=joint(g),bell=joint(dome);
 const gel=(color,opacity)=>mat(color,{transparent:true,opacity,depthWrite:false,side:T.DoubleSide,roughness:.38});
 const scarlet=gel('#b83924',.55),tissue=gel('#de6941',.53),rib=mat('#ab4128'),core=mat('#731c1e');
 const outline=[[.001,-.054],[.19,-.042],[.313,.014],[.437,.036],[.535,.02],[.53,.062],[.431,.135],
  [.343,.141],[.311,.117],[.306,.138],[.279,.189],[.211,.23],[.101,.257],[.001,.26]];
 make(bell,new T.LatheGeometry(new T.SplineCurve(outline.map(p=>new T.Vector2(...p))).getPoints(48),88),scarlet).renderOrder=3;
 ell(bell,core,[0,.048,0],[.276,.165,.276]);
 const ring=make(bell,new T.TorusGeometry(.296,.022,12,66),rib,[0,.117,0]);ring.rotation.x=Math.PI/2;
 const arms=[];
 for(let i=0;i<21;i++){
  const a=2*Math.PI*i/21,s=Math.sin(a),c=Math.cos(a);
  const lobe=ell(bell,tissue,[.477*c,.018,.477*s],[.084,.057,.077]);lobe.rotation.y=-a;
  line(bell,rib,[[.315*c,.12,.315*s],[.428*c,.129,.428*s],[.519*c,.047,.519*s],[.508*c,.016,.508*s]],.011,12);
  const animal=ell(bell,core,[.353*c,.04,.353*s],[.063,.027,.042]);animal.rotation.y=-a;
  const length=i===0?1.76:.39+.32*Math.cos(i*2.49)**2;
  const arm=taperedSkin(bell,mat(i===0?'#d66d45':i%2?'#c85c34':'#b84c31'),(u,b,t,q)=>{
   const r=(i===0?.013:.009)+.015*(1-u)**1.86;
   const off=q*u*Math.sin(3.56*t+a*2-7*u);
   const radius=.499+u*(i?.23:.36)+.12*off;
   const bend=i===0?.26*u*Math.sin(4*u-t*1.76):.03*off;
   return [radius*c-s*bend-r*Math.sin(b),.02-length*u,radius*s+c*bend+r*Math.cos(b)];
  },40,10);
  arm.mesh.name=i===0?'trailer':'marginal';arms.push(arm);
 }
 upd.push((t,q)=>{
  const pulse=.5-.5*Math.cos(4.49*t);
  bell.scale.set(.952+.095*pulse,1.038-.061*pulse,.952+.095*pulse);
  dome.rotation.x=.103*Math.sin(t*2.24);dome.rotation.z=.148*Math.sin(t*2.3);
  for(const arm of arms)arm.sample(t,q);
 });
}
function livingYeti(d,g,upd){
 const shell=mat('#bcaa89',{roughness:.61}),lower=mat('#9f8766'),cream=mat('#dcc9a4');
 const gold=mat('#bd995f',{side:T.DoubleSide,roughness:.87}),fuzz=mat('#d6bd86',{side:T.DoubleSide});
 const back=deepLoft(g,shell,[[-.486,0,0,.12],[-.418,.198,.089,.136],[-.341,.224,.122,.146],
  [-.24,.246,.137,.146],[-.031,.243,.143,.148],[.135,.22,.129,.157],[.252,.156,.095,.154],[.355,.056,.047,.169],[.386,0,0,.164]]);
 back.name='kiwa-carapace';
 for(let j=0;j<3;j++)ell(g,j===2?lower:shell,[0,.115,-.397-j*.04],[.189-.019*j,.065,.061]);
 line(g,lower,[[-.177,.212,.192],[-.107,.25,.11],[0,.289,.045],[.107,.25,.11],[.177,.212,.192]],.006,18);
 for(const s of [-1,1]){
  line(g,lower,[[s*.079,.159,.26],[s*.093,.192,.418],[s*.066,.218,.681],[s*.057,.214,.852]],.006,16);
  line(g,lower,[[s*.209,.199,-.288],[s*.15,.251,-.241],[s*.071,.276,-.225],[0,.288,-.214]],.006,12);
  for(let j=0;j<5;j++)ell(g,lower,[s*(.046+.03*(j%2)),.271-.006*j,.1+.022*j],[.009,.006,.009]);
  for(let j=0;j<4;j++){
   const leg=joint(g,s*.138,.124,.104-.141*j);
   const knee=joint(leg,s*.281,.04,-.102);
   line(leg,shell,[[0,0,0],[s*.166,.073,-.011],knee.position.toArray()],.042,11);
   line(knee,cream,[[0,0,0],[s*.078,-.094,-.087],[s*.076,-.175,-.219]],.027,13);
   line(knee,lower,[[s*.076,-.175,-.219],[s*.054,-.204,-.262],[s*.032,-.209,-.298]],.013,9);
   for(let k=0;k<14;k++){
    const v=k/14;
    line(leg,gold,[[s*(.04+.215*v),.061,-.064*v],[s*(.08+.19*v),.096,-.062*v],[s*(.054+.222*v),.11+.018*Math.sin(k),-.088*v]],.002,3);
   }
   if(j===3){leg.scale.setScalar(.45);leg.position.set(s*.103,.144,-.25);leg.rotation.y=-s*.74;continue;}
   leg.name='kiwa-leg';
   upd.push((t,q)=>{
    const phase=t*3.59+j*1.81+s*1.57;
    leg.rotation.y=s*.106*q*Math.sin(phase);
    knee.rotation.x=.17*q*Math.max(0,Math.cos(phase));
   });
  }
  const arm=joint(g,s*.138,.155,.174);arm.name='kiwa-arm';
  const path=new T.CatmullRomCurve3([[0,0,0],[s*.124,.032,.139],[s*.201,.079,.432],[s*.215,.085,.746],[s*.17,.072,.976]].map(p=>new T.Vector3(...p)));
  make(arm,new T.TubeGeometry(path,25,.066,14),shell);
  const hand=joint(arm,...path.getPoint(1).toArray());
  ell(hand,cream,[0,0,.015],[.076,.057,.136]);
  for(const j of [-1,1]){
   const finger=joint(hand,s*j*.038,0,.085);
   const claw=taperedSkin(finger,cream,(u,a)=>{
    const r=.032*(1-u)**.65;
    return [s*j*(.007*Math.sin(Math.PI*u)-.017*u*u)-r*Math.sin(a),.014*u+.78*r*Math.cos(a),.13*u];
   },14,12);
   claw.mesh.name='pincer';
   upd.push((t,q)=>{finger.rotation.y=s*j*.148*q*(1+Math.sin(3.9*t));});
  }
  // Dense tapered setae share buffers, with every root placed inside the arm.
  for(let layer=0;layer<2;layer++){
   const v=[],idx=[];
   for(let k=0;k<550;k++){
    const f=(k+.4)/550,a=k*2.39996+layer*Math.PI,c=Math.cos(a),b=Math.sin(a);
    const p=path.getPointAt(.108+.885*f);
    const n=new T.Vector3(c,b,0).normalize(),span=.105+.087*Math.sin(k*8.31+layer)**2;
    for(let j=0;j<4;j++){
     const u=j/3,t=p.clone().addScaledVector(n,.052+u*span*.62);
     t.z+=span*(.86*u-.314*u*u)+.018*Math.sin(k*1.13)*u;
     const w=.0065*(1-u);
     v.push([t.x-w*b,t.y+w*c,t.z],[t.x+w*b,t.y-w*c,t.z]);
     const q=v.length-2;if(j)idx.push(q-2,q-1,q,q-1,q+1,q);
    }
   }
   staticWeb(arm,layer?fuzz:gold,v,idx).name='setae';
  }
  upd.push((t,q)=>{arm.rotation.y=s*.056*q*Math.sin(t*2.09+s*.53);arm.rotation.x=.108*q*Math.sin(t*2.78+s*.51);});
 }
}
function livingScaledSnail(d,g,upd){
 const skin=mat('#995953',{roughness:.75}),soft=mat('#523332'),base=mat('#302a2c');
 const scales=['#564a40','#413c39','#51483d','#6d5945'].map(c=>mat(c,{roughness:.57,metalness:.22,side:T.DoubleSide}));
 const shell=mat('#ffffff',{roughness:.39,metalness:.21,side:T.DoubleSide,vertexColors:true});
 const foot=joint(g);foot.name='snail-foot';
 ell(foot,base,[0,.121,.01],[.44,.154,.566]);
 ell(foot,soft,[0,.19,.325],[.359,.146,.294]);
 const house=joint(g,.052,-.039,-.042);house.rotation.z=.205;
 const mantle=ell(foot,soft,[0,.252,-.007],[.403,.198,.471]);mantle.name='mantle';
 ell(house,mat('#493d37',{roughness:.42}),[0,.50,-.039],[.403,.281,.389]);
 const spiral=(u,a)=>{
  const theta=(u-1)*Math.PI*5.36-1.23,k=Math.exp((u-1)*1.81);
  const r=k*(.237+.391*Math.cos(a)),h=.979-.532*u**1.73+.407*k*Math.sin(a);
  return [Math.sin(theta)*r,h,Math.cos(theta)*r];
 };
 const body=taperedSkin(house,shell,spiral,316,44).mesh;body.name='iron-shell';
 const col=[];
 for(let j=0;j<317;j++)for(let k=0;k<44;k++){
  const u=j/316,base=.069+.024*Math.sin(j*2.879+.19*Math.sin(k))+.009*Math.sin(j*.811+k*.33);
  col.push(base*(.89+.46*(1-u)),base*.78,base*.76);
 }
 body.geometry.setAttribute('color',new T.Float32BufferAttribute(col,3));
 const rim=Array.from({length:49},(_,k)=>spiral(1,k*Math.PI/24));
 line(house,base,rim,.019,52);
 for(let j=0;j<18;j++){
  const u=.685+.0173*j;
  line(house,scales[j%3],Array.from({length:14},(_,k)=>spiral(u,k*.154-.664)),.004,16);
 }
 ell(foot,skin,[0,.248,.461],[.164,.082,.164]);
 const shield=new T.SphereGeometry(1,10,6);
 for(let j=0;j<6;j++)for(let k=0;k<46;k++){
  const a=(k+.40*j)*Math.PI/23,r=.788+.047*j;
  const p=joint(foot,.428*r*Math.cos(a),.271-.042*j,.551*r*Math.sin(a));
  p.rotation.y=-a+.28;
  const variation=.01*Math.sin(13*j+k*8.37);
  const plate=make(p,shield,scales[(k+j*3)%4],[.028,0,0],[.078+variation,.017,.042]);
  plate.rotation.z=-.64+.15*Math.cos(k);plate.name='sclerite';
 }
 for(const s of [-1,1]){
  const b=joint(foot,s*.108,.255,.548);
  line(b,skin,[[0,0,0],[s*.039,.056,.115],[s*.131,.058,.185]],.018,17);
  upd.push((t,q)=>{b.rotation.y=s*.266*q*Math.sin(t*2.37+s);b.rotation.x=.138*Math.sin(t*2.56+s*.7);});
 }
 upd.push((t,q)=>{
  foot.position.z=.015*q*Math.sin(t*2.04);
  foot.scale.z=1+.028*Math.sin(t*3.24);
  house.rotation.x=.019*Math.sin(t*2.02);
 });
}
// Cetacean section profiles use (z, half width, half height, centre height).
function livingWhales(d,g,upd){
 const orca=d.variant==='orca',skin=mat('#ffffff',{vertexColors:true,roughness:orca?.39:.62});
 const ink=mat(orca?'#181d24':'#605f5a',{roughness:.5,side:T.DoubleSide});
 const eyeRim=mat(orca?'#44494c':'#746e67'),lip=mat('#27282c');
 const stations=orca?[
  [-1.335,0,0,0],[-1.292,.063,.036,0],[-1.2,.077,.072,0],[-.95,.102,.109,.011],
  [-.77,.145,.153,.026],[-.52,.211,.215,.023],[-.19,.262,.273,.017],[.19,.266,.281,.005],
  [.459,.25,.262,.009],[.71,.22,.208,.021],[.924,.17,.152,.017],[1.12,.107,.103,0],
  [1.2,.059,.066,-.018],[1.24,0,0,-.017]
 ]:[
  [-1.361,0,0,0],[-1.266,.065,.044,0],[-.99,.086,.08,0],[-.73,.126,.122,-.003],
  [-.48,.18,.172,-.005],[-.21,.213,.209,0],[.091,.227,.241,.012],[.405,.225,.241,.026],
  [.67,.233,.224,.056],[.94,.232,.221,.068],[1.21,.223,.214,.075],[1.336,.19,.198,.073],
  [1.402,.121,.145,.067],[1.434,.056,.087,.063],[1.447,0,0,.063]
 ];
 const field=st=>new T.CatmullRomCurve3(st.map(([,w,h,y])=>new T.Vector3(w,h,y)),false,'catmullrom',.48);
 const profile=field(stations),start=stations[0][0],end=stations.at(-1)[0];
 const section=z=>{
  z=T.MathUtils.clamp(z,start,end);
  let j=0;while(j<stations.length-2&&z>stations[j+1][0])j++;
  return profile.getPoint((j+(z-stations[j][0])/(stations[j+1][0]-stations[j][0]))/(stations.length-1));
 };
 const rows=188,sides=80;
 const trunk=taperedSkin(g,skin,(u,a)=>{
  const z=T.MathUtils.lerp(start,end,u),p=section(z);
  const fold=orca?0:.0045*Math.sin(a)**4*Math.sin(96*z+3.1*Math.cos(a*3))*Math.max(0,1-Math.abs(z+.026)*1.86);
  return [-(p.x+fold)*Math.sin(a),p.z+p.y*Math.cos(a),z];
 },rows,sides).mesh;
 trunk.name='cetacean-body';
 const white=new T.Color('#dbd8cf'),black=new T.Color('#171c22'),saddle=new T.Color('#777a81'),grey=new T.Color('#585854');
 const p=trunk.geometry.attributes.position,colors=[];
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=(i%sides)*Math.PI*2/sides,k=Math.cos(a);
  const c=orca?black.clone():grey.clone().multiplyScalar(1.03-.23*k+.044*Math.sin(71*z+Math.sin(a*7))+.027*Math.cos(i*8.1));
  if(orca){
   const patch=((z-.838)/.132)**2+((y-.049+.16*(z-.838))/.041)**2;
   const blend=T.MathUtils.smoothstep(z,.33,.82),b=section(z);
   const border=T.MathUtils.lerp(b.z-b.y*(.72+.09*Math.sin(6*z)),-.037+.06*(z-.70),blend);
   const belly=(1-T.MathUtils.smoothstep(y,border-.014,border+.014))*T.MathUtils.smoothstep(z,-1.06,-.83);
   const flank=((z+.376)/.266)**2+((y+.139+.14*(z+.376))/.069)**2;
   const marking=((z+.235-.36*(y-.15))/.147)**2+((y-.198)/.119)**2;
   c.lerp(saddle,(1-T.MathUtils.smoothstep(marking,.73,1.21))*T.MathUtils.smoothstep(Math.abs(x),.059,.163));
   c.lerp(white,Math.max(belly,1-T.MathUtils.smoothstep(flank,.68,1.28),1-T.MathUtils.smoothstep(patch,.73,1.26)));
  }
  colors.push(c.r,c.g,c.b);
 }
 trunk.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const ridge=[];
 const tailZ=-1.272,flukes=joint(g,0,0,tailZ);flukes.name='fluke-joint';
 for(const s of [-1,1]){
  const fluke=taperedSkin(flukes,ink,(u,a)=>{
   const w=(orca?.155:.167)*(1-u**2)**.72*(.52+.48*Math.min(1,u*6));
   return [s*u*(orca?.466:.433),.037*u*u+.037*(1-u**1.5)*Math.sin(a),-.013-.19*u**1.81+w*Math.cos(a)];
  },46,22).mesh;
  fluke.name='fluke-lobe';
  const fin=joint(g,s*(orca?.167:.161),orca?-.104:-.082,orca?.627:.424);fin.name='whale-flipper';
  taperedSkin(fin,ink,(u,a)=>{
   const breadth=(orca?.202:.075)*Math.sin(Math.PI*u)**.61;
   return [s*(u*(orca?.349:.223)+.037*Math.cos(a)*Math.sin(u*Math.PI)),(orca?-.305:-.075)*u+.045*Math.sin(Math.PI*u)*Math.cos(a),
    -u*.218+breadth*Math.sin(a)];
  },38,20);
  const z=orca?.977:.652,y=orca?.015:-.058,b=section(z);
  const x=b.x*Math.sqrt(1-((y-b.z)/b.y)**2);
  ell(g,eyeRim,[s*x,y,z],[.013,.021,.032]);
  ell(g,eye,[s*(x+.007),y,z+.003],[.014,.011,.021]);
  if(orca){
   const mouth=Array.from({length:22},(_,i)=>{
    const z=.82+.417*i/21,b=section(z),y=-.037+.06*(z-.70);
    return [s*b.x*Math.sqrt(Math.max(0,1-((y-b.z)/b.y)**2)),y,z];
   });
   line(g,lip,mouth,.005,28);
  }else{
   line(g,lip,[[s*.115,-.13,.674],[s*.064,-.143,.875],[s*.043,-.129,1.145],[s*.014,-.112,1.263]],.008,26);
  }
  upd.push((t,q)=>{fin.rotation.z=s*.13*q*Math.sin(t*2.29);});
 }
 if(orca){
  const dorsal=taperedSkin(g,ink,(u,a)=>{
   const w=.243*(1-.68*u**.38)*Math.sqrt(1-u**8);
   return [.043*(1-u**2)*Math.sin(a),.221+.551*u,-.034-.096*u+w*Math.cos(a)];
  },48,26).mesh;dorsal.name='dorsal';
 }else{
  deepLoft(g,mat('#716e67'),[[.433,0,0,-.075],[.554,.122,.061,-.118],[.721,.106,.047,-.154],[1,.059,.034,-.155],[1.22,.044,.022,-.14],[1.274,0,0,-.12]]).name='mandible';
  const hump=ell(g,ink,[0,.178,-.226],[.064,.067,.115]);
  ridge.push([hump,.178]);
  for(let j=0;j<5;j++){
   const z=-.399-j*.083,h=section(z);
   const y=h.z+h.y-.017;
   ridge.push([ell(g,ink,[0,y,z],[.038,.035-.002*j,.056]),y]);
  }
 }
 const hole=orca?[0,.24,.695]:[-.064,.272,1.218];
 ell(g,lip,hole,orca?[.036,.011,.022]:[.043,.013,.061]).name='blowhole';
 const rest=p.array.slice();
 upd.push((t,q)=>{
  const amp=q*(orca?.247:.184),freq=orca?3.51:2.41;
  const bend=z=>amp*Math.max(0,(-z-.14)/1.132)**2*Math.sin(t*freq+z*2.28);
  for(let i=0;i<p.count;i++)p.setY(i,rest[3*i+1]+bend(rest[3*i+2]));
  p.needsUpdate=true;trunk.geometry.computeVertexNormals();trunk.geometry.computeBoundingBox();trunk.geometry.computeBoundingSphere();
  for(const [m,y] of ridge){m.name='knuckle';m.position.y=y+bend(m.position.z);}
  flukes.position.y=bend(tailZ);flukes.rotation.x=-Math.atan((bend(tailZ+.01)-bend(tailZ))/.01)*.71;
 });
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
// Mesonychoteuthis. The two longer tentacles occupy gaps in the arm crown.
function colossalSquid(d,g,upd){
 const skin=mat('#ac625c',{roughness:.5}),edge=mat('#824542'),sucker=mat('#c38a75');
 const wing=mat('#a4544d',{roughness:.57,side:T.DoubleSide});
 const mantle=deepLoft(g,mat('#ffffff',{vertexColors:true,roughness:.51}),[
  [-2.4,0,0,0],[-2.35,.116,.105,0],[-2.21,.21,.18,0],[-1.96,.28,.26,0],
  [-1.68,.354,.313,0],[-1.38,.443,.376,0],[-1.14,.518,.431,0],[-.86,.526,.464,0],
  [-.65,.484,.435,0],[-.48,.397,.358,0],[-.38,.336,.315,0],[-.35,.34,.32,0],[-.34,0,0,0]]);
 mantle.name='colossal-mantle';
 const colors=[],p=mantle.geometry.attributes.position;
 for(let i=0;i<p.count;i++){
  const c=new T.Color('#9e4b47').lerp(new T.Color('#c08376'),.38-.55*p.getY(i)+.131*Math.sin(i*27.791));
  colors.push(c.r,c.g,c.b);
 }
 mantle.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 ell(g,skin,[0,-.022,-.196],[.277,.269,.336]);
 ell(g,edge,[0,-.24,-.348],[.091,.104,.2]);
 for(const s of [-1,1]){
  ell(g,edge,[s*.221,.016,-.135],[.122,.153,.157]);
  ell(g,mat('#a47a6e'),[s*.277,.018,-.127],[.101,.133,.139]);
  ell(g,eye,[s*.315,.018,-.116],[.074,.114,.12]);
  ell(g,ivory,[s*.381,.052,-.094],[.012,.016,.016]);
  const fin=taperedSkin(g,wing,(u,a,t,q)=>{
   const w=.526*Math.sin(Math.PI*u)**.62;
   const x=(.052+.182*u+w*(1+Math.cos(a))*.88)*s;
   const flex=q*.133*x*x*Math.sin(3*t-4*u);
   return [x,.045+.091*w*Math.sin(a)+flex-.041*x*x,-2.357+1.14*u];
  },46,30);
  fin.mesh.name='colossal-fin';upd.push(fin.sample);
 }
 const cup=new T.TorusGeometry(.016,.005,5,10),claw=mat('#703833'),hooks=[];
 for(let i=0;i<10;i++){
  const long=i>=8,a=long?Math.PI*(i===8?1.375:1.625):Math.PI*i/4;
  const len=long?1.925:[.85,.93,1,1.09,1.15,1.04,.98,.91][i];
  const rad=u=>long?.028+.012*(1-u):.002+.068*(1-u)**.68;
  const center=(u,t,q)=>{
   const r=(long?.085:.207)+u*(long?.427:.272)+q*u*.116*Math.sin(3.21*t-6*u+a);
   const b=a+.09*u*q*Math.sin(t*2.91-3*u+a);
   return new T.Vector3(r*Math.cos(b),r*Math.sin(b),len*u-.01);
  };
  const arm=taperedSkin(g,skin,(u,b,t,q)=>{
   const p=center(u,t,q),r=rad(u);
   return [p.x-r*Math.sin(b),p.y+r*Math.cos(b),p.z];
  },46,14);
  arm.mesh.name=long?'tentacle':'short-arm';
  const mounts=[];
  if(long){
   const club=joint(g);club.name='tentacle-club';
   ell(club,skin,[0,0,.038],[.068,.079,.163]);
   // Local -Y faces the midline. Hooks rotate about their stalks.
   for(const side of [-1,1])for(let j=0;j<12;j++){
    const z=(j-5.5)*.016+.038,y=-.074*Math.sqrt(1-((z-.038)/.163)**2);
    const stalk=joint(club,side*.021,y,z);stalk.name='swivel';
    line(stalk,ivory,[[0,.007,0],[0,-.018,0],[.009,-.029,0],[.017,-.028,0]],.004,6);
    hooks.push([stalk,side,j]);
    const rim=make(club,cup,sucker,[side*.05,y*.69,z]);rim.scale.setScalar(.45);
    rim.rotation.x=Math.PI/2;
   }
   mounts.push([club,1]);
  }else{
   for(let j=0;j<12;j++){
    const u=.118+.065*j,r=rad(u),node=joint(g);
    for(const side of [-1,1]){
     if(j>=4&&j<=8){
      line(node,claw,[[side*.32*r,-.81*r,0],[side*.32*r,-1.3*r,0],[side*.32*r,-1.51*r,-.014],[side*.32*r,-1.43*r,-.022]],.005,5);
     }else{
      const m=make(node,cup,sucker,[side*.35*r,-.93*r,0]);
      m.scale.setScalar(r*14);m.rotation.x=Math.PI/2;
     }
    }
    mounts.push([node,u]);
   }
  }
  upd.push((t,q)=>{
   arm.sample(t,q);
   for(const [m,u] of mounts){
    const p=center(u,t,q);m.position.copy(p);m.rotation.z=Math.atan2(p.y,p.x)-Math.PI/2;
   }
  });
 }
 upd.push((t,q)=>{
  for(const [m,s,j] of hooks)m.rotation.y=s*(.4+q*.53*Math.sin(3*t-.42*j));
  mantle.scale.y=1+.025*Math.sin(3.21*t);
 });
}
// Normalized tail-to-nose profiles. Keep the bill continuous with the skull.
function livingStreamFish(d,g,upd){
 const tiger=d.variant==='tiger',hammer=d.variant==='hammer',sail=d.variant==='sail',shark=tiger||hammer;
 const w=tiger?.24:hammer?.177:sail?.133:.175,h=tiger?.2:hammer?.178:sail?.168:.218;
 const stations=[[-1.233,0,0,0],[-1.17,.041,.043,0],[-1.025,.055,.063,0],[-.86,w*.36,h*.46,.004],[-.64,w*.55,h*.636,.008],
  [-.36,w*.79,h*.841,.009],[-.105,w*.94,h*.975,.007],[.14,w,h,0],[.36,.97*w,.978*h,-.005],
  [.54,.88*w,.874*h,-.006],[.69,.8*w,.713*h,-.003]];
 if(tiger)stations.push([.854,.168,.102,.002],[.97,.128,.062,.014],[1.027,.078,.035,.018],[1.065,0,0,.021]);
 else if(hammer)stations.push([.78,.131,.094,.004],[.918,.08,.043,.031],[.975,0,0,.027]);
 else stations.push([.79,w*.596,h*.452,.006],[.906,.058,.052,.012],[1,sail?.028:.055,sail?.028:.021,.019],
  [1.14,sail?.021:.048,sail?.021:.016,.023],[1.425,sail?.012:.031,.011,.025],[sail?1.617:1.952,0,0,.026]);
 const path=new T.CatmullRomCurve3(stations.map(([,x,y,c])=>new T.Vector3(x,y,c)),false,'catmullrom',.46);
 function at(z){
  let k=0;
  while(k<stations.length-2&&z>stations[k+1][0])k++;
  return path.getPoint((k+T.MathUtils.clamp((z-stations[k][0])/(stations[k+1][0]-stations[k][0]),0,1))/(stations.length-1));
 }
 const end=stations.at(-1)[0],N=164,S=58;
 const hide=mat('#ffffff',{vertexColors:true,roughness:shark?.57:.421,metalness:shark?.02:.21});
 const fins=mat(tiger?'#56676d':hammer?'#655f58':sail?'#3c536e':'#4b6069',{side:T.DoubleSide,roughness:.62});
 const side=new T.Color(shark?'#adb0a0':'#98adbc'),back=new T.Color(tiger?'#3f5159':hammer?'#635e50':sail?'#123664':'#1c344e');
 const belly=new T.Color(shark?'#d2c8b2':'#c7ccc8'),dark=new T.Color('#27343b'),blue=new T.Color('#5082ae');
 const trunk=taperedSkin(g,hide,(u,a)=>{
  const z=T.MathUtils.lerp(-1.233,end,u),b=at(z);
  return [-b.x*Math.sin(a),b.z+b.y*Math.cos(a),z];
 },N,S).mesh;
 trunk.name='pelagic-skin';
 const p=trunk.geometry.attributes.position,colors=[];
 for(let i=0;i<p.count;i++){
  const z=p.getZ(i),y=p.getY(i),c=Math.cos(i%S*2*Math.PI/S);
  const color=side.clone().lerp(back,T.MathUtils.smoothstep(c,-.36,.63)).lerp(belly,T.MathUtils.smoothstep(-c,.24,.75));
  if(tiger&&z<.543&&z>-.978){
   const band=.5+.5*Math.cos(51*z+1.8*Math.sin(y*17+z*4)+.45*Math.sin(58*y+31*z));
   const fade=T.MathUtils.smoothstep(c+.23*Math.sin(z*12),-.25,.51);
   color.lerp(dark,.84*fade*T.MathUtils.smoothstep(band,.51,.95));
  }
  if(sail&&z<.463&&z>-.899)color.lerp(blue,.78*Math.max(0,Math.cos(92*z-2*y))**3*(1-c*c));
  if(!shark)color.lerp(side,.58*T.MathUtils.smoothstep(z,.829,1.217));
  color.multiplyScalar(1+.031*Math.sin(216*z+4*c)+.023*Math.cos(i*1.74));
  colors.push(color.r,color.g,color.b);
 }
 trunk.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const mouth=mat('#352d2a'),gill=mat('#343437'),iris=mat(shark?'#908f80':'#6c97ac');
 const flank=(z,y)=>{
  const b=at(z);return b.x*Math.sqrt(Math.max(0,1-((y-b.z)/b.y)**2));
 };
 if(hammer){
  const head=taperedSkin(g,mat('#ffffff',{vertexColors:true,roughness:.57,side:T.DoubleSide}),(u,a)=>{
   const l=2*u-1,k=Math.abs(l),edge=Math.sqrt(1-k**11);
   const nose=1.067-.041*k*k-.024*Math.exp(-120*k*k)-.014*Math.exp(-260*(k-.76)**2);
   const rear=.814-.079*Math.exp(-32*l*l)+.025*Math.sin(3*k);
   return [.374*l,.029+.062*edge*Math.sin(a),(nose+rear)/2+.5*(nose-rear)*edge*Math.cos(a)];
  },78,36).mesh;
  head.name='cephalofoil';
  const shade=[];
  for(let i=0;i<head.geometry.attributes.position.count;i++){
   const k=Math.sin(i%36*Math.PI/18);
   const color=side.clone().lerp(back,T.MathUtils.smoothstep(k,-.36,.63)).lerp(belly,T.MathUtils.smoothstep(-k,.24,.75));
   shade.push(color.r,color.g,color.b);
  }
  head.geometry.setAttribute('color',new T.Float32BufferAttribute(shade,3));
 }
 for(const s of [-1,1]){
  const z=hammer?.954:tiger?.895:.71,y=hammer?.032:tiger?.038:.03;
  const x=hammer?.362:flank(z,y),r=shark?.024:.04;
  ell(g,iris,[s*x,y,z],[r*.82,r*1.12,r*1.15]);
  ell(g,eye,[s*(x+.011),y,z],[r*.69,r*.82,r*.82]);
  ell(g,ivory,[s*(x+.011+.64*r),y+r*.26,z+.21*r],[.004,.005,.005]);
  if(hammer)line(g,mouth,[[s*.261,.018,1.039],[s*.286,.008,1.028],[s*.301,0,1.014]],.004,8);
  if(!shark){
   if(s===1)deepLoft(g,mat('#a0a6a1'),[[.598,0,0,-.054],[.69,.108*w/.15,.054,-.064],[.846,.059,.033,-.061],[.998,.023,.014,-.041],[sail?1.141:1.026,0,0,-.036]]).name='lower-jaw';
   line(g,mouth,[[s*flank(.634,-.046),-.046,.634],[s*flank(.79,-.021),-.021,.79],[s*.046,-.018,.93]],.006,12);
  }else{
   const pts=[];
   for(let k=0;k<=15;k++){
    const u=k/15,z=(hammer?.854:.959)-u*u*(hammer?.153:.212),b=at(z);
    pts.push([s*b.x*.882*u,b.z-b.y*Math.sqrt(1-(u*.882)**2),z]);
   }
   line(g,mouth,pts,.008,18);
  }
  for(let i=0;i<(shark?5:1);i++){
   const pts=[];
   for(let k=0;k<=10;k++){
    const a=k/10,y=h*(.32-.879*a),z=(shark?.551:.442)-.038*i+.051*(a-.325)**2;
    pts.push([s*flank(z,y),y,z]);
   }
   line(g,gill,pts,shark?.005:.004,12).name='operculum-or-slit';
  }
  const pec=taperedSkin(g,fins,(u,a)=>{
   const shape=(1-u)**.72*(1-.28*Math.sin(u*Math.PI)),span=shark?.392:.195;
   return [s*(w*.616+span*u),-.28*h-(shark?.262:.282)*u**1.26+.029*shape*Math.sin(a),
    .269-(shark?.202:.382)*u**1.38+.161*shape*Math.cos(a)];
  },31,16).mesh;pec.name='pectoral';
  if(shark)taperedSkin(g,fins,(u,a)=>[s*(.065+.118*u),-.087-.133*u+.018*(1-u)*Math.sin(a),
    -.466-.174*u**1.48+.112*(1-u)**.66*Math.cos(a)],24,14).mesh.name='pelvic';
  if(sail)line(g,fins,[[s*.062,-.113,.284],[s*.1,-.182,.091],[s*.121,-.222,-.212],[s*.126,-.225,-.527]],.008,24).name='pelvic';
 }
 // Curved dorsal/anal profiles and asymmetric caudal lobes.
 function blade(name,z,y,reach,sweep,width,thickness,curve){
  const m=taperedSkin(g,fins,(u,a)=>{
   const k=(1-u)**.68*(1-curve*Math.sin(Math.PI*u));
   return [thickness*k*Math.sin(a),y+u*reach,z-sweep*u**1.42+k*width*Math.cos(a)];
  },32,22).mesh;
  m.name=name;
 }
 if(!sail)blade('first-dorsal',shark?.068:.249,h*.76,hammer?.522:tiger?.281:.444,hammer?.214:tiger?.19:.153,shark?.273:.238,.033,hammer?.41:.25);
 blade('second-dorsal',-.786,.059,hammer?.167:shark?.106:.072,.104,.104,.014,.34);
 if(!shark)blade('first-anal',-.544,-.091,-.20,.117,.128,.014,.28);
 blade('last-anal',-.836,-.045,hammer?-.142:shark?-.083:-.06,.102,.091,.013,.27);
 for(const s of [-1,1]){
  const height=shark?s===1?.394:.278:sail?.43:.49;
  const sweep=shark?s===1?.74:.316:.324;
  const tail=taperedSkin(g,fins,(u,a)=>{
   const notch=shark&&s===1?.38*Math.exp(-640*(u-.862)**2):0;
   const width=shark?.203*(1-u)**.62*(1-.18*Math.sin(2*Math.PI*u)-notch):.138*(1-u)**.74*(1-.18*Math.sin(2*Math.PI*u));
   const z=-1.218-sweep*(shark?u:u**1.28)+(shark?0:.051*(1-u));
   return [.032*(1-u)*Math.sin(a),s*height*u,z+width*Math.cos(a)];
  },54,18).mesh;
  tail.name='caudal-lobe';
 }
 // Keep the skin and all fin roots on one travelling wave, including the sail.
 const mobile=[];
 g.traverse(o=>{
  if(!o.isMesh||o.position.lengthSq()>0)return;
  const a=o.geometry.attributes.position;
  if(o.geometry.boundingBox===null)o.geometry.computeBoundingBox();
  if(o.geometry.boundingBox.min.z<0)mobile.push([o,a,a.array.slice()]);
 });
 const sway=(t,q,z)=>(shark?.22:.165)*q*Math.max(0,.21-z)**1.53*Math.sin(t*(shark?3.6:5.76)+2.24*z);
 upd.push((t,q)=>{
  for(const [m,p,base] of mobile){
   for(let i=0;i<p.count;i++){
    const z=base[3*i+2];
    p.setX(i,base[3*i]+sway(t,q,z));
    if(m.name==='pectoral')p.setY(i,base[3*i+1]+.048*q*Math.sin(t*3.27)*Math.max(0,Math.abs(base[3*i])-w));
   }
   p.needsUpdate=true;m.geometry.computeVertexNormals();m.geometry.computeBoundingSphere();m.geometry.computeBoundingBox();
  }
 });
 if(sail){
  const cloth=mat('#ffffff',{vertexColors:true,side:T.DoubleSide,roughness:.64});
  const pos=[],idx=[],color=[],columns=160,rows=38;
  for(let i=0;i<=columns;i++)for(let j=0;j<=rows;j++){
   const u=i/columns,v=j/rows,k=i*(rows+1)+j;
   if(i&&j)idx.push(k-rows-2,k-1,k,k-rows-2,k,k-rows-1);
   pos.push(0,0,0);
   const paint=new T.Color('#1e3c69').lerp(new T.Color('#5387b1'),.31+.27*v+.20*Math.cos(80*Math.PI*u));
   if(i%4===2&&(j+Math.floor(i/4)*5)%6===0)paint.multiplyScalar(.17);
   color.push(paint.r,paint.g,paint.b);
  }
  const geo=new T.BufferGeometry(),p=new T.Float32BufferAttribute(pos,3);
  geo.setAttribute('position',p);geo.setIndex(idx);geo.setAttribute('color',new T.Float32BufferAttribute(color,3));
  make(g,geo,cloth).name='sail';
  const pose=(t,q)=>{
   const raise=.19+.81*(.5-.5*Math.cos(Math.PI*t));
   for(let i=0;i<=columns;i++){
    const u=i/columns,z=.491-1.18*u,b=at(z);
    const length=(.34+.269*Math.sin(u*3.26)**2)*(1-u**5)**.8+.008;
    for(let j=0;j<=rows;j++){
     const v=j/rows,zz=z-v*length*(.101+.65*(1-raise));
     p.setXYZ(i*(rows+1)+j,sway(t,q,zz)+v*.0022*Math.sin(80*Math.PI*u),
      b.z+b.y-.016+v*length*raise,zz);
    }
   }
   p.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();
  };
  pose(0,0);upd.push(pose);
 }
}
// SV030–034. Patterns live on the skin, including across animated sections.
function reefPigment(mesh,paint){
 const p=mesh.geometry.attributes.position,c=[];
 for(let i=0;i<p.count;i++){
  const color=paint(p.getX(i),p.getY(i),p.getZ(i),i);
  c.push(color.r,color.g,color.b);
 }
 mesh.geometry.setAttribute('color',new T.Float32BufferAttribute(c,3));
 return mesh;
}
function livingBarracuda(d,g,upd){
 const skin=mat('#ffffff',{vertexColors:true,roughness:.41,metalness:.23});
 const fins=mat('#3e5865',{side:T.DoubleSide}),cheek=mat('#91a8a5'),rim=mat('#dacaa2');
 const edge=mat('#2b393d'),jaw=joint(g,0,-.06,.685);
 const stations=[[-1.26,0,0,0],[-1.16,.052,.058,0],[-1,.069,.068,.003],[-.78,.099,.108,.002],
  [-.48,.128,.142,.003],[-.14,.151,.165,.001],[.26,.163,.168,0],[.47,.16,.163,0],
  [.64,.151,.145,.003],[.77,.136,.108,.034],[.91,.106,.075,.055],[1.1,.074,.044,.046],[1.18,.055,.034,.036],[1.222,0,0,.026]];
 const body=taperedSkin(g,skin,(u,a)=>{
  const z=-1.26+2.482*u,k=stations.findLastIndex(p=>p[0]<=z&&p[0]<1.222);
  const [z0,...start]=stations[k],end=stations[k+1];
  const [w,h,c]=start.map((p,i)=>T.MathUtils.lerp(p,end[i+1],(z-z0)/(end[0]-z0)));
  return [-w*Math.sin(a),c+h*Math.cos(a),z];
 },220,56).mesh;
 body.name='barracuda';
 const blue=new T.Color('#315367'),silver=new T.Color('#aac4c6'),dark=new T.Color('#2e4141');
 reefPigment(body,(x,y,z,i)=>{
  const cos=Math.cos((i%56)*Math.PI/28);
  const c=silver.clone().lerp(blue,T.MathUtils.smoothstep(cos,-.05,.86)).lerp(new T.Color('#dddccc'),T.MathUtils.smoothstep(-cos,.25,.74));
  if(z<.466&&z>-1.09){
   const band=Math.cos(z*54-.93*Math.sin(15*y)+.58*Math.cos(z*19));
   c.lerp(dark,T.MathUtils.smoothstep(cos+.14*Math.sin(z*11),-.2,.46)*.89*T.MathUtils.smoothstep(band,.02,.77));
   for(const [u,v] of [[.34,-.062],[.21,-.043],[.048,-.078],[-.238,-.032],[-.503,-.064],[-.74,-.033],[-.78,-.029],[-.92,-.009]]){
    c.lerp(dark,1-T.MathUtils.smoothstep(Math.hypot((z-u)*.74,y-v),.009,.02));
   }
  }
  return c.multiplyScalar(1+.041*Math.sin(199*z+cos*7)+.016*Math.cos(i*3));
 });
 deepLoft(jaw,cheek,[[-.116,0,0,-.015],[0,.139,.066,-.011],[.19,.10,.047,-.004],[.443,.072,.032,.004],[.554,.046,.034,.015],[.603,0,0,.03]]);
 ell(jaw,edge,[0,.023,.281],[.086,.018,.253]);
 for(const s of [-1,1]){
  ell(g,rim,[s*.125,.070,.807],[.022,.048,.048]);
  ell(g,eye,[s*.138,.07,.809],[.019,.036,.037]);
  ell(g,ivory,[s*.155,.086,.817],[.005,.008,.008]);
  line(g,edge,[[s*.08,.131,.608],[s*.145,.065,.541],[s*.155,-.039,.526],[s*.097,-.117,.602]],.005);
  line(g,cheek,[[s*.141,.024,.725],[s*.114,.018,.828],[s*.086,.008,.986],[s*.052,.011,1.177]],.009);
  for(let i=0;i<10;i++){
   const z=.205+i*.033,x=s*(.068-.0039*i);
   const top=i===9?.051:i%3===0?.037:.03;
   const y=.007+.010*Math.sin(i*.28)+.016*(i/9)**6;
   tooth(g,x,y-top*.168,z+.685,top).name='upper-tooth';
   tooth(jaw,x,.026+(i%4===0?.012:.009),z+.014,i%4===0?.041:.031,false).name='lower-tooth';
  }
  rayFin(g,fins,[s*.136,-.048,.492],[[s*.065,.046,-.098],[s*.13,.006,-.306],[s*.052,-.054,-.151],[0,-.038,-.018]]);
  rayFin(g,fins,[s*.04,-.132,.109],[[s*.076,-.077,-.143],[s*.059,-.102,-.213],[0,-.021,-.11]]);
 }
 const mobile=[body];
 function blade(name,pts){
  const m=panel(g,fins,pts);
  m.geometry.translate(0,0,-.007).rotateY(-Math.PI/2);m.name=name;mobile.push(m);
 }
 blade('dorsal',[[.102,.13],[.048,.31],[-.006,.261],[-.074,.231],[-.182,.192],[-.218,.138]]);
 for(const s of [-1,1]){
  blade(s>0?'dorsal':'anal',[[-.606,.08],[-.677,.205],[-.774,.174],[-.932,.132],[-.862,.072],[-.8,.052]].map(([z,y])=>[z,s*y]));
  const lobe=taperedSkin(g,skin,(u,a)=>{
   const w=.141*(1-u)**.66*(1-.35*Math.sin(2.4*Math.PI*u));
   return [.035*(1-u)*Math.sin(a),s*u*.282,-1.199-.337*u**1.46+w*Math.cos(a)];
  },46,14).mesh;
  reefPigment(lobe,(x,y,z)=>blue.clone().lerp(silver,T.MathUtils.smoothstep(Math.abs(y),.226,.272)));
  mobile.push(lobe);
 }
 const rest=mobile.map(m=>m.geometry.attributes.position.array.slice());
 upd.push((t,q)=>{
  jaw.rotation.x=.117+.12*q*(1+Math.sin(t*3.72));
  mobile.forEach((m,k)=>{
   const p=m.geometry.attributes.position,b=rest[k];
   for(let i=0;i<p.count;i++){
    const z=b[i*3+2];
    p.setX(i,b[i*3]+.182*q*Math.max(0,-.13-z)**1.6*Math.sin(t*6.2+2.64*z));
   }
   p.needsUpdate=true;m.geometry.computeVertexNormals();m.geometry.computeBoundingSphere();m.geometry.computeBoundingBox();
  });
 });
}
function livingBlueRings(d,g,upd){
 const coat=mat('#ffffff',{vertexColors:true,roughness:.55,side:T.DoubleSide});
 const ochre=new T.Color('#c49041'),blue=new T.Color('#139fff'),brown=new T.Color('#2c2125');
 const shade=mat('#aa7839'),iris=mat('#d7a76a'),cups=mat('#dec599'),cupMesh=new T.SphereGeometry(1,10,6);
 function pattern(distance,x,y,z){
  const border=T.MathUtils.smoothstep(distance,.62,.8)*(1-T.MathUtils.smoothstep(distance,1.29,1.5));
  const c=ochre.clone().multiplyScalar(1+.18*Math.cos(24*z+Math.sin(41*y))+.13*Math.cos(93*x+212*y+34*z));
  return c.lerp(brown,border).lerp(blue,1-T.MathUtils.smoothstep(Math.abs(distance-1.02),.086,.211));
 }
 for(const head of [false,true]){
  const n=head?11:21,w=head?.219:.257,h=head?.187:.232,l=head?.243:.382;
  const centers=Array.from({length:n},(_,i)=>{
   const cos=(2*i+1)/n-1,b=Math.sqrt(1-cos*cos),a=2.39996*i;
   return [w*b*Math.cos(a),h*b*Math.sin(a),l*cos];
  });
  const shell=taperedSkin(g,coat,(u,a)=>{
   const k=-Math.cos(Math.PI*u),b=Math.sin(Math.PI*u)*(1+.023*Math.sin(13*a+25*u)*Math.sin(u*19)-.127*k);
   return [-w*b*Math.sin(a),h*b*Math.cos(a),l*k];
  },116,116).mesh;
  reefPigment(shell,(x,y,z)=>{
   let min=Infinity;
   for(const [cx,cy,cz] of centers)min=Math.min(min,(x-cx)**2+(y-cy)**2+(z-cz)**2);
   return pattern(Math.sqrt(min)/(head?.052:.065),x,y,z);
  });
  shell.position.set(0,head?.025:.114,head?.021:-.464);
  if(!head)upd.push(t=>shell.scale.y=1+.044*Math.sin(3.6*t));
 }
 for(const s of [-1,1]){
  ell(g,shade,[s*.166,.099,.061],[.089,.078,.089]);
  ell(g,iris,[s*.215,.112,.09],[.051,.047,.059]);
  ell(g,eye,[s*.24,.12,.111],[.029,.012,.047]).rotation.y=s*.63;
  ell(g,ivory,[s*.259,.13,.128],[.007,.006,.008]);
 }
 for(let i=0;i<8;i++){
  const a=(i+.5)*Math.PI/4,A=Math.cos(a),B=Math.sin(a);
  const reach=.93+.083*Math.sin(i*1.8),width=u=>.004+.076*(1-u)**.82;
  // The free end curls back towards the base. Orient the section with the bend.
  function surface(u,b,t,q){
   const wave=q*Math.sin(4.1*t-6.2*u+i*1.44),k=3.6+.52*wave;
   const theta=Math.max(0,u-.664)*k*2.46;
   const r=.132+.239*u+.145*Math.sin(Math.min(u,.67)*3.51)+.101*(1-Math.cos(theta));
   const z=.083+reach*Math.min(u,.664)+reach*Math.sin(theta)/(k*2.46);
   const l=.092*u*u*wave,w=width(u);
   const rad=r+w*Math.cos(b)*Math.cos(theta),side=l+w*Math.sin(b);
   return [A*rad-B*side,B*rad+A*side+.014-.109*u,z-w*Math.cos(b)*Math.sin(theta)];
  }
  const arm=taperedSkin(g,coat,surface,130,32);
  arm.mesh.name='ring-arm';
  reefPigment(arm.mesh,(x,y,z,j)=>{
   const u=Math.floor(j/32)/130,b=j%32*Math.PI/16;
   const d=Math.hypot(2*Math.sin(b/2)/.66,((u-.159)*4.6-Math.round((u-.159)*4.6))/.191);
   return pattern(u>.1&&u<.875?d:2,x,y,z);
  });
  const bits=[];
  for(let j=0;j<15;j++)for(const s of [-1,1]){
   const u=.172+.046*j,b=Math.PI+s*.4,w=width(u);
   const cup=make(g,cupMesh,cups,[0,0,0],[w*.27,w*.27,w*.255]);
   bits.push([cup,u,b]);
  }
  const pose=(t,q)=>{
   arm.sample(t,q);
   for(const [cup,u,b] of bits)cup.position.set(...surface(u,b,t,q));
  };
  pose(0,0);upd.push(pose);
 }
}
function livingMantis(d,g,upd){
 const shell=mat('#458178',{roughness:.39,metalness:.13}),olive=mat('#6b793e'),rust=mat('#a9341c'),red=mat('#c14820');
 const rim=mat('#34acbe'),seam=mat('#274044'),lemon=mat('#d3a63e'),pink=mat('#af91ae',{roughness:.28});
 const enamel=mat('#ffffff',{vertexColors:true,roughness:.39}),fin=mat('#833522',{side:T.DoubleSide});
 deepLoft(g,seam,[[-.834,0,0,-.082],[-.647,.124,.084,-.045],[-.32,.167,.137,.032],[0,.163,.15,.036],[.256,.16,.161,.046],[.532,.177,.12,.067],[.608,0,0,.027]]);
 function speckle(p,at,scale){
  const m=make(p,new T.SphereGeometry(1,64,42),enamel,at,scale);
  return reefPigment(m,(x,y,z)=>{
   const k=Math.sin(12*x+z*7.4)*Math.cos(y*9.8+x*5)*Math.sin(9*z-4*y);
   return new T.Color('#8d8540').lerp(new T.Color('#efc889'),.3+.32*Math.sin(z*8)).lerp(new T.Color('#252d30'),T.MathUtils.smoothstep(k,.235,.48));
  });
 }
 speckle(g,[0,.075,.424],[.212,.162,.233]);
 for(let i=0;i<9;i++){
  const u=Math.max(i-2,0)/6,z=.25-i*.114,w=.188+.017*Math.sin(i*.65)-.038*u;
  const p=joint(g,0,.056-.12*u*u,z);
  p.rotation.x=-.19*u;
  ell(p,shell,[0,0,0],[w,.16,.122]).name=i<3?'thorax':'abdomen';
  ell(p,olive,[0,.044,0],[w*.966,.127,.111]);
  for(const s of [-1,1]){
   line(p,i<3?rim:lemon,[[0,.153,-.057],[s*w*.65,.112,-.064],[s*w*.92,.034,-.05],[s*w*.88,-.057,-.037]],.006);
   ell(p,seam,[s*w*.94,-.022,0],[.026,.056,.058]);
   ell(p,rim,[s*w*1.037,-.028,.001],[.015,.029,.034]);
   if(i>=3&&i<8){
    const blade=ell(p,rust,[s*w*.55,-.143,-.025],[.047,.096,.049]);
    upd.push(t=>blade.rotation.x=.64+.43*Math.sin(6*t+i));
   }
  }
 }
 const tail=joint(g,0,-.092,-.694);
 ell(tail,olive,[0,0,-.123],[.155,.053,.19]);
 for(let i=-3;i<=3;i++)line(tail,i%2?rust:lemon,[[.022*i,.025,-.038],[.036*i,.05,-.143],[.04*i,.007,-.321+.019*Math.abs(i)]],.011);
 for(const s of [-1,1]){
  rayFin(tail,fin,[s*.082,0,0],[[s*.177,-.012,-.084],[s*.205,-.024,-.235],[s*.128,-.017,-.269],[s*.025,0,-.19]],'#d36d37',.005);
  const stalk=joint(g,s*.069,.148,.548);
  line(stalk,shell,[[0,0,0],[s*.022,.052,.058],[s*.042,.132,.096]],.038);
  const e=joint(stalk,s*.042,.132,.096);
  ell(e,pink,[0,0,0],[.062,.081,.068]).name='compound-eye';
  ell(e,seam,[0,0,0],[.064,.015,.071]);
  for(const h of [-1,1])ell(e,ink,[s*.023,.041*h,.053],[.016,.013,.011]);
  ell(e,ink,[s*.027,0,.064],[.014,.012,.009]);
  const feeler=joint(g,s*.102,.091,.59);
  for(let i=-1;i<=1;i++)line(feeler,rust,[[0,0,0],[s*.059,.048,.147],[s*(.14+.058*i),.077+.04*i,.251],[s*(.28+.099*i),.069+.042*i,.391]],.004);
  const fan=joint(g,s*.15,.073,.548);
  fan.rotation.y=s*.82;fan.rotation.z=s*.64;
  ell(fan,rust,[0,0,.147],[.101,.027,.166]);
  ell(fan,olive,[0,.01,.144],[.092,.028,.152]);
  ell(fan,seam,[0,.022,.223],[.069,.023,.071]);
  ell(fan,rim,[0,.032,.256],[.047,.014,.025]);
  const claw=joint(g,s*.152,.036,.396);
  speckle(claw,[s*.045,-.016,.124],[.066,.082,.195]).rotation.y=s*.3;
  const fore=joint(claw,s*.088,-.039,.284);
  line(fore,rust,[[0,0,0],[s*.021,-.109,-.063],[s*.019,-.151,-.179]],.039);
  line(fore,red,[[s*.019,-.151,-.179],[s*.017,-.183,-.083],[s*.023,-.146,.016]],.033);
  ell(fore,red,[s*.023,-.145,.013],[.055,.061,.074]).name='club';
  ell(fore,lemon,[s*.023,-.14,.058],[.04,.048,.035]);
  for(let j=0;j<3;j++){
   line(g,j===0?rim:red,[[s*.07,-.01,.5],[s*(.123-.012*j),-.061,.622],[s*.056,-.1+.036*j,.712-j*.015]],.016);
   const leg=joint(g,s*.124,-.043,.239-.117*j);
   line(leg,rust,[[0,0,0],[s*.095,.009,.04],[s*.15,-.104,.005],[s*.165,-.194,-.055]],.023).name='walking-leg';
   line(leg,red,[[s*.165,-.194,-.055],[s*.188,-.205,-.01],[s*.201,-.206,.062]],.012);
   upd.push((t,q)=>leg.rotation.x=.225*q*Math.sin(6.28*t+2.094*j+1.571*s));
  }
  upd.push((t,q)=>{
   e.rotation.y=s*.59*Math.sin(3.2*t+s);e.rotation.z=s*.274*Math.sin(4.1*t+s);
   feeler.rotation.x=.15*Math.sin(t*3.5+s);fore.rotation.x=-.12+.51*q*Math.sin(4.2*t+s);
  });
 }
 upd.push((t,q)=>tail.rotation.x=.135*q*Math.sin(4*t));
}
function livingBoxJelly(d,g,upd){
 const jelly=joint(g);
 const gel=(tint,opacity)=>mat(tint,{transparent:true,opacity,depthWrite:false,side:T.DoubleSide,roughness:.29});
 const glass=gel('#8bc9da',.198),edge=gel('#a4c7da',.32),canal=gel('#80afcf',.193),tissue=gel('#d6c8bc',.31),thread=gel('#aecde9',.57);
 const root=.348;
 function point(u,a){
  const k=.412*(1+.041*Math.sin(u*4))*(1-u**6)**.42;
  const power=x=>Math.sign(x)*Math.abs(x)**(.445+.22*u**4);
  return [k*power(Math.cos(a)),.698*u,k*power(Math.sin(a))];
 }
 const outer=taperedSkin(jelly,glass,point,42,80).mesh;
 outer.name='box-bell';outer.renderOrder=3;
 const loop=Array.from({length:81},(_,i)=>point(0,i*Math.PI/40));
 line(jelly,edge,loop,.009,120);
 line(jelly,canal,loop.map(([x,y,z])=>[x*.921,-.014,z*.921]),.016,120);
 ell(jelly,tissue,[0,.484,0],[.116,.083,.116]);
 for(let i=0;i<4;i++){
  const side=joint(jelly);
  side.rotation.y=i*Math.PI/2;
  // Rhopalia sit halfway along the four walls, between the pedalia.
  const organ=joint(side,0,.128,.422);
  ell(organ,tissue,[0,0,0],[.032,.039,.016]);
  for(const s of [-1,1])for(let j=-1;j<=1;j++){
   const v=j===0?.008:.004;
   ell(organ,ink,[j*.016,s*.013,.014],[v,v,v]).name='rhopalial-eye';
  }
  line(side,canal,[[0,.129,.42],[0,.347,.423],[0,.604,.346],[0,.675,.165],[0,.676,0]],.005);
  line(side,tissue,[[0,.442,.075],[0,.311,.105],[.047,.142,.139],[.034,-.022,.105]],.014);
  line(side,edge,[[root,0,root],[.366,.248,.366],[.324,.47,.324],[.225,.641,.225],[.041,.693,.041]],.01,24);
  for(const s of [-1,1]){
   line(side,canal,[[.027,.562,.067],[.18+.043*s,.431,.18-.043*s],[.225+.03*s,.25,.225-.03*s],[.298,.05,.298]],.023);
  }
  const pad=joint(side,root,0,root);
  pad.rotation.y=Math.PI/4;pad.name='pedalium';
  ell(pad,canal,[0,-.062,.033],[.061,.104,.049]).rotation.x=-.43;
  for(let j=-4;j<=4;j++){
   const x=j*.021,l=1.14+.308*Math.sin(j*8+i*1.84)+.21*Math.cos(j*2.61);
   line(pad,edge,[[0,-.018,0],[x*.69,-.093,.052],[x,-.163,.07]],.009);
   const strand=taperedSkin(pad,thread,(u,a,t,q)=>{
    const r=.0056*(1-u**2)+.00344,v=l*u;
    return [x*(1+1.04*v)+.067*q*v*Math.sin(4.3*t-6*v+i)+r*Math.cos(a),-.162-v,
     .07+.104*v+.126*q*v*Math.cos(3.87*t-7.32*v+i+.15*j)+r*Math.sin(a)];
   },38,7);
   strand.mesh.name='box-thread';
   upd.push((t,q)=>strand.sample(t,q));
  }
 }
 upd.push((t,q)=>{
  const p=(.048+.048*q)*Math.sin(t*5.82);
  jelly.scale.set(1+p,1-.64*p,1+p);
  jelly.rotation.y=.087*Math.sin(t*1.88);
 });
}
function livingStone(d,g,upd){
 const coat=mat('#ffffff',{vertexColors:true,roughness:.9});
 const lip=mat('#75473c'),fold=mat('#614538'),iris=mat('#956e3d'),scute=mat('#896b56'),shadow=mat('#362624');
 const veil=mat('#614f46',{side:T.DoubleSide}),rust=mat('#a15339'),patch=mat('#c5ad88');
 const profile=[[-.726,.004,.003,.006],[-.62,.072,.081,-.002],[-.49,.111,.118,-.016],[-.32,.204,.201,-.023],
  [-.127,.277,.273,-.006],[.081,.34,.322,.019],[.283,.369,.352,.035],[.43,.355,.316,.017],
  [.55,.281,.235,.006],[.664,.173,.138,-.026],[.71,.099,.074,-.062],[.735,0,0,-.067]];
 function point(u,a){
  const t=u*(profile.length-1),k=Math.min(Math.floor(t),profile.length-2);
  const [z,w,h,c]=profile[k].map((p,j)=>T.MathUtils.lerp(p,profile[k+1][j],t-k));
  const b=.061*Math.sin(11*a+7*z)*Math.cos(25*z)+.033*Math.sin(29*a+3*z)*Math.cos(71*z+3*Math.sin(7*a));
  const relief=1+b+.013*Math.cos(94*z+44*a);
  return [-w*Math.sin(a)*relief,c+h*Math.cos(a)*relief,z];
 }
 const body=taperedSkin(g,coat,point,187,124).mesh;
 const clay=new T.Color('#7c6354'),grey=new T.Color('#c8bca8'),maroon=new T.Color('#732e22'),turf=new T.Color('#444338');
 reefPigment(body,(x,y,z,i)=>{
  const v=Math.sin(25*z+3*Math.sin(13*y))+Math.sin(28*x+28*y+14*z)+.53*Math.cos(i*2.43);
  const c=clay.clone().lerp(grey,T.MathUtils.smoothstep(v,.17,1.82));
  c.lerp(maroon,T.MathUtils.smoothstep(-v,.81,1.95)).lerp(turf,.88*T.MathUtils.smoothstep(Math.sin(32*z+51*y+31*x)+.38*Math.cos(i*3),.41,1.14));
  return c.multiplyScalar(1+.13*Math.sin(i*41)+.126*Math.cos(131*z+22*x));
 });
 for(let j=0;j<126;j++){
  const u=.211+.485*((j*.618034)%1),a=Math.sin(j*2.47)*1.984,w=.005+.016*(.5+.5*Math.sin(37*j));
  const p=ell(g,[patch,rust,scute,fold,scute][j%5],point(u,a),[w*1.28,w,w*.81]);
  p.rotation.z=a;p.rotation.x=j;
 }
 let last;
 for(let i=0;i<13;i++){
  const u=.626-i*.0352,[,y,z]=point(u,0);
  const h=.061+.035*Math.sin(i*3.7)+.04*Math.sin(i*Math.PI/13);
  const base=[0,y-.067,z],tip=[0,y+h,z-.059];
  const spine=tooth(g,0,y+.5*h-.037,z-.019,h+.099,false);
  spine.material=i%3?fold:scute;spine.rotation.x=-.366;spine.name='dorsal-spine';
  ell(g,i%3?scute:rust,[0,y+.012,z],[.049,.053,.045]).rotation.x=-.41;
  if(last)staticWeb(g,veil,[last.base,last.tip,base,tip],[0,1,2,2,1,3]);
  last={base,tip};
 }
 const jaw=joint(g,0,-.02,.424);
 const chin=make(jaw,new T.SphereGeometry(1,62,42),coat,[0,-.086,.142],[.27,.157,.19]);
 chin.rotation.x=-.438;
 reefPigment(chin,(x,y,z)=>clay.clone().lerp(maroon,.27+.211*Math.cos(17*y-5*z)).lerp(grey,.31+.27*Math.cos(26*x+7*Math.sin(12*y))));
 ell(g,shadow,[0,.018,.598],[.223,.103,.086]);
 // Broad pectorals have a fleshy base. Keep the gill plate under the skin.
 function mottled(p,center,scale){
  const m=make(p,new T.SphereGeometry(1,30,20),coat,center,scale);
  return reefPigment(m,(x,y,z)=>clay.clone().lerp(maroon,.3+.24*Math.cos(19*y-11*x)).lerp(grey,.21+.18*Math.cos(22*x+4*Math.sin(17*y))));
 }
 for(const s of [-1,1]){
  const mouth=[[0,.112,.644],[s*.106,.084,.64],[s*.19,.018,.603],[s*.235,-.036,.565],[s*.265,-.085,.52]];
  line(g,shadow,mouth,.027);
  line(g,scute,mouth.map(([x,y,z])=>[x,y+.027,z-.016]),.031);
  line(jaw,lip,mouth.map(([x,y,z])=>[x,y-.012,z-.402]),.041);
  line(g,fold,[[s*.151,.193,.49],[s*.263,.065,.461],[s*.294,-.044,.437],[s*.228,-.172,.428]],.036);
  mottled(g,[s*.147,.274,.45],[.123,.088,.106]);
  ell(g,iris,[s*.19,.302,.507],[.033,.031,.039]);
  ell(g,eye,[s*.2,.313,.525],[.019,.018,.021]);
  for(let k=0;k<6;k++){
   const a=.65*k-.473;
   mottled(g,[s*(.174+.076*Math.cos(a)),.302+.05*Math.sin(a),.49-.018*Math.cos(a*1.35)],[.039,.024+.008*Math.sin(k*7),.027]);
  }
  const operculum=make(g,new T.SphereGeometry(1,42,32),coat,[s*.301,.01,.263],[.068,.207,.144]);
  reefPigment(operculum,(x,y,z)=>turf.clone().lerp(clay,.5+.48*Math.sin(9*y+2*Math.cos(7*x-12*z))).lerp(grey,.14+.14*Math.cos(22*x+8*Math.sin(11*y))));
  const fin=rayFin(g,veil,[s*.298,-.047,.221],
   [[s*.071,.122,-.091],[s*.16,.089,-.282],[s*.203,-.036,-.411],[s*.189,-.156,-.382],[s*.151,-.234,-.23],[s*.091,-.211,-.069],[s*.041,-.143,-.012]],'#ac8767',.006);
  fin.name='rock-fin';
  mottled(fin,[s*.041,-.021,-.091],[.068,.128,.123]).rotation.y=-s*.52;
  for(let k=0;k<10;k++){
   const pos=fin.children[k].geometry.parameters.path.getPoint(.86);
   ell(fin,k%3===1?fold:scute,pos.toArray(),[.023,.021,.024]);
  }
  upd.push((t,q)=>{
   operculum.scale.x=.068+.013*Math.sin(5*t);
   fin.rotation.z=s*.127*q*Math.sin(t*3.57);
  });
 }
 rayFin(g,veil,[0,.072,-.442],[[0,.129,.157],[0,.088,-.042],[0,.033,-.216],[0,0,-.114]],'#af875b',.005);
 const caudal=rayFin(g,veil,[0,0,-.623],[[0,.08,-.069],[0,.146,-.293],[0,.081,-.356],[0,-.032,-.365],[0,-.131,-.309],[0,-.063,-.04]],'#ad8b72',.006);
 upd.push((t,q)=>{
  jaw.rotation.x=.058*q*(1+Math.sin(5*t));
  caudal.rotation.y=.239*q*Math.sin(t*3.58);
 });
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
 const hi={fang:livingFang,barreleye:livingBarrel,dragon:livingContinuousEel,gulper:livingContinuousEel,vampire:veiledSwimmer,glass:glassSquid,dumbo:veiledSwimmer,blob:demersalFish,tube:livingRiftia,isopod:livingIsopod,snailfish:demersalFish,goblin:deepShark,frilled:deepShark,crown:helmetJelly,atolla:livingCoronates,yeti:livingYeti,snail:livingScaledSnail,orca:livingWhales,sperm:livingWhales,giantsquid:(_,g,u)=>architeuthis(g,u),colossal:colossalSquid,tiger:livingStreamFish,hammer:livingStreamFish,sword:livingStreamFish,sail:livingStreamFish,barracuda:livingBarracuda,rings:livingBlueRings,mantis:livingMantis,boxjelly:livingBoxJelly,stone:livingStone,moray:livingMoray}[d.variant];
 if(!hi)throw Error('Missing QA builder '+d.variant);hi(d,group,updates);
 }else switch(d.family){
 case 'fish':bodyFish(d,group,skin,fin,updates);break;
 case 'eel':serpentine(d,group,skin,fin,updates);break;
 case 'cephalopod':cephalopod(d,group,skin,fin,updates);break;
 case 'jelly':medusa(d,group,skin,fin,updates);break;
 case 'benthic':benthic(d,group,skin,fin,updates);break;
 default:throw new Error('Unsupported living draft '+d.family);
 }
 return {group,update(t,act='cruise'){const q=act==='attack_surge'?1:act==='idle_swim'?.35:.65;for(const f of updates)f(t,q,act);if(!['SV013','SV014','SV017','SV018','SV032','SV034'].includes(d.id))group.rotation.z=.023*Math.sin(t*1.7);}};
}
