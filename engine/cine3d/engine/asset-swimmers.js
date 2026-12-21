// Local +Z is rostral. Dimensions are illustrative ratios, never specimen measurements.
import * as T from 'three';
export {attach,joint,mat,oval,grid,section,body,face,swim,foil,paired};
const tau=2*Math.PI, {sin,cos}=Math, mix=T.MathUtils.lerp, clamp=x=>T.MathUtils.clamp(x,0,1);
const color=c=>new T.Color(c);
const mat=(color,roughness=.52)=>new T.MeshStandardMaterial({color,roughness});
const globe=new T.SphereGeometry(1,24,16);
function attach(parent,o,name,p){
 parent.add(o);o.name=name;
 if(p)o.position.set(...p);
 if(o.isMesh)o.receiveShadow=o.castShadow=true;
 return o;
}
const joint=(g,name,p)=>attach(g,new T.Group(),name,p);
function oval(g,name,m,p,s){
 const o=attach(g,new T.Mesh(globe,m),name,p);
 o.scale.set(...s);return o;
}
// Sample once for the rest pose. The same coordinates drive skin, fins and pigment.
function grid(g,name,n,k,sample,rough=.52){
 const xyz=[],indices=[],colors=[];
 for(let i=0;i<=n;i++)for(let j=0;j<k;j++){
  const [x,y,z,c]=sample(i/n,j*tau/k);
  xyz.push(x,y,z);colors.push(c.r,c.g,c.b);
  if(i<n){
   const a=i*k+j,b=i*k+(j+1)%k;
   indices.push(a,b,a+k,b,b+k,a+k);
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geo.setIndex(indices);geo.computeVertexNormals();
 const m=mat(0xffffff,rough);m.vertexColors=true;
 return attach(g,new T.Mesh(geo,m),name);
}
// Stations: z, half width, lowest and highest point. Monotone easing at extrema.
function section(rows,z){
 let i=0;
 while(i<rows.length-2&&rows[i+1][0]<z)i++;
 const a=rows[i],b=rows[i+1],l=rows[i-1]||a,r=rows[i+2]||b;
 const dz=b[0]-a[0],u=clamp((z-a[0])/dz);
 return a.slice(1).map((v,j)=>{
  const k=j+1,d=b[k]-v;
  const slope=(p,q)=>Math.min(2,((q[k]-p[k])/(q[0]-p[0]))*dz/d);
  const s=(v-l[k])*d>0?slope(l,b):0,e=(r[k]-b[k])*d>0?slope(a,r):0;
  return v+d*u*(s+u*(3-2*s-e+u*(s+e-2)));
 });
}
function body(g,spec,bottom=false){
 const {skin,belly,back,stations,hinge}=spec, rows=bottom?spec.chin:stations;
 const [z0,z1]=[rows[0][0],rows.at(-1)[0]];
 return grid(g,bottom?'chin':'body',bottom?45:224,80,(u,a)=>{
  const blunt=spec.whale&&!bottom;
  const z=mix(z0,z1,blunt?1-(1-u)**1.5:u);
  let [w,lo,hi]=section(rows,z);
  if(blunt&&z>2.34){
   // Round off the anterior face of the head with an elliptical cap.
   const radius=Math.sqrt(Math.max(0,1-((z-2.34)/.16)**2));
   w=.337*radius;lo=.13-.264*radius;hi=.13+.264*radius;
  }
  const f=cos(a),t=sin(a),snout=clamp((z-hinge+.14)/.18);
  // A flatter palate and a broad gum bed on either side of the gape.
  const b=bottom?-1:1,flat=snout*clamp(-b*f*2.2);
  const h=mix(f,Math.sign(f)*Math.abs(f)**.48,flat);
  let x=-w*t,y=mix(lo,hi,.5+.5*h);
  const grain=sin(61*z+2*a)*sin(93*z-17*a),stripe=sin(18*z+3*sin(a));
  const c=color(skin).lerp(color(back),clamp(.95*f+(spec.whale?.035:.088)*stripe));
  const underside=bottom?.62-.35*f:clamp((-f-.12+.03*stripe)*1.68)*(1-snout);
  c.lerp(color(belly),underside);
  if(spec.turtle){
   // Low continuous ribs under a soft carapace. No polygonal scute seams.
   if(!bottom){
    const shell=clamp((z+1.94)*3.7)*clamp((1.326-z)*4.6)*clamp(f*4+.3);
    const ridge=(.5+.5*cos(12*a))**6;
    y+=shell*(.015+.033*ridge);
    c.lerp(color('#4f4b30'),shell*.53).multiplyScalar(1+.29*shell*ridge);
   }
   c.lerp(color('#b6a170'),clamp((z-2.208)*9));
  }
  if(spec.fangs&&!bottom&&z>-.91&&z<1.695){
   const operculum=clamp(1-Math.abs(z-1.342-.185*sin(2.6*f))*22);
   c.lerp(color('#d2e1dc'),.36*(1-Math.abs(f))**4).multiplyScalar(1-.49*operculum);
  }
  if(spec.shell&&!bottom&&z>.15){
   // Interlocking regions across the nuchal, cheek and thoracic shields.
   const u=Math.acos(f),s=z+.27*f-.15*Math.abs(t);
   const seam=Math.min(Math.abs(s-.42),Math.abs(s-1.26),Math.abs(u-.71-.24*z),
     Math.abs(u-1.99+.17*sin(4*z)),Math.abs(s-1.9+.31*u));
   const relief=1+.025*clamp(seam*10)-.022*clamp(1-seam*32);
   x*=relief;y*=relief;
   c.lerp(color('#b28c60'),clamp(1-seam*6)*.36).multiplyScalar(.52+.48*clamp(seam*35));
  }
  if(flat>.75)c.lerp(color('#522936'),clamp((-b*f-.57)*5)*snout*clamp((z1-z)/.074));
  c.multiplyScalar(1+grain*(spec.whale?.028:.078)+.017*stripe);
  return [x,y,z-(bottom?hinge:0),c];
 },spec.eel?.32:spec.shell?.63:.49);
}
// Bend at constant arc length. Each cross section follows the same moving spine.
// Fixed anterior section keeps the skull, shoulder and jaw together.
function swim(meshes,start,amplitude,frequency,delay,vertical=false){
 const n=240,ds=(start+2.8)/n;
 const spine=Array.from({length:n+1},()=>[0,start,0]);
 const data=meshes.map(o=>{
  const p=o.geometry.attributes.position;
  return {geo:o.geometry,p,rest:p.array.slice()};
 });
 return (t,q)=>{
  for(let i=1;i<=n;i++){
   const u=i/n,theta=amplitude*(.62+q*.38)*Math.pow(u,delay>6?.78:1.55)*sin(frequency*t-delay*u);
   const [x,z]=spine[i-1];
   spine[i]=[x+ds*sin(theta),z-ds*cos(theta),theta];
  }
  for(const {geo,p,rest} of data){
   for(let i=0;i<rest.length;i+=3){
    if(rest[i+2]>=start)continue;
    const v=(start-rest[i+2])/ds,k=Math.floor(v),r=v-k,a=spine[k],b=spine[k+1],j=vertical?i+1:i;
    const theta=mix(a[2],b[2],r);
    p.array[j]=mix(a[0],b[0],r)+rest[j]*cos(theta);
    p.array[i+2]=mix(a[1],b[1],r)+rest[j]*sin(theta);
   }
   p.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();
  }
 };
}
const iris=mat('#bd9754'),pupil=mat('#090e15',.16),glint=mat('#d7f1ef'),dentine=mat('#dbcca1');
function face(g,spec,updates){
 const {stations,chin,hinge,skin,eye:[z,y,r],teeth}=spec;
 const jaw=joint(g,'jaw',[0,0,hinge]);
 body(jaw,spec,true);
 const [w,lo,hi]=section(stations,z);
 const x=w*Math.sqrt(1-((2*y-lo-hi)/(hi-lo))**2)*(spec.shell?1.02:1);
 const brow=mat(spec.back),rim=mat(skin);
 for(const side of [-1,1]){
  const eye=joint(g,'orbit',[side*x,y,z]);
  eye.rotation.y=-side*.19;
  oval(eye,'rim',brow,[-side*r*.2,0,0],[r*.59,r*1.3,r*1.54]);
  oval(eye,'iris',iris,[side*.14*r,0,0],[r*.39,r,r]);
  oval(eye,'pupil',pupil,[side*.4*r,0,0],[r*.25,r*.71,r*.68]);
  oval(eye,'reflection',glint,[side*.59*r,.31*r,.17*r],[r*.08,r*.15,r*.16]);
  if(spec.eel){
   const p=[side*.038,.073,2.427],dir=new T.Vector3(side*.37,.38,.84).normalize();
   const tube=attach(g,new T.Mesh(new T.CylinderGeometry(.012,.016,.079,14),rim),'nostril',p);
   tube.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir);
   const end=oval(g,'opening',pupil,tube.position.clone().addScaledVector(dir,.039).toArray(),[.009,.002,.009]);
   end.quaternion.copy(tube.quaternion);
   oval(g,'gill',brow,[side*.148,-.035,1.63],[.012,.024,.032]);
  }
  if(spec.naris){
   const [z,x]=spec.naris,[w,lo,hi]=section(stations,z);
   const y=mix(lo,hi,.5+.5*Math.sqrt(1-(x/w)**2));
   oval(g,'naris',brow,[side*x,y,z],[.024,.016,.045]).rotation.z=-side*.45;
  }
  if(teeth)for(const lower of [false,true]){
   const [topCount,lowerCount,from,to,len]=teeth,n=lower?lowerCount:topCount;
   const row=lower?chin:stations;
   for(let i=0;i<n;i++){
    const f=i/(n-1),z=mix(from,to,f)-(lower?.009:0);
    const [w,lo,hi]=section(row,z);
    const cheek=spec.archaeocete&&i<6;
    const canine=spec.fangs&&!lower&&i===n-2;
    const length=(canine?.153:len)*((spec.naris?.26:.46)*(1-f)+f)*(.94+.06*cos(i*2.1));
    const radius=Math.min((to-from)/n*.41,length*.22);
    const y=mix(lo,hi,lower?.81:.19),x=w*(.74-.30*f**9);
    const h=length+.19*(hi-lo);
    const o=attach(lower?jaw:g,new T.Mesh(spec.robust?new T.CylinderGeometry(radius*(i%3?.16:.39),radius,h,12):
       new T.ConeGeometry(radius,h,12),dentine),
       lower?'lower-tooth':'upper-tooth',[side*x,y,z-(lower?hinge:0)]);
    o.geometry.translate(0,h/2,0);o.rotation.x=lower?-.13:Math.PI-.13;
    if(spec.trihedral){
     // Flatten the labial side of the crown.
     const p=o.geometry.attributes.position;
     for(let j=0;j<p.count;j++)p.setX(j,side*Math.min(side*p.getX(j),.61*radius*(1-p.getY(j)/h)));
     o.geometry.computeVertexNormals();
    }
    if(cheek){
     // Flattened cheek teeth with accessory cusps either side of the main point.
     o.scale.set(.76,1,1.5);
     for(const side of [-1,1]){
      const tip=attach(o,new T.Mesh(o.geometry,dentine),'cusp',[0,.08*h,side*radius*.82]);
      tip.scale.set(.53,.59,.51);
     }
    }
    if(!lower&&(spec.eel&&f>.64||spec.pterygoid&&i<6)){
     const inner=o.clone();inner.position.x*=.47;inner.scale.set(.76,.91,.76);g.add(inner);
    }
   }
  }
 }
 if(spec.whorl){
  // One symphyseal file. The inner turns remain embedded in the lower jaw.
  const spiral=joint(jaw,'whorl',[0,-.185,2.175-hinge]);
  // The root connects the exposed crowns back to the jaw.
  const root=[];
  for(let i=0;i<117;i++){
   const angle=(i-116)*tau/36+.98,r=.147*Math.exp(.131*(angle-.98));
   if(i>=92)root.push(new T.Vector3(0,r*cos(angle),r*sin(angle)));
   const o=attach(spiral,new T.Mesh(new T.ConeGeometry(.084*r,.406*r,5),dentine),'crown',
     [0,r*cos(angle),r*sin(angle)]);
   o.geometry.translate(0,.16*r,0);o.scale.x=1.46;o.rotation.x=angle-.274;
  }
  attach(spiral,new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(root),72,.012,10),
    mat('#a48c74')),'whorl-root');
 }
 if(spec.longNeck){
  jaw.position.y=.088;
  for(const child of jaw.children)child.position.y-=jaw.position.y;
 }
 const [open,swing]=spec.gape;
 updates.push((t,q)=>{jaw.rotation.x=open+swing*(.5+.5*sin(t*2.66))+(q===1?.105:0);});
}
export function greenMoray(d,g,updates){
 const spec={
  eel:true,skin:'#848043',belly:'#bbaa60',back:'#454b2d',hinge:2.02,eye:[2.29,.075,.033],
  teeth:[11,10,2.18,2.445,.047],gape:[.32,.18],
  stations:[[-2.5,0,0,0],[-2.38,.017,-.045,.047],[-2,.04,-.086,.085],[-1.22,.074,-.128,.135],
   [-.5,.108,-.155,.154],[.64,.144,-.172,.189],[1.49,.157,-.19,.205],[1.86,.153,-.199,.197],
   [2,.148,-.124,.191],[2.09,.135,-.009,.166],[2.26,.108,.002,.138],[2.39,.078,.006,.10],
   [2.47,.054,.016,.075],[2.5,0,.045,.045]],
  chin:[[1.87,0,-.10,-.10],[1.97,.125,-.154,.015],[2.13,.128,-.115,-.011],
   [2.36,.084,-.077,-.02],[2.445,.052,-.057,-.019],[2.473,0,-.032,-.032]]
 };
 const trunk=body(g,spec);
 face(g,spec,updates);
 const fins=[1,-1].map(s=>grid(g,s>0?'dorsal':'anal',162,16,(u,a)=>{
  const z=mix(-2.5,s>0?1.72:-.10,u),[w,lo,hi]=section(spec.stations,z);
  const size=Math.min(1,w*14)*Math.sin(Math.PI*u)**.54;
  const y=(s>0?hi:lo)+s*size*(.026+.051*cos(a));
  const c=color('#535636').lerp(color('#999249'),.39+.28*cos(a)+.1*sin(271*u));
  return [-s*.016*sin(a)*size,y,z,c];
 }));
 updates.push(swim([trunk,...fins],1.52,1.01,4.3,10));
}

