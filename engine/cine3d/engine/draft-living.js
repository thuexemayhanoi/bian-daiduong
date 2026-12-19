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
export function buildLivingDraft(d){
 const group=new T.Group(),updates=[],skin=mat(d.color),fin=mat(d.accent,{side:T.DoubleSide});
 switch(d.family){
 case 'fish':bodyFish(d,group,skin,fin,updates);break;
 case 'eel':serpentine(d,group,skin,fin,updates);break;
 case 'cephalopod':cephalopod(d,group,skin,fin,updates);break;
 case 'jelly':medusa(d,group,skin,fin,updates);break;
 case 'benthic':benthic(d,group,skin,fin,updates);break;
 default:throw new Error('Unsupported living draft '+d.family);
 }
 return {group,update(t,act='cruise'){const q=act==='attack_surge'?1:act==='idle_swim'?.35:.65;for(const f of updates)f(t,q);group.rotation.z=.023*Math.sin(t*1.7);}};
}
