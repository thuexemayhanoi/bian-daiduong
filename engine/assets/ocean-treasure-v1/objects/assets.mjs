// Ocean Treasure V1: original procedural display objects, not specimen scans.
// Local y is up; units are approximate metres; anchors are centred at the object's base.
function make(THREE) {
 const g=new THREE.Group(), M={};
 const p={gold:0xd5ad4d,silver:0xa7adb2,bronze:0x82613d,iron:0x3e4b4e,wood:0x66442d,oak:0x9d714d,leather:0x603629,rope:0xb99a6f,ivory:0xf0e2c2,paper:0xd8b379,seaglass:0x547a68,cobalt:0x244773,teal:0x499886,red:0xa74237,walnut:0x41291f,black:0x252722,wax:0x8e3229,sand:0xba9a72};
 function mat(c) {
  return M[c]??=new THREE.MeshStandardMaterial({color:p[c]??c,roughness:['gold','silver','bronze'].includes(c)?.35:.76,metalness:['gold','silver','bronze','iron'].includes(c)?.58:0,side:THREE.DoubleSide});
 }
 function put(geo,c,x=0,y=0,z=0,rx=0,ry=0,rz=0) {
  const m=new THREE.Mesh(geo,mat(c));m.position.set(x,y,z);m.rotation.set(rx,ry,rz);g.add(m);return m;
 }
 const box=(a,b,c,m,x,y,z,rx,ry,rz)=>put(new THREE.BoxGeometry(a,b,c),m,x,y,z,rx,ry,rz);
 const cyl=(a,b,h,m,x,y,z,rx,ry,rz,n=32)=>put(new THREE.CylinderGeometry(a,b,h,n),m,x,y,z,rx,ry,rz);
 const orb=(a,b,d,m,x,y,z)=> {let o=put(new THREE.SphereGeometry(1,14,9),m,x,y,z);o.scale.set(a,b,d);return o;};
 const tor=(r,t,m,x,y,z,rx=Math.PI/2,ry=0,rz=0,radial=7,tubular=30,arc=Math.PI*2)=>put(new THREE.TorusGeometry(r,t,radial,tubular,arc),m,x,y,z,rx,ry,rz);
 const lat=(profiles,m,x=0,y=0,z=0)=>put(new THREE.LatheGeometry(profiles.map(([a,b])=>new THREE.Vector2(a,b)),36),m,x,y,z);
 function line(points,r,m,s=22){
  const curve=new THREE.CatmullRomCurve3(points.map(q=>new THREE.Vector3(...q)));
  return put(new THREE.TubeGeometry(curve,s,r,6,false),m);
 }
 function beam(a,b,r,c,q=r) {const d=new THREE.Vector3(...b).sub(new THREE.Vector3(...a));const ctr=a.map((e,i)=>(e+b[i])/2); const o=cyl(q,r,d.length(),c,...ctr);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return o;}
 function coin(r,h,c,x,y,z,theta=0,stamp='leaf') {
  const b=cyl(r,r,h,c,x,y,z,0,theta,0,13);tor(r*.85,h*.15,c,x,y+h*.55,z);if(stamp==='cross'){box(r*.16,h*.32,r*1.12,c,x,y+h*.59,z,0,theta,0);box(r*1.07,h*.32,r*.16,c,x,y+h*.59,z,0,theta,0);}
  else for(let i=0;i<6;i++){const a=i*Math.PI/3;orb(r*.09,h*.25,r*.16,c,x+Math.cos(a)*r*.49,y+h*.58,z+Math.sin(a)*r*.49);}
  return b;
 }
 function stave(r,h,x=0,y=0,z=0){lat([[0,0],[r*.82,0],[r,h*.42],[r,h*.64],[r*.82,h],[0,h]],'oak',x,y,z);for(let i=0;i<16;i++){let a=i*Math.PI/8;line([[x+Math.sin(a)*r*.82,y,z+Math.cos(a)*r*.82],[x+Math.sin(a)*r*1.005,y+h*.44,z+Math.cos(a)*r*1.005],[x+Math.sin(a)*r*.82,y+h,z+Math.cos(a)*r*.82]],r*.017,'wood',10);}for(let t of [.18,.8])tor(r*.931,r*.034,'iron',x,y+h*t,z);}
 function sheet(w,l,th=.008,m='paper',x=0,y=0,z=0){return box(w,th,l,m,x,y,z);}
 function studs(w,y,l){for(const x of [-w*.41,w*.41])for(const z of [-l*.42,l*.42])orb(w*.017,w*.009,w*.017,'bronze',x,y,z);}
 function cable(radius,loops,step,t,m,cy=.006) {const pts=[];for(let i=0;i<=loops*35;i++){let a=i/35*Math.PI*2;pts.push([Math.cos(a)*(radius+step*i/35),cy+i/35*t*.08,Math.sin(a)*(radius+step*i/35)]);}line(pts,t,m,loops*28);}
 return {g,mat,put,box,cyl,orb,tor,lat,line,beam,coin,stave,sheet,studs,cable};
}

