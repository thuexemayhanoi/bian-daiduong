// Local +Z is rostral. Dimensions are illustrative ratios, never specimen measurements.
import * as T from 'three';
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
    const length=len*((spec.naris?.26:.46)*(1-f)+f)*(.94+.06*cos(i*2.1));
    const radius=Math.min((to-from)/n*.41,length*.22);
    const y=mix(lo,hi,lower?.81:.19),x=w*(.74-.30*f**9);
    const h=length+.19*(hi-lo);
    const o=attach(lower?jaw:g,new T.Mesh(new T.ConeGeometry(radius,h,12),dentine),
       lower?'lower-tooth':'upper-tooth',[side*x,y,z-(lower?hinge:0)]);
    o.geometry.translate(0,h/2,0);o.rotation.x=lower?-.13:Math.PI-.13;
    if(!lower&&(spec.eel&&f>.64||spec.pterygoid&&i<6)){
     const inner=o.clone();inner.position.x*=.47;inner.scale.set(.76,.91,.76);g.add(inner);
    }
   }
  }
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
const fossils={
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
 face(g,spec,updates);
 paired(g,spec,updates);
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
