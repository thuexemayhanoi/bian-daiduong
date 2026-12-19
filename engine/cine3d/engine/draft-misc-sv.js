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
function whale(p,style){
 const hum=style==='hump',haf=style==='haf',foss=style==='fossil';
 const skin=mat(haf?'#47564c':hum?'#435868':foss?'#536864':'#677983');
 const pale=mat(hum?'#d3cfbd':foss?'#aaa98c':'#a1adac'),dark=mat('#242f31');
 const w=hum?.43:style==='dolphin'?.31:.41;
 loft(p,skin,[[-1.57,.03,.04,-.06],[-1.37,.095,.09,-.02],[-1.03,.18,.21,0],[-.68,w*.86,.31,.03],[-.27,w,.40,.05],[.18,w,.36,.058],[.56,w*.89,.26,.07],[.83,w*.65,.18,.076],[1.05,w*.32,.105,.077],[1.12,.008,.008,.06]]);
 if(style==='dolphin'){
  egg(p,skin,[0,.057,1.03],[.18,.13,.29]);
  egg(p,pale,[0,-.061,1.10],[.13,.058,.239]);
 }else{
  if(foss){
   egg(p,pale,[0,-.113,.64],[w*.65,.085,.47]);
   // Illustrative visible baleen fringe, not a reproduced fossil plate count.
   const baleen=mat('#706d55');
   for(const side of [-1,1])for(let i=0;i<16;i++){
    const z=.48+.031*i, x=side*w*(.78-.22*(i/16)**2);
    line(p,baleen,[[x,-.103,z],[x*.965,-.147,z+.012]],.004,5);
   }
  }else egg(p,pale,[0,-.14,.63],[w*.73,.136,.43]);
  const lim=hum?5:3;
  for(let i=-lim;i<=lim;i++){const x=i*.042;line(p,dark,[[x,-.169,.31],[x*.98,-.225,.55],[x*.73,-.225,.79]],.005,7);}
 }
 for(const s of [-1,1]){
  eye(p,s*w*.82,.068,.73,.035);
  line(p,dark,[[s*w*.86,-.038,.61],[s*w*.66,-.038,.86],[s*w*.30,-.065,1.065]],.011,7);
 }
 const dorsal=obj(p,0,.29,-.54);
 const f=blade(dorsal,skin,[[.38,0],[.11,style==='dolphin'?.48:foss?.13:.20],[-.19,.19],[-.30,0]]);
 f.rotation.y=Math.PI/2;
 const pecs=[];
 for(const s of [-1,1]){
  const o=obj(p,s*w*.74,-.108,.33);foil(o,hum?pale:skin,s,hum?1.15:.56,hum?.69:.43);pecs.push([o,s]);
 }
 if(hum){
  for(const s of [-1,1])for(let j=0;j<4;j++)egg(p,skin,[s*(.07+.036*j),.18-.022*j,.91-.06*j],[.049,.044,.060]);
 }
 if(haf){
  const lip=egg(p,dark,[0,-.104,1.02],[.262,.079,.078]);lip.rotation.x=.19;
  egg(p,skin,[0,.03,.93],[.295,.117,.205]);
 }
 const j=obj(p,0,-.06,-1.40);htail(j,skin,hum?.75:.58,.43);
 return(t,q)=>{swim(j,p,t,q,'horizontal');for(const [o,s] of pecs)o.rotation.z=s*.17*bent(t*3.2+(s>0?.25:0));if(haf)p.rotation.x=.075*bent(t*1.7);};
}
const sideBend=s=>s*.29;
function seal(p){
 const fur=mat('#8d8475'),dark=mat('#353b38'),spots=mat('#595c53');
 loft(p,fur,[[-1.10,.015,.025],[-.91,.18,.137],[-.69,.32,.23],[-.35,.43,.34],[.02,.413,.334],[.38,.312,.253],[.63,.251,.206],[.80,.20,.164],[.94,.05,.045]]);
 egg(p,spots,[0,.01,.885],[.165,.133,.18]);egg(p,dark,[0,.057,1.015],[.064,.044,.052]);
 for(const s of [-1,1]){
  eye(p,s*.212,.17,.774,.055);
  for(let i=0;i<4;i++)line(p,mat('#a8997d'),[[s*.075,-.004,.982],[s*.18,-.012-i*.013,1.095],[s*.304,-.026-i*.024,1.174]],.004,7);
  for(let i=0;i<12;i++)egg(p,spots,[s*(.38-.012*(i%4)),.03+.081*Math.sin(i*2.1),-.79+i*.081],[.037,.028,.04]);
  const f=obj(p,s*.32,-.105,.32);foil(f,fur,s,.32,.44);f.rotation.y=sideBend(s);
 }
 const j=obj(p,0,-.04,-1.02);htail(j,fur,.37,.45);
 return(t,q)=>swim(j,p,t,q,'horizontal');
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
 const skin=mat('#eed0c6',{roughness:.4}),fin=mat('#d09896',{transparent:true,opacity:.69,depthWrite:false});
 loft(p,skin,[[-.91,.005,.012],[-.65,.055,.079],[-.34,.11,.114],[-.06,.19,.171],[.20,.264,.202],[.40,.306,.218],[.62,.269,.176],[.78,.17,.112],[.83,.006,.018]],32);
 for(const s of [-1,1])eye(p,s*.247,.079,.61,.034);
 line(p,mat('#875d68'),[[-.212,-.066,.667],[0,-.111,.789],[.212,-.066,.667]],.016);
 const j=obj(p,0,0,-.37);let f=blade(j,fin,[[.28,.04],[.09,.21],[-.42,.195],[-.54,.035],[-.36,-.14],[.21,-.043]],.013);f.rotation.y=-Math.PI/2;
 const fins=[];
 for(const s of [-1,1]){
  const k=obj(p,s*.205,-.018,.31);foil(k,fin,s,.27,.45);k.rotation.y=s*-.18;
  for(let i=0;i<6;i++)line(k,fin,[[0,0,0],[s*.17,.009,-i*.036],[s*(.31-i*.031),0,-.073-i*.025]],.006,6);
  fins.push([k,s]);
 }
 return(t,q)=>{swim(j,p,t,q);for(const [k,s] of fins)k.rotation.z=s*.25*bent(t*4.4);};
}
function amphipod(p){
 // SV071: original proxy based on lateral silhouette in Jamieson & Weston,
 // J. Crust. Biol. 2023 fig. 1E and Kobayashi et al. fig. 1. Not a specimen mesh.
 const cuticle=mat('#ffffff',{vertexColors:true,roughness:.47});
 const hingeMat=mat('#a26f57',{roughness:.48}),coxaMat=mat('#c68e72',{roughness:.52});
 const limbMat=mat('#c29a7a',{roughness:.50}), distal=mat('#e3b894',{roughness:.46});
 const eyeMat=mat('#a97542',{roughness:.40}), heel=mat('#bc8966',{roughness:.42});
 const thorax= obj(p), pleon=obj(p,0,.002,-.37);
 const detailed=(root,stations,opt={})=>{
   const N=26, pos=[],color=[],idx=[];
   const dark=new THREE.Color(opt.shadow??'#b47e56'),lit=new THREE.Color(opt.dorsal??'#e3bd93');
   const edge=new THREE.Color(opt.edge??'#9b6f54'),v=new THREE.Color();
   for(let k=0;k<stations.length;k++){
     const [z,w,h,cy,blend=0]=stations[k];
     for(let j=0;j<N;j++){
       const q=TAU*j/N, sin=Math.sin(q),cos=Math.cos(q);
       const left=cos<0?-1:1;
       const x=left*Math.pow(Math.abs(cos),.91);
       pos.push(w*x,cy+h*sin,z);
       const mottling=.059*Math.sin(q*6.5+z*53)+.041*Math.sin(q*13.2-z*89);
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
   ridge.push([za,w*.957,h*.961,y,.20],
    [za+sp*.16,w*1.015,h*1.015,y+(y2-y)*.16,.025],
    [za+sp*.67,(w+w2)*.511,(h+h2)*.509,y+(y2-y)*.67,.045],
    [zb-sp*.10,w2*1.002,h2*1.002,y2,.085]);
 }
 ridge.push([.598,.019,.04,-.008,.11],[.62,0,0,-.016,.1]);detailed(thorax,ridge);
 const aFit=[[-.61,0,0,-.23],[-.55,.036,.043,-.215],[-.46,.054,.071,-.171],[-.35,.072,.101,-.106],[-.22,.091,.126,-.031],[-.09,.092,.132,-.010],[.03,.082,.142,.009]];
 const aRidge=[];
 for(let i=0;i<aFit.length-1;i++){
  const [z,w,h,y]=aFit[i],[z2,w2,h2,y2]=aFit[i+1];
  aRidge.push([z,w*.95,h*.97,y,.16],[(z+z2)*.5,(w+w2)*.517,(h+h2)*.516,(y+y2)*.5,.05]);
 }
 aRidge.push(aFit.at(-1));detailed(pleon,aRidge,{dorsal:'#d6aa87',shadow:'#af7d5d'});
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
     const ap=obj(thorax,d*(.045+k*.022),.010-k*.049,.529-k*.004);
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
    const z=.36-i*.105, x=d*(i<2?.080:.104), y=-.102-(i<4?.019:0);
    const f=obj(thorax,x,y,z), width=i<2?.054:i<4?.056:.044, cy=i<2?.047:.061;
    const plate=obj(thorax,x+d*.022,y+.042,z);
    const shield=blade(plate,coxaMat,[[0,cy*.82],[width*.91,cy*.51],[width*.69,-cy*.52],[width*.19,-cy*.99],[-width*.73,-cy*.81],[-width*.92,cy*.26]],.021);
    shield.rotation.y=Math.PI/2;shield.rotation.z=.10-d*.16;
    const dir=i<3?1:-1, fLen=i<2?.070:.105+(i%3)*.020;
    const a=[0,0,0],b=[d*.059,-fLen,dir*.029],v=[d*.082,-fLen-.036,dir*.055];
    seg(f,limbMat,a,b,.026,.018);
    seg(f,limbMat,b,v,.018,.013);
    egg(f,heel,v,[.014,.014,.014]);
    const upper=obj(f,...v), w=[d*.052,-.056,dir*.053], end=[d*.073,-.083,dir*.107];
    seg(upper,distal,[0,0,0],w,.013,.010);seg(upper,distal,w,end,.010,.005);
    const claw=[d*.062,-.095,dir*.131];seg(upper,heel,end,claw,.005,.0026);
    if(i<2)seg(upper,heel,w,[d*.043,-.036,dir*.097],.009,.0039);
    legs.push([f,upper,d,i]);
   }
   for(let i=0;i<3;i++){
     const o=obj(pleon,d*(.062-i*.010),-.14+i*.012,-.13-i*.121);
     line(o,limbMat,[[0,0,0],[d*.039,-.055,-.021],[d*.081,-.066,-.076]],.009,6);
     const fl=blade(o,distal,[[0,0],[d*.035,-.037],[d*.088,-.060],[d*.076,-.094],[d*.030,-.058]],.008);fl.rotation.y=d*.42;
     swimlets.push([o,d,i]);
   }
   for(const a of [0,1]){
     line(pleon,distal,[[d*.025,-.141,-.505],[d*(.063+.021*a),-.156,-.599],[d*(.14+.021*a),-.17,-.66+a*.055]],a?.013:.018,6);
   }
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
const make={
 SV061:p=>turtle(p,'island'),SV062:p=>whale(p,'haf'),SV063:p=>serpent(p,true),
 SV064:p=>serpent(p,false),SV065:mermaid,SV066:bait,SV068:seal,
 SV069:p=>whale(p,'fossil'),SV070:snail,SV071:amphipod,SV072:vent,SV073:p=>turtle(p,'green'),
 SV074:p=>whale(p,'dolphin'),SV075:jelly,SV076:squid,SV077:p=>whale(p,'hump'),
 SV078:p=>benthos(p,false),SV079:p=>benthos(p,true),SV080:gull,
};
export function buildMiscSVDraft(def){
 const spawn=make[def.id];if(!spawn)throw new Error('Unknown miscellaneous marine draft: '+def.id);
 const group=new THREE.Group(),model=obj(group);const pose=spawn(model);
 function update(t,act='idle_swim'){if(!Number.isFinite(t))throw new RangeError('Pose time must be finite');pose(t,act);group.updateMatrixWorld(true);}
 update(0);
 return {group,update};
}
