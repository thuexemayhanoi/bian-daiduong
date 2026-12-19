import * as T from 'three';

// Original silhouette proxies; not plans, operating diagrams, engineering or exact scans.
const V=(x,y,z)=>new T.Vector3(x,y,z);
const mat=(color,roughness=.78,metalness=.1)=>new T.MeshStandardMaterial({color,roughness,metalness});
const baseM={iron:mat('#4d6163',.76,.35),rust:mat('#6f3b2a'),dark:mat('#263237'),gold:mat('#ba8a4e',.68,.34),glass:mat('#466971',.36,.25),bone:mat('#cfc8ad'),wood:mat('#74503a'),sail:mat('#d5c5a0',.97),bronze:mat('#54715d',.88,.34),red:mat('#a34639'),white:mat('#ded5c0')};
const sphere=new T.SphereGeometry(1,15,10);
const mesh=(g,geo,m,x=0,y=0,z=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o;};
const box=(g,m,x,y,z,sx,sy,sz)=>mesh(g,new T.BoxGeometry(sx,sy,sz),m,x,y,z);
const ell=(g,m,x,y,z,sx,sy,sz)=>{const o=mesh(g,sphere,m,x,y,z);o.scale.set(sx,sy,sz);return o;};
const tor=(g,m,x,y,z,r,s)=>mesh(g,new T.TorusGeometry(r,s,7,21),m,x,y,z);
function tube(g,m,[x,y,z],[X,Y,Z],r,tip=r){
 const a=V(x,y,z),b=V(X,Y,Z),d=b.clone().sub(a),c=a.clone().add(b).multiplyScalar(.5);
 if(d.length()<1e-4)return;
 const o=mesh(g,new T.CylinderGeometry(tip,r,d.length(),10),m,c.x,c.y,c.z);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o;
}
function curve(g,m,p,r=.02){return mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(p.map(v=>V(...v))),18,r,6,false),m);}
function hull(g,d,m){
 const points=d.sections, span=d.beam, dep=d.draft, n=14, v=[],ix=[],edge=[];
 points.forEach(([z,w,h])=>{for(let k=0;k<=n;k++){const a=Math.PI*k/n;v.push(Math.cos(a)*w*span,h-dep*Math.sin(a)*(.42+.58*w),z);}edge.push([z,w*span,h]);});
 for(let j=0;j<points.length-1;j++)for(let k=0;k<n;k++){const a=j*(n+1)+k,b=a+n+1;ix.push(a,b,a+1,a+1,b,b+1);}
 for(let j=0;j<points.length-1;j++){const a=j*(n+1),b=a+n+1;ix.push(a,a+n,b,b,a+n,b+n);}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(ix);geo.computeVertexNormals();
 const side=mesh(g,geo,m);side.material.side=T.DoubleSide;
 for(const t of [-1,1]){
  curve(g,baseM.wood,edge.map(([z,w,h])=>[t*w,h+.005,z]),.018);
  if(d.trim)curve(g,d.trim==='red'?baseM.red:baseM.gold,edge.map(([z,w,h])=>[t*w*.98,h-.09,z]),.026);
 }
 return edge;
}
function mast(g,z,y,w,design='square',sails=1){
 tube(g,baseM.wood,[0,.04,z],[0,y,z],.034,.015);
 for(const end of [-1,1])tube(g,baseM.dark,[0,y*.84,z],[end*.45,.08,z-.35],.008);
 if(!sails)return;
 if(design==='lug'){
  const p=[[0,y*.22,z+.04],[-w*.67,y*.58,z-.07],[-w*.43,y*.92,z], [w*.68,y*.96,z], [w*.5,y*.42,z+.03]];
  sail(g,p);tube(g,baseM.wood,p[2],p[3],.016);return;
 }
 if(design==='lateen'){
  const p=[[-w*.80,y*.35,z],[w*.53,y*.93,z],[w*.40,y*.24,z+.06]];sail(g,p);tube(g,baseM.wood,p[0],p[1],.016);return;
 }
 for(let i=0;i<sails;i++){
  const top=y*(.92-i*.25),bot=top-y*.19, ww=w*(.59+i*.10);
  sail(g,[[-ww,top,z],[ww,top,z],[ww*.82,bot,z+.16],[0,bot-.045,z+.23],[-ww*.82,bot,z+.16]]);
  tube(g,baseM.wood,[-ww-.02,top,z],[ww+.02,top,z],.014);
 }
}
function sail(g,p){
 const pos=p.flat(),m=baseM.sail; m.side=T.DoubleSide;
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));let a=[];
 for(let i=1;i<p.length-1;i++)a.push(0,i,i+1);geo.setIndex(a);geo.computeVertexNormals();
 mesh(g,geo,m);
 for(let i=0;i<p.length;i++)tube(g,baseM.wood,p[i],p[(i+1)%p.length],.008);
}
function vessel(g,d){
 const o=d.shape,c=baseM;
 hull(g,o,mat(o.color??'#3d4a4d'));
 if(o.kind==='sail'){
  for(const [z,h,w,n,style] of o.masts)mast(g,z,h,w,style,n);
  for(const [z,h,w,l] of o.castles??[])box(g,c.wood,0,h/2,z,w,h,l);
  const z=-1.38;
  if(o.gallery)for(let i=0;i<o.gallery;i++)for(const x of [-.34,-.18,0,.18,.34])
    box(g,c.gold,x,.23+i*.115,z-.15-.03*i,.075,.069,.035);
  if(o.beak)tube(g,c.wood,[0,.20,1.53],[0,.56,2.25],.04,.018);
  if(d.id==='PT018'){
    for(const [zm,ht] of o.masts)for(const k of [-1,1]){
      tube(g,c.dark,[0,ht*.87,zm],[k*.35,.095,zm-.38],.006);
      tube(g,c.dark,[0,ht*.87,zm],[k*.35,.095,zm+.24],.006);
      for(let i=1;i<6;i++){const q=i/7,x=k*.35*(1-q);
        tube(g,c.dark,[x,q*ht*.87,zm-.38*(1-q)],[x,q*ht*.87,zm+.24*(1-q)],.004);
      }
    }
    tube(g,c.dark,[0,1.55,.6],[0,.54,2.22],.008);
    tube(g,c.wood,[0,.22,-1.66],[0,.60,-1.85],.021,.012);
  }
  if(o.oars)for(let j=0;j<o.oars;j++)for(const s of [-1,1]){
   const z=-1.27+j*2.40/Math.max(o.oars-1,1);
   tube(g,c.wood,[s*.16,.07,z],[s*.78,-.19,z-.28],.014);
   const b=box(g,c.wood,s*.82,-.20,z-.31,.20,.04,.085);b.rotation.y=s*.45;
  }
  return;
 }
 for(const [z,y,w,h,l,color] of o.blocks??[])box(g,c[color]??c.white,0,y+h/2,z,w,h,l);
 for(const [z,y,rows,num,w,l] of o.windows??[])for(let a=0;a<rows;a++)for(let j=0;j<num;j++)for(const s of [-1,1]){
  const zz=z-l/2+l*(j+.5)/num;
  box(g,c.glass,s*(w/2+.012),y+a*.104,zz,.029,.058,Math.min(.07,l/num*.57));
 }
 for(const [z,y,h,rad,color] of o.funnels??[]){
  tube(g,c[color]??c.gold,[0,y,z],[0,y+h,z-.06],rad,rad*.95);
  tube(g,c.dark,[0,y+h-.044,z-.06],[0,y+h+.018,z-.066],rad*.98);
 }
 for(const [z,y,h] of o.masts??[]){
  tube(g,c.iron,[0,y,z],[0,h,z],.027,.010);
  tube(g,c.iron,[-.16,h*.79,z],[.16,h*.79,z],.014);
 }
 for(const [z,y,l,w] of o.hatches??[]){
  box(g,c.dark,0,y,z,w,.10,l);box(g,c.iron,0,y+.058,z,w*.89,.027,l*.87);
 }
 for(const [z,y,n] of o.boats??[])for(let j=0;j<n;j++)for(const s of [-1,1]){
  const zz=z+j*.31;ell(g,c.white,s*.37,y,zz,.07,.047,.14);
  tube(g,c.iron,[s*.36,y+.12,zz],[s*.36,y-.06,zz],.010);
 }
 if(o.aFrame)for(const s of [-1,1])tube(g,c.gold,[s*.42,.10,-1.37],[s*.14,.87,-1.63],.048,.031);
 if(o.aFrame)tube(g,c.gold,[-.14,.87,-1.63],[.14,.87,-1.63],.042);
 if(o.sidewheels)for(const side of [-1,1]){
   // Covered side-wheel silhouettes only, with no moving parts.
   const cover=mesh(g,new T.CylinderGeometry(.29,.29,.16,20,1,false,0,Math.PI),c.white,side*.54,.09,-.10);
   cover.rotation.z=Math.PI/2;
   const lip=tor(g,c.gold,side*.628,.088,-.10,.245,.025);lip.rotation.y=Math.PI/2;
   tube(g,c.dark,[side*.627,.086,-.39],[side*.627,.086,.19],.036);
 }
 if(o.flatDeck){
  for(const s of [-1,1])box(g,c.white,s*.18,.063,-1.35,.025,.007,.73);
  box(g,c.white,0,.064,-1.10,.36,.008,.026);box(g,c.white,0,.064,-1.55,.36,.008,.026);
 }
}
function divers(g,a){
 const c=baseM,heavy=a==='ads';
 const suit=heavy?c.bone:c.dark;
 ell(g,suit,0,.43,0,heavy?.34:.29,.45,.22);
 ell(g,c.dark,0,1.07,.015,heavy?.28:.18,heavy?.27:.19,heavy?.31:.19);
 ell(g,c.glass,0,1.10,.25,heavy?.20:.15,heavy?.14:.086,.07);
 if(heavy)for(const s of [-1,1]){
   curve(g,c.gold,[[s*.26,.72,0],[s*.44,.43,.02],[s*.49,.19,.18]],.115);
   ell(g,c.iron,s*.25,-.13,.02,.142,.43,.15);ell(g,c.dark,s*.25,-.49,.16,.15,.106,.25);
 }else for(const s of [-1,1]){
   tube(g,suit,[s*.22,.64,0],[s*.41,.14,.22],.085,.067);
   tube(g,suit,[s*.14,.22,0],[s*.24,-.44,-.05],.103,.074);
   const fl=ell(g,c.gold,s*.24,-.51,.14,.117,.05,.26);fl.rotation.x=.22;
   tube(g,c.gold,[s*.11,.17,-.24],[s*.11,.65,-.24],.094);
   curve(g,c.dark,[[s*.11,.65,-.24],[s*.27,.87,-.14],[s*.14,1.0,.13]],.021);
 }
}
function antique(g,a){
 const c=baseM;
 if(a==='fragments'||a==='dial'){
  if(a==='dial'){box(g,c.wood,0,.1,0,1.47,1.9,.44);box(g,c.bronze,0,.1,.24,1.24,1.68,.09);}
  const centers=a==='dial'?[[0,.39,.30,.46],[.23,-.43,.32,.22],[-.31,-.52,.32,.17]]:[[-.36,.2,.08,.60],[.47,-.23,.19,.34],[.41,.61,.02,.22],[-.57,-.48,.18,.13]];
  centers.forEach(([x,y,z,r],i)=>{
   const dial=mesh(g,new T.CylinderGeometry(r*.94,r,.075,29),i===0?c.bronze:c.wood,x,y,z);dial.rotation.x=Math.PI/2;
   tor(g,c.gold,x,y,z+.047,r*.79,r*.018);
   for(let j=0;j<Math.ceil(r*46);j++){
    const A=j/(Math.ceil(r*46))*Math.PI*2,t=box(g,c.bronze,x+Math.cos(A)*r,y+Math.sin(A)*r,z,.092*r,.15*r,.06);t.rotation.z=A;
   }
   tube(g,c.gold,[x,y,z+.063],[x+r*.56,y+r*.34,z+.063],.012);
  });
 }else if(a==='amphora'){
   const p=[[.018,-.89],[.11,-.70],[.30,-.43],[.38,-.04],[.39,.18],[.30,.39],[.17,.61],[.14,.82],[.17,.89],[.11,.89],[.11,.72]].map(q=>new T.Vector2(...q));
   mesh(g,new T.LatheGeometry(p,24),mat('#a86c46'));
   for(const s of [-1,1])curve(g,mat('#915b3e'),[[s*.15,.66,0],[s*.44,.58,0],[s*.48,.28,0],[s*.33,.19,0]],.047);
   for(let j=0;j<4;j++){const o=tor(g,c.wood,0,.20+j*.066,0,.366-j*.023,.009);o.rotation.x=Math.PI/2;}
 }else if(a==='ruin'){
   for(const [x,z,h] of [[-.60,.14,1.52],[.70,.22,1.08],[.0,-.63,1.8]]){
    box(g,c.bone,x,.04,z,.42,.14,.42);
    tube(g,c.bone,[x,.13,z],[x,h,z],.144,.117);
    for(let i=0;i<8;i++){const A=i*Math.PI/4;const dx=Math.cos(A)*.122,dz=Math.sin(A)*.122;tube(g,c.wood,[x+dx,.22,z+dz],[x+dx,h-.07,z+dz],.012,.010);}
    box(g,c.bone,x,h,z,.33,.13,.33);
   }
   ell(g,c.bone,-.41,.34,.68,.21,.25,.17);ell(g,c.bone,-.41,.68,.72,.11,.13,.10);
   for(let j=0;j<6;j++){const b=box(g,c.iron,-.88+j*.27,.02,.57+.14*Math.sin(j),.21,.11,.25);b.rotation.y=j*.73;}
 }else{
   const y=.036;
   tor(g,c.iron,-.63,.73,.08,.118,.026);
   tube(g,c.iron,[-.63,-.38,.08],[-.63,.63,.08],.047);
   tube(g,c.iron,[-.88,.33,.08],[-.38,.33,.08],.025);
   curve(g,c.iron,[[-1.06,-.22,.08],[-.88,-.42,.08],[-.63,-.47,.08],[-.37,-.42,.08],[-.20,-.22,.08]],.043);
   for(const s of [-1,1]){const p=[-.63+s*.44,-.221,.08];tube(g,c.iron,p,[p[0]+s*.17,-.094,.08],.075,.015);}
   const compass=mesh(g,new T.CylinderGeometry(.19,.19,.10,24),c.gold,.35,y,.35);compass.rotation.z=-.26;
   mesh(g,new T.CylinderGeometry(.151,.151,.022,24),c.white,.35,y+.058,.35);tube(g,c.red,[.35,y+.076,.24],[.35,y+.076,.49],.014,.005);
   const p=[[.183,-.22],[.165,-.17],[.115,-.064],[.093,.055],[.061,.10],[.012,.11]].map(q=>new T.Vector2(...q));
   mesh(g,new T.LatheGeometry(p,26),c.gold,.77,.18,-.11);ell(g,c.gold,.77,.034,-.11,.129,.033,.129);tor(g,c.gold,.77,.323,-.11,.050,.012);
 }
}
function systems(g,d){
 const c=baseM,kind=d.profile;
 if(kind==='trieste'){
  ell(g,c.white,0,.1,0,.43,.44,1.73);
  box(g,c.dark,0,.47,-.22,.26,.16,1.19);
  for(const side of [-1,1]){
   tube(g,c.dark,[side*.35,-.08,-1.18],[side*.35,-.08,1.15],.025);
   tube(g,c.iron,[side*.14,-.14,.29],[side*.20,-.35,.29],.048);
   curve(g,c.iron,[[side*.15,.49,.54],[side*.15,.61,.35],[side*.15,.61,-.54],[side*.15,.49,-.81]],.011);
  }
  ell(g,c.dark,0,-.52,.29,.33,.33,.33);
  tor(g,c.gold,0,-.515,.582,.11,.025);ell(g,c.glass,0,-.515,.609,.088,.088,.038);
  tube(g,c.iron,[0,.38,-.85],[0,.95,-.85],.052,.032);
  for(const s of [-1,1]){tube(g,c.iron,[s*.30,.14,-1.26],[s*.62,.12,-1.48],.034);ell(g,c.red,s*.58,.11,-1.51,.105,.11,.19);}
 }else if(kind==='modernSub'){
  ell(g,c.gold,0,0,0,.55,.52,1.17);ell(g,c.glass,0,.01,.78,.42,.41,.45);
  for(const s of [-1,1]){ell(g,c.white,s*.46,.26,-.30,.17,.16,.72);tube(g,c.dark,[s*.63,-.36,-1],[s*.63,-.35,1],.051);ell(g,c.white,s*.55,.02,.14,.14,.15,.23);}
  tube(g,c.iron,[0,.35,-.45],[0,.68,-.45],.015);
 }else if(kind==='rov'){
  box(g,c.white,0,.23,0,.95,.28,1.36);box(g,c.gold,0,.48,0,1.12,.18,1.38);
  for(const s of [-1,1]){
    tube(g,c.iron,[s*.60,-.32,-.74],[s*.60,-.32,.74],.036);
    tube(g,c.gold,[s*.55,.43,-.62],[s*.59,-.34,-.67],.038);
    tube(g,c.gold,[s*.55,.43,.62],[s*.59,-.34,.67],.038);
    ell(g,c.white,s*.37,.24,.71,.112,.089,.054);
    curve(g,c.iron,[[s*.28,-.09,.44],[s*.38,-.19,.67],[s*.41,-.31,1.05]],.045);
  }
  tube(g,c.dark,[0,-.31,-.76],[0,-.31,.76],.037);
  ell(g,c.glass,0,.06,.71,.17,.13,.10);
 }else if(kind==='sonar'){
  for(const s of [-1,1]){
    ell(g,c.red,s*.52,.20,0,.32,.32,.32);
    tube(g,c.dark,[s*.52,.32,0],[s*.52,.60,0],.017);
    curve(g,c.dark,[[s*.52,-.08,0],[s*.41,-.38,.02],[s*.33,-.61,.12]],.018);
    ell(g,c.iron,s*.33,-.655,.12,.10,.15,.10);
  }
  const u=mesh(g,new T.CylinderGeometry(.22,.24,.51,14),c.gold,0,.15,-.36);u.rotation.x=Math.PI/2;
  tor(g,c.dark,0,.15,-.065,.17,.022);
 }else if(kind==='scuba'||kind==='ads')divers(g,kind);
 else antique(g,kind);
}
export function buildShipDraft(def){
 const group=new T.Group();
 const model=new T.Group();group.add(model);
 if(def.shape){
   if(def.profile==='franklin-expedition-bark'){
    const a=new T.Group(),b=new T.Group();model.add(a,b);a.position.x=-.60;b.position.x=.60;
    vessel(a,def);const shape={...def.shape,color:'#46504d',beam:def.shape.beam*.9,gallery:0};
    vessel(b,{...def,shape});b.scale.set(.94,.91,.93);b.position.z=.13;
   }else vessel(model,def);
 }else systems(model,def);
 group.userData={draft:true,assetId:def.id,displayOnly:true};
 return {group,update(t){
  // Presentational movement only. None of the modeled parts operate or simulate systems.
  model.rotation.z=Math.sin(t*.88)*(def.shape?.025:.014);
  model.rotation.x=Math.sin(t*.64+.21)*.016;
 }};
}