export function build(THREE,id) {
 const {g,box,cyl,orb,tor,lat,line,beam,coin,stave,sheet,studs,cable}=make(THREE);
 switch(id) {
 case 'PT816': // rough sand-cast ingot; bevel surrogate with narrower cap
  box(.29,.047,.12,'silver',0,.025,0);box(.255,.011,.091,'silver',0,.054,0);
  for(let i=0;i<4;i++)box(.013,.003,.037,'iron',.04*(i-1.5),.061,0,0,.19*i,0);break;
 case 'PT817': // hammered silver cob, relief design not legal tender or a scan
  coin(.019,.004,'silver',0,.002,0,.38,'cross');for(let i=0;i<10;i++){const a=i*Math.PI/5;orb(.0015,.001,.0014,'silver',.014*Math.cos(a),.005,.014*Math.sin(a));}break;
 case 'PT818': // nested stacks of round currency, single assemblage
  for(const [x,z,n] of [[-.017,-.012,4],[.028,.013,2],[-.016,.028,1]])for(let i=0;i<n;i++)coin(.015,.0028,'gold',x,.0018+i*.0029,z,i*.35);break;
 case 'PT819': // gold dust display in a modern shallow exhibition tray
  box(.185,.011,.108,'walnut',0,.005,0);
  for(let i=0;i<79;i++){let s=Math.sin(i*91.77),c=Math.cos(i*27.145),k=.00065+(i%7)*.00028;orb(k,.0004+(i%3)*.00027,k*.7,'gold',s*(.019+i*.00043),.012,c*(.009+i*.00033));}break;
 case 'PT820': // arched chest, separated lid silhouette, straps and clasps
  box(.67,.26,.34,'wood',0,.14,0);
  for(let i=0;i<11;i++){let a=(i-5)*.124;box(.68,.025,.067,'oak',0,.278+Math.cos(a)*.085,Math.sin(a)*.27,a,0,0);}
  for(const x of [-.234,.234]){box(.03,.275,.019,'iron',x,.144,.18);line([[x,.28,-.183],[x,.346,-.12],[x,.373,0],[x,.346,.12],[x,.278,.184]],.016,'iron');}
  box(.087,.075,.02,'bronze',0,.271,.181);tor(.02,.004,'iron',0,.26,.196,0);break;
 case 'PT821': // open jewel casket with void and inset cloth
  box(.24,.025,.15,'walnut',0,.015,0);
  for(const x of [-.116,.116])box(.014,.065,.15,'wood',x,.048,0);
  for(const z of [-.07,.07])box(.24,.065,.014,'wood',0,.048,z);
  box(.202,.008,.108,'red',0,.034,0);
  box(.24,.012,.145,'oak',0,.148,-.118,1.15,0,0);studs(.22,.083,.14);
  tor(.032,.005,'gold',.041,.046,0);break;
 case 'PT822': // enamel-free period-inspired cross pendant, not a recovered item
  box(.028,.142,.014,'gold',0,.076,0);box(.102,.024,.014,'gold',0,.094,0);tor(.011,.0031,'gold',0,.163,0,0);orb(.009,.009,.006,'red',0,.094,.012);break;
 case 'PT823': // pearl strand on display
  line(Array.from({length:22},(_,i)=>[.11*Math.cos(i*Math.PI/13),.012,.081*Math.sin(i*Math.PI/13)]),.0014,'rope',45);
  for(let i=0;i<22;i++)orb(.009,.009,.008,'ivory',.11*Math.cos(i*Math.PI/13),.011,.081*Math.sin(i*Math.PI/13));
  tor(.013,.004,'gold',.112,.018,0);break;
 case 'PT824': // signet, raised oval bezel
  tor(.013,.0035,'gold',0,.018,0,0);orb(.012,.009,.006,'gold',0,.032,.008);
  box(.014,.006,.003,'red',0,.034,.013,0,0,.25);break;
 case 'PT825': // faceted gemstone with shoulder ring
  cyl(.018,.036,.02,'teal',0,.055,0,0,.22,0,9);cyl(.036,.006,.044,'teal',0,.023,0,0,.22,0,9);tor(.036,.0024,'gold',0,.045,0);break;
 case 'PT826': // silver stem cup, distinctly flared rim and hollow profile
  lat([[0,0],[.059,0],[.061,.007],[.029,.018],[.016,.038],[.013,.112],[.029,.123],[.039,.137],[.084,.215],[.083,.224],[.077,.225],[.072,.211],[.030,.153],[.018,.144],[0,.142]],'silver');tor(.076,.0029,'silver',0,.220,0);break;
 case 'PT827': // merchant silver open platter, raised well and bead rim
  lat([[0,.007],[.124,.007],[.174,.022],[.19,.035],[.187,.038],[.174,.03],[.12,.016],[0,.016]],'silver');
  for(let i=0;i<27;i++){let a=i*Math.PI*2/27;orb(.004,.0028,.004,'silver',.181*Math.cos(a),.035,.181*Math.sin(a));}break;
 case 'PT828': // ceramic jar, glaze bands, hollow opening
  lat([[0,0],[.061,0],[.078,.025],[.112,.093],[.118,.16],[.098,.232],[.052,.264],[.044,.294],[.052,.3],[.051,.313],[.04,.313],[.039,.283],[.048,.253],[.087,.22],[.103,.151],[.095,.094],[.063,.028],[0,.018]],'ivory');
  for(const [r,y] of [[.112,.104],[.119,.151],[.107,.21],[.05,.304]])tor(r,.0045,'cobalt',0,y,0);
  for(let i=0;i<12;i++){let a=i*Math.PI/6;orb(.009,.022,.008,'cobalt',.114*Math.cos(a),.163,.114*Math.sin(a));}break;
 case 'PT829': // shallow blue-and-white bowl with painted radial botanical motif
  lat([[0,0],[.065,0],[.068,.009],[.051,.018],[.098,.035],[.133,.072],[.134,.081],[.124,.081],[.113,.058],[.095,.044],[.052,.027],[0,.023]],'ivory');
  tor(.128,.003,'cobalt',0,.078,0);
  for(let i=0;i<12;i++){let a=i*Math.PI/6;line([[.047*Math.cos(a),.029,.047*Math.sin(a)],[.081*Math.cos(a+.14),.035,.081*Math.sin(a+.14)],[.113*Math.cos(a),.056,.113*Math.sin(a)]],.0023,'cobalt',8);}break;
 case 'PT830': // lead-glazed earthenware olive jar, no speculative maker marks
  lat([[0,0],[.049,0],[.063,.021],[.091,.091],[.109,.167],[.089,.231],[.043,.255],[.038,.278],[.045,.284],[.044,.298],[.036,.298],[.029,.275],[.034,.251],[.08,.223],[.097,.162],[.077,.087],[.048,.022],[0,.015]],'oak');
  tor(.042,.004,'wood',0,.288,0);break;
 case 'PT831': // ceramic sherd displayed independently with irregular broken edge
  {const s=new THREE.Shape();s.moveTo(-.09,-.035);s.quadraticCurveTo(.042,-.085,.098,-.042);s.lineTo(.054,.023);s.lineTo(.034,.017);s.lineTo(.029,.046);s.lineTo(-.034,.063);s.lineTo(-.054,.028);s.lineTo(-.093,.019);s.closePath();
  const m=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.011,bevelEnabled:true,bevelSize:.002,bevelThickness:.002,bevelSegments:1}),new THREE.MeshStandardMaterial({color:0xeadcae}));m.rotation.x=-Math.PI/2;m.position.y=.014;g.add(m);
  line([[-.072,.029,.014],[-.03,.029,.031],[.02,.029,.039],[.081,.029,.034]],.004,'cobalt');}break;
 case 'PT832': // dark onion-form glass bottle and cork, hollow shoulders suggested
  lat([[0,0],[.059,.004],[.092,.021],[.103,.062],[.101,.093],[.082,.125],[.042,.142],[.02,.158],[.018,.226],[.027,.235],[.025,.249],[.017,.249],[.015,.228]],'seaglass');
  cyl(.019,.015,.021,'rope',0,.249,0);break;
 case 'PT833': // square glass medicine vial with polygon shoulders
  box(.069,.081,.051,'seaglass',0,.046,0);
  cyl(.018,.043,.027,'seaglass',0,.099,0,0,Math.PI/4,0,4);cyl(.016,.016,.024,'seaglass',0,.122,0);cyl(.019,.017,.012,'rope',0,.139,0);
  box(.04,.028,.0014,'paper',0,.044,.026);break;
 case 'PT834': // set of stacked, different mass cups; exhibit approximation
  for(let i=0;i<4;i++) {const r=.026+i*.006,h=.009+i*.002,y=.007+i*.006;lat([[r-0.004,0],[r,0],[r,h],[r-.003,h],[r-.006,.003]],'bronze',0,y,0);}
  tor(.009,.002,'bronze',0,.045,0,0);break;
 case 'PT835': // wax-sealed folded cargo docket, blank faces
  sheet(.19,.12,.006,'paper',0,.004,0);sheet(.157,.093,.004,'paper',.01,.009,.005);
  line([[-.085,.012,-.055],[.066,.013,.053],[.071,.009,.057]],.0016,'rope');cyl(.018,.022,.005,'wax',.024,.012,.017,0,.23,0,10);break;
 case 'PT836': // nonfunctional historical-looking iron key, no lock or bypass
  tor(.027,.0045,'iron',-.05,.008,0);beam([-.025,.009,0],[.078,.009,0],.004,'iron');box(.022,.011,.023,'iron',.061,.009,.01);box(.01,.01,.013,'iron',.08,.009,.005);break;
 case 'PT837': // shell-inlaid trinket box with scallop rays, not actual recovered artifact
  box(.19,.053,.115,'walnut',0,.029,0);box(.195,.012,.119,'oak',0,.062,0);
  for(let i=-3;i<=3;i++)line([[0,.07,.026],[i*.014,.071,-.011],[i*.022,.071,-.035]],.0022,'ivory');tor(.009,.002,'bronze',0,.039,.063,0);break;
 case 'PT838': // decorated trade bead strand, mixed drilled bead silhouettes
  line(Array.from({length:20},(_,i)=>[i*.011-.105,.014,.037*Math.sin(i*.25)]),.0016,'rope',36);
  for(let i=0;i<15;i++){let x=i*.013-.095,z=.035*Math.sin((x+.105)/.011*.25);if(i%3===0)tor(.008,.0035,'cobalt',x,.014,z,0,Math.PI/2);else if(i%3===1)cyl(.008,.011,.008,'red',x,.014,z,0,0,Math.PI/2,5);else orb(.007,.01,.009,'ivory',x,.014,z);}break;
 case 'PT839': // buckled leather strap fragment with hollow frame
  box(.116,.005,.03,'leather',-.025,.004,0);
  for(const z of [-.018,.018])beam([.023,.008,z],[.076,.008,z],.003,'bronze');
  for(const x of [.023,.076])beam([x,.008,-.018],[x,.008,.018],.003,'bronze');
  beam([.024,.009,0],[.058,.012,0],.0019,'bronze');break;
 case 'PT840': // museum-style composite heritage/marine concretion, not ship attribution
  for(let i=0;i<13;i++){const a=i*2.399,r=.008+i*.0055;orb(.023+(i%2)*.01,.012+(i%5)*.003,.022,'sand',r*Math.cos(a),.017,r*Math.sin(a));}
  for(let i=0;i<6;i++){const a=i*1.28;coin(.011,.002,'bronze',.053*Math.cos(a),.038-(i%3)*.006,.053*Math.sin(a),a);}break;
 case 'PT841': // gimballed historical compass, no legible bearing claims
  box(.18,.055,.18,'wood',0,.035,0);cyl(.069,.059,.036,'bronze',0,.06,0);tor(.079,.006,'bronze',0,.069,0);cyl(.06,.06,.005,'ivory',0,.082,0);
  for(let i=0;i<12;i++){let a=i*Math.PI/6;box(.006,.0015,.012,'black',.047*Math.sin(a),.086,.047*Math.cos(a),0,a,0);}box(.007,.004,.093,'iron',0,.09,0,0,.3,0);break;
 case 'PT842': // open-work brass mariner's astrolabe without scale claims
  tor(.101,.01,'bronze',0,.016,0);
  for(let i=0;i<5;i++){let a=i*Math.PI/2.5;beam([.017*Math.cos(a),.018,.017*Math.sin(a)],[.096*Math.cos(a),.016,.096*Math.sin(a)],.0084,'bronze');}
  cyl(.02,.02,.014,'bronze',0,.022,0);beam([-.076,.038,-.019],[.076,.038,.019],.004,'iron');tor(.014,.004,'bronze',0,.018,-.121);break;
 case 'PT843': // wooden cross-staff, ruler marks schematic
  beam([-.205,.031,.02],[.205,.031,.02],.009,'oak');
  box(.022,.015,.264,'oak',.044,.03,.02);
  box(.034,.024,.039,'wood',.044,.033,.02);
  for(let i=0;i<9;i++)box(.006,.001,.012,'iron',-.18+i*.037,.041,.02);break;
 case 'PT844': // backstaff instructional prop; arc and two vanes
  tor(.177,.007,'wood',-.024,.02,.005,Math.PI/2,0,0,6,32,Math.PI*.94);
  beam([-.187,.019,-.018],[.205,.019,-.018],.009,'oak');
  beam([-.1,.021,-.02],[-.03,.022,.155],.0058,'oak');
  for(const x of [-.133,.163])box(.033,.047,.017,'walnut',x,.023,-.018);break;
 case 'PT845': // brass navigational dividers, imaginary unengraved marks
  cyl(.017,.018,.02,'bronze',0,.018,-.083);
  for(const n of [-1,1]){beam([0,.017,-.076],[n*.062,.016,.091],.006,'bronze',.002);orb(.004,.002,.004,'iron',n*.062,.017,.091);}
  tor(.013,.003,'iron',0,.023,-.084);break;
 case 'PT846': // one-piece ship's sandglass plus its guard bars
  for(const y of [.015,.247])cyl(.059,.059,.012,'wood',0,y,0);
  for(let i=0;i<4;i++){let a=i*Math.PI/2;beam([.047*Math.cos(a),.016,.047*Math.sin(a)],[.047*Math.cos(a),.247,.047*Math.sin(a)],.004,'oak');}
  lat([[.039,.031],[.043,.05],[.033,.084],[.006,.13],[.036,.173],[.043,.212],[.039,.236]],'seaglass');
  cyl(.015,.031,.028,'sand',0,.056,0);break;
 case 'PT847': // Sounding lead display and wound handline, non-measuring
  cyl(.023,.045,.15,'iron',-.063,.084,.006,0,0,-.17,7);tor(.015,.004,'bronze',-.05,.166,.008,0);
  cable(.05,3,.006,.004,'rope');break;
 case 'PT848': // historical log-chip with reel and lanyard; no live measurement
  cyl(.045,.045,.072,'oak',.085,.049,0,0,0,Math.PI/2);
  for(const x of [.04,.13])cyl(.055,.055,.013,'wood',x,.056,0,0,0,Math.PI/2);
  box(.079,.009,.08,'wood',-.086,.015,0,0,.785,0);line([[-.06,.022,.018],[-.019,.024,.041],[.021,.026,.019],[.045,.053,.01]],.003,'rope');break;
 case 'PT849': // rope coil, geometry rather than a flat decal
  cable(.06,7,.010,.006,'rope');
  line([[.123,.016,0],[.158,.016,-.003],[.186,.015,.048],[.204,.014,.042]],.006,'rope');break;
 case 'PT850': // capped pulley block with visible sheave and metal strap
  orb(.048,.075,.024,'oak',0,.092,-.025);orb(.048,.075,.024,'oak',0,.092,.025);
  cyl(.036,.036,.036,'wood',0,.091,0,Math.PI/2);
  beam([0,.091,-.049],[0,.091,.049],.007,'iron');tor(.03,.0045,'iron',0,.172,0,0,0,0,8,25,Math.PI*1.7);break;
 case 'PT851': // deadeye rigging part; paired planks and lanyards
  for(let i=0;i<2;i++){const y=.05+i*.134;orb(.055,.048,.014,'wood',0,y,0);for(const [x,d] of [[-.023,0],[.023,0],[0,.019]])orb(.007,.007,.0045,'black',x,y+d,.013);}
  for(let i=-1;i<=1;i++)line([[i*.022,.054,.014],[i*.025,.119,.022],[i*.021,.184,.016]],.004,'rope');break;
 case 'PT852': // rope ladder/ratlines sub-rig
  for(const x of [-.14,.14])line([[x,0,0],[x,.29,-.014],[x*.9,.56,0]],.0058,'rope');
  for(let i=0;i<8;i++){let y=.04+i*.066;line([[-.14+(i>4?.001*i:0),y,-.007],[0,y-.013,.008],[.14-(i>4?.001*i:0),y,-.007]],.0046,'rope');}break;
 case 'PT853': // yard assembly with decorative tied wrapping; static CPU prop
  beam([-.52,.31,0],[.52,.29,0],.021,'oak',.015);
  beam([-.035,.015,0],[0,.307,0],.032,'wood',.023);
  for(let i=0;i<5;i++)tor(.03,.003,'rope',0,.3,.012+i*.005,0,Math.PI/2,0);
  line([[-.49,.304,0],[-.27,.444,0],[0,.443,0],[.27,.421,0],[.49,.295,0]],.004,'rope');break;
 case 'PT854': // patchwork sail canvas with geometric bulge and reefing lines
  {const pts=[];for(let i=0;i<=4;i++){let row=[];for(let j=0;j<=6;j++){let x=.14*(j-3),y=.66-.15*i,z=.2*Math.sin(j*Math.PI/6)*Math.sin(i*Math.PI/8);row.push([x*(1-.045*i),y,z]);}pts.push(row);}
   const pos=[];for(let i=0;i<4;i++)for(let j=0;j<6;j++)pos.push(...pts[i][j],...pts[i+1][j],...pts[i+1][j+1],...pts[i][j],...pts[i+1][j+1],...pts[i][j+1]);
   const geom=new THREE.BufferGeometry();geom.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geom.computeVertexNormals();
   g.add(new THREE.Mesh(geom,new THREE.MeshStandardMaterial({color:0xd1c39e,roughness:.94,side:THREE.DoubleSide})));
   for(let j=0;j<7;j++)line(pts.map(row=>row[j]),.004,'rope');beam([-.47,.675,0],[.47,.675,0],.014,'oak');
  } break;
 case 'PT855': // stock anchor silhouette, exhibition only
  beam([0,.098,0],[0,.58,0],.018,'iron');
  box(.3,.032,.038,'oak',0,.481,0);
  line([[-.22,.224,0],[-.15,.094,0],[0,.064,0],[.15,.094,0],[.22,.224,0]],.021,'iron');
  for(let n of [-1,1])box(.112,.034,.082,'iron',n*.192,.201,0,0,0,n*.9);
  tor(.044,.011,'iron',0,.612,0,0);break;
 case 'PT856': // windlass deck assembly
  for(const x of [-.218,.218]){box(.067,.194,.113,'wood',x,.106,0);box(.13,.029,.16,'oak',x,.017,0);}
  cyl(.079,.079,.374,'oak',0,.143,0,0,0,Math.PI/2,10);
  for(const x of [-.149,.145])tor(.077,.01,'iron',x,.143,0,0,Math.PI/2);
  beam([-.27,.143,0],[.27,.143,0],.022,'iron');break;
 case 'PT857': // capstan with independent pawl rim and deck-post geometry
  lat([[0,0],[.12,0],[.12,.018],[.074,.041],[.061,.074],[.059,.179],[.079,.194],[.10,.217],[.10,.238],[0,.238]],'wood');
  for(let i=0;i<4;i++){let a=i*Math.PI/2;beam([0,.221,0],[.214*Math.cos(a),.221,.214*Math.sin(a)],.008,'oak');}
  tor(.084,.009,'iron',0,.213,0);break;
 case 'PT858': // Coopered cargo barrel with bunghole
  stave(.157,.422);orb(.024,.006,.024,'wood',0,.426,0);break;
 case 'PT859': // dovetailed-style cargo crate with distinct battens
  box(.47,.298,.29,'oak',0,.165,0);
  for(const y of [.047,.278]){for(const z of [-.152,.152])box(.478,.045,.022,'wood',0,y,z);}
  for(const x of [-.209,.209])for(const z of [-.158,.158])box(.04,.217,.028,'wood',x,.163,z);
  box(.043,.261,.024,'wood',0,.165,.161,0,0,-.92);break;
 case 'PT860': // stitched canvas provisions bag
  orb(.156,.132,.11,'rope',0,.134,0);orb(.063,.048,.052,'ivory',.071,.249,0);
  tor(.045,.005,'wood',.075,.231,0,.86,0,.45);
  line([[-.119,.119,.075],[-.078,.147,.101],[0,.162,.111],[.088,.163,.081],[.113,.19,.044]],.003,'oak');break;
 case 'PT861': // deck lantern; no flame or working mechanism
  for(const y of [.02,.174])cyl(.067,.067,.018,'iron',0,y,0,0,Math.PI/4,0,8);
  cyl(.037,.048,.135,'ivory',0,.095,0,0,Math.PI/4,0,8);
  for(let i=0;i<6;i++){let a=i*Math.PI/3;beam([.058*Math.cos(a),.03,.058*Math.sin(a)],[.053*Math.cos(a),.173,.053*Math.sin(a)],.004,'iron');}
  tor(.026,.005,'iron',0,.202,0,0);break;
 case 'PT862': // portable writing slant desk with partition
  box(.28,.032,.181,'walnut',0,.022,0);
  box(.28,.023,.2,'oak',0,.072,0,-.20,0,0);
  for(const n of [-1,1])box(.016,.066,.18,'wood',.134*n,.04,0);
  sheet(.133,.104,.004,'paper',.014,.087,-.017).rotation.x=-.20;
  beam([-.077,.092,.05],[-.105,.091,-.07],.0028,'black',.0012);break;
 case 'PT863': // ship bell, cast bronze profile; interpretation, not specimen
  lat([[0,.261],[.019,.259],[.026,.224],[.045,.214],[.064,.182],[.069,.09],[.096,.053],[.109,.048],[.108,.032],[.096,.030],[.078,.054],[.058,.095],[.052,.179],[.034,.204],[0,.209]],'bronze');
  tor(.025,.006,'iron',0,.279,0,0);beam([0,.195,0],[0,.035,0],.006,'iron');orb(.019,.022,.019,'iron',0,.042,0);break;
 case 'PT864': // ship model's spare oar and locking rowlock, distinct assembly
  beam([-.46,.033,0],[.2,.033,0],.013,'oak',.018);box(.253,.021,.083,'wood',.298,.034,0,0,.03,0);
  orb(.041,.01,.041,'wood',.411,.034,0);tor(.039,.008,'bronze',-.035,.056,.084,0,0,0,8,26,5.12);break;
 case 'PT865': // capstan crew tar bucket with bail, open interior
  lat([[0,0],[.074,0],[.079,.017],[.091,.184],[.094,.196],[.085,.198],[.083,.181],[.071,.024],[0,.017]],'oak');
  for(let i=0;i<9;i++){let a=i*Math.PI*2/9;beam([Math.cos(a)*.079,.019,Math.sin(a)*.079],[Math.cos(a)*.091,.181,Math.sin(a)*.091],.0021,'wood');}
  tor(.089,.007,'iron',0,.166,0);tor(.082,.006,'iron',0,.048,0);tor(.093,.004,'iron',0,.184,0,0,0,0,8,26,Math.PI);break;
 default: throw Error(`Unknown treasure object: ${id}`);
 }
 g.name=id;g.userData={assetId:id,units:'m',style:'CGI reference draft, not recovered specimen',staticProp:true};
 return g;
}
