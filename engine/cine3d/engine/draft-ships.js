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
 const src=d.sections;
 const points=d.finish?new T.CatmullRomCurve3(src.map(([z,w,h])=>V(z,w,h))).getPoints(44).map(p=>[p.x,Math.max(.011,p.y),p.z]):src;
 const span=d.beam, dep=d.draft, n=d.finish?28:14, v=[],ix=[],edge=[], RGB=[];
 const top=m.color.clone(), underside=new T.Color(d.finish?.keel??d.color), deckTint=new T.Color(d.finish?.deck??d.color);
 if(d.finish)m.vertexColors=true,m.color.set('#ffffff');
 points.forEach(([z,w,h])=>{for(let k=0;k<=n;k++){const a=Math.PI*k/n;v.push(Math.cos(a)*w*span,h-dep*Math.sin(a)*(.42+.58*w),z);
  if(d.finish){
   const t=Math.sin(a), c=(t>.49?underside:top).clone().multiplyScalar(.9+.12*Math.sin(z*6.2+k*.73)**2);
   if(d.finish.polarTimber){
    // Original CGI wear color, not textures or a map of damage on the wreck.
    const plank=Math.abs(Math.cos(a))*1.7+t*5.5;
    const wave=plank+.043*Math.sin(z*7.1+k*.24);
    const seam=Math.pow(Math.abs(Math.cos(Math.PI*wave)),14);
    const grain=.94+.05*Math.sin(z*10.8+Math.floor(plank)*2.17)+.025*Math.cos(z*19.8+k*.42);
    const bow=Math.max(0,Math.min(1,(z-.96)/.73));
    const scuff=bow*(.25+.75*Math.sin(z*14.6+k*.93)**2)*(1-.54*t);
    c.multiplyScalar(grain*(1-.20*seam));
    c.lerp(new T.Color('#8e7452'),.39*scuff);
   }
   if(d.finish.bulkPaint){
    // Stylized intact steel paint. The red band belongs to the skin, not a protruding tube.
    const k0=Math.max(0,Math.min(1,(t-.30)/.17)), blend=k0*k0*(3-2*k0);
    const side=Math.cos(a)<0?1:-1;
    const run=(.5+.5*Math.sin(z*19.4+side*.9+.3*Math.cos(z*7.3)))**5;
    const faded=(.5+.5*Math.sin(z*5.7+side*.7))*Math.exp(-((t-.36)**2)/.038);
    c.copy(top).lerp(underside,blend).multiplyScalar(1-.075*faded);
    c.lerp(new T.Color('#99593b'),run*.20*Math.max(0,1-1.3*t));
   }
   RGB.push(c.r,c.g,c.b);
  }}edge.push([z,w*span,h]);});
 for(let j=0;j<points.length-1;j++)for(let k=0;k<n;k++){const a=j*(n+1)+k,b=a+n+1;ix.push(a,b,a+1,a+1,b,b+1);}
 if(d.finish){
  const v0=v.length/3;
  for(const [z,x,h] of edge){v.push(x,h+.001,z,-x,h+.001,z);RGB.push(deckTint.r,deckTint.g,deckTint.b,deckTint.r,deckTint.g,deckTint.b);}
  for(let j=0;j<edge.length-1;j++){const a=v0+j*2;ix.push(a,a+2,a+1,a+1,a+2,a+3);}
 }else for(let j=0;j<points.length-1;j++){const a=j*(n+1),b=a+n+1;ix.push(a,a+n,b,b,a+n,b+n);}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(ix);if(d.finish)geo.setAttribute('color',new T.Float32BufferAttribute(RGB,3));geo.computeVertexNormals();
 const side=mesh(g,geo,m);side.material.side=T.DoubleSide;
 for(const t of [-1,1]){
  curve(g,baseM.wood,edge.map(([z,w,h])=>[t*w,h+.005,z]),d.finish?.007:.018);
  if(d.trim&&!d.finish?.bulkPaint)curve(g,d.trim==='red'?baseM.red:baseM.gold,edge.map(([z,w,h])=>[t*w*.98,h-.09,z]),.026);
 }
 return edge;
}
function mast(g,z,y,w,design='square',sails=1,soft=false,skiffEdge=null){
 tube(g,baseM.wood,[0,.04,z],[0,y,z],.034,.015);
 for(const end of [-1,1]){
  if(!skiffEdge){tube(g,baseM.dark,[0,y*.84,z],[end*.45,.08,z-.35],.008);continue;}
  const stern=z-(end<0?.40:.31),i=skiffEdge.findIndex(([q])=>q>=stern);
  const [za,wa,ha]=skiffEdge[i-1],[zb,wb,hb]=skiffEdge[i],k=(stern-za)/(zb-za);
  const x=end*(wa+(wb-wa)*k-.017), h=ha+(hb-ha)*k;
  const fiber=mat(end<0?'#806c51':'#9b8261',.96,0);
  box(g,baseM.wood,x,h+.011,stern,.045,.025,.065);
  curve(g,fiber,[[0,y*.84,z],[x*.48,y*.37,z-.17],[x,h+.024,stern]],.006);
 }
 if(!sails)return;
 if(design==='gaff-display'){
  // Civilian brigantine silhouette only; no historic rigging reconstruction.
  const foreAft=new T.Group();g.add(foreAft);foreAft.position.z=z;foreAft.rotation.y=Math.PI/2;
  const p=[[.012,y*.29,0],[w*.91,y*.31,0],[w*.65,y*.93,0],[.025,y*.77,0]];
  sail(foreAft,p,true);
  tube(foreAft,baseM.wood,[0,y*.77,0],[w*.71,y*.947,0],.014,.010);
  tube(foreAft,baseM.wood,[0,y*.283,0],[w*.99,y*.312,0],.016,.012);
  return;
 }
 if(design==='lug'){
  const p=[[0,y*.22,z+.04],[-w*.67,y*.58,z-.07],[-w*.43,y*.92,z], [w*.68,y*.96,z], [w*.5,y*.42,z+.03]];
  sail(g,p,soft,!!skiffEdge);tube(g,baseM.wood,p[2],p[3],.016);return;
 }
 if(design==='lateen'){
  const p=[[-w*.80,y*.35,z],[w*.53,y*.93,z],[w*.40,y*.24,z+.06]];sail(g,p,soft);tube(g,baseM.wood,p[0],p[1],.016);return;
 }
 for(let i=0;i<sails;i++){
  const top=y*(.92-i*.25),bot=top-y*.19, ww=w*(.59+i*.10);
  sail(g,[[-ww,top,z],[ww,top,z],[ww*.82,bot,z+.16],[0,bot-.045,z+.23],[-ww*.82,bot,z+.16]],soft);
  tube(g,baseM.wood,[-ww-.02,top,z],[ww+.02,top,z],.014);
 }
}
function sail(g,p,soft=false,skiff=false){
 const pos=p.flat(),m=skiff?mat('#ffffff',.96,0):baseM.sail; m.side=T.DoubleSide;
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));let a=[];
 if(soft){
  const pp=p.map(v=>V(...v)),center=pp.reduce((x,y)=>x.add(y),V(0,0,0)).multiplyScalar(1/pp.length);center.z+=.045;
  const positions=center.toArray(),rings=5,seg=pp.length*6;
  for(let r=1;r<=rings;r++)for(let k=0;k<seg;k++){
    const si=Math.floor(k/6),st=(k%6)/6,u=r/rings;
    const point=pp[si].clone().lerp(pp[(si+1)%pp.length],st);
    const q=center.clone().lerp(point,u);q.z+=.087*Math.sin(Math.PI*u);
    positions.push(q.x,q.y,q.z);
  }
  for(let k=0;k<seg;k++)a.push(0,1+k,1+(k+1)%seg);
  for(let r=0;r<rings-1;r++)for(let k=0;k<seg;k++){const j=1+r*seg+k,n=1+r*seg+(k+1)%seg;a.push(j,j+seg,n,n,j+seg,n+seg);}
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 }else for(let i=1;i<p.length-1;i++)a.push(0,i,i+1);
 if(skiff){
  m.vertexColors=true;
  const canvas=geo.attributes.position, colors=[], base=new T.Color('#d4bf96');
  for(let i=0;i<canvas.count;i++){
   const x=canvas.getX(i), y=canvas.getY(i);
   // Broad dye variation, subtly shaded outer hem, no applied texture.
   const band=.92+.054*Math.sin(x*14+y*3)+.024*Math.cos(y*29-x*8);
   const hem=i>=canvas.count-30?.77:1;
   colors.push(...base.clone().multiplyScalar(band*hem).toArray());
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 }
 geo.setIndex(a);geo.computeVertexNormals();
 mesh(g,geo,m);
 for(let i=0;i<p.length;i++)tube(g,baseM.wood,p[i],p[(i+1)%p.length],.008);
}
function detailRails(g,o,zs,ze,h,w,color,steps=13){
 const x=w*.5, step=(ze-zs)/steps;
 for(const s of [-1,1]){
   tube(g,color,[s*x,h+.052,zs],[s*x,h+.052,ze],.0045);
   tube(g,color,[s*x,h+.027,zs],[s*x,h+.027,ze],.0034);
   for(let i=0;i<=steps;i++)tube(g,color,[s*x,h,zs+i*step],[s*x,h+.053,zs+i*step],.0041);
 }
}
function shipFinish(g,d,edge){
 const o=d.shape,c=baseM, f=o.finish;
 if(!f)return;
 // Visible personal-transport details only. No firing, targeting or operational assemblies.
 for(const [zs,ze,h,w,ink,bays] of f.rails??[])detailRails(g,o,zs,ze,h,w,c[ink],bays);
 if(f.hatch)for(const [z,y,w,l] of f.hatch){
   box(g,c.dark,0,y+.018,z,w,.033,l);
   box(g,c.wood,0,y+.037,z,w*.93,.009,l*.92);
   for(const s of [-1,1])box(g,c.white,s*w*.3,y+.042,z,.009,.005,l*.91);
 }
 if(f.stays)for(const [z,y,zBow,zAft,l] of f.stays){
   tube(g,c.dark,[0,y,z],[0,l,zBow],.003);
   tube(g,c.dark,[0,y,z],[0,l,zAft],.004);
   for(const s of [-1,1])tube(g,c.dark,[0,y*.87,z],[s*o.beam*.77,l,z-.24],.004);
 }
 if(f.hullDots)for(const s of [-1,1])for(let i=0;i<f.hullDots;i++){
   const z=-1.38+i*2.78/(f.hullDots-1);
   let k=edge.findIndex(e=>e[0]>=z); if(k<1)k=1;
   const p=edge[k-1],q=edge[k],t=(z-p[0])/(q[0]-p[0]),x=p[1]+t*(q[1]-p[1]),h=p[2]+t*(q[2]-p[2]);
   const hDot=h-.068;
   const dot=ell(g,c.glass,s*x*.956,hDot,z,.013,.017,.014);
   dot.rotation.y=s*.08;
 }
 if(d.id==='PT001'){
   for(const s of [-1,1]){
    box(g,c.white,s*.181,.34,.22,.023,.053,.615);
    for(const z of [-1.135,-.87,-.61,-.35,-.09,.17,.43,.68]){
      const b=ell(g,c.bone,s*.212,.39,z,.046,.027,.111);b.rotation.x=.06;
      for(const zz of [z-.066,z+.066])tube(g,c.iron,[s*.196,.345,zz],[s*.212,.423,zz],.008);
    }
   }
   for(const z of [-1.56,1.49])for(const s of [-1,1])ell(g,c.dark,s*.058,.145,z,.024,.03,.028);
 }else if(d.id==='PT002'){
   // Spare timber strips and a manually visible wheel stand, rather than flat block-only decks.
   for(let i=-4;i<=4;i++)tube(g,c.wood,[i*.067,.098,-.39],[i*.067,.098,.25],.008);
   const wheel=tor(g,c.wood,0,.258,-1.245,.073,.012);
   for(const [x,y] of [[-.07,.258],[.07,.258],[0,.321],[0,.192]])tube(g,c.wood,[0,.258,-1.245],[x,y,-1.245],.006);
   tube(g,c.wood,[0,.124,-1.245],[0,.258,-1.245],.02);
 }else if(d.id==='PT003'){
   // Better bridge silhouette and paint contrast, retaining only a blank historical vessel exterior.
   box(g,c.iron,0,.565,.655,.292,.019,.32);
   for(let i=-3;i<=3;i++)box(g,c.glass,i*.037,.44,.887,.019,.032,.011);
   for(const s of [-1,1])box(g,c.iron,s*.128,.36,.899,.038,.020,.074);
 }else if(d.id==='PT004'){
   const panel=box(g,c.wood,0,.58,-1.77,.47,.67,.07);
   panel.rotation.x=-.08;
   for(const s of [-1,1]){
     for(const x of [.04,.125,.205])for(const y of [.39,.49,.61,.72]){
       const ornament=ell(g,c.gold,s*x,y,-1.821,.014,.031,.014);ornament.rotation.z=s*.24;
     }
     curve(g,c.gold,[[s*.225,.29,-1.811],[s*.23,.49,-1.812],[s*.215,.78,-1.805],[s*.19,.875,-1.795]],.012);
     for(const y of [.345,.545,.761,.877])tube(g,c.gold,[s*.222,y,-1.807],[0,y+.028,-1.831],.008);
   }
   const shield=ell(g,c.red,0,.69,-1.834,.055,.068,.018);
   tor(g,c.gold,0,.69,-1.853,.039,.009);
 }else if(d.id==='PT007'){
   for(const s of [-1,1]){
     for(const z of [-.44,.23,.63])box(g,c.white,s*.32,.38,z,.028,.034,.12);
     tube(g,c.gold,[s*.35,.25,-.73],[s*.35,.25,.59],.011);
   }
   for(const z of [-1.2,.48,.98])for(const x of [-.12,.12])ell(g,c.wood,x,.14,z,.021,.034,.019);
 }else if(d.id==='PT008'){
   for(const s of [-1,1]){
    box(g,c.red,s*.292,.065,-.263,.012,.032,3.09);
    box(g,c.bone,s*.291,.436,-.25,.014,.022,2.48);
    box(g,c.iron,s*.25,.43,-.93,.016,.041,.57);
   }
   // Exterior bridge only: glazed face and a thin brow, no ship systems.
   const fascia=mat('#35494e',.81,.12), rim=mat('#d0c9b8',.87,.04);
   box(g,fascia,0,.679,1.051,.303,.090,.016);
   for(let i=-3;i<=3;i++){
    const pane=box(g,c.glass,i*.041,.681,1.064,.035,.060,.010);
    pane.name='PT008-bridge-pane';
   }
   box(g,rim,0,.752,1.048,.329,.018,.066);
   for(const z of [-1.54,1.38])for(const s of [-1,1])ell(g,c.dark,s*.083,.146,z,.030,.032,.034);
 }else if(d.id==='PT009'){
   const z=-1.50;
   for(const x of [-.075,.075]){
     tor(g,c.wood,x,.33,z,.051,.008);
     tube(g,c.wood,[x,.21,z],[x,.326,z],.012);
     for(const a of [0,Math.PI/3,2*Math.PI/3,Math.PI,4*Math.PI/3,5*Math.PI/3])
       tube(g,c.wood,[x,.33,z],[x+.044*Math.cos(a),.33+.044*Math.sin(a),z],.005);
   }
   for(const s of [-1,1])curve(g,c.iron,[[s*.099,.26,1.69],[s*.235,.131,1.45],[s*.307,.075,1.15]],.014);
 }else if(d.id==='PT010'){
   for(const s of [-1,1]){
    tube(g,c.iron,[s*.24,.825,-1.59],[s*.24,.825,-1.11],.006);
    tube(g,c.dark,[s*.25,.149,-1.04],[s*.25,.162,1.49],.005);
    for(const z of [-.91,-.30,.31,.93]){
     tube(g,c.gold,[s*.26,.054,z],[s*.26,.217,z],.013);
     ell(g,c.wood,s*.26,.22,z,.027,.016,.026);
    }
   }
   for(let i=-3;i<=3;i++)box(g,c.glass,i*.042,.664,-1.098,.029,.037,.012);
 }else if(d.id==='PT014'){
   for(const s of [-1,1]){
     box(g,c.white,s*.312,.14,-1.24,.022,.175,.75);
     for(const z of [-1.54,-1.22,-.91,-.33]){
       tube(g,c.iron,[s*.33,.087,z],[s*.33,.21,z],.010);
       ell(g,c.gold,s*.333,.218,z,.015,.010,.016);
     }
     for(const z of [-.93,-.67])box(g,c.bone,s*.13,.137,z,.15,.12,.175);
     for(const z of [.17,.40,.63])box(g,c.glass,s*.269,.405,z,.010,.046,.06);
   }
   box(g,c.blue??c.iron,0,.607,.71,.41,.022,.49);
   // PT014 only: an outward-facing CGI bridge band and cosmetic exhaust housing.
   const fascia=mat('#384c50',.72,.15), trim=mat('#c8d0c6',.83,.06);
   box(g,fascia,0,.488,1.021,.486,.095,.018);
   for(let i=-3;i<=3;i++)box(g,c.glass,i*.068,.492,1.035,.059,.066,.011);
   box(g,trim,0,.553,1.018,.527,.020,.072);
   box(g,c.iron,0,.206,-.288,.225,.316,.215);
   box(g,c.white,0,.102,-.288,.264,.110,.254);
   tube(g,c.iron,[0,.873,.67],[0,.873,.49],.021);
   ell(g,c.white,0,.660,.63,.062,.042,.049);
 }else if(d.id==='PT026'){
   const paint=mat('#899599',.84,.18);
   for(const sign of [-1,1]){
     box(g,paint,sign*.205,.337,.613,.035,.035,.57);
     box(g,c.iron,sign*.170,.549,.524,.028,.030,.37);
     for(const z of [-1.64,-1.25,-.89])box(g,c.bone,sign*.238,.087,z,.027,.020,.13);
   }
   box(g,paint,0,.811,.338,.245,.023,.245);
   for(let i=-3;i<=3;i++)box(g,c.glass,i*.032,.49,.703,.024,.042,.014);
   for(const z of [-.87,-1.37])tube(g,c.iron,[0,.045,z],[0,.075,z],.056,.043);
 }else if(d.id==='PT005'){
   const wheel=tor(g,c.wood,0,.256,-1.27,.085,.009);
   tube(g,c.wood,[0,.105,-1.27],[0,.255,-1.27],.017);
   for(let i=0;i<6;i++){const a=i*Math.PI/3;tube(g,c.wood,[0,.256,-1.27],[.080*Math.cos(a),.256+.080*Math.sin(a),-1.27],.004);}
   for(const s of [-1,1])tube(g,c.dark,[s*.19,.13,-.88],[0,1.081,-.52],.004);
 }
}

