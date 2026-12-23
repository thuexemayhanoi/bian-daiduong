// Original procedural Cine3D draft meshes; dimensions in scene meters.
// Survey objects are illustrative display props, not engineering drawings.
const C = {
  indigo:0x334759, navy:0x25354b, green:0x596047, burgundy:0x77343d, ochre:0x977441,
  cream:0xe1cfa8, linen:0xbcb598, leather:0x604332, wood:0x6c442f, brass:0xae8653,
  paper:0xeeddaa, black:0x292a2c, rubber:0x283233, steel:0xa7afb1, darkSteel:0x515d61,
  yellow:0xe8ae35, orange:0xc76439, white:0xe1e7e2, turquoise:0x407c85, glass:0x457484,
};
const chars=[
  [1.76,.47,0xbc8b69,C.indigo,C.leather,'brim','flare','ledger','read'],
  [1.72,.42,0xc79974,C.ochre,C.navy,'cap','split','astrolabe','look'],
  [1.79,.51,0xb77a59,C.linen,C.leather,'wrap','apron','mallet','work'],
  [1.69,.42,0xa97855,C.green,C.black,'cap','short','coil','carry'],
  [1.65,.40,0xc59b74,C.burgundy,C.navy,'brim','long','chart','read'],
  [1.75,.49,0xad7956,C.navy,C.leather,'tall','long','shade','look'],
  [1.67,.43,0x9f714d,C.linen,C.ochre,'wrap','vest','sack','carry'],
  [1.77,.50,0xb88664,C.ochre,C.leather,'cap','wide','beam','work'],
  [1.84,.56,0xb18a70,C.black,C.burgundy,'tricorn','flare','none','stand'],
  [1.71,.48,0xb57e5c,C.leather,C.navy,'band','split','tally','read'],
  [1.72,.43,0xbb8b69,C.burgundy,C.leather,'brim','vest','wheel','work'],
  [1.64,.42,0x876347,C.cream,C.navy,'cap','apron','ladle','work'],
  [1.81,.46,0xc18d67,C.ochre,C.navy,'helmet','modern','slate','read'],
  [1.73,.50,0x9a6950,C.orange,C.navy,'headset','modern','console','work'],
  [1.80,.50,0xb5825c,C.black,C.rubber,'dive','diver','brush','work'],
];
function kit(T){
  const mats=new Map();
  function mat(c,kind='matte'){
    const key=[c,kind].join(':');
    if(!mats.has(key)) mats.set(key,new T.MeshStandardMaterial({color:c,roughness:kind==='metal'?.48:kind==='glass'?.19:.79,metalness:kind==='metal'?.58:0,emissive:kind==='lamp'?c:0x000000,emissiveIntensity:kind==='lamp'?.22:0}));
    return mats.get(key)
  }
  const group=(p,n,x=0,y=0,z=0)=>{const o=new T.Group();o.name=n;o.position.set(x,y,z);p.add(o);return o};
  const add=(p,n,g,c,x,y,z,m)=>{const o=new T.Mesh(g,mat(c,m));o.name=n;o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o};
  const box=(p,n,w,h,d,c,x=0,y=0,z=0,m)=>add(p,n,new T.BoxGeometry(w,h,d),c,x,y,z,m);
  const cyl=(p,n,a,b,h,c,x=0,y=0,z=0,s=16,m)=>add(p,n,new T.CylinderGeometry(a,b,h,s),c,x,y,z,m);
  const ell=(p,n,a,b,d,c,x=0,y=0,z=0,m)=>{const o=add(p,n,new T.SphereGeometry(1,16,10),c,x,y,z,m);o.scale.set(a,b,d);return o};
  const ring=(p,n,r,t,c,x=0,y=0,z=0,m)=>add(p,n,new T.TorusGeometry(r,t,8,24),c,x,y,z,m);
  const beam=(p,n,A,B,r,c,scale=1,m)=>{const a=new T.Vector3(...A), b=new T.Vector3(...B);const o=cyl(p,n,r*scale,r,a.distanceTo(b),c,0,0,0,12,m);o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize());return o};
  return {box,cyl,ell,ring,beam,group};
}
function historic(T,p,i){
  const k=kit(T),{box,cyl,ell,ring,beam,group}=k;
  const [h,w,skin,cloth,leg,hat,cut,prop,act]=chars[i], s=h/1.75; const g=group(p,'body-modular');g.scale.setScalar(s);
  const root=group(g,'pelvis',0,.875,0);
  cyl(root,'hip',w*.43,w*.41,.18,leg,0,.02,0,12).scale.z=.72;
  const upper=group(root,'upper-body',0,.13,0);
  cyl(upper,'coat torso',w*.58,w*.40,.43,cloth,0,.205,0,12).scale.z=.64;
  ell(upper,'shoulder line',w*.54,.075,.151,cloth,0,.395,0);
  for(const side of [-1,1]){
    const legX=side*w*.23, L=[legX,.85,0],K=[legX+side*.02,.48,act==='carry'?side*.04:.03],F=[legX+side*.036,.12,side*(act==='look'?.12:.055)];
    beam(g,'thigh',L,K,.083,leg,.93);beam(g,'calf',K,F,.068,leg,.87);
    box(g,'boot sole',.14,.048,.251,C.black,F[0],.025,F[2]+.07);
    ell(g,'boot toe',.07,.063,.137,C.leather,F[0],.078,F[2]+.066);
    if(['long','flare','split'].includes(cut)){
      const tail=box(root,'coat tail panel',w*.41,cut==='long'?.275:.21,.175,cloth,side*w*.25,-.13,-.035);tail.rotation.z=side*.15;tail.rotation.x=.13;
    }
    if(cut==='wide') ell(g,'wide breeches',.119,.197,.119,cloth,L[0],.645,.018);
  }
  if(cut==='apron') box(root,'apron panel',w*.75,.481,.035,C.leather,0,-.05,.18);
  if(cut==='vest') for(const I of [-1,1]) box(upper,'open vest panel',.098,.29,.051,cloth,I*.089,.217,.125);
  if(cut==='diver') {
    for(const side of [-1,1]){
      cyl(upper,'back cylinder',.064,.064,.426,C.darkSteel,side*.081,.187,-.181,12,'metal');
      ell(upper,'swim fin',.117,.034,.233,C.rubber,side*.141,-.953,.109)
    }
    beam(upper,'mask hose',[-.09,.54,.1],[-.17,.27,-.13],.015,C.black);
  }
  box(upper,'waist band',w*.8,.054,.249,cut==='modern'?C.yellow:C.leather,0,.025,.012);
  box(upper,'waist fastening',.061,.054,.019,C.brass,0,.023,.146,'metal');
  for(let j=0;j<4;j++)ell(upper,'fastening stud',.013,.013,.007,C.brass,0,.101+j*.056,.132+j*.009,'metal');
  cyl(upper,'neck',.052,.057,.095,skin,0,.46,0);
  const head=group(upper,'head and hat',0,.585,.022);
  ell(head,'head',.096,.122,.091,skin);ell(head,'nose',.021,.026,.031,skin,0,-.005,.085);
  for(const a of [-1,1]){
    ell(head,'ear',.019,.034,.028,skin,a*.093,0,0);
    ell(head,'eye',.011,.008,.006,C.black,a*.037,.019,.084);
  }
  if(hat==='brim'||hat==='tall'||hat==='tricorn'){
    cyl(head,'brim',hat==='tall'?.154:.164,.176,.026,hat==='tall'?C.black:C.leather,0,.082,0,hat==='tricorn'?3:18).rotation.y=.31;
    cyl(head,'crown',hat==='tall'?.104:.091,.114,hat==='tall'?.16:.095,C.black,0,.127,0,hat==='tricorn'?9:16);
    if(hat==='tricorn'){for(const a of [-1,1]) beam(head,'turned brim',[a*.03,.077,.06],[a*.148,.155,-.03],.036,C.black);}
  }
  if(hat==='cap'||hat==='helmet'||hat==='headset'){
    ell(head,'cap shell',.107,hat==='helmet'?.085:.041,.111,hat==='helmet'?C.yellow:C.navy,0,.083,-.003);
    if(hat!=='headset')box(head,'hat visor',.147,.021,.091,hat==='helmet'?C.yellow:C.navy,0,.085,.107);
    else {for(const a of [-1,1])ell(head,'ear pad',.029,.050,.035,C.black,a*.11,.019,.003);beam(head,'boom mic',[.116,.011,.028],[.038,-.051,.102],.011,C.black);}
  }
  if(hat==='band'||hat==='wrap'){
    ell(head,'cloth wrap',.102,.046,.101,hat==='band'?C.burgundy:C.linen,0,.075,.012);
    const tail=box(head,'tied cloth end',.049,.138,.035,hat==='band'?C.burgundy:C.linen,.089,.025,-.065);tail.rotation.z=.5;
  }
  if(hat==='dive'){
    ell(head,'diving hood',.106,.126,.102,C.black,0,.005,-.019);
    box(head,'mask lens',.155,.051,.023,C.glass,0,.016,.094,'glass');
    ell(head,'mouthpiece',.042,.033,.024,C.darkSteel,0,-.053,.097,'metal');
  }
  if(i===8){
    for(let a=-2;a<=2;a++){
      beam(head,'illustrative beard lock',[a*.031,-.073,.064],[a*.026,-.205-(2-Math.abs(a))*.016,.097],.032,C.black,.78);
      if(Math.abs(a)===2)ell(head,'beard tie',.033,.013,.035,C.burgundy,a*.025,-.17,.098);
    }
  }
  if(i===5)ell(head,'short beard',.069,.049,.05,C.leather,0,-.075,.056);
  const hY=act==='look'?.475:act==='stand'?.08:act==='carry'?.21:.263;
  const z=act==='look'?.24:act==='stand'?.04:.323;
  for(const a of [-1,1]){
    const sx=a*(w*.56+.016);
    const E=[sx+a*(act==='stand'?.014:.07),.20,.075];
    const H=prop==='shade'?[a*.118,a>0?.646:.08,a>0?.163:.084]:[act==='look'?a*.112:act==='work'?a*.20:a*.134,hY,z];
    beam(upper,'upper sleeve',[sx,.36,0],E,.075,cloth,.85);
    beam(upper,'fore sleeve',E,H,.061,cloth,.79);
    ell(upper,'hand',.049,.064,.044,skin,...H);
  }
  const o=group(upper,'removable role prop',0,hY,z+.04);
  if(['ledger','slate','tally','console'].includes(prop)){
    box(o,'working surface',.29,.035,.223,prop==='console'?C.black:C.leather);
    box(o,'top surface',.264,.008,.196,prop==='slate'?C.turquoise:prop==='console'?C.darkSteel:C.paper,0,.022,0);
    for(let a=0;a<5;a++) box(o,'rule / control',.154-a*.011,.006,.008,prop==='console'?C.yellow:C.leather,-.014,.029,-.06+a*.028);
  }
  if(prop==='astrolabe') {
    ring(o,'open astrolabe rim draft',.094,.013,C.brass,0,.04,.012,'metal');
    ring(o,'suspension ring',.024,.008,C.brass,0,.158,.012,'metal');
    box(o,'ballast',.088,.042,.024,C.brass,0,-.039,.012,'metal');
    beam(o,'alidade proxy',[-.067,-.017,.019],[.065,.106,.019],.009,C.brass,1,'metal');
  }
  if(prop==='coil') for(let a=0;a<5;a++) ring(o,'hemp rope turn',.106-a*.012,.013,C.ochre,.026,.035,.013+a*.008);
  if(prop==='mallet'||prop==='ladle'||prop==='brush'){
    const x=.14;beam(o,'wood grip',[x,-.08,.01],[x+.04,.15,.06],.019,C.wood);
    if(prop==='mallet')beam(o,'carpentry mallet head',[x-.033,.131,.063],[x+.106,.162,.063],.047,C.wood);
    else if(prop==='ladle')ell(o,'ladle head',.053,.035,.055,C.wood,x+.046,.162,.063);
    else box(o,'archaeology brush bed',.067,.045,.034,C.cream,x+.048,.159,.06);
  }
  if(prop==='chart') {
    box(o,'chart page',.323,.027,.213,C.paper);
    for(const a of [-1,1])beam(o,'rolled chart edge',[a*.149,.007,-.119],[a*.149,.007,.119],.021,C.paper);
  }
  if(prop==='sack'){ell(o,'canvas sack',.167,.147,.106,C.ochre,0,-.033,.06);cyl(o,'gathered sack neck',.049,.051,.073,C.linen,0,.114,.06);}
  if(prop==='beam')box(o,'timber working piece',.592,.088,.097,C.wood);
  if(prop==='wheel'){
    ring(o,'ship helm',.144,.021,C.wood,0,.055,.025);
    for(let k=0;k<8;k++){const q=k*Math.PI/4;beam(o,'helm spoke',[0,.055,.025],[.177*Math.cos(q),.055+.177*Math.sin(q),.025],.013,C.wood);}
  }
  p.userData={kind:'stylized CGI character',meterHeight:h,editorialHold:'Not an authenticated portrait/costume or production rig.',poseNode:upper.name};
}
function gear(T,p,i){
  const {box,cyl,ell,ring,beam,group}=kit(T);
  const rods=(x0,x1,y0,y1,z0,z1,c=C.darkSteel,r=.026)=>{
    for(const x of [x0,x1])for(const z of [z0,z1])beam(p,'upright',[x,y0,z],[x,y1,z],r,c);
    for(const y of [y0,y1]){
      for(const x of [x0,x1])beam(p,'rail',[x,y,z0],[x,y,z1],r,c);
      for(const z of [z0,z1])beam(p,'cross rail',[x0,y,z],[x1,y,z],r,c);
    }
  };
  const lens=(x,y,z,r=.068)=>{beam(p,'lens housing',[x,y,z-.068],[x,y,z+.018],r,C.darkSteel,1,'metal');ell(p,'optical port',r*.8,r*.8,.019,C.glass,x,y,z+.028,'glass');};
  switch(i){
    case 0: // work-class survey ROV
      rods(-.52,.52,.13,.69,-.37,.37,C.darkSteel,.037);
      box(p,'buoyancy bank',1.13,.18,.78,C.yellow,0,.66,0);
      box(p,'electronics cradle',.61,.16,.39,C.black,0,.28,0);
      for(const x of [-.43,.43]){beam(p,'thruster shroud',[x,.43,-.19],[x,.43,.17],.11,C.steel,1,'metal');lens(x,.53,.37,.043);}
      lens(0,.35,.37,.087);
      for(const x of [-.43,.43])box(p,'landing skid',.077,.08,1.1,C.black,x,.065,0);
      break;
    case 1: // AUV
      beam(p,'cylindrical AUV body',[0,.25,-.59],[0,.25,.52],.15,C.orange,1,'metal');
      ell(p,'rounded nose',.15,.15,.22,C.orange,0,.25,.515);ell(p,'tapered tail',.15,.15,.27,C.yellow,0,.25,-.565);
      for(const a of [-1,1])box(p,'horizontal fin',.31,.039,.29,C.darkSteel,a*.21,.25,-.52);
      box(p,'vertical fin',.038,.27,.29,C.darkSteel,0,.39,-.55);lens(0,.25,.706,.04);break;
    case 2: // towfish
      beam(p,'towfish hull',[0,.24,-.53],[0,.24,.52],.117,C.yellow,.78,'metal');ell(p,'nose faired',.117,.115,.16,C.yellow,0,.24,.517);
      box(p,'towing yoke',.071,.18,.19,C.darkSteel,0,.37,.12);
      for(const a of [-1,1]){box(p,'side sonar transducer',.036,.105,.58,C.black,a*.108,.22,.03);box(p,'tail stabilizer',.31,.042,.14,C.steel,a*.174,.239,-.435);}
      ring(p,'tow eye',.065,.014,C.steel,0,.495,.12);break;
    case 3: // multibeam array
      box(p,'transducer backing',.75,.12,.42,C.darkSteel,0,.11,0);
      for(let x=-5;x<=5;x++)ell(p,'array element',.026,.025,.039,C.turquoise,x*.057,.07,.198);
      for(let x=-1;x<=1;x+=2){box(p,'mounting lug',.105,.101,.513,C.steel,x*.35,.14,0);holeRing(T,p,ring,x*.35,.209,.142);}
      box(p,'pole socket',.167,.21,.132,C.steel,0,.25,0);break;
    case 4: // USBL deck/over side head visual proxy
      cyl(p,'positioning head',.178,.134,.13,C.yellow,0,.13,0);cyl(p,'shaft mount',.072,.082,.428,C.steel,0,.389,0,16,'metal');
      for(let a=0;a<4;a++){const q=a*Math.PI/2;ell(p,'black polymer sensor face',.037,.035,.037,C.black,.128*Math.cos(q),.089,.128*Math.sin(q));}
      ring(p,'lifting eye',.069,.013,C.darkSteel,0,.645,0);break;
    case 5: // rated-function not claimed; generic submersible visual
      cyl(p,'pressure case',.099,.099,.49,C.darkSteel,0,.29,0,18,'metal');cyl(p,'base flange',.131,.131,.046,C.steel,0,.048,0,18,'metal');
      ring(p,'deployment eye',.062,.016,C.steel,0,.591,0);box(p,'asset belt',.212,.263,.038,C.orange,0,.26,.084);
      for(let a=0;a<3;a++)ell(p,'status indicator',.013,.013,.007,C.yellow,(a-1)*.031,.274,.11,'lamp');break;
    case 6: // CTD rosette
      for(const y of [.08,.73])ring(p,'rosette ring',.37,.026,C.steel,0,y,0).rotation.x=Math.PI/2;
      for(let a=0;a<8;a++){const q=a*Math.PI/4;const x=.269*Math.cos(q),z=.269*Math.sin(q);beam(p,'cage upright',[x,.08,z],[x,.73,z],.017,C.darkSteel);cyl(p,'sampling bottle',.047,.047,.49,C.white,x*.87,.38,z*.87);cyl(p,'end cap',.058,.058,.051,C.black,x*.87,.635,z*.87);}
      box(p,'central sensor module',.24,.27,.21,C.yellow,0,.222,0);break;
    case 7: // grab sampler
      rods(-.27,.27,.08,.44,-.17,.17,C.darkSteel,.024);
      for(const x of [-.115,.115]){const o=ell(p,'sample jaw pocket',.131,.106,.15,C.steel,x,.127,0,'metal');o.rotation.z=x*1.6;}
      beam(p,'top chain bar',[0,.42,-.14],[0,.42,.14],.033,C.steel);
      for(let a=0;a<3;a++){const o=ring(p,'lowering chain',.048,.012,C.darkSteel,0,.48+a*.051,0);o.rotation.y=a%2?Math.PI/2:0;}
      break;
    case 8: // corer frame
      rods(-.21,.21,.066,.82,-.21,.21,C.steel,.022);
      cyl(p,'clear core tube visual proxy',.046,.046,.68,C.glass,0,.405,0,18,'glass');cyl(p,'retainer collar',.076,.076,.05,C.brass,0,.16,0,16,'metal');
      box(p,'deck weight',.41,.10,.41,C.darkSteel,0,.732,0);
      for(const a of [-1,1])box(p,'bearing foot',.59,.042,.082,C.black,0,.035,a*.21);break;
    case 9: // dual photo bar
      beam(p,'survey camera crossbar',[-.42,.16,0],[.42,.16,0],.031,C.darkSteel);
      box(p,'camera housing',.245,.153,.19,C.orange,0,.17,.034);lens(0,.166,.132,.063);
      for(const a of [-1,1]){beam(p,'lamp canister',[a*.31,.16,-.045],[a*.31,.16,.118],.064,C.steel,1,'metal');ell(p,'diffuser',.056,.056,.017,C.cream,a*.31,.16,.13,'lamp');}
      box(p,'handle',.195,.035,.039,C.black,0,.305,-.018);break;
    case 10: // calibration L scale
      box(p,'long scale',.74,.044,.079,C.white,0,.029,0);
      box(p,'short scale',.076,.044,.486,C.white,-.337,.029,.203);
      for(let a=0;a<12;a++)box(p,'scale mark',.027,.005,.041,C.black,-.302+a*.056,.054,0);
      for(let a=0;a<7;a++)box(p,'scale mark',.041,.005,.027,C.black,-.337,.054,.072+a*.054);
      ell(p,'registration boss',.067,.016,.067,C.orange,-.337,.051,0);break;
    case 11: // archaeology reference grid
      rods(-.53,.53,.055,.103,-.45,.45,C.yellow,.014);
      for(let a=-1;a<=1;a++){const d=a*.256;beam(p,'grid string',[d,.095,-.45],[d,.095,.45],.005,C.cream);beam(p,'grid string',[-.53,.095,d],[.53,.095,d],.005,C.cream);}
      for(const a of [-1,1])for(const b of [-1,1])box(p,'corner footing',.105,.058,.105,C.darkSteel,a*.528,.033,b*.45);break;
    case 12: // triangular lander
      const pts=[[-.38,.06,.28],[.38,.06,.28],[0,.06,-.38]];
      for(const [j,A] of pts.entries()){beam(p,'leg',A,[A[0]*.46,.67,A[2]*.46],.037,C.orange);beam(p,'triangular base rail',A,pts[(j+1)%3],.027,C.darkSteel);ell(p,'pad',.107,.034,.089,C.black,...A);}
      cyl(p,'sample instrument platform',.27,.29,.079,C.steel,0,.66,0,3,'metal');cyl(p,'logger cover',.103,.103,.23,C.white,0,.81,0);break;
    case 13: // deck cable winch (scale bench proxy)
      for(const x of [-.33,.33]){box(p,'support plate',.087,.36,.319,C.darkSteel,x,.186,0);box(p,'deck mount',.166,.067,.395,C.steel,x,.041,0);}
      beam(p,'drum',[ -.33,.24,0],[.33,.24,0],.13,C.darkSteel,1,'metal');
      for(const x of [-.222,.222])beam(p,'drum flange',[x-.025,.24,0],[x+.025,.24,0],.211,C.orange,1,'metal');
      for(let a=0;a<12;a++)ring(p,'cable wind',.141,.017,C.ochre,-.193+a*.036,.24,0).rotation.y=Math.PI/2;
      ell(p,'drive housing',.098,.114,.103,C.black,.38,.24,0);break;
    case 14: // surface buoy
      cyl(p,'buoyant collar',.22,.159,.15,C.orange,0,.16,0);
      ell(p,'fairing',.164,.115,.164,C.yellow,0,.228,0);
      beam(p,'beacon mast',[0,.255,0],[0,.735,0],.023,C.steel);
      for(let a=0;a<3;a++){const q=2*Math.PI*a/3;beam(p,'tripod mast brace',[.148*Math.cos(q),.252,.148*Math.sin(q)],[0,.495,0],.015,C.darkSteel);}
      ell(p,'visual marker',.054,.051,.054,C.cream,0,.753,0,'lamp');
      box(p,'triangular silhouette flag',.141,.093,.016,C.orange,.067,.622,0);break;
  }
  p.userData={kind:'nonfunctional CGI ocean survey prop',editorialHold:'Approximate silhouette, not a certified instrument or recovered object.'};
}
function holeRing(T,p,ring,x,y,z){ring(p,'bolt hole accent',.022,.006,C.black,x,y,z).rotation.x=Math.PI/2;}
export function build(THREE,id){
  const m=/^(NG|PT)([0-9]{3})$/.exec(id||'');if(!m)throw Error('Unknown crew/survey asset: '+id);
  const n=Number(m[2]), i=m[1]==='NG'?n-801:n-866;
  if(i<0||i>14)throw Error('Unknown crew/survey asset: '+id);
  const out=new THREE.Group();out.name=id;
  if(m[1]==='NG') historic(THREE,out,i);else gear(THREE,out,i);
  return out;
}
export function pose(THREE,root,id,t){
  const b=root.getObjectByName('upper-body');
  if(b){b.rotation.y=.045*Math.sin(t*2.3);b.rotation.z=.018*Math.sin(t*2.3+.4);}
  if(id==='PT867')root.rotation.y=.18*Math.sin(t*1.7);
}