// Profiles run from the root out to the tip: distance, half chord, sweep, thickness.
function foil(g,name,s,rows,spec,vertical=false){
 return grid(g,name,39,26,(u,a)=>{
  const l=rows.at(-1)[0]*u,[chord,sweep,h]=section(rows,l);
  const f=s*sin(a),x=h*cos(a)*(1+.24*f);
  const c=color(spec.skin).lerp(color(spec.back),clamp(.6*u+.2*cos(a)))
   .lerp(color(spec.belly),vertical?.10:clamp(-.46*cos(a))).multiplyScalar(.95+.049*sin(92*u));
  if(spec.fangs){
   const ray=.5+.5*cos(48*f+u*3);
   c.multiplyScalar(.79+.37*ray);
  }
  if(spec.winglet&&name==='front'){
   const lift=.058*clamp((u-.74)/.26)**2;
   const edge=.004*sin(72*u)*clamp(-f)**6*sin(Math.PI*u);
   return [s*l,x+lift,sweep+chord*f+edge,c];
  }
  return vertical?[x,s*l,sweep-chord*f,c]:[s*l,x,sweep+chord*f,c];
 });
}
function paired(g,spec,updates){
 for(const [j,[z,x,y,span,chord,sweep,tilt,beat]] of spec.flippers.entries())for(const s of [-1,1]){
  const fin=joint(g,'shoulder',[s*x,y,z]);
  const rows=[[0,.48,0,.32],[.2,.70,-.085,.32],[.47,1,-.32,.29],[.73,.76,-.6,.18],
   [.95,.26,-.88,.068],[1,0,-1,0]].map(([l,c,b,h])=>[span*l,c*chord,b*sweep,h*chord]);
  foil(fin,j?'rear':'front',s,rows,spec);
  updates.push((t,q)=>{
   const phase=t*spec.rate-j*1.22;
   fin.rotation.set(.04+beat*.48*cos(phase),s*(.06+.11*sin(phase+.8)),s*(tilt+beat*q*sin(phase)),'ZXY');
  });
 }
}
// Integrate a shallow circular arc from the shoulders, continuing rigidly at the skull.
function neck(trunk,head){
 const geo=trunk.geometry,p=geo.attributes.position,rest=p.array.slice();
 const start=-.64,end=2.15,length=end-start;
 return t=>{
  const angle=.148*sin(2.15*t),k=angle/length;
  const offset=a=>Math.abs(k)<1e-8?[0,length]:[(1-cos(a))/k,sin(a)/k];
  const [x,z]=offset(angle);
  head.rotation.y=angle;
  head.position.set(x-end*sin(angle),0,start+z-end*cos(angle));
  for(let i=0;i<rest.length;i+=3){
   const d=rest[i+2]-start;
   if(d<=0)continue;
   const a=k*Math.min(d,length),extra=Math.max(0,d-length);
   const [px,pz]=Math.abs(k)<1e-8?[0,Math.min(d,length)]:offset(a);
   p.array[i]=px+rest[i]*cos(a)+extra*sin(a);
   p.array[i+2]=start+pz-rest[i]*sin(a)+extra*cos(a);
  }
  p.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();
 };
}
// Small articulated hind limbs are passengers of the spinal wave.
function vestiges(g,parts,spec){
 const skin=mat(spec.skin);
 for(const side of [-1,1]){
  function bone(name,p,q,r){
   const a=new T.Vector3(...p),b=new T.Vector3(...q);
   a.x*=side;b.x*=side;
   const mesh=attach(g,new T.Mesh(globe.clone(),skin),name);
   mesh.geometry.scale(r,r,a.distanceTo(b)*.5+r*.54);
   mesh.geometry.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),b.clone().sub(a).normalize()));
   mesh.geometry.translate(...a.lerp(b,.5).toArray());parts.push(mesh);
  }
  const knee=[.143,-.115,-.776],ankle=[.154,-.138,-.839];
  bone('thigh',[.077,-.067,-.84],knee,.026);
  bone('shin',knee,ankle,.017);
  for(const j of [-1,0,1])bone('toe',ankle,[.159+j*.017,-.177,-.875+.008*j*j],.008);
 }
}
const fossils={
 SV046:{
  skin:'#57747b',back:'#233848',belly:'#c5c3a4',hinge:1.263,eye:[1.52,.177,.057],
  teeth:[29,27,1.54,2.434,.136],trihedral:true,naris:[1.94,.152],gape:[.314,.09],rate:2.23,
  stations:[[-2.5,0,.004,.004],[-2.26,.101,-.093,.103],[-1.86,.226,-.176,.18],
   [-1.47,.388,-.314,.317],[-1.03,.568,-.435,.48],[-.49,.613,-.51,.561],
   [.14,.561,-.457,.519],[.65,.414,-.312,.378],[.934,.319,-.242,.312],
   [1.24,.398,-.176,.364],[1.426,.368,-.004,.333],[1.638,.302,.009,.268],
   [1.94,.224,.017,.198],[2.145,.196,.016,.164],[2.337,.206,.01,.154],
   [2.448,.161,.012,.143],[2.483,.086,.024,.126],[2.5,0,.077,.077]],
  chin:[[1.117,0,-.104,-.104],[1.25,.344,-.264,.042],[1.46,.314,-.216,-.023],
   [1.84,.207,-.146,-.015],[2.17,.174,-.128,-.013],[2.35,.182,-.131,-.012],
   [2.439,.138,-.105,-.018],[2.48,0,-.064,-.064]],
  flippers:[[.376,.36,-.189,1.087,.245,.628,-.19,.58],[-1.041,.34,-.196,1.284,.307,.742,-.174,.58]],
  wave:[-1.677,.334,2.26,2.95]
 },
 SV047:{
  skin:'#718478',back:'#334947',belly:'#c8c7ae',hinge:1.792,eye:[2.075,.153,.061],
  whorl:true,gape:[.177,.146],rate:2.8,
  stations:[[-2.195,0,0,0],[-1.979,.073,-.122,.099],[-1.593,.139,-.149,.169],
   [-1.06,.226,-.249,.273],[-.274,.321,-.368,.399],[.51,.352,-.428,.463],
   [1.104,.347,-.388,.437],[1.637,.286,-.32,.348],[1.785,.26,-.196,.299],
   [1.922,.24,-.043,.261],[2.178,.189,-.014,.204],[2.373,.125,.012,.13],
   [2.468,.059,.043,.11],[2.5,0,.078,.078]],
  chin:[[1.613,0,-.187,-.187],[1.781,.23,-.326,-.027],[1.962,.206,-.343,-.104],
   [2.154,.154,-.353,-.116],[2.263,.118,-.312,-.121],[2.351,.063,-.222,-.114],[2.38,0,-.14,-.14]],
  flippers:[[1.079,.245,-.162,1.035,.303,.704,-.343,.139],[-.812,.152,-.15,.29,.14,.286,-.46,.138]],
  dorsal:[[.297,.41,.46,.064],[.48,.305,.475,.062],[.728,.146,.402,.032],[.974,0,.283,0]],
  tail:[[1,[[0,.175,-2.013,.069],[.263,.17,-2.113,.047],[.5,.09,-2.31,.025],[.811,0,-2.5,0]]],
        [-1,[[0,.164,-2.027,.069],[.179,.109,-2.119,.041],[.407,0,-2.378,0]]]],
  wave:[-1.049,.624,3.74,3.62]
 },
 SV048:{
  skin:'#688494',back:'#273d51',belly:'#cdd8ce',hinge:1.64,eye:[1.977,.237,.085],
  fangs:true,teeth:[16,15,1.855,2.391,.068],gape:[.369,.087],rate:3.58,
  stations:[[-2.039,0,0,0],[-1.858,.086,-.141,.132],[-1.619,.118,-.169,.174],
   [-1.207,.168,-.293,.278],[-.604,.257,-.41,.416],[.137,.329,-.476,.519],
   [.801,.35,-.461,.518],[1.31,.307,-.391,.446],[1.608,.269,-.288,.392],
   [1.786,.242,-.122,.363],[2.04,.206,.023,.336],[2.331,.162,.16,.279],
   [2.398,.131,.169,.265],[2.428,0,.223,.223]],
  chin:[[1.45,0,-.244,-.244],[1.645,.245,-.331,-.139],[1.814,.219,-.289,-.133],
   [2.047,.185,-.181,.005],[2.344,.139,-.018,.134],[2.465,.094,.05,.184],[2.5,0,.13,.13]],
  flippers:[[1.153,.254,-.116,.607,.157,.616,-.32,.212],[-.178,.172,-.311,.272,.115,.291,-.406,.157]],
  dorsal:[[.274,.418,-.694,.047],[.461,.319,-.741,.039],[.714,.108,-.752,.02],[.82,0,-.806,0]],
  anal:[[.215,.45,-1.002,.045],[.393,.294,-1.033,.037],[.576,.119,-1.011,.024],[.658,0,-1.049,0]],
  tail:[-1,1].map(s=>[s,[[0,.171,-1.87,.067],[.22,.191,-1.981,.049],[.453,.145,-2.181,.033],
    [.69,.067,-2.395,.014],[.792,0,-2.5,0]]]),
  wave:[-.565,.649,4.94,3.12]
 },
 SV049:{
  skin:'#897b57',back:'#433e2c',belly:'#d2bf92',hinge:1.931,eye:[2.128,.218,.066],
  turtle:true,naris:[2.372,.068],gape:[.202,.063],rate:2.53,
  stations:[[-2.5,0,-.061,-.061],[-2.236,.07,-.128,.013],[-1.938,.178,-.179,.096],
   [-1.711,.432,-.21,.171],[-1.211,.807,-.271,.321],[-.439,1.058,-.369,.482],
   [.221,1.072,-.352,.493],[.792,.893,-.258,.413],[1.093,.573,-.17,.279],
   [1.297,.312,-.143,.246],[1.654,.26,-.104,.273],[1.889,.311,-.084,.317],
   [2.074,.314,.03,.349],[2.22,.269,.031,.304],[2.392,.162,.019,.217],
   [2.458,.093,-.034,.145],[2.5,0,-.101,-.101]],
  chin:[[1.817,0,-.031,-.031],[1.971,.255,-.151,.028],[2.162,.244,-.138,.002],
   [2.374,.129,-.083,.021],[2.425,0,-.017,-.017]],
  flippers:[[.958,.433,-.051,1.877,.322,.813,-.192,.667],[-1.194,.506,-.104,.754,.283,.829,-.223,.189]],
  wave:[-1.935,.284,2.46,2.02]
 },
 SV050:{
  skin:'#767c56',back:'#343b29',belly:'#cbc29e',hinge:1.662,eye:[1.895,.188,.049],
  pterygoid:true,robust:true,teeth:[15,14,1.861,2.445,.093],naris:[2.145,.118],gape:[.337,.119],rate:2.76,
  stations:[[-2.214,0,0,0],[-2.042,.076,-.134,.091],[-1.672,.103,-.166,.128],
   [-1.13,.168,-.258,.227],[-.616,.292,-.322,.336],[.058,.366,-.397,.402],
   [.664,.379,-.349,.396],[1.106,.333,-.269,.338],[1.456,.274,-.205,.29],
   [1.672,.312,-.16,.332],[1.795,.293,-.009,.306],[2.004,.254,.006,.245],
   [2.284,.19,.009,.196],[2.42,.16,.01,.175],[2.474,.097,.019,.157],[2.5,0,.084,.084]],
  chin:[[1.534,0,-.106,-.106],[1.66,.26,-.216,.021],[1.873,.251,-.171,-.016],
   [2.237,.176,-.128,-.019],[2.422,.128,-.101,-.013],[2.479,0,-.056,-.056]],
  flippers:[[.987,.241,-.126,.558,.187,.374,-.536,.266],[-.519,.197,-.138,.466,.151,.34,-.492,.244]],
  tail:[[-1,[[0,.183,-2.036,.069],[.227,.143,-2.145,.054],[.462,.082,-2.318,.024],[.651,0,-2.5,0]]],
        [1,[[0,.178,-2.027,.063],[.173,.115,-2.117,.04],[.347,.067,-2.254,.024],[.481,0,-2.366,0]]]],
  wave:[-.843,.684,3.89,3.084]
 },
 SV041:{
  skin:'#62776a',back:'#2d3e37',belly:'#c4c4a5',hinge:1.376,eye:[1.65,.154,.052],
  teeth:[18,17,1.638,2.437,.125],naris:[2.012,.115],gape:[.337,.13],rate:2.5,
  stations:[[-2.5,0,.014,.014],[-2.287,.073,-.059,.088],[-1.86,.188,-.159,.17],
   [-1.445,.328,-.256,.278],[-.94,.604,-.421,.451],[-.27,.678,-.538,.57],
   [.352,.554,-.424,.478],[.886,.323,-.261,.294],[1.085,.304,-.227,.287],
   [1.379,.385,-.156,.351],[1.513,.356,-.012,.319],[1.742,.287,.012,.247],
   [2.062,.216,.013,.168],[2.344,.187,.013,.144],[2.471,.104,.022,.113],[2.5,0,.057,.057]],
  chin:[[1.241,0,-.114,-.114],[1.371,.32,-.231,.028],[1.58,.281,-.185,-.017],
   [2.07,.198,-.129,-.021],[2.36,.162,-.107,-.018],[2.441,.097,-.083,-.017],[2.478,0,-.051,-.051]],
  flippers:[[.337,.382,-.217,1.19,.27,.692,-.17,.57],[-1.041,.34,-.193,1.33,.312,.818,-.18,.57]],
  wave:[-1.754,.257,2.49,2.71]
 },
 SV042:{
  longNeck:true,skin:'#527c71',back:'#24453f',belly:'#b7c3aa',hinge:2.222,eye:[2.285,.134,.024],
  teeth:[11,10,2.314,2.475,.026],gape:[.342,.074],rate:2.32,
  stations:[[-2.5,0,0,0],[-2.356,.045,-.041,.042],[-2.018,.14,-.101,.123],
   [-1.719,.319,-.211,.227],[-1.42,.387,-.262,.302],[-1.08,.337,-.23,.27],
   [-.8,.216,-.178,.193],[-.533,.138,-.12,.152],[.025,.107,-.063,.149],
   [.86,.082,-.012,.155],[1.732,.064,.009,.142],[2.096,.058,.016,.133],
   [2.218,.109,.042,.18],[2.277,.099,.085,.177],[2.38,.063,.091,.144],
   [2.469,.04,.093,.13],[2.5,0,.108,.108]],
  chin:[[2.166,0,.057,.057],[2.223,.086,.023,.106],[2.302,.084,.037,.085],
   [2.431,.048,.053,.085],[2.477,.028,.062,.086],[2.495,0,.078,.078]],
  flippers:[[-.929,.186,-.11,.865,.163,.438,-.18,.61],[-1.817,.16,-.085,.76,.141,.406,-.20,.59]],
  wave:[-2.073,.398,2.32,2.72]
 },
 SV043:{
  skin:'#667e90',back:'#303d53',belly:'#c3cbc9',hinge:1.557,eye:[1.708,.121,.069],
  teeth:[21,21,1.804,2.459,.057],naris:[1.899,.073],gape:[.174,.085],rate:1.85,
  stations:[[-2.239,0,-.242,-.242],[-2.034,.056,-.169,-.018],[-1.795,.091,-.084,.123],
   [-1.261,.196,-.156,.225],[-.877,.302,-.295,.365],[-.182,.492,-.474,.589],
   [.481,.49,-.458,.543],[.995,.413,-.343,.417],[1.331,.314,-.213,.33],
   [1.56,.238,-.141,.267],[1.697,.181,-.018,.22],[1.88,.114,.007,.127],
   [2.131,.069,.006,.087],[2.453,.036,.014,.065],[2.5,0,.036,.036]],
  chin:[[1.461,0,-.136,-.136],[1.56,.192,-.192,.025],[1.752,.15,-.136,-.01],
   [2.18,.063,-.069,-.012],[2.461,.031,-.052,-.007],[2.483,0,-.023,-.023]],
  flippers:[[1.042,.295,-.129,.916,.147,.507,-.59,.19],[-1.025,.16,-.122,.68,.117,.386,-.56,.16]],
  dorsal:[[0,.29,-.376,.139],[.49,.248,-.371,.073],[.624,.136,-.401,.047],[.765,0,-.532,0]],
  tail:[[-1,[[0,.161,-1.902,.078],[.219,.133,-2.097,.048],[.478,.075,-2.279,.026],[.791,0,-2.5,0]]],
        [1,[[0,.161,-1.902,.078],[.231,.114,-1.979,.047],[.443,.075,-2.106,.024],[.589,0,-2.253,0]]]],
  wave:[-1.217,.608,2.785,3.66]
 },
 SV044:{
  winglet:true,skin:'#537081',back:'#243645',belly:'#b8c8c4',hinge:1.271,eye:[1.497,.112,.081],
  teeth:[30,29,1.558,2.475,.073],naris:[1.762,.067],gape:[.181,.086],rate:2.64,
  stations:[[-2.235,0,-.329,-.329],[-2.011,.062,-.177,-.022],[-1.809,.077,-.074,.101],
   [-1.264,.126,-.135,.177],[-.871,.218,-.232,.255],[-.184,.396,-.378,.456],
   [.522,.412,-.381,.47],[.962,.353,-.29,.365],[1.289,.29,-.103,.304],
   [1.431,.237,-.013,.25],[1.658,.146,.004,.178],[1.916,.09,.006,.118],
   [2.379,.044,.008,.078],[2.479,.024,.014,.055],[2.5,0,.029,.029]],
  chin:[[1.142,0,-.138,-.138],[1.288,.221,-.223,.016],[1.464,.207,-.147,-.013],
   [1.864,.097,-.091,-.011],[2.384,.042,-.062,-.009],[2.462,.025,-.05,-.01],[2.49,0,-.025,-.025]],
  flippers:[[.917,.252,-.148,.754,.16,.338,-.576,.22],[-.906,.122,-.082,.294,.084,.179,-.58,.18]],
  dorsal:[[0,.293,-.341,.126],[.372,.26,-.383,.087],[.632,.123,-.457,.043],[.813,0,-.641,0]],
  tail:[[-1,[[0,.142,-1.903,.069],[.205,.121,-2.07,.044],[.45,.071,-2.276,.026],[.667,0,-2.5,0]]],
        [1,[[0,.142,-1.903,.069],[.204,.107,-1.962,.043],[.481,.067,-2.134,.023],[.67,0,-2.328,0]]]],
  wave:[-1.065,.667,3.94,4.12]
 },
 SV045:{
  archaeocete:true,skin:'#586e79',back:'#303f4b',belly:'#b4bfb5',hinge:2.009,eye:[2.087,.085,.024],
  teeth:[11,11,2.113,2.475,.059],naris:[2.344,.029],gape:[.351,.088],rate:2.12,
  stations:[[-2.382,0,0,0],[-2.18,.052,-.045,.054],[-1.781,.084,-.086,.104],
   [-1.23,.111,-.11,.139],[-.78,.14,-.141,.161],[-.21,.172,-.166,.178],
   [.459,.202,-.205,.201],[1.063,.231,-.216,.226],[1.404,.218,-.211,.225],
   [1.822,.156,-.144,.162],[1.994,.163,-.064,.163],[2.086,.144,-.002,.145],
   [2.218,.095,.006,.102],[2.38,.062,.008,.076],[2.479,.042,.014,.057],[2.5,0,.03,.03]],
  chin:[[1.921,0,-.071,-.071],[2.002,.126,-.14,.019],[2.084,.119,-.099,-.004],
   [2.293,.073,-.077,-.009],[2.467,.036,-.058,-.007],[2.487,0,-.026,-.026]],
  flippers:[[1.47,.139,-.094,.317,.099,.188,-.651,.219]],
  fluke:[[0,.069,-2.277,.051],[.09,.102,-2.288,.04],[.216,.088,-2.342,.022],[.367,0,-2.5,0]],
  wave:[1.176,.603,3.24,7.84,true]
 },
 SV037:{
  skin:'#4f7065',back:'#28393b',belly:'#b1b899',hinge:1.77,eye:[1.93,.145,.043],
  pterygoid:true,teeth:[16,15,1.946,2.46,.070],naris:[2.166,.086],gape:[.314,.11],rate:2.86,
  stations:[[-2.19,0,0,0],[-2.03,.058,-.11,.085],[-1.73,.072,-.113,.128],[-1.13,.139,-.20,.219],
   [-.48,.246,-.29,.296],[.29,.329,-.335,.35],[.81,.31,-.278,.327],[1.40,.201,-.161,.26],
   [1.68,.222,-.146,.26],[1.78,.222,-.098,.256],[1.89,.193,-.004,.231],
   [2.11,.134,.009,.171],[2.39,.083,.008,.114],[2.475,.057,.021,.099],[2.5,0,.055,.055]],
  chin:[[1.65,0,-.069,-.069],[1.76,.192,-.157,.044],[1.901,.161,-.117,-.013],
   [2.24,.106,-.085,-.018],[2.45,.054,-.06,-.012],[2.48,0,-.034,-.034]],
  flippers:[[.976,.185,-.087,.5,.153,.382,-.53,.26],[-.52,.167,-.10,.425,.126,.354,-.45,.23]],
  tail:[[-1,[[0,.174,-2.02,.06],[.19,.136,-2.12,.036],[.39,.08,-2.302,.023],[.607,0,-2.5,0]]],
        [1,[[0,.153,-2.031,.052],[.155,.104,-2.117,.037],[.326,.063,-2.246,.018],[.48,0,-2.367,0]]]],
  wave:[-.64,.52,2.86,3.9]
 },
 SV038:{
  whale:true,skin:'#596578',back:'#323849',belly:'#a5aaa5',hinge:1.45,eye:[1.59,.014,.041],
  teeth:[9,11,1.78,2.423,.098],gape:[.297,.092],rate:1.94,
  stations:[[-2.31,0,0,0],[-2.17,.085,-.066,.074],[-1.82,.113,-.143,.155],[-1.28,.219,-.245,.269],
   [-.73,.35,-.342,.391],[.13,.489,-.466,.529],[.99,.521,-.461,.567],[1.29,.489,-.429,.551],
   [1.5,.44,-.277,.533],[1.64,.419,-.155,.516],[2.14,.385,-.146,.476],[2.34,.337,-.134,.394],
   [2.5,0,.13,.13]],
  chin:[[1.27,0,-.265,-.265],[1.47,.377,-.414,-.073],[1.67,.381,-.39,-.164],[2.18,.304,-.329,-.167],
   [2.4,.203,-.266,-.153],[2.46,0,-.183,-.183]],
  flippers:[[.926,.39,-.222,.60,.172,.364,-.56,.17]],
  dorsal:[[0,.226,-.66,.093],[.358,.214,-.69,.073],[.478,.103,-.716,.035],[.581,0,-.818,0]],
  fluke:[[0,.115,-2.15,.068],[.147,.182,-2.158,.057],[.405,.184,-2.221,.046],[.646,.10,-2.337,.021],[.838,0,-2.5,0]],
  wave:[-.89,.53,2.81,3.4,true]
 },
 SV039:{
  shell:true,skin:'#795743',back:'#45352e',belly:'#baa379',hinge:1.66,eye:[2.007,.111,.083],
  gape:[.391,.123],rate:3.1,
  stations:[[-2.17,0,0,0],[-1.932,.087,-.113,.112],[-1.565,.125,-.179,.18],[-.895,.324,-.357,.453],
   [-.372,.493,-.494,.59],[.25,.664,-.61,.744],[.82,.713,-.633,.767],[1.24,.657,-.564,.682],
   [1.56,.617,-.479,.575],[1.739,.579,-.288,.487],[1.868,.528,-.154,.403],[2.237,.413,-.136,.274],
   [2.452,.31,-.124,.109],[2.5,0,-.033,-.033]],
  chin:[[1.41,0,-.308,-.308],[1.637,.498,-.512,-.064],[1.85,.491,-.448,-.173],
   [2.27,.338,-.332,-.165],[2.395,.285,-.297,-.166],[2.43,0,-.21,-.21]],
  flippers:[[.305,.471,-.261,.759,.233,.58,-.56,.26],[-.66,.215,-.26,.327,.154,.24,-.34,.23]],
  dorsal:[[0,.335,-.262,.12],[.535,.364,-.268,.099],[.795,.161,-.357,.056],[1.009,0,-.59,0]],
  tail:[[1,[[0,.195,-1.962,.079],[.307,.171,-2.073,.064],[.586,.082,-2.29,.029],[.812,0,-2.5,0]]],
        [-1,[[0,.165,-1.957,.063],[.225,.134,-2.056,.052],[.465,.075,-2.213,.031],[.619,0,-2.354,0]]]],
  wave:[-.41,.56,3.11,4.3]
 },
 SV040:{
  skin:'#48656b',back:'#21323a',belly:'#b3b9a4',hinge:1.332,eye:[1.559,.16,.056],
  teeth:[21,20,1.621,2.453,.104],naris:[1.987,.089],gape:[.278,.13],rate:2.74,
  stations:[[-2.5,0,0,0],[-2.28,.062,-.071,.059],[-1.98,.138,-.113,.106],[-1.696,.218,-.171,.196],
   [-1.31,.479,-.345,.355],[-.68,.638,-.466,.454],[-.154,.617,-.458,.452],[.312,.446,-.324,.357],
   [.738,.262,-.189,.256],[1.007,.234,-.175,.25],[1.324,.312,-.166,.329],
   [1.505,.286,-.028,.298],[1.813,.181,.012,.184],[2.213,.121,.009,.116],
   [2.384,.142,.018,.127],[2.478,.078,.028,.095],[2.5,0,.055,.055]],
  chin:[[1.19,0,-.123,-.123],[1.339,.243,-.186,.029],[1.6,.225,-.144,-.016],
   [2.215,.117,-.084,-.015],[2.37,.127,-.081,-.014],[2.44,.075,-.064,-.018],[2.469,0,-.041,-.041]],
  flippers:[[.185,.338,-.16,1.17,.273,.726,-.185,.54],[-1.224,.353,-.165,1.22,.274,.831,-.192,.55]],
  wave:[-1.77,.321,2.74,2.67]
 }
};
export function ancientSwimmer(d){
 const spec=fossils[d.id];
 if(!spec)return;
 const g=new T.Group(),updates=[],parts=[body(g,spec)];
 const head=spec.longNeck?joint(g,"skull"):g;
 face(head,spec,updates);
 if(spec.longNeck)updates.push(neck(parts[0],head));
 if(spec.archaeocete)vestiges(g,parts,spec);
 paired(g,spec,updates);
 if(spec.anal)parts.push(foil(g,'anal',-1,spec.anal,spec,true));
 if(spec.dorsal)parts.push(foil(g,'dorsal',1,spec.dorsal,spec,true));
 if(spec.tail)for(const [s,rows] of spec.tail)parts.push(foil(g,'caudal',s,rows,spec,true));
 if(spec.fluke)for(const s of [-1,1])parts.push(foil(g,'fluke',s,spec.fluke,spec));
 if(spec.whale){
  oval(g,'blowhole',pupil,[-.169,.482,2.004],[.039,.016,.083]).rotation.z=.32;
 }
 if(spec.shell){
  const jaw=g.getObjectByName('jaw');
  for(const s of [-1,1])for(const lower of [false,true]){
   const edge=new T.Shape();
   edge.moveTo(-.216,-.087);edge.lineTo(.166,-.101);edge.lineTo(.203,.141);
   edge.lineTo(.108,.067);edge.lineTo(-.085,.023);edge.lineTo(-.216,.047);edge.closePath();
   const crest=attach(lower?jaw:g,new T.Mesh(new T.ExtrudeGeometry(edge,
    {depth:.043,bevelThickness:.012,bevelSize:.008,bevelSegments:2}),dentine),'blade',
    [s*(lower?.14:.231),lower?-.213:-.076,lower?.503:2.225]);
   crest.geometry.translate(0,0,-.0215);crest.rotation.y=-Math.PI/2;crest.scale.y=lower?1:-1;
  }
 }
 const bend=swim(parts,...spec.wave);
 g.userData={id:d.id,label:d.label,status:d.status,sourceTags:[d.evidence],shape:d.form};
 return {group:g,update(t,act){
  const q=act==='attack_surge'?1:act==='idle_swim'?.47:.78;
  bend(t,q);
  for(const f of updates)f(t,q);
  g.rotation.z=.04*sin(t*1.7);g.rotation.x=.016*sin(t*1.12);
 }};
}