function vessel(g,d){
 const o=d.shape,c=baseM;
 const edge=hull(g,o,mat(o.color??'#3d4a4d'));
 if(o.kind==='sail'){
  for(const [z,h,w,n,style] of o.masts)mast(g,z,h,w,style,n,o.finish?.softSail,d.id==='PT021'?edge:null);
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
  shipFinish(g,d,edge);
  if(o.finish&&['PT019','PT020','PT021'].includes(d.id))historicOaredTrim(g,d);
  return;
 }
 for(const [i,[z,y,w,h,l,color]] of (o.blocks??[]).entries()){
  if(d.id==='PT008'&&i===3){
   // Clip only the two forward corners of the bridge, not the bow or hull.
   const x=w/2, aft=z-l/2, fore=z+l/2, cut=.047, sh=new T.Shape();
   sh.moveTo(-x,aft);sh.lineTo(x,aft);sh.lineTo(x,fore-cut);
   sh.lineTo(x-cut,fore);sh.lineTo(-x+cut,fore);sh.lineTo(-x,fore-cut);sh.closePath();
   const cabin=mesh(g,new T.ExtrudeGeometry(sh,{depth:h,bevelEnabled:false}),c[color],0,y+h,0);
   cabin.rotation.x=Math.PI/2;
  }else box(g,c[color]??c.white,0,y+h/2,z,w,h,l);
 }
 if(d.id==='PT001'){
  // Original illustrative glazing layout, not a historical deck plan.
  const glaze=mat('#37525a',.58,.12), shade=mat('#293e46',.68,.10);
  for(let tier=0;tier<2;tier++){
   const [z,y,w,h,l]=o.blocks[tier];
   const count=tier?24:26;
   for(let row=0;row<2;row++)for(let j=0;j<count;j++){
    if(row===1&&(j<2||j>=count-2||j===Math.floor(count*.37)||j===Math.floor(count*.70)))continue;
    const zz=z+(j+.5-count/2)*l*.91/count;
    const yy=y+h*(row===0?.30:.68), outer=j<4||j>=count-4;
    for(const s of [-1,1]){
     const pane=box(g,outer?shade:glaze,s*(w/2+.002),yy,zz,.009,tier===1&&row===1?.040:.027,
      outer?.027:tier===1?.050:.040);
     pane.name='PT001-illustrative-pane-'+tier;
    }
   }
  }
 }else for(const [z,y,rows,num,w,l] of o.windows??[])for(let a=0;a<rows;a++)for(let j=0;j<num;j++)for(const s of [-1,1]){
  const zz=d.id==='PT008'&&y>.60 ? z-.037+(j+.5-num/2)*.588/num : z-l/2+l*(j+.5)/num;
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
  const zz=z+j*.31,x=o.finish?.tenderX??.37;ell(g,c.white,s*x,y,zz,o.finish?.054:.07,o.finish?.038:.047,o.finish?.11:.14);
  tube(g,c.iron,[s*x,y+.12,zz],[s*x,y-.06,zz],.010);
 }
 if(o.aFrame)for(const s of [-1,1]){
  if(d.id==='PT014'){
   const z=-1.37, j=edge.findIndex(e=>e[0]>=z);
   const [p,q]=[edge[j-1],edge[j]], t=(z-p[0])/(q[0]-p[0]);
   const y=p[2]+t*(q[2]-p[2])+.001;
   const x=s*(p[1]+t*(q[1]-p[1])-.079);
   box(g,c.iron,x,y+.022,z,.133,.045,.145);
   tube(g,c.gold,[x,y+.039,z],[s*.14,.87,-1.63],.048,.031);
  }else tube(g,c.gold,[s*.42,.10,-1.37],[s*.14,.87,-1.63],.048,.031);
 }
 if(o.aFrame)tube(g,c.gold,[-.14,.87,-1.63],[.14,.87,-1.63],.042);
 if(o.sidewheels)for(const side of [-1,1]){
   // Covered side-wheel silhouettes only, with no moving parts.
   if(d.id==='PT007'){
    // Static painted side casings only, with no depiction of the mechanism.
    const f=new T.Group();g.add(f);f.position.set(side*.462,.078,-.10);f.rotation.y=side*Math.PI/2;
    const piece=(rx,ry,z,depth,m)=>{
     const s=new T.Shape();s.moveTo(rx,0);
     for(let j=1;j<=36;j++){const a=j*Math.PI/36;s.lineTo(rx*Math.cos(a),ry*Math.sin(a));}
     s.closePath();
     return mesh(f,new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSegments:2,bevelThickness:.011,bevelSize:.009}),m,0,0,z);
    };
    piece(.282,.273,0,.131,mat('#c9baa3',.84,.05));
    piece(.246,.229,.139,.009,mat('#a69780',.86,.03));
    piece(.223,.204,.156,.004,mat('#d8cbb5',.86,.03));
    box(f,c.dark,0,-.014,.080,.572,.031,.179);
    continue;
   }
   const cover=mesh(g,new T.CylinderGeometry(.29,.29,.16,20,1,false,0,Math.PI),c.white,side*.54,.09,-.10);
   cover.rotation.z=Math.PI/2;
   const lip=tor(g,c.gold,side*.628,.088,-.10,.245,.025);lip.rotation.y=Math.PI/2;
   tube(g,c.dark,[side*.627,.086,-.39],[side*.627,.086,.19],.036);
 }
 if(o.flatDeck){
  for(const s of [-1,1])box(g,c.white,s*.18,.063,-1.35,.025,.007,.73);
  box(g,c.white,0,.064,-1.10,.36,.008,.026);box(g,c.white,0,.064,-1.55,.36,.008,.026);
 }
 shipFinish(g,d,edge);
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
function encrustedFragments(g){
 // Deliberately approximate suspended set of weathered fragments, not exact face scans or a restored mechanism.
 const patina=mat('#ffffff',.96,.38);patina.vertexColors=true;
 const hue=[0x465f44,0x778363,0x42695b,0x846144,0x9a967e,0x41503e].map(x=>new T.Color(x));
 const tones=hue.map(c=>mat(c,.96,.3)), dims=[[-.40,.10,.08,.63],[.43,-.32,.18,.37],[.33,.57,.02,.28],[-.54,-.58,.16,.15]];
 const f=(i)=>Math.abs(Math.sin(i*23.831+4.95)*345.324)%1;
 for(let z=0;z<dims.length;z++){
  const [x,y,t,r]=dims[z],sh=new T.Shape(),n=48;
  for(let j=0;j<n;j++){
   const a=j*Math.PI*2/n,d=r*(.78+.075*(f(j*7+z)-.5)+.14*Math.sin(a*3+z)+.06*Math.sin(a*7-z));const xx=d*Math.cos(a),yy=.86*d*Math.sin(a);
   if(j===0)sh.moveTo(xx,yy);else sh.lineTo(xx,yy);
  }
  sh.closePath();
  const geo=new T.ExtrudeGeometry(sh,{depth:r*.25,bevelThickness:r*.044,bevelSize:r*.041,bevelEnabled:true,bevelSegments:2});
  const P=geo.attributes.position, colors=[];
  for(let k=0;k<P.count;k++){
   const xx=P.getX(k),yy=P.getY(k),zz=P.getZ(k);
   const col=hue[Math.floor(f(Math.floor(12*xx)*9+Math.floor(12*yy)*3+Math.floor(17*zz)+z)*hue.length)];
   colors.push(col.r,col.g,col.b);
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const ob=mesh(g,geo,patina,x,y,t);ob.rotation.set(.08+z*.036,-.12+z*.07,z*.23);
  // Asymmetric encrustation and dark seams on the back of each CGI fragment.
  // Expressed in fragment-local coordinates so the relief follows its rotation.
  const veins=[[-.37,-.09],[-.21,-.04],[-.13,.06],[.07,.095],[.24,.22]];
  const local=(u,v,w)=>[u*r,v*r,w*r];
  for(let k=0;k<veins.length-1;k++){
   const [u,v]=veins[k],[u1,v1]=veins[k+1];
   tube(ob,tones[5],local(u,v,-.043),local(u1,v1,-.043),r*(.012-k*.0015));
  }
  for(let k=0;k<16;k++){
   const u=-.38+.051*k,v=.105+.16*Math.sin(u*4+z*.6)+.13*(f(z*31+k)-.5);
   const chip=mesh(ob,new T.DodecahedronGeometry(r*(.032+.068*f(k*4+z)),0),tones[[0,2,3,4][(k+z)%4]],u*r,v*r,-r*.043);
   chip.scale.set(1.19,.62,.29+.16*f(k*16+z));chip.rotation.z=k*.77+z;
  }
  const gearZ=t+r*.35, gearR=.47*r;
  const ring=mesh(g,new T.TorusGeometry(gearR,.021*r,5,29,1.45*Math.PI),tones[3],x-r*.06,y+r*.08,gearZ);ring.rotation.z=z*.47;
  for(let k=0;k<24;k++){
   if((k+z*3)%18>12)continue;
   const a=k*2*Math.PI/24;
   const t0=box(g,tones[1],x-r*.06+Math.cos(a)*gearR,y+r*.08+Math.sin(a)*gearR,gearZ,.12*r,.055*r,.04*r);t0.rotation.z=a;
  }
  for(let i=0;i<24;i++){
   const a=f(i*11+z)*6.2832,r0=r*.71*f(i*5+2*z);
   ell(g,tones[(i+z)%6],x+Math.cos(a)*r0,y+.88*Math.sin(a)*r0,t+r*(.28+.075*f(i)),r*.060*f(i*4)+.018,.031,r*.05);
  }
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
function divePropFinish(g,d){
 const c=baseM;
 if(d.id==='PT012'){
   const lensMat=mat('#a5d2cf',.46,.16);
   // Cosmetic coating for the top shell of this civilian CGI display prop.
   const cover=mat('#ffffff',.86,.07);cover.vertexColors=true;
   const skinGeo=new T.BoxGeometry(.98,.19,1.03,10,5,10);
   const q=skinGeo.attributes.position, normals=skinGeo.attributes.normal, rgb=[];
   const ivory=new T.Color('#ddd5be'), shadow=new T.Color('#8c8e7d'), mark=new T.Color('#b99754');
   for(let i=0;i<q.count;i++){
    const x=q.getX(i),y=q.getY(i),z=q.getZ(i),ny=normals.getY(i);
    const edge=Math.max(0,Math.min(1,(.039-y)/.137));
    const use=.5+.5*Math.sin(x*17.2+1.2*Math.cos(z*13.4)+.73*Math.sin(y*31));
    const stripe=Math.max(0,1-Math.abs(y+.018)/.039)*(1-.25*use);
    const p=ivory.clone().lerp(shadow,.16*edge+.11*edge*use)
      .lerp(mark,ny===0?.48*stripe:0);
    rgb.push(p.r,p.g,p.b);
   }
   skinGeo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
   mesh(g,skinGeo,cover,0,.335,-.20).name='PT012-cosmetic-cover';
   for(const s of [-1,1]){
    const x=s*.51;
    for(const y of [-.27,.19,.43])tube(g,c.gold,[x,y,-.62],[x,y,.61],.027);
    for(const z of [-.61,.62])tube(g,c.gold,[x,-.28,z],[x,.44,z],.028);
    tube(g,c.iron,[x,-.18,-.55],[x,.36,.55],.019);
    tube(g,c.dark,[x,-.31,-.80],[x,-.31,.84],.034);
    for(const [z,y] of [[.62,.19],[-.19,.35]]){tube(g,c.iron,[x*.83,y,z-.056],[x*.83,y,z+.067],.085);ell(g,lensMat,x*.83,y,z+.081,.067,.067,.02);}
    const y=.042,z=-.19,p=tor(g,c.iron,x*.91,y,z,.135,.035);p.rotation.y=Math.PI/2;
    ell(g,c.glass,x*.91,y,z,.04,.12,.12);
    curve(g,c.iron,[[s*.25,-.06,.53],[s*.35,-.12,.66],[s*.39,-.21,.74]],.034);
    ell(g,c.dark,s*.36,-.107,.633,.056,.062,.046);
    for(const a of [-1,1])tube(g,c.iron,[s*.39,-.21,.74],[s*.39+a*.026,-.25,.81],.016,.011);
   }
   for(const y of [-.26,.43])tube(g,c.gold,[-.52,y,-.61],[.52,y,-.61],.028);
   ell(g,c.dark,0,.066,.619,.141,.089,.075);
   tor(g,c.iron,0,.068,.669,.063,.014);ell(g,c.glass,0,.067,.675,.052,.049,.028);
   box(g,c.iron,0,-.269,-.16,.47,.070,.55);
 }else if(d.id==='PT013'){
   const frame=mat('#aab5b5',.63,.17), canopy=mat('#ffffff',.33,.19);
   ell(g,c.white,0,.025,-.08,.53,.45,1.02);
   // Painted CGI reflection gradient only; no optics, interior or structural model.
   const glassShape=sphere.clone(), pos=glassShape.attributes.position, tint=[];
   const center=new T.Color('#3d6571'), rim=new T.Color('#507c80'), light=new T.Color('#80a6aa');
   for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
    const t=Math.max(0,Math.min(1,(1-Math.abs(z))*.67+(y+.5)*.16));
    const softReflection=Math.exp(-((y-.32-.19*x)**2)/.043)*Math.max(0,z)*.42;
    const c0=center.clone().lerp(rim,t).lerp(light,softReflection);
    tint.push(c0.r,c0.g,c0.b);
   }
   glassShape.setAttribute('color',new T.Float32BufferAttribute(tint,3));canopy.vertexColors=true;
   const view=mesh(g,glassShape,canopy,0,.028,.65);
   view.scale.set(.427,.407,.45);view.name='PT013-canopy-illustration';
   tor(g,c.iron,0,.029,.652,.401,.026);
   const r=tor(g,frame,0,.029,.686,.393,.018);r.rotation.z=.06;
   for(const s of [-1,1]){
     ell(g,c.gold,s*.46,-.095,-.32,.181,.19,.665);
     tube(g,c.iron,[s*.47,-.345,-.77],[s*.47,-.344,.75],.040);
     tube(g,c.dark,[s*.42,-.29,-.48],[s*.42,-.20,.56],.023);
     ell(g,c.iron,s*.435,.18,-.44,.096,.093,.19);
     tor(g,c.dark,s*.435,.18,-.285,.079,.019);
     ell(g,c.white,s*.36,.19,.69,.054,.056,.058);
   }
   tube(g,c.iron,[0,.44,-.07],[0,.53,-.07],.135,.115);
   tube(g,c.iron,[-.21,.44,-.11],[.21,.44,-.11],.022);
   box(g,c.bone,0,-.31,.47,.53,.055,.42);
   for(const s of [-1,1])tube(g,c.dark,[s*.21,-.32,.65],[s*.21,-.32,.83],.017);
 }else if(d.id==='PT015'){
   const skin=mat('#3b4547',.95,.03), seams=mat('#52636b',.96,.04), soft=mat('#30383d',.89,.05);
   const k=mat('#447883',.35,.28);
   ell(g,skin,0,.453,0,.247,.379,.153);
   ell(g,skin,0,.169,-.006,.184,.147,.129);
   ell(g,skin,0,.936,0,.13,.155,.119);
   const mask=ell(g,soft,0,.948,.103,.139,.080,.062);
   for(const side of [-1,1]){
    ell(g,k,side*.059,.954,.147,.055,.051,.028);
    const a=[side*.21,.648,.006],b=[side*.31,.349,.013],c1=[side*.32,.142,.084];
    tube(g,skin,a,b,.061,.051);ell(g,skin,...b,.052,.055,.052);tube(g,skin,b,c1,.051,.038);ell(g,soft,...c1,.035,.051,.039);
    // Continuous outer trouser silhouette for the static display figure.
    const leg=[[.116,.176,-.010,.089,.083],[.130,.083,-.011,.086,.081],
     [.142,-.050,-.023,.074,.073],[.151,-.168,-.033,.062,.062],
     [.163,-.260,-.025,.069,.065],[.174,-.366,-.009,.054,.051],
     [.178,-.467,.012,.044,.046]];
    const positions=[],indices=[],n=16;
    for(const [cx,y,z,rx,rz] of leg)for(let k=0;k<n;k++){
     const a=2*Math.PI*k/n;
     positions.push(side*cx+rx*Math.cos(a),y,z+rz*Math.sin(a));
    }
    for(let j=0;j<leg.length-1;j++)for(let k=0;k<n;k++){
     const a=j*n+k,b=j*n+(k+1)%n;
     indices.push(a,b,a+n,b,b+n,a+n);
    }
    for(const [j,invert] of [[0,true],[leg.length-1,false]]){
     const [cx,y,z]=leg[j],p=positions.length/3;positions.push(side*cx,y,z);
     for(let k=0;k<n;k++){const a=j*n+k,b=j*n+(k+1)%n;indices.push(p,invert?b:a,invert?a:b);}
    }
    const panel=new T.BufferGeometry();
    panel.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    panel.setIndex(indices);panel.computeVertexNormals();
    mesh(g,panel,skin).name='PT015-trouser-shell';
    const fin=ell(g,c.gold,side*.178,-.501,.115,.09,.025,.208);
    for(const f of [-1,1])tube(g,c.dark,[side*.179+f*.043,-.478,.067],[side*.179+f*.062,-.494,.29],.0045);
    tube(g,c.gold,[side*.095,.23,-.188],[side*.095,.68,-.182],.072,.066);
    for(const oy of [.32,.56]){const band=tor(g,seams,side*.095,oy,-.188,.069,.008);band.rotation.x=Math.PI/2;}
    curve(g,soft,[[side*.109,.64,-.124],[side*.145,.556,.066],[side*.126,.32,.145]],.014);
    curve(g,seams,[[side*.185,.51,-.035],[side*.227,.396,-.016],[side*.197,.198,-.017]],.005);
   }
   box(g,c.gold,0,.40,.154,.084,.027,.012);
   curve(g,c.dark,[[.088,.60,-.211],[.214,.748,-.147],[.156,.854,.089],[0,.855,.147]],.018);
   ell(g,c.dark,0,.861,.154,.055,.025,.037);
 }else if(d.id==='PT016'){
   const guard=mat('#536c70',.65,.4),plate=mat('#b3c3b5',.89,.12),joint=mat('#32383d',.78,.3),lens=mat('#4a8290',.40,.27);
   // Cosmetic paint on the CGI torso only; keep all geometry and other parts unchanged.
   const painted=mat('#ffffff',.92,.08);painted.vertexColors=true;
   const shell=sphere.clone(),v=shell.attributes.position,rgb=[];
   const field=new T.Color('#a8b9a9'),wear=new T.Color('#6c7d75'),band=new T.Color('#b49357');
   for(let i=0;i<v.count;i++){
    const x=v.getX(i),y=v.getY(i),z=v.getZ(i);
    const grain=.5+.5*Math.sin(x*15+z*10+1.7*Math.sin(y*9+z*4));
    const low=Math.max(0,(.32-y)/1.32);
    const stripe=1-T.MathUtils.smoothstep(Math.abs(y-.31),.045,.18);
    const tint=field.clone().lerp(wear,.12*grain+.31*low).lerp(band,.64*stripe*(.82+.18*grain));
    rgb.push(tint.r,tint.g,tint.b);
   }
   shell.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
   mesh(g,shell,painted,0,.563,0).scale.set(.287,.42,.218);
   const waist=tor(g,guard,0,.275,-.005,.219,.046);waist.rotation.x=Math.PI/2;
   ell(g,plate,0,1.047,0,.234,.241,.224);
   tor(g,joint,0,1.106,.166,.155,.032);
   ell(g,lens,0,1.103,.201,.138,.130,.069);
   box(g,guard,0,.633,-.21,.428,.48,.172);
   for(const s of [-1,1]){
     ell(g,joint,s*.297,.746,0,.117,.128,.109);
     tube(g,plate,[s*.32,.721,0],[s*.461,.484,.032],.103,.090);
     const a=ell(g,joint,s*.465,.462,.038,.086,.088,.082);
     tube(g,guard,[s*.467,.455,.043],[s*.465,.225,.18],.075,.072);
     ell(g,plate,s*.463,.201,.197,.066,.075,.066);
     ell(g,joint,s*.162,.195,.00,.117,.124,.127);
     tube(g,plate,[s*.173,.163,-.005],[s*.217,-.17,.004],.111,.097);
     ell(g,joint,s*.220,-.184,.012,.097,.105,.106);
     tube(g,guard,[s*.223,-.195,.013],[s*.226,-.426,.063],.096,.094);
     const boot=box(g,plate,s*.231,-.481,.130,.206,.128,.309);
     for(const y of [.62,.57,-.286,-.330]){
      const x=y>0?s*.384:s*.222,z=y>0?.008:.03;
      const seam=tor(g,joint,x,y,z,y>0?.100:.102,.012);seam.rotation.x=Math.PI/2;
     }
   }
 }
}

function soundBuoyProps(g){
 // Generic oceanographic decor: only recognizable exterior silhouettes, no operating internals.
 const c=baseM,lamp=mat('#edc887',.46,.15), off=mat('#c8d2c0',.86,.06);
 for(const s of [-1,1]){
   const x=s*.53;const y=s>0?.05:.15;
   ell(g,s>0?c.gold:c.red,x,y,0,s>0?.239:.282,s>0?.34:.265,.239);
   for(const oy of [-.026,.058]){
     const ring=tor(g,off,x,y+oy,0,s>0?.228:.247,.019);ring.rotation.x=Math.PI/2;
   }
   tube(g,c.iron,[x,y+.22,0],[x,y+.433,0],.032,.029);
   ell(g,lamp,x,y+.468,0,.037,.047,.040);
   for(const a of [-1,1])tube(g,c.iron,[x+a*.109,y+.13,0],[x+a*.074,y+.30,0],.015);
   const shackle=tor(g,c.iron,x,y-.28,.02,.064,.012);shackle.rotation.y=s*.14;
   curve(g,c.iron,[[x,y-.33,.018],[x-.04,y-.49,.035],[x-.10,y-.68,.089]],.015);
   tube(g,c.dark,[x-.10,y-.826,.089],[x-.10,y-.68,.089],.055,.042);
   tor(g,c.gold,x-.10,y-.755,.118,.042,.008);
 }
 const b=mesh(g,new T.CylinderGeometry(.114,.139,.43,18),c.iron,0,.03,-.34);b.rotation.x=Math.PI*.50;
 for(const z of [-.53,-.16]){tor(g,c.bronze,0,.03,z,.121,.021);ell(g,c.dark,0,.029,z+.018,.104,.101,.049);}
 box(g,c.gold,0,.163,-.37,.118,.012,.139);
}
function historicOaredTrim(g,d){
 const s=d.shape,c=baseM;
 if(d.id==='PT019'){
  for(const sign of [-1,1]){
   for(let j=0;j<8;j++){const z=-1.25+j*.30;box(g,c.wood,sign*.295,.18,z,.032,.116,.077);}
   for(const y of [.30,.46,.65])curve(g,c.gold,[[sign*.27,y,-1.59],[sign*.31,y-.06,-1.45],[sign*.285,y-.10,-1.28],[sign*.21,y-.15,-1.1]],.014);
   curve(g,c.dark,[[sign*.24,.16,-1.01],[sign*.38,.131,-.37],[sign*.325,.16,.50],[sign*.188,.23,1.18]],.022);
  }
  for(const x of [-.20,-.10,0,.10,.20])ell(g,c.gold,x,.681,-1.644,.025,.038,.012);
  for(const x of [-.18,.18])tor(g,c.bone,x,.40,-1.658,.047,.012);
 }else if(d.id==='PT020'){
  // Low exterior rowing hull: no destructive beak or military mechanism.
  for(const sign of [-1,1]){
   for(let i=0;i<12;i++){
    const z=-1.03+i*.183;
    tube(g,c.bone,[sign*.13,.045,z],[sign*.28,.048,z],.012);
    box(g,c.wood,sign*.247,.033,z,.056,.027,.065);
   }
   curve(g,c.red,[[sign*.07,.153,-1.51],[sign*.216,.109,-.83],[sign*.258,.093,.37],[sign*.192,.144,.95],[sign*.03,.26,1.42]],.012);
  }
  // Ornamental curved end in the vertical ship contour, no projecting spur.
  curve(g,c.wood,[[0,.267,1.405],[0,.40,1.39],[0,.48,1.30],[0,.44,1.24]],.017);
  for(let j=0;j<12;j++)box(g,c.wood,0,.052,-1.05+j*.183,.31,.023,.057);
 }else if(d.id==='PT021'){
  for(const z of [-.97,-.51,.07,.61,1.02])box(g,c.wood,0,.109,z,.427-Math.abs(z)*.10,.032,.098);
  for(const sign of [-1,1])for(let j=0;j<2;j++){
    const y=.073-.033*j;
    curve(g,j===0?c.wood:c.iron,[[sign*.06,.14+y,-1.48],[sign*.24,y,-.87],[sign*.31,y,-.10],[sign*.232,y,.76],[sign*.029,.247+y,1.49]],.013);
  }
  curve(g,c.wood,[[-.26,.12,-.58],[-.22,.42,-.40],[-.12,.21,-.30],[.14,.20,-.28],[.22,.37,-.39],[.26,.12,-.59]],.011);
  const basket=mesh(g,new T.CylinderGeometry(.095,.068,.115,12,1,true),c.gold,-.14,.18,-.62);basket.material.side=T.DoubleSide;
  const circle=tor(g,c.wood,-.14,.241,-.62,.096,.012);circle.rotation.x=Math.PI/2;
 }
}
function restoredDialDisplay(g){
 g.scale.x=.74; // 0.18 m / 0.33 m assumed cabinet outline, not a scan.
 const c=baseM,wood=mat('#6b4c37',.86,.08), metal=mat('#547966',.76,.31), gold=mat('#af8d56',.69,.37), low=mat('#344740',.96,.24);
 // Illustrative casing only. The side boards sit below the edge of the rim.
 box(g,wood,0,.04,0,1.446,1.97,.48);
 const sideWood=mat('#ffffff',.94,.03);sideWood.vertexColors=true;
 for(const s of [-1,1]){
  const panel=new T.BoxGeometry(.021,1.89,.416,1,30,20);
  const v=panel.attributes.position, colors=[];
  for(let i=0;i<v.count;i++){
   const y=v.getY(i),z=v.getZ(i),phase=s*1.22;
   const bend=.009*Math.sin(y*5+phase)+.005*Math.cos(y*11);
   const grain=.88+.079*Math.cos((z+bend)*101+phase)+.04*Math.cos((z+bend)*230+phase*.8);
   colors.push(...new T.Color(s>0?'#79553e':'#72513d').multiplyScalar(grain).toArray());
  }
  panel.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  mesh(g,panel,sideWood,s*.733,.04,0);
  for(const z of [-.224,.224])box(g,wood,s*.736,.04,z,.028,1.97,.032);
  for(const y of [-.926,1.006])box(g,wood,s*.736,y,0,.028,.038,.417);
 }
 for(const side of [-1,1]){
  const z=side*.258;
  box(g,metal,0,.042,z,1.34,1.78,.046);
  for(const s of [-1,1]){
   box(g,wood,s*.710,.041,z,.063,1.907,.063);
   box(g,wood,0,.955*s,z,1.45,.072,.063);
   for(const y of [-.82,.88])ell(g,gold,s*.616,y,z+side*.026,.017,.017,.012);
  }
 }
 const dials=[[0,.395,.281,.482,.33,180],[0,-.477,.282,.174,0,40],[-.287,-.492,.282,.131,.1,30],[.297,-.492,.282,.131,0,30]];
 for(const [x,y,z,r,pose,marks] of dials){
   tor(g,gold,x,y,z,r,.012);
   if(r>.4){tor(g,gold,x,y,z+.003,r*.80,.006);tor(g,low,x,y,z+.006,r*.95,.013);}
   for(let j=0;j<marks;j++){
    const a=j*Math.PI*2/marks;
    tube(g,(j%5===0)?gold:low,[x+Math.cos(a)*r*.90,y+Math.sin(a)*r*.90,z],[x+Math.cos(a)*r*.971,y+Math.sin(a)*r*.971,z],j%5===0?.006:.003);
   }
   tube(g,gold,[x,y,z+.014],[x+Math.cos(pose)*r*.67,y+Math.sin(pose)*r*.67,z+.014],.013,.004);
 }
 for(const [y,k] of [[.42,5],[-.481,4]]){
  const pts=[];
  for(let i=0;i<=108;i++){
    const a=i/108*2*Math.PI*k,r=.047+i/108*.386;
    pts.push([r*Math.cos(a),y+r*Math.sin(a),-.293]);
  }
  const geo=new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>V(...v))),216,.010,5,false);
  mesh(g,geo,gold);
  tor(g,low,0,y,-.291,.454,.010);
 }
}

