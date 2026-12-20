import { neogeneAnimal } from './asset-neogene.js';
import * as THREE from 'three';

const TAU=2*Math.PI;
const sph=new THREE.SphereGeometry(1,16,12);
const materials=new Map();
function mat(color,opts={}){
 const key=JSON.stringify([color,opts]);
 if(!materials.has(key))materials.set(key,new THREE.MeshStandardMaterial({color,roughness:.63,side:THREE.DoubleSide,...opts}));
 return materials.get(key);
}
function mesh(g,geo,m,x=0,y=0,z=0) {
 const o=new THREE.Mesh(geo,m); o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;g.add(o);return o;
}
function obj(g,x=0,y=0,z=0){ const c=new THREE.Group();c.position.set(x,y,z);g.add(c);return c;}
function egg(g,m,p,s){const o=mesh(g,sph,m,...p);o.scale.set(...s);return o;}
function loft(p,m,stations,n=22){
 const pos=[],idx=[];
 for(const [z,w,h,cy=0] of stations)for(let j=0;j<n;j++){
  const a=TAU*j/n; pos.push(w*Math.cos(a),cy+h*Math.sin(a),z);
 }
 for(let k=0;k<stations.length-1;k++)for(let j=0;j<n;j++){
  const a=k*n+j,b=k*n+((j+1)%n);idx.push(a,b,a+n,b,b+n,a+n);
 }
 const geom=new THREE.BufferGeometry();geom.setIndex(idx);geom.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geom.computeVertexNormals();return mesh(p,geom,m);
}
function blade(g,m,points,th=.028){
 const p=new THREE.Shape();p.moveTo(...points[0]);for(const xy of points.slice(1))p.lineTo(...xy);p.closePath();
 return mesh(g,new THREE.ExtrudeGeometry(p,{depth:th,bevelEnabled:false}),m,0,0,-th/2);
}
function line(g,m,points,r=.018,segments=12){
 return mesh(g,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(v=>new THREE.Vector3(...v))),segments,r,6),m);
}
function eye(g,x,y,z,r){
 egg(g,mat('#1a2225',{roughness:.19}),[x,y,z],[r*.63,r,r]);
 egg(g,mat('#e1e9dc'),[x*1.02,y+r*.19,z+r*.24],[r*.20,r*.22,r*.22]);
}
const bell=new THREE.SphereGeometry(1,20,10,0,TAU,0,Math.PI*.58);
const bent=(v,m=1)=>Math.sin(v)*m;
function foil(g,m,side,l=.8,d=.6) {
 const a=blade(g,m,[[0,0],[side*l,.16],[side*l*.86,-d*.35],[side*l*.42,-d],[side*l*.08,-d*.85]]);
 a.rotation.x=-Math.PI*.48;return a;
}
function htail(g,m,wide=.76,length=.55){
 for(const side of [-1,1]){
  const o=blade(g,m,[[0,0],[side*wide,.10],[side*wide*.89,-length*.42],[side*wide*.43,-length],[side*wide*.10,-length*.60],[0,-length*.44]]);
  o.rotation.x=Math.PI*.50;
 }
}
function vtail(g,m,wide=.54,length=.55){
 const o=blade(g,m,[[0,.06],[-length*.7,wide],[-length,wide*.94],[-length*.52,0],[-length,-wide*.77],[-length*.72,-wide*.84],[0,-.06]]);o.rotation.y=-Math.PI/2;
}
function ears(g,m,x,y,z){for(const d of [-1,1])egg(g,m,[d*x,y,z],[.12,.14,.11]);}
function swim(up,g,t,q,style='tail'){
 const s=q==='attack_surge'?1.34:q==='idle_swim'?.64:1;
 if(style==='horizontal')up.rotation.x=.21*bent(t*3.2,s);
 else up.rotation.y=.32*bent(t*5.1,s);
 g.rotation.z=.075*bent(t*1.8,s);
 g.rotation.x=.043*bent(t*2.4,s);
}
function turtle(p,mode){
 const mythical=mode==='island',shell=mat(mythical?'#746342':'#655837'),scute=mat(mythical?'#817d4d':'#877d53'),skin=mat(mythical?'#5d6248':'#6b8270'),pale=mat('#b5aa75');
 egg(p,shell,[0,.16,0],[.69,.45,.91]);egg(p,pale,[0,-.15,.01],[.60,.16,.82]);
 for(let i=-1;i<=1;i++)for(let j=-2;j<=2;j++){
  const x=i*.28,z=j*.255;const s=Math.sqrt(Math.max(0,1-(x/.69)**2-(z/.91)**2));
  const q=mesh(p,new THREE.CylinderGeometry(.139,.148,.033,6),scute,x,.17+.44*s,z);
  q.rotation.z=-i*.23;q.rotation.x=j*.12;
 }
 egg(p,skin,[0,-.02,.78],[.17,.14,.30]);egg(p,skin,[0,.02,1.02],[.20,.19,.28]);
 for(const s of [-1,1])eye(p,s*.164,.085,1.10,.042);
 if(mythical){
  const rock=mat('#716552'),grass=mat('#637341');
  for(let i=0;i<12;i++){const a=i*2.399;const r=.10+.13*((i*7)%5);egg(p,i%3?rock:grass,[Math.cos(a)*r,.61+.022*(i%3),Math.sin(a)*r],[.09+i*.004,.05+(i%4)*.037,.12]);}
 }
 const joints=[];
 for(const s of [-1,1])for(const row of [0,1]){
  const o=obj(p,s*.52,-.055,row?-.53:.43);
  const f=foil(o,skin,s,row?.29:.81,row?.33:.62);f.rotation.y=s*-.34;joints.push([o,s,row]);
 }
 const tail=obj(p,0,-.07,-.78); egg(tail,skin,[0,0,-.15],[.08,.065,.23]);
 return (t,q)=>{const f=q==='attack_surge'?1.3:.87;for(const [o,s,r] of joints){o.rotation.z=s*.43*bent(t*3.6+r*.8,f);o.rotation.y=s*.13*bent(t*3.6+r*.8,f);} swim(tail,p,t,q);};
}
const sideBend=s=>s*.29;
function seal(p){
 const dark=mat('#26282a'),web=mat('#898579'),pale=mat('#c4bda9'),lip=mat('#5d5148');
 // Build the coat into the mesh. Spots follow both the taper and the swimming pose.
 const rings=[[-1.04,.018,.027,0],[-.96,.113,.102,0],[-.79,.21,.17,0],[-.51,.273,.226,.009],
   [-.23,.31,.267,.01],[.07,.307,.259,.013],[.27,.269,.235,.017],[.48,.204,.18,.023],
   [.601,.182,.156,.034],[.664,.186,.164,.043],[.699,.185,.167,.045],[.741,.182,.163,.044],[.789,.171,.148,.046],
   [.879,.135,.105,.022],[.951,.08,.067,.012],[.99,0,0,.01]];
 const rows=[];
 for(let i=1;i<rings.length;i++)for(let j=0;j<10;j++)rows.push(rings[i-1].map((v,k)=>v+(rings[i][k]-v)*j/10));
 rows.push(rings.at(-1));
 const coat=loft(p,mat('#ffffff',{vertexColors:true,roughness:.78}),rows,88);
 coat.name='coat';
 const colors=[],top=new THREE.Color('#645f57'),light=new THREE.Color('#c9bda7'),spot=new THREE.Color('#343536');
 for(const [z] of rows)for(let j=0;j<88;j++){
   const a=TAU*j/88,s=Math.sin(a);
   const fleck=Math.sin(42*z+2.8*Math.sin(5*a+1.6*z)+.56*Math.cos(24*z+7*a))*Math.cos(19*a+6*z+1.75*Math.sin(11*z-3*a))+.34*Math.sin(64*z-9*a);
   const c=top.clone().lerp(light,.52-.43*s+.07*Math.sin(11*a+9*z));
   c.lerp(spot,THREE.MathUtils.smoothstep(fleck,.49,.92)*.88*(1-THREE.MathUtils.smoothstep(z,.38,.81)));
   colors.push(...c.multiplyScalar(1+.06*Math.sin(149*z-29*a)).toArray());
 }
 coat.geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 const rear=obj(p,0,0,-.893),front=[];rear.name='hind';
 for(const s of [-1,1]){
   egg(p,web,[s*.136,.082,.848],[.025,.041,.05]);
   eye(p,s*.156,.082,.848,.030);
   egg(p,pale,[s*.047,.012,.934],[.063,.064,.066]);
   const nose=egg(p,dark,[s*.023,.056,.99],[.011,.029,.008]);nose.rotation.z=-s*.51;
   line(p,lip,[[0,-.031,.988],[s*.039,-.044,.96],[s*.099,-.03,.917],[s*.143,-.024,.84]],.004);
   for(let i=0;i<7;i++){
     const y=.032-i*.009;
     line(p,pale,[[s*.082,y,.956],[s*.152,y-.004,.995],[s*(.228+.054*Math.sin(i)),y-i*.006,1.015-i*.012]],.0022,8);
   }
   const f=obj(p,s*.218,-.082,.293);front.push(f);
   const hind=obj(rear,s*.065,0,0);
   for(const [node,back] of [[f,false],[hind,true]]){
     const blade=loft(node,web,[[-.436,0,0],[-.405,.072,.012],[-.34,.109,.019],[-.24,.087,.027],[-.14,.066,.038],[-.068,.062,.052],[0,.054,.045]],24);
     blade.name=back?'hindWeb':'foreWeb';
     for(let i=-2;i<=2;i++){
       line(node,web,[[i*.012,0,-.116],[i*.031,.014,-.265],[i*.046,0,-.36],[i*.031,0,-.412+.006*Math.abs(i)]],.009);
     }
   }
   hind.rotation.y=-s*.36;hind.rotation.z=s*.91;
 }
 return(t,q)=>{
   const phase=t*(q==='attack_surge'?5.37:3.9);
   rear.rotation.y=.42*bent(phase-.82);
   p.rotation.y=.094*bent(phase);p.rotation.z=.067*bent(phase*.6);
   front.forEach((f,i)=>{f.rotation.x=-.47+.16*bent(phase+.4);f.rotation.y=(i?1:-1)*(-.68+.14*bent(phase));});
 };
}
function bait(p){
 const school=[];const m=mat('#a2b6bb',{metalness:.14}),tint=mat('#6c8d94');
 for(let i=0;i<11;i++){
  const x=(((i*7)%11)-5)*.19,y=(((i*5)%11)-5)*.083,z=(((i*3)%11)-5)*.25;
  const a=obj(p,x,y,z);a.scale.setScalar(.47+(i%4)*.05);
  loft(a,m,[[-.45,.008,.012],[-.32,.087,.106],[0,.119,.146],[.26,.095,.115],[.47,0,0]],15);
  for(const s of [-1,1]){eye(a,s*.085,.055,.263,.030);line(a,tint,[[s*.105,.016,-.20],[s*.118,.013,0],[s*.092,.014,.27]],.009,6);}
  const tail=obj(a,0,0,-.42);vtail(tail,tint,.16,.18);
  school.push([a,tail,x,y,z,i*.57]);
 }
 return(t,q)=>{for(const [a,tail,x,y,z,i] of school){
  a.position.set(x+bent(t*1.4+i,.10),y+bent(t*1.22+i,.09),z+bent(t*1.74+i,.16));a.rotation.y=.22*bent(t*2.1+i);tail.rotation.y=bent(t*(q==='attack_surge'?10:7)+i,.42);
 }};
}
function snail(p){
 // Soft tissue envelope follows the lateral reference specimen, not a depth limit.
 const gel=mat('#ffffff',{vertexColors:true,roughness:.39});
 const base=mat('#be8875',{roughness:.47}),rim=mat('#e0aa8b',{transparent:true,opacity:.48,depthWrite:false});
 const veil=mat('#f1bc97',{transparent:true,opacity:.53,depthWrite:false,roughness:.47});
 const rings=[[-1.04,0,0,.04],[-.96,.009,.012,.04],[-.84,.019,.021,.043],[-.7,.029,.033,.046],
  [-.54,.041,.047,.047],[-.31,.055,.062,.047],[-.12,.067,.081,.038],[.036,.086,.11,.023],
  [.177,.134,.139,.002],[.254,.175,.185,-.034],[.344,.196,.201,-.043],[.455,.201,.202,-.039],
  [.582,.187,.19,-.024],[.657,.173,.176,-.019],[.702,.159,.157,-.018],[.751,.136,.131,-.026],[.817,.092,.089,-.047],
  [.862,.036,.048,-.051],[.875,0,0,-.052]];
 const dense=[];
 for(let i=1;i<rings.length;i++)for(let j=0;j<4;j++)dense.push(rings[i-1].map((v,k)=>v+(rings[i][k]-v)*j/4));
 dense.push(rings.at(-1));
 const trunk=loft(p,gel,dense,40),color=[];
 const cream=new THREE.Color('#e5c4a6'),rose=new THREE.Color('#c8837c'),gut=new THREE.Color('#ac735f');
 for(const [z] of dense)for(let j=0;j<40;j++){
   const a=TAU*j/40,y=Math.sin(a);
   const c=cream.clone().lerp(rose,.50*Math.exp(-32*(z-.56)**2)+.13*(1-y));
   c.lerp(gut,.41*Math.exp(-28*(z-.307)**2-3*(y+.16)**2)+.38*Math.exp(-15*y*y-3*(z+.4)**2));
   color.push(...c.multiplyScalar(1+.044*Math.sin(83*z+5*a)+.023*Math.cos(163*z-15*a)).toArray());
 }
 trunk.geometry.setAttribute('color',new THREE.Float32BufferAttribute(color,3));trunk.name='gel';
 const flex=[trunk],arms=[];
 for(const s of [-1,1]){
   eye(p,s*.133,.024,.741,.018);
   line(p,base,[[0,-.079,.872],[s*.063,-.092,.835],[s*.123,-.096,.761],[s*.162,-.077,.683]],.005);
   line(p,base,[[s*.182,.049,.549],[s*.195,-.015,.534],[s*.182,-.092,.55]],.005);
   const fan=obj(p,s*.159,.018,.561);
   const vertices=[0,0,0],ix=[];
   for(let i=0;i<=22;i++){
     const a=-.12+i*.154,round=Math.sin(Math.PI*i/22);
     const x=s*(.039+.111*round),y=-.072-.127*Math.cos(a),z=-.044-.205*round;
     vertices.push(x,y,z);
     if(i>0)ix.push(0,i,i+1);
     if(i%2===0)line(fan,rim,[[0,0,0],[x*.55,y*.55,z*.55],[x,y,z]],.0024,5);
   }
   const geo=new THREE.BufferGeometry();
   geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geo.setIndex(ix);geo.computeVertexNormals();
   mesh(fan,geo,veil).name='chestFan';arms.push(fan);
   const border=[],idx=[];
   for(const [z,w,h,cy] of dense){
     if(z>(s>0?.594:.193))break;
     const depth=.054*THREE.MathUtils.smoothstep(z,-1.05,-.74)*(1-THREE.MathUtils.smoothstep(z,s>0?.34:-.11,s>0?.6:.21));
     const k=border.length/3;
     border.push(0,cy+s*h*.72,z,0,cy+s*(h+depth),z);
     if(k>0)idx.push(k-2,k,k+1,k-2,k+1,k-1);
   }
   const wing=new THREE.BufferGeometry();
   wing.setAttribute('position',new THREE.Float32BufferAttribute(border,3));wing.setIndex(idx);wing.computeVertexNormals();
   const edge=mesh(p,wing,veil);edge.name='softFin';flex.push(edge);
 }
 const rest=flex.map(m=>m.geometry.attributes.position.array.slice());
 return(t,q)=>{
   const phase=t*(q==='attack_surge'?6.9:4.76);
   flex.forEach(({geometry},k)=>{
     const pos=geometry.attributes.position;
     for(let i=0;i<pos.count;i++){
       const z=rest[k][3*i+2],u=Math.max(0,.27-z);
       pos.setX(i,rest[k][3*i]+.135*u*u*Math.sin(phase-u*3.3));
     }
     pos.needsUpdate=true;geometry.computeVertexNormals();geometry.computeBoundingBox();geometry.computeBoundingSphere();
   });
   arms.forEach((arm,i)=>arm.rotation.z=(i?1:-1)*.28*Math.sin(phase+.6));
   p.rotation.y=.057*Math.sin(phase);p.rotation.z=.045*Math.sin(phase*.68);
 };
}
function amphipod(p){
 // SV071: original proxy based on lateral silhouette in Jamieson & Weston,
 // J. Crust. Biol. 2023 fig. 1E and Kobayashi et al. fig. 1. Not a specimen mesh.
 const cuticle=mat('#ffffff',{vertexColors:true,roughness:.47});
 const coxaMat=mat('#98613c',{roughness:.41});
 const limbMat=mat('#c29a7a',{roughness:.50}), distal=mat('#e3b894',{roughness:.46});
 const eyeMat=mat('#92552a',{roughness:.40}), heel=mat('#bc8966',{roughness:.42});
 const thorax= obj(p), pleon=obj(p,0,.002,-.37);
 const detailed=(root,stations,opt={})=>{
   const N=26, pos=[],color=[],idx=[];
   const dark=new THREE.Color(opt.shadow??'#995b31'),lit=new THREE.Color(opt.dorsal??'#d1a264');
   const edge=new THREE.Color(opt.edge??'#835330'),v=new THREE.Color();
   for(let k=0;k<stations.length;k++){
     const [z,w,h,cy,blend=0]=stations[k];
     for(let j=0;j<N;j++){
       const q=TAU*j/N, sin=Math.sin(q),cos=Math.cos(q);
       const left=cos<0?-1:1;
       const x=left*Math.pow(Math.abs(cos),.91);
       pos.push(w*x,cy+h*sin,z);
       const mottling=.19*Math.sin(q*6.5+z*53)+.111*Math.sin(q*13.2-z*89);
       v.lerpColors(dark,lit,Math.min(1,Math.max(0,.56+.32*sin+mottling)));
       v.lerp(edge,blend);
       color.push(v.r,v.g,v.b);
     }
   }
   for(let k=0;k<stations.length-1;k++)for(let j=0;j<N;j++){
     const a=k*N+j,b=k*N+(j+1)%N;idx.push(a,b,a+N,b,b+N,a+N);
   }
   const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(color,3));geo.setIndex(idx);geo.computeVertexNormals();
   return mesh(root,geo,cuticle);
 };
 // Sediment-facing edge is broad through the thorax. Long, thin body is
 // elliptical laterally (about .28 max rendered width vs .48 depth).
 const tFit=[[-.39,.075,.13,-.01],[-.31,.111,.183,.034],[-.21,.125,.219,.062],[-.10,.138,.238,.066],[.025,.145,.24,.064],[.15,.143,.232,.054],[.275,.128,.205,.043],[.39,.101,.174,.019],[.50,.088,.144,.009],[.59,.034,.077,.003]];
 const ridge=[];
 for(let i=0;i<tFit.length-1;i++){
   const [za,w,h,y]=tFit[i],[zb,w2,h2,y2]=tFit[i+1], sp=zb-za;
   // Grooves overlap shallowly before each shell plate; never split into beads.
   ridge.push([za,w*.957,h*.958,y,.34],
    [za+sp*.16,w*1.015,h*1.015,y+(y2-y)*.16,.025],
    [za+sp*.67,(w+w2)*.511,(h+h2)*.509,y+(y2-y)*.67,.045],
    [zb-sp*.10,w2*1.002,h2*1.002,y2,.085]);
 }
 ridge.push([.598,.019,.04,-.008,.11],[.62,0,0,-.016,.1]);detailed(thorax,ridge);
 const aFit=[[-.61,0,0,-.23],[-.55,.036,.043,-.215],[-.46,.054,.071,-.171],[-.35,.072,.101,-.106],[-.22,.091,.126,-.031],[-.09,.092,.132,-.010],[.03,.082,.142,.009]];
 const aRidge=[];
 for(let i=0;i<aFit.length-1;i++){
  const [z,w,h,y]=aFit[i],[z2,w2,h2,y2]=aFit[i+1];
  aRidge.push([z,w*.91,h*.934,y,.39],
    [z+.13*(z2-z),w*1.019,h*1.027,y+.13*(y2-y),.12],
    [(z+z2)*.5,(w+w2)*.509,(h+h2)*.517,(y+y2)*.5,.01],
    [z+.89*(z2-z),w2*.97,h2*.99,y2,.10]);
 }
 aRidge.push(aFit.at(-1));detailed(pleon,aRidge,{dorsal:'#c69b5e',shadow:'#925834'});
 // No black beads: sessile low-contrast structures against the head surface.
 for(const d of [-1,1]){
  const e=egg(thorax,eyeMat,[d*.091,.046,.466],[.007,.021,.022]);e.rotation.x=-.47;
  egg(thorax,coxaMat,[d*.054,-.085,.525],[.028,.057,.059]);
 }
 const antenna=[],legs=[],swimlets=[];
 const seg=(root,c,a,b,r1,r2)=>{
   const m0=new THREE.Vector3(...a),m1=new THREE.Vector3(...b),v=m1.clone().sub(m0);
   const m=m0.clone().lerp(m1,.5),o=mesh(root,new THREE.CylinderGeometry(r2,r1,v.length(),7),c,m.x,m.y,m.z);
   o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());
   return o;
 };
 for(const d of [-1,1]){
   for(const k of [0,1]){
     const ap=obj(thorax,d*(.038+k*.014),.010-k*.049,.516-k*.004);
     const tips=k===0?[[0,0,0],[d*.044,.056,.062],[d*.123,.084,.20],[d*.158,.065,.28],[d*.182,.048,.37]]:
        [[0,0,0],[d*.055,-.008,.086],[d*.113,-.038,.186],[d*.138,-.108,.214],[d*.147,-.124,.295]];
     for(let i=0;i<tips.length-1;i++){
       const r=[.014,.010,.006,.0032,.0017];
       seg(ap,i<2?limbMat:distal,tips[i],tips[i+1],r[i],r[i+1]);
       if(i>0)egg(ap,distal,tips[i],[r[i],r[i],r[i]]);
     }
     antenna.push([ap,d,k]);
   }
   for(let i=0;i<7;i++){
    const z=.36-i*.105, x=d*(i<2?.085:.108), y=-.102-(i<4?.019:0);
    const f=obj(thorax,x,y,z), width=[.039,.053,.056,.073,.063,.052,.042][i],cy=[.069,.078,.092,.101,.067,.055,.046][i];
    const plate=obj(thorax,x+d*(i<2?.025:.031),y+.055,z);
    const shield=blade(plate,coxaMat,[[0,cy*.82],[width*.91,cy*.51],[width*.69,-cy*.52],[width*.19,-cy*.99],[-width*.73,-cy*.81],[-width*.92,cy*.26]],.021);
    shield.name='coxa';shield.rotation.y=Math.PI/2;shield.rotation.z=.16-.047*i;
    line(plate,distal,[[d*.012,-cy*.47,-width*.62],[d*.013,-cy*.88,-width*.12],[d*.011,-cy*.77,width*.61]],.003,6);
    const dir=i<4?1:-1, fLen=i<2?.055:.078+(i%3)*.016;
    const a=[0,0,0],b=[d*.059,-fLen,dir*.029],v=[d*.082,-fLen-.036,dir*.055];
    seg(f,limbMat,a,b,.026,.018);
    seg(f,limbMat,b,v,.018,.013);
    egg(f,heel,v,[.014,.014,.014]);
    const upper=obj(f,...v), w=[d*.052,-.056,dir*.053], end=[d*.073,-.083,dir*.107];
    seg(upper,distal,[0,0,0],w,.013,.010);seg(upper,distal,w,end,.010,.005);
    const claw=[d*.062,-.095,dir*.131];seg(upper,heel,end,claw,.005,.0026);
    if(i<2){
      const palm=egg(upper,heel,[d*.062,-.067,.078],[.019,.028,.041]);
      palm.rotation.x=.39;palm.name='gnathopod';
      line(upper,distal,[[d*.062,-.095,.131],[d*.062,-.060,.126],[d*.065,-.045,.103]],.005,7);
    }
    legs.push([f,upper,d,i]);
   }
   for(let i=0;i<3;i++){
     const o=obj(pleon,d*(.062-i*.010),-.14+i*.012,-.13-i*.121);
     line(o,limbMat,[[0,0,0],[d*.039,-.055,-.021],[d*.081,-.066,-.076]],.009,6);
     const fl=blade(o,distal,[[0,0],[d*.035,-.037],[d*.088,-.060],[d*.076,-.094],[d*.030,-.058]],.008);fl.rotation.y=d*.42;
     swimlets.push([o,d,i]);
   }
   for(let i=0;i<3;i++){
     const root=[d*.032,-.157-i*.025,-.467-i*.049],end=[d*(.067+i*.014),-.235,-.603-i*.032];
     const stem=seg(pleon,heel,root,end,.018,.012);stem.name='uropod';
     for(const k of [-1,1])seg(pleon,distal,end,[end[0]+d*(.023+k*.017),-.223+k*.019,-.696-i*.026],.011,.0019);
   }
   const tip=loft(pleon,coxaMat,[[-.68,0,0,-.218],[-.612,.018,.024,-.225],[-.538,.017,.034,-.215]]);
   tip.position.x=d*.012;tip.name='telsonLobe';
 }
 return(t,q)=>{
   const active=q==='attack_surge', idle=q==='idle_swim',
     omega=idle?3.9:active?9.1:6.2,gain=idle?.42:active?1.12:.78;
   for(const [base,end,d,i] of legs){
     const wave=t*omega-.73*i+(d>0?.62:0);
     base.rotation.x=.27*gain*bent(wave);
     base.rotation.z=d*(.055+.12*gain*bent(wave+.98));
     end.rotation.x=.34*gain*bent(wave+.88);
     end.rotation.z=-d*.11*gain*bent(wave+.65);
   }
   for(const [base,d,i] of swimlets){base.rotation.x=.31*gain*bent(t*omega*1.22-i*.74);base.rotation.z=d*.09*gain*bent(t*omega*1.22-i*.74);}
   for(const [base,d,k] of antenna){base.rotation.y=d*.07*gain*bent(t*omega*.43+k);base.rotation.x=.08*gain*bent(t*omega*.65+k*.79);}
   pleon.rotation.x=.115*gain*bent(t*omega*.76-.40)-(active?.11:0);
   p.rotation.x=.074*gain*bent(t*omega*.55);
   p.rotation.z=.085*gain*bent(t*omega*.51+.45);
 };
}
function vent(p){
 const shrimp=obj(p,-.46,.02,.13),crab=obj(p,.43,-.05,-.02);
 const white=mat('#eee4cc'),cream=mat('#dfbda9'),shell=mat('#c9a994'),claw=mat('#b3836c');
 const tails=[];
 for(let i=0;i<6;i++){
  const z=.26-.11*i,k=obj(shrimp,0,-.016*i,z);egg(k,i%2?white:cream,[0,0,0],[.095-.006*i,.084-.006*i,.123]);tails.push(k);
 }
 htail(obj(shrimp,0,-.091,-.27),cream,.15,.16);
 for(const s of [-1,1]){
  eye(shrimp,s*.053,.057,.39,.015);
  line(shrimp,white,[[s*.042,.024,.33],[s*.13,.096,.55],[s*.224,.1,.71]],.006);
  for(let i=0;i<5;i++)line(shrimp,cream,[[s*.055,-.034,.28-i*.072],[s*.099,-.10,.27-i*.070],[s*.13,-.132,.325-i*.075]],.009,6);
 }
 egg(crab,shell,[0,0,0],[.26,.124,.214]);
 const legs=[];
 for(const s of [-1,1]){
  for(let i=0;i<4;i++){
   const k=obj(crab,s*.149,-.015,.10-i*.081);line(k,shell,[[0,0,0],[s*.126,.02,-.04],[s*.215,-.09,-.076]],.022,8);legs.push([k,s,i]);
  }
  const k=obj(crab,s*.146,.004,.12);egg(k,claw,[s*.137,0,.115],[.109,.048,.075]);
  line(k,claw,[[s*.108,0,.136],[s*.12,.007,.21],[s*.152,.005,.245]],.018,7);
  line(k,claw,[[s*.159,0,.142],[s*.184,.003,.21],[s*.178,.002,.24]],.014,7);
  eye(crab,s*.084,.074,.167,.021);
 }
 return(t,q)=>{for(let i=0;i<tails.length;i++)tails[i].rotation.x=.30*bent(t*6+i*.45);for(const [k,s,i] of legs)k.rotation.y=s*.24*bent(t*4+i*.6);p.rotation.y=.08*bent(t*2);};
}
function jelly(p){
 const marks=[];const gelatin=mat('#c5d6ea',{transparent:true,opacity:.51,depthWrite:false,roughness:.38}),trim=mat('#ded2e7',{transparent:true,opacity:.65,depthWrite:false});
 for(let i=0;i<3;i++){
  const root=obj(p,i===0?0:i===1?.6:-.62,(i===1?-.30:.10),(i===2?-.63:.17)*i/2);
  root.scale.setScalar(i===0?1:i===1?.65:.59);
  const b=mesh(root,bell,gelatin,0,.28,0);b.scale.set(.54,.24,.54);
  const rim=mesh(root,new THREE.TorusGeometry(.527,.015,5,28),trim,0,.226,0);rim.rotation.x=Math.PI/2;
  for(let j=0;j<11;j++){
   const a=TAU*j/11,x=Math.cos(a),z=Math.sin(a);
   line(root,trim,[[x*.42,.225,z*.42],[x*.37,-.02,z*.39],[x*(.36+.05*bent(j)),-.31,z*.35],[x*.32,-.52-.06*bent(j),z*.41]],.009);
   if(j%3===0)egg(root,trim,[x*.125,.245,z*.125],[.09,.029,.07]);
  }
  marks.push([root,b,i]);
 }
 return(t,q)=>{for(const [o,b,i] of marks){const s=bent(t*2.8+i,.08);b.scale.set(.54+s,.25-s*.49,.54+s);o.rotation.z=bent(t*1.45+i,.135);o.position.y=(i===1?-.30:.10)+bent(t*1.3+i,.09);}};
}
function squid(p){
 const marks=[];const m=mat('#b98073'),f=mat('#d8a197');
 for(let i=0;i<5;i++){
  const g=obj(p,(i-2)*.31,(i%2)*.25-.12,((i*3)%5-2)*.28);g.scale.setScalar(.66+i*.047);
  loft(g,m,[[-.56,.016,.018],[-.4,.10,.098],[-.15,.131,.124],[.11,.118,.111],[.22,.058,.067]]);
  for(const s of [-1,1]){foil(obj(g,s*.09,0,-.25),f,s,.18,.29);eye(g,s*.096,.013,.16,.032);}
  const arms=[];
  for(let j=0;j<10;j++){
   const a=TAU*j/10;const h=obj(g,.059*Math.cos(a),.057*Math.sin(a),.14);
   const L=j<2?.57:.34+(j%2)*.06;
   line(h,f,[[0,0,0],[.04*Math.cos(a),.04*Math.sin(a),L*.35],[.114*Math.cos(a),.10*Math.sin(a),L*.75],[.13*Math.cos(a),.12*Math.sin(a)+.028,L]],j<2?.014:.017,10);arms.push([h,a]);
  }
  marks.push([g,arms,i]);
 }
 return(t,q)=>{for(const [g,arms,i] of marks){
  g.rotation.y=bent(t*3+i,.37);g.position.y=(i%2)*.25-.12+bent(t*2+i,.055);
  for(const [h,a] of arms){h.rotation.x=bent(t*6+i+a,.22);h.rotation.y=bent(t*4.5+i+a,.19);}
 }};
}
function benthos(p,anemone){
 if(anemone){
  const rock=mat('#79634c'),tip=mat('#e0a494'),col=mat('#af6b65'),sand=mat('#9d8c65'),branches=[];
  egg(p,sand,[0,-.15,0],[.92,.11,.73]);
  for(let i=0;i<7;i++){
    const x=-.57+i*.169,z=.16*Math.sin(i*2);const g=obj(p,x,-.071,z);
    line(g,rock,[[0,0,0],[.02,.22,.01],[.075,.39+(i%3)*.08,.031]],.047,10);
    for(const s of [-1,1]){
      const y=.12+.04*(i%3);line(g,rock,[[.02,y,.006],[s*.109,y+.125,.029],[s*.133,y+.24,-.006]],.026,8);
      egg(g,mat('#bc8367'),[s*.133,y+.24,-.006],[.026,.035,.026]);
    }
  }
  const a=obj(p,.36,-.091,.29);
  egg(a,col,[0,.08,0],[.14,.17,.12]);
  for(let i=0;i<17;i++){
    const o=obj(a,.067*Math.cos(TAU*i/17),.15,.062*Math.sin(TAU*i/17)),x=Math.cos(TAU*i/17),z=Math.sin(TAU*i/17);
    line(o,tip,[[0,0,0],[x*.053,.116,z*.052],[x*.101,.186+(i%4)*.007,z*.096],[x*.109,.213,z*.12]],.013,9);branches.push([o,i]);
  }
  return(t,q)=>{for(const [o,i] of branches){o.rotation.x=.13*bent(t*2.4+i*.72);o.rotation.z=.11*bent(t*2.1+i*.47);}};
 }
 const sea=mat('#a85f47'),dots=mat('#d8835b'),cuke=mat('#6b554a'),cDots=mat('#9c7a61');
 const star=obj(p,-.43,0,.16),c=obj(p,.41,-.008,-.14);
 egg(star,sea,[0,0,0],[.17,.078,.165]);
 for(let i=0;i<5;i++){
   const a=obj(star);a.rotation.y=i*TAU/5;
   loft(a,sea,[[.08,.113,.055],[.19,.094,.049],[.33,.063,.033],[.48,.027,.017],[.53,.006,.006]],12);
   for(let j=0;j<3;j++)egg(a,dots,[0,.048-.007*j,.19+j*.091],[.023,.019,.020]);
 }
 loft(c,cuke,[[-.50,.006,.025],[-.39,.157,.10],[-.17,.18,.142],[.16,.17,.122],[.37,.126,.08],[.44,.008,.008]]);
 for(let j=0;j<21;j++){const a=j*2.399;egg(c,cDots,[.138*Math.cos(a),.096+.035*Math.sin(a),-.35+j*.033],[.016,.013,.021]);}
 return(t,q)=>{star.rotation.z=.06*bent(t*.89);c.rotation.y=.08*bent(t*.68);};
}
function gull(p){
 const white=mat('#e5e5dd'),mantle=mat('#a3b0b4'),dark=mat('#475454'),bill=mat('#c79c54');
 egg(p,white,[0,0,0],[.26,.25,.56]);egg(p,white,[0,.17,.409],[.165,.181,.165]);
 const tip=mesh(p,new THREE.ConeGeometry(.065,.34,14),bill,0,.141,.616);tip.rotation.x=Math.PI/2;
 for(const s of [-1,1])eye(p,s*.129,.206,.473,.027);
 htail(obj(p,0,-.01,-.46),white,.262,.49);
 const wings=[];
 for(const s of [-1,1]){
  const a=obj(p,s*.18,.11,.064);foil(a,mantle,s,1.03,.51);
  const b=obj(a,s*.77,.01,-.22);foil(b,dark,s,.54,.42);wings.push([a,b,s]);
 }
 return(t,q)=>{const glide=q==='idle_swim'?.17:.58;for(const [a,b,s] of wings){a.rotation.z=s*glide*bent(t*6.3);b.rotation.z=s*glide*.48*bent(t*6.3-.58);}p.rotation.x=.057*bent(t*3);};
}
function serpent(p,makara){
 const skin=mat(makara?'#9f834b':'#4b746b'),under=mat(makara?'#b69b62':'#8b9979'),crest=mat(makara?'#ba794c':'#6a917b'),horn=mat('#d3c694');
 egg(p,skin,[0,.02,.78],[.29,.26,.36]);
 egg(p,skin,[0,-.074,1.04],[.19,.112,.32]);egg(p,under,[0,-.132,1.073],[.171,.061,.282]);
 for(const s of [-1,1]){
   eye(p,s*.245,.12,.92,.059);
   if(makara){line(p,horn,[[s*.12,-.08,.96],[s*.21,-.01,1.10],[s*.22,.112,1.22]],.026);}
   else{line(p,crest,[[s*.16,.15,.84],[s*.29,.36,.68],[s*.32,.37,.47]],.027);}
 }
 if(makara)line(p,skin,[[0,.025,1.15],[0,.14,1.33],[.02,.35,1.38],[.06,.36,1.56]],.087,13);
 const joints=[];let part=obj(p,0,0,.58);
 for(let i=0;i<12;i++){
   const r=.28*Math.pow(1-i/14,1.04);
   egg(part,skin,[0,0,-.13],[r,r*.82,.238]);
   egg(part,under,[0,-r*.55,-.14],[r*.73,r*.29,.177]);
   if(i<8){const o=mesh(part,new THREE.ConeGeometry(r*.27,r*.72,6),crest,0,r*.77,-.137);o.rotation.x=-.24;}
   joints.push(part);part=obj(part,0,0,-.285);
 }
 if(makara){const o=blade(part,crest,[[0,0],[-.14,.23],[-.43,.32],[-.35,.07],[-.45,-.10],[-.19,-.087]]);o.rotation.y=Math.PI/2;}
 return(t,q)=>{const s=q==='attack_surge'?.155:.085;for(let i=0;i<joints.length;i++)joints[i].rotation.y=s*bent(t*5-i*.73);p.rotation.x=.055*bent(t*2.5);};
}
function mermaid(p){
 const cloth=mat('#597767'),skin=mat('#a98673'),hair=mat('#27383c'),tailm=mat('#5e9585'),dark=mat('#32343a');
 egg(p,tailm,[0,-.066,.03],[.245,.109,.251]);egg(p,cloth,[0,.041,.31],[.228,.154,.337]);
 egg(p,skin,[0,.20,.64],[.17,.176,.18]);egg(p,hair,[0,.255,.585],[.184,.147,.171]);
 for(const s of [-1,1]) {
   eye(p,s*.083,.217,.764,.021);
   line(p,skin,[[s*.161,.06,.52],[s*.32,.06,.365],[s*.43,.025,.24],[s*.51,.1,.178]],.056);
   line(p,hair,[[s*.111,.253,.596],[s*.145,.238,.425],[s*.12,.161,.233],[s*.145,.106,.147]],.048);
 }
 const j=obj(p,0,-.08,-.10),tail=obj(j,0,0,-.65);
 loft(j,tailm,[[-.70,.041,.04],[-.49,.087,.067],[-.24,.149,.087],[.09,.218,.112],[.21,.183,.07]]);
 for(const s of [-1,1])for(let i=0;i<7;i++)egg(j,cloth,[s*(.14-i*.014),.066-i*.002,.10-i*.089],[.031,.018,.038]);
 htail(tail,tailm,.46,.36);
 return(t,q)=>{swim(j,p,t,q,'horizontal');tail.rotation.x=.21*bent(t*4.7-.55);p.rotation.y=.073*bent(t*1.8);};
}
// Refined SV072–076 only. Organism references and measured limitations are in docs/assets.
function refinedMembrane(root,m,start,curves,sx=1,angles=[0,0,0]){
 const path=new THREE.Shape();path.moveTo(start[0],start[1]);
 for(const c of curves)path.bezierCurveTo(...c);path.closePath();
 const mesh0=mesh(root,new THREE.ExtrudeGeometry(path,{depth:.014,bevelEnabled:true,bevelSegments:2,steps:1,curveSegments:8,bevelThickness:.007,bevelSize:.006}),m);
 mesh0.scale.x=sx;mesh0.rotation.set(...angles);return mesh0;
}
function refinedJoint(root,m,a,b,r1,r2){
 const x=new THREE.Vector3(...a),y=new THREE.Vector3(...b),d=y.clone().sub(x),c=x.clone().lerp(y,.5);
 const g=mesh(root,new THREE.CylinderGeometry(r2,r1,d.length(),8),m,c.x,c.y,c.z);
 g.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return g;
}
function refinedVent(p){
 const shrimp=obj(p,-.60,.23,-.04),crab=obj(p,.63,-.052,-.11);
 shrimp.rotation.y=.29;crab.rotation.y=-.19;
 const ceph=mat('#c7b49d',{roughness:.45}),cream=mat('#e6d3b8',{roughness:.43}),edge=mat('#b99179');
 const shell=mat('#a38770',{roughness:.52}),joint=mat('#8b674f'),claw=mat('#bc9b80',{roughness:.44});
 loft(shrimp,ceph,[[-.105,.067,.081,-.02],[.03,.105,.111,.012],[.22,.133,.122,.018],[.354,.101,.093,.024],[.412,.056,.049,.018],[.46,.01,.012,.02]]);
 const rostrum=refinedMembrane(obj(shrimp,0,.073,.315),cream,[0,0],[[.08,.066,.127,.053,.20,.014],[.12,.002,.07,-.038,0,0]],1,[0,-Math.PI/2,0]);
 const tailParts=[];let chain=obj(shrimp,0,-.027,-.06);
 for(let i=0;i<6;i++){
   const w=.102-.0105*i,h=.090-.0095*i;
   loft(chain,i%2?cream:ceph,[[-.114,w*.81,h*.83,-.002],[-.087,w*.94,h*.91,0],[-.04,w,h,.008],[.026,w*.82,h*.77,.008]]);
   tailParts.push(chain);
   chain=obj(chain,0,-.019,-.105);
 }
 const fan=obj(chain,0,.007,-.019);
 for(const s of [-1,1]){const l=refinedMembrane(fan,cream,[0,0],[[.1,.015,.19,-.008,.208,-.048],[.205,-.11,.10,-.15,.01,-.081],[0,-.06,-.007,-.04,0,0]],s,[Math.PI/2,0,0]);}
 refinedMembrane(fan,edge,[0,.011],[[.036,-.047,.053,-.13,.004,-.177],[-.023,-.13,-.052,-.095,0,.011]],1,[Math.PI/2,0,0]);
 const feel=[],paddles=[],scuttles=[],pincers=[];
 for(const s of [-1,1]){
  const a=obj(shrimp,s*.058,.038,.338);
  line(a,cream,[[0,0,0],[s*.14,.084,.21],[s*.249,.112,.39],[s*.414,.047,.56]],.006,16);
  line(a,edge,[[0,-.02,0],[s*.10,-.07,.112],[s*.179,-.08,.258]],.004,12);feel.push([a,s]);
  for(let i=0;i<5;i++){
   const a=obj(shrimp,s*.073,-.051,.265-i*.073);
   const x=[0,0,0],b=[s*.075,-.082,-.008],c=[s*.139,-.096,.026],d=[s*.164,-.129,.061];
   refinedJoint(a,ceph,x,b,.017,.012);refinedJoint(a,cream,b,c,.011,.009);refinedJoint(a,cream,c,d,.009,.003);
   paddles.push([a,s,i]);
  }
 }
 loft(crab,shell,[[-.26,.08,.065,-.025],[-.197,.24,.085,-.017],[-.099,.308,.115,.003],[.07,.319,.104,.012],[.16,.286,.083,.007],[.228,.17,.062,-.004],[.262,.073,.04,-.013]]);
 const shield=egg(crab,claw,[0,-.073,.044],[.185,.037,.167]);
 for(const s of [-1,1]){
  for(let i=0;i<4;i++){
   const a=obj(crab,s*(.256-i*.016),-.035,.129-i*.094),sweep=(.90-i*.59),back=.031*i;
   const b=[s*(.122+i*.007),.047,-back+.04*sweep], c=[s*(.243+i*.008),-.033,-back+.076*sweep],d=[s*(.294+i*.002),-.128,-back+.124*sweep];
   refinedJoint(a,shell,[0,0,0],b,.034,.027);egg(a,joint,b,[.027,.024,.026]);refinedJoint(a,claw,b,c,.026,.020);refinedJoint(a,claw,c,d,.019,.004);
   scuttles.push([a,s,i]);
  }
  const shoulder=obj(crab,s*.19,-.030,.127),w=obj(shoulder,s*.173,.009,.165);
  refinedJoint(shoulder,shell,[0,0,0],[s*.17,.009,.165],.042,.038);
  const palm=egg(w,claw,[s*.033,0,.064],[.093,.061,.112]);palm.rotation.y=s*.20;
  line(w,joint,[[s*.056,0,.114],[s*.114,.003,.193],[s*.085,0,.237]],.024);
  const finger=obj(w,-s*.023,0,.103);line(finger,claw,[[0,0,0],[-s*.043,.006,.070],[s*.01,.003,.127]],.023);
  egg(crab,joint,[s*.096,.041,.214],[.033,.022,.043]);
  eye(crab,s*.108,.052,.243,.014);pincers.push([shoulder,finger,s]);
 }
 return(t,q)=>{
  const cadence=q==='attack_surge'?6.5:q==='idle_swim'?2.85:4.2,g=q==='idle_swim'?.40:1.0;
  for(let i=0;i<tailParts.length;i++)tailParts[i].rotation.x=.088*g*bent(t*cadence+i*.48);
  fan.rotation.x=.19*g*bent(t*cadence-1.7);
  for(const [a,s] of feel){a.rotation.y=s*.10*g*bent(t*cadence*.49); a.rotation.x=.11*bent(t*cadence*.6+s*.8);}
  for(const [a,s,i] of paddles)a.rotation.x=.24*g*bent(t*cadence*1.4-i*.72+(s>0?.55:0));
  for(const [a,s,i] of scuttles){const u=t*cadence*.75-i*.61+(s>0?.58:0);a.rotation.y=s*.19*g*bent(u);a.rotation.z=s*.16*g*bent(u+.77);}
  for(const [a,f,s] of pincers){a.rotation.y=s*.10*g*bent(t*cadence*.52+s*.8);f.rotation.y=s*(.16+.12*g*bent(t*cadence*.83+s*.8));}
  shrimp.position.y=.23+.025*g*bent(t*cadence);crab.position.x=.63+.036*g*bent(t*cadence*.35);
 };
}
function refinedGreenTurtle(p){
 const shell=mat('#686346',{roughness:.55}),underside=mat('#aaa27b',{roughness:.74}),seam=mat('#493c29',{roughness:.55});
 const sk=mat('#637b67',{roughness:.53}),pale=mat('#92956f'),scaleDark=mat('#60735e',{roughness:.60});
 const inner=obj(p,0,0,0);
 egg(inner,shell,[0,0,-.013],[.56,.268,.77]);
 egg(inner,underside,[0,-.037,-.006],[.516,.134,.697]);
 const colors=['#7b6f45','#6e6941','#827348','#857950','#726345','#796f46','#756d48'];
 const rim=(q,z)=>{const w=Math.sqrt(Math.max(0,1-(z/.77)**2))*.56;return [q*w,z];};
 function scute(corners,c,extra=.004){
  const mid=[corners.reduce((r,q)=>r+q[0],0)/corners.length,corners.reduce((r,q)=>r+q[1],0)/corners.length];
  const clamp=(x,z,r)=>{const val=Math.sqrt(Math.max(.004,1-(x/.563)**2-((z+.013)/.773)**2));return [x,.268*val+r,z];};
  const rings=[0,.25,.55,.80,1],p=[],color=[],ix=[];
  const CC=new THREE.Color(c),DD=new THREE.Color('#4a412d');
  const n=corners.length*4;
  const skirt=[];
  for(let i=0;i<n;i++){const a=corners[Math.floor(i/4)],b=corners[(Math.floor(i/4)+1)%corners.length],u=(i%4)/4;skirt.push([a[0]*(1-u)+b[0]*u,a[1]*(1-u)+b[1]*u]);}
  for(const tr of rings)for(let i=0;i<n;i++){
   const x=mid[0]+(skirt[i][0]-mid[0])*tr*.968,z=mid[1]+(skirt[i][1]-mid[1])*tr*.968;
   p.push(...clamp(x,z,extra+(1-tr)*.009));const cv=CC.clone().lerp(DD,tr*.22+.045*Math.sin(i*2.17+tr*4));color.push(cv.r,cv.g,cv.b);
  }
  for(let k=0;k<rings.length-1;k++)for(let i=0;i<n;i++){const a=k*n+i,b=k*n+(i+1)%n;ix.push(a,b,a+n,b,b+n,a+n);}
  const geom=new THREE.BufferGeometry();geom.setAttribute('position',new THREE.Float32BufferAttribute(p,3));geom.setAttribute('color',new THREE.Float32BufferAttribute(color,3));geom.setIndex(ix);geom.computeVertexNormals();
  mesh(inner,geom,mat('#ffffff',{vertexColors:true,roughness:.51}));
 }
 for(let i=0;i<5;i++){
  const z0=-.651+i*.261,z1=z0+.261;
  scute([rim(-.27,z0),rim(.27,z0),rim(.31,z0+.12),rim(.27,z1),rim(-.27,z1),rim(-.31,z0+.12)],colors[(i+1)%7],.008);
 }
 for(const s of [-1,1]){
  for(let i=0;i<4;i++){
   const z0=-.606+i*.302,z1=z0+.302;
   scute([rim(s*.27,z0),rim(s*.80,z0+.022),rim(s*.858,z0+.146),rim(s*.80,z1-.022),rim(s*.27,z1),rim(s*.31,z0+.146)],colors[(i+(s===1?2:4))%7],.009);
  }
  for(let i=0;i<11;i++){
   const z0=-.716+i*.129,z1=z0+.128;
   scute([rim(s*.818,z0),rim(s*.99,z0),rim(s*.98,z1),rim(s*.816,z1)],colors[i%7],.014);
  }
 }
 const head=obj(p,0,.006,.659);
 loft(head,sk,[[-.19,.116,.092,-.015],[.005,.142,.112,.002],[.11,.146,.111,.014],[.202,.121,.093,.017],[.27,.077,.052,.005],[.304,.012,.017,-.006]]);
 egg(head,pale,[0,-.048,.162],[.131,.079,.163]);
 for(const s of [-1,1]){
  eye(head,s*.10,.052,.171,.035);
  line(head,seam,[[s*.071,-.045,.272],[s*.113,-.058,.204],[s*.132,-.042,.151]],.006,9);
  for(let j=0;j<6;j++){const q=egg(head,pale,[s*(.101-.004*j),.081-.020*(j%3),.040+.023*j],[.032,.022,.026]);q.rotation.x=.18*j;}
 }
 const flippers=[];
 for (const s of [-1,1])for(const back of [false,true]){
   const k=obj(p,s*(back?.315:.407),-.051,back?-.489:.415);
   const f=refinedMembrane(k,sk,[0,.055],
     back?[[.089,.073,.244,.061,.350,.005],[.412,-.055,.339,-.135,.227,-.160],[.112,-.177,.028,-.084,0,.055]]:
      [[.093,.099,.305,.094,.642,-.012],[.824,-.099,.916,-.286,.876,-.349],[.758,-.338,.684,-.259,.533,-.204],[.292,-.130,.109,-.100,0,.055]],
      s,[-Math.PI*.47,0,0]);
   f.rotation.y=s*(back?.23:-.24);
   for(let j=0;j<(back?3:6);j++){
     const x=.063+j*(back?.059:.116), y=.008-j*(back?.011:.044);
     const n=egg(f,scaleDark,[x,y,.026],[.028,.019,.006]);n.rotation.z= -.35;
   }
   flippers.push([k,s,back]);
 }
 for(const s of [-1,1])egg(head,pale,[s*.051,.100,.184],[.041,.009,.044]).rotation.y=s*.32;
 const tail=obj(p,0,-.05,-.634);egg(tail,sk,[0,-.014,-.103],[.048,.049,.146]);
 return(t,q)=>{
   const f=q==='attack_surge'?1.18:q==='idle_swim'?.45:.87;
   for(const [k,s,b] of flippers){const w=t*3.8+(b?1.12:0);k.rotation.z=s*(.12+bent(w,(b?.16:.48)*f));k.rotation.y=s*(.11+bent(w-.76,(b?.06:.14)*f));}
   p.rotation.x=.064*f*bent(t*3.8-1.02);p.rotation.z=.051*f*bent(t*2.10);head.rotation.x=.073*bent(t*3.8+.6,f);tail.rotation.y=.10*bent(t*4.10,f);
 };
}
function refinedBottlenose(p){
 // Connected cross sections make melon and rostrum one fusiform silhouette.
 const stations=[
  [-1.505,.045,.042,-.032],[-1.39,.079,.060,-.029],[-1.25,.106,.093,-.021],[-1.08,.149,.137,-.007],[-.87,.183,.176,.012],[-.64,.218,.229,.032],[-.40,.244,.273,.039],[-.15,.267,.290,.033],
  [.10,.275,.286,.030],[.32,.26,.262,.016],[.49,.235,.226,.002],[.66,.208,.185,-.008],[.80,.180,.151,-.020],[.91,.157,.123,-.027],
  [1.006,.126,.083,-.042],[1.055,.119,.061,-.053],[1.12,.119,.054,-.056],[1.23,.102,.046,-.056],[1.331,.065,.033,-.054],[1.38,0,0,-.052]];
 const dark=new THREE.Color('#496272'),mid=new THREE.Color('#758b94'),pale=new THREE.Color('#c7c7bb');
 const material=mat('#ffffff',{vertexColors:true,roughness:.40});
 const n=38,joints=[],radius=[],P=[],I=[],C=[];
 for(let i=0;i<stations.length;i++){
  const [z,w,h,y0]=stations[i];
  for(let j=0;j<n;j++){
   const a=TAU*j/n, sin=Math.sin(a);
   P.push(w*Math.cos(a),y0+h*sin,z);
   let c=mid.clone();if(sin>-.11)c.lerp(dark,Math.pow((sin+.11)/1.11,.67)*.94);
   else c.lerp(pale,Math.pow(Math.max(0,(-sin-.11)/.89),1.3)*.95);
   C.push(c.r,c.g,c.b);
  }
 }
 for(let i=0;i<stations.length-1;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n;I.push(a,b,a+n,b,b+n,a+n);}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(C,3));geo.setIndex(I);geo.computeVertexNormals();
 mesh(p,geo,material);
 const shade=mat('#617885',{roughness:.43}),darker=mat('#4f606a',{roughness:.43}),flesh=mat('#a9a99b',{roughness:.50}),mouth=mat('#4f666d',{roughness:.53});
 refinedMembrane(obj(p,0,.22,-.42),darker,[.328,.004],[[.219,.157,.043,.431,-.25,.37],[-.194,.292,-.178,.204,-.214,.167],[-.243,.124,-.325,.084,-.437,-.026],[-.253,-.026,-.08,-.019,.328,.004]],1,[0,-Math.PI/2,0]);
 for(const s of [-1,1]){
  eye(p,s*.190,.029,.783,.032);
  line(p,mouth,[[s*.155,-.094,.751],[s*.123,-.103,.948],[s*.108,-.084,1.085],[s*.067,-.076,1.311]],.007,14);
  const k=obj(p,s*.182,-.105,.276);
  const f=refinedMembrane(k,shade,[0,.017],[[.175,.070,.354,.039,.452,-.034],[.521,-.119,.558,-.246,.546,-.302],[.474,-.310,.348,-.245,.197,-.181],[.104,-.13,.007,-.071,0,.017]],s,[-Math.PI/2,0,0]);f.rotation.y=s*.35;
  joints.push([k,s]);
 }
 const blow=egg(p,mouth,[0,.265,.317],[.037,.006,.054]);blow.rotation.x=.15;
 const tk=obj(p,0,-.035,-1.452);
 egg(tk,shade,[0,0,.023],[.062,.039,.071]);
 for(const s of [-1,1])refinedMembrane(tk,shade,[0,-.025],[[.241,.030,.508,.033,.705,-.088],[.687,-.171,.364,-.207,.279,-.249],[.188,-.315,.065,-.280,0,-.192]],s,[-Math.PI/2,0,0]);
 const coords=geo.getAttribute('position');
 return(t,q)=>{
   const f=q==='attack_surge'?1.28:q==='idle_swim'?.55:.92,w=q==='attack_surge'?5.4:3.7;
   for(let i=0;i<P.length/3;i++){const z=P[i*3+2],a=Math.pow(Math.max(0,Math.min(1,(-z-.59)/.92)),2);
     coords.setY(i,P[i*3+1]+.125*f*a*bent(t*w-.82+a*.81));}
   coords.needsUpdate=true;geo.computeVertexNormals();
   tk.position.y=-.035+.125*f*bent(t*w-.006);tk.rotation.x=.32*f*bent(t*w-.39);
   p.rotation.x=.05*f*bent(t*w-1.06);p.rotation.z=.065*f*bent(t*1.92);
   for(const [j,s] of joints){j.rotation.z=s*(-.08+.105*f*bent(t*w+.7));j.rotation.y=-s*.046*f*bent(t*w-.75);}
 };
}
function refinedMoonJellies(p){
 const outer=mat('#d4eaf2',{transparent:true,opacity:.46,depthWrite:false,roughness:.37}),sub=mat('#c7ddea',{transparent:true,opacity:.30,depthWrite:false});
 const lines=mat('#d6edef',{transparent:true,opacity:.53,depthWrite:false}),lav=mat('#dec8e6',{transparent:true,opacity:.71,depthWrite:false});
 const cores=[];
 for(let i=0;i<3;i++){
   const g=obj(p,[0,.69,-.62][i],[.24,-.24,-.10][i],[.14,-.16,-.47][i]);g.scale.setScalar([1,.63,.54][i]);
   const swim=obj(g,0,0,0),soft=obj(g,0,0,0),arms=[];
   const dome=mesh(swim,new THREE.SphereGeometry(1,40,18,0,TAU,0,Math.PI*.50),outer,0,.027,0);dome.scale.set(.51,.143,.51);
   const underside=mesh(swim,new THREE.SphereGeometry(1,30,10,0,TAU,Math.PI*.50,Math.PI*.50),sub,0,.026,0);underside.scale.set(.51,.044,.51);
   const rim=mesh(swim,new THREE.TorusGeometry(.505,.008,6,52),lines,0,.026,0);rim.rotation.x=Math.PI/2;
   for(let j=0;j<4;j++){
    const a=TAU*j/4,tor=[];
    for(let k=0;k<=18;k++){
     const a0=-Math.PI*.87+Math.PI*1.74*k/18,x=.149+.069*Math.cos(a0),z=.048*Math.sin(a0);
     tor.push([Math.cos(a)*x-Math.sin(a)*z,.052+.008*Math.cos(a0),Math.sin(a)*x+Math.cos(a)*z]);
    }
    line(swim,lav,tor,.013,20);
    const oral=obj(soft,.024*Math.cos(a),.021,.024*Math.sin(a));
    line(oral,lav,[[0,0,0],[.055*Math.cos(a),-.068,.046*Math.sin(a)],[.054*Math.cos(a+.37),-.151,.064*Math.sin(a+.37)],[.074*Math.cos(a+.55),-.231,.077*Math.sin(a+.55)]],.017,12);
    arms.push([oral,a]);
   }
   for(let j=0;j<16;j++){
    const a=TAU*j/16,x=Math.cos(a),z=Math.sin(a),q=.024*Math.sin(j*3.51);
    line(swim,lines,[[x*.135,.11,z*.135],[x*.297,.111,z*.297],[x*.41,.088,z*.41],[x*.495,.033,z*.495]],.0027,9);
    const b=obj(swim,x*.495,.026,z*.495);
    const l=line(b,lines,[[0,0,0],[x*.014,-.044,z*.014],[x*.010,-.088+q,z*.012],[x*.021,-.120+q,z*.006]],.0038,9);
   }
   g.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;}});
   cores.push([g,swim,soft,arms,i]);
 }
 return(t,q)=>{
  const f=q==='attack_surge'?1.24:q==='idle_swim'?.60:.97;
  for(const [g,swim,soft,arms,i] of cores){
   const a=t*3.33+i*.95,b=f*bent(a,.082);swim.scale.set(1+b,1-b*1.43,1+b);soft.scale.y=1-f*bent(a-.54,.07);
   g.position.y=[.24,-.24,-.10][i]+f*(.089*bent(t*1.18+i)+.031*bent(a-.56));
   g.rotation.x=f*bent(t*1.15+i,.114);g.rotation.z=f*bent(t*1.35+i,.14);
   for(const [a,phase] of arms){a.rotation.z=.10*f*bent(t*3.3+i+phase);a.rotation.x=.10*f*bent(t*2.9+i+.75*phase);}
  }
 };
}
function refinedLongfinShoal(p){
 const models=[];const finM=mat('#ad736f',{roughness:.56,transparent:true,opacity:.84,depthWrite:false}),armsM=mat('#c79684',{roughness:.56});
 const sucker=mat('#e3bfaa',{roughness:.66}),eyeRing=mat('#d0b6a6',{roughness:.37});
 for(let i=0;i<5;i++){
   const g=obj(p,[-.62,.53,.06,-.19,.43][i],[-.04,.13,-.30,.34,-.03][i],[.31,-.32,-.19,.50,.53][i]);
   g.scale.setScalar([.85,.57,.62,.54,.66][i]);
   const mantlePart=obj(g), fins=[], append=[];
   loft(mantlePart,mat(['#ac756f','#ab8770','#976f6d','#ae8074','#bc8877'][i]),[[-.719,0,0],[-.63,.041,.040],[-.512,.088,.075],[-.372,.111,.099],[-.204,.14,.123],[-.062,.158,.126],[.089,.154,.118],[.211,.116,.094],[.262,.092,.075]]);
   for(const s of [-1,1]){
     const f=obj(mantlePart,s*.086,.014,-.292);
     refinedMembrane(f,finM,[0,-.127],[[s*.052,-.10,s*.157,-.02,s*.226,.096],[s*.242,.135,s*.160,.242,s*.012,.421],[-s*.024,.257,-s*.028,.097,0,-.127]],1,[-Math.PI/2,0,0]);
     fins.push([f,s]);
     const x=s*.120;egg(g,eyeRing,[x,.006,.186],[.034,.048,.046]);eye(g,x+s*.024,.007,.189,.030);
     for(let j=0;j<7;j++){const u=j/7;egg(mantlePart,armsM,[s*(.133-.038*u),.064+.027*Math.sin(j*1.48),-.061-u*.48],[.014,.010,.018]);}
   }
   egg(g,armsM,[0,0,.257],[.116,.102,.121]);
   for(let j=0;j<10;j++){
    const feeding=j<2,a=TAU*(j-feeding*.15)/10,rad=feeding?.044:.079,L=feeding?.74:.34+.09*Math.sin(j*2.1);
    const b=obj(g,rad*Math.cos(a),rad*Math.sin(a),.296),pts=[];
    for(let k=0;k<=4;k++){const u=k/4,r=(feeding?.090:.107)*u;pts.push([Math.cos(a)*r,Math.sin(a)*r+.027*bent(u*3.81),u*L]);}
    line(b,armsM,pts,feeding?.013:.018,14);
    if(feeding){
      const q=egg(b,armsM,pts.at(-1),[.027,.016,.068]);q.rotation.x=.105;
      for(let n=0;n<4;n++)egg(b,sucker,[pts[4][0]+((n%2)*2-1)*.011,pts[4][1]-.012,L-.034+n*.014],[.010,.008,.012]);
    }else if(i===0){
      for(let u=.27;u<.85;u+=.115)egg(b,sucker,[Math.cos(a)*.102*u,Math.sin(a)*.102*u-.012+.027*bent(u*3.81),u*L],[.010,.010,.011]);
    }
    append.push([b,a,feeding]);
   }
   models.push([g,mantlePart,fins,append,i,g.position.y,g.position.z]);
 }
 return(t,q)=>{
 const f=q==='attack_surge'?1.06:q==='idle_swim'?.53:.83;
 for(const [g,mantlePart,fins,append,i,y,z] of models){
   const a=t*(q==='attack_surge'?5.7:3.8)+.84*i;g.rotation.y=.20*f*bent(a*.77+i)+.13;g.rotation.x=.075*f*bent(a);g.position.y=y+.047*f*bent(t*2+i);g.position.z=z+.062*f*bent(t*2.35+i);
   mantlePart.scale.x=1+.064*f*bent(a);mantlePart.scale.y=1+.057*f*bent(a);mantlePart.scale.z=1-.026*f*bent(a);
   for(const [fl,s] of fins)fl.rotation.z=s*.21*f*bent(a*1.4-.59);
   for(const [b,p,fe] of append){b.rotation.x=(fe?.19:.22)*f*bent(a+p);b.rotation.y=.16*f*bent(a*.91+p*1.1);b.scale.z=fe?(q==='attack_surge'?1.06:.76+.06*bent(a+.86)):1.0;}
 }
 };
}
// Refined SV061 and SV077–080; keep source and uncertainty notes per asset.
function refinedHumpback(p){
 const st=[[-2.03,.052,.049,-.055],[-1.88,.088,.067,-.049],[-1.68,.132,.098,-.026],[-1.44,.186,.149,.011],[-1.15,.25,.203,.041],[-.86,.319,.29,.065],[-.56,.383,.408,.074],[-.28,.424,.437,.072],[.032,.431,.418,.065],[.30,.413,.373,.072],[.58,.371,.321,.074],[.806,.320,.259,.069],[1.026,.27,.194,.053],[1.237,.207,.133,.057],[1.396,.138,.082,.058],[1.506,.035,.042,.063],[1.536,0,0,.064]];
 const n=36,pos=[],idx=[],cv=[],steel=new THREE.Color('#4a5b63'),light=new THREE.Color('#c4c5b4'),dark=new THREE.Color('#374349');
 for(const [z,w,h,y] of st)for(let j=0;j<n;j++){
  const th=TAU*j/n,s=Math.sin(th);
  pos.push(w*Math.cos(th),y+h*s,z);const col=steel.clone();
  if(s>.12)col.lerp(dark,(s-.12)*.94);if(s<-.29)col.lerp(light,Math.min(1,Math.pow((-s-.29)/.71,.82))*.94);
  cv.push(col.r,col.g,col.b);
 }
 for(let i=0;i<st.length-1;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n;idx.push(a,b,a+n,b,b+n,a+n);}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(cv,3));geo.setIndex(idx);geo.computeVertexNormals();
 mesh(p,geo,mat('#ffffff',{vertexColors:true,roughness:.49}));
 const darkSkin=mat('#43535e',{roughness:.52}),finTop=mat('#a3adb1',{roughness:.52}),finPale=mat('#d7dace',{roughness:.56}),lineM=mat('#747e7e',{roughness:.60}),ink=mat('#29373e',{roughness:.46});
 for(let j=-6;j<=6;j++){
   const q=j/6,x=q*.304,y=.11*Math.abs(q)**1.76;
   line(p,lineM,[[x*.67,-.19+y,.03],[x,-.295+y,.50],[x*.91,-.176+y*.64,.83],[x*.62,-.079+y*.56,1.14],[x*.31,-.046+y*.4,1.323]],.0065,13);
 }
 const wings=[];
 for(const s of [-1,1]){
   eye(p,s*.361,.014,.613,.029);
   line(p,ink,[[s*.350,-.046,.631],[s*.291,-.037,.886],[s*.215,-.013,1.149],[s*.073,.011,1.428]],.010,13);
   for(let i=0;i<5;i++){
     const z=.85+i*.104,x=s*(.195-i*.032),y=.258-i*.033;
     egg(p,darkSkin,[x,y+.006,z],[.054-i*.004,.049-i*.005,.067-i*.004]);
   }
   const q=obj(p,s*.336,-.128,.326);
   let wing=refinedMembrane(q,finTop,[0,.047],
    [[.181,.039,.347,.106,.554,.061],[.682,.034,.787,.038,1.035,-.024],[1.187,-.091,1.297,-.161,1.281,-.232],[1.172,-.295,1.001,-.247,.831,-.243],[.638,-.209,.431,-.181,.254,-.132],[.148,-.102,.038,-.086,0,.047]],s,[-Math.PI/2,0,0]);
   const pale=refinedMembrane(q,finPale,[.038,.036],
     [[.259,.069,.428,.079,.554,.056],[.679,.035,.793,.035,1.023,-.029],[1.160,-.099,1.287,-.173,1.268,-.226],[1.152,-.275,1.010,-.237,.817,-.233],[.645,-.198,.419,-.171,.264,-.126],[.158,-.093,.063,-.069,.038,.036]],s,[-Math.PI/2,0,0]);pale.position.y=-.018;
   for(let i=0;i<7;i++)egg(wing,finTop,[.142+i*.138,.054-.024*(i/6)**2,.012],[.079-i*.006,.032-i*.002,.024]);
   wings.push([q,s]);
 }
 const d=refinedMembrane(obj(p,0,.258,-.718),darkSkin,[.35,0],[[.208,.042,.111,.214,-.038,.224],[-.109,.245,-.148,.243,-.173,.229],[-.15,.16,-.182,.117,-.331,.023],[-.221,.002,-.065,-.011,.35,0]],1,[0,-Math.PI/2,0]);
 const tail=obj(p,0,-.056,-1.970);
 for(const s of [-1,1])refinedMembrane(tail,finTop,[0,.012],[[.258,.093,.571,.052,.872,-.057],[.780,-.155,.573,-.206,.351,-.228],[.190,-.271,.076,-.215,.015,-.148],[-.022,-.114,-.005,-.051,0,.012]],s,[-Math.PI/2,0,0]);
 const arr=geo.getAttribute('position');
 return(t,q)=>{
  const f=q==='attack_surge'?1.19:q==='idle_swim'?.55:.91,omega=q==='attack_surge'?3.6:2.8;
  for(let i=0;i<pos.length/3;i++){
   const z=pos[i*3+2],a=Math.pow(Math.max(0,Math.min(1,(-z-.80)/1.19)),2);
   arr.setY(i,pos[i*3+1]+.167*f*a*bent(t*omega-a*.38));
  }
  arr.needsUpdate=true;geo.computeVertexNormals();
  tail.position.y=-.056+.161*f*bent(t*omega-.39);tail.rotation.x=.31*f*bent(t*omega-.66);
  p.rotation.x=.064*f*bent(t*omega-1.07);p.rotation.z=.046*bent(t*1.71);
  for(const [q,s] of wings){q.rotation.z=s*(.13+.209*f*bent(t*omega+.63));q.rotation.y=s*.093*f*bent(t*omega-.35);}
 };
}
function refinedBottomPair(p){
 const mm=mat('#ffffff',{vertexColors:true,roughness:.57});
 const star=obj(p,-.47,.014,.206),sC=new THREE.Color('#be7757'),sD=new THREE.Color('#784241');
 const ctx=obj(p,.55,.014,-.177),cMat=mat('#615048',{roughness:.78});
 const pts=[],tri=[],colors=[],rings=14,M=90;
 for(let k=0;k<=rings;k++)for(let j=0;j<M;j++){
   const a=TAU*j/M,u=k/rings,fn=.60+.40*(.5+.5*Math.cos(5*a))**2,rr=.604*fn*u;
   const x=rr*Math.cos(a),z=rr*Math.sin(a),h=.082*(1-u*u)+.013+.008*Math.cos(5*a)*u;
   pts.push(x,h,z);const c=sC.clone().lerp(sD,.14*u+.19*(.5+.5*Math.sin(33*a+u*26))**2);colors.push(c.r,c.g,c.b);
 }
 for(let k=0;k<rings;k++)for(let j=0;j<M;j++){const a=k*M+j,b=k*M+(j+1)%M;tri.push(a,a+M,b,b,a+M,b+M);}
 const tile=[...pts],tileColors=[...colors];
 for(let i=0;i<pts.length/3;i++){tile.push(pts[i*3]*.978,-.026-.31*pts[i*3+1],pts[i*3+2]*.978);const c=sD.clone().lerp(sC,.55);tileColors.push(c.r,c.g,c.b);}
 const frontPts=pts.length/3,ig=[...tri];
 for(let i=0;i<tri.length;i+=3)ig.push(tri[i]+frontPts,tri[i+2]+frontPts,tri[i+1]+frontPts);
 for(let i=0;i<M;i++){const a=rings*M+i,b=rings*M+(i+1)%M;ig.push(a,b,a+frontPts,b,b+frontPts,a+frontPts);}
 const dome=new THREE.BufferGeometry();dome.setAttribute('position',new THREE.Float32BufferAttribute(tile,3));dome.setAttribute('color',new THREE.Float32BufferAttribute(tileColors,3));dome.setIndex(ig);dome.computeVertexNormals();mesh(star,dome,mm);
 const sT=mat('#d29b70',{roughness:.72});
 for(let j=0;j<100;j++){
   const a=j*2.39996323,r=.13+.46*((j*53)%101)/100,u=r/(.60+.40*(.5+.5*Math.cos(5*a))**2)/.604;
   if(u>.96)continue;const h=.082*(1-u*u)+.017+.009*Math.cos(5*a)*u;
   egg(star,sT,[r*Math.cos(a),h,r*Math.sin(a)],[.011,.008,.010]);
 }
 loft(ctx,cMat,[[-.55,.019,.031,-.009],[-.48,.098,.064,.019],[-.37,.141,.097,.037],[-.21,.173,.125,.056],[0,.181,.130,.045],[.19,.169,.126,.027],[.35,.143,.088,.007],[.47,.104,.069,-.008],[.55,.036,.031,-.017],[.563,.000,.001,-.016]]);
 const stalk=mat('#926954'),tip=mat('#b17863');const moving=[];
 for(let j=0;j<44;j++){
   const u=((j*13)%47)/46,z=-.44+.91*u,aa=Math.PI*((j*7)%43)/42;
   const wave=Math.sin(Math.PI*u)**.56,w=.083+.091*wave,x=w*Math.cos(aa),y=.035+.12*Math.sin(aa)*wave,jit=((j*17)%7)*.003;
   const a=obj(ctx,x,y,z);a.rotation.z=-(Math.PI/2-aa)*.78;
   refinedJoint(a,stalk,[0,-.006,0],[0,.031+jit,0],.023,.009);egg(a,tip,[0,.030+jit,0],[.010,.011,.011]);moving.push([a,j]);
 }
 for(let j=0;j<8;j++)line(ctx,stalk,[[.084*Math.cos(j*TAU/8),-.04+.061*Math.sin(j*TAU/8),.462],[.061*Math.cos(j*TAU/8),-.009+.033*Math.sin(j*TAU/8),.578]],.010,6);
 return(t,q)=>{const f=q==='attack_surge'?1.2:.83;star.rotation.y=.052*f*bent(t*.79);star.scale.x=1+.031*f*bent(t*1.2);star.scale.z=1-.012*f*bent(t*1.2);
 ctx.position.z=-.177+.046*f*bent(t*.91);ctx.rotation.y=.09*f*bent(t*.76);ctx.scale.x=1+.035*bent(t*1.51);ctx.scale.z=1-.026*bent(t*1.51);
 for(const [a,j] of moving)a.scale.y=1+.090*f*bent(t*2+j*.64);};
}
function refinedCoralAnemone(p){
 const plate=mat('#9c8770',{roughness:.91}),r0=mat('#7b6d5f',{roughness:.82});
 const reef=obj(p,-.32,-.043,-.13),an=obj(p,.51,-.048,.34);
 const stalk=mat('#987856',{roughness:.71}),light=mat('#b79670',{roughness:.67}),buds=mat('#c5a27f',{roughness:.71}),mouth=mat('#9a6d6b',{roughness:.5}),disc=mat('#b8918f',{roughness:.53});
 const sand=new THREE.SphereGeometry(1,24,13),raw=sand.getAttribute('position');
 for(let i=0;i<raw.count;i++){const x=raw.getX(i),y=raw.getY(i),z=raw.getZ(i),r=1+.060*Math.sin(x*12+z*7)+.035*Math.sin(y*14-z*10);raw.setXYZ(i,x*r,y*r,z*r);}sand.computeVertexNormals();
 const terrain=mesh(p,sand,plate,0,-.134,0);terrain.scale.set(1.11,.135,.83);
 for(let i=0;i<11;i++){const q=egg(p,r0,[.90*Math.cos(i*2.4)*(.38+.051*i),-.048,.65*Math.sin(i*2.4)*(.53+.033*i)],[.072,.043,.048]);q.rotation.y=i*.8;}
 for(let i=0;i<7;i++){
   const a=i*2.39996,x=Math.cos(a)*.31,z=Math.sin(a)*.31,H=.55+(i%4)*.12;
   const axes=[[x,-.014,z],[x*1.13,.31,z*1.11],[x*1.28+.079*Math.sin(i),H,z*1.38]];
   refinedJoint(reef,stalk,axes[0],axes[1],.087,.059);refinedJoint(reef,light,axes[1],axes[2],.062,.034);egg(reef,buds,axes[2],[.040,.053,.040]);
   for(let k=0;k<3;k++){
    const turn=a+(k-1)*1.25, y=.17+k*.13,w=.28-.036*k;
    const x0=x*(1.09+k*.061),z0=z*(1.07+k*.072),b=[x0+.53*Math.sin(turn)*w,y+.16,z0+.51*Math.cos(turn)*w],c=[x0+Math.sin(turn)*w,y+.25,z0+Math.cos(turn)*w];
    refinedJoint(reef,stalk,[x0,y,z0],b,.044,.035);refinedJoint(reef,light,b,c,.039,.024);egg(reef,buds,c,[.031,.041,.030]);
    if(k<2){const c2=[b[0]+.157*Math.sin(turn+1.33),b[1]+.128,b[2]+.157*Math.cos(turn+1.33)];refinedJoint(reef,light,b,c2,.028,.018);egg(reef,buds,c2,[.022,.028,.022]);}
   }
   for(let j=0;j<12;j++){const u=j/12,a=j*2.4;egg(reef,buds,[x*(1+.21*u)+.057*Math.sin(a),.14+u*(H-.17),z*(1+.22*u)+.047*Math.cos(a)],[.013,.018,.013]);}
 }
 egg(an,mouth,[0,.115,0],[.14,.132,.126]);egg(an,disc,[0,.231,0],[.175,.044,.159]);egg(an,mouth,[0,.267,.006],[.047,.011,.026]);
 const arms=[];
 for(let i=0;i<28;i++){
   const a=TAU*i/28,r=i%3===0?.103:.143,x=Math.cos(a),z=Math.sin(a),b=obj(an,x*r,.258,z*r);
   const l=.175+(i%5)*.016;
   line(b,i%3===0?disc:mat('#ccb198',{roughness:.53}),[[0,0,0],[x*.055,l*.44,z*.041],[x*.077,l*.77,z*.081],[x*.134,l,z*.122]],.0108+(i%3)*.0019,10);
   arms.push([b,a,i]);
 }
 return(t,q)=>{
  for(const [b,a,i] of arms){const f=q==='attack_surge'?1.21:.77;b.rotation.x=bent(t*2+i*.31+.39,.234*f);b.rotation.z=bent(t*2.2+i*.26,.204*f);}
  an.scale.set(1+.025*bent(t*1.2),1-.031*bent(t*1.2),1+.025*bent(t*1.2));
 };
}
function refinedGull(p){
 const white=mat('#e4e5df',{roughness:.66}),mantle=mat('#a2a9aa',{roughness:.72}),dark=mat('#44494d',{roughness:.73}),bill=mat('#bf9a49',{roughness:.59}),re=mat('#a5523f',{roughness:.65}),feet=mat('#bd9297',{roughness:.75});
 loft(p,white,[[-.75,.03,.027,-.03],[-.51,.103,.097,-.021],[-.34,.176,.137,-.005],[-.125,.231,.213,.02],[.149,.217,.193,.047],[.366,.145,.147,.083],[.449,.105,.107,.121],[.50,.042,.062,.13]]);
 egg(p,mantle,[0,.117,-.12],[.175,.101,.43]);
 const head=obj(p,0,.127,.402);
 egg(head,white,[0,.046,.032],[.141,.154,.168]);egg(head,white,[0,.029,-.071],[.151,.154,.145]);
 loft(head,bill,[[.135,.070,.057,-.009],[.178,.066,.043,-.017],[.276,.038,.022,-.027],[.339,.015,.023,-.044],[.353,.001,.009,-.046]]);
 for(const s of [-1,1]){
   eye(head,s*.108,.086,.118,.024);egg(head,re,[s*.039,-.041,.25],[.013,.011,.026]);
 }
 const ankles=[],wing=[];
 for(const s of [-1,1]){
   const k=obj(p,s*.092,-.141,-.252);
   refinedJoint(k,feet,[0,0,0],[s*.042,-.12,.02],.029,.019);refinedJoint(k,feet,[s*.042,-.12,.02],[s*.055,-.170,.107],.017,.012);
   const foot=obj(k,s*.056,-.168,.109);
   refinedMembrane(foot,feet,[0,-.003],[[s*.045,-.016,s*.086,-.022,s*.088,-.065],[s*.053,-.082,s*.012,-.110,-s*.027,-.099],[-s*.042,-.075,-s*.017,-.025,0,-.003]],1,[Math.PI/2,0,0]);
   for(let j=0;j<3;j++)line(foot,feet,[[0,0,0],[s*(.007+j*.028),-.004,-.052],[s*(-.026+j*.056),-.007,-.101]],.009,6);
   ankles.push([k,s]);const a=obj(p,s*.161,.109,.006),b=obj(a,s*.55,-.025,-.091);
   refinedMembrane(a,mantle,[0,.081],[[.194,.073,.391,.070,.594,.009],[.668,-.053,.661,-.191,.598,-.262],[.421,-.282,.192,-.240,.029,-.243],[.003,-.226,-.014,-.023,0,.081]],s,[-Math.PI/2,0,0]);
   for(let j=0;j<7;j++){
    const f=obj(a,s*(.095+j*.066),-.001,-.035-.010*j);f.rotation.y=-s*.079*j;
    refinedMembrane(f,j%3?mantle:white,[0,0],[[.070,-.023,.106,-.071,.104,-.151],[.077,-.190,.034,-.179,.008,-.145],[-.011,-.070,-.013,-.027,0,0]],s,[-Math.PI/2,0,0]);
   }
   refinedMembrane(b,mantle,[0,.054],[[.112,.11,.241,.106,.438,.041],[.526,.015,.581,-.057,.561,-.104],[.459,-.127,.206,-.185,.036,-.177],[-.001,-.129,-.01,-.039,0,.054]],s,[-Math.PI/2,0,0]);
   for(let j=0;j<6;j++){
    const o=obj(b,s*(.148+j*.060),-.008,-.042+j*.012);o.rotation.y=s*(.13+j*.081);
    refinedMembrane(o,dark,[0,.023],[[.065,-.061,.124,-.151,.119,-.209],[.109,-.240,.073,-.252,.051,-.222],[.018,-.151,.003,-.048,0,.023]],s,[-Math.PI/2,0,0]);
    if(j>2){const mark=egg(o,white,[s*.100,-.001,.205],[.019,.008,.030]);mark.rotation.y=s*.192;}
   }
   wing.push([a,b,s]);
 }
 htail(obj(p,0,-.007,-.472),white,.236,.502);
 return(t,q)=>{const G=q==='attack_surge'?.71:q==='idle_swim'?.12:.53,w=q==='attack_surge'?6.2:5.7;
  for(const [a,b,s] of wing){a.rotation.z=s*(.025+G*bent(t*w));a.rotation.y=s*.065*bent(t*w+.72);b.rotation.z=s*.56*G*bent(t*w-.81);}
  for(const [a,s] of ankles){a.rotation.x=(q==='attack_surge'?-.38:.76)+.18*G*bent(t*w+s*.39);a.rotation.z=s*.19;}
  p.rotation.x=.073*G*bent(t*w-.56);head.rotation.x=.043*G*bent(t*w+1.00);
 };
}
function aspidocheloneIsland(p){
 // Whale-island interpretation per illuminated bestiary, not a dinosaur or named species.
 const skin=mat('#52696b',{roughness:.71}),pale=mat('#8e9586',{roughness:.77}),deep=mat('#344e52'),rock=mat('#725f4d',{roughness:.89}),silt=mat('#8a7756',{roughness:.88}),growth=mat('#6c7344',{roughness:.90}),wood=mat('#805f42',{roughness:.91}),ash=mat('#463b32',{roughness:.91});
 const top=obj(p);
 loft(p,skin,[[-1.83,0,.01,-.04],[-1.69,.10,.09,-.038],[-1.42,.21,.17,-.01],[-1.15,.32,.24,.05],[-.76,.42,.34,.111],[-.42,.52,.47,.148],[-.08,.58,.48,.17],[.32,.60,.48,.168],[.64,.56,.40,.121],[.93,.47,.31,.069],[1.21,.37,.226,.047],[1.42,.26,.136,.02],[1.55,.11,.064,.007],[1.59,.01,.016,0]]);
 for(const s of [-1,1]){
   eye(p,s*.414,-.012,.973,.045);
   line(p,deep,[[s*.420,-.035,.862],[s*.38,-.071,1.13],[s*.243,-.047,1.386],[s*.122,-.023,1.501]],.015,12);
   refinedMembrane(obj(p,s*.37,-.084,.511),pale,[0,.103],[[.16,.074,.39,.047,.59,-.055],[.71,-.122,.65,-.236,.515,-.253],[.333,-.218,.132,-.167,.04,-.132],[0,-.101,-.025,.047,0,.103]],s,[-Math.PI/2,0,0]);
 }
 egg(p,pale,[0,-.062,1.179],[.372,.118,.366]);
 const signPivot=obj(p,0,.420,-.037);
 const pebb=new THREE.IcosahedronGeometry(1,1);
 function crag(parent,mat,xyz,sc,r){const o=mesh(parent,pebb,mat,...xyz);o.scale.set(...sc);o.rotation.set(r*.37,r*.75,r*.61);return o;}
 loft(signPivot,silt,[[-.885,0,0,-.012],[-.781,.149,.071,.018],[-.582,.319,.131,.052],[-.346,.461,.167,.084],[-.115,.477,.191,.088],[.147,.467,.176,.089],[.383,.424,.137,.082],[.58,.321,.113,.058],[.679,.184,.075,.03],[.737,0,0,-.007]]);
 for(let i=0;i<13;i++){const q=i*2.39996;crag(signPivot,i%2?rock:silt,[.363*Math.cos(q),.079+.041*Math.sin(i*4.2),.638*Math.sin(q)],[.135,.062,.151],q);}
 for(let i=0;i<23;i++){
   const a=i*2.3999632,r=.19+.26*((i*11)%23)/23,z=.685*Math.sin(a)*(.37+r),x=.452*Math.cos(a)*(.42+r);
   const h=.181+.064*Math.sin(i*3.67),rr=.043+.068*((i*7)%11)/11;
   crag(signPivot,i%4===2?growth:rock,[x,h,z],[rr*1.41,rr*(.70+.60*((i*3)%11)/11),rr*1.27],a);
 }
 // Quiet storytelling cue: cold camp ring and mast fragment, no emissive fire.
 for(let i=0;i<9;i++){
   const a=i*TAU/9;
   crag(signPivot,ash,[.08+.068*Math.cos(a),.230,.27+.065*Math.sin(a)],[.027,.024,.026],a);
 }
 for(let i=0;i<3;i++)line(signPivot,wood,[[.037+i*.034,.237,.247],[.063+i*.033,.239,.296]],.011,6);
 line(signPivot,wood,[[-.22,.23,-.083],[-.226,.323,-.137],[-.246,.390,-.192]],.017,8);
 const flat=refinedMembrane(obj(signPivot,-.24,.325,-.16),mat('#c7ae81'),[0,0],[[.025,.020,.058,.026,.08,.023],[.072,-.009,.036,-.047,0,-.04],[-.004,-.017,-.005,-.009,0,0]],1,[0,.15,-.30]);
 const tail=obj(p,0,-.043,-1.700);htail(tail,skin,.82,.481);
 return(t,q)=>{const g=q==='attack_surge'?1.15:q==='idle_swim'?.58:.98;
  p.rotation.x=.13*g*bent(t*1.42-.28)-(q==='attack_surge'?.067:0);p.rotation.z=.11*g*bent(t*.94);tail.rotation.x=.21*g*bent(t*2.73-1.1);flat.rotation.y=.13*g*bent(t*4.27); };
}
// Refined SV062–066 only. Biologically unverified creatures remain labeled Truyền thuyết.
function refinedHafgufa(p){
 const body=mat('#4a5e59',{roughness:.67}),pale=mat('#767f70',{roughness:.66}),rim=mat('#56665b',{roughness:.61});
 const gum=mat('#675958',{roughness:.72}),inside=mat('#332c33',{roughness:.75});
 loft(p,body,[[-1.59,.059,.054,-.04],[-1.39,.12,.102,-.01],[-1.12,.205,.159,.023],[-.88,.281,.216,.067],[-.58,.394,.301,.089],[-.31,.476,.328,.108],[.025,.51,.351,.121],[.31,.484,.316,.128],[.58,.40,.282,.107],[.78,.334,.225,.141],[.956,.275,.153,.173],[1.12,.175,.086,.159],[1.229,.079,.034,.135],[1.27,0,0,.130]]);
 const head=obj(p,0,.059,.52);
 egg(head,inside,[0,.014,.496],[.28,.053,.277]);
 const jaw=obj(head,0,-.087,.071);
 loft(jaw,pale,[[-.02,.249,.064,0],[.09,.301,.072,0],[.27,.324,.065,0],[.51,.29,.058,0],[.65,.182,.039,0],[.713,.035,.030,.009],[.730,0,0,0]]);
 egg(jaw,inside,[0,.038,.391],[.267,.033,.329]);egg(jaw,gum,[0,.045,.39],[.152,.021,.239]);
 for(const s of [-1,1]){
   eye(p,s*.320,.094,.797,.043);
   const j=obj(p,s*.292,-.099,.422);
   refinedMembrane(j,rim,[0,.045],[[.156,.063,.272,.043,.44,-.034],[.475,-.088,.433,-.172,.345,-.192],[.196,-.18,.088,-.121,0,.045]],s,[-Math.PI/2,0,0]);
   line(head,gum,[[s*.302,.031,.272],[s*.272,.051,.433],[s*.188,.039,.604],[s*.047,.033,.679]],.018,14);
 }
 const t=obj(p,0,-.038,-1.53);htail(t,rim,.694,.46);
 return(t0,q)=>{const active=q==='attack_surge',f=q==='idle_swim'?.54:.86;
  jaw.rotation.x=(active?.33:.10)+(.07+.04*f)*bent(t0*2.0+.33);p.rotation.x=(active?-.12:0)+.12*f*bent(t0*1.47-.28);t.rotation.x=.19*f*bent(t0*2.63-.67);p.rotation.z=.059*f*bent(t0*1.38);};
}
function refinedLegendSerpent(p,mak){
 const mid=new THREE.Color(mak?'#aa7950':'#527976'),dors=new THREE.Color(mak?'#79523b':'#385d60'),vent=new THREE.Color(mak?'#c7a367':'#9caa81');
 const data=[],colors=[],faces=[],spine=[],detail=[],N=28,L=48,z0=.78,len=3.52;
 for(let i=0;i<=L;i++){
   const u=i/L,z=z0-u*len,cy=.063*Math.sin(u*5.23),w=(.232-.215*u)*(.83+.22*Math.sin(Math.PI*u)),h=w*(mak?.94:.86);
   for(let j=0;j<N;j++){
    const ang=TAU*j/N,nu=Math.sin(ang),profile=1+.027*Math.sin(i*3.45+Math.cos(ang*4));
    data.push(w*Math.cos(ang)*profile,cy+h*nu*profile,z);
    const c=mid.clone().lerp(nu>0?dors:vent,Math.pow(Math.abs(nu),.85)*(nu>0?.72:.92));c.multiplyScalar(1-.064*Math.cos(i*3.42+Math.cos(ang*4)));
    colors.push(c.r,c.g,c.b);
   }
 }
 for(let i=0;i<L;i++)for(let j=0;j<N;j++){const a=i*N+j,b=i*N+(j+1)%N;faces.push(a,b,a+N,b,b+N,a+N);}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(data,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.setIndex(faces);geo.computeVertexNormals();
 mesh(p,geo,mat('#fffefe',{vertexColors:true,roughness:.55}));
 const skin=mat(mak?'#a87b53':'#4b736d',{roughness:.57}),pale=mat(mak?'#bc9a62':'#849b88',{roughness:.64});
 const accent=mat(mak?'#a1654d':'#4c6863',{roughness:.60}),horn=mat(mak?'#ceba87':'#7fa59a',{roughness:.57});
 const head=obj(p,0,0,.649),jaw=obj(head,0,-.082,.073);
 loft(head,skin,[[-.208,.188,.168,.004],[-.07,.267,.231,.021],[.10,.271,.232,.016],[.25,.233,.169,-.007],[.347,.172,.114,-.041],[.479,.131,.076,-.051],[.534,.045,.05,-.036],[.57,.012,.018,-.037]]);
 loft(jaw,pale,[[-.107,.199,.064,0],[.035,.231,.058,-.012],[.181,.188,.053,-.018],[.318,.147,.037,-.018],[.408,.085,.036,-.014],[.452,.003,.013,-.006]]);
 for(const s of [-1,1]){
   eye(head,s*.233,.103,.222,.052);
   line(head,accent,[[s*.251,.097,.102],[s*.242,.148,.169],[s*.229,.141,.259]],.027,8);
   if(mak){
    line(head,horn,[[s*.135,-.12,.304],[s*.210,-.075,.434],[s*.22,.054,.55],[s*.183,.163,.592]],.023,13);
    const ear=refinedMembrane(obj(head,s*.167,.086,.006),accent,[0,0],[[.083,.087,.112,.174,.235,.160],[.233,.079,.208,-.057,.079,-.063],[.019,-.048,.007,-.03,0,0]],s,[0,s*.285,0]);
   }else{
    line(head,horn,[[s*.149,.158,.043],[s*.231,.278,-.037],[s*.265,.328,-.212],[s*.223,.316,-.385]],.020,15);
    line(head,accent,[[s*.166,-.033,.185],[s*.232,-.069,.264],[s*.309,-.104,.413],[s*.293,-.144,.549]],.010,13);
   }
 }
 if(mak){
   const trunk=obj(head,0,.031,.401),points0=[[0,-.024,0],[0,.045,.121],[.004,.174,.236],[.015,.309,.249],[.012,.406,.204],[.032,.421,.295]];
   for(let i=0;i<points0.length-1;i++){const r=[.117,.095,.07,.056,.042,.032];refinedJoint(trunk,skin,points0[i],points0[i+1],r[i],r[i+1]);egg(trunk,skin,points0[i+1],Array(3).fill(r[i+1]*.97));}
 }
 for(let i=0;i<12;i++){
   const u=.064+i*.058,z=z0-u*len,h=.177*(1-u),c=obj(p,0,h,z);
   refinedMembrane(c,accent,[.13,0],[[.115,.088,.037,.128,-.079,.124],[-.073,.071,-.109,.031,-.153,-.013],[-.054,-.019,.067,-.011,.13,0]],1,[0,Math.PI/2,0]);
   spine.push([c,u,h]);
 }
 for(const s of [-1,1])for(let i=0;i<9;i++){
   const u=.075+i*.044,z=z0-u*len,w=(.226-.195*u),h=.023+.03*Math.sin(i*2.1);
   const c=egg(p,accent,[s*w*.942,h,z],[.023,.046*(1-u),.089*(1-u)]);c.rotation.z=s*.54;detail.push([c,u,s*w*.942,h]);
 }
 const tail=obj(p,0,-.057,z0-len);
 if(mak)refinedMembrane(tail,accent,[.03,.016],[[.012,.125,-.096,.219,-.295,.282],[-.255,.156,-.243,.055,-.252,.023],[-.389,-.042,-.330,-.173,-.288,-.168],[-.172,-.097,-.076,-.068,.03,.016]],1,[0,-Math.PI/2,0]);
 else refinedMembrane(tail,accent,[.043,.014],[[.008,.059,-.16,.14,-.273,.101],[-.229,.014,-.190,-.053,-.275,-.095],[-.15,-.092,-.036,-.044,.043,.014]],1,[0,-Math.PI/2,0]);
 const arr=geo.getAttribute('position');
 return(t,q)=>{
   const tight=q==='attack_surge'?.71:q==='idle_swim'?.34:.54, w=q==='attack_surge'?5.6:4.6;
   const spin=u=>tight*u**1.54*bent(t*w-u*8.9);
   const raise=u=>tight*.21*u**1.46*bent(t*w*.61-u*6.2);
   for(let i=0;i<data.length/3;i++){
     const u=Math.floor(i/N)/L;
     arr.setX(i,data[i*3]+spin(u));arr.setY(i,data[i*3+1]+raise(u));
   }
   arr.needsUpdate=true;geo.computeVertexNormals();
   for(const [c,u,h] of spine){c.position.x=spin(u);c.position.y=h+raise(u);c.rotation.y=.45*bent(t*w-u*8.9+.80)*u;}
   for(const [c,u,x,h] of detail){c.position.x=x+spin(u);c.position.y=h+raise(u);}
   tail.position.x=spin(1);tail.position.y=-.057+raise(1);tail.rotation.y=.49*bent(t*w-8.40);
   p.rotation.x=.052*bent(t*1.96);jaw.rotation.x=(q==='attack_surge'?.23:.065)+.06*bent(t*3.13);
 };
}
function refinedMerfolk(p){
 const skin=mat('#a8816e',{roughness:.62}),skinLt=mat('#bc9880',{roughness:.63}),cloth=mat('#5c7674',{roughness:.77}),ribbon=mat('#82988e',{roughness:.68}),ink=mat('#2e4143',{roughness:.56}),lips=mat('#884f55',{roughness:.72}),hair=mat('#343a40',{roughness:.60}),tailMat=mat('#518e85',{roughness:.54}),pattern=mat('#76a291',{roughness:.54});
 const waist=obj(p,0,-.038,.044),b=obj(p,0,0,.218);
 loft(b,cloth,[[-.231,.177,.114,-.014],[-.17,.145,.107,-.01],[-.052,.151,.106,.006],[.065,.191,.122,.026],[.19,.223,.105,.033],[.281,.180,.086,.039],[.336,.086,.064,.037],[.36,.061,.047,.031]]);
 loft(b,ribbon,[[-.171,.148,.110,-.012],[-.139,.154,.114,-.009],[-.105,.147,.107,-.005]]);
 const h=obj(p,0,.126,.571);
 egg(h,skin,[0,.027,.078],[.128,.16,.126]);egg(h,skinLt,[0,-.037,.145],[.103,.089,.088]);egg(h,skin,[0,.002,.188],[.025,.046,.036]);
 const cap=mesh(h,new THREE.SphereGeometry(1,24,16,0,TAU,0,Math.PI*.57),hair,0,.058,.039);cap.scale.set(.138,.150,.147);cap.rotation.x=-.267;
 line(h,lips,[[-.030,-.054,.206],[0,-.061,.216],[.029,-.052,.204]],.007,8);
 const hairRigs=[],arms=[];
 for(const s of [-1,1]){
   egg(h,mat('#d8d0bc',{roughness:.44}),[s*.044,.048,.194],[.028,.014,.009]);egg(h,ink,[s*.049,.048,.204],[.011,.012,.008]);
   line(h,ink,[[s*.029,.075,.200],[s*.052,.080,.199],[s*.070,.071,.195]],.004,8);
   egg(h,skin,[s*.118,.020,.032],[.028,.057,.026]);
   for(let i=0;i<6;i++){
     const a=obj(h,s*(.071+i*.008),.10-.021*i,.01-.013*i);const rr=.037-i*.003;
     line(a,hair,[[0,0,0],[s*(.062+i*.007),.012,-.087],[s*(.055+i*.008),-.058,-.205],[s*(.119+i*.009),-.141,-.369-i*.028]],rr,14);
     hairRigs.push([a,s,i]);
   }
   const o=obj(b,s*.17,.039,.174),e=obj(o,s*.184,-.004,-.045);
   refinedJoint(o,skin,[0,0,0],[s*.19,-.006,-.042],.070,.049);
   egg(o,skin,[s*.023,0,0],[.082,.065,.068]);egg(e,skin,[0,0,0],[.054,.047,.056]);
   refinedJoint(e,skin,[0,0,0],[s*.146,-.009,.125],.047,.025);
   egg(e,skinLt,[s*.160,-.005,.141],[.047,.026,.035]).rotation.y=-s*.26;
   arms.push([o,e,s]);
 }
 const tail0=loft(waist,tailMat,[[-1.048,.016,.024,-.002],[-.972,.040,.036,-.006],[-.822,.072,.048,-.018],[-.663,.124,.065,-.035],[-.499,.16,.078,-.033],[-.301,.203,.102,-.022],[-.169,.192,.117,-.013],[.012,.177,.115,-.013]]);
 const pos=tail0.geometry.getAttribute('position'),base=[...pos.array],marks=[];
 for(let row=0;row<7;row++)for(let j=-3;j<=3;j++){
   const z=-.091-row*.119,u=(.01-z)/1.04,x=j*(.044-.0048*row),y=.102*(1-u)**.65-.014;
   const c=egg(waist,pattern,[x,y,z],[.032*(1-.09*row),.011,.033*(1-.07*row)]);marks.push([c,y,u]);
 }
 const f=obj(waist,0,-.004,-1.020);
 for(const s of [-1,1])refinedMembrane(f,tailMat,[0,.020],
  [[.145,.034,.259,-.034,.481,-.039],[.484,-.147,.403,-.256,.346,-.238],[.221,-.210,.119,-.142,.050,-.146],[.008,-.130,-.009,-.054,0,.020]],s,[Math.PI/2,0,0]);
 return(t,q)=>{
  const gain=q==='attack_surge'?1.25:q==='idle_swim'?.56:.91,w=q==='attack_surge'?5.2:3.7;
  const osc=u=>.142*gain*u**1.7*bent(t*w-u*1.83);
  for(let i=0;i<pos.count;i++){const j=i*3,u=Math.max(0,Math.min(1,(.01-base[j+2])/1.04));pos.setY(i,base[j+1]+osc(u));}
  pos.needsUpdate=true;tail0.geometry.computeVertexNormals();
  f.position.y=-.004+osc(1);f.rotation.x=.26*gain*bent(t*w-1.33);
  for(const [c,h,u] of marks)c.position.y=h+osc(u);
  for(const [o,e,s] of arms){o.rotation.z=s*(.11+gain*.28*bent(t*w+s*.55));o.rotation.x=.26*gain*bent(t*w-1.0+s*.64);e.rotation.x=.21*gain*bent(t*w-.17+s*.55);}
  for(const [a,s,i] of hairRigs){a.rotation.y=s*.068*gain*bent(t*w*.65+i*.54);a.rotation.x=.09*gain*bent(t*w*.66+i*.60);}
  h.rotation.x=.07*gain*bent(t*w-.46);p.rotation.x=.06*gain*bent(t*w-.85);p.rotation.z=.06*gain*bent(t*1.83);
 };
}
function refinedBaitSchool(p){
 const members=[],silver=mat('#a9b8ba',{roughness:.44,metalness:.08}),dorsal=mat('#6f8f96',{roughness:.49}),belly=mat('#c4c7c4',{roughness:.55});
 const finM=mat('#7d9496',{roughness:.49,transparent:true,opacity:.83,depthWrite:false});
 for(let i=0;i<22;i++){
   const a=i*2.39996,u=(i+.5)/22,r=.88*Math.sqrt(u),x=r*Math.cos(a),y=r*.54*Math.sin(a),z=(u-.47)*1.63+.27*Math.sin(a);
   const g=obj(p,x,y,z);g.scale.setScalar(.39+.10*Math.sin(i*2.27)**2);
   loft(g,silver,[[-.502,.008,.017],[-.39,.052,.065],[-.20,.084,.108],[.021,.103,.121],[.22,.091,.106],[.331,.080,.085],[.433,.046,.047],[.475,0,0]]);
   egg(g,belly,[0,-.049,.116],[.087,.069,.312]);
   const k=obj(g,0,.073,-.102);
   refinedMembrane(k,finM,[.154,.004],[[.093,.039,.071,.146,-.041,.189],[-.157,.105,-.162,.051,-.173,.018],[-.055,-.024,.068,-.008,.154,.004]],1,[0,Math.PI/2,0]);
   for(const s of [-1,1]){
     eye(g,s*.072,.036,.324,.029);
     line(g,dorsal,[[s*.073,.001,-.308],[s*.089,.007,-.155],[s*.095,.012,.042],[s*.084,.011,.247]],.0075,9);
     refinedMembrane(obj(g,s*.057,-.014,.246),finM,[.007,.026],[[.074,.048,.153,-.006,.217,-.061],[.172,-.103,.089,-.091,.041,-.055],[-.001,-.031,-.006,-.007,.007,.026]],s,[-Math.PI/2,s*.45,0]);
   }
   const t=obj(g,0,-.002,-.453);vtail(t,finM,.152,.205);
   members.push([g,t,x,y,z,a,i]);
 }
 return(t,q)=>{
  const f=q==='attack_surge'?1.13:q==='idle_swim'?.52:.87, speed=q==='attack_surge'?9.1:7.2;
  const surge=.18*f*Math.sin(t*1.76),rotate=.30*f*Math.sin(t*1.42);
  for(const [g,tail,x,y,z,a,i] of members){
   const v=t*1.67-a*.61,b=.81+.13*Math.sin(t*1.60-z*1.21);
   g.position.set(x*b+surge+.081*Math.sin(v),y*(.92+.09*Math.cos(t*1.67-z))+.04*Math.sin(v-1.65),z*b+.062*Math.cos(v));
   g.rotation.y=rotate+.144*f*Math.sin(v-.67);g.rotation.x=.058*f*Math.sin(v+.23);
   tail.rotation.y=.45*f*Math.sin(t*speed-a*.55);tail.rotation.z=.09*f*Math.sin(t*speed-a*.55+.70);
  }
 };
}
const make={
 SV061:aspidocheloneIsland,SV062:refinedHafgufa,SV063:p=>refinedLegendSerpent(p,true),
 SV064:p=>refinedLegendSerpent(p,false),SV065:refinedMerfolk,SV066:refinedBaitSchool,SV068:seal,
 SV070:snail,SV071:amphipod,SV072:refinedVent,SV073:refinedGreenTurtle,
 SV074:refinedBottlenose,SV075:refinedMoonJellies,SV076:refinedLongfinShoal,SV077:refinedHumpback,
 SV078:refinedBottomPair,SV079:refinedCoralAnemone,SV080:refinedGull,
};
export function buildMiscSVDraft(def){
 if(def.id==='SV069')return neogeneAnimal(true);
 const spawn=make[def.id];if(!spawn)throw new Error('Unknown miscellaneous marine draft: '+def.id);
 const group=new THREE.Group(),model=obj(group);const pose=spawn(model);
 function update(t,act='idle_swim'){if(!Number.isFinite(t))throw new RangeError('Pose time must be finite');pose(t,act);group.updateMatrixWorld(true);}
 update(0);
 return {group,update};
}