function proceduralCeramic(g,finish){
 const thrown=finish==='worn-wheel';
 const outer=[ [.026,-.893],[.063,-.789],[.125,-.658],[.215,-.482],[.304,-.266],[.365,-.08],[.387,.087],[.364,.240],[.316,.375],[.256,.470],[.185,.538],[.141,.622],[.132,.741],[.134,.805],[.157,.823],[.169,.854],[.160,.891],[.130,.902],[.113,.888],[.112,.838],[.111,.796],[.108,.71],[.119,.65],[.141,.59],[.174,.548] ];
 const inner=[[.213,.480],[.266,.395],[.307,.241],[.324,.08],[.312,-.09],[.256,-.270],[.172,-.464],[.080,-.638],[.031,-.749],[0,-.765]];
 const profileDef=thrown?[[0,-.893],...outer,...inner]:outer;
 const profile=new T.CatmullRomCurve3(profileDef.map(([x,y])=>V(x,y,0))).getPoints(thrown?144:96).map(v=>new T.Vector2(Math.max(thrown?0:.018,v.x),v.y));
 const geo=new T.LatheGeometry(profile,64),p=geo.attributes.position,cols=[];
 const tr=new T.Color('#af7149'),burn=new T.Color('#6e4736'), bloom=new T.Color('#b99867');
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(x,z);
  const turn=.5+.5*Math.sin(y*122+a*2+.4*Math.sin(a*6));
  const radius=Math.hypot(x,z),pole=T.MathUtils.smoothstep(radius,0,.055);
  const bump=.010*Math.sin(5*a+y*4)+.004*Math.sin(11*a-y*6)+(thrown?(.0065+.007*turn)*Math.sin(12*a-y*8)+.008*turn:0);
  const taper=thrown?pole:1;
  const lipNick=thrown?.022*Math.exp(-((y-.887)**2)/.0044)*Math.max(0,Math.cos(a-1.29))**42:0;
  p.setXYZ(i,x*(1+bump),y+(.004*Math.sin(a*3)-lipNick)*taper,z*(1+bump));
  const q=thrown?Math.sin(a*5+6*y)*Math.sin(a*2-y*9)+.27*Math.sin(a*14+y*31)+.13*Math.sin(a*23-82*y):
    Math.sin(a*5.4+6*y)*Math.sin(a*2.1-y*9)+.27*Math.sin(a*14+y*31);
  const c=tr.clone().lerp(q>0?bloom:burn,Math.abs(q)*(thrown?.36:.27));
  if(thrown)c.multiplyScalar(.94+.075*turn);
  cols.push(c.r,c.g,c.b);
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));
 geo.computeVertexNormals();
 const jar=mesh(g,geo,mat('#ffffff',thrown?.97:.92,.02));jar.material.vertexColors=true;jar.name='Amphora clay shell';
 for(const s of [-1,1]){
  const m=mat(s<0?'#a56a46':'#955d42',.92,.02);
  const left=thrown&&s<0;
  const handle=curve(g,m,[[s*.138,.704,0],[s*(left?.231:.246),left?.695:.677,0],
    [s*(left?.351:.367),left?.560:.572,left?-.025:.02],[s*(left?.392:.408),left?.384:.405,left?-.024:.017],
    [s*(thrown?.321:.323),.325,0]],left?.039:.042);
  handle.name='Amphora handle';
 }
 if(!thrown)for(const [y,r] of [[.318,.340],[.282,.354],[.237,.366],[.199,.375]]){
  const ring=tor(g,mat('#885e43'),0,y,0,r,.004);ring.rotation.x=Math.PI/2;
 }
}
function submergedStoneProps(g,finish){
 const carved=finish==='carved-drums';
 const stoneFinish=carved?mat('#ffffff',.99,.01):null;
 if(stoneFinish)stoneFinish.vertexColors=true;
 const baseBounds=new T.Box3();
 const seat=(assembly,plate)=>{
  assembly.updateWorldMatrix(true,true);
  baseBounds.setFromObject(plate,true);
  assembly.position.y-=baseBounds.min.y;
 };
 function fluted(parent,r,y,top,i,j,tint){
  const geo=new T.CylinderGeometry(r-.006,r,top-y,72,4),p=geo.attributes.position,colors=[];
  const col=new T.Color(), warm=tint.color, darkShade=new T.Color('#72735f');
  for(let k=0;k<p.count;k++){
   const x=p.getX(k),z=p.getZ(k),h=p.getY(k),rr=Math.hypot(x,z),a=Math.atan2(x,z);
   if(rr>.01){
    const groove=(.5+.5*Math.cos(12*(a-j*.07)))**1.7;
    const recess=.020*groove;
    const erosion=.003*Math.sin(7*a+i*2.1)*Math.cos(15*h+j);
    const gain=(rr-recess+erosion)/rr;
    p.setXYZ(k,x*gain,h+.005*Math.sin(5*a+i)*Math.cos(7*h+j),z*gain);
   }
   const weather=.5+.5*Math.sin(5*a+i+19*h)*Math.cos(3*a-j-11*h);
   col.copy(warm).lerp(darkShade,.16+.24*weather).toArray(colors,k*3);
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
  const drum=mesh(parent,geo,stoneFinish,0,(y+top)/2,0);drum.name='PT024 recessed fluted drum';
  return drum;
 }
 const sand=mat('#b1b094',.97,.02),dark=mat('#5d6355',.97,.01),bleached=mat('#c9bc9a',.97,.01),weather=mat('#878775',.96,.01);
 const f=(n)=>Math.abs(Math.sin(n*91.218+12.03)*13151.2)%1;
 function col(x,z,h,j){
  const o=new T.Group();g.add(o);o.position.set(x,0,z);o.rotation.z=((j-1)*.061);
  const base=box(o,weather,0,.076,0,.43,.15,.43);base.name='PT024 column plinth';
  tube(o,sand,[0,.14,0],[0,.194,0],.213,.192);
  for(let i=0;i<Math.ceil(h/.29);i++){
   const y=.20+i*.29, top=Math.min(y+.278,h);
   if(top<=y)break;
   const r=.165-i*.004;
   if(carved){fluted(o,r,y,top,i,j,i%3===1?weather:sand);continue;}
   const drum=tube(o,i%3===1?weather:sand,[0,y,0],[.004*Math.sin(i),top,0],r,r-.006);
   if(!drum)continue;
   for(let k=0;k<12;k++){
    const a=k*Math.PI/6+j*.07,dx=Math.cos(a)*r*.96,dz=Math.sin(a)*r*.96;
    tube(o,dark,[dx,y+.012,dz],[dx,top-.012,dz],.007,.005);
   }
  }
  if(j!==1){
   tube(o,sand,[0,h-.014,0],[0,h+.043,0],.131,.19);
   box(o,weather,0,h+.070,0,.352,.064,.35);
  }else{
   for(let i=0;i<4;i++)ell(o,weather,(f(i)-.5)*.16,h-.035,(f(i+3)-.5)*.18,.11,.060,.10);
  }
  if(carved)seat(o,base);
 }
 col(-.56,.08,1.53,0);col(.62,.03,1.08,1);col(.03,-.66,1.70,2);
 // Generic worn stone figure with draped cloth; not an identified portrait.
 const b=new T.Group();g.add(b);b.position.set(-.43,0,.62);
 const statueBase=box(b,sand,0,.095,0,.34,.13,.31);statueBase.name='PT024 statue plinth';
 if(carved)seat(b,statueBase);
 ell(b,bleached,0,.37,0,.133,.230,.094);
 ell(b,bleached,0,.594,.014,.102,.141,.085);
 tube(b,sand,[0,.67,.016],[0,.738,.020],.049,.045);
 ell(b,bleached,0,.81,.025,.083,.105,.072);
 ell(b,sand,0,.809,.087,.026,.022,.018);
 for(let k=-3;k<=3;k++){
  const x=k*.032;
  curve(b,k===0?sand:weather,[[x*.56,.248,.02],[x*.92,.412,.069],[x*.74,.56,.069],[x*.63,.654,.042]],.008);
 }
 curve(b,sand,[[-.076,.643,.015],[-.137,.556,.013],[-.123,.471,.066]],.036);
 for(let i=0;i<18;i++){
  const x=(f(i*2)-.5)*1.68,z=(f(i*2+1)-.5)*1.54,sz=.075+f(i*4)*.16;
  const g0=new T.DodecahedronGeometry(sz,0),o=mesh(g,g0,i%4===0?dark:weather,x,.061,z);
  o.scale.set(1.16,.54,.82);o.rotation.set(i*.119,i*.27,i*.31);
  if(carved)seat(o,o);
 }
}
function maritimeCurioProps(g){
 const c=baseM, stock=mat('#574a3e',.89,.08), iron=mat('#56564b',.96,.29), bronze=mat('#ad8955',.83,.31);
 const a=new T.Group();g.add(a);a.position.set(-.48,0,.05);a.rotation.y=-.23;a.rotation.z=-.13;
 tor(a,iron,0,.71,.091,.092,.021);
 tube(a,iron,[0,-.37,.065],[0,.638,.065],.045,.041);
 box(a,stock,0,.356,.071,.67,.069,.093);
 for(const s of [-1,1]){
  tube(a,iron,[s*.306,.333,.068],[s*.306,.387,.068],.052);
  curve(a,iron,[[0,-.396,.065],[s*.27,-.425,.064],[s*.43,-.255,.063]],.046);
  const fluke=new T.Shape();fluke.moveTo(0,0);fluke.lineTo(s*.156,.235);fluke.lineTo(s*.189,.057);fluke.lineTo(s*.102,-.038);fluke.closePath();
  mesh(a,new T.ExtrudeGeometry(fluke,{depth:.034,bevelEnabled:true,bevelThickness:.009,bevelSize:.01,bevelSegments:1}),iron,s*.381,-.349,.046);
 }
 const compass=new T.Group();g.add(compass);compass.position.set(.29,-.105,.40);compass.rotation.x=.53;
 // Illustrative wooden bowl: curved below, recessed at the dial.
 const bowl=mat('#4d3829',.9,.04), brass=mat('#99815a',.72,.38);
 const bowlProfile=[[0,-.085],[.089,-.085],[.105,-.077],[.147,-.071],
  [.176,-.055],[.196,-.023],[.205,.018],[.205,.055],[.198,.066],
  [.181,.066],[.179,.041],[.160,.018],[0,.014]].map(q=>new T.Vector2(...q));
 mesh(compass,new T.LatheGeometry(bowlProfile,48),bowl);
 const bezel=tor(compass,brass,0,.063,0,.190,.006);bezel.rotation.x=Math.PI/2;
 const foot=tor(compass,bowl,0,-.081,0,.091,.005);foot.rotation.x=Math.PI/2;
 mesh(compass,new T.CylinderGeometry(.178,.178,.017,36),c.bone,0,.058,0);
 for(let i=0;i<32;i++){
  const a=i*Math.PI/16;
  tube(compass,c.dark,[Math.cos(a)*.156,.068,Math.sin(a)*.156],[Math.cos(a)*.174,.068,Math.sin(a)*.174],i%8===0?.004:.002);
 }
 for(const s of [-1,1]){
  const p=new T.Shape();p.moveTo(-.014,0);p.lineTo(0,s*.138);p.lineTo(.014,0);
  const x=mesh(compass,new T.ShapeGeometry(p),s>0?c.red:c.glass,0,.074,0);x.rotation.x=-Math.PI/2;x.material.side=T.DoubleSide;
 }
 const p=[[.184,-.24],[.177,-.211],[.160,-.184],[.147,-.141],[.117,-.075],[.103,.008],[.075,.069],[.034,.111],[.014,.108],[.034,.089],[.066,.053],[.09,.007],[.100,-.055],[.139,-.143],[.163,-.205],[.168,-.234]].map(q=>new T.Vector2(...q));
 mesh(g,new T.LatheGeometry(p,38),bronze,.77,.143,-.156);
 for(const [y,r] of [[-.093,.180],[-.075,.174],[.139,.096],[.187,.07]]){const r0=tor(g,c.gold,.77,y,-.156,r,.008);r0.rotation.x=Math.PI/2;}
 tor(g,iron,.77,.292,-.156,.042,.011);
 // Visible connection from the interior crown into the clapper.
 tube(g,iron,[.77,.237,-.156],[.759,-.088,-.156],.010,.014);
 ell(g,iron,.759,-.096,-.156,.028,.039,.030);
}

function systems(g,d){
 const c=baseM,kind=d.profile;
 if(d.id==='PT006'&&d.variant==='oxidized-fragments')return encrustedFragments(g);
 if(d.variant==='revised-dive-prop')return divePropFinish(g,d);
 if(d.id==='PT017'&&d.variant==='ocean-research-prop')return soundBuoyProps(g);
 if(d.id==='PT022'&&d.variant==='astronomic-display')return restoredDialDisplay(g);
 if(d.id==='PT023'&&d.variant==='wheel-clay')return proceduralCeramic(g,d.finish);
 if(d.id==='PT024'&&d.variant==='weathered-stone-set')return submergedStoneProps(g,d.finish);
 if(d.id==='PT025'&&d.variant==='nautical-curio-set')return maritimeCurioProps(g);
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
    if(def.shape.finish){a.position.x=-.54;b.position.x=.54;b.rotation.y=.11;}
    vessel(a,def);const shape={...def.shape,color:'#46504d',beam:def.shape.beam*.9,gallery:0};
    if(def.shape.finish){shape.masts=shape.masts.map(([z,h,w,n,style],j)=>[z-.07,h*.94,w*.95,j===0?1:n,style]);shape.castles=[[-1.24,.20,.50,.57],[.89,.27,.45,.52]];}
    vessel(b,{...def,shape});b.scale.set(.94,.91,def.shape.finish?.969:.93);b.position.z=def.shape.finish?.50:.13;
   }else vessel(model,def);
 }else systems(model,def);
 group.userData={draft:true,assetId:def.id,displayOnly:true};
 return {group,update(t){
  // Presentational movement only. None of the modeled parts operate or simulate systems.
  model.rotation.z=Math.sin(t*.88)*(def.shape?.025:.014);
  model.rotation.x=Math.sin(t*.64+.21)*.016;
 }};
}
